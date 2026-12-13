/**
 * Servidor da Lábia (Cloudflare Worker). Só atende /api/*; o resto são os arquivos do site.
 *
 *  - Login sem senha: a pessoa recebe um código no e-mail (Supabase Auth) e digita no app.
 *    Funciona em qualquer navegador e no app da tela de início, e nenhum token passa pela barra de endereço.
 *  - Limite de pedidos por IP (bem mais apertado pra pedir e digitar código), pra ninguém martelar o banco ou a IA.
 *  - A sessão fica em cookie httpOnly: o JavaScript da página nunca vê o token (NOTAS.md, Segurança).
 *  - /api/banco/* repassa pro Supabase com o token da pessoa. Quem decide o que ela vê é o RLS do banco.
 *  - /api/treino e /api/assinatura repassam pras funções do Supabase de mesmo nome
 *    (conversa com a IA; abrir pagamento ou portal do Stripe).
 *  - Pedido que muda algo precisa vir do próprio site (Origin) e, com sessão, do token anti-CSRF.
 *
 * Nada aqui é segredo: URL e chave publicável do Supabase são públicas por natureza.
 */

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  /** Endereços que podem chamar a API, separados por vírgula (ex.: https://labia.app). */
  ORIGENS: string;
  /** Limites de pedidos da Cloudflare (wrangler.jsonc). Ausentes nos testes. */
  LIMITE?: LimiteDePedidos;
  LIMITE_LINK?: LimiteDePedidos;
}
interface LimiteDePedidos {
  limit(opcoes: { key: string }): Promise<{ success: boolean }>;
}

interface SessaoSupabase {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user?: { email?: string };
}

const COOKIE_ACESSO = 'labia_at';
const COOKIE_RENOVA = 'labia_rt';
const COOKIE_CSRF = 'labia_csrf';
// Prazo recomeça a cada uso: só pede login de novo quem ficar 1 ano sem abrir o app.
const UM_ANO = 60 * 60 * 24 * 365;

// Mesmos cabeçalhos de segurança dos arquivos do site (public/_headers).
const SEGURANCA = { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' };
const json = (dados: unknown, status = 200, extras: string[] = []) => {
  const h = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SEGURANCA });
  extras.forEach((c) => {
    h.append('Set-Cookie', c);
  });
  return new Response(JSON.stringify(dados), { status, headers: h });
};
const vazio = (extras: string[] = []) => {
  const h = new Headers({ 'Cache-Control': 'no-store', ...SEGURANCA });
  extras.forEach((c) => {
    h.append('Set-Cookie', c);
  });
  return new Response(null, { status: 204, headers: h });
};
const erro = (status: number, codigo: string, mensagem: string, extras: string[] = []) =>
  json({ codigo, mensagem }, status, extras);

function lerCookies(req: Request): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const parte of (req.headers.get('Cookie') ?? '').split(';')) {
    const [nome, ...valor] = parte.trim().split('=');
    if (nome) saida[nome] = decodeURIComponent(valor.join('='));
  }
  return saida;
}

const cookie = (nome: string, valor: string, maxAge: number, httpOnly = true, path = '/api') =>
  `${nome}=${encodeURIComponent(valor)}; Path=${path}; Max-Age=${String(maxAge)}; Secure; SameSite=Lax${httpOnly ? '; HttpOnly' : ''}`;

const cookiesDaSessao = (s: SessaoSupabase) => [
  cookie(COOKIE_ACESSO, s.access_token, Math.max(60, s.expires_in - 60)),
  cookie(COOKIE_RENOVA, s.refresh_token, UM_ANO),
  cookie(COOKIE_CSRF, crypto.randomUUID(), UM_ANO, false, '/'),
];
const cookiesApagados = [
  cookie(COOKIE_ACESSO, '', 0),
  cookie(COOKIE_RENOVA, '', 0),
  cookie(COOKIE_CSRF, '', 0, false, '/'),
];

