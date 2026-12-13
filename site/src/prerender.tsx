import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { definicaoDasRotas } from '@/routes/router';

/**
 * Só no build (config/prerender.ts): gera o HTML das páginas públicas, pra buscador, IA e prévia
 * de link lerem o conteúdo sem rodar JavaScript. No navegador o React desenha tudo de novo por cima.
 */
export async function renderizar(caminho: string): Promise<string> {
  const manipulador = createStaticHandler(definicaoDasRotas);
  const contexto = await manipulador.query(new Request(`https://labia.local${caminho}`));
  if (contexto instanceof Response) throw new Error(`${caminho} redirecionou`);
  const roteador = createStaticRouter(manipulador.dataRoutes, contexto);
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={roteador} context={contexto} hydrate={false} />
    </StrictMode>,
  );
}
