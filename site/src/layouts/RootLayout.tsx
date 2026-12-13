import { Outlet, ScrollRestoration } from 'react-router';
import { PapoSprite } from '@/components/brand/PapoSprite';

/** Raiz de todas as rotas: desenhos compartilhados e rolagem restaurada ao navegar. */
export function RootLayout() {
  return (
    <>
      <PapoSprite />
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
