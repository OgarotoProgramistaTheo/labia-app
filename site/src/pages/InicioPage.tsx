import { Landing } from '@/features/landing/Landing';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';

export function InicioPage() {
  useTituloDaPagina();
  return <Landing />;
}
