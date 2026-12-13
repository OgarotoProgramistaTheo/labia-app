-- Conquistas: medalhas que o servidor confere sozinho. Cada uma paga comissão uma vez só.

create table privado.conquistas_ganhas (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  conquista text not null,
  ganha_em timestamptz not null default now(),
  primary key (usuario_id, conquista)
);
alter table privado.conquistas_ganhas enable row level security;

-- Lista das medalhas com o quanto a pessoa já fez de cada uma.
create function privado.conquistas_de(p_usuario uuid)
returns table (n int, id text, nome text, descricao text, meta int, feito int, moedas int)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_licoes int;
  v_acertos int;
  v_xp int;
  v_sequencia int;
  v_treinos int;
  v_trilhas int;
  v_dias_cheios int;
begin
  select count(*) into v_licoes from public.licoes_concluidas where usuario_id = p_usuario;
  select count(*) into v_acertos from public.respostas where usuario_id = p_usuario and acertou;
  select coalesce(max(xp_total), 0), coalesce(max(sequencia_dias), 0) into v_xp, v_sequencia
  from public.progresso where usuario_id = p_usuario;
  select count(*) into v_treinos from privado.treinos
  where usuario_id = p_usuario and (avaliacao ->> 'nota')::numeric >= 7;
  -- Trilha completa: toda lição dela concluída.
  select count(*) into v_trilhas from (
    select s.trilha_id
    from public.licoes l
    join public.unidades u on u.id = l.unidade_id
    join public.secoes s on s.id = u.secao_id
    left join public.licoes_concluidas c on c.licao_id = l.id and c.usuario_id = p_usuario
    group by s.trilha_id
    having count(*) = count(c.licao_id)
  ) t;
  select count(*) into v_dias_cheios from (
    select dia from privado.missoes_pagas where usuario_id = p_usuario group by dia having count(*) >= 3
  ) d;

  return query values
    (1, 'primeira_licao', 'Primeiro passo', 'Termine sua primeira lição.', 1, least(v_licoes, 1), 10),
    (2, 'licoes_10', 'Pegando o jeito', 'Termine 10 lições.', 10, least(v_licoes, 10), 30),
    (3, 'licoes_50', 'Vendedor de verdade', 'Termine 50 lições.', 50, least(v_licoes, 50), 100),
    (4, 'corre_3', 'Esquentando', 'Chegue a 3 dias de corre.', 3, least(v_sequencia, 3), 20),
    (5, 'corre_7', 'Semana cheia', 'Chegue a 7 dias de corre.', 7, least(v_sequencia, 7), 50),
    (6, 'corre_30', 'Ninguém para', 'Chegue a 30 dias de corre.', 30, least(v_sequencia, 30), 150),
    (7, 'acertos_100', 'Mira boa', 'Acerte 100 exercícios.', 100, least(v_acertos, 100), 50),
    (8, 'xp_500', 'Meio milhar', 'Junte 500 XP.', 500, least(v_xp, 500), 50),
    (9, 'treino_ia', 'Lábia afiada', 'Passe num treino com o cliente da IA.', 1, least(v_treinos, 1), 20),
    (10, 'missoes_dia', 'Dia completo', 'Pegue a comissão das 3 missões no mesmo dia.', 1, least(v_dias_cheios, 1), 20),
    (11, 'trilha', 'Trilha zerada', 'Termine todas as lições de uma trilha.', 1, least(v_trilhas, 1), 200);
end;
$$;

-- Registra e paga as medalhas novas. Devolve as que acabaram de sair.
create function privado.checar_conquistas(p_usuario uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_novas jsonb := '[]'::jsonb;
  c record;
begin
  for c in select * from privado.conquistas_de(p_usuario) k where k.feito >= k.meta order by k.n loop
    insert into privado.conquistas_ganhas (usuario_id, conquista) values (p_usuario, c.id)
    on conflict do nothing;
    if found then
      update public.progresso set comissao = comissao + c.moedas, atualizado_em = now()
      where usuario_id = p_usuario;
      insert into public.movimentacoes (usuario_id, valor, motivo)
      values (p_usuario, c.moedas, 'conquista:' || c.id);
      v_novas := v_novas || jsonb_build_object('id', c.id, 'nome', c.nome, 'moedas', c.moedas);
    end if;
  end loop;
  return v_novas;
end;
$$;

-- Fim da lição: já confere as medalhas e devolve as novas.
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
  v_novas jsonb;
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

  v_novas := privado.checar_conquistas(v_uid);
  select * into p from public.progresso where usuario_id = v_uid;
  return privado.resumo(p) || jsonb_build_object('conquistas_novas', v_novas);
end;
$$;

-- Tela de conquistas. Confere antes de listar, assim nada fica pra trás.
create function public.minhas_conquistas()
returns jsonb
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
  perform privado.checar_conquistas(v_uid);
  return (
    select jsonb_agg(jsonb_build_object(
      'id', k.id, 'nome', k.nome, 'descricao', k.descricao, 'meta', k.meta, 'feito', k.feito,
      'moedas', k.moedas, 'ganha_em', g.ganha_em
    ) order by k.n)
    from privado.conquistas_de(v_uid) k
    left join privado.conquistas_ganhas g on g.usuario_id = v_uid and g.conquista = k.id
  );
end;
$$;

revoke execute on function privado.conquistas_de(uuid), privado.checar_conquistas(uuid) from public, anon, authenticated;
revoke execute on function public.minhas_conquistas() from public, anon;
grant execute on function public.minhas_conquistas() to authenticated;
