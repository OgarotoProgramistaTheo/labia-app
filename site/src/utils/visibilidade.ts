type AoMudar = (visivel: boolean) => void;

interface Grupo {
  observador: IntersectionObserver;
  /** Um elemento pode ter vários interessados (ex.: animação de entrada e contador no mesmo bloco). */
  ouvintes: Map<Element, Set<AoMudar>>;
}

/** Um IntersectionObserver por rootMargin, compartilhado por todos os elementos (mais leve que um por elemento). */
const grupos = new Map<string, Grupo>();

export const temIntersectionObserver = (): boolean => 'IntersectionObserver' in window;

/**
 * Avisa quando `elemento` entra ou sai da tela. Devolve a função que para de observar.
 * Sem suporte a IntersectionObserver, considera visível na hora (nada fica escondido).
 */
export function observarVisibilidade(elemento: Element, aoMudar: AoMudar, rootMargin = '0px'): () => void {
  if (!temIntersectionObserver()) {
    // Assíncrono de propósito: quem chamou já recebeu a função de parar quando o aviso chega.
    queueMicrotask(() => {
      aoMudar(true);
    });
    return () => undefined;
  }
  let grupo = grupos.get(rootMargin);
  if (!grupo) {
    const ouvintes = new Map<Element, Set<AoMudar>>();
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          // Cópia: um ouvinte pode parar de observar no meio do aviso.
          for (const ouvinte of [...(ouvintes.get(entrada.target) ?? [])]) ouvinte(entrada.isIntersecting);
        }
      },
      { rootMargin },
    );
    grupo = { observador, ouvintes };
    grupos.set(rootMargin, grupo);
  }
  const atual = grupo;
  // Cada chamada ganha sua própria função (mesmo se o callback for o mesmo), para parar só ela.
  const ouvinte: AoMudar = (visivel) => {
    aoMudar(visivel);
  };
  let doElemento = atual.ouvintes.get(elemento);
  if (!doElemento) {
    doElemento = new Set();
    atual.ouvintes.set(elemento, doElemento);
    atual.observador.observe(elemento);
  } else {
    // Já observado: o IntersectionObserver não avisa de novo, então pergunta o estado atual.
    atual.observador.unobserve(elemento);
    atual.observador.observe(elemento);
  }
  doElemento.add(ouvinte);
  const conjunto = doElemento;
  return () => {
    if (!conjunto.delete(ouvinte)) return;
    if (conjunto.size === 0) {
      atual.ouvintes.delete(elemento);
      atual.observador.unobserve(elemento);
    }
  };
}
