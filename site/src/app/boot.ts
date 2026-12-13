import { prefereMenosMovimento } from '@/utils/motion';

/** Garantia: mesmo se algo travar, a abertura nunca fica escondida. */
const GARANTIA_ABERTURA_MS = 4500;

/**
 * Roda antes do primeiro render do React.
 *  - `js`: tem JavaScript (algumas animações só escondem coisas quando ele existe)
 *  - `mov`: pode animar (quem pediu menos movimento no sistema vê tudo parado e completo)
 */
export function prepararDocumento(): void {
  const { classList } = document.body;
  classList.add('js');
  if (!prefereMenosMovimento()) classList.add('mov');
  window.setTimeout(() => {
    classList.add('pronto');
  }, GARANTIA_ABERTURA_MS);
}
