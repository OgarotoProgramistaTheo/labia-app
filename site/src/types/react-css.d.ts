import 'react';

declare module 'react' {
  /** Permite variáveis CSS no `style` (ex.: style={{ '--i': 2 }}), usadas nas animações escalonadas. */
  // eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style -- aumento de interface precisa ser interface
  interface CSSProperties {
    [variavel: `--${string}`]: string | number | undefined;
  }
}
