/** O usuário pediu "menos movimento" no sistema (acessibilidade)? */
export function prefereMenosMovimento(): boolean {
  return (
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Pode animar? Decidido uma vez no boot (classe `mov` no <body>, ver src/app/boot.ts).
 * Todo estado inicial escondido no CSS depende de `.mov`, então quem pede menos movimento vê tudo pronto.
 */
export function podeAnimar(): boolean {
  return document.body.classList.contains('mov');
}

/** Ponteiro preciso com hover (mouse). No celular, efeitos de "seguir o mouse" ficam desligados. */
export function temMouse(): boolean {
  return (
    typeof window.matchMedia === 'function' && window.matchMedia('(hover:hover) and (pointer:fine)').matches
  );
}
