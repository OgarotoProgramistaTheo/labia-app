import { PapoVoando } from '../PapoVoando';

/** A Bia vai de skate no pique da sequência, com o Papo voando do lado. Animação toda em CSS (cenas.css). */
export function CenaSequencia() {
  return (
    <svg viewBox="0 0 400 340">
      <defs>
        <clipPath id="d-pista">
          <rect x="10" y="282" width="380" height="30" rx="15" />
        </clipPath>
      </defs>
      <rect x="10" y="290" width="380" height="30" rx="15" fill="#E0A21A" />
      <rect x="10" y="282" width="380" height="30" rx="15" fill="#FFC23D" />
      <g clipPath="url(#d-pista)">
        <path
          className="d-tracos"
          d="M30 297 H62 M110 297 H142 M190 297 H222 M270 297 H302 M350 297 H382 M430 297 H462"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".75"
        />
      </g>
      <g className="d-vento" stroke="#D6CCC0" strokeWidth="6" strokeLinecap="round">
        <path d="M40 156 H96" />
        <path d="M20 198 H70" />
        <path d="M52 238 H110" />
      </g>
      <circle cx="78" cy="74" r="50" fill="#FFF1E8" />
      <g className="d-chama">
        <use href="#i-fogo" x="50" y="34" width="56" height="56" />
      </g>
      <text className="sv-d sv-laranja" x="78" y="112" textAnchor="middle" style={{ fontSize: '17px' }}>
        12 dias
      </text>
      <g className="d-rider">
        <rect x="140" y="250" width="174" height="12" rx="6" fill="#CC4A0A" />
        <g className="d-roda">
          <circle cx="172" cy="270" r="11" fill="#12161C" />
          <path d="M172 262 V278" stroke="#FFC23D" strokeWidth="3" />
        </g>
        <g className="d-roda">
          <circle cx="282" cy="270" r="11" fill="#12161C" />
          <path d="M282 262 V278" stroke="#FFC23D" strokeWidth="3" />
        </g>
        <path
          d="M204 200 L186 226 L198 246 M238 200 L258 224 L250 246"
          fill="none"
          stroke="#2A323D"
          strokeWidth="20"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="200" cy="246" rx="18" ry="7" fill="#fff" />
        <ellipse cx="254" cy="246" rx="18" ry="7" fill="#fff" />
        <g className="d-braco-e">
          <path
            d="M196 130 C174 140 156 150 136 148"
            fill="none"
            stroke="#2F7BFF"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="132" cy="148" r="10" fill="#B9784A" />
        </g>
        <g className="d-braco-d">
          <path
            d="M240 130 C262 120 278 104 288 86"
            fill="none"
            stroke="#2F7BFF"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="290" cy="82" r="10" fill="#B9784A" />
        </g>
        <path
          d="M190 132 C190 118 202 112 220 112 C238 112 250 118 250 132 L252 206 L188 206 Z"
          fill="#2F7BFF"
        />
        <path d="M202 176 H238 L234 196 H206 Z" fill="#1C5CD6" />
        <rect x="210" y="102" width="20" height="16" fill="#A8693F" />
        <g transform="translate(220 66)">
          <g className="d-cabeca">
            <use href="#cab-bia" />
            <path
              d="M-25 -12 Q-16 -18 -7 -13 M7 -13 Q16 -18 25 -12"
              fill="none"
              stroke="#2A1B14"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
          </g>
        </g>
      </g>
      <PapoVoando x={300} y={128} escala={0.25} modo="voando" />
    </svg>
  );
}
