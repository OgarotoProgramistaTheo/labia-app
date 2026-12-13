import { useEffect, useRef, type RefObject } from 'react';
import { observarVisibilidade } from '@/utils/visibilidade';

interface Opcoes {
  rootMargin?: string;
  /** Para de observar na primeira vez que aparece (padrão). */
  umaVez?: boolean;
}

/** Chama `aoMudar(visivel)` quando o elemento entra/sai da tela. Não causa render por si só. */
export function useAoAparecer<T extends Element>(
  ref: RefObject<T | null>,
  aoMudar: (visivel: boolean) => void,
  { rootMargin = '0px', umaVez = true }: Opcoes = {},
): void {
  const callback = useRef(aoMudar);
  useEffect(() => {
    callback.current = aoMudar;
  });

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const parar = observarVisibilidade(
      elemento,
      (visivel) => {
        callback.current(visivel);
        if (visivel && umaVez) parar();
      },
      rootMargin,
    );
    return parar;
  }, [ref, rootMargin, umaVez]);
}
