import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { api } from '@/services/http/api';
import { Planos } from './Planos';

vi.mock('@/services/http/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const gratis = { plano: 'gratis', periodo: null, status: 'ativa', renova_em: null };

describe('Planos', () => {
  it('assina o plano no período escolhido e vai pro pagamento do Stripe', async () => {
    const usuario = userEvent.setup();
    const ir = vi.fn();
    vi.stubGlobal('location', { assign: ir });
    vi.mocked(api.get).mockResolvedValue([gratis]);
    vi.mocked(api.post).mockResolvedValue({ url: 'https://checkout.stripe.com/c/x' });
    render(
      <MemoryRouter>
        <Planos />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Seu plano')).toBeInTheDocument();
    await usuario.click(screen.getByRole('radio', { name: 'Anual' }));
    expect(screen.getByText('R$ 149,90')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Assinar Lábia' }));
    expect(api.post).toHaveBeenCalledWith('/assinatura', { acao: 'aquecer' }, expect.anything());
    expect(api.post).toHaveBeenCalledWith(
      '/assinatura',
      { acao: 'checkout', plano: 'labia', periodo: 'anual' },
      expect.anything(),
    );
    expect(ir).toHaveBeenCalledWith('https://checkout.stripe.com/c/x');
    vi.unstubAllGlobals();
  });

  it('quem já assina vê o botão do portal em vez de assinar de novo', async () => {
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    vi.mocked(api.get).mockResolvedValue([
      { plano: 'corre', periodo: 'mensal', status: 'ativa', renova_em: '2027-01-10T12:00:00Z' },
    ]);
    render(
      <MemoryRouter>
        <Planos />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('button', { name: 'Gerenciar assinatura' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Assinar/ })).not.toBeInTheDocument();
  });
});
