import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { podeJogar, registrarAceite, temAceitePendente } from '@/features/auth/aceite';
import { buscarSessao } from '@/features/auth/sessao';
import { rotas } from '@/routes/paths';
import { ApiError } from '@/services/http/apiClient';

/**
 * Telas do app (trilhas, mapa, lição): sem sessão, manda pro login e volta depois.
 * Isto só esconde a tela. Quem barra de verdade é o servidor e o RLS do banco.
 */
export function AreaLogada() {
  const [estado, setEstado] = useState<'checando' | 'dentro' | 'fora' | 'sem-aceite' | 'erro'>('checando');
  const { pathname, search } = useLocation();

  useEffect(() => {
    const controle = new AbortController();
    // Conta nova (Google ou código) só joga depois de aceitar os Termos. Se marcou a caixinha antes, registra agora.
    const conferir = async () => {
      await buscarSessao(controle.signal);
      if (await podeJogar(controle.signal)) return 'dentro' as const;
      if (!temAceitePendente()) return 'sem-aceite' as const;
      await registrarAceite();
      return (await podeJogar(controle.signal)) ? ('dentro' as const) : ('sem-aceite' as const);
    };
    conferir().then(
      (fim) => {
        setEstado(fim);
      },
      (e: unknown) => {
        if (controle.signal.aborted) return;
        setEstado(e instanceof ApiError && e.codigo === 'nao-autenticado' ? 'fora' : 'erro');
      },
    );
    return () => {
      controle.abort();
    };
  }, []);

  if (estado === 'fora') {
    return <Navigate to={`${rotas.entrar}?volta=${encodeURIComponent(pathname + search)}`} replace />;
  }
  if (estado === 'sem-aceite') return <Navigate to={`${rotas.cadastro}?concluir=1`} replace />;
  if (estado === 'erro') {
    return (
      <p className="licao-carregando">
        Não deu pra conferir seu login. Confere a internet e recarrega a página.
      </p>
    );
  }
  if (estado === 'checando') return <p className="licao-carregando">Carregando...</p>;
  return <Outlet />;
}
