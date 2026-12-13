import { z } from 'zod';
import { dataHora } from './comum';

/**
 * Assinatura, do jeito que está no banco (public.assinaturas).
 * Quem muda é o webhook do Stripe no servidor: o app nunca libera plano porque "o navegador disse que pagou".
 */
/** Grátis, Corre, Lábia (o do meio) e Fechador. Limites de cada um: 00-ideia-base.md, seção 7. */
export const plano = z.enum(['gratis', 'corre', 'labia', 'fechador']);
export type Plano = z.infer<typeof plano>;
export const periodo = z.enum(['mensal', 'anual']);
export type Periodo = z.infer<typeof periodo>;

export const assinatura = z.object({
  plano,
  /** `null` no grátis. */
  periodo: periodo.nullable(),
  status: z.enum(['ativa', 'em_atraso', 'cancelada', 'expirada']),
  renova_em: dataHora.nullable(),
});
export type Assinatura = z.infer<typeof assinatura>;

/** Endereço do Stripe pra onde o site manda a pessoa (pagamento ou portal). */
export const linkDoStripe = z.object({ url: z.url() });
