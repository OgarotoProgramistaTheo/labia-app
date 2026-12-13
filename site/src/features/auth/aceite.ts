import { z } from 'zod';
import { api } from '@/services/http/api';

/** Versão dos Termos aceita no cadastro (mesma data de src/features/legal/documentos.ts). */
const VERSAO_DOS_TERMOS = '2026-12-07';
const PENDENTE = 'labia_aceite';
const ORIGEM = 'labia_origem';

function ler(chave: string) {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}
function gravar(chave: string, valor: string | null) {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {
    // Sem localStorage: a pessoa só marca a caixinha de novo depois.
  }
}

/** Chegou por anúncio (?utm_source=meta&utm_content=c1): guarda "meta/c1" pra contar cadastro por criativo. */
export function guardarOrigem() {
  const busca = new URLSearchParams(window.location.search);
  const fonte = busca.get('utm_source');
  if (!fonte || ler(ORIGEM)) return;
  gravar(ORIGEM, [fonte, busca.get('utm_content')].filter(Boolean).join('/').toLowerCase().slice(0, 60));
}

/** Marcou a caixinha antes de ir pro Google ou pedir o código: vale até registrar no banco. */
export const marcarAceite = () => {
  gravar(PENDENTE, '1');
};
export const temAceitePendente = () => ler(PENDENTE) === '1';

export async function registrarAceite() {
  await api.post(
    '/banco/rpc/registrar_aceite',
    { p_versao: VERSAO_DOS_TERMOS, p_origem: ler(ORIGEM) },
    z.boolean(),
  );
  gravar(PENDENTE, null);
}

/** Pode jogar? Equipe ou quem já aceitou os Termos (regra do banco, public.e_equipe). */
export const podeJogar = (signal?: AbortSignal) =>
  api.post('/banco/rpc/e_equipe', {}, z.boolean(), signal ? { signal } : {});
