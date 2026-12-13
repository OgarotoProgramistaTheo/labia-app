import { atender, type Env } from './worker';

const env: Env = {
  SUPABASE_URL: 'https://banco.test',
  SUPABASE_PUBLISHABLE_KEY: 'chave-publica',
  ORIGENS: 'https://labia.test',
};
const ORIGEM = { Origin: 'https://labia.test' };

function pedido(caminho: string, init: RequestInit = {}) {
  return new Request(`https://labia.test${caminho}`, init);
}
const cookies = (r: Response) => r.headers.getSetCookie().join('\n');

describe('worker', () => {
  const supabase = vi.fn<typeof fetch>();
  beforeEach(() => {
    vi.stubGlobal('fetch', supabase);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    supabase.mockReset();
  });

  it('pedir código não diz se o e-mail tem conta e não cria conta', async () => {
    supabase.mockResolvedValue(new Response('{"msg":"Signups not allowed"}', { status: 422 }));
    const r = await atender(
      pedido('/api/sessao/link', { method: 'POST', headers: ORIGEM, body: '{"email":"Alguem@Teste.com"}' }),
      env,
    );
    expect(r.status).toBe(204);
    const [url, init] = supabase.mock.calls[0] ?? [];
    expect(url).toBe('https://banco.test/auth/v1/otp');
    expect(JSON.parse(init?.body as string)).toEqual({ email: 'alguem@teste.com', create_user: false });
  });

  it('só a tela de cadastro pede pra criar conta', async () => {
    supabase.mockResolvedValue(new Response('{}'));
    await atender(
      pedido('/api/sessao/link', {
        method: 'POST',
        headers: ORIGEM,
        body: '{"email":"nova@teste.com","criar":true}',
      }),
      env,
    );
    const [, init] = supabase.mock.calls[0] ?? [];
    expect(JSON.parse(init?.body as string)).toEqual({ email: 'nova@teste.com', create_user: true });
  });

  it('e-mail pedido de novo cedo demais diz quanto esperar', async () => {
    supabase.mockResolvedValue(
      Response.json(
        { msg: 'For security purposes, you can only request this after 42 seconds.' },
        { status: 429 },
      ),
    );
    const r = await atender(
      pedido('/api/sessao/link', { method: 'POST', headers: ORIGEM, body: '{"email":"a@b.com"}' }),
      env,
    );
    expect(r.status).toBe(429);
    expect(((await r.json()) as { mensagem: string }).mensagem).toContain('42 segundos');
  });

  it('entrar com Google: manda pro Supabase com PKCE e a volta vira sessão', async () => {
    const ida = await atender(pedido('/api/sessao/google'), env);
    expect(ida.status).toBe(302);
    const destino = new URL(ida.headers.get('Location') ?? '');
    expect(destino.origin + destino.pathname).toBe('https://banco.test/auth/v1/authorize');
    expect(destino.searchParams.get('provider')).toBe('google');
    expect(destino.searchParams.get('redirect_to')).toBe('https://labia.test/api/sessao/google/volta');
    const segredo = /labia_pkce=([^;]+)/.exec(cookies(ida))?.[1] ?? '';
    expect(cookies(ida)).toContain('HttpOnly');

    const semSegredo = await atender(pedido('/api/sessao/google/volta?code=abc'), env);
    expect(semSegredo.headers.get('Location')).toBe('/entrar?erro=google');
    expect(supabase).not.toHaveBeenCalled();

    supabase.mockResolvedValue(Response.json({ access_token: 'AT', refresh_token: 'RT', expires_in: 3600 }));
    const volta = await atender(
      pedido('/api/sessao/google/volta?code=abc', { headers: { Cookie: `labia_pkce=${segredo}` } }),
      env,
    );
    expect(volta.headers.get('Location')).toBe('/trilhas');
    expect(cookies(volta)).toContain('labia_at=AT');
    const [url, init] = supabase.mock.calls[0] ?? [];
    expect(url).toBe('https://banco.test/auth/v1/token?grant_type=pkce');
    expect(JSON.parse(init?.body as string)).toEqual({
      auth_code: 'abc',
      code_verifier: decodeURIComponent(segredo),
    });
  });

  it('código do e-mail vira sessão, código torto nem vai pro Supabase', async () => {
    const torto = await atender(
      pedido('/api/sessao', { method: 'POST', headers: ORIGEM, body: '{"email":"a@b.com","codigo":"12a"}' }),
      env,
    );
    expect(torto.status).toBe(400);
    expect(supabase).not.toHaveBeenCalled();

    supabase.mockResolvedValue(
      Response.json({
        access_token: 'AT',
        refresh_token: 'RT',
        expires_in: 3600,
        user: { email: 'a@b.com' },
      }),
    );
    const r = await atender(
      pedido('/api/sessao', {
        method: 'POST',
        headers: ORIGEM,
        body: '{"email":"A@b.com","codigo":"123456"}',
      }),
      env,
    );
    expect(r.status).toBe(200);
    const [url, init] = supabase.mock.calls[0] ?? [];
    expect(url).toBe('https://banco.test/auth/v1/verify');
    expect(JSON.parse(init?.body as string)).toEqual({ type: 'email', email: 'a@b.com', token: '123456' });
    expect(cookies(r)).toContain('labia_at=AT');
  });

  it('recusa do banco escrita pra pessoa chega no app, erro técnico não', async () => {
    const comSessao = { ...ORIGEM, Cookie: 'labia_at=AT; labia_csrf=X', 'X-CSRF-Token': 'X' };
    supabase.mockResolvedValueOnce(
      Response.json(
        { code: 'P0001', message: 'Essa lição ainda tá trancada.', hint: 'mostrar' },
        { status: 400 },
      ),
    );
    const r = await atender(
      pedido('/api/banco/rpc/responder', { method: 'POST', headers: comSessao, body: '{}' }),
      env,
    );
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ codigo: 'recusado', mensagem: 'Essa lição ainda tá trancada.' });

    supabase.mockResolvedValueOnce(
      Response.json({ code: '23505', message: 'duplicate key perfis_apelido_key' }, { status: 409 }),
    );
    const tecnico = await atender(
      pedido('/api/banco/rpc/responder', { method: 'POST', headers: comSessao, body: '{}' }),
      env,
    );
    expect(((await tecnico.json()) as { mensagem: string }).mensagem).toBe(
      'Deu ruim aqui. Tenta de novo daqui a pouco.',
    );
  });

  it('corta quem passa do limite de pedidos', async () => {
    const r = await atender(pedido('/api/sessao', { headers: ORIGEM }), {
      ...env,
      LIMITE: { limit: () => Promise.resolve({ success: false }) },
    });
    expect(r.status).toBe(429);
    expect(supabase).not.toHaveBeenCalled();
  });

  it('recusa pedido que não vem do próprio site', async () => {
    const r = await atender(
      pedido('/api/sessao/link', { method: 'POST', headers: { Origin: 'https://golpe.test' }, body: '{}' }),
      env,
    );
    expect(r.status).toBe(403);
    expect(supabase).not.toHaveBeenCalled();
  });

  it('link do e-mail vira sessão em cookie httpOnly, sem token no corpo', async () => {
    supabase.mockResolvedValue(
      Response.json({
        access_token: 'AT',
        refresh_token: 'RT',
        expires_in: 3600,
        user: { email: 'a@b.com' },
      }),
    );
    const r = await atender(
      pedido('/api/sessao', {
        method: 'POST',
        headers: ORIGEM,
        body: '{"refresh_token":"DO-LINK"}',
      }),
      env,
    );
    expect(r.status).toBe(200);
    expect(await r.text()).not.toContain('AT');
    const [url, init] = supabase.mock.calls[0] ?? [];
    expect(url).toBe('https://banco.test/auth/v1/token?grant_type=refresh_token');
    expect(JSON.parse(init?.body as string)).toEqual({ refresh_token: 'DO-LINK' });
    expect(cookies(r)).toMatch(/labia_at=AT; Path=\/api; Max-Age=3540; Secure; SameSite=Lax; HttpOnly/);
    expect(cookies(r)).toMatch(/labia_rt=RT;.*HttpOnly/);
    expect(cookies(r)).toMatch(/labia_csrf=[\w-]+; Path=\/;/);
  });

  it('banco sem sessão devolve 401 e não chama o Supabase', async () => {
    const r = await atender(pedido('/api/banco/trilhas?select=id'), env);
    expect(r.status).toBe(401);
    expect(supabase).not.toHaveBeenCalled();
  });

  it('repassa a leitura com o token da pessoa e renova quando o de acesso venceu', async () => {
    supabase
      .mockResolvedValueOnce(Response.json({ access_token: 'NOVO', refresh_token: 'RT2', expires_in: 3600 }))
      .mockResolvedValueOnce(Response.json([{ id: 1 }]));
    const r = await atender(
      pedido('/api/banco/trilhas?select=id', { headers: { Cookie: 'labia_rt=RT' } }),
      env,
    );
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual([{ id: 1 }]);
    const [url, init] = supabase.mock.calls[1] ?? [];
    expect(url).toBe('https://banco.test/rest/v1/trilhas?select=id');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer NOVO');
    expect(cookies(r)).toContain('labia_at=NOVO');
  });

  it('treino vai pra função do Supabase com o token e repassa o aviso de limite', async () => {
    supabase.mockResolvedValue(
      Response.json(
        { codigo: 'limite-de-treinos', mensagem: 'Você já fez os treinos de hoje.' },
        { status: 429 },
      ),
    );
    const r = await atender(
      pedido('/api/treino', {
        method: 'POST',
        headers: { ...ORIGEM, Cookie: 'labia_at=AT; labia_csrf=X', 'X-CSRF-Token': 'X' },
        body: '{"acao":"comecar"}',
      }),
      env,
    );
    expect(r.status).toBe(429);
    expect(await r.json()).toMatchObject({ codigo: 'limite-de-treinos' });
    const [url, init] = supabase.mock.calls[0] ?? [];
    expect(url).toBe('https://banco.test/functions/v1/treino');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer AT');
  });

  it('não deixa escrever em tabela e exige o token anti-CSRF na função', async () => {
    const com = { ...ORIGEM, Cookie: 'labia_at=AT; labia_csrf=X', 'X-CSRF-Token': 'X' };
    expect(
      (await atender(pedido('/api/banco/trilhas', { method: 'POST', headers: com, body: '{}' }), env)).status,
    ).toBe(404);
    const semToken = { ...ORIGEM, Cookie: 'labia_at=AT; labia_csrf=X' };
    const r = await atender(
      pedido('/api/banco/rpc/conferir_resposta', { method: 'POST', headers: semToken }),
      env,
    );
    expect(r.status).toBe(403);
    expect(supabase).not.toHaveBeenCalled();
  });
});
