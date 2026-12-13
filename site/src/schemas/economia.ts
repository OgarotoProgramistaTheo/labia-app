import { z } from 'zod';
import { dataHora, id, inteiroNaoNegativo } from './comum';

/**
 * Comissão (a moedinha do app) e loja.
 * Saldo e preço são do servidor. Para comprar, o app manda só o id do item;
 * o servidor confere saldo, desconta e devolve o saldo novo numa operação só.
 */

export const carteira = z.object({
  saldo: inteiroNaoNegativo,
  atualizadoEm: dataHora,
});
export type Carteira = z.infer<typeof carteira>;

export const itemDaLoja = z.object({
  id,
  nome: z.string(),
  descricao: z.string(),
  preco: z.int().positive(),
  tipo: z.enum(['protetor-de-sequencia', 'vida-extra', 'visual']),
});
export type ItemDaLoja = z.infer<typeof itemDaLoja>;

export const pedidoDeCompra = z.object({ itemId: id, idempotencia: id });
export type PedidoDeCompra = z.infer<typeof pedidoDeCompra>;

export const movimentacao = z.object({
  id,
  valor: z.int(),
  motivo: z.enum(['licao', 'sequencia', 'conquista', 'compra', 'ajuste']),
  criadaEm: dataHora,
});
export type Movimentacao = z.infer<typeof movimentacao>;
