import { z } from 'zod';
import { dataHora, id, inteiroNaoNegativo } from './comum';

/**
 * Link de convite (00-ideia-base.md, 7.1). Quem assina um plano pelo link da pessoa
 * dá a ela 1 mês grátis do plano Lábia (o do meio).
 *
 * Tudo decidido no servidor: o prêmio só é liberado depois que o pagamento do convidado
 * é confirmado pelo provedor e passa o prazo de arrependimento. O app nunca concede prêmio.
 */

/** Código do link (labia.com.br/c/<codigo>). Só letra minúscula, número e hífen. */
export const codigoDeConvite = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]{3,24}$/, 'Código de convite inválido');

/** O próprio link: o app monta o endereço (origem do site + /c/<codigo>). Contagens vêm do banco. */
export const meuConvite = z.object({
  codigo: codigoDeConvite,
  entraram: inteiroNaoNegativo,
  assinaram: inteiroNaoNegativo,
  meses_ganhos: inteiroNaoNegativo,
  /** Até quando vale o plano Lábia ganho por convite (null = sem prêmio valendo). */
  premio_ate: dataHora.nullable(),
});
export type MeuConvite = z.infer<typeof meuConvite>;

export const premioDeConvite = z.object({
  id,
  status: z.enum(['aguardando-pagamento', 'aguardando-prazo', 'liberado', 'cancelado']),
  /** Só o apelido de quem entrou: nunca e-mail ou nome completo. */
  apelidoDoConvidado: z.string(),
  liberaEm: dataHora.nullable(),
});
export type PremioDeConvite = z.infer<typeof premioDeConvite>;
