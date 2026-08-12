-- FrenchUp initial schema. Safe to run on a new Supabase project.
create extension if not exists "uuid-ossp";

create table public.levels (
  id uuid primary key default uuid_generate_v4(),
  code text not null unique check (code in ('A1','A2','B1','B2','C1')),
  name text not null,
  description text not null default '',
  order_index integer not null unique,
  created_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default uuid_generate_v4(),
  level_id uuid not null references public.levels(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null default '',
  order_index integer not null,
  estimated_minutes integer not null default 0 check (estimated_minutes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, order_index)
);

create table public.lessons (
  id uuid primary key default uuid_generate_v4(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null default '',
  content_json jsonb not null default '{}'::jsonb,
  difficulty integer not null default 1 check (difficulty between 1 and 5),
  estimated_minutes integer not null default 0 check (estimated_minutes >= 0),
  order_index integer not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, order_index)
);

create table public.exercise_sets (
  id uuid primary key default uuid_generate_v4(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null,
  type text not null default 'practice',
  difficulty integer not null default 1 check (difficulty between 1 and 5),
  created_at timestamptz not null default now()
);

create table public.exercises (
  id uuid primary key default uuid_generate_v4(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  exercise_set_id uuid references public.exercise_sets(id) on delete set null,
  type text not null,
  prompt text not null,
  instruction text,
  options jsonb,
  correct_answer jsonb not null,
  explanation text not null default '',
  rule text not null default '',
  difficulty integer not null default 1 check (difficulty between 1 and 5),
  xp integer not null default 10 check (xp >= 0),
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  avatar_url text,
  current_level text not null default 'A1',
  daily_goal integer not null default 20 check (daily_goal > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  total_exercises integer not null default 0,
  correct_exercises integer not null default 0,
  lessons_completed integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.user_lesson_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'available' check (status in ('locked','available','in_progress','completed','mastered')),
  progress numeric not null default 0 check (progress between 0 and 100),
  mastery_score numeric not null default 0 check (mastery_score between 0 and 100),
  completed_at timestamptz,
  last_activity_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table public.exercise_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  user_answer jsonb not null,
  is_correct boolean not null,
  response_time integer not null default 0,
  xp_earned integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.user_mistakes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  times_failed integer not null default 1,
  explanation text not null default '',
  next_review_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, exercise_id)
);

create table public.daily_activity (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  exercises_completed integer not null default 0,
  xp integer not null default 0,
  unique (user_id, date)
);

create table public.achievements (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null default '',
  icon text,
  xp_reward integer not null default 0
);

create table public.user_achievements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dark_mode boolean not null default false,
  notifications_enabled boolean not null default true,
  daily_reminder_enabled boolean not null default false,
  daily_goal integer not null default 20,
  preferred_level text not null default 'A1',
  exercise_count_preference text not null default 'medium',
  sound_enabled boolean not null default true,
  animations_enabled boolean not null default true,
  language text not null default 'fr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercise_categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  description text not null default '',
  color text,
  type text not null,
  order_index integer not null
);

create table public.exercise_category_mapping (
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  category_id uuid not null references public.exercise_categories(id) on delete cascade,
  primary key (exercise_id, category_id)
);

create or replace function public.handle_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger modules_updated_at before update on public.modules for each row execute function public.handle_updated_at();
create trigger lessons_updated_at before update on public.lessons for each row execute function public.handle_updated_at();
create trigger exercises_updated_at before update on public.exercises for each row execute function public.handle_updated_at();
create trigger profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
create trigger settings_updated_at before update on public.user_settings for each row execute function public.handle_updated_at();

create or replace function public.setup_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, first_name, last_name, avatar_url)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'first_name', ''), coalesce(new.raw_user_meta_data->>'last_name', ''), new.raw_user_meta_data->>'avatar_url');
  insert into public.user_stats (user_id) values (new.id);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger auth_user_created after insert on auth.users for each row execute function public.setup_new_user();

create index modules_level_idx on public.modules(level_id);
create index lessons_module_idx on public.lessons(module_id);
create index exercises_lesson_idx on public.exercises(lesson_id);
create index progress_user_idx on public.user_lesson_progress(user_id);
create index attempts_user_idx on public.exercise_attempts(user_id, created_at desc);
create index mistakes_review_idx on public.user_mistakes(user_id, next_review_at);

alter table public.profiles enable row level security;
alter table public.user_stats enable row level security;
alter table public.user_lesson_progress enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.user_mistakes enable row level security;
alter table public.daily_activity enable row level security;
alter table public.user_achievements enable row level security;
alter table public.user_settings enable row level security;

create policy "profiles own rows" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "stats own rows" on public.user_stats for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress own rows" on public.user_lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attempts own rows" on public.exercise_attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mistakes own rows" on public.user_mistakes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "activity own rows" on public.daily_activity for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "achievements own rows" on public.user_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "settings own rows" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
