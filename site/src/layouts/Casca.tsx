import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router';
import { z } from 'zod';
import { Logo } from '@/components/brand/Logo';
import { sair } from '@/features/auth/sessao';
import { AvisoDoPapo } from '@/features/avisos/AvisoDoPapo';
import { mensagem } from '@/features/licao/mensagem';
import { registrarConviteGuardado } from '@/features/convite/convite';
import { useCarregar } from '@/hooks/useCarregar';
import { rotas } from '@/routes/paths';
import { plano } from '@/schemas/assinatura';
import {
  missoesDoDia,
  resumoDoProgresso,
  resgateDeMissao,
  type MissoesDoDia,
  type ResumoDoProgresso,
} from '@/schemas/progresso';
import { meuPerfil, type MeuPerfil } from '@/schemas/usuario';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';
import { BarraDeVidro } from './BarraDeVidro';
import type { ContextoDaCasca as Contexto } from './contextoDaCasca';

async function buscarCasca(signal: AbortSignal) {
  const [progresso, missoes, [perfil], [assinatura]] = await Promise.all([
    api.post('/banco/rpc/meu_progresso', {}, resumoDoProgresso, { signal }),
    api.post('/banco/rpc/minhas_missoes', {}, missoesDoDia, { signal }),
    api.get('/banco/perfis?select=nome,apelido,foto', z.array(meuPerfil), { signal }),
    api.get('/banco/assinaturas?select=plano', z.array(z.object({ plano })), { signal }),
  ]);
  return {
    progresso,
    missoes,
    perfil: perfil ?? { nome: null, apelido: null, foto: null },
    plano: assinatura?.plano ?? 'gratis',
  };
}

const NOME_DO_PLANO = { gratis: 'Grátis', corre: 'Corre', labia: 'Lábia', fechador: 'Fechador' } as const;

/**
 * Moldura das telas do app, no jeito de jogo: menu do lado no computador (embaixo no celular),
 * a tela no meio e, à direita, sequência, XP e vidas. Os números vêm do servidor.
 */
export function Casca() {
  const { dados } = useCarregar(buscarCasca, 'casca');
  const [perfilSalvo, setPerfilSalvo] = useState<MeuPerfil | null>(null);
  const perfil = perfilSalvo ?? dados?.perfil;
  const [progressoNovo, setProgressoNovo] = useState<ResumoDoProgresso | null>(null);
  const [missoesNovas, setMissoesNovas] = useState<MissoesDoDia | null>(null);
  const progresso = progressoNovo ?? dados?.progresso;
  const missoes = missoesNovas ?? dados?.missoes;
  // Quem chegou por um link de convite: avisa o banco depois de entrar. Falha aqui não atrapalha o app.
  useEffect(() => {
    registrarConviteGuardado().catch(() => undefined);
  }, []);

  async function resgatar(missao: string) {
    const r = await api.post('/banco/rpc/resgatar_missao', { p_missao: missao }, resgateDeMissao);
    setProgressoNovo(r.progresso);
    setMissoesNovas(r.missoes);
  }
  const contexto: Contexto = {
    perfil,
    missoes,
    progresso,
    mudarPerfil: setPerfilSalvo,
    mudarProgresso: setProgressoNovo,
    resgatar,
  };

  return (
    <div className="casca">
      <nav className="casca-menu" aria-label="Menu do app">
        <div className="casca-logo">
          <Logo noTopoDaPagina={false} rotulo="Lábia, ir pra página inicial" />
          {dados && (
            <Link to={rotas.planos} className={cx('casca-plano', dados.plano)}>
              Plano {NOME_DO_PLANO[dados.plano]}
            </Link>
          )}
        </div>
        <BarraDeVidro
          itens={[
            { para: rotas.trilhas, nome: 'Trilhas', icone: <IconeTrilhas /> },
            { para: rotas.praticar, nome: 'Praticar', icone: <IconeConversa /> },
            { para: rotas.ranking, nome: 'Ranking', icone: <IconeTrofeu /> },
            { para: rotas.loja, nome: 'Loja', icone: <IconeMoeda /> },
            { para: rotas.planos, nome: 'Planos', icone: <IconeCoroa /> },
            { para: rotas.perfil, nome: 'Perfil', icone: <Avatar perfil={perfil} /> },
          ]}
        />
        <BotaoSair />
      </nav>

      <div className="casca-meio">
        <Outlet context={contexto} />
        <AvisoDoPapo />
      </div>

      <aside className="casca-lado" aria-label="Seu progresso">
        {progresso && <Placar progresso={progresso} />}
        {missoes && <Missoes missoes={missoes} resgatar={resgatar} />}
        {dados?.plano === 'gratis' && (
          <section className="casca-cartao destaque">
            <h2>Mais vidas, mais treino</h2>
            <p>Nos planos você erra mais sem parar e treina mais vezes com o cliente da IA.</p>
            <Link className="casca-cartao-link" to={rotas.planos}>
              Ver planos
            </Link>
          </section>
        )}
      </aside>
    </div>
  );
}

