// Painel de admin da Lábia. Roda SÓ no seu computador (127.0.0.1), nunca vai pro ar.
// Uso: node admin/servidor.mjs   (antes, uma vez: node admin/criar-senha.mjs)
//
// Camadas de proteção:
// - escuta só em 127.0.0.1: ninguém de fora do computador alcança
// - confere o cabeçalho Host (barra "DNS rebinding") e a Origem em todo POST
// - e-mail + senha (scrypt), comparação em tempo constante, 5 erros = 15 min trancado
// - sessão em cookie httpOnly SameSite=Strict, cai em 30 min parado ou 8 h no total
// - token anti-CSRF em todo pedido que muda algo
// - a chave secreta do Supabase fica só neste processo, nunca vai pro navegador
// - só mexe nas tabelas e colunas da lista abaixo, com tipo conferido
// - tudo que muda fica anotado em admin/registro.log
import { createServer } from 'node:http';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PORTA = Number(process.env.PORTA_ADMIN ?? 4877);
const HOSTS = new Set([`127.0.0.1:${PORTA}`, `localhost:${PORTA}`]);
const ORIGENS = new Set([...HOSTS].map((h) => `http://${h}`));

function lerEnv(arquivo) {
  if (!existsSync(arquivo)) return {};
  const env = {};
  for (const linha of readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}
const env = { ...lerEnv(join(AQUI, '..', '.env.local')), ...lerEnv(join(AQUI, '.env.admin')) };
// o teste automático (admin/teste.mjs) passa um login de mentira por variável de ambiente
if (process.env.ADMIN_TESTE === '1') Object.assign(env, { ADMIN_EMAIL: process.env.ADMIN_EMAIL, ADMIN_SENHA_HASH: process.env.ADMIN_SENHA_HASH });
for (const k of ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'ADMIN_EMAIL', 'ADMIN_SENHA_HASH']) {
  if (!env[k]) {
    console.error(`Falta ${k}. ${k.startsWith('ADMIN') ? 'Roda antes: node admin/criar-senha.mjs' : 'Confere o .env.local.'}`);
    process.exit(1);
  }
}
const [SAL, HASH] = env.ADMIN_SENHA_HASH.split(':').map((p) => Buffer.from(p, 'hex'));
const EMAIL = env.ADMIN_EMAIL.trim().toLowerCase();
const SB = env.SUPABASE_URL.replace(/\/$/, '');
const CHAVE = env.SUPABASE_SECRET_KEY;

// ---------- registro ----------
function anotar(acao, dados) {
  const linha = JSON.stringify({ em: new Date().toISOString(), acao, ...dados });
  appendFileSync(join(AQUI, 'registro.log'), linha + '\n');
}

// ---------- login ----------
const derivar = (senha) =>
  new Promise((ok, erro) => scrypt(senha, SAL, HASH.length, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 }, (e, k) => (e ? erro(e) : ok(k))));
const tentativas = { erros: 0, travadoAte: 0 };
const sessoes = new Map(); // id -> { csrf, criada, usada }
const IDLE = 30 * 60e3;
const MAX = 8 * 60 * 60e3;

function sessaoDe(req) {
  const id = /(?:^|;\s*)adm=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];
  const s = id && sessoes.get(id);
  if (!s) return null;
  const agora = Date.now();
  if (agora - s.usada > IDLE || agora - s.criada > MAX) {
    sessoes.delete(id);
    return null;
  }
  s.usada = agora;
  return { id, ...s };
}

