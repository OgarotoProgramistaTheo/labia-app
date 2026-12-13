import { useState } from 'react';
import { Link } from 'react-router';
import { rotas } from '@/routes/paths';

const CHAVE = 'labia_aviso_cookies';

function jaViuOAviso() {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

/**
 * Aviso informativo: a Lábia só usa cookies necessários, então não há o que aceitar ou recusar.
 * Se um dia entrar cookie de medição, isto vira um pedido de permissão de verdade (com "Recusar").
 */
export function AvisoCookies() {
  const [aberto, setAberto] = useState(() => !jaViuOAviso());
  if (!aberto) return null;

  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, '1');
    } catch {
      // Navegador sem armazenamento: só fecha nesta visita.
    }
    setAberto(false);
  };

  return (
    <section className="aviso-cookies" aria-label="Aviso de cookies">
      <p>
        A Lábia usa só os cookies necessários pra funcionar, como o do login. Nada de anúncio nem
        rastreamento. <Link to={rotas.cookies}>Saiba mais</Link>
      </p>
      <button type="button" className="btn btn-primario" onClick={fechar}>
        Entendi
      </button>
    </section>
  );
}
