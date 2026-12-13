import { z } from 'zod';
import { ApiError, criarClienteApi } from './apiClient';

const esquema = z.object({ ok: z.boolean() });

function respostaJson(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });
}

function montar(fetchFalso: typeof fetch, cookies = '') {
  return criarClienteApi({
    baseUrl: 'https://api.exemplo.test',
    fetch: fetchFalso,
    lerCookies: () => cookies,
  });
}

describe('criarClienteApi', () => {
  it('sem backend configurado, falha com sem-api e não chama a rede', async () => {
    const fetchFalso = vi.fn<typeof fetch>();
    const api = criarClienteApi({ baseUrl: undefined, fetch: fetchFalso });
    await expect(api.get('/x', esquema)).rejects.toMatchObject({ codigo: 'sem-api' });
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('recusa caminho absoluto ou de outro site', async () => {
    const fetchFalso = vi.fn<typeof fetch>();
    const api = montar(fetchFalso);
    await expect(api.get('https://malicioso.test/x', esquema)).rejects.toMatchObject({
      codigo: 'caminho-invalido',
    });
    await expect(api.get('//malicioso.test/x', esquema)).rejects.toMatchObject({
      codigo: 'caminho-invalido',
    });
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('manda cookie de sessão e devolve o dado validado', async () => {
    const fetchFalso = vi.fn<typeof fetch>().mockResolvedValue(respostaJson({ ok: true }));
    const api = montar(fetchFalso);
    await expect(api.get('/status', esquema)).resolves.toEqual({ ok: true });
    const [url, init] = fetchFalso.mock.calls[0] ?? [];
    expect(url).toBe('https://api.exemplo.test/status');
    expect(init?.credentials).toBe('include');
  });

  it('resposta fora do formato vira erro, não dado', async () => {
    const api = montar(vi.fn<typeof fetch>().mockResolvedValue(respostaJson({ ok: 'sim' })));
    await expect(api.get('/status', esquema)).rejects.toMatchObject({ codigo: 'resposta-invalida' });
  });

  it('envia o token anti-CSRF só em pedidos que mudam dados', async () => {
    const fetchFalso = vi
      .fn<typeof fetch>()
      .mockImplementation(() => Promise.resolve(respostaJson({ ok: true })));
    const api = montar(fetchFalso, 'outro=1; labia_csrf=abc123');
    await api.post('/compra', { itemId: '1' }, esquema);
    await api.get('/status', esquema);
    const cabecalhoPost = new Headers(fetchFalso.mock.calls[0]?.[1]?.headers);
    const cabecalhoGet = new Headers(fetchFalso.mock.calls[1]?.[1]?.headers);
    expect(cabecalhoPost.get('X-CSRF-Token')).toBe('abc123');
    expect(cabecalhoGet.get('X-CSRF-Token')).toBeNull();
  });

  it('usa o erro padronizado da API quando vem', async () => {
    const api = montar(
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(respostaJson({ codigo: 'saldo-insuficiente', mensagem: 'Falta comissão' }, 422)),
    );
    const erro = await api.post('/compra', {}, esquema).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro).toMatchObject({ codigo: 'saldo-insuficiente', message: 'Falta comissão', status: 422 });
  });

  it('traduz status conhecidos e erro de rede em mensagem amigável', async () => {
    const api401 = montar(vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 401 })));
    await expect(api401.get('/eu', esquema)).rejects.toMatchObject({ codigo: 'nao-autenticado' });

    const apiOffline = montar(vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(apiOffline.get('/eu', esquema)).rejects.toMatchObject({
      codigo: 'rede',
      message: 'Sem conexão. Confere a internet e tenta de novo.',
    });
  });

  it('desiste depois do tempo limite', async () => {
    const fetchQueTrava = vi.fn<typeof fetch>().mockImplementation(
      (_url, init) =>
        new Promise((_ok, falha) => {
          init?.signal?.addEventListener('abort', () => {
            falha(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );
    const api = criarClienteApi({
      baseUrl: 'https://api.exemplo.test',
      fetch: fetchQueTrava,
      tempoLimiteMs: 10,
    });
    await expect(api.get('/lento', esquema)).rejects.toMatchObject({ codigo: 'tempo-esgotado' });
  });
});
