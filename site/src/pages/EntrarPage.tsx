import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { destinoSeguro, entrar, pedirCodigo } from '@/features/auth/sessao';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { ApiError } from '@/services/http/apiClient';

const mensagem = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Deu ruim aqui. Tenta de novo daqui a pouco.';

/**
 * Login sem senha: a pessoa recebe um código no e-mail e digita aqui mesmo, no navegador ou no app
 * em que pediu. O convite do painel ainda volta com o token no "#", que vai direto pro servidor e some da barra.
 * Só entra quem já tem conta. Conta nova nasce em /cadastro, com o aceite dos Termos e da idade.
 */
export function EntrarPage() {
  useTituloDaPagina('Entrar');
  const navegar = useNavigate();
  const { hash } = useLocation();
  const [busca] = useSearchParams();
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [etapa, setEtapa] = useState<'email' | 'codigo' | 'entrando'>(() =>
    hash.includes('refresh_token=') ? 'entrando' : 'email',
  );
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(() =>
    busca.get('erro') === 'google'
      ? 'Não deu pra entrar com o Google. Tenta de novo ou usa o código no e-mail.'
      : hash.includes('error') || busca.has('error')
        ? 'Esse link venceu ou já foi usado. Pede um código.'
        : null,
  );
  const jaUsou = useRef(false);
  const irPraDentro = () => navegar(destinoSeguro(busca.get('volta'), rotas.trilhas), { replace: true });

  // Chegou pelo convite: troca o token por sessão e tira ele da barra de endereço na hora.
  useEffect(() => {
    const token = new URLSearchParams(hash.slice(1)).get('refresh_token');
    if (!token || jaUsou.current) return;
    jaUsou.current = true;
    window.history.replaceState(null, '', window.location.pathname);
    entrar({ refresh_token: token }).then(
      () => void navegar(rotas.trilhas, { replace: true }),
      (e: unknown) => {
        setErro(mensagem(e));
        setEtapa('email');
      },
    );
  }, [hash, navegar]);

  async function tentar(evento: SyntheticEvent, acao: () => Promise<unknown>) {
    evento.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      await acao();
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setEnviando(false);
    }
  }

  const titulo = { email: 'Entra na Lábia', codigo: 'Confere seu e-mail', entrando: 'Entrando...' }[etapa];
  const texto = {
    email: 'Sem senha: a gente manda um código pro seu e-mail.',
    codigo: `Se esse e-mail tiver conta, chegou um código em ${email}. Digita ele aqui. Pode levar um minutinho e às vezes cai no spam.`,
    entrando: 'Só um instante, tô abrindo sua conta.',
  }[etapa];

  return (
    <section className="pagina-simples" aria-labelledby="titulo-pagina">
      <div className="container">
        <svg viewBox="0 -10 300 325" aria-hidden="true">
          <use href="#papo-inteiro" />
        </svg>
        <h1 id="titulo-pagina">{titulo}</h1>
        <p>{texto}</p>
        {erro && (
          <p className="form-erro" role="alert">
            {erro}
          </p>
        )}
        {etapa === 'email' && (
          <form
            className="form-entrar"
            onSubmit={(e) =>
              void tentar(e, async () => {
                await pedirCodigo(email);
                setCodigo('');
                setEtapa('codigo');
              })
            }
          >
            <label>
              Seu e-mail
              <input
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
              />
            </label>
            <button type="submit" className="btn btn-primario" disabled={enviando}>
              {enviando ? 'Só um instante...' : 'Mandar código'}
            </button>
            {/* Link comum (não fetch): o vai e volta com o Google é navegação de página inteira. */}
            <a className="btn btn-google" href="/api/sessao/google">
              Entrar com Google
            </a>
            <Link className="link-entrar" to={rotas.cadastro}>
              Ainda não tem conta? Cria aqui
            </Link>
          </form>
        )}
        {etapa === 'codigo' && (
          <>
            <form
              className="form-entrar"
              onSubmit={(e) =>
                void tentar(e, async () => {
                  await entrar({ email, codigo });
                  await irPraDentro();
                })
              }
            >
              <label>
                Código do e-mail
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6,10}"
                  required
                  maxLength={10}
                  value={codigo}
                  onChange={(e) => {
                    setCodigo(e.target.value.replace(/\D/g, ''));
                  }}
                />
              </label>
              <button type="submit" className="btn btn-primario" disabled={enviando}>
                {enviando ? 'Só um instante...' : 'Entrar'}
              </button>
            </form>
            <button
              type="button"
              className="link-entrar"
              onClick={() => {
                setErro(null);
                setEtapa('email');
              }}
            >
              Trocar e-mail ou pedir outro código
            </button>
          </>
        )}
      </div>
    </section>
  );
}
