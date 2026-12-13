-- Leituras do painel de admin: funil de retenção, exercícios que mais erram e ficha do usuário.
-- Só leem. Só a chave secreta (service_role) chama.

-- Dias com atividade de cada pessoa (resposta, treino ou lição concluída), no fuso de Brasília.
create or replace function privado.dias_ativos()
returns table (usuario_id uuid, dia date)
language sql
stable
security definer
set search_path = ''
as $$
  select usuario_id, (criado_em at time zone 'America/Sao_Paulo')::date from public.respostas
  union
  select usuario_id, (criado_em at time zone 'America/Sao_Paulo')::date from privado.treinos
  union
  select usuario_id, (concluida_em at time zone 'America/Sao_Paulo')::date from public.licoes_concluidas;
$$;
revoke all on function privado.dias_ativos() from public, anon, authenticated;

create or replace function public.admin_funil(p_dias int default 30)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select p.id, coalesce(p.origem, 'direto') origem, (p.criado_em at time zone 'America/Sao_Paulo')::date entrou
    from public.perfis p
  ),
  hoje as (select (now() at time zone 'America/Sao_Paulo')::date d),
  por_pessoa as (
    select b.id, b.origem, b.entrou,
      exists (select 1 from public.licoes_concluidas l where l.usuario_id = b.id) fez_licao,
      exists (select 1 from privado.dias_ativos() a where a.usuario_id = b.id and a.dia > b.entrou) voltou,
      exists (select 1 from privado.dias_ativos() a where a.usuario_id = b.id and a.dia >= b.entrou + 7) ficou,
      b.entrou <= (select d from hoje) - 1 pode_voltar,
      b.entrou <= (select d from hoje) - 7 pode_ficar
    from base b
  ),
  etapas as (
    select origem,
      count(*) cadastrou,
      count(*) filter (where fez_licao) fez_licao,
      count(*) filter (where pode_voltar) pode_voltar,
      count(*) filter (where voltou and pode_voltar) voltou,
      count(*) filter (where pode_ficar) pode_ficar,
      count(*) filter (where ficou and pode_ficar) ficou
    from por_pessoa group by grouping sets ((origem), ())
  )
  select jsonb_build_object(
    'por_dia', (
      select jsonb_agg(jsonb_build_object('dia', d, 'cadastros', (select count(*) from base where entrou = d), 'ativos', (select count(distinct usuario_id) from privado.dias_ativos() a where a.dia = d)) order by d)
      from generate_series((select d from hoje) - (greatest(1, least(p_dias, 120)) - 1), (select d from hoje), interval '1 day') g(dd), lateral (select dd::date d) x
    ),
    'funil', (select jsonb_agg(to_jsonb(e) - 'origem' || jsonb_build_object('origem', coalesce(e.origem, 'todas')) order by e.origem nulls first) from etapas e)
  );
$$;

create or replace function public.admin_exercicios_dificeis(p_minimo int default 5)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x order by x.taxa_erro desc, x.tentativas desc), '[]')
  from (
    select e.id, e.tipo, e.enunciado, l.id licao_id, l.nome licao, t.nome trilha,
      count(*) tentativas,
      count(*) filter (where not r.acertou) erros,
      round(100.0 * count(*) filter (where not r.acertou) / count(*)) taxa_erro,
      count(distinct r.usuario_id) pessoas
    from public.respostas r
    join public.exercicios e on e.id = r.exercicio_id
    join public.licoes l on l.id = e.licao_id
    join public.unidades u on u.id = l.unidade_id
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    group by e.id, l.id, t.id
    having count(*) >= greatest(1, p_minimo)
    order by 9 desc, 7 desc
    limit 40
  ) x;
$$;

create or replace function public.admin_ficha(p_usuario uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'respostas', (select jsonb_build_object('total', count(*), 'acertos', count(*) filter (where acertou)) from public.respostas where usuario_id = p_usuario),
    'dias_ativos', (select count(*) from privado.dias_ativos() where usuario_id = p_usuario),
    'licoes', (select coalesce(jsonb_agg(x order by x.em desc), '[]') from (
      select l.nome, t.nome trilha, c.concluida_em em
      from public.licoes_concluidas c
      join public.licoes l on l.id = c.licao_id
      join public.unidades u on u.id = l.unidade_id
      join public.secoes s on s.id = u.secao_id
      join public.trilhas t on t.id = s.trilha_id
      where c.usuario_id = p_usuario order by c.concluida_em desc limit 200) x),
    'extrato', (select coalesce(jsonb_agg(x order by x.criado_em desc), '[]') from (
      select valor, motivo, criado_em from public.movimentacoes where usuario_id = p_usuario order by criado_em desc limit 100) x),
    'treinos', (select coalesce(jsonb_agg(x order by x.criado_em desc), '[]') from (
      select tr.id, tr.criado_em, l.nome licao, e.enunciado, tr.mensagens, tr.avaliacao
      from privado.treinos tr
      join public.exercicios e on e.id = tr.exercicio_id
      join public.licoes l on l.id = e.licao_id
      where tr.usuario_id = p_usuario order by tr.criado_em desc limit 30) x),
    'indicou', (select count(*) from public.indicacoes where convidante_id = p_usuario)
  );
$$;

revoke all on function public.admin_funil(int) from public, anon, authenticated;
revoke all on function public.admin_exercicios_dificeis(int) from public, anon, authenticated;
revoke all on function public.admin_ficha(uuid) from public, anon, authenticated;
grant execute on function public.admin_funil(int) to service_role;
grant execute on function public.admin_exercicios_dificeis(int) to service_role;
grant execute on function public.admin_ficha(uuid) to service_role;
grant execute on function privado.dias_ativos() to service_role;
