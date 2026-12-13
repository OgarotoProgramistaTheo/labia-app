import { z } from 'zod';
import { id } from './comum';

/**
 * Trilhas, seções, unidades, lições e exercícios.
 * Hierarquia decidida (00-ideia-base.md, 6.1): Tema (aqui `trilha`) > Seções > Unidades > Lições de 3 a 5 min.
 * Cada seção termina com um chefão.
 */

export const categoriaDaTrilha = z.enum(['vender', 'criar', 'proteger']);

/** No formato das tabelas do banco. A ordem vem pronta da consulta (order=ordem). */
export const trilha = z.object({
  id,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  nome: z.string(),
  resumo: z.string(),
  categoria: categoriaDaTrilha,
});
export type Trilha = z.infer<typeof trilha>;

export const tipoDeLicao = z.enum(['normal', 'treino_ia', 'chefao']);

export const licao = z.object({
  id,
  nome: z.string(),
  tipo: tipoDeLicao,
  /** Estimativa para a tela ("3 minutinhos"). */
  minutos: z.int().positive(),
});
export type Licao = z.infer<typeof licao>;

export const unidade = z.object({ id, nome: z.string(), licoes: z.array(licao) });
export type Unidade = z.infer<typeof unidade>;

export const secao = z.object({ id, nome: z.string(), unidades: z.array(unidade) });
export type Secao = z.infer<typeof secao>;

/** A trilha inteira, pro mapa: seções > unidades > lições. */
export const mapaDaTrilha = trilha.extend({ secoes: z.array(secao) });
export type MapaDaTrilha = z.infer<typeof mapaDaTrilha>;

/**
 * Exercícios, no formato da tabela public.exercicios. O gabarito NÃO vem para o navegador: o app manda
 * a resposta e o banco diz se acertou (senão bastava abrir o DevTools para ver a resposta).
 */
const opcao = z.object({ id: z.string(), texto: z.string() });
const base = { id, enunciado: z.string() };
export const exercicio = z.discriminatedUnion('tipo', [
  z.object({
    ...base,
    tipo: z.literal('multipla_escolha'),
    conteudo: z.object({ opcoes: z.array(opcao).min(2) }),
  }),
  z.object({ ...base, tipo: z.literal('ordenar'), conteudo: z.object({ itens: z.array(opcao).min(2) }) }),
  /** Frase com "___" no enunciado e as palavras que podem ir na lacuna. */
  z.object({
    ...base,
    tipo: z.literal('completar'),
    conteudo: z.object({ opcoes: z.array(z.string()).min(2) }),
  }),
  z.object({
    ...base,
    tipo: z.literal('conversa_ia'),
    conteudo: z.object({ abertura: z.string(), objetivo: z.string() }),
  }),
]);
export type Exercicio = z.infer<typeof exercicio>;

/** Uma lição pronta pra jogar: cartões de explicação e exercícios em ordem. */
export const licaoParaJogar = z.object({
  id,
  nome: z.string(),
  tipo: tipoDeLicao,
  cards: z.array(z.string()),
  exercicios: z.array(exercicio),
  /** De que trilha ela é, pra voltar pro mapa certo. */
  unidades: z.object({ secoes: z.object({ trilhas: z.object({ slug: z.string() }) }) }),
});
export type LicaoParaJogar = z.infer<typeof licaoParaJogar>;
