import { escolherTema, temaEscolhido, type Tema } from '@/app/tema';
import { useEffect, useState, type ChangeEvent, type SyntheticEvent } from 'react';
import {
  ativarAvisos,
  avisosLigados,
  desativarAvisos,
  estaInstalado,
  qualAparelho,
  temAvisos,
} from '@/features/avisos/aparelho';
import { Compartilhar } from '@/features/convite/Compartilhar';
import { mensagem } from '@/features/licao/mensagem';
import { useCarregar } from '@/hooks/useCarregar';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { Avatar, BotaoSair } from '@/layouts/Casca';
import { useCasca } from '@/layouts/contextoDaCasca';
import { minhasConquistas } from '@/schemas/conquistas';
import { meuPerfil, type MeuPerfil } from '@/schemas/usuario';
import { api } from '@/services/http/api';

const LADO = 192;

/** Corta a foto no meio, em quadrado, e reduz pra 192px. Fica leve pra guardar no perfil. */
async function reduzirFoto(arquivo: Blob): Promise<string> {
  const img = await createImageBitmap(arquivo);
  const lado = Math.min(img.width, img.height);
  const tela = document.createElement('canvas');
  tela.width = LADO;
  tela.height = LADO;
  tela
    .getContext('2d')
    ?.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
  img.close();
  const webp = tela.toDataURL('image/webp', 0.85);
  // Navegador sem webp devolve png, bem mais pesado: aí vai jpeg.
  return webp.startsWith('data:image/webp') ? webp : tela.toDataURL('image/jpeg', 0.85);
}

/** Perfil: nome, apelido e foto. Quem salva e confere é o banco (public.salvar_perfil). */
export function Perfil() {
  useTituloDaPagina('Perfil');
  const { perfil, progresso } = useCasca();
  return (
    <main className="app-tela">
      <div className="app-corpo">
        <h1 className="app-titulo">Perfil</h1>
        {perfil ? <Formulario perfil={perfil} /> : <p className="app-sub">Carregando...</p>}
        <section className="perfil-avisos" aria-labelledby="convite-titulo">
          <h2 id="convite-titulo">Convida a galera</h2>
          <p className="perfil-dica">
            Posta sua ofensiva ou manda seu link. Quem entrar por ele aprende de graça.
          </p>
          <Compartilhar dias={progresso?.sequencia ?? 0} contagem />
        </section>
        <Avisos />
        <EscolherTema />
        <Conquistas />
        <div className="perfil-sair">
          <BotaoSair />
        </div>
      </div>
    </main>
  );
}

const TEMAS: { valor: Tema; nome: string }[] = [
  { valor: 'sistema', nome: 'Igual ao aparelho' },
  { valor: 'escuro', nome: 'Escuro' },
  { valor: 'claro', nome: 'Claro' },
];

/** Tema do app: igual ao aparelho, escuro ou claro. */
function EscolherTema() {
  const [tema, setTema] = useState(temaEscolhido);
  return (
    <section className="perfil-avisos" aria-labelledby="tema-titulo">
      <h2 id="tema-titulo">Tema</h2>
      <div className="perfil-tema" role="radiogroup" aria-labelledby="tema-titulo">
        {TEMAS.map((t) => (
          <label key={t.valor} className={tema === t.valor ? 'ativo' : undefined}>
            <input
              type="radio"
              name="tema"
              value={t.valor}
              checked={tema === t.valor}
              onChange={() => {
                escolherTema(t.valor);
                setTema(t.valor);
              }}
            />
            {t.nome}
          </label>
        ))}
      </div>
    </section>
  );
}

