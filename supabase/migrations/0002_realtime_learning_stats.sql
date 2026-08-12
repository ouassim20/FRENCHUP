-- Keep learner statistics consistent and publish private progress changes to Realtime.

create or replace function public.handle_exercise_attempt_stats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  was_active_today boolean;
  last_active_date date;
begin
  select exists (
    select 1 from public.daily_activity
    where user_id = new.user_id and date = current_date
  ) into was_active_today;

  if not was_active_today then
    select max(date) into last_active_date
    from public.daily_activity
    where user_id = new.user_id and date < current_date;
  end if;

  insert into public.user_stats (
    user_id,
    total_xp,
    current_streak,
    longest_streak,
    total_exercises,
    correct_exercises,
    lessons_completed
  )
  values (
    new.user_id,
    new.xp_earned,
    1,
    1,
    1,
    case when new.is_correct then 1 else 0 end,
    0
  )
  on conflict (user_id) do update set
    total_xp = public.user_stats.total_xp + excluded.total_xp,
    total_exercises = public.user_stats.total_exercises + 1,
    correct_exercises = public.user_stats.correct_exercises + excluded.correct_exercises,
    current_streak = case
      when was_active_today then public.user_stats.current_streak
      when last_active_date = current_date - 1 then public.user_stats.current_streak + 1
      else 1
    end,
    longest_streak = greatest(
      public.user_stats.longest_streak,
      case
        when was_active_today then public.user_stats.current_streak
        when last_active_date = current_date - 1 then public.user_stats.current_streak + 1
        else 1
      end
    ),
    updated_at = now();

  insert into public.daily_activity (user_id, date, exercises_completed, xp)
  values (new.user_id, current_date, 1, new.xp_earned)
  on conflict (user_id, date) do update set
    exercises_completed = public.daily_activity.exercises_completed + 1,
    xp = public.daily_activity.xp + excluded.xp;

  if not new.is_correct then
    insert into public.user_mistakes (user_id, exercise_id, times_failed, next_review_at)
    values (new.user_id, new.exercise_id, 1, now() + interval '1 day')
    on conflict (user_id, exercise_id) do update set
      times_failed = public.user_mistakes.times_failed + 1,
      next_review_at = now() + interval '1 day',
      updated_at = now();
  end if;

  return new;
end;
$$;

drop trigger if exists exercise_attempt_stats on public.exercise_attempts;
create trigger exercise_attempt_stats
after insert on public.exercise_attempts
for each row execute function public.handle_exercise_attempt_stats();

create or replace function public.refresh_lessons_completed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.user_stats
  set lessons_completed = (
    select count(*)
    from public.user_lesson_progress
    where user_id = new.user_id and status in ('completed', 'mastered')
  ), updated_at = now()
  where user_id = new.user_id;
  return new;
end;
$$;

drop trigger if exists lesson_progress_stats on public.user_lesson_progress;
create trigger lesson_progress_stats
after insert or update of status on public.user_lesson_progress
for each row execute function public.refresh_lessons_completed();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'exercise_attempts',
    'user_stats',
    'daily_activity',
    'user_lesson_progress',
    'user_mistakes'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;