/** Metas do dia com a barrinha de progresso. */
/** Metas do dia com a barrinha. Completa: botão pra pegar a comissão (o servidor confere e paga uma vez). */
export function Missoes({
  missoes,
  resgatar,
}: {
  missoes: MissoesDoDia;
  resgatar: (missao: string) => Promise<void>;
}) {
  const [pegando, setPegando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function pegar(missao: string) {
    setPegando(missao);
    setErro(null);
    try {
      await resgatar(missao);
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setPegando(null);
    }
  }

  return (
    <section className="casca-cartao">
      <h2>Missões do dia</h2>
      <ul className="missoes">
        {missoes.map((m) => {
          const completa = m.feito >= m.meta;
          return (
            <li key={m.id} className={cx(completa && 'completa')}>
              <span className="missao-titulo">
                {m.titulo}
                <span className="missao-premio">+{m.moedas}</span>
              </span>
              <span className="missao-barra">
                <progress max={m.meta} value={m.feito} aria-label={m.titulo} />
                <span className="missao-conta" aria-hidden="true">
                  {m.feito} / {m.meta}
                </span>
              </span>
              {completa && !m.resgatada && (
                <button
                  type="button"
                  className="missao-pegar"
                  disabled={pegando !== null}
                  onClick={() => void pegar(m.id)}
                >
                  {pegando === m.id ? 'Pegando...' : `Pegar ${String(m.moedas)} de comissão`}
                </button>
              )}
              {m.resgatada && <span className="missao-paga">Comissão recebida</span>}
            </li>
          );
        })}
      </ul>
      {erro && (
        <p className="perfil-aviso" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}

/** Foto da pessoa ou a inicial do nome numa bolinha. */
export function Avatar({ perfil, grande }: { perfil: MeuPerfil | undefined; grande?: boolean }) {
  const nome = perfil?.nome?.trim() ?? '';
  const inicial = nome ? nome.charAt(0).toUpperCase() : '?';
  return perfil?.foto ? (
    <img className={cx('avatar', grande && 'grande')} src={perfil.foto} alt="" />
  ) : (
    <span className={cx('avatar', 'sem-foto', grande && 'grande')}>{inicial}</span>
  );
}

/** XP, dias de corre e vidas, do jeito que o servidor contou. */
function Placar({ progresso }: { progresso: ResumoDoProgresso }) {
  return (
    <ul className="app-placar">
      <li className={cx('placar-fogo', progresso.estudou_hoje && 'aceso')}>
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M12 2c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.1-4 2.5-5.3.2 1.8 1 3 2.3 3.6C10.7 8.6 11.2 5 12 2z"
              fill="currentColor"
            />
          </svg>
        </span>
        <strong>{progresso.sequencia}</strong>
        <span className="sr-only"> dias de corre</span>
      </li>
      <li className="placar-moedas">
        <span aria-hidden="true">
          <IconeMoeda />
        </span>
        <strong>{progresso.moedas}</strong>
        <span className="sr-only"> de comissão</span>
      </li>
      <li className="placar-xp">
        <strong>{progresso.xp}</strong> XP
      </li>
      <li className="placar-vidas">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.1 5.4 3.1 1.9-2 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"
              fill="currentColor"
            />
          </svg>
        </span>
        <strong>{progresso.vidas ?? '∞'}</strong>
        <span className="sr-only"> vidas</span>
      </li>
    </ul>
  );
}

export function BotaoSair() {
  const navegar = useNavigate();
  return (
    <button
      type="button"
      className="app-sair"
      onClick={() => {
        // Sai mesmo se a rede falhar: o pior caso é o cookie vencer sozinho.
        void sair()
          .catch(() => undefined)
          .then(() => navegar(rotas.inicio));
      }}
    >
      Sair
    </button>
  );
}

const IconeTrilhas = () => (
  <svg viewBox="0 0 24 24">
    <path
      d="M6 3a3 3 0 0 1 3 3c0 2.2-3 5-3 5S3 8.2 3 6a3 3 0 0 1 3-3zm12 10a3 3 0 0 1 3 3c0 2.2-3 5-3 5s-3-2.8-3-5a3 3 0 0 1 3-3z"
      fill="currentColor"
    />
    <path
      d="M6 13v1.5A3.5 3.5 0 0 0 9.5 18H12m0-12h2.5A3.5 3.5 0 0 1 18 9.5V10"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="2 3"
    />
  </svg>
);
const IconeConversa = () => (
  <svg viewBox="0 0 24 24">
    <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z" fill="currentColor" />
  </svg>
);
const IconeTrofeu = () => (
  <svg viewBox="0 0 24 24">
    <path
      d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 8V7z"
      fill="currentColor"
    />
  </svg>
);
const IconeMoeda = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9.5" fill="currentColor" />
    <circle cx="12" cy="12" r="6.5" fill="none" stroke="#12161c" strokeOpacity="0.25" strokeWidth="1.5" />
  </svg>
);
const IconeCoroa = () => (
  <svg viewBox="0 0 24 24">
    <path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z" fill="currentColor" />
  </svg>
);
