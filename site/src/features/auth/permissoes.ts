import type { Papel } from '@/schemas/usuario';

/**
 * O que cada papel pode fazer.
 *
 * IMPORTANTE: isto serve só para a INTERFACE (esconder botão, não mostrar a tela de admin).
 * Qualquer pessoa pode mudar código no próprio navegador, então o servidor confere de novo
 * em toda requisição. Uma regra que existir só aqui é uma regra que não existe.
 */
export type Acao =
  | 'estudar'
  | 'treinar-com-ia'
  | 'comprar-na-loja'
  | 'moderar-ranking'
  | 'editar-conteudo'
  | 'ver-painel-admin'
  | 'gerenciar-usuarios';

const permissoesPorPapel: Record<Papel, ReadonlySet<Acao>> = {
  aluno: new Set<Acao>(['estudar', 'treinar-com-ia', 'comprar-na-loja']),
  moderador: new Set<Acao>([
    'estudar',
    'treinar-com-ia',
    'comprar-na-loja',
    'moderar-ranking',
    'ver-painel-admin',
  ]),
  admin: new Set<Acao>([
    'estudar',
    'treinar-com-ia',
    'comprar-na-loja',
    'moderar-ranking',
    'editar-conteudo',
    'ver-painel-admin',
    'gerenciar-usuarios',
  ]),
};

/** `pode(usuario, 'ver-painel-admin')`. Sem usuário (não logado), não pode nada. */
export function pode(usuario: { papel: Papel } | null | undefined, acao: Acao): boolean {
  if (!usuario) return false;
  return permissoesPorPapel[usuario.papel].has(acao);
}
