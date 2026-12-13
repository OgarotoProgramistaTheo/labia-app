import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { api } from '@/services/http/api';
import { ApiError } from '@/services/http/apiClient';
import { Treino } from './Treino';

vi.mock('@/services/http/api', () => ({ api: { post: vi.fn() } }));

const TREINO = '33333333-3333-4333-8333-333333333333';
const exercicio = {
  id: '44444444-4444-4444-8444-444444444444',
  tipo: 'conversa_ia' as const,
  enunciado: 'Converse com o dono de uma barbearia.',
  conteudo: { abertura: 'Não sei se preciso de site agora.', objetivo: 'Descobrir o problema do cliente.' },
};

function treinar() {
  render(
    <MemoryRouter>
      <Treino nome="Treino: decisão do cliente" exercicio={exercicio} voltar="/trilha/vendas" />
    </MemoryRouter>,
  );
}

describe('Treino', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
  });

  it('conversa com o cliente pelo servidor e mostra a nota no fim', async () => {
    const usuario = userEvent.setup();
    const abertura = { de: 'cliente', texto: exercicio.conteudo.abertura };
    vi.mocked(api.post)
      .mockResolvedValueOnce({ treino_id: TREINO, mensagens: [abertura], restam: 6 })
      .mockResolvedValueOnce({
        mensagens: [
          abertura,
          { de: 'aluno', texto: 'Como você marca horário hoje?' },
          { de: 'cliente', texto: 'Pelo WhatsApp.' },
        ],
        restam: 5,
      })
      .mockResolvedValueOnce({
        xp: 20,
        sequencia: 1,
        estudou_hoje: true,
        vidas: 5,
        vidas_voltam_em: null,
        nota: 8,
        acertos: ['Fez pergunta aberta'],
        melhorar: ['Descobrir o orçamento'],
        aprovado: true,
        xp_ganho: 20,
      });
    treinar();

    expect(screen.getByText('Descobrir o problema do cliente.')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Começar treino' }));
    expect(await screen.findByText('Não sei se preciso de site agora.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Encerrar e ver nota' })).toBeDisabled();

    await usuario.type(
      screen.getByLabelText('Sua mensagem pro cliente'),
      'Como você marca horário hoje?{Enter}',
    );
    expect(await screen.findByText('Pelo WhatsApp.')).toBeInTheDocument();
    expect(screen.getByText('Restam 5 falas')).toBeInTheDocument();
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      '/treino',
      { acao: 'falar', treino_id: TREINO, texto: 'Como você marca horário hoje?' },
      expect.anything(),
    );

    await usuario.click(screen.getByRole('button', { name: 'Encerrar e ver nota' }));
    expect(await screen.findByRole('heading', { name: 'Nota 8,0' })).toBeInTheDocument();
    expect(screen.getByText('Passou no treino e ganhou 20 XP.')).toBeInTheDocument();
    expect(screen.getByText('Descobrir o orçamento')).toBeInTheDocument();
  });

  it('avisa quando os treinos do dia acabaram', async () => {
    const usuario = userEvent.setup();
    vi.mocked(api.post).mockRejectedValueOnce(
      new ApiError('limite-de-treinos', 'Você já fez os treinos de hoje. Amanhã tem mais.', 429),
    );
    treinar();
    await usuario.click(screen.getByRole('button', { name: 'Começar treino' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Você já fez os treinos de hoje');
  });
});
