import { PapoVoando } from '../PapoVoando';

/** A Tia vende marmita pelo zap e fecha o pedido. Animação toda em CSS (cenas.css). */
export function CenaVidaReal() {
  return (
    <svg viewBox="0 0 400 340">
      <ellipse cx="200" cy="324" rx="176" ry="12" fill="#12161C" opacity=".06" />
      <path d="M52 238 C52 202 76 190 108 190 C140 190 164 202 164 238 L164 262 L52 262 Z" fill="#FF4D5E" />
      <path d="M80 208 H136 L142 262 H74 Z" fill="#fff" />
      <path d="M86 208 L92 192 M130 208 L124 192" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <rect x="97" y="172" width="22" height="22" fill="#C98F68" />
      <g transform="translate(108 130)">
        <g className="c-cabeca">
          <use href="#cab-tia" />
          <g className="c-sobr">
            <path
              d="M-25 -13 Q-16 -19 -7 -14 M7 -14 Q16 -19 25 -13"
              fill="none"
              stroke="#8A847C"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <path
            className="c-boca"
            d="M-11 22 Q0 31 11 22"
            fill="none"
            stroke="#12161C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path className="c-boca-ri" d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
      </g>
      <g className="c-mao">
        <rect x="160" y="150" width="36" height="60" rx="7" fill="#12161C" />
        <rect x="164" y="156" width="28" height="46" rx="4" fill="#EAF2FF" />
        <rect x="168" y="162" width="18" height="6" rx="3" fill="#2F7BFF" />
        <rect x="168" y="172" width="14" height="6" rx="3" fill="#D7DEE8" />
        <path
          d="M152 216 C162 224 172 220 176 210"
          fill="none"
          stroke="#FF4D5E"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="178" cy="206" r="10" fill="#D9A27A" />
      </g>
      <rect x="12" y="248" width="376" height="18" rx="9" fill="#1C5CD6" />
      <rect x="22" y="262" width="356" height="62" rx="12" fill="#2F7BFF" />
      <text className="sv-d sv-branco" x="200" y="302" textAnchor="middle" style={{ fontSize: '22px' }}>
        Marmita da Tia
      </text>
      <rect x="198" y="228" width="50" height="20" rx="5" fill="#D7DEE8" />
      <rect x="194" y="222" width="58" height="9" rx="4" fill="#B8C2CF" />
      <rect x="254" y="228" width="50" height="20" rx="5" fill="#D7DEE8" />
      <rect x="250" y="222" width="58" height="9" rx="4" fill="#B8C2CF" />
      <g fill="none" stroke="#C9D1DB" strokeWidth="3" strokeLinecap="round">
        <path className="c-vapor" d="M214 214 q-5 -6 0 -12 q5 -6 0 -12" />
        <path className="c-vapor v2" d="M232 214 q-5 -6 0 -12 q5 -6 0 -12" />
        <path className="c-vapor v3" d="M279 214 q-5 -6 0 -12 q5 -6 0 -12" />
      </g>
      <PapoVoando x={314} y={175} escala={0.24} modo="pousa" festa />
      <g className="c-b1">
        <rect x="214" y="12" width="150" height="32" rx="12" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
        <text className="sv-t" x="226" y="33">
          Tem marmita hoje?
        </text>
      </g>
      <g className="c-b2">
        <rect x="200" y="52" width="176" height="32" rx="12" fill="#2F7BFF" />
        <text className="sv-t sv-branco" x="212" y="73">
          Tem sim! Frango ou carne?
        </text>
      </g>
      <g className="c-b3">
        <rect x="214" y="92" width="150" height="32" rx="12" fill="#fff" stroke="#EADFD2" strokeWidth="2" />
        <text className="sv-t" x="226" y="113">
          Manda 2 de frango
        </text>
      </g>
      <g className="c-ok">
        <rect x="226" y="134" width="138" height="30" rx="15" fill="#3DD68C" />
        <circle cx="244" cy="149" r="8" fill="#fff" />
        <path
          d="M240 149 l3 3 l5.5 -5.5"
          fill="none"
          stroke="#13804F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text className="sv-t sv-verde-escuro" x="258" y="153">
          Pedido fechado
        </text>
      </g>
      <g className="c-moeda">
        <use href="#i-moeda" x="368" y="126" width="26" height="26" />
      </g>
    </svg>
  );
}
