-- Progresso: responder, concluir lição e ler o resumo. XP, vidas e sequência só mudam aqui.
-- Regras: 00-ideia-base.md, seção 7. XP só conta se a primeira tentativa no exercício acertar.

-- Dia do estudo no horário de Brasília (a sequência vira à meia-noite daqui).
create function privado.hoje()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Sao_Paulo')::date;
$$;

-- Plano que vale agora: assinatura fora de "ativa" conta como grátis.
create function privado.plano_de(p_usuario uuid)
returns public.plano
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select a.plano from public.assinaturas a where a.usuario_id = p_usuario and a.status = 'ativa'),
    'gratis'
  );
$$;

-- Tempo pra voltar vida. Grátis volta tudo de uma vez; os outros, uma por vez.
create function privado.intervalo_vida(p public.plano)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case p when 'corre' then interval '5 hours' when 'labia' then interval '2 hours' else interval '24 hours' end;
$$;

-- Põe de volta as vidas que o tempo já devolveu e trava a linha até o fim da transação.
-- vidas_contadas_em = quando a contagem da próxima volta começou.
create function privado.recarregar_vidas(p_usuario uuid)
returns public.progresso
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.progresso;
  v_plano public.plano := privado.plano_de(p_usuario);
  v_max int := privado.vidas_maximas(v_plano);
  v_intervalo interval := privado.intervalo_vida(v_plano);
  v_ganho int;
begin
  select * into p from public.progresso where usuario_id = p_usuario for update;
  if v_max is null or p.vidas >= v_max then
    return p;
  end if;

  if v_plano = 'gratis' then
    v_ganho := case when now() >= p.vidas_contadas_em + v_intervalo then v_max else 0 end;
  else
    v_ganho := floor(extract(epoch from now() - p.vidas_contadas_em) / extract(epoch from v_intervalo))::int;
  end if;

  if v_ganho > 0 then
    update public.progresso
    set vidas = least(v_max, vidas + v_ganho),
        vidas_contadas_em = case
          when vidas + v_ganho >= v_max then now()
          else vidas_contadas_em + v_ganho * v_intervalo
        end,
        atualizado_em = now()
    where usuario_id = p_usuario
    returning * into p;
  end if;
  return p;
end;
$$;

-- Resumo que o app mostra. Sequência que já quebrou aparece como 0.
create function privado.resumo(p public.progresso)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'xp', p.xp_total,
    'sequencia', case when p.ultimo_estudo_em >= privado.hoje() - 1 then p.sequencia_dias else 0 end,
    'estudou_hoje', coalesce(p.ultimo_estudo_em = privado.hoje(), false),
    'vidas', case when privado.vidas_maximas(privado.plano_de(p.usuario_id)) is null then null else p.vidas end,
    'vidas_voltam_em', case
      when privado.vidas_maximas(privado.plano_de(p.usuario_id)) is null
        or p.vidas >= privado.vidas_maximas(privado.plano_de(p.usuario_id)) then null
      else p.vidas_contadas_em + privado.intervalo_vida(privado.plano_de(p.usuario_id))
    end
  );
$$;

revoke execute on function privado.hoje(), privado.plano_de(uuid), privado.intervalo_vida(public.plano),
  privado.recarregar_vidas(uuid), privado.resumo(public.progresso) from public, anon, authenticated;

-- ---------------------------------------------------------------- o que o app chama

create function public.meu_progresso()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  return privado.resumo(privado.recarregar_vidas(auth.uid()));
end;
$$;

-- Corrige, guarda a resposta, dá XP ou tira vida. Repetir a mesma idempotência devolve o mesmo resultado.
create function public.responder(p_exercicio uuid, p_resposta jsonb, p_idempotencia uuid)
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
  p public.progresso;
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;

  select g.resposta, g.explicacao into v_gabarito, v_explicacao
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

-- Marca a lição e conta o dia na sequência. Só vale se todo exercício jogável já foi respondido.
create function public.concluir_licao(p_licao uuid)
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

  return privado.resumo(p);
end;
$$;

revoke execute on function public.meu_progresso(), public.responder(uuid, jsonb, uuid), public.concluir_licao(uuid)
  from public, anon;
grant execute on function public.meu_progresso(), public.responder(uuid, jsonb, uuid), public.concluir_licao(uuid)
  to authenticated;

-- A correção sem custo deixava ver o gabarito sem gastar vida. Agora tudo passa por responder().
drop function public.conferir_resposta(uuid, jsonb);