/** Liga e desliga os avisos do Papo neste aparelho. */
function Avisos() {
  const [ligado, setLigado] = useState<boolean | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const noIphoneSemApp = qualAparelho() === 'iphone' && !estaInstalado();
  const bloqueado = temAvisos() && Notification.permission === 'denied';

  useEffect(() => {
    avisosLigados().then(setLigado, () => {
      setLigado(false);
    });
  }, []);

  async function trocar() {
    setOcupado(true);
    setErro(null);
    try {
      if (ligado) {
        await desativarAvisos();
        setLigado(false);
      } else {
        setLigado((await ativarAvisos()) === 'granted');
      }
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setOcupado(false);
    }
  }

  let dica =
    'O Papo te lembra da lição de manhã, de tarde e de noite, só nos dias em que você ainda não estudou.';
  if (noIphoneSemApp)
    dica = 'No iPhone, os avisos só funcionam com a Lábia na tela de início. Abre por lá pra ligar.';
  else if (!temAvisos()) dica = 'Este navegador não recebe avisos.';
  else if (bloqueado)
    dica =
      'Os avisos estão bloqueados nos ajustes do aparelho. Libera as notificações da Lábia por lá e volta aqui.';

  const podeTrocar = temAvisos() && !noIphoneSemApp && !bloqueado && ligado !== null;
  return (
    <section className="perfil-avisos" aria-labelledby="avisos-titulo">
      <h2 id="avisos-titulo">Avisos do Papo</h2>
      <p className="perfil-dica">{dica}</p>
      {podeTrocar && (
        <button
          type="button"
          className={ligado ? 'perfil-botao fraco' : 'perfil-botao'}
          aria-pressed={ligado}
          disabled={ocupado}
          onClick={() => void trocar()}
        >
          {ocupado
            ? 'Só um instante...'
            : ligado
              ? 'Desligar avisos neste aparelho'
              : 'Ligar avisos neste aparelho'}
        </button>
      )}
      {erro && (
        <p className="perfil-aviso" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}

const buscarConquistas = (signal: AbortSignal) =>
  api.post('/banco/rpc/minhas_conquistas', {}, minhasConquistas, { signal });

/** Medalhas: as ganhas acesas, as outras com quanto falta. */
function Conquistas() {
  const { dados, erro } = useCarregar(buscarConquistas, 'conquistas');
  const ganhas = dados?.filter((c) => c.ganha_em).length ?? 0;
  return (
    <section className="conquistas" aria-labelledby="conquistas-titulo">
      <h2 id="conquistas-titulo">
        Conquistas{' '}
        {dados && (
          <span>
            {ganhas} de {dados.length}
          </span>
        )}
      </h2>
      {erro && <p className="perfil-aviso">{erro}</p>}
      {!dados && !erro && <p className="app-sub">Carregando...</p>}
      {dados && (
        <ul>
          {dados.map((c) => (
            <li key={c.id} className={c.ganha_em ? 'ganha' : undefined}>
              <span className="conquista-medalha" aria-hidden="true">
                <IconeMedalha />
              </span>
              <span className="conquista-texto">
                <strong>{c.nome}</strong>
                <span>{c.descricao}</span>
                {c.ganha_em ? (
                  <small>Ganha, +{c.moedas} de comissão</small>
                ) : (
                  <span className="conquista-barra">
                    <progress
                      max={c.meta}
                      value={c.feito}
                      aria-label={`${c.nome}: ${String(c.feito)} de ${String(c.meta)}`}
                    />
                    <small aria-hidden="true">
                      {c.feito} / {c.meta}
                    </small>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const IconeMedalha = () => (
  <svg viewBox="0 0 24 24">
    <path d="M8 2h3l1 5-3 1zM16 2h-3l-1 5 3 1z" fill="currentColor" opacity="0.6" />
    <circle cx="12" cy="15" r="7" fill="currentColor" />
    <path
      d="m12 11 1.2 2.5 2.7.3-2 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7-2-1.8 2.7-.3z"
      fill="#12161c"
      opacity="0.35"
    />
  </svg>
);

function Formulario({ perfil }: { perfil: MeuPerfil }) {
  const { mudarPerfil } = useCasca();
  const [nome, setNome] = useState(perfil.nome ?? '');
  const [apelido, setApelido] = useState(perfil.apelido ?? '');
  const [foto, setFoto] = useState(perfil.foto);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function escolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!arquivo) return;
    setAviso(null);
    if (!arquivo.type.startsWith('image/') || arquivo.size > 15_000_000) {
      setAviso({ ok: false, texto: 'Escolhe uma imagem (foto do celular serve) de até 15 MB.' });
      return;
    }
    try {
      setFoto(await reduzirFoto(arquivo));
    } catch {
      setAviso({ ok: false, texto: 'Não deu pra abrir essa imagem. Tenta outra.' });
    }
  }

  async function salvar(evento: SyntheticEvent) {
    evento.preventDefault();
    setSalvando(true);
    setAviso(null);
    try {
      const salvo = await api.post(
        '/banco/rpc/salvar_perfil',
        { p_nome: nome, p_foto: foto, p_apelido: apelido },
        meuPerfil,
      );
      mudarPerfil(salvo);
      setAviso({ ok: true, texto: 'Pronto, perfil salvo!' });
    } catch (e) {
      setAviso({ ok: false, texto: mensagem(e) });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="perfil-form" onSubmit={(e) => void salvar(e)}>
      <div className="perfil-foto">
        <Avatar perfil={{ nome, apelido, foto }} grande />
        <div className="perfil-foto-botoes">
          <label className="perfil-botao">
            {foto ? 'Trocar foto' : 'Colocar foto'}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => void escolherFoto(e)} />
          </label>
          {foto && (
            <button
              type="button"
              className="perfil-botao fraco"
              onClick={() => {
                setFoto(null);
              }}
            >
              Tirar foto
            </button>
          )}
        </div>
      </div>

      <label className="perfil-campo">
        <span>Seu nome</span>
        <input
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
          }}
          maxLength={60}
          autoComplete="name"
          placeholder="Como você quer ser chamado"
        />
      </label>

      <label className="perfil-campo">
        <span>Apelido no ranking</span>
        <input
          value={apelido}
          onChange={(e) => {
            // Só o que o banco aceita: minúsculas sem acento, números e _.
            setApelido(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''));
          }}
          maxLength={20}
          minLength={3}
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          placeholder="ex.: theo_vendas"
          aria-describedby="apelido-dica"
        />
        <small id="apelido-dica" className="perfil-dica">
          É o único nome que os outros veem. De 3 a 20 letras, números ou _.
        </small>
      </label>

      <button type="submit" className="perfil-salvar" disabled={salvando}>
        {salvando ? 'Salvando...' : 'Salvar'}
      </button>
      {aviso && (
        <p className={aviso.ok ? 'perfil-aviso ok' : 'perfil-aviso'} role={aviso.ok ? 'status' : 'alert'}>
          {aviso.texto}
        </p>
      )}
    </form>
  );
}
