import { pode } from './permissoes';

describe('pode', () => {
  it('nega tudo para quem não está logado', () => {
    expect(pode(null, 'estudar')).toBe(false);
    expect(pode(undefined, 'estudar')).toBe(false);
  });

  it('aluno estuda mas não vê o painel de admin', () => {
    const aluno = { papel: 'aluno' as const };
    expect(pode(aluno, 'estudar')).toBe(true);
    expect(pode(aluno, 'ver-painel-admin')).toBe(false);
    expect(pode(aluno, 'gerenciar-usuarios')).toBe(false);
  });

  it('moderador modera mas não gerencia usuários', () => {
    const moderador = { papel: 'moderador' as const };
    expect(pode(moderador, 'moderar-ranking')).toBe(true);
    expect(pode(moderador, 'gerenciar-usuarios')).toBe(false);
  });

  it('admin pode tudo', () => {
    expect(pode({ papel: 'admin' }, 'gerenciar-usuarios')).toBe(true);
    expect(pode({ papel: 'admin' }, 'editar-conteudo')).toBe(true);
  });
});
