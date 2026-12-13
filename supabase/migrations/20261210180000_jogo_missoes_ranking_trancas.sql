-- Jogo: lições trancadas na ordem do mapa, XP com data (missões do dia e ranking da semana) e apelido.
-- Erros com hint 'mostrar' têm mensagem escrita pra pessoa: o servidor do site repassa pro app.

-- ---------------------------------------------------------------- XP com data
-- Todo XP que entra no progresso vira uma linha aqui, venha de onde vier (lição, treino, o que vier depois).
create table privado.ganhos_xp (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  xp int not null check (xp > 0),
  criado_em timestamptz not null default now()
);
create index ganhos_xp_usuario_idx on privado.ganhos_xp (usuario_id, criado_em);
create index ganhos_xp_criado_idx on privado.ganhos_xp (criado_em);
alter table privado.ganhos_xp enable row level security;

create function privado.registrar_ganho_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.xp_total > old.xp_total then
    insert into privado.ganhos_xp (usuario_id, xp) values (new.usuario_id, new.xp_total - old.xp_total);
  end if;
  return new;
end;
$$;
create trigger progresso_ganho_xp after update of xp_total on public.progresso
  for each row execute function privado.registrar_ganho_xp();

-- O XP que já existia nas respostas entra com a data certa.
insert into privado.ganhos_xp (usuario_id, xp, criado_em)
select usuario_id, xp_ganho, criado_em from public.respostas where xp_ganho > 0;

-- Começo da semana (segunda, meia-noite de Brasília).
create function privado.inicio_da_semana()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
$$;

-- ---------------------------------------------------------------- lições trancadas
-- Uma lição abre quando a lição anterior da trilha (sem contar treino com IA) está feita.
-- Treino com IA não tranca nada: ele gasta cota do plano e é opcional pra seguir.
create function privado.trancadas(p_usuario uuid, p_trilha uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  with ordem as (
    select l.id, l.tipo, s.trilha_id,
           row_number() over (partition by s.trilha_id order by s.ordem, u.ordem, l.ordem, l.id) as n
    from public.licoes l
    join public.unidades u on u.id = l.unidade_id
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    where t.publicada and (p_trilha is null or s.trilha_id = p_trilha)
  )
  select o.id
  from ordem o
  cross join lateral (
    select a.id from ordem a
    where a.trilha_id = o.trilha_id and a.n < o.n and a.tipo <> 'treino_ia'
    order by a.n desc limit 1
  ) anterior
  where not exists (
    select 1 from public.licoes_concluidas c where c.usuario_id = p_usuario and c.licao_id = anterior.id
  );
$$;

create function privado.licao_aberta(p_usuario uuid, p_licao uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from privado.trancadas(
      p_usuario,
      (select s.trilha_id from public.licoes l
       join public.unidades u on u.id = l.unidade_id
       join public.secoes s on s.id = u.secao_id
       where l.id = p_licao)
    ) t where t = p_licao
  );
$$;

-- O app pergunta quais lições estão trancadas (de uma trilha ou de todas) pra desenhar o cadeado.
create function public.licoes_trancadas(p_trilha uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(t) from privado.trancadas(auth.uid(), p_trilha) t), '[]'::jsonb);
end;
$$;

