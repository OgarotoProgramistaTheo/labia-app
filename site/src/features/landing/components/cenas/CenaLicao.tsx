import { PapoVoando } from '../PapoVoando';

/** O João pensa (mexe a sobrancelha), acerta a resposta e o Papo pousa comemorando. Animação toda em CSS (cenas.css). */
export function CenaLicao() {
  return (
    <svg viewBox="0 0 400 340">
      <ellipse cx="200" cy="324" rx="176" ry="12" fill="#12161C" opacity=".06" />
      <rect x="206" y="72" width="160" height="246" rx="28" fill="#12161C" />
      <rect x="216" y="84" width="140" height="222" rx="18" fill="#fff" />
      <rect x="230" y="98" width="112" height="10" rx="5" fill="#EADFD2" />
      <rect className="a-prog" x="230" y="98" width="112" height="10" rx="5" fill="#FF6B1A" />
      <text className="sv-t sv-d" x="230" y="131" style={{ fontSize: '13px' }}>
        Cliente: “tá caro”
      </text>
      <text className="sv-t sv-cinza" x="230" y="146">
        E agora?
      </text>
      <rect x="230" y="154" width="112" height="34" rx="10" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
      <text className="sv-t" x="242" y="175">
        Dá desconto
      </text>
      <rect x="230" y="196" width="112" height="34" rx="10" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
      <text className="sv-t" x="242" y="217">
        Pergunta mais
      </text>
      <g className="a-certo">
        <rect
          x="230"
          y="196"
          width="112"
          height="34"
          rx="10"
          fill="#E3FAEE"
          stroke="#3DD68C"
          strokeWidth="2.5"
        />
        <text className="sv-t sv-verde" x="242" y="217">
          Pergunta mais
        </text>
        <circle cx="342" cy="198" r="10" fill="#3DD68C" />
        <path
          d="M337.5 198 l3 3 l6 -6"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <rect x="230" y="238" width="112" height="34" rx="10" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
      <text className="sv-t" x="242" y="259">
        Desiste
      </text>
      <rect x="230" y="280" width="112" height="20" rx="8" fill="#CC4A0A" />
      <text className="sv-t sv-branco" x="286" y="294" textAnchor="middle" style={{ fontSize: '10.5px' }}>
        Verificar
      </text>
      <PapoVoando x={247} y={-5} escala={0.26} modo="pousa" festa />
      <path
        d="M108 250 L104 304 M140 250 L146 304"
        stroke="#1C5CD6"
        strokeWidth="24"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="98" cy="311" rx="20" ry="9" fill="#12161C" />
      <ellipse cx="152" cy="311" rx="20" ry="9" fill="#12161C" />
      <path d="M80 168 C80 150 96 144 124 144 C152 144 168 150 168 168 L163 262 L85 262 Z" fill="#FFC23D" />
      <g className="a-braco-d">
        <path
          d="M160 162 C184 180 204 204 224 212"
          fill="none"
          stroke="#7A4A2A"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="229" cy="213" r="10" fill="#7A4A2A" />
        <circle cx="160" cy="160" r="14" fill="#FFC23D" />
      </g>
      <rect x="113" y="128" width="22" height="22" fill="#6B3E22" />
      <g transform="translate(124 100)">
        <g className="a-cabeca">
          <use href="#cab-joao" />
          <g className="a-sobr-e">
            <path
              d="M-25 -13 Q-16 -19 -7 -14"
              fill="none"
              stroke="#1E1A17"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <g className="a-sobr-d">
            <path
              d="M7 -14 Q16 -19 25 -13"
              fill="none"
              stroke="#1E1A17"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <path
            className="a-boca-pensa"
            d="M-9 26 Q0 22 10 25"
            fill="none"
            stroke="#12161C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path className="a-boca-ri" d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
      </g>
      <g className="a-braco-e">
        <path
          d="M88 162 C64 196 74 222 96 212 C106 202 108 176 110 152"
          fill="none"
          stroke="#7A4A2A"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="110" cy="148" r="10" fill="#7A4A2A" />
        <circle cx="88" cy="160" r="14" fill="#FFC23D" />
      </g>
    </svg>
  );
}
