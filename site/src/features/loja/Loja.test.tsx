import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Casca } from '@/layouts/Casca';
import { api } from '@/services/http/api';
import { Loja } from './Loja';

vi.mock('@/services/http/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const progresso = {
  xp: 120,
  sequencia: 3,
  estudou_hoje: true,
  vidas: 5,
  vidas_voltam_em: null,
  moedas: 100,
  protetores: 0,
};
const missao = { id: 'licoes', titulo: 'Termine 2 lições', meta: 2, feito: 2, moedas: 15, resgatada: false };

it('missão completa paga comissão e a loja troca comissão por protetor', async () => {
  vi.mocked(api.get).mockImplementation((caminho) =>
    Promise.resolve(caminho.startsWith('/banco/perfis') ? [{ nome: 'Theo', apelido: null, foto: null }] : []),
  );
  vi.mocked(api.post).mockImplementation((caminho) =>
    Promise.resolve(
      {
        '/banco/rpc/meu_progresso': progresso,
        '/banco/rpc/minhas_missoes': [missao],
        '/banco/rpc/resgatar_missao': {
          progresso: { ...progresso, moedas: 115 },
          missoes: [{ ...missao, resgatada: true }],
        },
        '/banco/rpc/comprar': { ...progresso, moedas: 15, protetores: 1 },
      }[caminho],
    ),
  );
  const rotas = createMemoryRouter(
    [{ element: <Casca />, children: [{ path: '/loja', element: <Loja /> }] }],
    {
      initialEntries: ['/loja'],
    },
  );
  render(<RouterProvider router={rotas} />);

  await userEvent.click(await screen.findByRole('button', { name: 'Pegar 15 de comissão' }));
  expect(await screen.findByText('Comissão recebida')).toBeInTheDocument();
  expect(vi.mocked(api.post)).toHaveBeenCalledWith(
    '/banco/rpc/resgatar_missao',
    { p_missao: 'licoes' },
    expect.anything(),
  );
  expect(screen.getByText(/Você tem 115 de comissão/)).toBeInTheDocument();

  // Vidas cheias: nem deixa comprar.
  expect(screen.getByRole('button', { name: '50 de comissão' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: '100 de comissão' }));
  expect(await screen.findByText('Pronto! Protetor de corre é seu.')).toBeInTheDocument();
  expect(vi.mocked(api.post)).toHaveBeenCalledWith(
    '/banco/rpc/comprar',
    { p_item: 'protetor' },
    expect.anything(),
  );
  expect(screen.getByText('Você tem 1 guardado(s).')).toBeInTheDocument();
});
