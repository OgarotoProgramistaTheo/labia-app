// Telas do painel. Tudo vira texto com textContent (nunca HTML), então nome de usuário não executa nada.
const app = document.getElementById('app');
const est = { csrf: '', email: '', usuarios: null, aberto: new Set() };

// ---------- montagem ----------
const SVG = 'http://www.w3.org/2000/svg';
function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else if (k === 'style') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f !== null && f !== undefined && f !== false) el.append(f instanceof Node ? f : String(f));
  return el;
}
const ICONES = {
  geral: ['M3 12h4l3-8 4 16 3-8h4'],
  usuarios: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  trilhas: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  sair: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  busca: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16', 'M21 21l-4.35-4.35'],
  fechar: ['M18 6L6 18', 'M6 6l12 12'],
  seta: ['M9 18l6-6-6-6'],
  mais: ['M12 5v14', 'M5 12h14'],
  ok: ['M20 6L9 17l-5-5'],
  alerta: ['M12 9v4', 'M12 17h.01', 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'],
  raio: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
  livro: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
  novo: ['M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M20 8v6', 'M23 11h-6'],
  lixo: ['M3 6h18', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M10 11v6', 'M14 11v6', 'M9 6V4h6v2'],
  cima: ['M18 15l-6-6-6 6'],
  baixo: ['M6 9l6 6 6-6'],
  cadeado: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
};
function icone(nome, classe = '') {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', `ic ${classe}`);
  s.setAttribute('aria-hidden', 'true');
  for (const d of ICONES[nome]) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    s.append(p);
  }
  return s;
}
const bt = (rotulo, onclick, classe = '', extra = {}) => h('button', { type: 'button', class: `bt ${classe}`, onclick, ...extra }, rotulo);
// a ajuda vai embaixo do campo pra não desalinhar a grade
const campo = (rotulo, input, ajuda) => h('label', { class: 'campo' }, rotulo, input, ajuda && h('small', {}, ajuda));
const dias = (n) => (n === 1 ? '1 dia' : `${nf.format(n ?? 0)} dias`);
const opcoes = (lista, atual) => lista.map(([v, nome]) => h('option', { value: v, selected: v === atual }, nome ?? v));
const nf = new Intl.NumberFormat('pt-BR');
const quando = (d) => {
  if (!d) return 'nunca';
  const dias = Math.floor((Date.now() - new Date(d)) / 864e5);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  if (dias < 30) return `há ${dias} dias`;
  return new Date(d).toLocaleDateString('pt-BR');
};
const dataHora = (d) => (d ? new Date(d).toLocaleString('pt-BR') : 'nunca');

const PLANOS = [['gratis', 'Grátis'], ['corre', 'Corre'], ['labia', 'Lábia'], ['fechador', 'Fechador']];
const nomePlano = (p) => PLANOS.find(([v]) => v === p)?.[1] ?? 'Grátis';
const seloPlano = (p) => h('span', { class: `selo plano-${p ?? 'gratis'}` }, nomePlano(p));
function avatar(u, grande) {
  const nome = u.perfil?.nome || u.email || '?';
  const iniciais = nome.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
  let hash = 0;
  for (const c of u.id) hash = (hash * 31 + c.charCodeAt(0)) % 360;
  return h('span', { class: `avatar${grande ? ' grande' : ''}`, style: { '--h': String(hash) }, 'aria-hidden': 'true' }, iniciais);
}

// ---------- avisos ----------
const caixaAvisos = h('div', { class: 'avisos', role: 'status', 'aria-live': 'polite' });
document.body.append(caixaAvisos);
function avisar(texto, tipo = 'ok') {
  const a = h('div', { class: `aviso ${tipo}` }, icone(tipo === 'ok' ? 'ok' : 'alerta'), texto);
  caixaAvisos.append(a);
  setTimeout(() => a.remove(), tipo === 'ok' ? 3000 : 6000);
}

// ---------- rede ----------
async function api(caminho, corpo) {
  const r = await fetch(`/api/${caminho}`, {
    method: corpo ? 'POST' : 'GET',
    headers: corpo ? { 'content-type': 'application/json', 'x-csrf': est.csrf } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
    credentials: 'same-origin',
  });
  const dados = await r.json().catch(() => ({}));
  if (r.status === 401 && caminho !== 'entrar' && caminho !== 'eu') {
    telaLogin('Sua sessão acabou. Entra de novo.');
    throw new Error('sessão');
  }
  if (!r.ok) throw new Error(dados.erro ?? `erro ${r.status}`);
  return dados;
}
// roda uma ação mostrando aviso; devolve undefined se falhar
async function acao(fn, ok = 'Salvo.', botao) {
  if (botao) botao.disabled = true;
  try {
    const r = await fn();
    if (ok) avisar(ok);
    return r ?? true;
  } catch (e) {
    if (e.message !== 'sessão') avisar(e.message, 'erro');
  } finally {
    if (botao) botao.disabled = false;
  }
}

// ---------- login ----------
const marca = () => h('div', { class: 'marca' }, h('i', {}, 'L'), h('span', {}, 'Láb', h('b', {}, 'IA')), h('small', {}, 'admin'));
function telaLogin(msg = '') {
  fecharGaveta();
  est.csrf = '';
  const email = h('input', { type: 'email', autocomplete: 'username', required: true });
  const senha = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const erro = h('p', { class: 'erro', role: 'alert' }, msg);
  const entrar = h('button', { class: 'bt primario', type: 'submit' }, 'Entrar');
  const form = h(
    'form',
    {
      onsubmit: async (ev) => {
        ev.preventDefault();
        entrar.disabled = true;
        entrar.textContent = 'Conferindo...';
        erro.textContent = '';
        try {
          ({ csrf: est.csrf } = await api('entrar', { email: email.value, senha: senha.value }));
          est.email = email.value.trim().toLowerCase();
          senha.value = '';
          ir('geral');
        } catch (e) {
          erro.textContent = e.message;
          entrar.disabled = false;
          entrar.textContent = 'Entrar';
          senha.select();
        }
      },
    },
    marca(),
    h('div', {}, h('h1', {}, 'Entrar no painel'), h('p', {}, 'Só funciona neste computador.')),
    campo('E-mail', email),
    campo('Senha', senha),
    entrar,
    erro,
  );
  app.replaceChildren(h('div', { class: 'login' }, form));
  email.focus();
}

// ---------- casca ----------
const ABAS = { geral: ['Visão geral', 'geral'], usuarios: ['Usuários', 'usuarios'], conteudo: ['Trilhas e lições', 'trilhas'], dificeis: ['Exercícios com erro', 'alerta'] };
let miolo;
function ir(aba, ...args) {
  fecharGaveta();
  const nav = h(
    'nav',
    { 'aria-label': 'Seções do painel' },
    h('p', {}, 'Gestão'),
    Object.entries(ABAS).map(([k, [nome, ic]]) =>
      h('button', { type: 'button', class: 'nav-item', 'aria-current': k === aba ? 'page' : false, onclick: () => ir(k) }, icone(ic), h('span', {}, nome), k === 'usuarios' && est.usuarios && h('em', {}, est.usuarios.length)),
    ),
  );
  const sair = bt(icone('sair'), async () => {
    await api('sair', {}).catch(() => {});
    telaLogin('Você saiu.');
  }, 'fantasma icone', { 'aria-label': 'Sair', title: 'Sair' });
  const conta = h('div', { class: 'conta' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, (est.email[0] ?? 'A').toUpperCase()), h('div', {}, h('b', {}, 'Admin'), h('small', {}, est.email)), sair);
  miolo = h('main', { class: 'miolo', id: 'miolo' }, h('div', { class: 'carregando' }, h('div', { class: 'esqueleto' }), h('div', { class: 'esqueleto' })));
  app.replaceChildren(h('div', { class: 'casca' }, h('aside', { class: 'lateral' }, marca(), nav, conta), miolo));
  ({ geral, usuarios, conteudo, dificeis })[aba](...args).catch((e) => {
    if (e.message !== 'sessão') miolo.replaceChildren(vazio('alerta', e.message));
  });
}
const vazio = (ic, texto) => h('div', { class: 'vazio' }, icone(ic), h('p', {}, texto));
const cabeca = (titulo, sub, ...acoes) => h('div', { class: 'cabeca' }, h('div', {}, h('h1', {}, titulo), sub && h('p', {}, sub)), acoes.length > 0 && h('div', { class: 'linha empurra' }, acoes));
const painel = (titulo, sub, ...corpo) => h('section', { class: 'painel' }, h('header', {}, h('div', {}, h('h2', {}, titulo), sub && h('p', {}, sub))), h('div', { class: 'corpo' }, corpo));

async function carregarUsuarios(forcar) {
  if (!est.usuarios || forcar) est.usuarios = (await api('usuarios?pagina=1')).usuarios;
  return est.usuarios;
}

// ---------- visão geral ----------
async function geral() {
  const [r, us, fu] = await Promise.all([api('resumo'), carregarUsuarios(true), api('funil?dias=30')]);
  const kpi = (rotulo, ic, cor, valor, nota) =>
    h('div', { class: 'painel kpi' }, h('div', { class: 'rotulo' }, h('i', { style: { '--cor': cor } }, icone(ic)), rotulo), h('strong', {}, nf.format(valor)), h('small', {}, nota));
  const total = Math.max(1, r.usuarios);
  const pagantes = PLANOS.slice(1).reduce((s, [v]) => s + (r.planos[v] ?? 0), 0);
  const cores = { gratis: '#8b98aa', corre: 'var(--verde)', labia: 'var(--laranja)', fechador: 'var(--amarelo)' };
  const pilha = h('div', { class: 'barra-pilha', role: 'img', 'aria-label': PLANOS.map(([v, n]) => `${n}: ${r.planos[v] ?? 0}`).join(', ') },
    PLANOS.map(([v]) => (r.planos[v] ? h('span', { style: { width: `${(r.planos[v] / total) * 100}%`, background: cores[v] } }) : null)));
  const legenda = h('ul', { class: 'legenda' }, PLANOS.map(([v, n]) =>
    h('li', {}, h('span', { class: `ponto plano-${v}` }), n, h('b', {}, nf.format(r.planos[v] ?? 0)), h('small', {}, `${Math.round(((r.planos[v] ?? 0) / total) * 100)}%`))));
  const origens = Object.entries(r.origens).sort((a, b) => b[1] - a[1]);
  const maior = Math.max(1, ...origens.map(([, n]) => n));
  const barras = h('ul', { class: 'barras' }, origens.map(([o, n]) =>
    h('li', {}, h('div', { class: 'topo-barra' }, h('span', {}, o), h('b', {}, nf.format(n))), h('div', { class: 'trilho' }, h('span', { style: { width: `${(n / maior) * 100}%` } })))));
  const recentes = [...us].sort((a, b) => new Date(b.criado) - new Date(a.criado)).slice(0, 6);
  miolo.replaceChildren(
    cabeca('Visão geral', `Atualizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`, bt('Atualizar', () => ir('geral'))),
    h('div', { class: 'kpis' },
      kpi('Usuários', 'usuarios', 'var(--azul)', r.usuarios, 'contas criadas'),
      kpi('Novos', 'novo', 'var(--verde)', r.novos_7_dias, 'nos últimos 7 dias'),
      kpi('Estudaram hoje', 'raio', 'var(--amarelo)', r.estudaram_hoje, `${Math.round((r.estudaram_hoje / total) * 100)}% da base`),
      kpi('Lições feitas', 'livro', 'var(--laranja)', r.licoes_feitas, 'desde o começo')),
    h('div', { class: 'duas-col' },
      painel('Planos', `${nf.format(pagantes)} em plano pago ou liberado`, pilha, legenda),
      painel('De onde vieram', 'origem guardada no cadastro', origens.length ? barras : vazio('geral', 'Sem dados ainda.'))),
    h('div', { class: 'duas-col' }, graficoDias(fu.por_dia), painelFunil(fu.funil)),
    h('section', { class: 'painel' },
      h('header', {}, h('div', {}, h('h2', {}, 'Cadastros recentes')), bt('Ver todos', () => ir('usuarios'), 'fantasma pequeno empurra')),
      tabelaUsuarios(recentes, false)),
  );
}

// cadastros e ativos por dia, em colunas
function graficoDias(dias) {
  const maior = Math.max(1, ...dias.map((d) => Math.max(d.cadastros, d.ativos)));
  const fmt = (d) => new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const totalCad = dias.reduce((s, d) => s + d.cadastros, 0);
  const colunas = h('div', { class: 'colunas', role: 'img', 'aria-label': `Últimos ${dias.length} dias: ${totalCad} cadastros` },
    dias.map((d, i) => h('div', { class: 'coluna', title: `${fmt(d.dia)}: ${d.cadastros} cadastros, ${d.ativos} ativos` },
      h('div', { class: 'barrinhas' },
        h('span', { class: 'b-ativos', style: { height: `${(d.ativos / maior) * 100}%` } }),
        h('span', { class: 'b-cad', style: { height: `${(d.cadastros / maior) * 100}%` } })),
      h('small', {}, i % 5 === 0 || i === dias.length - 1 ? fmt(d.dia) : ''))));
  return painel('Últimos 30 dias', `${nf.format(totalCad)} cadastros no período`, colunas,
    h('ul', { class: 'legenda em-linha' }, h('li', {}, h('span', { class: 'ponto', style: { '--cor': 'var(--azul)' } }), 'Estudaram no dia'), h('li', {}, h('span', { class: 'ponto', style: { '--cor': 'var(--verde)' } }), 'Cadastros')));
}

// funil: cadastrou, fez lição, voltou outro dia, ainda ativo 7 dias depois
function painelFunil(linhas) {
  const corpo = h('div');
  const origens = linhas.map((l) => l.origem);
  const escolha = h('select', { class: 'entrada pequena', 'aria-label': 'Origem', onchange: () => desenhar() }, opcoes(origens.map((o) => [o, o === 'todas' ? 'Todas as origens' : o]), 'todas'));
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const desenhar = () => {
    const l = linhas.find((x) => x.origem === escolha.value);
    const etapas = [
      ['Cadastrou', l.cadastrou, l.cadastrou, 'base de tudo'],
      ['Fez a 1ª lição', l.fez_licao, l.cadastrou, `${pct(l.fez_licao, l.cadastrou)}% de quem cadastrou`],
      ['Voltou outro dia', l.voltou, l.pode_voltar, l.pode_voltar ? `${pct(l.voltou, l.pode_voltar)}% de ${l.pode_voltar} que já podiam` : 'ninguém com 1 dia de casa ainda'],
      ['Ativo 7 dias depois', l.ficou, l.pode_ficar, l.pode_ficar ? `${pct(l.ficou, l.pode_ficar)}% de ${l.pode_ficar} que já podiam` : 'ninguém com 7 dias de casa ainda'],
    ];
    corpo.replaceChildren(h('ol', { class: 'funil' }, etapas.map(([nome, n, base, nota]) =>
      h('li', {}, h('div', { class: 'topo-barra' }, h('span', {}, nome), h('b', {}, nf.format(n))),
        h('div', { class: 'trilho' }, h('span', { style: { width: `${pct(n, base)}%` } })), h('small', {}, nota)))));
  };
  desenhar();
  return h('section', { class: 'painel' }, h('header', {}, h('div', {}, h('h2', {}, 'Funil'), h('p', {}, 'Quem segue de uma etapa pra outra')), h('div', { class: 'empurra' }, escolha)), h('div', { class: 'corpo' }, corpo));
}

// ---------- exercícios com erro ----------
const nomeTipoEx = (t) => ({ multipla_escolha: 'Múltipla escolha', completar: 'Completar', ordenar: 'Ordenar', conversa_ia: 'Conversa com IA' })[t] ?? t;
async function dificeis(minimo = 3) {
  const lista = await api(`dificeis?minimo=${minimo}`);
  const escolha = h('select', { class: 'entrada pequena', 'aria-label': 'Mínimo de tentativas', onchange: () => ir('dificeis', Number(escolha.value)) },
    opcoes([1, 3, 5, 10, 20].map((n) => [String(n), `com ${n}+ tentativas`]), String(minimo)));
  const cor = (taxa) => (taxa >= 60 ? 'var(--vermelho)' : taxa >= 35 ? 'var(--amarelo)' : 'var(--verde)');
  const linha = (x) => {
    const abrir = () => ir('conteudo', { tipo: 'licoes', id: x.licao_id, exercicio: x.id });
    return h('tr', { tabindex: '0', onclick: abrir, onkeydown: (e) => { if (e.key === 'Enter') abrir(); } },
      h('td', { class: 'quebra' }, h('b', {}, x.enunciado), h('small', { class: 'fraco bloco-txt' }, `${x.trilha}, ${x.licao}`)),
      h('td', {}, h('span', { class: 'selo sem-ponto' }, nomeTipoEx(x.tipo))),
      h('td', { class: 'num' }, nf.format(x.tentativas)),
      h('td', { class: 'num' }, nf.format(x.pessoas)),
      h('td', {}, h('div', { class: 'taxa' }, h('div', { class: 'trilho' }, h('span', { style: { width: `${x.taxa_erro}%`, background: cor(x.taxa_erro) } })), h('b', {}, `${x.taxa_erro}%`))));
  };
  miolo.replaceChildren(
    cabeca('Exercícios com erro', 'Onde a galera mais erra. Erro alto pode ser exercício confuso, resposta mal escrita ou tema difícil. Clique pra editar.', escolha),
    h('section', { class: 'painel' }, lista.length
      ? h('div', { class: 'tabela-rola' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Exercício'), h('th', { scope: 'col' }, 'Tipo'), h('th', { scope: 'col', class: 'num' }, 'Tentativas'), h('th', { scope: 'col', class: 'num' }, 'Pessoas'), h('th', { scope: 'col' }, 'Erro'))),
        h('tbody', {}, lista.map(linha))))
      : vazio('ok', 'Nenhum exercício com tentativas suficientes ainda.')),
  );
}

// ---------- usuários ----------
const filtro = { plano: 'todos', texto: '', ordem: 'criado', desc: true };
async function usuarios() {
  const us = await carregarUsuarios(true);
  const corpoTabela = h('div');
  const contagem = h('span', { class: 'fraco' });
  const desenhar = () => {
    const t = filtro.texto.toLowerCase();
    let lista = us.filter((u) => (filtro.plano === 'todos' || (u.assinatura?.plano ?? 'gratis') === filtro.plano) &&
      (!t || [u.email, u.id, u.perfil?.nome, u.perfil?.apelido].some((x) => x?.toLowerCase().includes(t))));
    const chave = { criado: (u) => new Date(u.criado), login: (u) => new Date(u.ultimoLogin ?? 0), xp: (u) => u.progresso?.xp_total ?? 0, seq: (u) => u.progresso?.sequencia_dias ?? 0 }[filtro.ordem];
    lista = lista.sort((a, b) => (chave(a) - chave(b)) * (filtro.desc ? -1 : 1));
    contagem.textContent = `${lista.length} de ${us.length}`;
    corpoTabela.replaceChildren(lista.length ? tabelaUsuarios(lista, true, desenhar) : vazio('busca', 'Ninguém com esse filtro.'));
  };
  const busca = h('input', { type: 'search', class: 'entrada', placeholder: 'Buscar por e-mail, nome, apelido ou id', value: filtro.texto, 'aria-label': 'Buscar usuários',
    oninput: (e) => { filtro.texto = e.target.value; desenhar(); } });
  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filtrar por plano' },
    [['todos', 'Todos'], ...PLANOS].map(([v, n]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(filtro.plano === v), onclick: (e) => {
      filtro.plano = v;
      for (const c of chips.children) c.setAttribute('aria-pressed', String(c === e.currentTarget));
      desenhar();
    } }, n)));
  miolo.replaceChildren(
    cabeca('Usuários', 'Clique em alguém pra ver e editar.', bt('Atualizar', () => ir('usuarios'))),
    h('section', { class: 'painel' }, h('div', { class: 'ferramentas' }, h('div', { class: 'busca' }, icone('busca'), busca), chips, h('span', { class: 'empurra' }, contagem)), corpoTabela),
  );
  desenhar();
  busca.focus();
}

