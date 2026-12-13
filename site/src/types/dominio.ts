/**
 * Tipos do domínio num lugar só, para importar sem saber em qual schema cada um mora.
 * A fonte da verdade são os schemas zod em src/schemas (o tipo sai de `z.infer`).
 */
export type { Assinatura, Plano } from '@/schemas/assinatura';
export type { Exercicio, Licao, Secao, Trilha, Unidade } from '@/schemas/catalogo';
export type { ErroDaApi } from '@/schemas/comum';
export type { Conquista } from '@/schemas/conquistas';
export type { Liga, Ranking } from '@/schemas/competicao';
export type { Carteira, ItemDaLoja, Movimentacao, PedidoDeCompra } from '@/schemas/economia';
export type { AvaliacaoDoTreino, FalaDoTreino } from '@/schemas/ia';
export type { MeuConvite, PremioDeConvite } from '@/schemas/indicacao';
export type { Correcao, RespostaDoExercicio, ResumoDoProgresso } from '@/schemas/progresso';
export type { DadosDeCadastro, Papel, Usuario } from '@/schemas/usuario';
