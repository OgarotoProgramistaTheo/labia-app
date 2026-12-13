import { Compartilhar } from '@/features/convite/Compartilhar';
import { eMarco } from '@/features/convite/convite';
import { useEffect, useRef, useState } from 'react';
import { generatePath } from 'react-router';
import { z } from 'zod';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useCarregar } from '@/hooks/useCarregar';
import { rotas } from '@/routes/paths';
import { licaoParaJogar, type Exercicio, type LicaoParaJogar } from '@/schemas/catalogo';
import { conquistasNovas } from '@/schemas/conquistas';
import {
  resultadoDaResposta,
  resumoDoProgresso,
  type Correcao,
  type ResumoDoProgresso,
} from '@/schemas/progresso';
import { ApiError } from '@/services/http/apiClient';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';
import { Aviso } from './Aviso';
import { mensagem } from './mensagem';
import { PapoFala } from './Papo';
import { prepararSom, somDeAcerto, somDeErro, somDeFim } from './sons';
import { Treino } from './Treino';

/**
 * Lição jogável: cartões de explicação, depois um exercício por vez.
 * O gabarito fica no banco: "Verificar" manda a resposta pra public.responder, que corrige, dá XP e tira vida.
 */

type Jogavel = Exclude<Exercicio, { tipo: 'conversa_ia' }>;
type Resposta = string | string[];

async function buscarLicao(id: string, signal: AbortSignal) {
  const caminho = `/banco/licoes?id=eq.${id}&select=id,nome,tipo,cards,exercicios(id,tipo,enunciado,conteudo,ordem),unidades(secoes(trilhas(slug)))&exercicios.order=ordem`;
  const [[licao], progresso] = await Promise.all([
    api.get(caminho, z.array(licaoParaJogar), { signal }),
    api.post('/banco/rpc/meu_progresso', {}, resumoDoProgresso, { signal }),
  ]);
  if (!licao) throw new ApiError('nao-encontrado', 'Essa lição não existe ou ainda não abriu.');
  return { licao, progresso };
}

