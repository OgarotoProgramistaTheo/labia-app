import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizarRota } from '@/tests/renderizarRota';
import { falasDoPapo, trilhas } from './conteudo';

describe('página inicial', () => {
  it('mostra o título e as chamadas apontando para cadastro e login', () => {
    renderizarRota('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Aprende a vender e a criar com IA jogando',
    );

    const comecar = screen.getAllByRole('link', { name: 'Começar de graça' });
    expect(comecar).toHaveLength(2);
    comecar.forEach((link) => {
      expect(link).toHaveAttribute('href', '/cadastro');
    });
    expect(screen.getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
  });

  it('lista as 7 trilhas', () => {
    renderizarRota('/');
    const lista = screen.getByRole('list', { name: 'As 7 trilhas' });
    const itens = within(lista).getAllByRole('listitem');
    expect(itens).toHaveLength(trilhas.length);
    expect(itens[0]).toHaveTextContent('Vendas');
  });

  it('o Papo troca de fala quando cutucam ele', async () => {
    renderizarRota('/');
    const fala = screen.getByText(falasDoPapo[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Cutucar o Papo' }));
    expect(fala).toHaveTextContent(falasDoPapo[1]);
  });

  it('sem animação, os números do progresso já aparecem prontos', () => {
    const { container } = renderizarRota('/');
    const numeros = [...container.querySelectorAll('.stat .num')].map((n) => n.textContent);
    expect(numeros).toEqual(['12', '340', '3º']);
  });

  it('no navegador sem IntersectionObserver, nada fica escondido', async () => {
    const { container } = renderizarRota('/');
    await Promise.resolve();
    const escondidos = container.querySelectorAll('.revela:not(.visivel)');
    expect(escondidos).toHaveLength(0);
  });
});
