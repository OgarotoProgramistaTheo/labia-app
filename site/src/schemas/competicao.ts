import { z } from 'zod';
import { dataHora, inteiroNaoNegativo } from './comum';

/** Ligas da semana, da mais fácil pra mais difícil. Quem decide subir e descer é o banco. */
export const liga = z.enum(['bronze', 'prata', 'ouro', 'diamante', 'lenda']);
export type Liga = z.infer<typeof liga>;

/** public.ranking_da_semana: posição e XP da semana vêm prontos do servidor. Dos outros, só o apelido. */
export const ranking = z.object({
  termina_em: dataHora,
  liga,
  sobem: inteiroNaoNegativo,
  descem: inteiroNaoNegativo,
  total: inteiroNaoNegativo,
  linhas: z.array(
    z.object({
      posicao: z.int().positive(),
      apelido: z.string().nullable(),
      xp: inteiroNaoNegativo,
      eu: z.boolean(),
    }),
  ),
  eu: z.object({ posicao: z.int().positive(), xp: inteiroNaoNegativo }).nullable(),
});
export type Ranking = z.infer<typeof ranking>;
