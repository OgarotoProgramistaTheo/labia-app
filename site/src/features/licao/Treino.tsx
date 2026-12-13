import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import type { Exercicio } from '@/schemas/catalogo';
import {
  avaliacaoDoTreino,
  conversaDoTreino,
  treinoAberto,
  type AvaliacaoDoTreino,
  type FalaDoTreino,
} from '@/schemas/ia';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';
import { Aviso } from './Aviso';
import { mensagem } from './mensagem';
import { PapoFala } from './Papo';
import { prepararSom, somDeErro, somDeFim } from './sons';

/**
 * Treino com IA: conversa com um cliente fictício e, no fim, nota de 0 a 10.
 * Quem responde, guarda a conversa, conta o limite do dia e dá o XP é o servidor (/api/treino).
 */

type Conversa = Extract<Exercicio, { tipo: 'conversa_ia' }>;
const MAX_TEXTO = 500;
const MAX_FALAS = 6;
const nota = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function Treino({ nome, exercicio, voltar }: { nome: string; exercicio: Conversa; voltar: string }) {
  const [treinoId, setTreinoId] = useState<string | null>(null);
  const [mensagens, setMensagens] = useState<FalaDoTreino[]>([]);
  const [restam, setRestam] = useState(0);
  const [texto, setTexto] = useState('');
  const [esperando, setEsperando] = useState<'comecar' | 'falar' | 'nota' | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [avaliacao, setAvaliacao] = useState<AvaliacaoDoTreino | null>(null);
  const fim = useRef<HTMLLIElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  // Leitor de tela: a nota chega com o foco no título.
  useEffect(() => {
    if (avaliacao) titulo.current?.focus();
  }, [avaliacao]);

  // Última fala sempre à vista.
  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [mensagens, esperando]);

  async function pedir<T>(etapa: 'comecar' | 'falar' | 'nota', acao: () => Promise<T>) {
    prepararSom();
    setEsperando(etapa);
    setErro(null);
    try {
      return await acao();
    } catch (e) {
      setErro(mensagem(e));
      return undefined;
    } finally {
      setEsperando(null);
    }
  }

  async function comecar() {
    const r = await pedir('comecar', () =>
      api.post('/treino', { acao: 'comecar', exercicio_id: exercicio.id }, treinoAberto),
    );
    if (!r) return;
    setTreinoId(r.treino_id);
    setMensagens(r.mensagens);
    setRestam(r.restam);
  }

  async function falar(evento: SyntheticEvent) {
    evento.preventDefault();
    const fala = texto.trim();
    if (!treinoId || !fala) return;
    const r = await pedir('falar', () =>
      api.post('/treino', { acao: 'falar', treino_id: treinoId, texto: fala }, conversaDoTreino),
    );
    if (!r) return;
    setMensagens(r.mensagens);
    setRestam(r.restam);
    setTexto('');
  }

  async function verNota() {
    if (!treinoId) return;
    const r = await pedir('nota', () =>
      api.post('/treino', { acao: 'encerrar', treino_id: treinoId }, avaliacaoDoTreino),
    );
    if (!r) return;
    setAvaliacao(r);
    if (r.aprovado) somDeFim();
    else somDeErro();
  }

  if (avaliacao) {
    return (
      <Aviso
        titulo={`Nota ${nota(avaliacao.nota)}`}
        texto={
          avaliacao.aprovado
            ? `Passou no treino${avaliacao.xp_ganho > 0 ? ` e ganhou ${String(avaliacao.xp_ganho)} XP` : ''}.`
            : 'Pra passar precisa de 7. Dá uma olhada nas dicas e tenta de novo.'
        }
        tituloRef={titulo}
        voltar={voltar}
        comemora={avaliacao.aprovado}
      >
        <Lista titulo="O que você mandou bem" itens={avaliacao.acertos} tom="bom" />
        <Lista titulo="Pra melhorar" itens={avaliacao.melhorar} tom="melhorar" />
      </Aviso>
    );
  }

  const falou = mensagens.some((m) => m.de === 'aluno');
  return (
    <main className="licao treino">
      <div className="licao-topo">
        <ButtonLink to={voltar} variante="secundario" className="licao-sair" aria-label="Sair do treino">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </ButtonLink>
        {/* Barra enche a cada fala, como o progresso da lição. */}
        <progress
          className="licao-progresso"
          max={MAX_FALAS}
          value={treinoId ? MAX_FALAS - restam : 0}
          aria-label="Falas usadas"
        />
      </div>

      <div className="licao-corpo">
        <p className="licao-nome">{nome}</p>
        {!treinoId ? (
          <>
            <p className="licao-instrucao">Treino com cliente</p>
            <PapoFala grande>
              <h1 ref={titulo} tabIndex={-1}>
                {exercicio.enunciado}
              </h1>
            </PapoFala>
            <div className="licao-card treino-intro">
              <h2>Seu objetivo</h2>
              <p className="treino-objetivo">{exercicio.conteudo.objetivo}</p>
              <p className="treino-dica">
                Você tem até {MAX_FALAS} falas. Escreve como falaria com um cliente de verdade.
              </p>
            </div>
          </>
        ) : (
          <ol className="treino-conversa" aria-label="Conversa" aria-live="polite">
            {mensagens.map((m, i) => (
              <li key={i} className={cx('treino-linha', m.de)}>
                {m.de === 'cliente' && <Cliente />}
                <p className="treino-fala">
                  <span className="sr-only">{m.de === 'aluno' ? 'Você: ' : 'Cliente: '}</span>
                  {m.texto}
                </p>
              </li>
            ))}
            {esperando === 'falar' && (
              <li className="treino-linha aluno pendente" aria-hidden="true">
                <p className="treino-fala">{texto.trim()}</p>
              </li>
            )}
            {esperando === 'falar' && (
              <li className="treino-linha cliente">
                <Cliente />
                <p className="treino-fala treino-digitando">
                  <span className="sr-only">O cliente está digitando...</span>
                  <i aria-hidden="true" />
                  <i aria-hidden="true" />
                  <i aria-hidden="true" />
                </p>
              </li>
            )}
            <li ref={fim} aria-hidden="true" className="treino-ancora" />
          </ol>
        )}
      </div>

      <div className="licao-rodape treino-rodape">
        {erro && (
          <p className="licao-erro" role="alert">
            {erro}
          </p>
        )}
        {!treinoId ? (
          <button
            type="button"
            className="btn btn-primario"
            disabled={esperando !== null}
            onClick={() => void comecar()}
          >
            {esperando === 'comecar' ? 'Chamando o cliente...' : 'Começar treino'}
          </button>
        ) : (
          <>
            {restam > 0 && (
              <form className="treino-form" onSubmit={(e) => void falar(e)}>
                <label className="sr-only" htmlFor="treino-texto">
                  Sua mensagem pro cliente
                </label>
                <textarea
                  id="treino-texto"
                  value={texto}
                  maxLength={MAX_TEXTO}
                  rows={2}
                  placeholder="Escreve sua mensagem..."
                  disabled={esperando !== null}
                  onChange={(e) => {
                    setTexto(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    // Enter manda, Shift+Enter pula linha (igual app de mensagem).
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-primario"
                  disabled={esperando !== null || !texto.trim()}
                >
                  Mandar
                </button>
              </form>
            )}
            <div className="treino-acoes">
              <span>{restam === 1 ? 'Resta 1 fala' : `Restam ${String(restam)} falas`}</span>
              <button
                type="button"
                className={cx('btn', restam === 0 ? 'btn-primario' : 'treino-encerrar')}
                disabled={!falou || esperando !== null}
                onClick={() => void verNota()}
              >
                {esperando === 'nota' ? 'Avaliando...' : 'Encerrar e ver nota'}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

/** Rostinho do cliente fictício ao lado das falas dele. */
function Cliente() {
  return (
    <svg className="treino-cliente" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2f7bff" />
      <circle cx="20" cy="16" r="7" fill="#cfe0ff" />
      <path d="M8 34c2-7 7-10 12-10s10 3 12 10" fill="#cfe0ff" />
    </svg>
  );
}

function Lista({ titulo, itens, tom }: { titulo: string; itens: string[]; tom: 'bom' | 'melhorar' }) {
  if (itens.length === 0) return null;
  return (
    <section className={cx('treino-lista', tom)}>
      <h2>{titulo}</h2>
      <ul>
        {itens.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </section>
  );
}
