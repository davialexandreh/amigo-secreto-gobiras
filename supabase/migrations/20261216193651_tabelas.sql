-- Tabelas, índices e trigger de updated_at
create extension if not exists pgcrypto with schema extensions;

create table public.participante (
  id bigint generated always as identity primary key,
  nome text not null unique,
  tem_pin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.participante_pin (
  participante_id bigint primary key references public.participante (id) on delete cascade,
  pin_hash text not null,
  tentativas_falhas int not null default 0,
  bloqueado_ate timestamptz
);

create table public.sessao (
  user_id uuid primary key references auth.users (id) on delete cascade,
  participante_id bigint not null references public.participante (id) on delete cascade,
  expira_em timestamptz not null default now() + interval '7 days'
);
create index sessao_participante_id_idx on public.sessao (participante_id);

create table public.presente (
  id bigint generated always as identity primary key,
  participante_id bigint not null references public.participante (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 120),
  links text[] not null default '{}' check (cardinality(links) <= 10),
  tamanho text check (char_length(tamanho) <= 100),
  cor text check (char_length(cor) <= 100),
  faixa_preco text check (char_length(faixa_preco) <= 100),
  prioridade text check (prioridade in ('alta', 'media', 'baixa')),
  observacoes text check (char_length(observacoes) <= 1000),
  foto_path text check (foto_path is null or foto_path like participante_id::text || '/%'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index presente_participante_id_idx on public.presente (participante_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger presente_set_updated_at
  before update on public.presente
  for each row execute function public.set_updated_at();
