import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { rotas } from '@/routes/paths';

export function SiteHeader() {
  const naInicial = useLocation().pathname === rotas.inicio;
  const ref = useRef<HTMLElement>(null);

  // Ganha fundo branco e borda quando a página rola (classList direto: sem render a cada rolagem)
  useEffect(() => {
    const topo = ref.current;
    if (!topo) return;
    const marcar = () => topo.classList.toggle('rolou', window.scrollY > 8);
    window.addEventListener('scroll', marcar, { passive: true });
    marcar();
    return () => {
      window.removeEventListener('scroll', marcar);
    };
  }, []);

  return (
    <header className="topo" id="topo" ref={ref}>
      <div className="container">
        <Logo
          noTopoDaPagina={naInicial}
          rotulo={naInicial ? 'Lábia, início da página' : 'Lábia, ir pro início'}
        />
        <Link className="link-entrar" to={rotas.entrar}>
          Entrar
        </Link>
      </div>
    </header>
  );
}
