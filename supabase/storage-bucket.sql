-- ============================================================================
-- LUXORA HOSPITALITY AI — Bucket no Supabase Storage para imagens reais
-- Execute no SQL Editor do Supabase.
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('luxora-images', 'luxora-images', true)
on conflict (id) do nothing;

create policy "Leitura pública de imagens LUXORA"
  on storage.objects for select
  using (bucket_id = 'luxora-images');

create policy "Upload de imagens LUXORA"
  on storage.objects for insert
  with check (bucket_id = 'luxora-images');

create policy "Atualização de imagens LUXORA"
  on storage.objects for update
  using (bucket_id = 'luxora-images');
