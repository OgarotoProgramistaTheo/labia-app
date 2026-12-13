import { useEffect, useState, type ReactNode } from 'react';
import { generatePath, Link } from 'react-router';
import { z } from 'zod';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { IconeTrilha } from '@/features/landing/components/IconeTrilha';
import type { IconeTrilha as NomeDoIcone } from '@/features/landing/conteudo';
import { nomeDaCategoria } from '@/features/landing/conteudo';
import { useCarregar } from '@/hooks/useCarregar';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { mapaDaTrilha, trilha, type Licao, type MapaDaTrilha, type Trilha } from '@/schemas/catalogo';
import { id } from '@/schemas/comum';
import { ApiError } from '@/services/http/apiClient';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';

/** Ícone de cada trilha, o mesmo da vitrine da página inicial. */
const icones: Record<string, NomeDoIcone> = {
  vendas: 'etiqueta',
  prospeccao: 'alvo',
  'vibe-coding': 'codigo',
  'inteligencia-artificial': 'brilho',
  'automacao-agentes-ia': 'raio',
  'video-e-conteudo-com-ia': 'video',
  ciberseguranca: 'escudo',
};

const SELECT_MAPA =
  'id,slug,nome,resumo,categoria,secoes(id,nome,unidades(id,nome,licoes(id,nome,tipo,minutos)))' +
  '&order=ordem&secoes.order=ordem&secoes.unidades.order=ordem&secoes.unidades.licoes.order=ordem';

// Trilha que a pessoa está fazendo neste aparelho: abrir "Trilhas" cai direto nela, como no Duolingo.
// shortcut: guarda só no aparelho; outro celular pergunta de novo na primeira vez. Ir pro banco se incomodar.
const GUARDADA = 'labia_trilha';
export function trilhaGuardada(): string | null {
  try {
    return localStorage.getItem(GUARDADA);
  } catch {
    return null;
  }
}
function guardarTrilha(slug: string | null) {
  try {
    if (slug) localStorage.setItem(GUARDADA, slug);
    else localStorage.removeItem(GUARDADA);
  } catch {
    // Navegação privada sem localStorage: só não lembra.
  }
}

const buscarTrilhas = (signal?: AbortSignal) =>
  api.get(
    '/banco/trilhas?select=id,slug,nome,resumo,categoria&order=ordem',
    z.array(trilha),
    signal ? { signal } : {},
  );

