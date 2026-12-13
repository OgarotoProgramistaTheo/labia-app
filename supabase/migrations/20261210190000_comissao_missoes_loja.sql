-- Comissão (a moeda da Lábia): missão do dia completa paga, e a loja troca por vidas ou protetor de corre.
-- Tudo calculado aqui. O app só pede "resgatar a missão x" ou "comprar o item y".

alter table public.progresso
  add column protetores int not null default 0 check (protetores between 0 and 2);

-- Cada missão paga uma vez por dia.
create table privado.missoes_pagas (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  dia date not null,
  missao text not null,
  primary key (usuario_id, dia, missao)
);
alter table privado.missoes_pagas enable row level security;

-- Resumo do progresso agora traz a comissão e os protetores.
-- A sequência continua viva enquanto os dias perdidos couberem nos protetores.
create or replace function privado.resumo(p public.progresso)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'xp', p.xp_total,
    'sequencia', case when privado.hoje() - p.ultimo_estudo_em - 1 <= p.protetores then p.sequencia_dias else 0 end,
    'estudou_hoje', coalesce(p.ultimo_estudo_em = privado.hoje(), false),
    'vidas', case when privado.vidas_maximas(privado.plano_de(p.usuario_id)) is null then null else p.vidas end,
    'vidas_voltam_em', case
      when privado.vidas_maximas(privado.plano_de(p.usuario_id)) is null
        or p.vidas >= privado.vidas_maximas(privado.plano_de(p.usuario_id)) then null
      else p.vidas_contadas_em + privado.intervalo_vida(privado.plano_de(p.usuario_id))
    end,
    'moedas', p.comissao,
    'protetores', p.protetores
  );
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
    -- Dias sem estudo no meio são cobertos pelos protetores (um por dia perdido).
    set sequencia_dias = case
          when ultimo_estudo_em = v_hoje then sequencia_dias
          when v_hoje - ultimo_estudo_em - 1 <= protetores then sequencia_dias + 1
          else 1
        end,
        protetores = case
          when ultimo_estudo_em < v_hoje and v_hoje - ultimo_estudo_em - 1 <= protetores
            then protetores - (v_hoje - ultimo_estudo_em - 1)
          else protetores
        end,
        ultimo_estudo_em = v_hoje,
        atualizado_em = now()
    where usuario_id = v_uid
    returning * into p;
  end if;

  return privado.resumo(p);
end;
$$;

-- As três missões do dia, com o prêmio e se já foi resgatada.
create function privado.missoes_de(p_usuario uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hoje date := privado.hoje();
  v_xp int;
  v_licoes int;
  v_acertos int;
begin
  select coalesce(sum(xp), 0) into v_xp from privado.ganhos_xp
  where usuario_id = p_usuario and (criado_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  select count(*) into v_licoes from public.licoes_concluidas
  where usuario_id = p_usuario and (concluida_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  select count(*) into v_acertos from public.respostas
  where usuario_id = p_usuario and acertou and (criado_em at time zone 'America/Sao_Paulo')::date = v_hoje;
  return (
    select jsonb_agg(m.obj || jsonb_build_object('resgatada', exists (
      select 1 from privado.missoes_pagas pg
      where pg.usuario_id = p_usuario and pg.dia = v_hoje and pg.missao = m.obj ->> 'id'
    )) order by m.n)
    from (values
      (1, jsonb_build_object('id', 'xp', 'titulo', 'Ganhe 30 XP', 'meta', 30, 'feito', least(v_xp, 30), 'moedas', 10)),
      (2, jsonb_build_object('id', 'licoes', 'titulo', 'Termine 2 lições', 'meta', 2, 'feito', least(v_licoes, 2), 'moedas', 15)),
      (3, jsonb_build_object('id', 'acertos', 'titulo', 'Acerte 10 exercícios', 'meta', 10, 'feito', least(v_acertos, 10), 'moedas', 10))
    ) as m(n, obj)
  );
end;
$$;

create or replace function public.minhas_missoes()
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
  return privado.missoes_de(auth.uid());
end;
$$;

-- Pega o prêmio de uma missão completa. Repetir não paga de novo.
create function public.resgatar_missao(p_missao text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_missao jsonb;
  p public.progresso;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  select m.value into v_missao from jsonb_array_elements(privado.missoes_de(v_uid)) as m where m.value ->> 'id' = p_missao;
  if v_missao is null or (v_missao ->> 'feito')::int < (v_missao ->> 'meta')::int then
    raise exception 'Essa missão ainda não tá completa.' using errcode = 'P0001', hint = 'mostrar';
  end if;

  insert into privado.missoes_pagas (usuario_id, dia, missao) values (v_uid, privado.hoje(), p_missao)
  on conflict do nothing;
  if found then
    update public.progresso set comissao = comissao + (v_missao ->> 'moedas')::int, atualizado_em = now()
    where usuario_id = v_uid;
    insert into public.movimentacoes (usuario_id, valor, motivo)
    values (v_uid, (v_missao ->> 'moedas')::int, 'missao:' || p_missao);
  end if;

  p := privado.recarregar_vidas(v_uid);
  return jsonb_build_object('progresso', privado.resumo(p), 'missoes', privado.missoes_de(v_uid));
end;
$$;

-- Loja: troca comissão por vidas cheias ou por um protetor de corre (no máximo 2 guardados).
create function public.comprar(p_item text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_preco int := case p_item when 'vidas' then 50 when 'protetor' then 100 end;
  v_max int;
  p public.progresso;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if v_preco is null then
    raise exception 'Esse item não existe.' using errcode = 'P0001', hint = 'mostrar';
  end if;

  p := privado.recarregar_vidas(v_uid);
  select * into p from public.progresso where usuario_id = v_uid for update;
  v_max := privado.vidas_maximas(privado.plano_de(v_uid));

  if p.comissao < v_preco then
    raise exception 'Falta comissão. Completa as missões do dia pra juntar mais.' using errcode = 'P0001', hint = 'mostrar';
  end if;
  if p_item = 'vidas' and (v_max is null or p.vidas >= v_max) then
    raise exception 'Suas vidas já estão cheias.' using errcode = 'P0001', hint = 'mostrar';
  end if;
  if p_item = 'protetor' and p.protetores >= 2 then
    raise exception 'Você já tem 2 protetores, que é o máximo.' using errcode = 'P0001', hint = 'mostrar';
  end if;

  update public.progresso
  set comissao = comissao - v_preco,
      vidas = case when p_item = 'vidas' then v_max else vidas end,
      vidas_contadas_em = case when p_item = 'vidas' then now() else vidas_contadas_em end,
      protetores = case when p_item = 'protetor' then protetores + 1 else protetores end,
      atualizado_em = now()
  where usuario_id = v_uid
  returning * into p;
  insert into public.movimentacoes (usuario_id, valor, motivo) values (v_uid, -v_preco, 'loja:' || p_item);

  return privado.resumo(p);
end;
$$;

revoke execute on function privado.missoes_de(uuid) from public, anon, authenticated;
revoke execute on function public.resgatar_missao(text), public.comprar(text) from public, anon;
grant execute on function public.resgatar_missao(text), public.comprar(text) to authenticated;
