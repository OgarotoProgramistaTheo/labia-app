import { useEffect, useRef, useState } from 'react';
import { PapoFala } from '@/features/licao/Papo';
import { mensagem } from '@/features/licao/mensagem';
import {
  ativarAvisos,
  estaInstalado,
  instalarDireto,
  podeInstalarDireto,
  qualAparelho,
  temAvisos,
  type Aparelho,
} from './aparelho';

const FECHADO = 'labia_aviso_papo';

/** Toda vez que a pessoa entra: celular sem o app na tela de início, ou avisos ainda não ativados. */
function precisaMostrar(aparelho: Aparelho): boolean {
  try {
    if (sessionStorage.getItem(FECHADO)) return false;
  } catch {
    // Navegação privada sem sessionStorage: mostra mesmo.
  }
  if (aparelho !== 'computador' && !estaInstalado()) return true;
  return temAvisos() && Notification.permission === 'default';
}

type Etapa = 'convite' | 'passos' | 'instalado' | 'ativado' | 'bloqueado';

function lembrarFechado() {
  try {
    sessionStorage.setItem(FECHADO, '1');
  } catch {
    // Sem sessionStorage: só fecha agora.
  }
}

/** "O Papo quer te avisar": chama pra pôr o app na tela de início e ligar os avisos. */
export function AvisoDoPapo() {
  const [aparelho] = useState(qualAparelho);
  const [aberto, setAberto] = useState(() => precisaMostrar(aparelho));
  const [etapa, setEtapa] = useState<Etapa>('convite');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const fechar = () => {
    lembrarFechado();
    setAberto(false);
  };

  const noCelularSemApp = aparelho !== 'computador' && !estaInstalado();
  const podeAtivar = temAvisos() && (aparelho !== 'iphone' || estaInstalado());

  useEffect(() => {
    if (aberto) titulo.current?.focus();
  }, [aberto, etapa]);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [aberto]);

  if (!aberto) return null;

  async function adicionar() {
    if (aparelho === 'android' && podeInstalarDireto()) {
      setEtapa((await instalarDireto()) ? 'instalado' : 'passos');
      return;
    }
    setEtapa('passos');
  }

  async function ativar() {
    setOcupado(true);
    setErro(null);
    try {
      const permissao = await ativarAvisos();
      setEtapa(permissao === 'granted' ? 'ativado' : 'bloqueado');
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setOcupado(false);
    }
  }

  const textos: Record<Etapa, { titulo: string; fala: string }> = {
    convite: noCelularSemApp
      ? {
          titulo: 'O Papo quer te avisar',
          fala: 'Põe a Lábia na tela de início do seu celular. Ela vira app, abre num toque e eu te lembro da lição do dia.',
        }
      : {
          titulo: 'O Papo quer te avisar',
          fala: 'Deixa eu te lembrar da lição do dia? Aviso de manhã, à tarde e à noite, e paro de chamar quando você já estudou.',
        },
    passos: { titulo: 'Põe a Lábia na tela de início', fala: 'Leva uns 10 segundos. Segue comigo:' },
    instalado: {
      titulo: 'Pronto, virou app!',
      fala: 'Agora abre a Lábia pelo ícone novo na tela de início e ativa os avisos por lá.',
    },
    ativado: { titulo: 'Combinado!', fala: 'Vou te avisar da lição do dia. Pode deixar comigo.' },
    bloqueado: {
      titulo: 'Os avisos estão bloqueados',
      fala: 'Pra eu conseguir te avisar, libera as notificações da Lábia nas configurações do navegador ou do celular.',
    },
  };
  const { titulo: textoTitulo, fala } = textos[etapa];

  return (
    <section className="aviso-papo" role="dialog" aria-labelledby="aviso-papo-titulo">
      <button type="button" className="aviso-papo-fechar" onClick={fechar} aria-label="Fechar aviso">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
      <h2 id="aviso-papo-titulo" ref={titulo} tabIndex={-1}>
        {textoTitulo}
      </h2>
      <PapoFala>
        <p>{fala}</p>
      </PapoFala>

      {etapa === 'passos' && <Passos aparelho={aparelho} />}

      <div className="aviso-papo-botoes">
        {etapa === 'convite' && noCelularSemApp && (
          <button type="button" className="aviso-papo-principal" onClick={() => void adicionar()}>
            Adicionar à tela de início
          </button>
        )}
        {(etapa === 'convite' || etapa === 'passos') &&
          podeAtivar &&
          Notification.permission === 'default' && (
            <button
              type="button"
              className={noCelularSemApp ? 'aviso-papo-segundo' : 'aviso-papo-principal'}
              onClick={() => void ativar()}
              disabled={ocupado}
            >
              {ocupado ? 'Ativando...' : noCelularSemApp ? 'Só ativar os avisos' : 'Ativar avisos'}
            </button>
          )}
        <button type="button" className="aviso-papo-depois" onClick={fechar}>
          {etapa === 'convite' ? 'Agora não' : 'Fechar'}
        </button>
      </div>
      {erro && (
        <p className="perfil-aviso" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}

function Passos({ aparelho }: { aparelho: Aparelho }) {
  const ua = navigator.userAgent;
  if (aparelho === 'iphone' && ua.includes('CriOS'))
    return (
      <ol className="aviso-papo-passos">
        <li>
          Olhe lá <strong>em cima</strong>, do lado direito da barra de endereço. Toque no quadradinho com a
          setinha pra cima <IconeCompartilhar />, o <strong>Compartilhar</strong>.
        </li>
        <li>
          Vai abrir uma lista. <strong>Role pra baixo</strong> até achar{' '}
          <strong>Adicionar à Tela de Início</strong> e toque nele.
        </li>
        <li>
          Toque em <strong>Adicionar</strong>, no canto de cima à direita.
        </li>
        <li>
          Saia do Chrome, ache o <strong>Papo laranja</strong> na tela do celular e abra a Lábia por ele.
        </li>
      </ol>
    );
  if (aparelho === 'iphone')
    return (
      <>
        <ol className="aviso-papo-passos">
          <li>
            Olhe a barra do Safari, <strong>lá embaixo</strong> na tela. Se ela sumiu, toque uma vez bem no
            rodapé da tela que ela volta.
          </li>
          <li>
            Toque no <strong>Compartilhar</strong>: o quadradinho com uma setinha pra cima{' '}
            <IconeCompartilhar />, no meio da barra. Se não aparecer, toque nos{' '}
            <strong>três pontinhos</strong> (...) no canto de baixo à direita e depois em{' '}
            <strong>Compartilhar</strong>.
          </li>
          <li>
            Vai subir uma janela. <strong>Arraste ela pra cima</strong> e role até achar{' '}
            <strong>Adicionar à Tela de Início</strong>, com um quadradinho de mais (+) do lado.
          </li>
          <li>
            Se aparecer a chave <strong>Abrir como App Web</strong>, deixe ligada. Toque em{' '}
            <strong>Adicionar</strong>, no canto de cima à direita.
          </li>
          <li>
            Saia do Safari, ache o <strong>Papo laranja</strong> na tela do celular e abra a Lábia por ele. Lá
            dentro, toque em <strong>Ativar avisos</strong>.
          </li>
        </ol>
        <p className="aviso-papo-nota">
          Tem que ser no Safari, a bússola azul. Se você abriu por um link do Instagram ou do WhatsApp, toque
          nos três pontinhos e em Abrir no Safari primeiro.
        </p>
      </>
    );
  if (aparelho === 'android' && ua.includes('SamsungBrowser'))
    return (
      <ol className="aviso-papo-passos">
        <li>
          Toque no <strong>menu</strong>, os <strong>três risquinhos</strong> no canto de baixo à direita.
        </li>
        <li>
          Toque em <strong>Adicionar página a</strong> e depois em <strong>Tela inicial</strong>.
        </li>
        <li>
          Toque em <strong>Adicionar</strong>.
        </li>
        <li>
          Ache o <strong>Papo laranja</strong> na tela do celular e abra a Lábia por ele.
        </li>
      </ol>
    );
  if (aparelho === 'android')
    return (
      <>
        <ol className="aviso-papo-passos">
          <li>
            Toque nos <strong>três pontinhos</strong> em pé (⋮), no canto de <strong>cima à direita</strong>{' '}
            do Chrome, do lado da barra de endereço.
          </li>
          <li>
            Na lista, toque em <strong>Instalar app</strong>. Se não tiver, toque em{' '}
            <strong>Adicionar à tela inicial</strong>.
          </li>
          <li>
            Toque em <strong>Instalar</strong>. Se perguntar, escolha <strong>Instalar</strong> de novo em vez
            de criar atalho.
          </li>
          <li>
            Ache o <strong>Papo laranja</strong> na tela do celular ou na gaveta de apps e abra a Lábia por
            ele.
          </li>
        </ol>
        <p className="aviso-papo-nota">
          Se abriu por um link do Instagram ou do WhatsApp, toque nos três pontinhos e em Abrir no Chrome
          primeiro.
        </p>
      </>
    );
  return null;
}

const IconeCompartilhar = () => (
  <svg className="aviso-papo-icone" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
