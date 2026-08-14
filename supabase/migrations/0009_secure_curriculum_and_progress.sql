-- Harden public curriculum reads and make exercise scoring server-authoritative.

alter table public.levels enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.exercise_sets enable row level security;
alter table public.exercises enable row level security;
alter table public.achievements enable row level security;
alter table public.exercise_categories enable row level security;
alter table public.exercise_category_mapping enable row level security;

create policy "levels are publicly readable"
on public.levels for select
using (true);

create policy "modules are publicly readable"
on public.modules for select
using (true);

create policy "published lessons are publicly readable"
on public.lessons for select
using (published = true);

create policy "published exercise sets are publicly readable"
on public.exercise_sets for select
using (
  exists (
    select 1 from public.lessons
    where lessons.id = exercise_sets.lesson_id
      and lessons.published = true
  )
);

create policy "published exercises are publicly readable"
on public.exercises for select
using (
  exists (
    select 1 from public.lessons
    where lessons.id = exercises.lesson_id
      and lessons.published = true
  )
);

create policy "achievements are publicly readable"
on public.achievements for select
using (true);

create policy "exercise categories are publicly readable"
on public.exercise_categories for select
using (true);

create policy "published exercise category mappings are publicly readable"
on public.exercise_category_mapping for select
using (
  exists (
    select 1
    from public.exercises
    join public.lessons on lessons.id = exercises.lesson_id
    where exercises.id = exercise_category_mapping.exercise_id
      and lessons.published = true
  )
);

drop policy if exists "stats own rows" on public.user_stats;
drop policy if exists "progress own rows" on public.user_lesson_progress;
drop policy if exists "attempts own rows" on public.exercise_attempts;
drop policy if exists "mistakes own rows" on public.user_mistakes;
drop policy if exists "activity own rows" on public.daily_activity;
drop policy if exists "achievements own rows" on public.user_achievements;

create policy "users read own stats"
on public.user_stats for select
using (auth.uid() = user_id);

create policy "users read own progress"
on public.user_lesson_progress for select
using (auth.uid() = user_id);

create policy "users read own attempts"
on public.exercise_attempts for select
using (auth.uid() = user_id);

create policy "users read own mistakes"
on public.user_mistakes for select
using (auth.uid() = user_id);

create policy "users delete own mistakes"
on public.user_mistakes for delete
using (auth.uid() = user_id);

create policy "users read own activity"
on public.daily_activity for select
using (auth.uid() = user_id);

create policy "users read own achievements"
on public.user_achievements for select
using (auth.uid() = user_id);

revoke insert, update, delete, truncate, references, trigger
on public.levels, public.modules, public.lessons, public.exercise_sets,
   public.exercises, public.achievements, public.exercise_categories,
   public.exercise_category_mapping
from anon, authenticated;

revoke insert, update, delete, truncate, references, trigger
on public.user_stats, public.user_lesson_progress, public.exercise_attempts,
   public.daily_activity, public.user_achievements
from anon, authenticated;

revoke insert, update, truncate, references, trigger
on public.user_mistakes
from anon, authenticated;

grant delete on public.user_mistakes to authenticated;

revoke select on public.exercises from anon, authenticated;
grant select (
  id, lesson_id, exercise_set_id, type, prompt, instruction, options,
  explanation, rule, difficulty, xp, tags, created_at, updated_at
) on public.exercises to anon, authenticated;

