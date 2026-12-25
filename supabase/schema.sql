-- ============================================================================
-- LUXORA HOSPITALITY AI — Esquema inicial para Supabase (PostgreSQL)
-- Execute no SQL Editor do seu projeto Supabase.
-- ============================================================================

create table if not exists public.projects (
  id text primary key,
  name text not null,
  hotel_name text not null,
  establishment_type text not null default 'Hotel',
  category text not null default '5 estrelas',
  room_type text not null default 'Quarto standard',
  desired_style text not null default 'Luxo contemporâneo',
  concept_id text not null,
  status text not null default 'concluido',
  original_image text not null,
  proposed_image text not null,
  summary text not null default '',
  customization jsonb not null default '{}'::jsonb,
  refinements jsonb not null default '[]'::jsonb,
  variation_index integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ativar Row Level Security (RLS)
alter table public.projects enable row level security;

-- Política temporária de piloto/protótipo (substituir por auth.uid() quando ativar login)
create policy "Permitir leitura de projetos no piloto"
  on public.projects for select
  using (true);

create policy "Permitir inserção de projetos no piloto"
  on public.projects for insert
  with check (true);

create policy "Permitir atualização de projetos no piloto"
  on public.projects for update
  using (true);

create policy "Permitir eliminação de projetos no piloto"
  on public.projects for delete
  using (true);