create or replace function public.responder(p_exercicio uuid, p_resposta jsonb, p_idempotencia uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_gabarito jsonb;
  v_explicacao text;
  v_ja_tentou boolean;
  v_acertou boolean;
  v_xp int := 0;
  v_anterior public.respostas;
  v_licao uuid;
  p public.progresso;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;

  select g.resposta, g.explicacao, e.licao_id into v_gabarito, v_explicacao, v_licao
  from privado.gabaritos g
  join public.exercicios e on e.id = g.exercicio_id
  join public.licoes l on l.id = e.licao_id
  join public.unidades u on u.id = l.unidade_id
  join public.secoes s on s.id = u.secao_id
  join public.trilhas t on t.id = s.trilha_id
  where g.exercicio_id = p_exercicio and e.tipo <> 'conversa_ia' and t.publicada;
  if not found then
    raise exception 'exercicio nao encontrado' using errcode = 'P0002';
  end if;
  if not privado.licao_aberta(v_uid, v_licao) then
    raise exception 'Essa lição ainda tá trancada. Termina a anterior primeiro.' using errcode = 'P0001', hint = 'mostrar';
  end if;

  p := privado.recarregar_vidas(v_uid);

  select * into v_anterior from public.respostas where usuario_id = v_uid and idempotencia = p_idempotencia;
  if found then
    return privado.resumo(p) || jsonb_build_object(
      'acertou', v_anterior.acertou, 'resposta', v_gabarito, 'explicacao', v_explicacao, 'xp_ganho', v_anterior.xp_ganho
    );
  end if;

  if privado.vidas_maximas(privado.plano_de(v_uid)) is not null and p.vidas = 0 then
    return privado.resumo(p) || jsonb_build_object('sem_vidas', true);
  end if;

  v_acertou := v_gabarito = p_resposta;
  v_ja_tentou := exists (select 1 from public.respostas where usuario_id = v_uid and exercicio_id = p_exercicio);
  if v_acertou and not v_ja_tentou then
    v_xp := 10;
  end if;

  insert into public.respostas (usuario_id, exercicio_id, idempotencia, acertou, xp_ganho)
  values (v_uid, p_exercicio, p_idempotencia, v_acertou, v_xp);

  update public.progresso
  set xp_total = xp_total + v_xp,
      vidas = case
        when v_acertou or privado.vidas_maximas(privado.plano_de(v_uid)) is null then vidas
        else vidas - 1
      end,
      -- Perdeu a primeira vida com o tanque cheio: a contagem pra voltar começa agora.
      vidas_contadas_em = case
        when not v_acertou and vidas >= coalesce(privado.vidas_maximas(privado.plano_de(v_uid)), 0) then now()
        else vidas_contadas_em
      end,
      atualizado_em = now()
  where usuario_id = v_uid
  returning * into p;

  return privado.resumo(p) || jsonb_build_object(
    'acertou', v_acertou, 'resposta', v_gabarito, 'explicacao', v_explicacao, 'xp_ganho', v_xp
  );
end;
$$;

create or replace function public.concluir_licao(p_licao uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_hoje date := privado.hoje();
  p public.progresso;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if not privado.licao_aberta(v_uid, p_licao) then
    raise exception 'Essa lição ainda tá trancada. Termina a anterior primeiro.' using errcode = 'P0001', hint = 'mostrar';
  end if;

  if exists (
    select 1 from public.exercicios e
    where e.licao_id = p_licao and e.tipo <> 'conversa_ia'
      and not exists (select 1 from public.respostas r where r.usuario_id = v_uid and r.exercicio_id = e.id)
  ) or not exists (select 1 from public.exercicios e where e.licao_id = p_licao and e.tipo <> 'conversa_ia') then
    raise exception 'licao incompleta' using errcode = 'P0001';
  end if;

  insert into public.licoes_concluidas (usuario_id, licao_id) values (v_uid, p_licao)
  on conflict do nothing;

  p := privado.recarregar_vidas(v_uid);
  if exists (
    select 1 from public.respostas r
    join public.exercicios e on e.id = r.exercicio_id
    where r.usuario_id = v_uid and e.licao_id = p_licao
      and (r.criado_em at time zone 'America/Sao_Paulo')::date = v_hoje
  ) then
    update public.progresso
    set sequencia_dias = case
          when ultimo_estudo_em = v_hoje then sequencia_dias
          when ultimo_estudo_em = v_hoje - 1 then sequencia_dias + 1
          else 1
        end,
        ultimo_estudo_em = v_hoje,
        atualizado_em = now()
    where usuario_id = v_uid
    returning * into p;
  end if;

  return privado.resumo(p);
end;
$$;

-- ---------------------------------------------------------------- missões do dia
-- Três metas fixas por dia, contadas do que já está no banco. Viram à meia-noite de Brasília.
create function public.minhas_missoes()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_hoje date := privado.hoje();
  v_xp int;
  v_licoes int;
  v_acertos int;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  select coalesce(sum(xp), 0) into v_xp from privado.ganhos_xp
  where usuario_id = v_uid and (criado_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  select count(*) into v_licoes from public.licoes_concluidas
  where usuario_id = v_uid and (concluida_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  select count(*) into v_acertos from public.respostas
  where usuario_id = v_uid and acertou and (criado_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  return jsonb_build_array(
    jsonb_build_object('id', 'xp', 'titulo', 'Ganhe 30 XP', 'meta', 30, 'feito', least(v_xp, 30)),
    jsonb_build_object('id', 'licoes', 'titulo', 'Termine 2 lições', 'meta', 2, 'feito', least(v_licoes, 2)),
    jsonb_build_object('id', 'acertos', 'titulo', 'Acerte 10 exercícios', 'meta', 10, 'feito', least(v_acertos, 10))
  );
end;
$$;

-- ---------------------------------------------------------------- ranking da semana
-- Só apelido e XP da semana: nome, foto e e-mail dos outros nunca saem daqui.
create function public.ranking_da_semana()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_inicio timestamptz := privado.inicio_da_semana();
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  return (
    with soma as (
      select g.usuario_id, sum(g.xp)::int as xp from privado.ganhos_xp g
      where g.criado_em >= v_inicio group by g.usuario_id
    ),
    posicoes as (
      select s.usuario_id, s.xp, rank() over (order by s.xp desc)::int as posicao, p.apelido
      from soma s join public.perfis p on p.id = s.usuario_id
    )
    select jsonb_build_object(
      'termina_em', v_inicio + interval '7 days',
      'linhas', coalesce((
        select jsonb_agg(jsonb_build_object(
          'posicao', x.posicao, 'apelido', x.apelido, 'xp', x.xp, 'eu', x.usuario_id = v_uid
        ) order by x.posicao, x.apelido)
        from (select * from posicoes order by posicao, apelido limit 30) x
      ), '[]'::jsonb),
      'eu', (select jsonb_build_object('posicao', posicao, 'xp', xp) from posicoes where usuario_id = v_uid)
    )
  );
end;
$$;

-- ---------------------------------------------------------------- apelido no perfil
drop function public.salvar_perfil(text, text);
create function public.salvar_perfil(p_nome text, p_foto text, p_apelido text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_apelido text := nullif(lower(btrim(p_apelido)), '');
  v_resultado jsonb;
begin
  if v_apelido is not null and v_apelido !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'Apelido com 3 a 20 letras sem acento, números ou _.' using errcode = 'P0001', hint = 'mostrar';
  end if;
  update public.perfis
  set nome = nullif(btrim(p_nome), ''), foto = p_foto, apelido = v_apelido
  where id = (select auth.uid())
  returning jsonb_build_object('nome', nome, 'foto', foto, 'apelido', apelido) into v_resultado;
  return v_resultado;
exception when unique_violation then
  raise exception 'Esse apelido já é de outra pessoa. Tenta outro.' using errcode = 'P0001', hint = 'mostrar';
end;
$$;

revoke execute on function privado.registrar_ganho_xp(), privado.inicio_da_semana(),
  privado.trancadas(uuid, uuid), privado.licao_aberta(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.licoes_trancadas(uuid), public.minhas_missoes(), public.ranking_da_semana(),
  public.salvar_perfil(text, text, text) from public, anon;
grant execute on function public.licoes_trancadas(uuid), public.minhas_missoes(), public.ranking_da_semana(),
  public.salvar_perfil(text, text, text) to authenticated;
