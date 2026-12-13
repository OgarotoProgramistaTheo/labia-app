import { z } from 'zod';

/**
 * Peças usadas por todos os contratos.
 *
 * Os schemas desta pasta validam o que CHEGA do servidor (e o que sai de formulário).
 * Eles não decidem nada: XP, moedas, recompensas, permissões e assinatura são calculados
 * e conferidos no servidor. O app só mostra o resultado. Ver ARCHITECTURE.md, Segurança.
 */

export const id = z.uuid();
export const dataHora = z.iso.datetime({ offset: true });
export const inteiroNaoNegativo = z.int().nonnegative();

/** Caracteres de controle (menos quebra de linha e tab), que não têm por que vir de um formulário. */
// eslint-disable-next-line no-control-regex -- é exatamente o que queremos barrar
const CARACTERE_DE_CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

/**
 * Texto livre digitado por gente: corta espaço, limita tamanho e recusa caractere de controle.
 * Não "limpa" HTML: o React já escapa todo texto na tela, e o servidor valida de novo.
 */
export const textoLivre = (maximo: number) =>
  z
    .string()
    .trim()
    .max(maximo)
    .refine((valor) => !CARACTERE_DE_CONTROLE.test(valor), 'Texto com caractere inválido');

export const paginacao = <T extends z.ZodType>(item: T) =>
  z.object({
    itens: z.array(item),
    proximoCursor: z.string().nullable(),
  });

/** Formato de erro que a API vai devolver. `codigo` é estável; `mensagem` pode ir para a tela. */
export const erroDaApi = z.object({
  codigo: z.string(),
  mensagem: z.string(),
});
export type ErroDaApi = z.infer<typeof erroDaApi>;
