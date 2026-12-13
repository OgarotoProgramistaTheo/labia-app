import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { api } from '@/services/http/api';
import { MapaDeTrilha } from './Trilhas';

vi.mock('@/services/http/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const licao = (n: number, tipo: string) => ({
  id: `00000000-0000-4000-8000-00000000000${String(n)}`,
  nome: `Lição ${String(n)}`,
  tipo,
  minutos: 4,
});

describe('MapaDeTrilha', () => {
  it('mostra seções e unidades, marca a feita e cada lição leva pra tela dela', async () => {
    vi.mocked(api.post).mockResolvedValue([]);
    vi.mocked(api.get).mockImplementation((caminho) =>
      Promise.resolve(
        caminho.startsWith('/banco/licoes_concluidas') ? [{ licao_id: licao(1, 'normal').id }] : mapa,
      ),
    );
    render(
      <MemoryRouter>
        <MapaDeTrilha slug="vendas" />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Vendas' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Fundamentos' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lição 1, 4 minutos, feita' })).toHaveAttribute(
      'href',
      '/licao/00000000-0000-4000-8000-000000000001',
    );
    expect(screen.getByRole('link', { name: 'Treino com IA. Lição 2, 4 minutos' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Desafio da unidade. Lição 3, 4 minutos, próxima' }),
    ).toBeInTheDocument();
  });

  it('lição trancada não vira link e a próxima é a primeira aberta', async () => {
    vi.mocked(api.get).mockImplementation((caminho) =>
      Promise.resolve(caminho.startsWith('/banco/licoes_concluidas') ? [] : mapa),
    );
    vi.mocked(api.post).mockResolvedValue([licao(3, 'chefao').id]);
    render(
      <MemoryRouter>
        <MapaDeTrilha slug="vendas" />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('link', { name: 'Lição 1, 4 minutos, próxima' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Lição 3/ })).not.toBeInTheDocument();
    expect(screen.getByText(/trancada/)).toBeInTheDocument();
    expect(vi.mocked(api.post)).toHaveBeenCalledWith(
      '/banco/rpc/licoes_trancadas',
      { p_trilha: mapa[0]?.id },
      expect.anything(),
      expect.anything(),
    );
  });

  it('avisa quando a trilha não existe', async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    render(
      <MemoryRouter>
        <MapaDeTrilha slug="nao-existe" />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Essa trilha não existe');
  });

  it('guarda a trilha aberta pra próxima vez cair direto nela', async () => {
    localStorage.clear();
    vi.mocked(api.post).mockResolvedValue([]);
    vi.mocked(api.get).mockImplementation((caminho) =>
      Promise.resolve(caminho.startsWith('/banco/licoes_concluidas') ? [] : mapa),
    );
    render(
      <MemoryRouter>
        <MapaDeTrilha slug="vendas" />
      </MemoryRouter>,
    );
    expect(await screen.findByLabelText('Trilha atual: Vendas. Trocar de trilha')).toBeInTheDocument();
    expect(localStorage.getItem('labia_trilha')).toBe('vendas');
  });
});

const mapa = [
  {
    id: '10000000-0000-4000-8000-000000000000',
    slug: 'vendas',
    nome: 'Vendas',
    resumo: 'Do primeiro papo até o sim.',
    categoria: 'vender',
    secoes: [
      {
        id: '20000000-0000-4000-8000-000000000000',
        nome: 'Fundamentos',
        unidades: [
          {
            id: '30000000-0000-4000-8000-000000000000',
            nome: 'O que é vender',
            licoes: [licao(1, 'normal'), licao(2, 'treino_ia'), licao(3, 'chefao')],
          },
        ],
      },
    ],
  },
];
