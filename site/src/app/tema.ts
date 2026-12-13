/** Tema do app: segue o aparelho (padrão), escuro ou claro. Fica guardado só neste aparelho. */
export type Tema = 'sistema' | 'escuro' | 'claro';

const CHAVE = 'labia_tema';
const escuroNoSistema = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

export function temaEscolhido(): Tema {
  try {
    const t = localStorage.getItem(CHAVE);
    return t === 'escuro' || t === 'claro' ? t : 'sistema';
  } catch {
    return 'sistema';
  }
}

function aplicar() {
  const t = temaEscolhido();
  const claro = t === 'claro' || (t === 'sistema' && !escuroNoSistema());
  document.documentElement.dataset.tema = claro ? 'claro' : 'escuro';
}

export function escolherTema(t: Tema) {
  try {
    if (t === 'sistema') localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, t);
  } catch {
    // Sem localStorage: vale só até fechar.
  }
  aplicar();
}

/** Antes do primeiro desenho, e de novo se a pessoa trocar o tema do aparelho com o app aberto. */
export function iniciarTema() {
  aplicar();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicar);
}
