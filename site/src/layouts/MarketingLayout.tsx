import { Outlet } from 'react-router';
import { AvisoCookies } from '@/features/legal/AvisoCookies';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Páginas públicas (início, em breve, 404): cabeçalho + conteúdo + rodapé. */
export function MarketingLayout() {
  return (
    <>
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
      <AvisoCookies />
    </>
  );
}
