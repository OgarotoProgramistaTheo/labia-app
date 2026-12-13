import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { definicaoDasRotas } from '@/routes/router';

/** Renderiza o app de verdade (mesmas rotas e layouts) começando no endereço pedido. */
export function renderizarRota(endereco: string) {
  const roteador = createMemoryRouter(definicaoDasRotas, { initialEntries: [endereco] });
  return { roteador, ...render(<RouterProvider router={roteador} />) };
}
