-- Sequência só conta no dia em que a pessoa respondeu algo da lição.
-- Antes, concluir de novo uma lição já feita (sem estudar) mantinha os dias de corre.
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
