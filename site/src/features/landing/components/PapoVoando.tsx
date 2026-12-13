interface Props {
  /** Posição e tamanho dentro do desenho da cena. */
  x: number;
  y: number;
  escala: number;
  /** `voando`: fica batendo asa. `pousa`: chega voando e pousa. */
  modo: 'voando' | 'pousa';
  /** Dá pulinhos de comemoração no ritmo da cena (só quando pousado). */
  festa?: boolean;
}

/** O Papo que entra voando nas cenas. As animações estão em cenas.css (pv-*). */
export function PapoVoando({ x, y, escala, modo, festa = false }: Props) {
  const asas =
    modo === 'pousa' ? (
      <>
        <g className="pv-asa-e">
          <g className="pv-asa-e2">
            <use href="#papo-asa-esq" />
          </g>
        </g>
        <g className="pv-asa-d">
          <g className="pv-asa-d2">
            <use href="#papo-asa-dir" />
          </g>
        </g>
      </>
    ) : (
      <>
        <g className="pv-asa-e">
          <use href="#papo-asa-esq" />
        </g>
        <g className="pv-asa-d">
          <use href="#papo-asa-dir" />
        </g>
      </>
    );

  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <g className={`pv-entra ${modo}`}>
        <g className={festa ? 'pv-festa' : 'pv-paira'}>
          {asas}
          <use href="#papo-rosto" />
          <use href="#papo-pes" />
        </g>
      </g>
    </g>
  );
}
