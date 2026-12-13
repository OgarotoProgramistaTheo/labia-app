import { useOutletContext } from 'react-router';
import type { MissoesDoDia, ResumoDoProgresso } from '@/schemas/progresso';
import type { MeuPerfil } from '@/schemas/usuario';

export interface ContextoDaCasca {
  perfil: MeuPerfil | undefined;
  missoes: MissoesDoDia | undefined;
  progresso: ResumoDoProgresso | undefined;
  /** Compra na loja: o placar já mostra o saldo novo. */
  mudarProgresso: (p: ResumoDoProgresso) => void;
  resgatar: (missao: string) => Promise<void>;
  /** O perfil salvo na tela de perfil já aparece no menu, sem buscar de novo. */
  mudarPerfil: (p: MeuPerfil) => void;
}
export const useCasca = () => useOutletContext<ContextoDaCasca>();