async function entrar(corpo) {
  const agora = Date.now();
  if (agora < tentativas.travadoAte) return { status: 429, erro: 'Muitas tentativas. Espera 15 minutos.' };
  const email = String(corpo.email ?? '').trim().toLowerCase();
  const senha = String(corpo.senha ?? '');
  // calcula sempre, mesmo com e-mail errado, pra não dar pista pelo tempo de resposta
  const chave = await derivar(senha.slice(0, 200));
  const emailOk = timingSafeEqual(createHash('sha256').update(email).digest(), createHash('sha256').update(EMAIL).digest());
  const senhaOk = timingSafeEqual(chave, HASH);
  if (!(emailOk && senhaOk)) {
    tentativas.erros += 1;
    if (tentativas.erros >= 5) {
      tentativas.travadoAte = agora + 15 * 60e3;
      tentativas.erros = 0;
    }
    anotar('login_falhou', {});
    await new Promise((r) => setTimeout(r, 800));
    return { status: 401, erro: 'E-mail ou senha errados.' };
  }
  tentativas.erros = 0;
  sessoes.clear(); // uma sessão por vez
  const id = randomBytes(32).toString('hex');
  const csrf = randomBytes(32).toString('hex');
  sessoes.set(id, { csrf, criada: agora, usada: agora });
  anotar('login', {});
  return { status: 200, id, csrf };
}

