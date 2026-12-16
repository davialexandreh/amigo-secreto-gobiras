-- participante_logado() só é usada nas políticas RLS: tira da API (/rest/v1/rpc)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.participante_logado() set schema private;
-- as políticas referenciam a função por OID e passam a usar private.participante_logado()
