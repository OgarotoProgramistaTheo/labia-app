import { Link, useLocation } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { site } from '@/config/site';
import { rotas } from '@/routes/paths';

export function SiteFooter() {
  const naInicial = useLocation().pathname === rotas.inicio;
  return (
    <footer className="rodape">
      <div className="container">
        <Logo noTopoDaPagina={naInicial} rotulo={naInicial ? 'Voltar pro topo' : 'Lábia, ir pro início'} />
        <nav className="rodape-links" aria-label="Conteúdo">
          <Link to={rotas.aprender}>O que dá pra aprender</Link>
        </nav>
        <nav className="rodape-links" aria-label="Documentos">
          <Link to={rotas.termos}>Termos de Uso</Link>
          <Link to={rotas.privacidade}>Privacidade</Link>
          <Link to={rotas.cookies}>Cookies</Link>
        </nav>
        <p>
          {site.rodape} © {site.anoDeInicio} {site.nome}
        </p>
      </div>
    </footer>
  );
}
