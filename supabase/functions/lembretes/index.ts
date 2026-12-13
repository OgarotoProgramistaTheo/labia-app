// Avisos no celular, 3 vezes por dia (privado.disparar_lembretes, via pg_cron).
// Não estudou hoje: lembra da lição. Já estudou: deixa em paz, e quem é do plano grátis
// recebe de vez em quando (tarde, dia sim dia não) um lembrete dos planos.
// POST { turno: 'manha' | 'tarde' | 'noite' | 'preparar' } com o cabeçalho x-lembrete.
import webpush from 'npm:web-push@3.6.7';
import postgres from 'npm:postgres@3.4.5';
import { avisoPara, type Pessoa, type Turno } from './aviso.ts';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 1 });
const TURNOS: readonly string[] = ['manha', 'tarde', 'noite'];

const responder = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

/** Chaves do push: criadas aqui na primeira vez e guardadas no banco. Nunca passam por ninguém. */
async function chaves(): Promise<{ publicKey: string; privateKey: string }> {
  const [atual] = await sql`select valor from privado.config where chave = 'vapid'`;
  if (atual) return atual.valor;
  await sql`insert into privado.config (chave, valor)
    values ('vapid', ${sql.json(webpush.generateVAPIDKeys())}) on conflict do nothing`;
  const [nova] = await sql`select valor from privado.config where chave = 'vapid'`;
  return nova.valor;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return responder({ erro: 'metodo' }, 405);
  const [cfg] = await sql`select valor ->> 'token' as token from privado.config where chave = 'cron'`;
  const senha = req.headers.get('x-lembrete') ?? '';
  if (!cfg?.token || senha.length !== cfg.token.length || senha !== cfg.token) return responder({ erro: 'sem acesso' }, 401);

  const { turno } = (await req.json().catch(() => ({}))) as { turno?: string };
  const k = await chaves();
  if (turno === 'preparar') return responder({ ok: true });
  if (!TURNOS.includes(turno ?? '')) return responder({ erro: 'turno' }, 400);
  webpush.setVapidDetails('https://labia.labia-app.workers.dev', k.publicKey, k.privateKey);

  const linhas = await sql`
    select i.endpoint, i.p256dh, i.auth,
      coalesce(p.ultimo_estudo_em = privado.hoje(), false) as estudou,
      privado.plano_de(i.usuario_id)::text as plano,
      -- Mesma conta do resumo: sequência viva só se os dias perdidos couberem nos protetores.
      coalesce(case when privado.hoje() - p.ultimo_estudo_em - 1 <= p.protetores then p.sequencia_dias end, 0) as sequencia,
      pf.nome,
      extract(doy from privado.hoje())::int as dia
    from privado.inscricoes_push i
    left join public.progresso p on p.usuario_id = i.usuario_id
    left join public.perfis pf on pf.id = i.usuario_id`;

  let enviados = 0;
  const vencidos: string[] = [];
  await Promise.allSettled(
    linhas.map(async (l) => {
      const aviso = avisoPara(l as unknown as Pessoa, turno as Turno, l.dia);
      if (!aviso) return;
      try {
        await webpush.sendNotification(
          { endpoint: l.endpoint, keys: { p256dh: l.p256dh, auth: l.auth } },
          JSON.stringify(aviso),
          { TTL: 4 * 3600, urgency: 'normal' },
        );
        enviados++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        // Aparelho que desinstalou ou tirou a permissão: sai da lista.
        if (status === 404 || status === 410) vencidos.push(l.endpoint);
        else console.error('push falhou', status);
      }
    }),
  );
  if (vencidos.length) await sql`delete from privado.inscricoes_push where endpoint = any(${vencidos})`;
  return responder({ turno, inscritos: linhas.length, enviados, removidos: vencidos.length });
});