function tabelaUsuarios(lista, ordenavel, redesenhar) {
  const th = (rotulo, chave, classe) => {
    if (!ordenavel || !chave) return h('th', { class: classe, scope: 'col' }, rotulo);
    const ativo = filtro.ordem === chave;
    return h('th', { class: classe, scope: 'col', 'aria-sort': ativo ? (filtro.desc ? 'descending' : 'ascending') : 'none' },
      h('button', { type: 'button', onclick: () => { filtro.desc = ativo ? !filtro.desc : true; filtro.ordem = chave; redesenhar(); } }, rotulo, ativo ? (filtro.desc ? ' ↓' : ' ↑') : ''));
  };
  const linha = (u) => {
    const abrir = () => gaveta(u, !!redesenhar);
    return h('tr', { tabindex: '0', onclick: abrir, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } } },
      h('td', {}, h('div', { class: 'pessoa' }, avatar(u), h('div', {}, h('b', {}, u.perfil?.nome || u.perfil?.apelido || 'Sem nome'), h('small', {}, u.email ?? '(sem e-mail)')))),
      h('td', {}, seloPlano(u.assinatura?.plano), u.bloqueado && ' ', u.bloqueado && h('span', { class: 'selo ruim' }, 'Bloqueado')),
      h('td', { class: 'num' }, nf.format(u.progresso?.xp_total ?? 0)),
      h('td', { class: 'num' }, `${u.progresso?.sequencia_dias ?? 0} d`),
      h('td', { class: 'suave' }, quando(u.ultimoLogin)),
      h('td', { class: 'suave' }, quando(u.criado)));
  };
  return h('div', { class: 'tabela-rola' }, h('table', {},
    h('thead', {}, h('tr', {}, th('Pessoa'), th('Plano'), th('XP', 'xp', 'num'), th('Sequência', 'seq', 'num'), th('Último login', 'login'), th('Entrou', 'criado'))),
    h('tbody', {}, lista.map(linha))));
}

