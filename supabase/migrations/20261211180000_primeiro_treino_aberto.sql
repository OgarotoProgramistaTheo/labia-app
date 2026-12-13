-- O primeiro treino com IA de cada trilha fica sempre aberto: é o diferencial da Lábia e
-- quem chega pelo anúncio tem que conseguir provar logo. Os outros seguem a ordem do mapa.
-- (O limite de treinos por dia do plano continua valendo: privado.gastar_treino.)
create or replace function privado.trancadas(p_usuario uuid, p_trilha uuid)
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
  ),
  primeiro_treino as (
    select distinct on (trilha_id) id from ordem where tipo = 'treino_ia' order by trilha_id, n
  )
  select o.id
  from ordem o
  cross join lateral (
    select a.id from ordem a
    where a.trilha_id = o.trilha_id and a.n < o.n and a.tipo <> 'treino_ia'
    order by a.n desc limit 1
  ) anterior
  where o.id not in (select id from primeiro_treino)
    and not exists (
      select 1 from public.licoes_concluidas c where c.usuario_id = p_usuario and c.licao_id = anterior.id
    );
$$;
