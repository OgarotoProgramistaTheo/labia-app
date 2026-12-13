-- Prêmio do convite (00-ideia-base.md, 7.1): 1 mês do plano Lábia pra quem convidou,
-- depois do pagamento confirmado + 7 dias de arrependimento. Sem mexer no Stripe:
-- o mês vale pelo banco (privado.plano_de), por cima do plano pago se ele for menor.

alter table public.assinaturas add column if not exists premio_ate timestamptz;

-- Plano que vale agora: o maior entre o do Stripe e o do prêmio.
create or replace function privado.plano_de(p_usuario uuid)
returns public.plano
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(
    coalesce((select a.plano from public.assinaturas a where a.usuario_id = p_usuario and a.status = 'ativa'), 'gratis'),
    case when (select a.premio_ate from public.assinaturas a where a.usuario_id = p_usuario) > now()
         then 'labia'::public.plano else 'gratis'::public.plano end
  );
$$;

-- Roda 1x por dia (cron). Convidado ainda pagando: libera o mês (no máximo 12 por ano).
-- Convidado pediu reembolso ou cancelou antes (o webhook volta ele pro grátis): cancela o prêmio.
create or replace function privado.liberar_premios_convite()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_liberados integer := 0;
begin
  for r in
    select i.id, i.convidante_id, a.plano, a.status
    from public.indicacoes i
    join public.assinaturas a on a.usuario_id = i.convidado_id
    where i.status = 'aguardando_prazo' and i.libera_em <= now()
    order by i.libera_em
    for update of i
  loop
    if r.plano = 'gratis' or r.status not in ('ativa', 'em_atraso')
       or (select count(*) from public.indicacoes x
           where x.convidante_id = r.convidante_id and x.status = 'liberado'
             and x.libera_em > now() - interval '1 year') >= 12 then
      update public.indicacoes set status = 'cancelado' where id = r.id;
    else
      update public.indicacoes set status = 'liberado' where id = r.id;
      -- Soma 1 mês ao prêmio: se ainda tem prêmio valendo, emenda no fim dele.
      update public.assinaturas
        set premio_ate = greatest(coalesce(premio_ate, now()), now()) + interval '1 month', atualizado_em = now()
        where usuario_id = r.convidante_id;
      v_liberados := v_liberados + 1;
    end if;
  end loop;
  return v_liberados;
end;
$$;

revoke all on function privado.liberar_premios_convite() from public, anon, authenticated;

-- Quem convidou vê até quando vai o mês grátis.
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
                     where i.convidante_id = p.id and i.status = 'liberado'),
    'premio_ate', (select a.premio_ate from public.assinaturas a where a.usuario_id = p.id and a.premio_ate > now()))
  from public.perfis p
  where p.id = auth.uid();
$function$;

-- 9h de Brasília.
select cron.schedule('premios-convite', '0 12 * * *', 'select privado.liberar_premios_convite()');
