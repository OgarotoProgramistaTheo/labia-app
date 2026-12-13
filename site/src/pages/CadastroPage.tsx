import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { marcarAceite, registrarAceite } from '@/features/auth/aceite';
import { entrar, pedirCodigo } from '@/features/auth/sessao';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { ApiError } from '@/services/http/apiClient';

const mensagem = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Deu ruim aqui. Tenta de novo daqui a pouco.';

/**
 * Criar conta: aceite dos Termos e da idade (16+) primeiro, depois Google ou código no e-mail.
 * ?concluir=1: já entrou (ex.: pelo Google) mas ainda não aceitou. O banco só deixa jogar com o aceite.
 */
export function CadastroPage() {
  useTituloDaPagina('Criar conta');
  const navegar = useNavigate();
  const [busca] = useSearchParams();
  const concluir = busca.has('concluir');
  const [aceitou, setAceitou] = useState(false);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [etapa, setEtapa] = useState<'email' | 'codigo'>('email');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function tentar(evento: SyntheticEvent, acao: () => Promise<unknown>) {
    evento.preventDefault();
    if (!aceitou) {
      setErro('Marca a caixinha dos Termos pra continuar.');
      return;
    }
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

  const comecar = async () => {
    await registrarAceite();
    await navegar(rotas.trilhas, { replace: true });
  };

  const caixinha = (
    <label className="cadastro-aceite">
      <input
        type="checkbox"
        checked={aceitou}
        onChange={(e) => {
          setAceitou(e.target.checked);
          setErro(null);
        }}
      />
      <span>
        Tenho 16 anos ou mais e li os <Link to={rotas.termos}>Termos de Uso</Link> e a{' '}
        <Link to={rotas.privacidade}>Política de Privacidade</Link>.
      </span>
    </label>
  );

  return (
    <section className="pagina-simples" aria-labelledby="titulo-pagina">
      <div className="container">
        <svg viewBox="0 -10 300 325" aria-hidden="true">
          <use href="#papo-inteiro" />
        </svg>
        <h1 id="titulo-pagina">
          {concluir ? 'Falta só um passo' : etapa === 'codigo' ? 'Confere seu e-mail' : 'Cria sua conta'}
        </h1>
        <p>
          {concluir
            ? 'Confirma aqui embaixo e já cai na primeira lição.'
            : etapa === 'codigo'
              ? `Mandamos um código pra ${email}. Digita ele aqui. Às vezes cai no spam.`
              : 'É de graça e leva 10 segundos. Sem senha.'}
        </p>
        {erro && (
          <p className="form-erro" role="alert">
            {erro}
          </p>
        )}

        {concluir && (
          <form className="form-entrar" onSubmit={(e) => void tentar(e, comecar)}>
            {caixinha}
            <button type="submit" className="btn btn-primario" disabled={enviando}>
              {enviando ? 'Só um instante...' : 'Aceitar e começar'}
            </button>
          </form>
        )}

        {!concluir && etapa === 'email' && (
          <form
            className="form-entrar"
            onSubmit={(e) =>
              void tentar(e, async () => {
                await pedirCodigo(email, true);
                setEtapa('codigo');
              })
            }
          >
            {caixinha}
            {/* Navegação de página inteira: o vai e volta com o Google passa pelo servidor. */}
            <a
              className="btn btn-google"
              href="/api/sessao/google"
              onClick={(e) => {
                if (!aceitou) {
                  e.preventDefault();
                  setErro('Marca a caixinha dos Termos pra continuar.');
                  return;
                }
                marcarAceite();
              }}
            >
              Continuar com Google
            </a>
            <p className="cadastro-ou">ou com seu e-mail</p>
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
            <Link className="link-entrar" to={rotas.entrar}>
              Já tenho conta
            </Link>
          </form>
        )}

        {!concluir && etapa === 'codigo' && (
          <form
            className="form-entrar"
            onSubmit={(e) =>
              void tentar(e, async () => {
                await entrar({ email, codigo });
                await comecar();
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
        )}
      </div>
    </section>
  );
}
