import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';
import { Estado } from '@/features/trilha/Trilhas';
import { mensagem } from '@/features/licao/mensagem';
import { PapoFala } from '@/features/licao/Papo';
import { useCarregar } from '@/hooks/useCarregar';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { assinatura, linkDoStripe, type Periodo, type Plano } from '@/schemas/assinatura';
import { api } from '@/services/http/api';
import { cx } from '@/utils/cx';

/**
 * Planos e assinatura. Preço e limites: 00-ideia-base.md, seção 7 (os mesmos preços cadastrados no Stripe).
 * Assinar abre o pagamento do Stripe; o plano só muda quando o Stripe avisa o servidor (webhook).
 * Só entra aqui o que já funciona de verdade no app (vidas e treinos), nada de promessa futura.
 */
type Pago = Exclude<Plano, 'gratis'>;
interface Info {
  nome: string;
  mensal: number;
  anual: number;
  itens: string[];
}

const PLANOS: Record<Plano, Info> = {
  gratis: {
    nome: 'Grátis',
    mensal: 0,
    anual: 0,
    itens: ['Todas as lições', '5 vidas, que voltam juntas em 24h', '2 treinos com IA por dia'],
  },
  corre: {
    nome: 'Corre',
    mensal: 9.9,
    anual: 79.9,
    itens: ['Tudo do Grátis', '15 vidas, 1 volta a cada 5h', '5 treinos com IA por dia'],
  },
  labia: {
    nome: 'Lábia',
    mensal: 19.9,
    anual: 149.9,
    itens: ['Tudo do Corre', '30 vidas, 1 volta a cada 2h', '20 treinos com IA por dia'],
  },
  fechador: {
    nome: 'Fechador',
    mensal: 39.9,
    anual: 299.9,
    itens: ['Tudo do Lábia', 'Vidas infinitas', 'Até 60 treinos com IA por dia'],
  },
};
const ORDEM: Plano[] = ['gratis', 'corre', 'labia', 'fechador'];
const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const buscarAssinatura = async (signal: AbortSignal) =>
  (
    await api.get('/banco/assinaturas?select=plano,periodo,status,renova_em', z.array(assinatura), { signal })
  )[0] ?? null;