function auth(env: Env, caminho: string, corpo: unknown, token?: string) {
  const h = new Headers({ apikey: env.SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' });
  if (token) h.set('Authorization', `Bearer ${token}`);
  return fetch(`${env.SUPABASE_URL}/auth/v1${caminho}`, {
    method: 'POST',
    headers: h,
    body: JSON.stringify(corpo),
  });
}

/** Token de acesso da pessoa. Se venceu, renova com o de renovação e devolve os cookies novos. */
async function sessao(req: Request, env: Env): Promise<{ token: string; novos: string[] } | null> {
  const c = lerCookies(req);
  if (c[COOKIE_ACESSO]) return { token: c[COOKIE_ACESSO], novos: [] };
  if (!c[COOKIE_RENOVA]) return null;
  const r = await auth(env, '/token?grant_type=refresh_token', { refresh_token: c[COOKIE_RENOVA] });
  if (!r.ok) return null;
  const s = (await r.json()) as SessaoSupabase;
  return { token: s.access_token, novos: cookiesDaSessao(s) };
}

/** O Supabase segura e-mail repetido (1 por minuto por pessoa) e o total por hora do projeto. */
async function esperaDoEmail(r: Response) {
  const { msg } = (await r.json().catch(() => ({}))) as { msg?: string };
  const segundos = /after (\d+) second/.exec(msg ?? '')?.[1];
  return segundos
    ? `Já mandamos um código agora há pouco. Espera ${segundos} segundos pra pedir outro.`
    : 'O envio de e-mails tá no limite agora. Tenta de novo daqui a uns minutos.';
}

// Entrar com Google: o Supabase faz o vai e volta com o Google; o segredo do PKCE fica em cookie httpOnly por 10 min.
const COOKIE_PKCE = 'labia_pkce';
const base64url = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const irPara = (destino: string, extras: string[] = []) => {
  const h = new Headers({ Location: destino, 'Cache-Control': 'no-store', ...SEGURANCA });
  extras.forEach((c) => {
    h.append('Set-Cookie', c);
  });
  return new Response(null, { status: 302, headers: h });
};

const texto = (v: unknown) => (typeof v === 'string' ? v : '');
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const CODIGO = /^\d{6,10}$/;

async function corpoJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const dados: unknown = await req.json();
    return typeof dados === 'object' && dados !== null ? (dados as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function atender(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const rota = url.pathname;
  const metodo = req.method;

  if (metodo !== 'GET') {
    // Só o próprio site muda coisas. O navegador sempre manda Origin em pedido que não é GET.
    const origens = env.ORIGENS.split(',').map((o) => o.trim());
    if (!origens.includes(req.headers.get('Origin') ?? ''))
      return erro(403, 'sem-permissao', 'Origem não permitida.');
  }

  // Por IP: cookie a pessoa troca à vontade, o IP não.
  const ip = req.headers.get('CF-Connecting-IP') ?? 'sem-ip';
  // Pedir código e digitar código usam o limite apertado: segura chute de código e e-mail em massa.
  const limite = rota.startsWith('/api/sessao') && metodo === 'POST' ? env.LIMITE_LINK : env.LIMITE;
  if (limite && !(await limite.limit({ key: ip })).success) {
    return erro(
      429,
      'muitas-requisicoes',
      'Calma! Muitos pedidos seguidos. Espera um minutinho e tenta de novo.',
    );
  }

  // Pede o código por e-mail. Resposta igual pra e-mail com ou sem conta: não entrega quem tem cadastro.
  // Código em vez de link: funciona em qualquer navegador e no app da tela de início, que não divide cookie com o Safari.
  if (rota === '/api/sessao/link' && metodo === 'POST') {
    const corpo = await corpoJson(req);
    const email = texto(corpo.email).trim().toLowerCase();
    if (!EMAIL.test(email)) return erro(400, 'email-invalido', 'Confere o e-mail.');
    // Só a tela de cadastro cria conta. Jogar ainda exige o aceite dos Termos, conferido no banco (e_equipe).
    const r = await auth(env, '/otp', { email, create_user: corpo.criar === true });
    if (r.status === 429) return erro(429, 'muitas-requisicoes', await esperaDoEmail(r));
    return vazio();
  }

  if (rota === '/api/sessao/google' && metodo === 'GET') {
    const segredo = base64url(crypto.getRandomValues(new Uint8Array(32)));
    const desafio = base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo)));
    const destino = new URL(`${env.SUPABASE_URL}/auth/v1/authorize`);
    destino.search = new URLSearchParams({
      provider: 'google',
      redirect_to: `${url.origin}/api/sessao/google/volta`,
      code_challenge: desafio,
      code_challenge_method: 's256',
    }).toString();
    return irPara(destino.toString(), [cookie(COOKIE_PKCE, segredo, 600, true, '/api/sessao')]);
  }

  if (rota === '/api/sessao/google/volta' && metodo === 'GET') {
    const codigo = url.searchParams.get('code') ?? '';
    const segredo = lerCookies(req)[COOKIE_PKCE] ?? '';
    const apaga = cookie(COOKIE_PKCE, '', 0, true, '/api/sessao');
    if (!codigo || codigo.length > 512 || !segredo) return irPara('/entrar?erro=google', [apaga]);
    const r = await auth(env, '/token?grant_type=pkce', { auth_code: codigo, code_verifier: segredo });
    if (!r.ok) return irPara('/entrar?erro=google', [apaga]);
    return irPara('/trilhas', [apaga, ...cookiesDaSessao((await r.json()) as SessaoSupabase)]);
  }

  if (rota === '/api/sessao' && metodo === 'POST') {
    const corpo = await corpoJson(req);
    const codigo = texto(corpo.codigo).trim();
    let r: Response;
    if (codigo) {
      const email = texto(corpo.email).trim().toLowerCase();
      if (!EMAIL.test(email) || !CODIGO.test(codigo))
        return erro(400, 'codigo-invalido', 'Confere o código do e-mail.');
      r = await auth(env, '/verify', { type: 'email', email, token: codigo });
      if (!r.ok)
        return erro(400, 'codigo-invalido', 'Esse código não bate ou já venceu. Confere ou pede outro.');
    } else {
      // Convite do painel do Supabase ainda volta com o token de renovação no "#".
      const renova = texto(corpo.refresh_token).trim();
      if (!renova || renova.length > 512)
        return erro(400, 'link-invalido', 'Esse link não vale mais. Pede outro.');
      r = await auth(env, '/token?grant_type=refresh_token', { refresh_token: renova });
      if (!r.ok) return erro(400, 'link-invalido', 'Esse link não vale mais. Pede outro.');
    }
    const s = (await r.json()) as SessaoSupabase;
    return json({ email: s.user?.email ?? '' }, 200, cookiesDaSessao(s));
  }

  if (rota === '/api/sessao' && metodo === 'GET') {
    const s = await sessao(req, env);
    if (!s) return erro(401, 'nao-autenticado', 'Entra pra continuar.', cookiesApagados);
    const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${s.token}` },
    });
    if (!r.ok) return erro(401, 'nao-autenticado', 'Entra pra continuar.', cookiesApagados);
    const usuario = (await r.json()) as { email?: string };
    return json({ email: usuario.email ?? '' }, 200, s.novos);
  }

  // Daqui pra baixo, só com sessão e com o token anti-CSRF nos pedidos que mudam algo.
  const c = lerCookies(req);
  if (metodo !== 'GET' && (!c[COOKIE_CSRF] || req.headers.get('X-CSRF-Token') !== c[COOKIE_CSRF])) {
    return erro(403, 'sem-permissao', 'Recarrega a página e tenta de novo.');
  }

  if (rota === '/api/sessao' && metodo === 'DELETE') {
    const s = await sessao(req, env);
    if (s) await auth(env, '/logout', {}, s.token);
    return vazio(cookiesApagados);
  }

  if ((rota === '/api/treino' || rota === '/api/assinatura') && metodo === 'POST') {
    // As chaves da IA e do Stripe ficam na função do Supabase; aqui só vai o token da pessoa.
    const s = await sessao(req, env);
    if (!s) return erro(401, 'nao-autenticado', 'Entra pra continuar.', cookiesApagados);
    const r = await fetch(`${env.SUPABASE_URL}/functions/v1${rota.slice('/api'.length)}`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${s.token}`,
        'Content-Type': 'application/json',
      },
      body: await req.text(),
    });
    if (r.status === 401)
      return erro(401, 'nao-autenticado', 'Sua sessão acabou. Entra de novo.', cookiesApagados);
    // Erro de regra (limite do dia, treino acabado) já vem com a mensagem certa; erro do servidor vira genérico.
    if (r.status >= 500) return erro(502, 'servidor', 'Deu ruim aqui. Tenta de novo daqui a pouco.');
    return json(await r.json(), r.status, s.novos);
  }

  if (rota.startsWith('/api/banco/')) {
    const resto = rota.slice('/api/banco'.length);
    // Leitura de tabela (GET) ou função do banco (POST /rpc/...). Nada de escrever tabela por aqui.
    const permitido =
      (metodo === 'GET' && /^\/[a-z_]+$/.test(resto)) ||
      (metodo === 'POST' && /^\/rpc\/[a-z_]+$/.test(resto));
    if (!permitido) return erro(404, 'nao-encontrado', 'Não achei isso.');
    const s = await sessao(req, env);
    if (!s) return erro(401, 'nao-autenticado', 'Entra pra continuar.', cookiesApagados);
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1${resto}${url.search}`, {
      method: metodo,
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${s.token}`,
        Accept: 'application/json',
        ...(metodo === 'POST' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: metodo === 'POST' ? await req.text() : null,
    });
    if (r.status === 401)
      return erro(401, 'nao-autenticado', 'Sua sessão acabou. Entra de novo.', cookiesApagados);
    if (!r.ok) {
      // Recusa escrita pra pessoa no banco (raise ... hint = 'mostrar'): a mensagem vai pro app.
      const falha = (await r.json().catch(() => null)) as { hint?: unknown; message?: unknown } | null;
      if (r.status < 500 && falha?.hint === 'mostrar' && typeof falha.message === 'string')
        return erro(409, 'recusado', falha.message.slice(0, 200));
      return erro(
        r.status >= 500 ? 502 : r.status,
        'servidor',
        'Deu ruim aqui. Tenta de novo daqui a pouco.',
      );
    }
    return json(await r.json(), 200, s.novos);
  }

  return erro(404, 'nao-encontrado', 'Não achei isso.');
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      return await atender(req, env);
    } catch {
      return erro(500, 'servidor', 'Deu ruim aqui. Tenta de novo daqui a pouco.');
    }
  },
};
