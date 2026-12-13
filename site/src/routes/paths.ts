/**
 * Endereços do app em um lugar só. Use `rotas.x` em vez de escrever a string solta,
 * assim renomear uma rota não quebra link esquecido.
 */
export const rotas = {
  inicio: '/',
  entrar: '/entrar',
  cadastro: '/cadastro',
  termos: '/termos',
  privacidade: '/privacidade',
  cookies: '/cookies',
  trilhas: '/trilhas',
  trilha: '/trilha/:slug',
  licao: '/licao/:id',
  planos: '/planos',
  praticar: '/praticar',
  perfil: '/perfil',
  ranking: '/ranking',
  loja: '/loja',
  convite: '/c/:codigo',
  aprender: '/aprender',
  aprenderTrilha: '/aprender/:trilha',
  aprenderUnidade: '/aprender/:trilha/:unidade',
} as const;

export type Rota = (typeof rotas)[keyof typeof rotas];