create or replace function public.submit_exercise_answer(
  p_exercise_id uuid,
  p_user_answer jsonb,
  p_response_time integer default 0
)
returns table (
  is_correct boolean,
  correct_answer jsonb,
  explanation text,
  rule text,
  xp_earned integer,
  lesson_progress numeric,
  mastery_score numeric,
  lesson_status text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_lesson_id uuid;
  v_correct_answer jsonb;
  v_explanation text;
  v_rule text;
  v_exercise_xp integer;
  v_is_correct boolean := false;
  v_answer_text text;
  v_had_correct_answer boolean := false;
  v_awarded_xp integer := 0;
  v_total_exercises integer := 0;
  v_attempted_exercises integer := 0;
  v_correct_exercises integer := 0;
  v_progress numeric := 0;
  v_mastery numeric := 0;
  v_status text := 'available';
begin
  if p_user_answer is null then
    raise exception 'An answer is required' using errcode = '22023';
  end if;

  select exercises.lesson_id, exercises.correct_answer, exercises.explanation,
         exercises.rule, exercises.xp
  into v_lesson_id, v_correct_answer, v_explanation, v_rule, v_exercise_xp
  from public.exercises
  join public.lessons on lessons.id = exercises.lesson_id
  where exercises.id = p_exercise_id
    and lessons.published = true;

  if not found then
    raise exception 'Exercise not found' using errcode = 'P0002';
  end if;

  if jsonb_typeof(p_user_answer) = 'string' then
    v_answer_text := lower(btrim(p_user_answer #>> '{}'));
    if jsonb_typeof(v_correct_answer) = 'array' then
      select exists (
        select 1
        from jsonb_array_elements_text(v_correct_answer) as accepted(answer)
        where lower(btrim(accepted.answer)) = v_answer_text
      ) into v_is_correct;
    else
      v_is_correct := lower(btrim(v_correct_answer #>> '{}')) = v_answer_text;
    end if;
  else
    v_is_correct := p_user_answer = v_correct_answer;
  end if;

  if v_user_id is not null then
    select exists (
      select 1 from public.exercise_attempts
      where user_id = v_user_id
        and exercise_id = p_exercise_id
        and exercise_attempts.is_correct = true
    ) into v_had_correct_answer;

    if v_is_correct and not v_had_correct_answer then
      v_awarded_xp := greatest(v_exercise_xp, 0);
    end if;

    insert into public.exercise_attempts (
      user_id, exercise_id, user_answer, is_correct, response_time, xp_earned
    ) values (
      v_user_id,
      p_exercise_id,
      p_user_answer,
      v_is_correct,
      least(greatest(coalesce(p_response_time, 0), 0), 3600000),
      v_awarded_xp
    );

    select count(*) into v_total_exercises
    from public.exercises
    where lesson_id = v_lesson_id;

    select
      count(distinct attempts.exercise_id),
      count(distinct attempts.exercise_id) filter (where attempts.is_correct)
    into v_attempted_exercises, v_correct_exercises
    from public.exercise_attempts as attempts
    join public.exercises on exercises.id = attempts.exercise_id
    where attempts.user_id = v_user_id
      and exercises.lesson_id = v_lesson_id;

    if v_total_exercises > 0 then
      v_progress := round((v_attempted_exercises::numeric / v_total_exercises) * 100);
    end if;
    if v_attempted_exercises > 0 then
      v_mastery := round((v_correct_exercises::numeric / v_attempted_exercises) * 100);
    end if;

    v_status := case
      when v_progress >= 100 then 'completed'
      when v_progress > 0 then 'in_progress'
      else 'available'
    end;

    insert into public.user_lesson_progress (
      user_id, lesson_id, progress, status, mastery_score,
      last_activity_at, completed_at
    ) values (
      v_user_id, v_lesson_id, v_progress, v_status, v_mastery,
      now(), case when v_status = 'completed' then now() else null end
    )
    on conflict (user_id, lesson_id) do update set
      progress = excluded.progress,
      status = excluded.status,
      mastery_score = excluded.mastery_score,
      last_activity_at = excluded.last_activity_at,
      completed_at = case
        when excluded.status = 'completed'
          then coalesce(public.user_lesson_progress.completed_at, excluded.completed_at)
        else null
      end;
  end if;

  return query select
    v_is_correct,
    v_correct_answer,
    v_explanation,
    v_rule,
    v_awarded_xp,
    case when v_user_id is null then null else v_progress end,
    case when v_user_id is null then null else v_mastery end,
    case when v_user_id is null then null else v_status end;
end;
$$;

revoke all on function public.submit_exercise_answer(uuid, jsonb, integer) from public;
grant execute on function public.submit_exercise_answer(uuid, jsonb, integer) to anon, authenticated;
