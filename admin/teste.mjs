// Confere as travas do painel sem tocar no banco: node admin/teste.mjs
import { spawn } from 'node:child_process';
import { randomBytes, scryptSync } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { request } from 'node:http';

const PORTA = 4899;
const senha = randomBytes(12).toString('hex');
const sal = randomBytes(16);
const hash = scryptSync(senha, sal, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 });
const srv = spawn(process.execPath, [fileURLToPath(new URL('./servidor.mjs', import.meta.url))], {
  env: { ...process.env, ADMIN_TESTE: '1', PORTA_ADMIN: String(PORTA), ADMIN_EMAIL: 'eu@teste.dev', ADMIN_SENHA_HASH: `${sal.toString('hex')}:${hash.toString('hex')}` },
  stdio: ['ignore', 'pipe', 'inherit'],
});
await new Promise((ok) => srv.stdout.once('data', ok));
const B = `http://127.0.0.1:${PORTA}`;
const post = (c, corpo, h = {}) => fetch(B + c, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', ...h }, body: JSON.stringify(corpo) });
try {
  assert.equal((await fetch(B + '/api/eu')).status, 401, 'sem sessão');
  // fetch não deixa trocar o Host; node:http deixa (é o que um ataque de DNS rebinding faria)
  const st = await new Promise((ok) => request({ port: PORTA, host: '127.0.0.1', path: '/', headers: { host: `malvado.com:${PORTA}` } }, (r) => { r.resume(); ok(r.statusCode); }).end());
  assert.equal(st, 421, 'host estranho');
  assert.equal((await fetch(B + '/api/entrar', { method: 'POST', headers: { origin: 'https://malvado.com', 'content-type': 'application/json' }, body: '{}' })).status, 403, 'origem estranha');
  assert.equal((await post('/api/entrar', { email: 'eu@teste.dev', senha: 'errada' })).status, 401, 'senha errada');
  assert.equal((await post('/api/entrar', { email: 'outro@teste.dev', senha })).status, 401, 'e-mail errado');
  const ok = await post('/api/entrar', { email: 'EU@teste.dev ', senha });
  assert.equal(ok.status, 200, 'login certo');
  const ck = ok.headers.get('set-cookie');
  assert.match(ck, /HttpOnly/);
  assert.match(ck, /SameSite=Strict/);
  const cookie = ck.split(';')[0];
  const { csrf } = await ok.json();
  const pag = await fetch(B + '/', { headers: { cookie } });
  assert.match(pag.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal((await fetch(B + '/api/eu', { headers: { cookie } })).status, 200, 'sessão vale');
  assert.equal((await post('/api/salvar', {}, { cookie })).status, 403, 'sem csrf');
  const com = { cookie, 'x-csrf': csrf };
  assert.equal((await post('/api/salvar', { tabela: 'perfis', campos: {} }, com)).status, 400, 'tabela fora da lista');
  assert.equal((await post('/api/salvar', { tabela: 'trilhas', id: '00000000-0000-4000-8000-000000000000', campos: { xp: 1 } }, com)).status, 400, 'campo fora da lista');
  assert.equal((await post('/api/apagar', { tabela: 'trilhas', id: '00000000-0000-4000-8000-000000000000', confirmacao: 'APAGAR' }, com)).status, 400, 'trilha não apaga');
  assert.equal((await post('/api/apagar', { tabela: 'licoes', id: '00000000-0000-4000-8000-000000000000' }, com)).status, 400, 'apagar sem confirmar');
  assert.equal((await post('/api/usuario/x', { plano: 'deus' }, com)).status, 400, 'id inválido');
  assert.equal((await fetch(B + '/api/ficha/nao-e-uuid', { headers: { cookie } })).status, 400, 'ficha com id inválido');
  assert.equal((await fetch(B + '/api/funil?dias=999', { headers: { cookie } })).status, 400, 'funil fora do limite');
  assert.equal((await fetch(B + '/api/dificeis')).status, 401, 'leitura sem sessão');
  assert.equal((await post('/api/sair', {}, com)).status, 200);
  assert.equal((await fetch(B + '/api/eu', { headers: { cookie } })).status, 401, 'saiu de verdade');
  for (let i = 0; i < 5; i++) await post('/api/entrar', { email: 'eu@teste.dev', senha: 'x' });
  assert.equal((await post('/api/entrar', { email: 'eu@teste.dev', senha })).status, 429, 'trava depois de 5 erros, até com a senha certa');
  console.log('Travas do painel: tudo certo.');
} finally {
  srv.kill();
}
