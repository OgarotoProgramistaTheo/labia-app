import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { api } from '@/services/http/api';
import { JogarLicao } from './JogarLicao';

vi.mock('@/services/http/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const ID = '538faa6e-ea2d-50ca-87d3-34375d6640d5';
const licao = {
  id: ID,
  nome: 'Vender é resolver problemas',
  tipo: 'normal',
  cards: ['Vender é resolver um problema.'],
  unidades: { secoes: { trilhas: { slug: 'vendas' } } },
  exercicios: [
    {
      id: '11111111-1111-4111-8111-111111111111',
      tipo: 'multipla_escolha',
      enunciado: 'Qual é o objetivo de uma boa venda?',
      conteudo: {
        opcoes: [
          { id: 'a', texto: 'Fechar rápido' },
          { id: 'b', texto: 'Resolver uma necessidade' },
        ],
      },
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      tipo: 'ordenar',
      enunciado: 'Organize o início de uma venda.',
      conteudo: {
        itens: [
          { id: 'b', texto: 'Entender o problema' },
          { id: 'a', texto: 'Conhecer o cliente' },
        ],
      },
    },
  ],
};

const resumo = { xp: 40, sequencia: 2, estudou_hoje: false, vidas: 5, vidas_voltam_em: null };

function jogar() {
  render(
    <MemoryRouter>
      <JogarLicao id={ID} />
    </MemoryRouter>,
  );
}

describe('JogarLicao', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockResolvedValue([licao]);
    vi.mocked(api.post).mockReset();
    vi.mocked(api.post).mockResolvedValueOnce(resumo);
  });

  it('corrige no banco, mostra as vidas e conclui a lição contando XP e sequência', async () => {
    const usuario = userEvent.setup();
    vi.mocked(api.post)
      .mockResolvedValueOnce({
        ...resumo,
        acertou: true,
        explicacao: 'Venda resolve.',
        resposta: 'b',
        xp_ganho: 10,
      })
      .mockResolvedValueOnce({
        ...resumo,
        vidas: 4,
        acertou: false,
        explicacao: 'Primeiro conhece.',
        resposta: ['a', 'b'],
        xp_ganho: 0,
      })
      .mockResolvedValueOnce({
        ...resumo,
        sequencia: 3,
        estudou_hoje: true,
        conquistas_novas: [{ id: 'primeira_licao', nome: 'Primeiro passo', moedas: 10 }],
      });
    jogar();

    expect(
      await screen.findByRole('heading', { name: 'Vender é resolver um problema.' }),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }));

    const verificar = screen.getByRole('button', { name: 'Verificar' });
    expect(verificar).toBeDisabled();
    await usuario.click(screen.getByRole('radio', { name: 'Resolver uma necessidade' }));
    await usuario.click(verificar);
    expect(api.post).toHaveBeenCalledWith(
      '/banco/rpc/responder',
      {
        p_exercicio: licao.exercicios[0]?.id,
        p_resposta: 'b',
        p_idempotencia: expect.any(String) as unknown,
      },
      expect.anything(),
    );
    expect(screen.getByRole('status', { name: '5 vidas' })).toBeInTheDocument();
    expect(await screen.findByText('Mandou bem!')).toBeInTheDocument();
    // a certa acende na própria lista; a outra fica neutra
    expect(screen.getByText('Resolver uma necessidade').closest('label')).toHaveClass('certa');
    expect(screen.getByText('Fechar rápido').closest('label')).not.toHaveClass('certa', 'errada');
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }));

    await usuario.click(screen.getByRole('button', { name: 'Entender o problema' }));
    await usuario.click(screen.getByRole('button', { name: 'Conhecer o cliente' }));
    await usuario.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByText('Quase!')).toBeInTheDocument();
    expect(screen.getByText('Ordem certa:')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '4 vidas' })).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('heading', { name: 'Lição concluída!' })).toBeInTheDocument();
    expect(screen.getByText('Você acertou 1 de 2 e ganhou 10 XP.')).toBeInTheDocument();
    expect(await screen.findByText('Sequência: 3 dias de corre')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Conquista nova: Primeiro passo');
    expect(api.post).toHaveBeenLastCalledWith(
      '/banco/rpc/concluir_licao',
      { p_licao: ID },
      expect.anything(),
    );
  });

  it('para a lição quando o servidor diz que acabaram as vidas', async () => {
    const usuario = userEvent.setup();
    vi.mocked(api.post).mockResolvedValueOnce({
      ...resumo,
      vidas: 0,
      vidas_voltam_em: '2026-12-11T14:00:00Z',
      sem_vidas: true,
    });
    jogar();
    await usuario.click(await screen.findByRole('button', { name: 'Continuar' }));
    await usuario.click(screen.getByRole('radio', { name: 'Fechar rápido' }));
    await usuario.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByRole('heading', { name: 'Acabaram suas vidas' })).toBeInTheDocument();
  });

  it('avisa quando a correção falha e deixa tentar de novo', async () => {
    const usuario = userEvent.setup();
    vi.mocked(api.post).mockRejectedValueOnce(new Error('rede'));
    jogar();
    await usuario.click(await screen.findByRole('button', { name: 'Continuar' }));
    await usuario.click(screen.getByRole('radio', { name: 'Fechar rápido' }));
    await usuario.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Deu ruim aqui');
    expect(screen.getByRole('button', { name: 'Verificar' })).toBeEnabled();
  });
});
