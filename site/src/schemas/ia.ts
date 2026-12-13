import { z } from 'zod';
import { id, inteiroNaoNegativo } from './comum';
import { resumoDoProgresso } from './progresso';

/**
 * Treino com cliente de IA (função "treino" do Supabase, via /api/treino).
 * O navegador NUNCA chama o provedor de IA direto: a chave, a ficha do personagem e os critérios
 * ficam no servidor, que também guarda a conversa e limita os treinos por dia.
 */

export const falaDoTreino = z.object({
  de: z.enum(['aluno', 'cliente']),
  texto: z.string(),
});
export type FalaDoTreino = z.infer<typeof falaDoTreino>;

/** A conversa como o servidor guardou, e quantas falas o aluno ainda tem. */
export const conversaDoTreino = z.object({
  mensagens: z.array(falaDoTreino),
  restam: inteiroNaoNegativo,
});
export const treinoAberto = conversaDoTreino.extend({ treino_id: id });

/** Nota que a IA deu, já com o XP e o progresso que o banco calculou. */
export const avaliacaoDoTreino = resumoDoProgresso.extend({
  nota: z.number().min(0).max(10),
  acertos: z.array(z.string()),
  melhorar: z.array(z.string()),
  aprovado: z.boolean(),
  xp_ganho: inteiroNaoNegativo,
});
export type AvaliacaoDoTreino = z.infer<typeof avaliacaoDoTreino>;
