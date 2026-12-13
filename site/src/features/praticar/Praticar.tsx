import { generatePath, Link } from 'react-router';
import { z } from 'zod';
import { PapoFala } from '@/features/licao/Papo';
import { Estado } from '@/features/trilha/Trilhas';
import { useCarregar } from '@/hooks/useCarregar';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { id } from '@/schemas/comum';
import { api } from '@/services/http/api';

const ordem = z.int();
const treino = z.object({
  id,
  nome: z.string(),
  minutos: z.int(),
  unidades: z.object({
    ordem,
    secoes: z.object({ ordem, trilhas: z.object({ nome: z.string(), ordem }) }),
  }),
});
const feita = z.object({ licoes: z.object({ id, nome: z.string(), tipo: z.string() }) });

async function buscarPratica(signal: AbortSignal) {
  const [treinos, feitas, trancadas] = await Promise.all([
    api.get(
      '/banco/licoes?tipo=eq.treino_ia&select=id,nome,minutos,unidades(ordem,secoes(ordem,trilhas(nome,ordem)))',
      z.array(treino),
      { signal },
    ),
    api.get('/banco/licoes_concluidas?select=licoes(id,nome,tipo)', z.array(feita), { signal }),
    api.post('/banco/rpc/licoes_trancadas', { p_trilha: null }, z.array(id), { signal }),
  ]);
  // Agrupa os treinos por trilha, na ordem do mapa.
  const posicao = (t: z.infer<typeof treino>) =>
    t.unidades.secoes.trilhas.ordem * 1e6 + t.unidades.secoes.ordem * 1e3 + t.unidades.ordem;
  treinos.sort((a, b) => posicao(a) - posicao(b));
  const porTrilha = new Map<string, typeof treinos>();
  for (const t of treinos) {
    const nome = t.unidades.secoes.trilhas.nome;
    porTrilha.set(nome, [...(porTrilha.get(nome) ?? []), t]);
  }
  return {
    trancadas: new Set(trancadas),
    porTrilha: [...porTrilha],
    revisar: feitas.map((f) => f.licoes).filter((l) => l.tipo !== 'treino_ia'),
  };
}

const linkDaLicao = (licao: string) => generatePath(rotas.licao, { id: licao });

/** Praticar: treino com o cliente da IA e revisão das lições já feitas. */
export function Praticar() {
  useTituloDaPagina('Praticar');
  const { dados, erro } = useCarregar(buscarPratica, 'praticar');

  return (
    <main className="app-tela">
      <div className="app-corpo">
        <h1 className="app-titulo">Praticar</h1>
        <PapoFala>
          <p className="planos-fala">
            Bora treinar? Escolhe um cliente pra conversar ou revisa o que você já fez.
          </p>
        </PapoFala>
        <Estado erro={erro} carregando={!dados} />

        {dados && (
          <>
            <h2 className="pratica-titulo">Treino com cliente da IA</h2>
            {dados.porTrilha.map(([trilha, lista]) => (
              <section key={trilha} className="pratica-grupo" aria-label={trilha}>
                <h3>{trilha}</h3>
                <ul className="pratica-lista">
                  {lista.map((t) => (
                    <li key={t.id}>
                      {dados.trancadas.has(t.id) ? (
                        <span className="pratica-item ia trancado">
                          <span className="pratica-icone" aria-hidden="true">
                            <svg viewBox="0 0 24 24">
                              <path
                                d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span>
                            {t.nome}
                            <span className="sr-only">, trancado</span>
                          </span>
                          <small>Faz as lições antes</small>
                        </span>
                      ) : (
                        <Link className="pratica-item ia" to={linkDaLicao(t.id)}>
                          <span className="pratica-icone" aria-hidden="true">
                            <svg viewBox="0 0 24 24">
                              <path
                                d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span>{t.nome}</span>
                          <small>{t.minutos} min</small>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <h2 className="pratica-titulo">Revisar lições feitas</h2>
            {dados.revisar.length === 0 ? (
              <p className="app-sub">Quando você terminar uma lição, ela aparece aqui pra você revisar.</p>
            ) : (
              <ul className="pratica-lista">
                {dados.revisar.map((l) => (
                  <li key={l.id}>
                    <Link className="pratica-item" to={linkDaLicao(l.id)}>
                      <span className="pratica-icone" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor" />
                        </svg>
                      </span>
                      <span>{l.nome}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
