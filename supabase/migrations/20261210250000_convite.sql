-- Link de convite (00-ideia-base.md, 7.1): ver o próprio link e registrar quem entrou por um link.
-- O prêmio (1 mês do plano Lábia) depende do pagamento confirmado pelo Stripe (stripe-webhook) + 7 dias.

create or replace function public.meu_convite()
returns jsonb
language sql
stable
security definer
set search_path to ''
as $function$
  select jsonb_build_object(
    'codigo', p.codigo_convite,
    'entraram', (select count(*) from public.indicacoes i where i.convidante_id = p.id),
    'assinaram', (select count(*) from public.indicacoes i
                  where i.convidante_id = p.id and i.status in ('aguardando_prazo', 'liberado')),
    'meses_ganhos', (select count(*) from public.indicacoes i
                     where i.convidante_id = p.id and i.status = 'liberado'))
  from public.perfis p
  where p.id = auth.uid();
$function$;

-- Chamado logo depois do login de quem chegou por um link. Só vale pra conta nova (até 3 dias)
-- e uma vez só. Não diz se o código existe: devolve false em qualquer recusa.
create or replace function public.registrar_convite(p_codigo text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_convidante uuid;
begin
  if v_uid is null or p_codigo is null or p_codigo !~ '^[a-z0-9-]{3,24}$' then
    return false;
  end if;
  select id into v_convidante from public.perfis where codigo_convite = p_codigo;
  if v_convidante is null or v_convidante = v_uid then
    return false;
  end if;
  if not exists (select 1 from auth.users u where u.id = v_uid and u.created_at > now() - interval '3 days') then
    return false;
  end if;
  insert into public.indicacoes (convidante_id, convidado_id)
  values (v_convidante, v_uid)
  on conflict (convidado_id) do nothing;
  return found;
end;
$function$;

revoke all on function public.meu_convite() from public, anon;
revoke all on function public.registrar_convite(text) from public, anon;
grant execute on function public.meu_convite() to authenticated;
grant execute on function public.registrar_convite(text) to authenticated;