/** "amanhã às 14:21" ou "hoje às 20:05", no horário de quem está jogando. */
function quando(iso: string) {
  const data = new Date(iso);
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${data.toDateString() === new Date().toDateString() ? 'hoje' : 'amanhã'} às ${hora}`;
}

export function JogarLicao({ id }: { id: string }) {
  const { dados, erro } = useCarregar((signal) => buscarLicao(id, signal), id);

  if (erro) return <Aviso titulo="Não deu pra abrir a lição" texto={erro} voltar={rotas.trilhas} />;
  if (!dados) return <p className="licao-carregando">Abrindo a lição...</p>;
  return <Partida licao={dados.licao} inicial={dados.progresso} />;
}

function Partida({ licao, inicial }: { licao: LicaoParaJogar; inicial: ResumoDoProgresso }) {
  const exercicios = licao.exercicios.filter((e): e is Jogavel => e.tipo !== 'conversa_ia');
  const total = licao.cards.length + exercicios.length;

  const [passo, setPasso] = useState(0);
  const [resposta, setResposta] = useState<Resposta | null>(null);
  const [resultado, setResultado] = useState<Correcao | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [xpGanho, setXpGanho] = useState(0);
  const [progresso, setProgresso] = useState(inicial);
  const titulo = useRef<HTMLHeadingElement>(null);
  const mapa = generatePath(rotas.trilha, { slug: licao.unidades.secoes.trilhas.slug });

  // Leitor de tela: a cada passo, o foco vai pro título novo.
  useEffect(() => {
    if (passo > 0) titulo.current?.focus();
  }, [passo]);

  if (exercicios.length === 0) {
    const conversa = licao.exercicios.find((e) => e.tipo === 'conversa_ia');
    return conversa ? (
      <Treino nome={licao.nome} exercicio={conversa} voltar={mapa} />
    ) : (
      <Aviso titulo="Essa lição ainda tá vazia" texto="Escolhe outra no mapa." voltar={mapa} />
    );
  }

  if (passo >= total) {
    return <Fim licaoId={licao.id} acertos={acertos} total={exercicios.length} xp={xpGanho} voltar={mapa} />;
  }

  // Sem vida não dá pra responder, mas dá pra terminar de ler a correção que já está na tela.
  if (progresso.vidas === 0 && !resultado) {
    return (
      <Aviso
        titulo="Acabaram suas vidas"
        texto={
          progresso.vidas_voltam_em
            ? `Elas voltam ${quando(progresso.vidas_voltam_em)}. Enquanto isso, dá uma revisada no que você já fez.`
            : 'Elas voltam daqui a pouco.'
        }
        voltar={mapa}
      >
        <ButtonLink to={rotas.planos} variante="secundario">
          Ver planos com mais vidas
        </ButtonLink>
      </Aviso>
    );
  }

  const card = passo < licao.cards.length ? licao.cards[passo] : undefined;
  const exercicio = card === undefined ? exercicios[passo - licao.cards.length] : undefined;

  function avancar() {
    setPasso((p) => p + 1);
    setResposta(null);
    setResultado(null);
    setErroEnvio(null);
  }

  async function verificar(ex: Jogavel, r: Resposta) {
    prepararSom();
    setEnviando(true);
    setErroEnvio(null);
    try {
      const c = await api.post(
        '/banco/rpc/responder',
        { p_exercicio: ex.id, p_resposta: r, p_idempotencia: crypto.randomUUID() },
        resultadoDaResposta,
      );
      setProgresso(c);
      if ('sem_vidas' in c) return;
      setResultado(c);
      setXpGanho((x) => x + c.xp_ganho);
      if (c.acertou) {
        setAcertos((a) => a + 1);
        somDeAcerto();
      } else {
        somDeErro();
      }
    } catch (e) {
      setErroEnvio(mensagem(e));
    } finally {
      setEnviando(false);
    }
  }

  const completa = Array.isArray(resposta)
    ? exercicio?.tipo === 'ordenar' && resposta.length === exercicio.conteudo.itens.length
    : resposta !== null;

  return (
    <main className="licao">
      <div className="licao-topo">
        <ButtonLink to={mapa} variante="secundario" className="licao-sair" aria-label="Sair da lição">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </ButtonLink>
        <progress className="licao-progresso" value={passo} max={total} aria-label="Progresso da lição" />
        {progresso.vidas !== null && (
          <span className="licao-vidas" role="status" aria-label={`${String(progresso.vidas)} vidas`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.1 5.4 3.1 1.9-2 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"
                fill="currentColor"
              />
            </svg>
            {progresso.vidas}
          </span>
        )}
      </div>

      <div className="licao-corpo">
        <p className="licao-nome">{licao.nome}</p>
        {card !== undefined &&
          (FALA_DO_PAPO.test(card) ? (
            <>
              <p className="licao-instrucao">O Papo avisa</p>
              <PapoFala key={passo} grande>
                <h1 ref={titulo} tabIndex={-1}>
                  {maiuscula(card.replace(FALA_DO_PAPO, ''))}
                </h1>
              </PapoFala>
            </>
          ) : (
            <div className="licao-card" key={passo}>
              <h1 ref={titulo} tabIndex={-1}>
                {card}
              </h1>
            </div>
          ))}
        {exercicio && (
          <>
            <p className="licao-instrucao">{instrucao[exercicio.tipo]}</p>
            <PapoFala key={passo}>
              <h1 ref={titulo} tabIndex={-1} className="licao-enunciado">
                {exercicio.tipo === 'completar' ? (
                  <Lacuna enunciado={exercicio.enunciado} resposta={resposta} />
                ) : (
                  exercicio.enunciado
                )}
              </h1>
            </PapoFala>
            {exercicio.tipo === 'ordenar' ? (
              <Ordenar
                key={exercicio.id}
                itens={exercicio.conteudo.itens}
                ordem={Array.isArray(resposta) ? resposta : []}
                travado={resultado !== null || enviando}
                onChange={setResposta}
              />
            ) : (
              <Escolha
                key={exercicio.id}
                opcoes={
                  exercicio.tipo === 'completar'
                    ? exercicio.conteudo.opcoes.map((t) => ({ id: t, texto: t }))
                    : exercicio.conteudo.opcoes
                }
                escolhida={typeof resposta === 'string' ? resposta : null}
                certa={typeof resultado?.resposta === 'string' ? resultado.resposta : null}
                travado={resultado !== null || enviando}
                onChange={setResposta}
              />
            )}
          </>
        )}
      </div>

      <div className={cx('licao-rodape', resultado && (resultado.acertou ? 'certo' : 'errado'))}>
        <div aria-live="polite">
          {resultado && exercicio && (
            <div className="licao-feedback">
              <span className="licao-selo" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d={resultado.acertou ? 'M5 12.5l4.5 4.5L19 7.5' : 'M7 7l10 10M17 7 7 17'}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <strong>{resultado.acertou ? 'Mandou bem!' : 'Quase!'}</strong>
              {!resultado.acertou && <RespostaCerta exercicio={exercicio} resposta={resultado.resposta} />}
              {resultado.explicacao && <p>{resultado.explicacao}</p>}
            </div>
          )}
          {erroEnvio && (
            <p className="licao-erro" role="alert">
              {erroEnvio}
            </p>
          )}
        </div>
        {exercicio && !resultado ? (
          <button
            type="button"
            className="btn btn-primario"
            disabled={!completa || enviando}
            onClick={() => {
              if (resposta !== null) void verificar(exercicio, resposta);
            }}
          >
            {enviando ? 'Conferindo...' : 'Verificar'}
          </button>
        ) : (
          <button type="button" className="btn btn-primario" onClick={avancar}>
            Continuar
          </button>
        )}
      </div>
    </main>
  );
}

/** Cartão em que o próprio Papo fala ("O Papo avisa: ..."): vira balão dele, sem repetir o nome. */
const FALA_DO_PAPO = /^O Papo (avisa|diz|lembra|explica|ensina)\s*:\s*/;

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const instrucao: Record<Jogavel['tipo'], string> = {
  multipla_escolha: 'Escolha a resposta certa',
  completar: 'Complete a frase',
  ordenar: 'Coloque na ordem certa',
};

/** Mostra a frase com a lacuna: vazia como um tracinho, ou já com a palavra escolhida em destaque. */
function Lacuna({ enunciado, resposta }: { enunciado: string; resposta: Resposta | null }) {
  const [antes, depois] = enunciado.split('___');
  if (depois === undefined) return enunciado;
  return (
    <>
      {antes}
      <span className={cx('licao-lacuna', typeof resposta === 'string' && 'cheia')}>
        {typeof resposta === 'string' ? resposta : <span className="sr-only">lacuna</span>}
      </span>
      {depois}
    </>
  );
}

interface Opcao {
  id: string;
  texto: string;
}

function Escolha(props: {
  opcoes: Opcao[];
  escolhida: string | null;
  /** Depois de conferir: a certa acende em verde e a escolhida errada em vermelho. */
  certa?: string | null;
  travado: boolean;
  onChange: (id: string) => void;
}) {
  const { opcoes, travado, onChange, certa } = props;
  // Atalho de jogo no teclado: 1, 2, 3... escolhe a opção (fora de campos de texto).
  useEffect(() => {
    if (travado) return;
    const tecla = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as HTMLElement).closest('input[type=text], textarea')
      )
        return;
      const o = opcoes[Number(e.key) - 1];
      if (o) onChange(o.id);
    };
    addEventListener('keydown', tecla);
    return () => {
      removeEventListener('keydown', tecla);
    };
  }, [opcoes, travado, onChange]);
  return (
    <fieldset className="licao-opcoes" disabled={props.travado}>
      <legend className="sr-only">Escolha uma resposta</legend>
      {props.opcoes.map((o, i) => (
        <label
          key={o.id}
          className={cx(
            'licao-opcao',
            props.escolhida === o.id && 'escolhida',
            certa && (o.id === certa ? 'certa' : props.escolhida === o.id && 'errada'),
          )}
        >
          <span className="licao-tecla" aria-hidden="true">
            {i + 1}
          </span>
          <input
            type="radio"
            name="resposta"
            value={o.id}
            checked={props.escolhida === o.id}
            onChange={() => {
              props.onChange(o.id);
            }}
          />
          {o.texto}
        </label>
      ))}
    </fieldset>
  );
}

/** Toca nos itens na ordem certa. Tocar num item já posto tira ele da fila. */
function Ordenar(props: {
  itens: Opcao[];
  ordem: string[];
  travado: boolean;
  onChange: (ids: string[]) => void;
}) {
  const texto = (id: string) => props.itens.find((i) => i.id === id)?.texto;
  return (
    <div className="licao-ordenar">
      <ol className="licao-fila" aria-label="Sua ordem">
        {props.ordem.map((id) => (
          <li key={id}>
            <button
              type="button"
              className="licao-chip"
              disabled={props.travado}
              onClick={() => {
                props.onChange(props.ordem.filter((x) => x !== id));
              }}
            >
              {texto(id)}
            </button>
          </li>
        ))}
      </ol>
      <div className="licao-banco" role="group" aria-label="Itens pra ordenar">
        {props.itens.map((i) =>
          // O item usado deixa a marca do lugar, pra peça não "pular" no banco.
          props.ordem.includes(i.id) ? (
            <span key={i.id} className="licao-chip vazio" aria-hidden="true">
              {i.texto}
            </span>
          ) : (
            <button
              key={i.id}
              type="button"
              className="licao-chip"
              disabled={props.travado}
              onClick={() => {
                props.onChange([...props.ordem, i.id]);
              }}
            >
              {i.texto}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

function RespostaCerta({ exercicio, resposta }: { exercicio: Jogavel; resposta: Resposta }) {
  if (exercicio.tipo === 'completar') return <p>Resposta certa: {String(resposta)}</p>;
  const lista = exercicio.tipo === 'ordenar' ? exercicio.conteudo.itens : exercicio.conteudo.opcoes;
  const textos = (Array.isArray(resposta) ? resposta : [resposta]).map(
    (id) => lista.find((o) => o.id === id)?.texto ?? id,
  );
  if (textos.length === 1) return <p>Resposta certa: {textos[0]}</p>;
  return (
    <>
      <p>Ordem certa:</p>
      <ol>
        {textos.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
    </>
  );
}

const licaoConcluida = resumoDoProgresso.extend({ conquistas_novas: conquistasNovas.default([]) });
type LicaoConcluida = z.infer<typeof licaoConcluida>;

/** Fim da lição: marca como feita no banco (que conta o dia da sequência) e mostra o saldo. */
function Fim(props: { licaoId: string; acertos: number; total: number; xp: number; voltar: string }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const pedido = useRef<Promise<LicaoConcluida> | null>(null);
  const [resumo, setResumo] = useState<LicaoConcluida | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { licaoId } = props;

  useEffect(() => {
    titulo.current?.focus();
    // StrictMode roda o efeito duas vezes: o mesmo pedido serve pras duas.
    pedido.current ??= api.post('/banco/rpc/concluir_licao', { p_licao: licaoId }, licaoConcluida);
    let ativo = true;
    pedido.current.then(
      (r) => {
        if (!ativo) return;
        setResumo(r);
        somDeFim();
      },
      (e: unknown) => {
        if (ativo) setErro(mensagem(e));
      },
    );
    return () => {
      ativo = false;
    };
  }, [licaoId]);

  const dias = resumo?.sequencia === 1 ? '1 dia' : `${String(resumo?.sequencia ?? 0)} dias`;
  return (
    <Aviso
      titulo="Lição concluída!"
      texto={`Você acertou ${String(props.acertos)} de ${String(props.total)} e ganhou ${String(props.xp)} XP.`}
      tituloRef={titulo}
      voltar={props.voltar}
      comemora
    >
      <ul className="licao-placar">
        <li className="xp">
          <span>XP ganho</span>
          <strong>{props.xp}</strong>
        </li>
        <li className="acerto">
          <span>Acertos</span>
          <strong>{Math.round((props.acertos / Math.max(1, props.total)) * 100)}%</strong>
        </li>
        {resumo && (
          <li className="fogo">
            <span>Sequência</span>
            <strong>{dias}</strong>
          </li>
        )}
      </ul>
      {resumo && <p className="sr-only">Sequência: {dias} de corre</p>}
      {resumo?.conquistas_novas.map((c) => (
        <p key={c.id} className="licao-conquista" role="status">
          Conquista nova: <strong>{c.nome}</strong>. Ganhou {c.moedas} de comissão.
        </p>
      ))}
      {resumo && eMarco(resumo.sequencia) && (
        <div className="licao-marco">
          <p className="licao-conquista" role="status">
            {resumo.sequencia} dias de corre! Bora mostrar pra galera?
          </p>
          <Compartilhar dias={resumo.sequencia} />
        </div>
      )}
      {erro && (
        <p className="licao-erro" role="alert">
          Não deu pra salvar a lição: {erro}
        </p>
      )}
    </Aviso>
  );
}
