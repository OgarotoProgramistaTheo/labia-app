-- Avisos no celular (Web Push): manhã, tarde e noite. Quem decide o texto e se manda é a
-- função lembretes; aqui ficam as inscrições dos aparelhos e o agendamento.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Configuração interna (chaves do push e a senha do agendador). Nunca sai pelo app.
create table privado.config (
  chave text primary key,
  valor jsonb not null
);
alter table privado.config enable row level security;
insert into privado.config (chave, valor)
values ('cron', jsonb_build_object('token', encode(extensions.gen_random_bytes(32), 'hex')));

create table privado.inscricoes_push (
  endpoint text primary key,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  criado_em timestamptz not null default now()
);
create index inscricoes_push_usuario_idx on privado.inscricoes_push (usuario_id);
alter table privado.inscricoes_push enable row level security;

-- Chave pública do push, que o navegador precisa pra se inscrever. Não é segredo.
create function public.chave_push()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select valor ->> 'publicKey' from privado.config where chave = 'vapid';
$$;

create function public.salvar_inscricao_push(p_endpoint text, p_p256dh text, p_auth text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if p_endpoint !~ '^https://[^\s]{10,900}$' or length(p_p256dh) not between 20 and 200
     or length(p_auth) not between 10 and 100 then
    raise exception 'inscricao invalida' using errcode = '22023';
  end if;
  -- Até 5 aparelhos por pessoa: sai o mais antigo.
  delete from privado.inscricoes_push where endpoint in (
    select endpoint from privado.inscricoes_push where usuario_id = v_uid and endpoint <> p_endpoint
    order by criado_em desc offset 4
  );
  insert into privado.inscricoes_push (endpoint, usuario_id, p256dh, auth)
  values (p_endpoint, v_uid, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set usuario_id = excluded.usuario_id, p256dh = excluded.p256dh, auth = excluded.auth;
  return true;
end;
$$;

revoke execute on function public.chave_push(), public.salvar_inscricao_push(text, text, text) from public, anon;
grant execute on function public.chave_push(), public.salvar_inscricao_push(text, text, text) to authenticated;

-- Chama a função lembretes com a senha do agendador.
create function privado.disparar_lembretes(p_turno text)
returns bigint
language sql
security definer
set search_path = ''
as $$
  select net.http_post(
    url := 'https://SEU-PROJETO.supabase.co/functions/v1/lembretes',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-lembrete', (select valor ->> 'token' from privado.config where chave = 'cron')
    ),
    body := jsonb_build_object('turno', p_turno),
    timeout_milliseconds := 30000
  );
$$;
revoke execute on function privado.disparar_lembretes(text) from public, anon, authenticated;

-- Horário de Brasília: 9h, 14h e 20h (o cron roda em UTC).
select cron.schedule('lembrete-manha', '0 12 * * *', $$select privado.disparar_lembretes('manha')$$);
select cron.schedule('lembrete-tarde', '0 17 * * *', $$select privado.disparar_lembretes('tarde')$$);
select cron.schedule('lembrete-noite', '0 23 * * *', $$select privado.disparar_lembretes('noite')$$);
