import type { IconeTrilha as NomeDoIcone } from '../conteudo';

/** Desenho de cada ícone (traço, 24x24). O estilo do traço vem da classe `.ico`. */
const desenhos: Record<NomeDoIcone, React.JSX.Element> = {
  etiqueta: (
    <>
      <path d="M3 12V4h8l9 9-8 8z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
    </>
  ),
  alvo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  codigo: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  brilho: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  raio: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  video: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10 9l5 3-5 3z" />
    </>
  ),
  escudo: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
};

export function IconeTrilha({ nome }: { nome: NomeDoIcone }) {
  return (
    <svg className="ico" viewBox="0 0 24 24">
      {desenhos[nome]}
    </svg>
  );
}
