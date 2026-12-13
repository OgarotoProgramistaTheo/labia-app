import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Perfil } from '@/features/perfil/Perfil';
import { api } from '@/services/http/api';
import { Casca } from './Casca';

vi.mock('@/services/http/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const progresso = { xp: 120, sequencia: 3, estudou_hoje: true, vidas: 4, vidas_voltam_em: null };
const missoes = [{ id: 'xp', titulo: 'Ganhe 30 XP', meta: 30, feito: 20 }];

it('menu leva pras telas do app, mostra as missões e o perfil salvo já aparece no menu', async () => {
  vi.mocked(api.get).mockImplementation((caminho) =>
    Promise.resolve(
      caminho.startsWith('/banco/perfis')
        ? [{ nome: 'Theo', apelido: null, foto: null }]
        : [{ plano: 'gratis' }],
    ),
  );
  vi.mocked(api.post).mockImplementation((caminho) =>
    Promise.resolve(
      caminho === '/banco/rpc/meu_progresso'
        ? progresso
        : caminho === '/banco/rpc/minhas_missoes'
          ? missoes
          : caminho === '/banco/rpc/minhas_conquistas'
            ? [
                {
                  id: 'primeira_licao',
                  nome: 'Primeiro passo',
                  descricao: 'Termine sua primeira lição.',
                  meta: 1,
                  feito: 1,
                  moedas: 10,
                  ganha_em: '2026-12-10T12:00:00Z',
                },
              ]
            : { nome: 'Felipe', apelido: 'felipevende', foto: null },
    ),
  );
  const rotas = createMemoryRouter(
    [{ element: <Casca />, children: [{ path: '/perfil', element: <Perfil /> }] }],
    {
      initialEntries: ['/perfil'],
    },
  );
  render(<RouterProvider router={rotas} />);

  const menu = screen.getByRole('navigation', { name: 'Menu do app' });
  expect(screen.getByRole('link', { name: 'Trilhas' })).toHaveAttribute('href', '/trilhas');
  expect(screen.getByRole('link', { name: 'Praticar' })).toHaveAttribute('href', '/praticar');
  expect(screen.getByRole('link', { name: 'Ranking' })).toHaveAttribute('href', '/ranking');
  expect(screen.getByRole('link', { name: 'Planos' })).toHaveAttribute('href', '/planos');
  expect(screen.getByRole('link', { name: /Perfil/ })).toHaveAttribute('aria-current', 'page');
  expect(await screen.findByRole('progressbar', { name: 'Ganhe 30 XP' })).toHaveValue(20);

  const nome = await screen.findByRole('textbox', { name: 'Seu nome' });
  expect(nome).toHaveValue('Theo');
  await userEvent.clear(nome);
  await userEvent.type(nome, 'Felipe');
  // O campo já tira o que o banco não aceita (maiúscula, espaço, acento).
  await userEvent.type(screen.getByRole('textbox', { name: /Apelido no ranking/ }), 'Felipe Vende!');
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(await screen.findByText('Pronto, perfil salvo!')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Conquistas 1 de 1/ })).toBeInTheDocument();
  expect(vi.mocked(api.post)).toHaveBeenCalledWith(
    '/banco/rpc/salvar_perfil',
    { p_nome: 'Felipe', p_foto: null, p_apelido: 'felipevende' },
    expect.anything(),
  );
  expect(menu).toHaveTextContent('F');
});
