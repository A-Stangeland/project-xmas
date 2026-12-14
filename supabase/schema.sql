-- Juleplan 2026: felles gjøremålsliste.
-- Kjør én gang i Supabase → SQL Editor. Trygt å kjøre på nytt.
--
-- Tilgang: kun innloggede brukere (den felles familiekontoen). Den publiserbare nøkkelen
-- i nettsiden gir INGEN tilgang alene (rollen «anon» har ingen policy).
-- Husk: Authentication → Sign In / Providers → slå AV «Allow new users to sign up».

create table if not exists public.todos (
  id          uuid primary key default gen_random_uuid(),
  list        text not null check (list in ('felles', 'handle', 'oppgaver', 'opphold')),
  category    text,
  title       text not null check (char_length(title) between 1 and 300),
  details     text,
  assignee    text,
  cabin       text,
  due         date,
  done        boolean not null default false,
  done_by     text,
  created_by  text,
  sort        integer not null default 1000,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.todos_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists todos_touch on public.todos;
create trigger todos_touch before update on public.todos
  for each row execute function public.todos_touch();

alter table public.todos enable row level security;

revoke all on public.todos from anon;
grant select, insert, update, delete on public.todos to authenticated;

drop policy if exists "familie leser"   on public.todos;
drop policy if exists "familie legger til" on public.todos;
drop policy if exists "familie endrer"  on public.todos;
drop policy if exists "familie sletter" on public.todos;

create policy "familie leser"      on public.todos for select to authenticated using (true);
create policy "familie legger til" on public.todos for insert to authenticated with check (true);
create policy "familie endrer"     on public.todos for update to authenticated using (true) with check (true);
create policy "familie sletter"    on public.todos for delete to authenticated using (true);

-- Sanntid: endringer vises med en gang på alle telefoner.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'todos'
  ) then
    alter publication supabase_realtime add table public.todos;
  end if;
end $$;
