-- Bucket de fotos (público para leitura por URL) e políticas de escrita do dono
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- select restrito à pasta do dono (necessário para remover; evita listagem pública)
create policy "fotos: dono lê a própria pasta" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select public.participante_logado())::text);
create policy "fotos: dono envia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select public.participante_logado())::text);
create policy "fotos: dono atualiza" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select public.participante_logado())::text)
  with check (bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select public.participante_logado())::text);
create policy "fotos: dono exclui" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select public.participante_logado())::text);
