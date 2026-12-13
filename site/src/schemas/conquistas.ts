import { z } from 'zod';
import { dataHora, inteiroNaoNegativo } from './comum';

/** Conquistas (medalhas). Quem decide que você ganhou, e paga a comissão, é o servidor. */
export const conquista = z.object({
  id: z.string(),
  nome: z.string(),
  descricao: z.string(),
  meta: z.int().positive(),
  feito: inteiroNaoNegativo,
  moedas: inteiroNaoNegativo,
  ganha_em: dataHora.nullable(),
});
export type Conquista = z.infer<typeof conquista>;
export const minhasConquistas = z.array(conquista);

/** As que acabaram de sair, no fim da lição. */
export const conquistasNovas = z.array(
  z.object({ id: z.string(), nome: z.string(), moedas: inteiroNaoNegativo }),
);