// ---------- gaveta do usuário ----------
let gavetaAberta = null;
function fecharGaveta() {
  if (!gavetaAberta) return;
  const { veu, el, volta, tecla } = gavetaAberta;
  veu.remove();
  el.remove();
  document.removeEventListener('keydown', tecla);
  gavetaAberta = null;
  if (volta?.isConnected) volta.focus();
}
function gaveta(u, naListaDeUsuarios) {
  fecharGaveta();
  const p = u.progresso ?? {};
  const a = u.assinatura ?? {};
  const pf = u.perfil ?? {};
  const num = (v, max) => h('input', { type: 'number', value: v ?? 0, min: 0, max, inputmode: 'numeric' });
  const f = {
    plano: h('select', {}, opcoes(PLANOS, a.plano ?? 'gratis')),
    status: h('select', {}, opcoes([['ativa', 'Ativa'], ['em_atraso', 'Em atraso'], ['cancelada', 'Cancelada'], ['expirada', 'Expirada']], a.status ?? 'ativa')),
    xp_total: num(p.xp_total),
    vidas: num(p.vidas, 99),
    protetores: num(p.protetores, 99),
    sequencia_dias: num(p.sequencia_dias),
    comissao_ajuste: h('input', { type: 'number', value: 0, inputmode: 'numeric' }),
    nome: h('input', { value: pf.nome ?? '', maxlength: 60 }),
    apelido: h('input', { value: pf.apelido ?? '', maxlength: 20 }),
    papel: h('select', {}, opcoes([['aluno', 'Aluno'], ['moderador', 'Moderador'], ['admin', 'Admin']], pf.papel ?? 'aluno')),
  };
  const fato = (rotulo, valor) => h('div', { class: 'fato' }, h('small', {}, rotulo), h('b', {}, valor));
  const salvar = bt('Salvar alterações', async () => {
    const c = { plano: f.plano.value, status: f.status.value, papel: f.papel.value };
    for (const k of ['xp_total', 'vidas', 'protetores', 'sequencia_dias', 'comissao_ajuste']) c[k] = Number(f[k].value);
    c.nome = f.nome.value.trim() || null;
    c.apelido = f.apelido.value.trim() || null;
    if (c.papel !== (pf.papel ?? 'aluno') && !confirm(`Trocar o papel de ${u.email} para ${c.papel}?`)) return;
    if (c.comissao_ajuste && !confirm(`${c.comissao_ajuste > 0 ? 'Dar' : 'Tirar'} ${Math.abs(c.comissao_ajuste)} de comissão de ${u.email}?`)) return;
    if (await acao(() => api(`usuario/${u.id}`, c), 'Usuário atualizado.', salvar)) ir(naListaDeUsuarios ? 'usuarios' : 'geral');
  }, 'primario');
  const bloquear = bt(u.bloqueado ? 'Desbloquear conta' : 'Bloquear conta', async () => {
    const quer = !u.bloqueado;
    if (!confirm(quer ? `Bloquear ${u.email}? A pessoa não consegue mais entrar.` : `Desbloquear ${u.email}?`)) return;
    if (await acao(() => api(`usuario/${u.id}`, { bloquear: quer }), quer ? 'Conta bloqueada.' : 'Conta desbloqueada.', bloquear)) {
      u.bloqueado = quer;
      bloquear.textContent = quer ? 'Desbloquear conta' : 'Bloquear conta';
    }
  }, 'perigo');
  const fechar = bt(icone('fechar'), fecharGaveta, 'fantasma icone', { 'aria-label': 'Fechar' });
  const editar = h('div', { class: 'rolagem', role: 'tabpanel' },
      h('div', { class: 'bloco' }, h('div', { class: 'fatos' }, fato('XP', nf.format(p.xp_total ?? 0)), fato('Sequência', dias(p.sequencia_dias ?? 0)), fato('Comissão', nf.format(p.comissao ?? 0)))),
      h('div', { class: 'bloco' }, h('h3', {}, 'Assinatura'), h('div', { class: 'grade dois' }, campo('Plano', f.plano), campo('Status', f.status)),
        a.renova_em && h('p', { class: 'fraco' }, `Renova em ${new Date(a.renova_em).toLocaleDateString('pt-BR')} pelo Stripe. Mudar aqui não mexe na cobrança.`)),
      h('div', { class: 'bloco' }, h('h3', {}, 'Progresso'), h('div', { class: 'grade dois' },
        campo('XP total', f.xp_total), campo('Sequência (dias)', f.sequencia_dias), campo('Vidas', f.vidas), campo('Protetores', f.protetores),
        campo('Somar ou tirar comissão', f.comissao_ajuste, 'Negativo tira. Fica no extrato.'))),
      h('div', { class: 'bloco' }, h('h3', {}, 'Perfil'), h('div', { class: 'grade dois' }, campo('Nome', f.nome), campo('Apelido', f.apelido, 'a-z, 0-9 e _'), campo('Papel', f.papel))),
      h('div', { class: 'bloco' }, h('h3', {}, 'Detalhes'), h('dl', { class: 'detalhes' },
        h('dt', {}, 'ID'), h('dd', {}, u.id), h('dt', {}, 'Entrou'), h('dd', {}, dataHora(u.criado)), h('dt', {}, 'Último login'), h('dd', {}, dataHora(u.ultimoLogin)),
        h('dt', {}, 'Último estudo'), h('dd', {}, p.ultimo_estudo_em ? new Date(`${p.ultimo_estudo_em}T12:00`).toLocaleDateString('pt-BR') : 'nunca'), h('dt', {}, 'Origem'), h('dd', {}, pf.origem ?? 'direto'))),
      h('div', { class: 'bloco' }, h('div', { class: 'risco' }, h('h3', {}, icone('cadeado'), 'Zona de risco'), h('p', {}, 'Bloquear impede a pessoa de entrar no app. Dá pra desfazer.'), bloquear)));
  const rodapeEditar = h('footer', {}, salvar, bt('Cancelar', fecharGaveta, 'fantasma'));
  const outra = h('div', { class: 'rolagem', role: 'tabpanel', hidden: true });
  let ficha = null;
  const mostrar = async (qual) => {
    for (const b of abas.children) b.setAttribute('aria-selected', String(b.dataset.aba === qual));
    editar.hidden = qual !== 'editar';
    rodapeEditar.hidden = qual !== 'editar';
    outra.hidden = qual === 'editar';
    if (qual === 'editar') return;
    outra.replaceChildren(h('div', { class: 'esqueleto', style: { margin: '18px 0' } }));
    try {
      ficha ??= await api(`ficha/${u.id}`);
      outra.replaceChildren(qual === 'atividade' ? abaAtividade(ficha) : abaTreinos(ficha));
    } catch (e) {
      if (e.message !== 'sessão') outra.replaceChildren(vazio('alerta', e.message));
    }
  };
  const abas = h('div', { class: 'abas', role: 'tablist' }, [['editar', 'Editar'], ['atividade', 'Atividade'], ['treinos', 'Treinos com IA']].map(([k, nome]) =>
    h('button', { type: 'button', role: 'tab', 'data-aba': k, 'aria-selected': String(k === 'editar'), onclick: () => mostrar(k) }, nome)));
  const el = h('aside', { class: 'gaveta', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gaveta-titulo' },
    h('header', {}, avatar(u, true), h('div', {}, h('h2', { id: 'gaveta-titulo' }, pf.nome || u.email), h('p', { class: 'linha' }, seloPlano(a.plano), u.bloqueado && h('span', { class: 'selo ruim' }, 'Bloqueado'), h('span', { class: 'fraco' }, u.email))), fechar),
    abas, editar, outra, rodapeEditar);
  const veu = h('div', { class: 'veu', onclick: fecharGaveta });
  const tecla = (e) => {
    if (e.key === 'Escape') fecharGaveta();
    if (e.key === 'Tab') {
      // mantém o foco dentro da gaveta
      const focos = [...el.querySelectorAll('button, input, select, textarea')].filter((x) => !x.disabled && x.offsetParent !== null);
      if (e.shiftKey && document.activeElement === focos[0]) { e.preventDefault(); focos.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === focos.at(-1)) { e.preventDefault(); focos[0].focus(); }
    }
  };
  gavetaAberta = { veu, el, tecla, volta: document.activeElement };
  document.addEventListener('keydown', tecla);
  document.body.append(veu, el);
  fechar.focus();
}

// "missao:xp" vira "Missão do dia: xp"
const motivo = (m) => {
  const [tipo, resto = ''] = m.split(':');
  const nome = { missao: 'Missão do dia', conquista: 'Conquista', loja: 'Loja' }[tipo];
  return nome ? `${nome}: ${resto.replaceAll('_', ' ')}` : m;
};
function abaAtividade(fi) {
  const fato = (rotulo, valor) => h('div', { class: 'fato' }, h('small', {}, rotulo), h('b', {}, valor));
  const taxa = fi.respostas.total ? Math.round((fi.respostas.acertos / fi.respostas.total) * 100) : 0;
  return h('div', {},
    h('div', { class: 'bloco' }, h('div', { class: 'fatos' }, fato('Respostas', nf.format(fi.respostas.total)), fato('Acerto', `${taxa}%`), fato('Dias ativos', nf.format(fi.dias_ativos))),
      fi.indicou > 0 && h('p', { class: 'fraco' }, `Indicou ${fi.indicou} ${fi.indicou === 1 ? 'pessoa' : 'pessoas'}.`)),
    h('div', { class: 'bloco' }, h('h3', {}, `Lições concluídas (${fi.licoes.length})`),
      fi.licoes.length ? h('ul', { class: 'lista-simples' }, fi.licoes.map((l) => h('li', {}, h('div', {}, h('b', {}, l.nome), h('small', {}, l.trilha)), h('span', { class: 'fraco' }, quando(l.em)))))
        : h('p', { class: 'fraco' }, 'Nenhuma ainda.')),
    h('div', { class: 'bloco' }, h('h3', {}, 'Extrato de comissão'),
      fi.extrato.length ? h('ul', { class: 'lista-simples' }, fi.extrato.map((m) => h('li', {}, h('div', {}, h('b', {}, motivo(m.motivo)), h('small', {}, dataHora(m.criado_em))),
        h('b', { class: m.valor >= 0 ? 'positivo' : 'negativo' }, `${m.valor >= 0 ? '+' : ''}${nf.format(m.valor)}`))))
        : h('p', { class: 'fraco' }, 'Sem movimentação.')));
}

function abaTreinos(fi) {
  if (!fi.treinos.length) return vazio('livro', 'Ainda não fez nenhum treino com IA.');
  return h('div', {}, fi.treinos.map((tr) => {
    const av = tr.avaliacao;
    return h('details', { class: 'treino' },
      h('summary', {}, h('div', {}, h('b', {}, tr.licao), h('small', {}, dataHora(tr.criado_em))),
        av ? h('span', { class: `selo ${av.nota >= 7 ? 'bom' : av.nota >= 5 ? '' : 'ruim'}` }, `Nota ${String(av.nota).replace('.', ',')}`) : h('span', { class: 'selo sem-ponto' }, 'sem nota')),
      h('p', { class: 'fraco' }, tr.enunciado),
      h('div', { class: 'conversa' }, (tr.mensagens ?? []).map((m) => h('p', { class: `fala ${m.de === 'aluno' ? 'aluno' : 'cliente'}` }, h('small', {}, m.de === 'aluno' ? 'Aluno' : 'Cliente'), m.texto))),
      av && h('div', { class: 'grade dois', style: { 'margin-top': '12px' } },
        h('div', {}, h('h3', {}, 'Mandou bem'), h('ul', { class: 'pontos bom' }, (av.acertos ?? []).map((x) => h('li', {}, x)))),
        h('div', {}, h('h3', {}, 'Pra melhorar'), h('ul', { class: 'pontos' }, (av.melhorar ?? []).map((x) => h('li', {}, x))))));
  }));
}

// ---------- trilhas e lições ----------
const CATEGORIAS = [['vender', 'Vender'], ['criar', 'Criar'], ['proteger', 'Proteger']];
const TIPOS_LICAO = [['normal', 'Normal'], ['treino_ia', 'Treino com IA'], ['chefao', 'Chefão']];
const NOMES = { trilhas: 'trilha', secoes: 'seção', unidades: 'unidade', licoes: 'lição', exercicios: 'exercício' };
const PAI_TABELA = { trilha_id: 'trilhas', secao_id: 'secoes', unidade_id: 'unidades' };
let arvoreDados = [];
let selecao = null; // { tipo, id } ou { tipo: 'novo', tabela, pai, dono, ordem }

async function conteudo(sel) {
  arvoreDados = await api('conteudo');
  if (sel) {
    selecao = sel;
    // abre na árvore o caminho até o item escolhido
    for (const t of arvoreDados) for (const s of t.secoes) for (const u of s.unidades)
      if (u.id === sel.id || u.licoes.some((l) => l.id === sel.id)) [`trilhas:${t.id}`, `secoes:${s.id}`, `unidades:${u.id}`].forEach((k) => est.aberto.add(k));
  }
  if (!selecao && arvoreDados[0]) selecao = { tipo: 'trilhas', id: arvoreDados[0].id };
  const lista = h('div', { class: 'lista', role: 'tree', 'aria-label': 'Conteúdo' });
  const editor = h('div', { class: 'editor' });
  const desenharEditor = () => {
    editor.replaceChildren(h('div', { class: 'esqueleto' }));
    editorDe(selecao).then((el) => {
      editor.replaceChildren(el);
      const alvo = selecao?.exercicio && editor.querySelector(`[data-id="${selecao.exercicio}"]`);
      if (alvo) {
        alvo.classList.add('destaque');
        alvo.scrollIntoView({ block: 'start' });
      }
    }, (e) => { if (e.message !== 'sessão') editor.replaceChildren(vazio('alerta', e.message)); });
  };
  const escolher = (s) => {
    selecao = s;
    desenharArvore();
    desenharEditor();
  };
  const desenharArvore = () => {
    const no = (tipo, item, nivel, filhos, extra = {}) => {
      const chave = `${tipo}:${item.id}`;
      const aberto = est.aberto.has(chave);
      const atual = selecao?.tipo === tipo && selecao.id === item.id;
      const botao = h('button', {
        type: 'button', class: `no ${tipo === 'trilhas' ? 'trilha' : ''} ${extra.escondida ? 'escondida' : ''}`, style: { '--nivel': String(nivel) },
        role: 'treeitem', 'aria-current': atual ? 'true' : false, 'aria-expanded': filhos ? String(aberto) : false,
        onclick: () => {
          // clicar abre; clicar de novo no que já está aberto e escolhido fecha
          if (filhos) (aberto && atual) ? est.aberto.delete(chave) : est.aberto.add(chave);
          escolher({ tipo, id: item.id });
        },
      }, filhos ? icone('seta', 'seta') : h('span', { class: `tipo ${item.tipo ?? ''}` }), h('span', {}, item.nome), extra.selo);
      return [botao, filhos && aberto ? filhos() : null];
    };
    const novo = (tabela, pai, dono, irmaos, nivel) =>
      h('button', { type: 'button', class: 'no novo', style: { '--nivel': String(nivel) },
        onclick: () => escolher({ tipo: 'novo', tabela, pai, dono, ordem: (irmaos.at(-1)?.ordem ?? 0) + 1 }) }, icone('mais'), h('span', {}, `Nova ${NOMES[tabela]}`));
    lista.replaceChildren(h('div', {},
      arvoreDados.map((t) => no('trilhas', t, 0, () => [
        t.secoes.map((s) => no('secoes', s, 1, () => [
          s.unidades.map((u) => no('unidades', u, 2, () => [
            u.licoes.map((l) => no('licoes', l, 3)),
            novo('licoes', 'unidade_id', u.id, u.licoes, 3),
          ])),
          novo('unidades', 'secao_id', s.id, s.unidades, 2),
        ])),
        novo('secoes', 'trilha_id', t.id, t.secoes, 1),
      ], { escondida: !t.publicada, selo: !t.publicada && h('span', { class: 'selo sem-ponto' }, 'oculta') })),
      novo('trilhas', null, null, arvoreDados, 0)));
  };
  miolo.replaceChildren(
    cabeca('Trilhas e lições', 'Tudo que você salvar aqui aparece na hora no app de todo mundo.'),
    h('div', { class: 'dividido' },
      h('section', { class: 'painel arvore' }, h('header', {}, h('h2', {}, 'Estrutura'), h('p', { class: 'empurra' }, `${arvoreDados.length} trilhas`)), lista),
      editor),
  );
  desenharArvore();
  if (selecao) desenharEditor();
  else editor.replaceChildren(painel('Nada selecionado', null, vazio('trilhas', 'Escolha algo na estrutura ao lado.')));
}

function acharNaArvore(tipo, id) {
  for (const t of arvoreDados) {
    if (tipo === 'trilhas' && t.id === id) return { item: t, caminho: [] };
    for (const s of t.secoes) {
      if (tipo === 'secoes' && s.id === id) return { item: s, caminho: [t.nome] };
      for (const u of s.unidades) {
        if (tipo === 'unidades' && u.id === id) return { item: u, caminho: [t.nome, s.nome] };
        for (const l of u.licoes) if (tipo === 'licoes' && l.id === id) return { item: l, caminho: [t.nome, s.nome, u.nome] };
      }
    }
  }
  return null;
}
const migalha = (partes) => partes.length > 0 && h('div', { class: 'migalha' }, partes.map((p, i) => [i > 0 && icone('seta'), h('span', {}, p)]));
const rodape = (...filhos) => h('div', { class: 'linha', style: { 'margin-top': '18px' } }, filhos);

// formulário simples: campos [chave, rótulo, tipo, extra]
function formulario(campos, item) {
  const els = {};
  const grade = h('div', { class: 'grade dois' });
  for (const [k, rotulo, tipo, extra] of campos) {
    const v = item?.[k];
    let el;
    if (tipo === 'bool') {
      el = h('input', { type: 'checkbox', checked: !!v });
      grade.append(h('label', { class: 'interruptor' }, el, rotulo));
    } else {
      if (tipo === 'select') el = h('select', {}, opcoes(extra, v ?? extra[0][0]));
      else if (tipo === 'num') el = h('input', { type: 'number', value: v ?? 0, min: 0 });
      else el = h('input', { value: v ?? '', ...(extra ?? {}) });
      grade.append(campo(rotulo, el));
    }
    els[k] = [el, tipo];
  }
  const ler = () => Object.fromEntries(Object.entries(els).map(([k, [el, tipo]]) => [k, tipo === 'bool' ? el.checked : tipo === 'num' ? Number(el.value) : el.value.trim()]));
  return { grade, ler };
}
const CAMPOS = {
  trilhas: [['nome', 'Nome', 'texto'], ['slug', 'Endereço (slug)', 'texto'], ['resumo', 'Resumo', 'texto'], ['categoria', 'Categoria', 'select', CATEGORIAS], ['ordem', 'Ordem', 'num'], ['publicada', 'Publicada no app', 'bool']],
  secoes: [['nome', 'Nome', 'texto'], ['ordem', 'Ordem', 'num']],
  unidades: [['nome', 'Nome', 'texto'], ['ordem', 'Ordem', 'num']],
  licoes: [['nome', 'Nome', 'texto'], ['tipo', 'Tipo', 'select', TIPOS_LICAO], ['minutos', 'Minutos', 'num'], ['ordem', 'Ordem', 'num']],
};

async function editorDe(sel) {
  if (!sel) return h('div');
  if (sel.tipo === 'novo') {
    const { grade, ler } = formulario(CAMPOS[sel.tabela], { ordem: sel.ordem, minutos: 4 });
    const criar = bt(`Criar ${NOMES[sel.tabela]}`, async () => {
      const campos = { ...ler(), ...(sel.pai ? { [sel.pai]: sel.dono } : {}), ...(sel.tabela === 'licoes' ? { cards: [] } : {}) };
      const r = await acao(() => api('salvar', { tabela: sel.tabela, campos }), `${NOMES[sel.tabela][0].toUpperCase()}${NOMES[sel.tabela].slice(1)} criada.`, criar);
      if (r?.id) {
        if (sel.dono) est.aberto.add(`${PAI_TABELA[sel.pai]}:${sel.dono}`);
        conteudo({ tipo: sel.tabela, id: r.id });
      }
    }, 'primario');
    const pai = sel.dono && acharNaArvore(PAI_TABELA[sel.pai], sel.dono);
    return h('div', {},
      pai && migalha([...pai.caminho, pai.item.nome]),
      h('section', { class: 'painel' }, h('header', {}, h('div', {}, h('h2', {}, `Nova ${NOMES[sel.tabela]}`),
        h('p', {}, sel.tabela === 'trilhas' ? 'Nasce oculta. Ligue "Publicada" quando estiver pronta.' : 'Entra no fim da lista.'))),
        h('div', { class: 'corpo' }, grade, rodape(criar))));
  }
  const achado = acharNaArvore(sel.tipo, sel.id);
  if (!achado) return vazio('alerta', 'Não achei esse item. Pode ter sido apagado.');
  if (sel.tipo === 'licoes') return editorLicao(sel.id, achado.caminho);
  const { grade, ler } = formulario(CAMPOS[sel.tipo], achado.item);
  const salvar = bt('Salvar', async () => {
    if (await acao(() => api('salvar', { tabela: sel.tipo, id: sel.id, campos: ler() }), 'Salvo.', salvar)) conteudo();
  }, 'primario');
  const apagar = sel.tipo === 'unidades' && bt([icone('lixo'), 'Apagar unidade'], () => apagarItem('unidades', achado.item), 'perigo empurra');
  const [nomeFilhos, qtd] = { trilhas: ['seções', achado.item.secoes?.length], secoes: ['unidades', achado.item.unidades?.length], unidades: ['lições', achado.item.licoes?.length] }[sel.tipo];
  return h('div', {},
    migalha(achado.caminho),
    h('section', { class: 'painel' },
      h('header', {}, h('div', {}, h('h2', {}, achado.item.nome), h('p', {}, `${NOMES[sel.tipo][0].toUpperCase()}${NOMES[sel.tipo].slice(1)} com ${qtd ?? 0} ${nomeFilhos}`)),
        sel.tipo === 'trilhas' && h('span', { class: `selo ${achado.item.publicada ? 'bom' : ''} empurra` }, achado.item.publicada ? 'Publicada' : 'Oculta')),
      h('div', { class: 'corpo' }, grade, rodape(salvar, apagar),
        sel.tipo !== 'unidades' && h('p', { class: 'fraco', style: { margin: '14px 0 0' } }, sel.tipo === 'trilhas' ? 'Trilha não se apaga daqui. Pra tirar do app, desligue "Publicada".' : 'Seção não se apaga daqui pra não perder o progresso dos alunos.'))));
}

function apagarItem(tabela, item, depois) {
  const conf = prompt(`Apagar "${item.nome ?? item.enunciado}"?\n\nO progresso dos alunos nisso também some. Não dá pra desfazer.\n\nDigite APAGAR pra confirmar.`);
  if (conf === null) return;
  if (conf !== 'APAGAR') return avisar('Não apaguei: precisa digitar APAGAR.', 'erro');
  acao(() => api('apagar', { tabela, id: item.id, confirmacao: conf }), 'Apagado.').then((ok) => {
    if (!ok) return;
    if (depois) return depois();
    selecao = null;
    conteudo();
  });
}

async function editorLicao(id, caminho) {
  const l = await api(`licao/${id}`);
  const { grade, ler } = formulario(CAMPOS.licoes, l);
  const salvar = bt('Salvar lição', async () => {
    if (await acao(() => api('salvar', { tabela: 'licoes', id, campos: ler() }), 'Lição salva.', salvar)) conteudo();
  }, 'primario');

  // cartões: um campo por cartão
  const cartoes = h('div', { class: 'cartoes-ed' });
  const numerar = () => [...cartoes.children].forEach((c, i) => { c.firstChild.textContent = String(i + 1); });
  const addCartao = (texto = '') => {
    const ta = h('textarea', { class: 'entrada', value: texto, rows: 3, maxlength: 1000, 'aria-label': 'Texto do cartão' });
    const linha = h('div', { class: 'opcao-ed' }, h('span', { class: 'letra' }), ta, bt(icone('lixo'), () => { linha.remove(); numerar(); }, 'fantasma icone', { 'aria-label': 'Tirar cartão' }));
    cartoes.append(linha);
    numerar();
    return ta;
  };
  l.cards.forEach((c) => addCartao(c));
  const salvarCartoes = bt('Salvar cartões', () =>
    acao(() => api('salvar', { tabela: 'licoes', id, campos: { cards: [...cartoes.querySelectorAll('textarea')].map((t) => t.value.trim()).filter(Boolean) } }), 'Cartões salvos.', salvarCartoes), 'primario');

  const recarregar = () => conteudo({ tipo: 'licoes', id });
  return h('div', { class: 'editor' },
    migalha(caminho),
    h('section', { class: 'painel' },
      h('header', {}, h('div', {}, h('h2', {}, l.nome), h('p', {}, `${l.exercicios.length} exercícios, ${l.cards.length} cartões`)), h('span', { class: 'selo sem-ponto empurra' }, TIPOS_LICAO.find(([v]) => v === l.tipo)?.[1])),
      h('div', { class: 'corpo' }, grade, rodape(salvar, bt([icone('lixo'), 'Apagar lição'], () => apagarItem('licoes', l), 'perigo empurra')))),
    painel('Cartões de explicação', 'Aparecem antes dos exercícios, na ordem.', cartoes,
      rodape(bt([icone('mais'), 'Novo cartão'], () => addCartao().focus()), salvarCartoes)),
    l.exercicios.map((e, i) => editorExercicio(e, i + 1, id, recarregar)),
    editorExercicio(null, l.exercicios.length + 1, id, recarregar),
  );
}

// ---------- exercício, sem JSON ----------
const TIPOS_EX = [['multipla_escolha', 'Múltipla escolha'], ['completar', 'Completar a frase'], ['ordenar', 'Pôr em ordem'], ['conversa_ia', 'Conversa com IA']];
const letras = 'abcdefghijklmnopqrstuvwxyz';

function editorExercicio(e, numero, licaoId, recarregar) {
  const tipo = h('select', {}, opcoes(TIPOS_EX, e?.tipo ?? 'multipla_escolha'));
  const enunciado = h('textarea', { value: e?.enunciado ?? '', rows: 2, maxlength: 1000 });
  const ordem = h('input', { type: 'number', value: e?.ordem ?? numero, min: 0 });
  const explicacao = h('textarea', { value: e?.gabarito?.explicacao ?? '', rows: 2, maxlength: 1000 });
  const area = h('div');
  let ler = () => null;

  const montar = () => {
    const t = tipo.value;
    const mesmoTipo = e && e.tipo === t;
    const c = mesmoTipo ? e.conteudo : null;
    const resp = mesmoTipo ? e.gabarito?.resposta : null;
    if (t === 'conversa_ia') {
      const abertura = h('input', { value: c?.abertura ?? '' });
      const objetivo = h('textarea', { value: c?.objetivo ?? '', rows: 2 });
      const personagem = h('textarea', { value: resp?.personagem ?? '', rows: 6 });
      const criterios = h('textarea', { value: (resp?.criterios ?? []).join('\n'), rows: 4 });
      area.replaceChildren(h('div', { class: 'grade', style: { 'grid-template-columns': 'minmax(0,1fr)' } },
        campo('Primeira fala do cliente', abertura), campo('Objetivo do aluno', objetivo),
        campo('Como a IA deve interpretar o cliente', personagem, 'Só a IA vê. O aluno não.'),
        campo('Critérios da nota', criterios, 'Um por linha.')));
      ler = () => {
        const crit = criterios.value.split('\n').map((x) => x.trim()).filter(Boolean);
        if (!abertura.value.trim() || !objetivo.value.trim() || !personagem.value.trim() || !crit.length) throw new Error('Preencha a fala, o objetivo, a personagem e pelo menos um critério.');
        return { conteudo: { abertura: abertura.value.trim(), objetivo: objetivo.value.trim() }, resposta: { criterios: crit, personagem: personagem.value.trim() } };
      };
      return;
    }
    // múltipla, completar e ordenar: lista de itens editáveis
    const ehOrdenar = t === 'ordenar';
    const ehCompletar = t === 'completar';
    let itens;
    if (ehOrdenar) {
      const mapa = Object.fromEntries((c?.itens ?? []).map((x) => [x.id, x.texto]));
      itens = (Array.isArray(resp) ? resp : Object.keys(mapa)).map((id) => ({ id, texto: mapa[id] ?? '' }));
    } else if (ehCompletar) itens = (c?.opcoes ?? []).map((texto, i) => ({ id: letras[i], texto, certa: texto === resp }));
    else itens = (c?.opcoes ?? []).map((o) => ({ ...o, certa: o.id === resp }));
    while (itens.length < (ehOrdenar ? 3 : 2)) itens.push({ id: '', texto: '' });

    const lista = h('div', { class: 'opcoes-ed' });
    const grupo = `certa-${Math.random().toString(36).slice(2)}`;
    const numerar = () => [...lista.children].forEach((x, i) => { x.firstChild.textContent = ehOrdenar ? String(i + 1) : letras[i].toUpperCase(); });
    const linhaItem = (it) => {
      const texto = h('input', { type: 'text', class: 'entrada', value: it.texto, maxlength: 300, 'aria-label': 'Texto' });
      const linha = h('div', { class: 'opcao-ed' }, h('span', { class: 'letra' }), texto);
      linha.dados = { id: it.id, texto };
      if (ehOrdenar) {
        linha.append(
          bt(icone('cima'), () => { linha.previousElementSibling?.before(linha); numerar(); }, 'fantasma icone', { 'aria-label': 'Subir' }),
          bt(icone('baixo'), () => { linha.nextElementSibling?.after(linha); numerar(); }, 'fantasma icone', { 'aria-label': 'Descer' }));
      } else {
        const radio = h('input', { type: 'radio', name: grupo, checked: !!it.certa });
        linha.dados.radio = radio;
        linha.append(h('label', { class: 'certa-ed' }, radio, 'Certa'));
      }
      linha.append(bt(icone('lixo'), () => {
        if (lista.children.length > 2) { linha.remove(); numerar(); } else avisar('Precisa de pelo menos 2.', 'erro');
      }, 'fantasma icone', { 'aria-label': 'Tirar' }));
      return linha;
    };
    itens.forEach((it) => lista.append(linhaItem(it)));
    numerar();
    area.replaceChildren(
      h('p', { class: 'fraco', style: { margin: '0 0 10px' } }, ehOrdenar ? 'Deixe na ordem certa. O app mostra embaralhado pro aluno.' : 'Marque qual é a certa.'),
      lista,
      h('div', { style: { 'margin-top': '10px' } }, bt([icone('mais'), ehOrdenar ? 'Novo item' : 'Nova opção'], () => {
        if (lista.children.length < 8) { lista.append(linhaItem({ id: '', texto: '' })); numerar(); }
      }, 'pequeno')));
    ler = () => {
      const linhas = [...lista.children].map((x) => x.dados);
      if (linhas.some((x) => !x.texto.value.trim())) throw new Error('Tem opção sem texto.');
      // ids novos pegam a primeira letra livre
      const usados = new Set(linhas.map((x) => x.id).filter(Boolean));
      for (const x of linhas) if (!x.id) { x.id = [...letras].find((l) => !usados.has(l)); usados.add(x.id); }
      if (ehOrdenar) {
        const certa = linhas.map((x) => x.id);
        // ordem mostrada: a que já existia, novos no fim; se ficar igual à certa, gira uma casa
        const antes = (c?.itens ?? []).map((x) => x.id).filter((id) => certa.includes(id));
        let mostra = [...antes, ...certa.filter((id) => !antes.includes(id))];
        if (mostra.join() === certa.join()) mostra = [...mostra.slice(1), mostra[0]];
        const txt = Object.fromEntries(linhas.map((x) => [x.id, x.texto.value.trim()]));
        return { conteudo: { itens: mostra.map((id) => ({ id, texto: txt[id] })) }, resposta: certa };
      }
      const marcada = linhas.find((x) => x.radio.checked);
      if (!marcada) throw new Error('Marque a opção certa.');
      if (ehCompletar) return { conteudo: { opcoes: linhas.map((x) => x.texto.value.trim()) }, resposta: marcada.texto.value.trim() };
      return { conteudo: { opcoes: linhas.map((x) => ({ id: x.id, texto: x.texto.value.trim() })) }, resposta: marcada.id };
    };
  };
  tipo.addEventListener('change', montar);
  montar();

  const salvar = bt(e ? 'Salvar exercício' : 'Criar exercício', async () => {
    let dados;
    try {
      if (!enunciado.value.trim()) throw new Error('Escreva o enunciado.');
      dados = ler();
    } catch (err) {
      return avisar(err.message, 'erro');
    }
    const r = await acao(() => api('salvar', { tabela: 'exercicios', id: e?.id, campos: { licao_id: licaoId, tipo: tipo.value, enunciado: enunciado.value.trim(), conteudo: dados.conteudo, ordem: Number(ordem.value) } }), null, salvar);
    if (!r) return;
    const ok = await acao(() => api('gabarito', { exercicio_id: e?.id ?? r.id, resposta: dados.resposta, explicacao: explicacao.value.trim() }), e ? 'Exercício salvo.' : 'Exercício criado.', salvar);
    if (ok && !e) recarregar();
  }, 'primario');

  return h('section', { class: 'painel exercicio', 'data-id': e?.id },
    h('header', {}, h('span', { class: 'numero' }, e ? String(numero) : icone('mais')), h('div', {}, h('h2', {}, e ? `Exercício ${numero}` : 'Novo exercício'), e && h('p', {}, TIPOS_EX.find(([v]) => v === e.tipo)?.[1]))),
    h('div', { class: 'corpo' },
      h('div', { class: 'grade', style: { 'grid-template-columns': 'minmax(0,1fr) 110px', 'margin-bottom': '14px' } }, campo('Tipo', tipo), campo('Ordem', ordem)),
      campo('Enunciado', enunciado),
      h('div', { style: { margin: '16px 0' } }, area),
      campo('Explicação depois de responder', explicacao),
      rodape(salvar, e && bt([icone('lixo'), 'Apagar'], () => apagarItem('exercicios', e, recarregar), 'perigo empurra'))));
}

// ---------- início ----------
api('eu')
  .then((r) => {
    est.csrf = r.csrf;
    est.email = r.email;
    ir('geral');
  })
  .catch(() => telaLogin());
