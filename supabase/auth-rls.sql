-- ============================================================================
-- LUXORA HOSPITALITY AI — Migração opcional para isolamento por utilizador (Auth)
-- Execute no SQL Editor do Supabase APENAS quando quiser ativar login obrigatório.
-- ============================================================================

alter table public.projects
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

alter table public.floorplans
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- Nota: ao ativar RLS estrito, substitua as políticas "using (true)" por:
-- using (auth.uid() = user_id) / with check (auth.uid() = user_id)
