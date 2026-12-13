import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizarRota } from '@/tests/renderizarRota';

describe('documentos legais', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each([
    ['/termos', 'Termos de Uso', 'Termos de Uso | Lábia'],
    ['/privacidade', 'Política de Privacidade', 'Privacidade | Lábia'],
    ['/cookies', 'Política de Cookies', 'Cookies | Lábia'],
  ])('%s abre o documento com resumo e links pros outros', async (endereco, titulo, aba) => {
    renderizarRota(endereco);
    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Em resumo' })).toBeInTheDocument();
    // O título muda num efeito, logo depois da tela aparecer.
    await waitFor(() => {
      expect(document.title).toBe(aba);
    });
    const outros = screen.getByRole('navigation', { name: 'Outros documentos' });
    expect(outros.querySelectorAll('a')).toHaveLength(2);
  });

  it('os termos trazem arrependimento de 7 dias e idade mínima', async () => {
    renderizarRota('/termos');
    expect(
      await screen.findByRole('heading', { name: '9. Direito de arrependimento (7 dias)' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '3. Idade mínima' })).toBeInTheDocument();
  });

  it('o rodapé linka os três documentos', async () => {
    renderizarRota('/termos');
    await screen.findByRole('heading', { level: 1 });
    const rodape = screen.getByRole('navigation', { name: 'Documentos' });
    expect([...rodape.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      '/termos',
      '/privacidade',
      '/cookies',
    ]);
  });
});

describe('aviso de cookies', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('aparece na primeira visita e some de vez depois do Entendi', async () => {
    const { unmount } = renderizarRota('/entrar');
    const aviso = await screen.findByRole('region', { name: 'Aviso de cookies' });
    expect(aviso).toHaveTextContent('Nada de anúncio nem rastreamento');
    await userEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    expect(screen.queryByRole('region', { name: 'Aviso de cookies' })).not.toBeInTheDocument();
    unmount();

    renderizarRota('/entrar');
    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('region', { name: 'Aviso de cookies' })).not.toBeInTheDocument();
  });
});
