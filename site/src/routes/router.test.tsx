import { screen, waitFor } from '@testing-library/react';
import { renderizarRota } from '@/tests/renderizarRota';

describe('rotas', () => {
  it('/entrar abre o login por código no e-mail', async () => {
    renderizarRota('/entrar');
    expect(await screen.findByRole('heading', { name: 'Entra na Lábia' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Seu e-mail' })).toBeInTheDocument();
    // O título muda num efeito, logo depois da tela aparecer.
    await waitFor(() => {
      expect(document.title).toBe('Entrar | Lábia');
    });
  });

  it('/cadastro pede o aceite dos Termos antes de criar a conta', async () => {
    renderizarRota('/cadastro');
    expect(await screen.findByRole('heading', { name: 'Cria sua conta' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Tenho 16 anos ou mais/ })).not.toBeChecked();
    screen.getByRole('link', { name: 'Continuar com Google' }).click();
    expect(await screen.findByRole('alert')).toHaveTextContent('Marca a caixinha dos Termos');
  });

  it('endereço desconhecido mostra a página 404 com caminho de volta', async () => {
    renderizarRota('/nao-existe');
    expect(await screen.findByRole('heading', { name: 'Essa página não existe' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar pro início' })).toHaveAttribute('href', '/');
  });

  it('fora da página inicial, o logo leva para o início', async () => {
    renderizarRota('/entrar');
    await screen.findByRole('heading', { level: 1 });
    const logos = screen.getAllByRole('link', { name: /Lábia, ir pro início/ });
    logos.forEach((logo) => {
      expect(logo).toHaveAttribute('href', '/');
    });
  });
});
