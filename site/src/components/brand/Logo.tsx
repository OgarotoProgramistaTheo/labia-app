import { Link } from 'react-router';
import { rotas } from '@/routes/paths';

interface Props {
  /** Na página inicial o logo volta pro topo (#topo); nas outras, leva pro início. */
  noTopoDaPagina: boolean;
  rotulo: string;
}

function Marca() {
  return (
    <>
      <svg viewBox="40 0 220 230" aria-hidden="true">
        <use href="#papo-rosto" />
      </svg>
      <span className="logo-texto">
        láb<b>IA</b>
      </span>
    </>
  );
}

export function Logo({ noTopoDaPagina, rotulo }: Props) {
  if (noTopoDaPagina) {
    return (
      <a className="marca" href="#topo" aria-label={rotulo}>
        <Marca />
      </a>
    );
  }
  return (
    <Link className="marca" to={rotas.inicio} aria-label={rotulo}>
      <Marca />
    </Link>
  );
}
