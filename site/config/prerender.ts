/**
 * Roda depois do `vite build`: escreve o HTML pronto das páginas públicas em dist/
 * (dist/index.html, dist/termos/index.html...) e o sitemap. Assim Google, Bing, IAs e prévias
 * de link (WhatsApp, Instagram) leem o conteúdo sem rodar JavaScript.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';

interface Pagina {
  caminho: string;
  titulo: string;
  descricao: string;
}

const PAGINAS: Pagina[] = [
  {
    caminho: '/',
    titulo: 'Lábia | Aprende a vender e a criar com IA',
    descricao:
      'Aprende a vender e a criar com IA jogando. Lições de 3 minutinhos, de graça, no celular ou no computador.',
  },
  {
    caminho: '/termos',
    titulo: 'Termos de Uso | Lábia',
    descricao: 'As regras de uso da Lábia: conta, planos, pagamento, arrependimento, convite e convivência.',
  },
  {
    caminho: '/privacidade',
    titulo: 'Política de Privacidade | Lábia',
    descricao: 'Que dados a Lábia guarda, pra quê, por quanto tempo e como você pede pra ver ou apagar.',
  },
  {
    caminho: '/cookies',
    titulo: 'Política de Cookies | Lábia',
    descricao: 'A Lábia usa só os cookies necessários pra funcionar, como o do login. Nada de anúncio.',
  },
];

// Páginas do conteúdo (/aprender): título e descrição saem dos próprios dados das lições.
interface UnidadeJson {
  nome: string;
  slug: string;
  licoes: { nome: string; cards: string[] }[];
}
interface TrilhaJson {
  slug: string;
  nome: string;
  resumo: string;
  secoes: { nome: string; unidades: UnidadeJson[] }[];
}
const DADOS = 'src/features/aprender/dados';
const lerJson = (arquivo: string): unknown => JSON.parse(readFileSync(`${DADOS}/${arquivo}`, 'utf-8'));
const resumir = (t: string, max = 155) =>
  t.length <= max ? t : `${t.slice(0, max - 3).replace(/\s+\S*$/, '')}...`;
PAGINAS.push({
  caminho: '/aprender',
  titulo: 'O que dá pra aprender na Lábia: vendas, IA e mais, de graça',
  descricao:
    '7 trilhas de vendas, prospecção, vibe coding, IA, automação, vídeo com IA e cibersegurança. Lições de 3 minutinhos, de graça.',
});
for (const { slug } of lerJson('indice.json') as { slug: string }[]) {
  const t = lerJson(`${slug}.json`) as TrilhaJson;
  PAGINAS.push({
    caminho: `/aprender/${t.slug}`,
    titulo: `Aprenda ${t.nome} de graça | Lábia`,
    descricao: resumir(`${t.resumo} Trilha gratuita com lições de 3 minutinhos, do básico ao profissional.`),
  });
  for (const s of t.secoes)
    for (const u of s.unidades)
      PAGINAS.push({
        caminho: `/aprender/${t.slug}/${u.slug}`,
        titulo: `${u.nome}: ${t.nome} | Lábia`,
        descricao: resumir(u.licoes[0]?.cards[0] ?? `${u.nome}, da trilha de ${t.nome} da Lábia.`),
      });
}

const escapar = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Na primeira pintura o app lê o aviso de cookies (localStorage) e se pode animar (classe no body).
// No Node isso não existe: sem animação, a página sai no estado final, que é o que interessa pro buscador.
const memoria = new Map<string, string>();
Object.assign(globalThis, {
  document: { body: { classList: { contains: () => false } } },
  localStorage: {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => memoria.set(k, v),
    removeItem: (k: string) => memoria.delete(k),
  },
});

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { renderizar } = (await vite.ssrLoadModule('/src/prerender.tsx')) as {
    renderizar: (c: string) => Promise<string>;
  };
  const { site } = (await vite.ssrLoadModule('/src/config/site.ts')) as { site: { url: string } };
  const modelo = readFileSync('dist/index.html', 'utf-8');

  for (const p of PAGINAS) {
    const url = `${site.url}${p.caminho === '/' ? '/' : p.caminho}`;
    // Sem style= solto: a CSP (style-src 'self') barra no HTML. O React põe de volta ao desenhar.
    const corpo = (await renderizar(p.caminho)).replace(/ style="[^"]*"/g, '');
    const html = modelo
      .replace(/<title>[^<]*<\/title>/, `<title>${escapar(p.titulo)}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*/, `$1${escapar(p.descricao)}`)
      .replace(/(<meta\s+property="og:title"\s+content=")[^"]*/, `$1${escapar(p.titulo)}`)
      .replace(/(<meta\s+property="og:description"\s+content=")[^"]*/, `$1${escapar(p.descricao)}`)
      .replace(
        '</head>',
        `<link rel="canonical" href="${url}" />\n<meta property="og:url" content="${url}" />\n</head>`,
      )
      .replace('<div id="root"></div>', `<div id="root">${corpo}</div>`);
    if (!html.includes(`<div id="root">${corpo.slice(0, 40)}`)) throw new Error(`${p.caminho}: sem #root`);
    // termos.html (não termos/index.html): a Cloudflare serve em /termos, sem redirecionar pra /termos/.
    const arquivo = p.caminho === '/' ? 'dist/index.html' : `dist${p.caminho}.html`;
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, html);
  }

  const hoje = new Date().toISOString().slice(0, 10);
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGINAS.map(
      (p) => `  <url><loc>${site.url}${p.caminho}</loc><lastmod>${hoje}</lastmod></url>`,
    ).join('\n')}\n</urlset>\n`,
  );
  console.warn(`Pré-renderizadas: ${String(PAGINAS.length)} páginas`);
} finally {
  await vite.close();
}
