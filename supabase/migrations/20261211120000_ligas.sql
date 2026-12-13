-- Ligas da semana: bronze, prata, ouro, diamante e lenda. Cada um disputa o ranking só com quem
-- está na mesma liga. Na virada da semana, os primeiros sobem e os últimos descem.
-- Quanto mais alta a liga, menos gente sobe e mais gente desce (regra em privado.vagas_da_liga).
-- shortcut: um grupo por liga (todo mundo da liga junto). Dividir em grupos de ~30 quando tiver muita gente.

create type public.liga as enum ('bronze', 'prata', 'ouro', 'diamante', 'lenda');

-- Fica no schema privado: ninguém consegue mudar a própria liga pela API.
create table privado.ligas (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  liga public.liga not null default 'bronze',
  atualizado_em timestamptz not null default now()
);
alter table privado.ligas enable row level security;

create table privado.semanas_fechadas (
  inicio timestamptz primary key,
  fechada_em timestamptz not null default now()
);
alter table privado.semanas_fechadas enable row level security;

create function privado.liga_de(p_usuario uuid)
returns public.liga
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select l.liga from privado.ligas l where l.usuario_id = p_usuario), 'bronze');
$$;

-- Em um grupo de 10: bronze sobem 4, prata 3, ouro 2, diamante 1, lenda ninguém (é a última).
-- Descem: bronze ninguém (é a primeira), prata 1, ouro 2, diamante 3, lenda 4.
-- Grupo de outro tamanho: proporcional. Com 2 ou mais pessoas, sempre sobe pelo menos 1 (fora a lenda).
create function privado.vagas_da_liga(p_liga public.liga, p_total int, out sobem int, out descem int)
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_sobe int := case p_liga when 'bronze' then 4 when 'prata' then 3 when 'ouro' then 2 when 'diamante' then 1 else 0 end;
  v_desce int := case p_liga when 'bronze' then 0 when 'prata' then 1 when 'ouro' then 2 when 'diamante' then 3 else 4 end;
begin
  sobem := case when v_sobe = 0 or p_total < 2 then 0 else greatest(1, round(v_sobe * p_total / 10.0)::int) end;
  descem := least(round(v_desce * p_total / 10.0)::int, greatest(p_total - sobem, 0));
end;
$$;

-- Fecha a semana que acabou: só quem ganhou XP nela entra na conta. Rodar de novo não faz nada.
create function privado.fechar_semana_das_ligas()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fim timestamptz := privado.inicio_da_semana();
  v_inicio timestamptz := v_fim - interval '7 days';
  v_mudou int := 0;
begin
  insert into privado.semanas_fechadas (inicio) values (v_inicio) on conflict do nothing;
  if not found then
    return 0;
  end if;

  with soma as (
    select g.usuario_id, sum(g.xp)::int as xp from privado.ganhos_xp g
    where g.criado_em >= v_inicio and g.criado_em < v_fim group by g.usuario_id having sum(g.xp) > 0
  ),
  posicoes as (
    select s.usuario_id, privado.liga_de(s.usuario_id) as liga,
      row_number() over (partition by privado.liga_de(s.usuario_id) order by s.xp desc, s.usuario_id) as posicao,
      count(*) over (partition by privado.liga_de(s.usuario_id))::int as total
    from soma s
  ),
  novas as (
    select p.usuario_id,
      case
        when p.posicao <= v.sobem then (enum_range(p.liga, null))[2]
        when p.posicao > p.total - v.descem then (enum_range(null, p.liga))[array_length(enum_range(null, p.liga), 1) - 1]
        else p.liga
      end as liga
    from posicoes p cross join lateral privado.vagas_da_liga(p.liga, p.total) v
  )
  insert into privado.ligas (usuario_id, liga)
  select n.usuario_id, n.liga from novas n
  on conflict (usuario_id) do update set liga = excluded.liga, atualizado_em = now()
  where privado.ligas.liga is distinct from excluded.liga;
  get diagnostics v_mudou = row_count;
  return v_mudou;
end;
$$;

-- Ranking da semana agora é da liga da pessoa e diz quantos sobem e descem.
create or replace function public.ranking_da_semana()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_inicio timestamptz := privado.inicio_da_semana();
  v_liga public.liga;
  v_total int;
  v_sobem int;
  v_descem int;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  v_liga := privado.liga_de(v_uid);
  select count(*)::int into v_total from (
    select g.usuario_id from privado.ganhos_xp g
    where g.criado_em >= v_inicio and privado.liga_de(g.usuario_id) = v_liga
    group by g.usuario_id having sum(g.xp) > 0
  ) t;
  select v.sobem, v.descem into v_sobem, v_descem from privado.vagas_da_liga(v_liga, v_total) v;
  return (
    with soma as (
      select g.usuario_id, sum(g.xp)::int as xp from privado.ganhos_xp g
      where g.criado_em >= v_inicio and privado.liga_de(g.usuario_id) = v_liga
      group by g.usuario_id having sum(g.xp) > 0
    ),
    posicoes as (
      select s.usuario_id, s.xp, row_number() over (order by s.xp desc, s.usuario_id)::int as posicao, p.apelido
      from soma s join public.perfis p on p.id = s.usuario_id
    )
    select jsonb_build_object(
      'termina_em', v_inicio + interval '7 days',
      'liga', v_liga,
      'sobem', v_sobem,
      'descem', v_descem,
      'total', v_total,
      'linhas', coalesce((
        select jsonb_agg(jsonb_build_object(
          'posicao', x.posicao, 'apelido', x.apelido, 'xp', x.xp, 'eu', x.usuario_id = v_uid
        ) order by x.posicao)
        from (select * from posicoes order by posicao limit 30) x
      ), '[]'::jsonb),
      'eu', (select jsonb_build_object('posicao', posicao, 'xp', xp) from posicoes where usuario_id = v_uid)
    )
  );
end;
$$;

revoke execute on function privado.liga_de(uuid), privado.vagas_da_liga(public.liga, int),
  privado.fechar_semana_das_ligas() from public, anon, authenticated;

-- Segunda 00:05 em Brasília (03:05 UTC).
select cron.schedule('fechar-ligas', '5 3 * * 1', 'select privado.fechar_semana_das_ligas()');
