-- Fuzuê 3D: tabela dos projetos salvos na nuvem.
-- Cada pessoa só vê, muda e apaga os próprios projetos (RLS).
create table if not exists public.fuzue_projetos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null default 'Meu vídeo' check (char_length(nome) <= 60),
  dados jsonb not null,
  criado timestamptz not null default now(),
  atualizado timestamptz not null default now()
);
create index if not exists fuzue_projetos_user_idx on public.fuzue_projetos (user_id, atualizado desc);

alter table public.fuzue_projetos enable row level security;

drop policy if exists "ver os meus" on public.fuzue_projetos;
drop policy if exists "criar os meus" on public.fuzue_projetos;
drop policy if exists "mudar os meus" on public.fuzue_projetos;
drop policy if exists "apagar os meus" on public.fuzue_projetos;
create policy "ver os meus" on public.fuzue_projetos for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar os meus" on public.fuzue_projetos for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "mudar os meus" on public.fuzue_projetos for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar os meus" on public.fuzue_projetos for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.fuzue_projetos to authenticated;
revoke all on public.fuzue_projetos from anon;
