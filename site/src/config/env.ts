import { z } from 'zod';

/**
 * Variáveis de ambiente validadas na inicialização. Se faltar ou vier errado, o app falha cedo e com
 * mensagem clara, em vez de quebrar lá na frente.
 *
 * LEMBRETE DE SEGURANÇA: tudo com prefixo VITE_ é embutido no JavaScript público.
 * Segredo (chave de IA, de pagamento, senha de banco) nunca entra aqui. Ver ARCHITECTURE.md.
 */
export const esquemaEnv = z.object({
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  /** API da Lábia. Vazio = /api do próprio site. */
  VITE_API_URL: z
    .union([z.literal(''), z.url({ protocol: /^https?$/ })])
    .optional()
    .transform((valor) => (valor ? valor.replace(/\/+$/, '') : undefined)),
});

export type Env = z.infer<typeof esquemaEnv>;

export function lerEnv(fonte: Record<string, unknown>): Env {
  const resultado = esquemaEnv.safeParse(fonte);
  if (!resultado.success) {
    const problemas = resultado.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Variáveis de ambiente inválidas: ${problemas}`);
  }
  return resultado.data;
}

export const env: Env = lerEnv(import.meta.env);
