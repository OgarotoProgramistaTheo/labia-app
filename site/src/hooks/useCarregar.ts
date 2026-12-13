import { useEffect, useState } from 'react';
import { ApiError } from '@/services/http/apiClient';

/**
 * Busca um dado quando a tela abre e cancela se a pessoa sair antes.
 * `chave` muda = busca de novo (ex.: o id da URL).
 */
export function useCarregar<T>(buscar: (signal: AbortSignal) => Promise<T>, chave: string) {
  const [estado, setEstado] = useState<{ chave: string; dados?: T; erro?: string }>({ chave });

  useEffect(() => {
    const controle = new AbortController();
    buscar(controle.signal).then(
      (dados) => {
        setEstado({ chave, dados });
      },
      (e: unknown) => {
        if (!controle.signal.aborted) {
          setEstado({
            chave,
            erro: e instanceof ApiError ? e.message : 'Deu ruim aqui. Tenta de novo daqui a pouco.',
          });
        }
      },
    );
    return () => {
      controle.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `buscar` é recriada a cada render; quem manda é a chave
  }, [chave]);

  // Chave nova e resposta ainda da antiga: trata como carregando.
  return estado.chave === chave ? estado : { chave };
}
