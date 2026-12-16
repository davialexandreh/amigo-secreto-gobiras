-- Funções RPC (PIN e sessão)

-- Participante vinculado à sessão anônima atual (usada nas políticas RLS)
create function public.participante_logado()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select s.participante_id
  from public.sessao s
  where s.user_id = auth.uid()
    and s.expira_em > now();
$$;

create function public.criar_pin(p_participante_id bigint, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_nome text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'erro', 'Sessão inválida. Recarregue a página');
  end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'erro', 'O PIN deve ter 4 números');
  end if;

  select p.nome into v_nome from public.participante p where p.id = p_participante_id;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'Participante não encontrado');
  end if;

  insert into public.participante_pin (participante_id, pin_hash)
  values (p_participante_id, extensions.crypt(p_pin, extensions.gen_salt('bf')))
  on conflict (participante_id) do nothing;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'Este perfil já tem PIN');
  end if;

  update public.participante set tem_pin = true where id = p_participante_id;

  insert into public.sessao (user_id, participante_id, expira_em)
  values (v_uid, p_participante_id, now() + interval '7 days')
  on conflict (user_id) do update
    set participante_id = excluded.participante_id,
        expira_em = excluded.expira_em;

  return jsonb_build_object('ok', true,
    'participante', jsonb_build_object('id', p_participante_id, 'nome', v_nome));
end;
$$;

create function public.entrar(p_participante_id bigint, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_pin public.participante_pin%rowtype;
  v_nome text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'erro', 'Sessão inválida. Recarregue a página');
  end if;

  select * into v_pin
  from public.participante_pin
  where participante_id = p_participante_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'PIN ainda não criado');
  end if;

  if v_pin.bloqueado_ate is not null and v_pin.bloqueado_ate > now() then
    return jsonb_build_object('ok', false, 'erro', 'Muitas tentativas. Tente de novo em 15 minutos');
  end if;

  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    return jsonb_build_object('ok', false, 'erro', 'O PIN deve ter 4 números');
  end if;

  if v_pin.pin_hash <> extensions.crypt(p_pin, v_pin.pin_hash) then
    if v_pin.tentativas_falhas + 1 >= 5 then
      update public.participante_pin
        set tentativas_falhas = 0,
            bloqueado_ate = now() + interval '15 minutes'
        where participante_id = p_participante_id;
      return jsonb_build_object('ok', false,
        'erro', 'PIN incorreto. Muitas tentativas: tente de novo em 15 minutos');
    end if;
    update public.participante_pin
      set tentativas_falhas = tentativas_falhas + 1
      where participante_id = p_participante_id;
    return jsonb_build_object('ok', false, 'erro', 'PIN incorreto');
  end if;

  update public.participante_pin
    set tentativas_falhas = 0, bloqueado_ate = null
    where participante_id = p_participante_id;

  select p.nome into v_nome from public.participante p where p.id = p_participante_id;

  insert into public.sessao (user_id, participante_id, expira_em)
  values (v_uid, p_participante_id, now() + interval '7 days')
  on conflict (user_id) do update
    set participante_id = excluded.participante_id,
        expira_em = excluded.expira_em;

  return jsonb_build_object('ok', true,
    'participante', jsonb_build_object('id', p_participante_id, 'nome', v_nome));
end;
$$;

create function public.minha_sessao()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', p.id, 'nome', p.nome)
  from public.sessao s
  join public.participante p on p.id = s.participante_id
  where s.user_id = auth.uid()
    and s.expira_em > now();
$$;

create function public.sair()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.sessao where user_id = auth.uid();
$$;

-- Só admin (SQL Editor): select public.resetar_pin(<id>);
create function public.resetar_pin(p_participante_id bigint)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
  delete from public.participante_pin where participante_id = p_participante_id;
  delete from public.sessao where participante_id = p_participante_id;
  update public.participante set tem_pin = false where id = p_participante_id;
  return jsonb_build_object('ok', found);
end;
$$;

-- Permissões de execução
revoke execute on function public.participante_logado() from public, anon;
revoke execute on function public.criar_pin(bigint, text) from public, anon;
revoke execute on function public.entrar(bigint, text) from public, anon;
revoke execute on function public.minha_sessao() from public, anon;
revoke execute on function public.sair() from public, anon;
revoke execute on function public.resetar_pin(bigint) from public, anon, authenticated;

grant execute on function public.participante_logado() to authenticated;
grant execute on function public.criar_pin(bigint, text) to authenticated;
grant execute on function public.entrar(bigint, text) to authenticated;
grant execute on function public.minha_sessao() to authenticated;
grant execute on function public.sair() to authenticated;
