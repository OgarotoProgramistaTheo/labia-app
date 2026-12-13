import type { z } from 'zod';
import { erroDaApi } from '@/schemas/comum';

/**
 * Cliente da API da Lábia (o Worker em src/servidor/worker.ts). Regras de segurança:
 *
 *  - Sessão em cookie httpOnly (`credentials: 'include'`). Token nunca vai para localStorage,
 *    onde qualquer script injetado conseguiria ler.
 *  - Pedidos que mudam dados mandam o token anti-CSRF (cookie legível + cabeçalho, "double submit").
 *    O servidor também precisa de cookie SameSite e conferir a origem.
 *  - Só aceita caminhos relativos ("/progresso"): impede mandar o cookie para outro site por engano.
 *  - Toda resposta passa por um schema zod. Dado fora do formato vira erro, não vira tela quebrada.
 *  - Tempo limite em toda chamada.
 *  - Erro mostra mensagem amigável; detalhe técnico não vai para a tela nem para o console com dados.
 */

export type CodigoDeErro =
  | 'sem-api'
  | 'caminho-invalido'
  | 'rede'
  | 'tempo-esgotado'
  | 'nao-autenticado'
  | 'sem-permissao'
  | 'nao-encontrado'
  | 'conflito'
  | 'muitas-requisicoes'
  | 'servidor'
  | 'resposta-invalida'
  | (string & {});

const mensagemPadrao: Record<string, string> = {
  'sem-api': 'Essa parte ainda não tá no ar.',
  rede: 'Sem conexão. Confere a internet e tenta de novo.',
  'tempo-esgotado': 'Demorou demais pra responder. Tenta de novo.',
  'nao-autenticado': 'Sua sessão acabou. Entra de novo.',
  'sem-permissao': 'Você não tem acesso a isso.',
  'muitas-requisicoes': 'Calma, muita coisa ao mesmo tempo. Espera um pouquinho.',
};
const MENSAGEM_GENERICA = 'Deu ruim aqui. Tenta de novo daqui a pouco.';

export class ApiError extends Error {
  readonly codigo: CodigoDeErro;
  readonly status: number | undefined;

  constructor(codigo: CodigoDeErro, mensagem?: string, status?: number) {
    super(mensagem ?? mensagemPadrao[codigo] ?? MENSAGEM_GENERICA);
    this.name = 'ApiError';
    this.codigo = codigo;
    this.status = status;
  }
}

const codigoPorStatus: Record<number, CodigoDeErro> = {
  401: 'nao-autenticado',
  403: 'sem-permissao',
  404: 'nao-encontrado',
  409: 'conflito',
  429: 'muitas-requisicoes',
};

const NOME_DO_COOKIE_CSRF = 'labia_csrf';
const CABECALHO_CSRF = 'X-CSRF-Token';
const TEMPO_LIMITE_PADRAO_MS = 15_000;

export interface OpcoesDoCliente {
  /** Endereço da API (env.VITE_API_URL). Sem ele, toda chamada falha com `sem-api`. */
  baseUrl: string | undefined;
  fetch?: typeof fetch;
  tempoLimiteMs?: number;
  /** Lê os cookies do documento (trocável nos testes). */
  lerCookies?: () => string;
}

interface OpcoesDoPedido {
  signal?: AbortSignal;
}

function lerCookie(cookies: string, nome: string): string | undefined {
  for (const parte of cookies.split(';')) {
    const [chave, ...valor] = parte.trim().split('=');
    if (chave === nome) return decodeURIComponent(valor.join('='));
  }
  return undefined;
}

export function criarClienteApi({
  baseUrl,
  fetch: fazerFetch = (...args) => globalThis.fetch(...args),
  tempoLimiteMs = TEMPO_LIMITE_PADRAO_MS,
  lerCookies = () => document.cookie,
}: OpcoesDoCliente) {
  async function pedir<T extends z.ZodType>(
    metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    caminho: string,
    schema: T,
    corpo: unknown,
    { signal }: OpcoesDoPedido = {},
  ): Promise<z.infer<T>> {
    if (!baseUrl) throw new ApiError('sem-api');
    // Só caminho relativo da própria API. "//outro.site" e "https://..." ficam de fora.
    if (!caminho.startsWith('/') || caminho.startsWith('//')) throw new ApiError('caminho-invalido');

    const cabecalhos = new Headers({ Accept: 'application/json' });
    if (corpo !== undefined) cabecalhos.set('Content-Type', 'application/json');
    if (metodo !== 'GET') {
      const token = lerCookie(lerCookies(), NOME_DO_COOKIE_CSRF);
      if (token) cabecalhos.set(CABECALHO_CSRF, token);
    }

    const controle = new AbortController();
    // Objeto (e não `let`) para o TypeScript entender que o timer pode mudar o valor.
    const estado = { estourouTempo: false };
    const timer = setTimeout(() => {
      estado.estourouTempo = true;
      controle.abort();
    }, tempoLimiteMs);
    const repassarCancelamento = () => {
      controle.abort();
    };
    signal?.addEventListener('abort', repassarCancelamento, { once: true });

    let resposta: Response;
    try {
      resposta = await fazerFetch(`${baseUrl}${caminho}`, {
        method: metodo,
        headers: cabecalhos,
        body: corpo === undefined ? null : JSON.stringify(corpo),
        credentials: 'include',
        signal: controle.signal,
      });
    } catch (erro) {
      if (estado.estourouTempo) throw new ApiError('tempo-esgotado');
      if (signal?.aborted) throw erro; // cancelado por quem chamou: deixa passar como AbortError
      throw new ApiError('rede');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', repassarCancelamento);
    }

    const dados: unknown = resposta.status === 204 ? undefined : await resposta.json().catch(() => undefined);

    if (!resposta.ok) {
      const erro = erroDaApi.safeParse(dados);
      const codigo = erro.success
        ? erro.data.codigo
        : (codigoPorStatus[resposta.status] ?? (resposta.status >= 500 ? 'servidor' : 'resposta-invalida'));
      throw new ApiError(codigo, erro.success ? erro.data.mensagem : undefined, resposta.status);
    }

    const validado = schema.safeParse(dados);
    if (!validado.success) throw new ApiError('resposta-invalida', undefined, resposta.status);
    return validado.data;
  }

  return {
    get: <T extends z.ZodType>(caminho: string, schema: T, opcoes?: OpcoesDoPedido) =>
      pedir('GET', caminho, schema, undefined, opcoes),
    post: <T extends z.ZodType>(caminho: string, corpo: unknown, schema: T, opcoes?: OpcoesDoPedido) =>
      pedir('POST', caminho, schema, corpo, opcoes),
    put: <T extends z.ZodType>(caminho: string, corpo: unknown, schema: T, opcoes?: OpcoesDoPedido) =>
      pedir('PUT', caminho, schema, corpo, opcoes),
    patch: <T extends z.ZodType>(caminho: string, corpo: unknown, schema: T, opcoes?: OpcoesDoPedido) =>
      pedir('PATCH', caminho, schema, corpo, opcoes),
    delete: <T extends z.ZodType>(caminho: string, schema: T, opcoes?: OpcoesDoPedido) =>
      pedir('DELETE', caminho, schema, undefined, opcoes),
  };
}

export type ClienteApi = ReturnType<typeof criarClienteApi>;
