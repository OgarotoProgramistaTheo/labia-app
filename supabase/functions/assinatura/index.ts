// Abre o pagamento (checkout) ou a área de gerenciar assinatura do Stripe.
// POST { acao: 'checkout', plano: 'corre'|'labia'|'fechador', periodo: 'mensal'|'anual' }
// POST { acao: 'portal' }
// POST { acao: 'aquecer' }: a tela de planos chama ao abrir, pra função já estar ligada no clique.
// Exige usuário logado: o portão do Supabase confere o token (verify_jwt) antes de chegar aqui.
// O plano só é liberado depois, pelo webhook, quando o Stripe confirma o pagamento.
// Feito pra ser rápido: nada de chamada extra pra conferir login nem pra achar o preço.
// deno-lint-ignore-file no-explicit-any
import postgres from 'npm:postgres@3.4.5';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 1 });
// Preços cadastrados no Stripe (lookup_key plano_periodo). Mudou o preço lá? Atualiza aqui.
const PRECOS: Record<string, string> = {
  corre_mensal: 'price_1Uk9ExQgtHYedVB2cUyPrFQO',
  corre_anual: 'price_1Uk9ExQgtHYedVB2PijPHnkE',
  labia_mensal: 'price_1Uk9EyQgtHYedVB2B9ewcu4a',
  labia_anual: 'price_1Uk9EyQgtHYedVB24YHiHZv4',
  fechador_mensal: 'price_1Uk9EzQgtHYedVB2IFFfJafR',
  fechador_anual: 'price_1Uk9F0QgtHYedVB25iq41UuN',
};
const SITE = (Deno.env.get('SITE_URL') ?? 'https://labia.labia-app.workers.dev').replace(/\/$/, '');
// Portal só com os planos da Lábia (a conta do Stripe é dividida com outro produto).
const PORTAL = Deno.env.get('STRIPE_PORTAL_CONFIG') ?? 'bpc_1Ul97rQgtHYedVB2gGaiX4sZ';
const ORIGENS = new Set([SITE, 'http://localhost:5510', 'http://localhost:5511']);

async function stripe(caminho: string, params: Record<string, string>, metodo = 'POST', idem?: string): Promise<any> {
  const chave = Deno.env.get('STRIPE_SECRET_KEY');
  if (!chave) throw new Error('STRIPE_SECRET_KEY ausente');
  const qs = new URLSearchParams(params);
  const url = `https://api.stripe.com/v1/${caminho}${metodo === 'GET' ? `?${qs}` : ''}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${chave}` };
  if (idem) headers['Idempotency-Key'] = idem;
  const r = await fetch(url, { method: metodo, headers, body: metodo === 'GET' ? undefined : qs });
  const j = await r.json();
  if (!r.ok) throw new Error(`Stripe ${caminho}: ${j?.error?.message ?? r.status}`);
  return j;
}

/** Id e e-mail de quem chamou, lidos do token que o portão do Supabase já validou. */
function lerToken(cabecalho: string | null): { id: string; email?: string } | null {
  try {
    const parte = cabecalho?.replace(/^Bearer\s+/i, '').split('.')[1];
    if (!parte) return null;
    const p = JSON.parse(atob(parte.replace(/-/g, '+').replace(/_/g, '/')));
    return p?.role === 'authenticated' && typeof p.sub === 'string' ? { id: p.sub, email: p.email } : null;
  } catch {
    return null;
  }
}

function cors(origem: string | null) {
  return {
    'Access-Control-Allow-Origin': origem && ORIGENS.has(origem) ? origem : SITE,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get('Origin'));
  const responder = (corpo: unknown, status = 200) =>
    new Response(JSON.stringify(corpo), { status, headers: { ...h, 'Content-Type': 'application/json' } });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return responder({ codigo: 'metodo-invalido' }, 405);

  // O portão já validou a assinatura do token; aqui só lê quem é.
  const usuario = lerToken(req.headers.get('Authorization'));
  if (!usuario) return responder({ codigo: 'nao-autenticado', mensagem: 'Entra na sua conta primeiro.' }, 401);

  let corpo: any;
  try {
    corpo = await req.json();
  } catch {
    return responder({ codigo: 'pedido-invalido' }, 400);
  }

  try {
    if (corpo?.acao === 'aquecer') {
      await sql`select 1`;
      return responder({ ok: true });
    }

    if (corpo?.acao === 'portal') {
      const [cli] = await sql`select customer_id from privado.clientes_stripe where usuario_id = ${usuario.id}`;
      if (!cli) return responder({ codigo: 'sem-assinatura', mensagem: 'Você ainda não tem assinatura.' }, 404);
      const portal = await stripe('billing_portal/sessions', {
        customer: cli.customer_id,
        configuration: PORTAL,
        return_url: `${SITE}/planos`,
      });
      return responder({ url: portal.url });
    }

    const preco = corpo?.acao === 'checkout' ? PRECOS[`${corpo.plano}_${corpo.periodo}`] : undefined;
    if (!preco) return responder({ codigo: 'plano-invalido', mensagem: 'Esse plano não existe.' }, 400);

    // Assinatura atual e cliente do Stripe numa consulta só.
    let [cli] = await sql`
      select a.plano, a.status, c.customer_id
      from public.assinaturas a left join privado.clientes_stripe c on c.usuario_id = a.usuario_id
      where a.usuario_id = ${usuario.id}`;
    if (cli && cli.plano !== 'gratis' && (cli.status === 'ativa' || cli.status === 'em_atraso')) {
      return responder({ codigo: 'ja-assinante', mensagem: 'Você já tem um plano. Troca ou cancela em Gerenciar assinatura.' }, 409);
    }

    if (!cli?.customer_id) {
      const dados: Record<string, string> = { 'metadata[usuario_id]': usuario.id };
      if (usuario.email) dados.email = usuario.email;
      const cliente = await stripe('customers', dados, 'POST', `labia-cliente-${usuario.id}`);
      await sql`insert into privado.clientes_stripe (usuario_id, customer_id)
                values (${usuario.id}, ${cliente.id}) on conflict (usuario_id) do nothing`;
      [cli] = await sql`select customer_id from privado.clientes_stripe where usuario_id = ${usuario.id}`;
    }

    const sessao = await stripe('checkout/sessions', {
      mode: 'subscription',
      customer: cli.customer_id,
      client_reference_id: usuario.id,
      'line_items[0][price]': preco,
      'line_items[0][quantity]': '1',
      'metadata[usuario_id]': usuario.id,
      'subscription_data[metadata][usuario_id]': usuario.id,
      success_url: `${SITE}/planos?pronto=1`,
      cancel_url: `${SITE}/planos`,
      locale: 'pt-BR',
      allow_promotion_codes: 'true',
    });
    return responder({ url: sessao.url });
  } catch (e) {
    console.error(e);
    return responder({ codigo: 'erro', mensagem: 'Não deu pra abrir o pagamento agora. Tenta de novo daqui a pouco.' }, 500);
  }
});
