import { z } from 'zod';
import { dataHora, id, textoLivre } from './comum';

/** Papéis. A lista de permissões de cada um está em src/features/auth/permissoes.ts. */
export const papel = z.enum(['aluno', 'moderador', 'admin']);
export type Papel = z.infer<typeof papel>;

/** O usuário como o servidor devolve depois do login. Sem senha, sem token: sessão fica em cookie httpOnly. */
export const usuario = z.object({
  id,
  nome: textoLivre(60).pipe(z.string().min(1)),
  apelido: textoLivre(24).nullable(),
  papel,
  criadoEm: dataHora,
});
export type Usuario = z.infer<typeof usuario>;

/** Nome, apelido e foto do perfil (public.perfis e public.salvar_perfil). A foto é uma imagem pequena em data URL. */
export const meuPerfil = z.object({
  nome: z.string().max(60).nullable(),
  /** Nome público (ranking). Só a-z, 0-9 e _, conferido no banco. */
  apelido: z.string().max(20).nullable(),
  foto: z
    .string()
    .regex(/^data:image\/(webp|jpeg|png);base64,/)
    .nullable(),
});
export type MeuPerfil = z.infer<typeof meuPerfil>;

/** Formulário de cadastro (validação de forma; a regra de verdade é do servidor). */
export const dadosDeCadastro = z.object({
  nome: textoLivre(60).pipe(z.string().min(2, 'Coloca seu nome')),
  email: z.email('E-mail inválido').max(254),
  senha: z.string().min(10, 'A senha precisa de pelo menos 10 caracteres').max(128),
});
export type DadosDeCadastro = z.infer<typeof dadosDeCadastro>;
