// node --test aviso.test.ts (Node 24 roda TypeScript direto)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avisoPara } from './aviso.ts';

const base = { estudou: false, plano: 'gratis', sequencia: 0, nome: 'Theo Silva' };

test('quem não estudou recebe lembrete da lição nos 3 turnos', () => {
  for (const turno of ['manha', 'tarde', 'noite'] as const) assert.equal(avisoPara(base, turno, 10)?.url, '/trilhas');
  assert.match(avisoPara({ ...base, sequencia: 4 }, 'noite', 10)!.title, /4 dias de corre/);
  assert.match(avisoPara(base, 'manha', 10)!.body, /^Theo, /);
});

test('quem já estudou: plano grátis só à tarde em dia par, plano pago nunca', () => {
  const estudou = { ...base, estudou: true };
  assert.equal(avisoPara(estudou, 'tarde', 10)?.url, '/planos');
  assert.equal(avisoPara(estudou, 'tarde', 11), null);
  assert.equal(avisoPara(estudou, 'manha', 10), null);
  assert.equal(avisoPara(estudou, 'noite', 10), null);
  assert.equal(avisoPara({ ...estudou, plano: 'corre' }, 'tarde', 10), null);
});
