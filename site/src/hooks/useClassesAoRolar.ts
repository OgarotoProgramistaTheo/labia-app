import { useEffect, type RefObject } from 'react';
import { observarVisibilidade } from '@/utils/visibilidade';

export interface RegraDeRolagem {
  /** Quais elementos (dentro da raiz) observar. */
  seletor: string;
  /** Classe colocada quando o elemento aparece. */
  classe: string;
  rootMargin?: string;
  /** true: tira a classe quando sai da tela (ex.: pausar animação). false: põe uma vez e esquece. */
  alternar?: boolean;
}

/**
 * Liga as animações de rolagem de forma declarativa: os componentes só escrevem as classes
 * (ex.: `revela`) e este hook põe a classe de estado (ex.: `visivel`) quando cada um aparece.
 * Mexe direto no classList para não re-renderizar a página a cada rolagem.
 */
export function useClassesAoRolar(
  raiz: RefObject<HTMLElement | null>,
  regras: readonly RegraDeRolagem[],
): void {
  useEffect(() => {
    const elementoRaiz = raiz.current;
    if (!elementoRaiz) return;
    const paradas: (() => void)[] = [];
    for (const { seletor, classe, rootMargin = '0px', alternar = false } of regras) {
      elementoRaiz.querySelectorAll(seletor).forEach((elemento) => {
        const parar = observarVisibilidade(
          elemento,
          (visivel) => {
            if (alternar) {
              elemento.classList.toggle(classe, visivel);
            } else if (visivel) {
              elemento.classList.add(classe);
              parar();
            }
          },
          rootMargin,
        );
        paradas.push(parar);
      });
    }
    return () => {
      paradas.forEach((parar) => {
        parar();
      });
    };
  }, [raiz, regras]);
}
