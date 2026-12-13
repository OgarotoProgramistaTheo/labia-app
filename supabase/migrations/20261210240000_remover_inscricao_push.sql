-- Desligar os avisos de um aparelho (tela de Perfil). Só apaga inscrição da própria pessoa.
create or replace function public.remover_inscricao_push(p_endpoint text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  delete from privado.inscricoes_push where endpoint = p_endpoint and usuario_id = v_uid;
  return true;
end;
$function$;

revoke all on function public.remover_inscricao_push(text) from public, anon;
grant execute on function public.remover_inscricao_push(text) to authenticated;
