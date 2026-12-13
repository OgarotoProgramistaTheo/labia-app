import { PapoVoando } from '../PapoVoando';

/** O Léo digita, o site se monta sozinho e chega um cliente. Animação toda em CSS (cenas.css). */
export function CenaCriar() {
  return (
    <svg viewBox="0 0 400 340">
      <ellipse cx="200" cy="324" rx="176" ry="12" fill="#12161C" opacity=".06" />
      <rect x="44" y="296" width="12" height="28" rx="4" fill="#D6CCC0" />
      <rect x="344" y="296" width="12" height="28" rx="4" fill="#D6CCC0" />
      <rect x="24" y="288" width="352" height="14" rx="7" fill="#EADFD2" />
      <path d="M70 232 C70 198 92 186 124 186 C156 186 178 198 178 232 L178 290 L70 290 Z" fill="#3DD68C" />
      <path d="M112 194 v20 M136 194 v20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <rect x="113" y="168" width="22" height="22" fill="#E8B88C" />
      <g transform="translate(124 128)">
        <g className="b-cabeca">
          <use href="#cab-leo" />
          <g className="b-sobr">
            <path
              d="M-26 -11 Q-16 -17 -6 -12 M6 -12 Q16 -17 26 -11"
              fill="none"
              stroke="#6B3A1A"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <path
            className="b-boca-foco"
            d="M-7 27 H7"
            stroke="#12161C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path className="b-boca-ri" d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
      </g>
      <g className="b-braco1">
        <path
          d="M82 214 C74 250 92 270 118 276"
          fill="none"
          stroke="#2BB673"
          strokeWidth="20"
          strokeLinecap="round"
        />
      </g>
      <g className="b-braco2">
        <path
          d="M166 214 C174 250 156 270 130 276"
          fill="none"
          stroke="#2BB673"
          strokeWidth="20"
          strokeLinecap="round"
        />
      </g>
      <rect x="58" y="206" width="132" height="84" rx="10" fill="#D7DEE8" />
      <rect x="46" y="286" width="156" height="8" rx="4" fill="#B8C2CF" />
      <g transform="translate(100 225) scale(.16)">
        <use href="#papo-rosto" />
      </g>
      <g className="b-janela">
        <rect x="208" y="28" width="172" height="178" rx="16" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
        <path d="M209 56 V44 A15 15 0 0 1 224 29 H364 A15 15 0 0 1 379 44 V56 Z" fill="#F6EFE6" />
        <circle cx="226" cy="43" r="4" fill="#FF4D5E" />
        <circle cx="239" cy="43" r="4" fill="#FFC23D" />
        <circle cx="252" cy="43" r="4" fill="#3DD68C" />
        <g className="b1">
          <rect x="222" y="68" width="144" height="18" rx="6" fill="#FF6B1A" />
          <rect x="230" y="74" width="40" height="6" rx="3" fill="#fff" />
        </g>
        <g className="b2">
          <rect x="222" y="94" width="68" height="58" rx="8" fill="#FFE1CC" />
          <circle cx="276" cy="110" r="7" fill="#FFC23D" />
          <path d="M228 146 L248 118 L262 134 L271 125 L286 146 Z" fill="#FF9A55" />
        </g>
        <g className="b3">
          <rect x="298" y="98" width="66" height="8" rx="4" fill="#EADFD2" />
          <rect x="298" y="112" width="54" height="8" rx="4" fill="#EADFD2" />
          <rect x="298" y="126" width="62" height="8" rx="4" fill="#EADFD2" />
          <rect x="298" y="140" width="40" height="8" rx="4" fill="#EADFD2" />
        </g>
        <g className="b4">
          <rect x="222" y="164" width="80" height="26" rx="9" fill="#2F7BFF" />
          <text className="sv-t sv-branco" x="262" y="181" textAnchor="middle">
            Comprar
          </text>
        </g>
        <path
          className="b-brilho"
          d="M378 8 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 z"
          fill="#FFC23D"
        />
      </g>
      <g className="b-notif">
        <rect x="214" y="218" width="166" height="44" rx="14" fill="#12161C" />
        <circle cx="238" cy="240" r="11" fill="#3DD68C" />
        <path
          d="M233 240 l3.5 3.5 l7 -7"
          fill="none"
          stroke="#12161C"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text className="sv-t sv-branco" x="258" y="237">
          Novo cliente!
        </text>
        <text className="sv-t sv-claro" x="258" y="252" style={{ fontSize: '10px' }}>
          Quer um site igual
        </text>
      </g>
      <PapoVoando x={150} y={-10} escala={0.22} modo="voando" />
    </svg>
  );
}
