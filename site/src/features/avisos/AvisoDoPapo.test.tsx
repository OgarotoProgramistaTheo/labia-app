import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { qualAparelho } from './aparelho';
import { AvisoDoPapo } from './AvisoDoPapo';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile Safari/604.1';

it('reconhece o aparelho', () => {
  expect(qualAparelho(IPHONE, 5)).toBe('iphone');
  expect(qualAparelho('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', 5)).toBe('iphone');
  expect(qualAparelho('Mozilla/5.0 (Linux; Android 14; SM-A546E) Chrome/131 Mobile', 5)).toBe('android');
  expect(qualAparelho('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131', 0)).toBe('computador');
});

it('no iPhone sem o app, chama pra tela de início e mostra o passo a passo do Safari', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
  sessionStorage.clear();
  render(<AvisoDoPapo />);

  expect(screen.getByRole('dialog', { name: 'O Papo quer te avisar' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Adicionar à tela de início' }));
  expect(screen.getByText('Adicionar à Tela de Início')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  // Fechou: nesta visita não volta mais.
  render(<AvisoDoPapo />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  vi.restoreAllMocks();
});
