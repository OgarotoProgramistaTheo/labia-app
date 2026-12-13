import { podeAnimar } from '@/utils/motion';

/** Tempo para o Papo dar a piscadinha da tela de carregamento. */
const TEMPO_MINIMO_MS = 1600;
const TEMPO_MINIMO_SEM_ANIMACAO_MS = 300;
/** Se a página demorar para dizer que carregou, sai assim mesmo. */
const GARANTIA_MS = 4000;
const DURACAO_SAIDA_MS = 450;

let resolverPronto: () => void = () => undefined;

/** Resolve quando a tela de carregamento sai e a abertura começa (o Papo usa isso para entrar em cena). */
export const appPronto = new Promise<void>((resolver) => {
  resolverPronto = resolver;
});

let fechou = false;

function fechar(): void {
  if (fechou) return;
  fechou = true;
  const minimo = podeAnimar() ? TEMPO_MINIMO_MS : TEMPO_MINIMO_SEM_ANIMACAO_MS;
  const espera = Math.max(0, minimo - performance.now());
  window.setTimeout(() => {
    document.body.classList.add('pronto');
    const splash = document.getElementById('splash');
    if (splash) {
      splash.classList.add('sai');
      window.setTimeout(() => {
        splash.remove();
      }, DURACAO_SAIDA_MS);
    }
    resolverPronto();
  }, espera);
}

/** A tela de carregamento está no index.html. Ela sai quando a página termina de carregar. */
export function iniciarSplash(): void {
  if (document.readyState === 'complete') fechar();
  else window.addEventListener('load', fechar, { once: true });
  window.setTimeout(fechar, GARANTIA_MS);
}
