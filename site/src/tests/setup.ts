import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';

// Páginas carregadas sob demanda (lazy) podem passar de 1s na primeira vez, com a máquina ocupada.
configure({ asyncUtilTimeout: 5000 });

// O jsdom não implementa estes. Sem IntersectionObserver de propósito: assim os testes
// passam pelo caminho de "navegador antigo", em que tudo aparece de uma vez.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList,
});
window.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;

afterEach(() => {
  cleanup();
  document.body.className = '';
});
