import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';

interface FaseProps {
  numero: number;
  titulo: string;
  texto: string;
  larga?: boolean;
  children: ReactNode;
}

/** Uma parada da trilha do "Como funciona": marcador, texto e o desenho do lado. */
export function Fase({ numero, titulo, texto, larga = false, children }: FaseProps) {
  return (
    <li className={cx('fase', larga && 'larga')}>
      <span className="marco" aria-hidden="true">
        {numero}
      </span>
      <div className="fase-corpo">
        <div className="fase-texto revela">
          <p className="rotulo">Fase {numero}</p>
          <h3>{titulo}</h3>
          <p>{texto}</p>
        </div>
        {children}
      </div>
    </li>
  );
}

interface VisualProps {
  /** Com legenda vira <figure> (tela de exemplo); sem, é só um bloco. */
  legenda?: string;
  children: ReactNode;
}

/** O lado visual da fase. Entra um pouco depois do texto (--i: 2). */
export function FaseVisual({ legenda, children }: VisualProps) {
  if (legenda === undefined) {
    return (
      <div className="fase-visual revela" style={{ '--i': 2 }}>
        {children}
      </div>
    );
  }
  return (
    <figure className="fase-visual revela" style={{ '--i': 2 }}>
      {children}
      <figcaption className="legenda">{legenda}</figcaption>
    </figure>
  );
}
