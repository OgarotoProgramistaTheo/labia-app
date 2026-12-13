// Recebe os avisos do Stripe e atualiza o plano no banco.
// Fecha por padrão: sem segredo configurado ou com assinatura inválida, nada muda.
// Cada evento é processado uma vez (privado.eventos_stripe). O estado da assinatura
// é sempre buscado de novo no Stripe, então a ordem dos avisos não importa.
// deno-lint-ignore-file no-explicit-any
import postgres from 'npm:postgres@3.4.5';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 1 });
const enc = new TextEncoder();
const PLANOS = ['corre', 'labia', 'fechador'];
const PERIODOS = ['mensal', 'anual'];
const TOLERANCIA_S = 300;

function iguais(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function assinaturaValida(corpo: string, cabecalho: string | null, segredo: string) {
  if (!cabecalho) return false;
  const partes = cabecalho.split(',').map((p) => p.trim().split('=', 2));
  const t = partes.find(([k]) => k === 't')?.[1];
  const v1 = partes.filter(([k]) => k === 'v1').map(([, v]) => v ?? '');
  if (!t || v1.length === 0 || Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCIA_S) return false;
  const chave = await crypto.subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', chave, enc.encode(`${t}.${corpo}`)));
  const esperado = Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
  return v1.some((v) => iguais(v, esperado));
}

async function stripeGet(caminho: string, metodo = 'GET'): Promise<any> {
  const r = await fetch(`https://api.stripe.com/v1/${caminho}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${Deno.env.get('STRIPE_SECRET_KEY')}` },
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Stripe ${caminho}: ${j?.error?.message ?? r.status}`);
  return j;
}

const id = (v: any): string | null => (typeof v === 'string' ? v : v?.id ?? null);

function idDaAssinatura(evento: any): string | null {
  const o = evento.data?.object ?? {};
  switch (evento.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
    case 'checkout.session.async_payment_failed':
      return o.mode === 'subscription' ? id(o.subscription) : null;
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      return o.id ?? null;
    case 'invoice.paid':
    case 'invoice.payment_failed':
      return id(o.parent?.subscription_details?.subscription ?? o.subscription);
    default:
      return null;
  }
}

async function aplicarPlano(tx: any, uid: string, plano: string, periodo: string | null, status: string, renovaEm: Date | null) {
  const [antes] = await tx`select plano from public.assinaturas where usuario_id = ${uid} for update`;
  await tx`update public.assinaturas
           set plano = ${plano}::public.plano, periodo = ${periodo}::public.periodo_plano,
               status = ${status}::public.status_assinatura, renova_em = ${renovaEm}, atualizado_em = now()
           where usuario_id = ${uid}`;
  if (antes?.plano !== plano) {
    // Trocou de plano: vidas cheias no máximo do plano novo (infinitas = mantém o número).
    await tx`update public.progresso
             set vidas = coalesce(privado.vidas_maximas(${plano}::public.plano), vidas),
                 vidas_contadas_em = now(), atualizado_em = now()
             where usuario_id = ${uid}`;
  }
}

async function sincronizar(tx: any, subId: string) {
  const sub = await stripeGet(`subscriptions/${subId}`);
  const [cli] = await tx`select usuario_id, subscription_id from privado.clientes_stripe where customer_id = ${id(sub.customer)}`;
  if (!cli) {
    console.warn('assinatura de cliente desconhecido', sub.id);
    return;
  }
  const item = sub.items?.data?.[0];
  const [plano, periodo] = String(item?.price?.lookup_key ?? '').split('_');
  if (!PLANOS.includes(plano) || !PERIODOS.includes(periodo)) {
    console.warn('preço sem lookup_key da Lábia', sub.id);
    return;
  }
  const fim = item?.current_period_end ?? sub.current_period_end;
  const renovaEm = fim ? new Date(fim * 1000) : null;

  if (['active', 'trialing', 'past_due'].includes(sub.status)) {
    await tx`update privado.clientes_stripe set subscription_id = ${sub.id} where usuario_id = ${cli.usuario_id}`;
    await aplicarPlano(tx, cli.usuario_id, plano, periodo, sub.status === 'past_due' ? 'em_atraso' : 'ativa', renovaEm);
    // Convite: começa a contar os 7 dias de arrependimento antes de liberar o prêmio.
    await tx`update public.indicacoes set status = 'aguardando_prazo', libera_em = now() + interval '7 days'
             where convidado_id = ${cli.usuario_id} and status = 'aguardando_pagamento'`;
  } else if (
    ['canceled', 'unpaid', 'incomplete_expired', 'paused'].includes(sub.status) &&
    (cli.subscription_id === null || cli.subscription_id === sub.id)
  ) {
    await aplicarPlano(tx, cli.usuario_id, 'gratis', null, sub.status === 'canceled' ? 'cancelada' : 'expirada', null);
  }
  // 'incomplete' (ex.: Pix ainda não pago): espera o próximo aviso.
}

/**
 * Contestação no cartão ou reembolso total: cancela a assinatura na hora (o plano volta pro grátis).
 * Sem isso, quem contesta recebe o dinheiro de volta e continua com o plano.
 */
async function cancelarPorEstorno(tx: any, evento: any): Promise<string | null> {
  const o = evento.data?.object ?? {};
  let cliente: string | null = null;
  if (evento.type === 'charge.dispute.created') {
    cliente = id((await stripeGet(`charges/${id(o.charge)}`)).customer);
  } else if (evento.type === 'charge.refunded' && o.refunded === true) {
    cliente = id(o.customer);
  }
  if (!cliente) return null;
  const [cli] = await tx`select subscription_id from privado.clientes_stripe where customer_id = ${cliente}`;
  if (!cli?.subscription_id) return null;
  const sub = await stripeGet(`subscriptions/${cli.subscription_id}`);
  if (sub.status !== 'canceled') await stripeGet(`subscriptions/${sub.id}`, 'DELETE');
  return sub.id;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('método inválido', { status: 405 });
  const segredo = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!segredo || !Deno.env.get('STRIPE_SECRET_KEY')) {
    console.error('webhook sem STRIPE_WEBHOOK_SECRET ou STRIPE_SECRET_KEY');
    return new Response('não configurado', { status: 500 });
  }

  const corpo = await req.text();
  if (!(await assinaturaValida(corpo, req.headers.get('Stripe-Signature'), segredo))) {
    return new Response('assinatura inválida', { status: 400 });
  }

  const evento = JSON.parse(corpo);
  try {
    await sql.begin(async (tx: any) => {
      const novo = await tx`insert into privado.eventos_stripe (id, tipo) values (${evento.id}, ${evento.type})
                            on conflict do nothing returning id`;
      if (novo.length === 0) return;
      const subId = idDaAssinatura(evento) ?? (await cancelarPorEstorno(tx, evento));
      if (subId) await sincronizar(tx, subId);
    });
    return new Response('ok');
  } catch (e) {
    console.error(evento.type, evento.id, e);
    return new Response('erro', { status: 500 });
  }
});
