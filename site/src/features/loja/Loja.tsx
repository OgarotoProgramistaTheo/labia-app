import { useState } from 'react';
import { Link } from 'react-router';
import { PapoFala } from '@/features/licao/Papo';
import { mensagem } from '@/features/licao/mensagem';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { useCasca } from '@/layouts/contextoDaCasca';
import { rotas } from '@/routes/paths';
import { resumoDoProgresso, type ResumoDoProgresso } from '@/schemas/progresso';
import { api } from '@/services/http/api';

/** Os preços aqui são só pra mostrar: quem cobra é o banco (public.comprar). */
const ITENS = [
  {
    id: 'vidas',
    nome: 'Vidas cheias',
    texto: 'Enche suas vidas na hora, sem esperar elas voltarem.',
    preco: 50,
  },
  {
    id: 'protetor',
    nome: 'Protetor de corre',
    texto: 'Salva seus dias de corre se você ficar um dia sem estudar. Dá pra guardar até 2.',
    preco: 100,
  },
] as const;

function motivoDeBloqueio(item: (typeof ITENS)[number]['id'], p: ResumoDoProgresso): string | null {
  if (item === 'vidas' && p.vidas === null) return 'Seu plano tem vidas infinitas';
  if (item === 'vidas' && p.vidas_voltam_em === null) return 'Suas vidas já estão cheias';
  if (item === 'protetor' && p.protetores >= 2) return 'Você já tem 2 guardados';
  return null;
}

/** Loja: troca comissão (ganha nas missões do dia) por vidas ou protetor de corre. */
export function Loja() {
  useTituloDaPagina('Loja');
  const { progresso, mudarProgresso } = useCasca();
  const [comprando, setComprando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  async function comprar(item: (typeof ITENS)[number]) {
    setComprando(item.id);
    setAviso(null);
    try {
      mudarProgresso(await api.post('/banco/rpc/comprar', { p_item: item.id }, resumoDoProgresso));
      setAviso({ ok: true, texto: `Pronto! ${item.nome} é seu.` });
    } catch (e) {
      setAviso({ ok: false, texto: mensagem(e) });
    } finally {
      setComprando(null);
    }
  }

  return (
    <main className="app-tela">
      <div className="app-corpo">
        <h1 className="app-titulo">Loja</h1>
        <PapoFala>
          <p className="planos-fala">
            {progresso
              ? `Você tem ${String(progresso.moedas)} de comissão. Completa as missões do dia pra ganhar mais.`
              : 'Carregando sua comissão...'}
          </p>
        </PapoFala>

        <ul className="loja-lista">
          {ITENS.map((item) => {
            const bloqueio = progresso ? motivoDeBloqueio(item.id, progresso) : 'Carregando...';
            const falta = progresso ? item.preco - progresso.moedas : 0;
            const motivo = bloqueio ?? (falta > 0 ? `Faltam ${String(falta)} de comissão` : null);
            return (
              <li key={item.id} className="loja-item">
                <div>
                  <h2>{item.nome}</h2>
                  <p>{item.texto}</p>
                  {item.id === 'protetor' && progresso && (
                    <p className="loja-tem">Você tem {progresso.protetores} guardado(s).</p>
                  )}
                </div>
                <button
                  type="button"
                  className="loja-comprar"
                  disabled={motivo !== null || comprando !== null}
                  onClick={() => void comprar(item)}
                >
                  {comprando === item.id ? 'Comprando...' : `${String(item.preco)} de comissão`}
                </button>
                {motivo && <small className="loja-motivo">{motivo}</small>}
              </li>
            );
          })}
        </ul>
        {aviso && (
          <p className={aviso.ok ? 'perfil-aviso ok' : 'perfil-aviso'} role={aviso.ok ? 'status' : 'alert'}>
            {aviso.texto}
          </p>
        )}

        <Link className="loja-planos" to={rotas.planos}>
          <strong>Quer mais vidas todo dia?</strong>
          <span>Ver os planos</span>
        </Link>
      </div>
    </main>
  );
}
