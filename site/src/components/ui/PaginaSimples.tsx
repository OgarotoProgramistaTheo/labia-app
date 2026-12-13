import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  texto: string;
  /** Normalmente um botão de volta. */
  children?: ReactNode;
}

/** Página curta com o Papo, título, texto e ação (em breve, não encontrada, erro). Estilos em paginas.css. */
export function PaginaSimples({ titulo, texto, children }: Props) {
  return (
    <section className="pagina-simples" aria-labelledby="titulo-pagina">
      <div className="container">
        <svg viewBox="0 -10 300 325" aria-hidden="true">
          <use href="#papo-inteiro" />
        </svg>
        <h1 id="titulo-pagina">{titulo}</h1>
        <p>{texto}</p>
        {children}
      </div>
    </section>
  );
}
