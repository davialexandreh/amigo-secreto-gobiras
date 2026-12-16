-- RLS e privilégios das tabelas
alter table public.participante enable row level security;
alter table public.participante_pin enable row level security;
alter table public.sessao enable row level security;
alter table public.presente enable row level security;

-- participante: leitura pública, sem escrita via API
revoke insert, update, delete, truncate, references, trigger on public.participante from anon, authenticated;
create policy "participante: leitura pública" on public.participante
  for select to anon, authenticated using (true);

-- participante_pin e sessao: inacessíveis via API (sem políticas)
revoke all on public.participante_pin from anon, authenticated;
revoke all on public.sessao from anon, authenticated;

-- presente: leitura pública; escrita só do dono (colunas controladas)
revoke insert, update, delete, truncate, references, trigger on public.presente from anon;
revoke insert, update, truncate, references, trigger on public.presente from authenticated;
grant insert (participante_id, nome, links, tamanho, cor, faixa_preco, prioridade, observacoes, foto_path)
  on public.presente to authenticated;
grant update (nome, links, tamanho, cor, faixa_preco, prioridade, observacoes, foto_path)
  on public.presente to authenticated;

create policy "presente: leitura pública" on public.presente
  for select to anon, authenticated using (true);
create policy "presente: dono insere" on public.presente
  for insert to authenticated
  with check (participante_id = (select public.participante_logado()));
create policy "presente: dono edita" on public.presente
  for update to authenticated
  using (participante_id = (select public.participante_logado()))
  with check (participante_id = (select public.participante_logado()));
create policy "presente: dono exclui" on public.presente
  for delete to authenticated
  using (participante_id = (select public.participante_logado()));
