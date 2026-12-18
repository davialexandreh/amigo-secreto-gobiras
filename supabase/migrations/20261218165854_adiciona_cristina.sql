-- Nova participante
insert into public.participante (nome) values ('Cristina') on conflict (nome) do nothing;
