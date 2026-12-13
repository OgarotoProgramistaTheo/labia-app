import { z } from 'zod';
import { dataHora, id, inteiroNaoNegativo, textoLivre } from './comum';

/**
 * Progresso, XP, nível e sequência (o "fogo").
 * Tudo aqui é LEITURA do que o servidor calculou. O app nunca envia "ganhei X de XP".
 */

/** O que o app envia ao responder um exercício: só a resposta. */
export const respostaDoExercicio = z.object({
  exercicioId: id,
  /** Ids das opções escolhidas/ordenadas, ou texto digitado (completar, conversa com IA). */
  resposta: z.union([z.array(id).min(1).max(20), textoLivre(2000)]),
  /** Evita contar duas vezes se a rede repetir o envio. Gerado no app (crypto.randomUUID). */
  idempotencia: id,
});
export type RespostaDoExercicio = z.infer<typeof respostaDoExercicio>;

/** Resumo que o banco devolve (public.meu_progresso, responder e concluir_licao). */
export const resumoDoProgresso = z.object({
  xp: inteiroNaoNegativo,
  /** "Dias de corre". 0 quando a sequência já quebrou. */
  sequencia: inteiroNaoNegativo,
  estudou_hoje: z.boolean(),
  /** `null` = infinitas (Fechador). Recarga por plano, feita no servidor. */
  vidas: inteiroNaoNegativo.nullable(),
  vidas_voltam_em: dataHora.nullable(),
  /** Comissão, a moeda da Lábia. Só o servidor soma e desconta. */
  moedas: inteiroNaoNegativo.default(0),
  /** Protetores de corre guardados (cada um salva um dia sem estudo). */
  protetores: inteiroNaoNegativo.default(0),
});
export type ResumoDoProgresso = z.infer<typeof resumoDoProgresso>;

/** public.responder: a correção com o progresso novo, ou a recusa por falta de vida. */
export const correcao = resumoDoProgresso.extend({
  acertou: z.boolean(),
  explicacao: z.string(),
  /** A resposta certa, pra mostrar quando errar: id da opção, ids em ordem ou a palavra da lacuna. */
  resposta: z.union([z.string(), z.array(z.string())]),
  xp_ganho: inteiroNaoNegativo,
});
export type Correcao = z.infer<typeof correcao>;
/** public.minhas_missoes: metas do dia, contadas no servidor. */
export const missoesDoDia = z.array(
  z.object({
    id: z.string(),
    titulo: z.string(),
    meta: z.int().positive(),
    feito: inteiroNaoNegativo,
    /** Comissão que a missão paga quando completa. */
    moedas: inteiroNaoNegativo.default(0),
    resgatada: z.boolean().default(false),
  }),
);
export const resgateDeMissao = z.object({ progresso: resumoDoProgresso, missoes: missoesDoDia });
export type MissoesDoDia = z.infer<typeof missoesDoDia>;

export const resultadoDaResposta = z.union([
  correcao,
  resumoDoProgresso.extend({ sem_vidas: z.literal(true) }),
]);
