import type { LoaderFunctionArgs } from 'react-router';
import indice from './dados/indice.json';

/**
 * Conteúdo público das lições (cartões e perguntas, sem resposta), exportado do banco por
 * config/exportar_catalogo.py. Cada trilha num arquivo: a página só baixa a que mostra.
 */
export interface Licao {
  nome: string;
  minutos: number;
  cards: string[];
  perguntas: string[];
}
export interface Unidade {
  nome: string;
  slug: string;
  licoes: Licao[];
}
export interface Secao {
  nome: string;
  unidades: Unidade[];
}
export interface Trilha {
  slug: string;
  nome: string;
  resumo: string;
  categoria: string;
  secoes: Secao[];
}
export type ItemDoIndice = (typeof indice)[number];

const arquivos = import.meta.glob<{ default: Trilha }>('./dados/*.json');

export const trilhasDoIndice = (): ItemDoIndice[] => indice;

async function trilhaPeloSlug(slug: string | undefined): Promise<Trilha> {
  const arquivo = slug && slug !== 'indice' ? arquivos[`./dados/${slug}.json`] : undefined;
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- jeito do React Router de dar 404
  if (!arquivo) throw new Response('Trilha não encontrada', { status: 404 });
  return (await arquivo()).default;
}

export const carregarTrilha = ({ params }: LoaderFunctionArgs) => trilhaPeloSlug(params.trilha);

export async function carregarUnidade({ params }: LoaderFunctionArgs) {
  const trilha = await trilhaPeloSlug(params.trilha);
  const todas = trilha.secoes.flatMap((secao) => secao.unidades.map((unidade) => ({ secao, unidade })));
  const i = todas.findIndex((x) => x.unidade.slug === params.unidade);
  const atual = todas[i];
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- jeito do React Router de dar 404
  if (!atual) throw new Response('Unidade não encontrada', { status: 404 });
  return {
    trilha: { slug: trilha.slug, nome: trilha.nome },
    secao: atual.secao.nome,
    unidade: atual.unidade,
    anterior: todas[i - 1]?.unidade ?? null,
    proxima: todas[i + 1]?.unidade ?? null,
  };
}
