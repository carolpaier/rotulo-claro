-- Rótulo Claro: uma linha por pessoa com todos os dados do app (JSON).
-- Rode no Supabase: SQL Editor › New query › colar › Run.

create table if not exists public.app_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Cada pessoa só enxerga e altera a própria linha.
alter table public.app_data enable row level security;

drop policy if exists "ler os próprios dados" on public.app_data;
create policy "ler os próprios dados" on public.app_data
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "criar os próprios dados" on public.app_data;
create policy "criar os próprios dados" on public.app_data
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "alterar os próprios dados" on public.app_data;
create policy "alterar os próprios dados" on public.app_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "apagar os próprios dados" on public.app_data;
create policy "apagar os próprios dados" on public.app_data
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Acesso pela API só para quem está logado (a RLS acima limita a cada pessoa).
revoke all on public.app_data from anon;
grant select, insert, update, delete on public.app_data to authenticated;
