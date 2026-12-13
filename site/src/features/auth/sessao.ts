import { z } from 'zod';
import { api } from '@/services/http/api';

/** Sessão: o token fica em cookie httpOnly no servidor (src/servidor/worker.ts). Aqui só chega o e-mail. */
export const sessao = z.object({ email: z.string() });

export const buscarSessao = (signal: AbortSignal) => api.get('/sessao', sessao, { signal });
export const pedirCodigo = (email: string, criarConta = false) =>
  api.post('/sessao/link', criarConta ? { email, criar: true } : { email }, z.undefined());
/** Código do e-mail (login normal) ou token no "#" (convite do painel). Os dois viram cookie httpOnly no servidor. */
export const entrar = (dados: { email: string; codigo: string } | { refresh_token: string }) =>
  api.post('/sessao', dados, sessao);
export const sair = () => api.delete('/sessao', z.undefined());

/** Pra onde voltar depois de entrar. Só caminho do próprio site ("//outro.site" não passa). */
export function destinoSeguro(volta: string | null, padrao: string): string {
  return volta?.startsWith('/') && !volta.startsWith('//') && !volta.startsWith('/\\') ? volta : padrao;
}