// ---------- Supabase ----------
async function sb(caminho, { method = 'GET', corpo, prefer } = {}) {
  const r = await fetch(`${SB}${caminho}`, {
    method,
    headers: {
      apikey: CHAVE,
      authorization: `Bearer ${CHAVE}`,
      'content-type': 'application/json',
      ...(prefer ? { prefer } : {}),
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await r.text();
  const dados = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new Error(dados?.message ?? dados?.msg ?? `Supabase ${r.status}`);
  return dados;
}
const rest = (c, o) => sb(`/rest/v1${c}`, o);
const rpc = (nome, args) => rest(`/rpc/${nome}`, { method: 'POST', corpo: args });

// ---------- validação ----------
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const t = {
  texto: (max) => (v) => (typeof v === 'string' && v.trim().length > 0 && v.length <= max ? v.trim() : erro('texto inválido')),
  inteiro: (min, max) => (v) => (Number.isInteger(v) && v >= min && v <= max ? v : erro('número inválido')),
  bool: (v) => (typeof v === 'boolean' ? v : erro('sim/não inválido')),
  uuid: (v) => (typeof v === 'string' && UUID.test(v) ? v : erro('id inválido')),
  um: (...op) => (v) => (op.includes(v) ? v : erro(`valor deve ser: ${op.join(', ')}`)),
  slug: (v) => (typeof v === 'string' && /^[a-z0-9-]{2,60}$/.test(v) ? v : erro('slug: só minúsculas, números e hífen')),
  json: (v) => (v !== undefined && JSON.stringify(v).length <= 20000 ? v : erro('conteúdo grande demais')),
  cards: (v) => (Array.isArray(v) && v.length <= 20 && v.every((c) => typeof c === 'string' && c.length <= 1000) ? v : erro('cartões inválidos')),
};
function erro(msg) {
  throw Object.assign(new Error(msg), { status: 400 });
}
// Só isto pode ser criado/editado. Qualquer outro campo é recusado.
const TABELAS = {
  trilhas: { slug: t.slug, nome: t.texto(80), resumo: t.texto(200), categoria: t.um('vender', 'criar', 'proteger'), ordem: t.inteiro(0, 999), publicada: t.bool },
  secoes: { trilha_id: t.uuid, nome: t.texto(80), ordem: t.inteiro(0, 999) },
  unidades: { secao_id: t.uuid, nome: t.texto(80), ordem: t.inteiro(0, 999) },
  licoes: { unidade_id: t.uuid, nome: t.texto(120), tipo: t.um('normal', 'treino_ia', 'chefao'), minutos: t.inteiro(1, 60), ordem: t.inteiro(0, 999), cards: t.cards },
  exercicios: { licao_id: t.uuid, tipo: t.um('multipla_escolha', 'ordenar', 'completar', 'conversa_ia'), enunciado: t.texto(1000), conteudo: t.json, ordem: t.inteiro(0, 999) },
};
// Apagar leva junto (cascata) o progresso dos alunos naquilo. Trilha e seção não apagam: escondem (publicada).
const PODE_APAGAR = new Set(['unidades', 'licoes', 'exercicios']);

function limpar(tabela, campos, novo) {
  const regras = TABELAS[tabela] ?? erro('tabela não permitida');
  const saida = {};
  for (const [k, v] of Object.entries(campos ?? {})) {
    const regra = regras[k] ?? erro(`campo não permitido: ${k}`);
    saida[k] = regra(v);
  }
  if (novo) for (const k of Object.keys(regras)) if (k !== 'publicada' && !(k in saida)) erro(`falta o campo: ${k}`);
  return saida;
}

// ---------- ações ----------
async function usuarios(busca, pagina) {
  // shortcut: 200 por página e busca no navegador; quando passar de 200 usuários, buscar no servidor
  const lista = await sb(`/auth/v1/admin/users?page=${pagina}&per_page=200`);
  let us = lista.users ?? [];
  if (busca) us = us.filter((u) => (u.email ?? '').toLowerCase().includes(busca.toLowerCase()) || u.id.startsWith(busca));
  if (!us.length) return { usuarios: [], temMais: false };
  const ids = us.map((u) => u.id).join(',');
  const [perfis, progresso, assinaturas] = await Promise.all([
    rest(`/perfis?id=in.(${ids})&select=id,nome,apelido,papel,origem,criado_em`),
    rest(`/progresso?usuario_id=in.(${ids})&select=usuario_id,xp_total,comissao,sequencia_dias,vidas,protetores,ultimo_estudo_em`),
    rest(`/assinaturas?usuario_id=in.(${ids})&select=usuario_id,plano,status,periodo,renova_em`),
  ]);
  const por = (arr, k) => Object.fromEntries(arr.map((x) => [x[k], x]));
  const [pp, pg, pa] = [por(perfis, 'id'), por(progresso, 'usuario_id'), por(assinaturas, 'usuario_id')];
  return {
    temMais: (lista.users ?? []).length === 200,
    usuarios: us.map((u) => ({
      id: u.id,
      email: u.email,
      criado: u.created_at,
      ultimoLogin: u.last_sign_in_at,
      bloqueado: !!u.banned_until && new Date(u.banned_until) > new Date(),
      perfil: pp[u.id] ?? null,
      progresso: pg[u.id] ?? null,
      assinatura: pa[u.id] ?? null,
    })),
  };
}

async function editarUsuario(id, c) {
  t.uuid(id);
  const feito = [];
  if (c.plano !== undefined || c.status !== undefined) {
    const a = {};
    if (c.plano !== undefined) a.plano = t.um('gratis', 'corre', 'labia', 'fechador')(c.plano);
    if (c.status !== undefined) a.status = t.um('ativa', 'em_atraso', 'cancelada', 'expirada')(c.status);
    await rest(`/assinaturas?usuario_id=eq.${id}`, { method: 'PATCH', corpo: { ...a, atualizado_em: new Date().toISOString() } });
    feito.push(a);
  }
  const p = {};
  if (c.xp_total !== undefined) p.xp_total = t.inteiro(0, 10_000_000)(c.xp_total);
  if (c.vidas !== undefined) p.vidas = t.inteiro(0, 99)(c.vidas);
  if (c.protetores !== undefined) p.protetores = t.inteiro(0, 99)(c.protetores);
  if (c.sequencia_dias !== undefined) p.sequencia_dias = t.inteiro(0, 10_000)(c.sequencia_dias);
  if (Object.keys(p).length) {
    await rest(`/progresso?usuario_id=eq.${id}`, { method: 'PATCH', corpo: { ...p, atualizado_em: new Date().toISOString() } });
    feito.push(p);
  }
  if (c.comissao_ajuste !== undefined && c.comissao_ajuste !== 0) {
    const v = t.inteiro(-1_000_000, 1_000_000)(c.comissao_ajuste);
    await rpc('admin_ajustar_comissao', { p_usuario: id, p_valor: v, p_motivo: 'ajuste do admin' });
    feito.push({ comissao_ajuste: v });
  }
  const perfil = {};
  if (c.nome !== undefined) perfil.nome = c.nome === null ? null : t.texto(60)(c.nome);
  if (c.apelido !== undefined) perfil.apelido = c.apelido === null ? null : (/^[a-z0-9_]{3,20}$/.test(c.apelido) ? c.apelido : erro('apelido: 3 a 20, a-z 0-9 _'));
  if (c.papel !== undefined) perfil.papel = t.um('aluno', 'moderador', 'admin')(c.papel);
  if (Object.keys(perfil).length) {
    await rest(`/perfis?id=eq.${id}`, { method: 'PATCH', corpo: perfil });
    feito.push(perfil);
  }
  if (c.bloquear !== undefined) {
    t.bool(c.bloquear);
    await sb(`/auth/v1/admin/users/${id}`, { method: 'PUT', corpo: { ban_duration: c.bloquear ? '876000h' : 'none' } });
    feito.push({ bloquear: c.bloquear });
  }
  anotar('usuario', { id, feito });
  return { ok: true };
}

async function conteudo() {
  return rest(
    '/trilhas?select=id,slug,nome,resumo,categoria,ordem,publicada,secoes(id,nome,ordem,unidades(id,nome,ordem,licoes(id,nome,tipo,minutos,ordem)))' +
      '&order=ordem&secoes.order=ordem&secoes.unidades.order=ordem&secoes.unidades.licoes.order=ordem',
  );
}
async function licao(id) {
  t.uuid(id);
  const [l] = await rest(`/licoes?id=eq.${id}&select=id,unidade_id,nome,tipo,minutos,ordem,cards,exercicios(id,tipo,enunciado,conteudo,ordem)&exercicios.order=ordem`);
  if (!l) erro('lição não encontrada');
  for (const e of l.exercicios) e.gabarito = await rpc('admin_gabarito', { p_exercicio: e.id });
  return l;
}
async function salvar({ tabela, id, campos }) {
  const limpo = limpar(tabela, campos, !id);
  if (id) {
    t.uuid(id);
    const [r] = await rest(`/${tabela}?id=eq.${id}`, { method: 'PATCH', corpo: limpo, prefer: 'return=representation' });
    anotar('editar', { tabela, id, campos: Object.keys(limpo) });
    return r;
  }
  const [r] = await rest(`/${tabela}`, { method: 'POST', corpo: limpo, prefer: 'return=representation' });
  anotar('criar', { tabela, id: r?.id });
  return r;
}
async function apagar({ tabela, id, confirmacao }) {
  if (!PODE_APAGAR.has(tabela)) erro('isso não se apaga pelo painel');
  t.uuid(id);
  if (confirmacao !== 'APAGAR') erro('digite APAGAR pra confirmar');
  await rest(`/${tabela}?id=eq.${id}`, { method: 'DELETE' });
  anotar('apagar', { tabela, id });
  return { ok: true };
}
async function gabarito({ exercicio_id, resposta, explicacao }) {
  t.uuid(exercicio_id);
  t.json(resposta);
  await rpc('admin_salvar_gabarito', { p_exercicio: exercicio_id, p_resposta: resposta, p_explicacao: typeof explicacao === 'string' ? explicacao.slice(0, 1000) : '' });
  anotar('gabarito', { exercicio_id });
  return { ok: true };
}

// ---------- HTTP ----------
const SEGURANCA = {
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'x-frame-options': 'DENY',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
};
const ARQUIVOS = { '/': ['painel.html', 'text/html'], '/painel.js': ['painel.js', 'text/javascript'], '/painel.css': ['painel.css', 'text/css'] };

function responder(res, status, corpo, extra = {}) {
  res.writeHead(status, { ...SEGURANCA, 'content-type': 'application/json; charset=utf-8', ...extra });
  res.end(JSON.stringify(corpo));
}
function lerCorpo(req) {
  return new Promise((ok, falha) => {
    let tam = 0;
    const partes = [];
    req.on('data', (p) => {
      tam += p.length;
      if (tam > 200_000) {
        falha(Object.assign(new Error('pedido grande demais'), { status: 413 }));
        req.destroy();
      } else partes.push(p);
    });
    req.on('end', () => {
      try {
        ok(partes.length ? JSON.parse(Buffer.concat(partes).toString('utf8')) : {});
      } catch {
        falha(Object.assign(new Error('JSON inválido'), { status: 400 }));
      }
    });
  });
}
const cookie = (v, idade) => `adm=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${idade}`;

const servidor = createServer(async (req, res) => {
  try {
    if (!HOSTS.has(req.headers.host ?? '')) return responder(res, 421, { erro: 'host recusado' });
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === 'GET' && ARQUIVOS[url.pathname]) {
      const [arq, tipo] = ARQUIVOS[url.pathname];
      res.writeHead(200, { ...SEGURANCA, 'content-type': `${tipo}; charset=utf-8` });
      return res.end(readFileSync(join(AQUI, arq)));
    }
    if (!url.pathname.startsWith('/api/')) return responder(res, 404, { erro: 'não existe' });

    if (req.method !== 'GET') {
      const origem = req.headers.origin;
      if (!origem || !ORIGENS.has(origem)) return responder(res, 403, { erro: 'origem recusada' });
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return responder(res, 415, { erro: 'só JSON' });
    }

    if (url.pathname === '/api/entrar' && req.method === 'POST') {
      const r = await entrar(await lerCorpo(req));
      if (r.status !== 200) return responder(res, r.status, { erro: r.erro });
      return responder(res, 200, { csrf: r.csrf }, { 'set-cookie': cookie(r.id, MAX / 1000) });
    }

    const s = sessaoDe(req);
    if (!s) return responder(res, 401, { erro: 'entra de novo' });
    if (req.method !== 'GET' && req.headers['x-csrf'] !== s.csrf) return responder(res, 403, { erro: 'token inválido' });

    const corpo = req.method === 'GET' ? {} : await lerCorpo(req);
    const p = url.pathname;
    const m = (re) => re.exec(p);
    let r;
    if (p === '/api/eu' && req.method === 'GET') r = { email: EMAIL, csrf: s.csrf };
    else if (p === '/api/sair' && req.method === 'POST') {
      sessoes.delete(s.id);
      anotar('sair', {});
      return responder(res, 200, { ok: true }, { 'set-cookie': cookie('', 0) });
    } else if (p === '/api/resumo') r = await rpc('admin_resumo', {});
    else if (p === '/api/usuarios') r = await usuarios(url.searchParams.get('busca')?.slice(0, 100) ?? '', t.inteiro(1, 1000)(Number(url.searchParams.get('pagina') ?? 1)));
    else if (m(/^\/api\/usuario\/([^/]+)$/) && req.method === 'POST') r = await editarUsuario(m(/^\/api\/usuario\/([^/]+)$/)[1], corpo);
    else if (p === '/api/funil') r = await rpc('admin_funil', { p_dias: t.inteiro(1, 120)(Number(url.searchParams.get('dias') ?? 30)) });
    else if (p === '/api/dificeis') r = await rpc('admin_exercicios_dificeis', { p_minimo: t.inteiro(1, 1000)(Number(url.searchParams.get('minimo') ?? 3)) });
    else if (m(/^\/api\/ficha\/([^/]+)$/)) r = await rpc('admin_ficha', { p_usuario: t.uuid(m(/^\/api\/ficha\/([^/]+)$/)[1]) });
    else if (p === '/api/conteudo') r = await conteudo();
    else if (m(/^\/api\/licao\/([^/]+)$/)) r = await licao(m(/^\/api\/licao\/([^/]+)$/)[1]);
    else if (p === '/api/salvar' && req.method === 'POST') r = await salvar(corpo);
    else if (p === '/api/apagar' && req.method === 'POST') r = await apagar(corpo);
    else if (p === '/api/gabarito' && req.method === 'POST') r = await gabarito(corpo);
    else return responder(res, 404, { erro: 'não existe' });
    return responder(res, 200, r);
  } catch (e) {
    const status = e.status ?? 500;
    if (status === 500) console.error(e);
    // mensagem curta e sem detalhe interno
    return responder(res, status, { erro: status === 500 ? `Não deu: ${String(e.message).slice(0, 160)}` : e.message });
  }
});

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`Painel da Lábia: http://127.0.0.1:${PORTA}  (só neste computador)`);
});