/** Todas as trilhas publicadas. */
export function ListaDeTrilhas() {
  useTituloDaPagina('Trilhas');
  const { dados, erro } = useCarregar((signal) => buscarTrilhas(signal), 'trilhas');

  return (
    <main className="app-tela">
      <div className="app-corpo">
        <h1 className="app-titulo">Escolhe sua trilha</h1>
        <p className="app-sub">Pode fazer mais de uma. Cada lição leva uns minutinhos.</p>
        <Estado erro={erro} carregando={!dados} />
        {dados && (
          <ul className="trilhas-lista">
            {dados.map((t) => (
              <li key={t.id}>
                <Link className="trilha-item" to={generatePath(rotas.trilha, { slug: t.slug })}>
                  <span className={cx('trilha-tile', t.categoria)} aria-hidden="true">
                    <IconeTrilha nome={icones[t.slug] ?? 'brilho'} />
                  </span>
                  <span className="trilha-texto">
                    <strong>{t.nome}</strong>
                    <span>{t.resumo}</span>
                  </span>
                  <span className={cx('trilha-tag', t.categoria)}>{nomeDaCategoria[t.categoria]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

async function buscarMapa(slug: string, signal: AbortSignal) {
  const [[mapa], feitas] = await Promise.all([
    api.get(
      `/banco/trilhas?slug=eq.${encodeURIComponent(slug)}&select=${SELECT_MAPA}`,
      z.array(mapaDaTrilha),
      {
        signal,
      },
    ),
    // shortcut: traz as feitas de todas as trilhas, ok até uns milhares por pessoa. Filtrar por trilha se pesar.
    api.get('/banco/licoes_concluidas?select=licao_id', z.array(z.object({ licao_id: id })), { signal }),
  ]);
  if (!mapa) throw new ApiError('nao-encontrado', 'Essa trilha não existe ou ainda não abriu.');
  // Quem decide o que está trancado é o banco (e ele recusa responder lição trancada).
  const trancadas = await api.post('/banco/rpc/licoes_trancadas', { p_trilha: mapa.id }, z.array(id), {
    signal,
  });
  return { mapa, feitas: new Set(feitas.map((f) => f.licao_id)), trancadas: new Set(trancadas) };
}

/** Desvio de cada nó pro lado, em passos: o caminho faz zigue-zague. */
const ZIGUE = [0, 1, 2, 1, 0, -1, -2, -1];

/** Mapa de uma trilha: seções, unidades e as lições como nós de um caminho. */
export function MapaDeTrilha({ slug }: { slug: string }) {
  const { dados, erro } = useCarregar((signal) => buscarMapa(slug, signal), slug);
  useTituloDaPagina(dados?.mapa.nome ?? 'Trilha');
  useEffect(() => {
    if (dados) guardarTrilha(slug);
    else if (erro && trilhaGuardada() === slug) guardarTrilha(null);
  }, [dados, erro, slug]);

  return (
    <main className="app-tela">
      <div className="app-topo-barra">
        <TrocarTrilha nome={dados?.mapa.nome ?? 'Trilhas'} atual={slug} />
      </div>
      <div className="app-corpo">
        <Estado erro={erro} carregando={!dados} />
        {dados && <Caminho mapa={dados.mapa} feitas={dados.feitas} trancadas={dados.trancadas} />}
      </div>
    </main>
  );
}

function Caminho({
  mapa,
  feitas,
  trancadas,
}: {
  mapa: MapaDaTrilha;
  feitas: Set<string>;
  trancadas: Set<string>;
}) {
  const proxima = mapa.secoes
    .flatMap((s) => s.unidades.flatMap((u) => u.licoes))
    .find((l) => l.tipo !== 'treino_ia' && !feitas.has(l.id) && !trancadas.has(l.id))?.id;
  return (
    <>
      <h1 className="app-titulo">{mapa.nome}</h1>
      <p className="app-sub">{mapa.resumo}</p>
      {mapa.secoes.map((secao, si) => (
        <section
          key={secao.id}
          className={cx('mapa-secao', `cor-${String(si % 4)}`)}
          aria-labelledby={`s-${secao.id}`}
        >
          <div className="mapa-faixa">
            <small>Seção {si + 1}</small>
            <h2 id={`s-${secao.id}`}>{secao.nome}</h2>
          </div>
          {secao.unidades.map((unidade, ui) => (
            <div key={unidade.id} className="mapa-unidade">
              <h3>
                <span>Unidade {ui + 1}</span> {unidade.nome}
              </h3>
              <ol className="mapa-nos">
                {unidade.licoes.map((licao, li) => (
                  <li key={licao.id} style={{ '--x': ZIGUE[li % ZIGUE.length] }}>
                    <No
                      licao={licao}
                      feita={feitas.has(licao.id)}
                      proxima={licao.id === proxima}
                      trancada={trancadas.has(licao.id)}
                    />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

const rotuloDoTipo: Record<Licao['tipo'], string> = {
  normal: '',
  treino_ia: 'Treino com IA. ',
  chefao: 'Desafio da unidade. ',
};

function No({
  licao,
  feita,
  proxima,
  trancada,
}: {
  licao: Licao;
  feita: boolean;
  proxima: boolean;
  trancada: boolean;
}) {
  if (trancada) {
    return (
      <span className={cx('mapa-no', licao.tipo, 'trancada')}>
        <span className="mapa-bolinha" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span className="mapa-rotulo">
          {licao.nome}
          <span className="sr-only">, trancada. Termina a anterior pra abrir.</span>
        </span>
      </span>
    );
  }
  return (
    <Link
      className={cx('mapa-no', licao.tipo, feita && 'feita', proxima && 'proxima')}
      to={generatePath(rotas.licao, { id: licao.id })}
      aria-label={`${rotuloDoTipo[licao.tipo]}${licao.nome}, ${String(licao.minutos)} minutos${feita ? ', feita' : ''}${proxima ? ', próxima' : ''}`}
      aria-current={proxima ? 'step' : undefined}
    >
      <span className="mapa-bolinha" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          {licao.tipo === 'chefao' ? (
            <use href="#i-trofeu-liso" />
          ) : licao.tipo === 'treino_ia' ? (
            <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z" fill="currentColor" />
          ) : (
            <path
              d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
              fill="currentColor"
            />
          )}
        </svg>
      </span>
      <span className="mapa-rotulo" aria-hidden="true">
        {licao.nome}
      </span>
    </Link>
  );
}

/** Nome da trilha com setinha: abre a lista pra trocar. A lista só é buscada quando abre. */
function TrocarTrilha({ nome, atual }: { nome: string; atual: string }) {
  const [lista, setLista] = useState<Trilha[] | null>(null);
  const [aberto, setAberto] = useState(false);
  return (
    <details
      className="trocar-trilha"
      open={aberto}
      onToggle={(e) => {
        const abriu = e.currentTarget.open;
        setAberto(abriu);
        if (abriu && !lista)
          buscarTrilhas().then(setLista, () => {
            setLista([]);
          });
      }}
    >
      <summary aria-label={`Trilha atual: ${nome}. Trocar de trilha`}>
        <span>{nome}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="trocar-trilha-lista">
        {!lista && <p className="app-sub">Carregando...</p>}
        {lista && (
          <ul>
            {lista.map((t) => (
              <li key={t.id}>
                <Link
                  to={generatePath(rotas.trilha, { slug: t.slug })}
                  aria-current={t.slug === atual ? 'page' : undefined}
                  onClick={() => {
                    setAberto(false);
                  }}
                >
                  <span className={cx('trilha-tile', t.categoria)} aria-hidden="true">
                    <IconeTrilha nome={icones[t.slug] ?? 'brilho'} />
                  </span>
                  {t.nome}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

export function Topo({ voltar, rotulo, children }: { voltar: string; rotulo: string; children?: ReactNode }) {
  return (
    <div className="app-topo-barra">
      <ButtonLink to={voltar} variante="secundario" className="licao-sair" aria-label={rotulo}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M15 5l-7 7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </ButtonLink>
      {children}
    </div>
  );
}

export function Estado({ erro, carregando }: { erro: string | undefined; carregando: boolean }) {
  if (erro) {
    return (
      <div className="estado-erro">
        <p className="licao-erro" role="alert">
          {erro}
        </p>
        {/* recarregar busca tudo de novo; a sessão fica no cookie, então não perde nada */}
        <button
          type="button"
          className="app-sair"
          onClick={() => {
            location.reload();
          }}
        >
          Tentar de novo
        </button>
      </div>
    );
  }
  return carregando ? <p className="app-sub">Carregando...</p> : null;
}
