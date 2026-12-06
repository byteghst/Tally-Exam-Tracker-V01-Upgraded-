-- Applied to the production project on 2026-12-06 (recorded there as version 20261206025252).
-- DESTRUCTIVE: permanently deletes all tasks and study data.
-- Before it ran, the four tables were copied into the private schema archive_removed_features.
--
-- Drops: tasks, study_sessions, study_tags, study_subjects (and their policies,
-- triggers, indexes and realtime publication entries), plus the policies on the
-- 'subject-images' storage bucket (delete the bucket itself in the Dashboard).
-- Keeps: exams, exam_configs, exam_config_types, app_settings, deadlines,
-- prayer_log, push_tokens, daily_quotes and everything else.

begin;

-- 1. Realtime: take the tables out of the publication (guarded: skip any that are not in it).
do $$
declare t text;
begin
  foreach t in array array['tasks', 'study_sessions', 'study_tags', 'study_subjects'] loop
    if exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime drop table public.%I', t);
    end if;
  end loop;
end $$;

-- 2. Policies (dropped with the tables anyway; explicit so the intent is clear).
drop policy if exists "own tasks" on public.tasks;
drop policy if exists "own study_sessions" on public.study_sessions;
drop policy if exists "own study_tags" on public.study_tags;
drop policy if exists "own study_subjects" on public.study_subjects;

-- 3. Tables. sessions first: they reference subjects and tags.
drop table if exists public.study_sessions cascade;
drop table if exists public.study_tags cascade;
drop table if exists public.study_subjects cascade;
drop table if exists public.tasks cascade;

-- 4. Storage: drop the policies that guard the 'subject-images' bucket.
--    The bucket and its files must be deleted through the Storage API or Dashboard (Supabase
--    blocks deleting storage rows with SQL).
do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') like '%subject-images%' or coalesce(with_check, '') like '%subject-images%')
  loop
    execute format('drop policy if exists %I on storage.objects', p.policyname);
  end loop;
end $$;

commit;
