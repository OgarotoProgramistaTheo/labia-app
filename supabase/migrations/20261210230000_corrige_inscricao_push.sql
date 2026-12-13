-- O Postgres não aceita repetição {10,900} em regex (máximo 255): a validação quebrava pra todo aparelho.
create or replace function public.salvar_inscricao_push(p_endpoint text, p_p256dh text, p_auth text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.e_equipe() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if coalesce(p_endpoint, '') !~ '^https://\S+$' or length(p_endpoint) not between 18 and 900
     or coalesce(length(p_p256dh), 0) not between 20 and 200
     or coalesce(length(p_auth), 0) not between 10 and 100 then
    raise exception 'inscricao invalida' using errcode = '22023';
  end if;
  delete from privado.inscricoes_push where endpoint in (
    select endpoint from privado.inscricoes_push where usuario_id = v_uid and endpoint <> p_endpoint
    order by criado_em desc offset 4
  );
  insert into privado.inscricoes_push (endpoint, usuario_id, p256dh, auth)
  values (p_endpoint, v_uid, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set usuario_id = excluded.usuario_id, p256dh = excluded.p256dh, auth = excluded.auth;
  return true;
end;
$function$;
