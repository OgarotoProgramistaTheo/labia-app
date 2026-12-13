import type { Plugin } from 'vite';

/**
 * Content Security Policy aplicada só no build de produção.
 *
 * Em desenvolvimento o Vite injeta scripts inline (hot reload), por isso a política
 * não entra no `vite dev`. Em produção tudo é servido do próprio domínio: sem script
 * inline, sem fonte externa, sem eval.
 *
 * Quando houver backend/API, acrescente a origem dela em `connect-src`.
 * `frame-ancestors` não funciona em <meta>: configure como cabeçalho HTTP na hospedagem
 * (ver ARCHITECTURE.md, seção Segurança).
 */
export const politicaDeSeguranca = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export function cspPlugin(): Plugin {
  return {
    name: 'labia-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${politicaDeSeguranca}" />`,
        );
      },
    },
  };
}
