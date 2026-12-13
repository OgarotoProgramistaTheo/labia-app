import { Link } from 'react-router';
import { Estado } from '@/features/trilha/Trilhas';
import { useCarregar } from '@/hooks/useCarregar';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { Missoes } from '@/layouts/Casca';
import { useCasca } from '@/layouts/contextoDaCasca';
import { rotas } from '@/routes/paths';
import { ranking, type Liga } from '@/schemas/competicao';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';

const fimDaSemana = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(new Date(iso).getTime() - 60_000));

const LIGAS: Liga[] = ['bronze', 'prata', 'ouro', 'diamante', 'lenda'];
const NOME_DA_LIGA: Record<Liga, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  diamante: 'Diamante',
  lenda: 'Lenda',
};
const vizinha = (liga: Liga, passo: number) => LIGAS[LIGAS.indexOf(liga) + passo];

/** Ranking da semana: quem ganhou mais XP desde segunda. Zera toda segunda à meia-noite. */
export function Ranking() {
  useTituloDaPagina('Ranking');
  const { perfil, missoes, resgatar } = useCasca();
  const { dados, erro } = useCarregar(
    (signal) => api.post('/banco/rpc/ranking_da_semana', {}, ranking, { signal }),
    'ranking',
  );

  return (
    <main className="app-tela">
      <div className="app-corpo">
        <h1 className="app-titulo">Ranking da semana</h1>
        {dados && (
          <div className={cx('ranking-liga', dados.liga)}>
            <strong>Liga {NOME_DA_LIGA[dados.liga]}</strong>
            <span>
              {dados.sobem > 0
                ? `${dados.sobem === 1 ? 'O primeiro sobe' : `Os ${String(dados.sobem)} primeiros sobem`} pra ${NOME_DA_LIGA[vizinha(dados.liga, 1) ?? dados.liga]}.`
                : dados.liga === 'lenda'
                  ? 'Você chegou na liga mais alta.'
                  : 'Precisa de pelo menos 2 pessoas na liga pra alguém subir.'}{' '}
              {dados.descem > 0 &&
                `${dados.descem === 1 ? 'O último desce' : `Os ${String(dados.descem)} últimos descem`} pra ${NOME_DA_LIGA[vizinha(dados.liga, -1) ?? dados.liga]}.`}
            </span>
          </div>
        )}
        <p className="app-sub">
          Quem ganhar mais XP até {dados ? fimDaSemana(dados.termina_em) : 'domingo à noite'} fica no topo. Na
          segunda zera tudo.
        </p>
        {perfil && !perfil.apelido && (
          <p className="ranking-aviso">
            No ranking aparece só o apelido, nunca seu nome.{' '}
            <Link to={rotas.perfil}>Escolhe o seu no Perfil</Link>.
          </p>
        )}
        <Estado erro={erro} carregando={!dados} />
        {dados?.linhas.length === 0 && (
          <p className="app-sub">Ninguém ganhou XP essa semana ainda. Faz uma lição e começa na frente!</p>
        )}
        {dados && dados.linhas.length > 0 && (
          <ol className="ranking-lista">
            {dados.linhas.map((l, i) => (
              <li
                key={`${String(i)}-${l.apelido ?? ''}`}
                className={cx(
                  'ranking-linha',
                  l.eu && 'eu',
                  l.posicao <= dados.sobem && 'sobe',
                  l.posicao > dados.total - dados.descem && 'desce',
                )}
              >
                <span className="ranking-posicao">{l.posicao}</span>
                <span className={cx(!l.apelido && 'ranking-anonimo')}>
                  {l.apelido ?? 'Sem apelido'}
                  {l.eu && <span className="sr-only"> (você)</span>}
                </span>
                <span className="ranking-xp">
                  {l.xp} XP
                  {l.posicao <= dados.sobem && <span className="ranking-zona">sobe</span>}
                  {l.posicao > dados.total - dados.descem && <span className="ranking-zona">desce</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
        {missoes && (
          <div className="so-celular">
            <Missoes missoes={missoes} resgatar={resgatar} />
          </div>
        )}
      </div>
    </main>
  );
}