export function Planos() {
  useTituloDaPagina('Planos');
  const [busca] = useSearchParams();
  const voltouDoPagamento = busca.get('pronto') === '1';
  // Depois de pagar, o webhook pode levar uns segundos: busca de novo algumas vezes até o plano mudar.
  const [tentativa, setTentativa] = useState(0);
  const { dados: atual, erro } = useCarregar(buscarAssinatura, `assinatura-${String(tentativa)}`);
  const [periodo, setPeriodo] = useState<Periodo>('mensal');
  const [abrindo, setAbrindo] = useState<Plano | 'portal' | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  // Clique rápido no "Assinar": liga a função do servidor e abre a conexão com o Stripe enquanto a pessoa lê.
  useEffect(() => {
    void api
      .post('/assinatura', { acao: 'aquecer' }, z.object({ ok: z.literal(true) }))
      .catch(() => undefined);
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = 'https://checkout.stripe.com';
    document.head.append(link);
    return () => {
      link.remove();
    };
  }, []);

  const pago =
    atual && atual.plano !== 'gratis' && atual.status !== 'cancelada' && atual.status !== 'expirada';
  const esperandoPlano = voltouDoPagamento && atual !== undefined && !pago && tentativa < 10;
  useEffect(() => {
    if (!esperandoPlano) return;
    const t = setTimeout(() => {
      setTentativa((n) => n + 1);
    }, 3000);
    return () => {
      clearTimeout(t);
    };
  }, [esperandoPlano, tentativa]);

  async function irPro(acao: Pago | 'portal') {
    setAbrindo(acao);
    setErroAcao(null);
    try {
      const corpo = acao === 'portal' ? { acao } : { acao: 'checkout', plano: acao, periodo };
      const { url } = await api.post('/assinatura', corpo, linkDoStripe);
      window.location.assign(url);
    } catch (e) {
      setErroAcao(mensagem(e));
      setAbrindo(null);
    }
  }

  const meuPlano: Plano = pago ? atual.plano : 'gratis';
  return (
    <main className="app-tela planos">
      <div className="app-corpo">
        <h1 className="app-titulo">Planos</h1>
        <PapoFala>
          <p className="planos-fala">
            {pago
              ? `Você tá no ${PLANOS[atual.plano].nome}. Bora vender!`
              : 'Quer mais vidas e mais treino com cliente? Escolhe um plano e cancela quando quiser.'}
          </p>
        </PapoFala>

        {voltouDoPagamento && (
          <p className={cx('planos-aviso', pago && 'ok')} role="status">
            {pago
              ? `Pronto! Seu plano ${PLANOS[atual.plano].nome} já tá valendo.`
              : esperandoPlano
                ? 'Recebemos seu pagamento. Esperando o Stripe confirmar...'
                : 'Seu plano ainda não foi confirmado. Se pagou por Pix ou boleto, pode levar um pouco. Recarrega a página daqui a pouco.'}
          </p>
        )}
        {atual?.status === 'em_atraso' && (
          <p className="planos-aviso" role="status">
            O último pagamento não passou. Atualiza o cartão em "Gerenciar assinatura" pra não perder o plano.
          </p>
        )}

        <Estado erro={erro} carregando={atual === undefined} />
        {atual !== undefined && (
          <>
            {pago ? (
              <div className="planos-gerenciar">
                <p>
                  Plano {PLANOS[atual.plano].nome}
                  {atual.periodo === 'anual' ? ' anual' : ' mensal'}
                  {atual.renova_em && `, renova em ${new Date(atual.renova_em).toLocaleDateString('pt-BR')}`}.
                </p>
                <button
                  type="button"
                  className="btn btn-primario"
                  disabled={abrindo !== null}
                  onClick={() => void irPro('portal')}
                >
                  {abrindo === 'portal' ? 'Abrindo...' : 'Gerenciar assinatura'}
                </button>
                <p className="planos-nota">Trocar de plano, mudar o cartão ou cancelar.</p>
              </div>
            ) : (
              <fieldset className="planos-periodo">
                <legend className="sr-only">Cobrança</legend>
                {(['mensal', 'anual'] as const).map((p) => (
                  <label key={p} className={cx(periodo === p && 'ativo')}>
                    <input
                      type="radio"
                      name="periodo"
                      value={p}
                      checked={periodo === p}
                      onChange={() => {
                        setPeriodo(p);
                      }}
                    />
                    {p === 'mensal' ? 'Mensal' : 'Anual'}
                  </label>
                ))}
              </fieldset>
            )}

            {erroAcao && (
              <p className="licao-erro" role="alert">
                {erroAcao}
              </p>
            )}

            <ul className="planos-lista">
              {ORDEM.map((p) => {
                const info = PLANOS[p];
                const preco = periodo === 'anual' ? info.anual : info.mensal;
                return (
                  <li key={p} className={cx('plano-card', p, meuPlano === p && 'meu')}>
                    <h2>{info.nome}</h2>
                    {meuPlano === p && <span className="plano-selo">Seu plano</span>}
                    <p className="plano-preco">
                      {p === 'gratis' ? (
                        <strong>R$ 0</strong>
                      ) : (
                        <>
                          <strong>{reais(preco)}</strong>
                          <span>{periodo === 'anual' ? ' por ano' : ' por mês'}</span>
                        </>
                      )}
                    </p>
                    {p !== 'gratis' && periodo === 'anual' && (
                      <p className="plano-equivale">Sai {reais(info.anual / 12)} por mês</p>
                    )}
                    <ul className="plano-itens">
                      {info.itens.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                    {p !== 'gratis' && !pago && (
                      <button
                        type="button"
                        className="btn btn-primario"
                        disabled={abrindo !== null}
                        onClick={() => void irPro(p)}
                      >
                        {abrindo === p ? 'Abrindo o pagamento...' : `Assinar ${info.nome}`}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="planos-nota">
              Pagamento seguro pelo Stripe. Cancela quando quiser e o plano vale até o fim do período pago.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
