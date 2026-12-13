-- O treino do dia só é gasto quando o cliente responde a primeira fala (dentro da mesma transação).
-- Se a IA falhar, a transação desfaz e a pessoa não perde o treino. Abrir a conversa só confere o limite.

create function privado.pode_treinar(p_usuario uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p.treinos_ia_dia is distinct from privado.hoje()
      or p.treinos_ia_hoje < privado.treinos_por_dia(privado.plano_de(p_usuario))
  from public.progresso p
  where p.usuario_id = p_usuario;
$$;

-- Gasta um treino do dia. false quando o limite de hoje acabou.
create function privado.gastar_treino(p_usuario uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := privado.hoje();
begin
  update public.progresso
  set treinos_ia_hoje = case when treinos_ia_dia = v_hoje then treinos_ia_hoje + 1 else 1 end,
      treinos_ia_dia = v_hoje,
      atualizado_em = now()
  where usuario_id = p_usuario
    and (treinos_ia_dia is distinct from v_hoje
         or treinos_ia_hoje < privado.treinos_por_dia(privado.plano_de(p_usuario)));
  return found;
end;
$$;

create or replace function privado.comecar_treino(p_usuario uuid, p_exercicio uuid, p_abertura text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not privado.pode_treinar(p_usuario) then
    return null;
  end if;
  insert into privado.treinos (usuario_id, exercicio_id, mensagens)
  values (p_usuario, p_exercicio, jsonb_build_array(jsonb_build_object('de', 'cliente', 'texto', p_abertura)))
  returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function privado.pode_treinar(uuid), privado.gastar_treino(uuid) from public, anon, authenticated;
