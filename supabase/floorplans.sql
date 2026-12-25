-- ============================================================================
-- LUXORA HOSPITALITY AI — Tabela opcional para guardar Plantas 3D na cloud
-- Execute no SQL Editor do Supabase.
-- ============================================================================

create table if not exists public.floorplans (
  id text primary key,
  name text not null,
  description text not null default '',
  area_sqm integer not null default 90,
  concept_id text not null default 'champagne-elegance',
  rooms jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.floorplans enable row level security;

create policy "Permitir leitura de plantas no piloto"
  on public.floorplans for select using (true);

create policy "Permitir inserção de plantas no piloto"
  on public.floorplans for insert with check (true);

create policy "Permitir atualização de plantas no piloto"
  on public.floorplans for update using (true);

create policy "Permitir eliminação de plantas no piloto"
  on public.floorplans for delete using (true);
