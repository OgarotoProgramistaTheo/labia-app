// Cria (ou troca) o login do painel. Roda no SEU terminal: node admin/criar-senha.mjs
// Guarda só o e-mail e um hash scrypt da senha em admin/.env.admin (fora do Git). A senha em si não fica em lugar nenhum.
import { randomBytes, scrypt } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stdin, stdout } from 'node:process';

const AQUI = dirname(fileURLToPath(import.meta.url));

function perguntar(texto, esconder = false) {
  return new Promise((ok) => {
    stdout.write(texto);
    let valor = '';
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const aoTeclar = (tecla) => {
      for (const c of tecla) {
        if (c === '\r' || c === '\n') {
          stdin.setRawMode?.(false);
          stdin.pause();
          stdin.off('data', aoTeclar);
          stdout.write('\n');
          return ok(valor);
        }
        if (c === '\u0003') process.exit(1); // Ctrl+C
        if (c === '\u007f' || c === '\b') {
          if (valor) {
            valor = valor.slice(0, -1);
            stdout.write('\b \b'); // apaga o caractere ou o asterisco da tela
          }
          continue;
        }
        valor += c;
        stdout.write(esconder ? '*' : c);
      }
    };
    stdin.on('data', aoTeclar);
  });
}

const email = (await perguntar('Seu e-mail de admin: ')).trim().toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('E-mail inválido.');
  process.exit(1);
}
const senha = await perguntar('Senha (mínimo 14 caracteres): ', true);
if (senha.length < 14) {
  console.error('Senha curta. Usa pelo menos 14 caracteres (uma frase serve).');
  process.exit(1);
}
if ((await perguntar('Repete a senha: ', true)) !== senha) {
  console.error('As senhas não batem.');
  process.exit(1);
}
const sal = randomBytes(16);
const hash = await new Promise((ok, erro) =>
  scrypt(senha, sal, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 }, (e, k) => (e ? erro(e) : ok(k))),
);
writeFileSync(
  join(AQUI, '.env.admin'),
  `ADMIN_EMAIL=${email}\nADMIN_SENHA_HASH=${sal.toString('hex')}:${hash.toString('hex')}\n`,
  { mode: 0o600 },
);
console.log('Pronto. Agora: node admin/servidor.mjs');
