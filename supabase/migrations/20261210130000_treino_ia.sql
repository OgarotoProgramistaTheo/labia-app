-- Treino com IA: a conversa fica guardada aqui (o app não consegue forjar a fala do cliente),
-- o limite por dia segue o plano e a nota boa dá XP e conclui a lição. Quem chama é a função "treino".

create table privado.treinos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  exercicio_id uuid not null references public.exercicios (id) on delete cascade,
  mensagens jsonb not null default '[]'::jsonb check (jsonb_typeof(mensagens) = 'array'),
  avaliacao jsonb,
  criado_em timestamptz not null default now()
);
create index treinos_usuario_idx on privado.treinos (usuario_id, criado_em desc);
alter table privado.treinos enable row level security;

-- Treinos por dia (00-ideia-base.md, seção 7). Fechador: "uso justo" de 60.
create function privado.treinos_por_dia(p public.plano)
returns int
language sql
immutable
set search_path = ''
as $$
  select case p when 'gratis' then 2 when 'corre' then 5 when 'labia' then 20 else 60 end;
$$;

-- Gasta um treino do dia e abre a conversa. Devolve null quando o limite de hoje acabou.
create function privado.comecar_treino(p_usuario uuid, p_exercicio uuid, p_abertura text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := privado.hoje();
  v_id uuid;
begin
  update public.progresso
  set treinos_ia_hoje = case when treinos_ia_dia = v_hoje then treinos_ia_hoje + 1 else 1 end,
      treinos_ia_dia = v_hoje,
      atualizado_em = now()
  where usuario_id = p_usuario
    and (treinos_ia_dia is distinct from v_hoje
         or treinos_ia_hoje < privado.treinos_por_dia(privado.plano_de(p_usuario)));
  if not found then
    return null;
  end if;

  insert into privado.treinos (usuario_id, exercicio_id, mensagens)
  values (p_usuario, p_exercicio, jsonb_build_array(jsonb_build_object('de', 'cliente', 'texto', p_abertura)))
  returning id into v_id;
  return v_id;
end;
$$;

-- Guarda a avaliação, conta o dia na sequência e, com nota 7 ou mais pela primeira vez na lição, dá 20 XP.
create function privado.fechar_treino(p_treino uuid, p_avaliacao jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := privado.hoje();
  v_usuario uuid;
  v_licao uuid;
  v_aprovado boolean := (p_avaliacao ->> 'nota')::numeric >= 7;
  v_xp int := 0;
  v_novas int := 0;
  p public.progresso;
begin
  update privado.treinos t set avaliacao = p_avaliacao
  where t.id = p_treino and t.avaliacao is null
  returning t.usuario_id, (select e.licao_id from public.exercicios e where e.id = t.exercicio_id)
  into v_usuario, v_licao;
  if not found then
    raise exception 'treino ja avaliado ou inexistente' using errcode = 'P0001';
  end if;

  if v_aprovado then
    insert into public.licoes_concluidas (usuario_id, licao_id) values (v_usuario, v_licao)
    on conflict do nothing;
    get diagnostics v_novas = row_count;
    v_xp := case when v_novas > 0 then 20 else 0 end;
  end if;

  p := privado.recarregar_vidas(v_usuario);
  update public.progresso
  set xp_total = xp_total + v_xp,
      sequencia_dias = case
        when ultimo_estudo_em = v_hoje then sequencia_dias
        when ultimo_estudo_em = v_hoje - 1 then sequencia_dias + 1
        else 1
      end,
      ultimo_estudo_em = v_hoje,
      atualizado_em = now()
  where usuario_id = v_usuario
  returning * into p;

  return privado.resumo(p) || jsonb_build_object('aprovado', v_aprovado, 'xp_ganho', v_xp);
end;
$$;

revoke execute on function privado.treinos_por_dia(public.plano), privado.comecar_treino(uuid, uuid, text),
  privado.fechar_treino(uuid, jsonb) from public, anon, authenticated;
