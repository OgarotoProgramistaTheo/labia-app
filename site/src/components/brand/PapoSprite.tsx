/**
 * Desenhos reaproveitados em toda a interface (Papo v4, ícones do jogo e a turma).
 * Renderizado uma vez na raiz do app; os desenhos usam <use href="#id"> para referenciar.
 * Fonte do mascote: marca/papo-v4.svg.
 */
export function PapoSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <g id="papo-asa-esq">
          <path
            d="M62 162 C32 182 14 222 20 254 C22 264 33 266 41 259 C57 245 67 222 72 200 Z"
            fill="#2F7BFF"
          />
        </g>
        <g id="papo-asa-dir">
          <path
            d="M238 162 C268 182 286 222 280 254 C278 264 267 266 259 259 C243 245 233 222 228 200 Z"
            fill="#2F7BFF"
          />
        </g>
        <g id="papo-base">
          <path d="M144 34 C136 8 154 -6 174 2 C160 8 156 20 162 34 Z" fill="#FF6B1A" />
          <path
            d="M150 26 C226 26 262 80 262 150 L262 200 C262 262 214 294 150 294 C86 294 38 262 38 200 L38 150 C38 80 74 26 150 26 Z"
            fill="#FF6B1A"
          />
          <ellipse cx="150" cy="246" rx="74" ry="44" fill="#FF9A55" />
          <circle cx="104" cy="130" r="58" fill="#FF9A55" />
          <circle cx="196" cy="130" r="58" fill="#FF9A55" />
        </g>
        <g id="olho-esq">
          <ellipse cx="106" cy="132" rx="40" ry="44" fill="#fff" />
          <ellipse cx="119" cy="140" rx="18" ry="25" fill="#12161C" />
          <circle cx="112" cy="127" r="8" fill="#fff" />
        </g>
        <g id="olho-dir">
          <ellipse cx="194" cy="132" rx="40" ry="44" fill="#fff" />
          <ellipse cx="207" cy="140" rx="18" ry="25" fill="#12161C" />
          <circle cx="200" cy="127" r="8" fill="#fff" />
        </g>
        <g id="papo-bico">
          <path d="M126 182 C130 232 170 232 174 182 Z" fill="#E0A21A" />
          <path d="M134 186 C137 220 163 220 166 186 Z" fill="#7A2A10" />
          <ellipse cx="150" cy="210" rx="11" ry="6" fill="#FF4D5E" />
          <path
            d="M120 170 C122 150 178 150 180 170 C182 190 168 206 152 214 C156 202 154 194 146 190 L126 182 C121 179 120 175 120 170 Z"
            fill="#FFC23D"
          />
        </g>
        <g id="papo-pes">
          <ellipse cx="120" cy="294" rx="24" ry="11" fill="#FFC23D" />
          <ellipse cx="180" cy="294" rx="24" ry="11" fill="#FFC23D" />
        </g>
        <g id="papo-rosto">
          <use href="#papo-base" />
          <use href="#olho-esq" />
          <use href="#olho-dir" />
          <use href="#papo-bico" />
        </g>
        <g id="papo-inteiro">
          <use href="#papo-asa-esq" />
          <use href="#papo-asa-dir" />
          <use href="#papo-rosto" />
          <use href="#papo-pes" />
        </g>
        <symbol id="i-fogo" viewBox="0 0 24 24">
          <path
            d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.6-5 3-7 0 2 1 3.2 2.2 3.2C11 7.4 11 5 12 2z"
            fill="#FF9A1F"
          />
          <path
            d="M12 13c.6 2 3 2.6 3 5a3 3 0 0 1-6 0c0-1.6 1-2.6 1.6-3.4.2 1 .8 1.6 1.4 1.6 0-1.3-.4-2 0-3.2z"
            fill="#FFC23D"
          />
        </symbol>
        <symbol id="i-moeda" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="#FFC23D" />
          <circle cx="12" cy="12" r="6.5" fill="none" stroke="#E0A21A" strokeWidth="2" />
          <path d="M12 8.5v7" stroke="#E0A21A" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-coracao" viewBox="0 0 24 24">
          <path
            d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"
            fill="#FF4D5E"
          />
        </symbol>
        <symbol id="i-trofeu" viewBox="0 0 24 24">
          <path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#FFC23D" />
          <path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" fill="none" stroke="#E0A21A" strokeWidth="2" />
          <path d="M10 13h4v3h-4zM8 17h8v3H8z" fill="#E0A21A" />
        </symbol>
        <symbol id="i-trofeu-liso" viewBox="0 0 24 24">
          <path
            d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 13v4M8 20h8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>

        {/* Turma da Lábia: rostos centrados em (0,0), raio 44 */}
        <g id="cab-joao">
          <circle cx="-44" cy="6" r="10" fill="#6B3E22" />
          <circle cx="44" cy="6" r="10" fill="#6B3E22" />
          <circle r="44" fill="#7A4A2A" />
          <g fill="#1E1A17">
            <circle cx="-33" cy="-26" r="14" />
            <circle cx="-15" cy="-40" r="15" />
            <circle cx="5" cy="-44" r="15" />
            <circle cx="24" cy="-37" r="15" />
            <circle cx="37" cy="-21" r="12" />
            <path d="M-42 -10 C-40 -30 -20 -36 0 -36 C20 -36 40 -30 42 -10 C34 -22 18 -26 0 -26 C-18 -26 -34 -22 -42 -10Z" />
          </g>
          <ellipse cx="-16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <ellipse cx="16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <circle cx="-14" cy="1" r="2" fill="#fff" />
          <circle cx="18" cy="1" r="2" fill="#fff" />{' '}
          <circle cx="-28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
          <circle cx="28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
        </g>
        <g id="cab-bia">
          <circle cx="-38" cy="-36" r="24" fill="#2A1B14" />
          <circle cx="38" cy="-36" r="24" fill="#2A1B14" />
          <circle cx="-44" cy="6" r="9" fill="#A8693F" />
          <circle cx="44" cy="6" r="9" fill="#A8693F" />
          <circle r="44" fill="#B9784A" />
          <path
            d="M-44 0 C-46 -36 -22 -50 0 -50 C22 -50 46 -36 44 0 C38 -22 20 -30 0 -30 C-20 -30 -38 -22 -44 0Z"
            fill="#2A1B14"
          />
          <path
            d="M-38 -24 C-18 -38 18 -38 38 -24"
            fill="none"
            stroke="#FFC23D"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <ellipse cx="-16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <ellipse cx="16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <circle cx="-14" cy="1" r="2" fill="#fff" />
          <circle cx="18" cy="1" r="2" fill="#fff" />{' '}
          <circle cx="-28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
          <circle cx="28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
        </g>
        <g id="cab-leo">
          <circle cx="-44" cy="6" r="9" fill="#E8B88C" />
          <circle cx="44" cy="6" r="9" fill="#E8B88C" />
          <circle r="44" fill="#F2C9A0" />
          <path
            d="M-46 -2 C-50 -42 -16 -58 8 -54 C34 -52 50 -32 45 -4 C40 -20 30 -28 16 -30 C4 -20 -18 -18 -46 -2Z"
            fill="#8A4B22"
          />
          <ellipse cx="-16" cy="5" rx="4.5" ry="6" fill="#12161C" />
          <ellipse cx="16" cy="5" rx="4.5" ry="6" fill="#12161C" />
          <g fill="none" stroke="#2F7BFF" strokeWidth="4">
            <circle cx="-16" cy="5" r="13" />
            <circle cx="16" cy="5" r="13" />
            <path d="M-3 4 h6" />
          </g>
          <circle cx="-28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
          <circle cx="28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
        </g>
        <g id="cab-tia">
          <circle cy="-50" r="18" fill="#A39C93" />
          <circle cx="-44" cy="6" r="9" fill="#C98F68" />
          <circle cx="44" cy="6" r="9" fill="#C98F68" />
          <circle cx="-45" cy="18" r="5" fill="#FFC23D" />
          <circle cx="45" cy="18" r="5" fill="#FFC23D" />
          <circle r="44" fill="#D9A27A" />
          <path
            d="M-46 6 C-50 -36 -22 -50 0 -50 C22 -50 50 -36 46 6 C42 -18 26 -28 0 -28 C-26 -28 -42 -18 -46 6Z"
            fill="#B8B2AA"
          />
          <ellipse cx="-16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <ellipse cx="16" cy="4" rx="5.5" ry="7.5" fill="#12161C" />
          <circle cx="-14" cy="1" r="2" fill="#fff" />
          <circle cx="18" cy="1" r="2" fill="#fff" />
          <g fill="none" stroke="#FF4D5E" strokeWidth="3.5">
            <circle cx="-16" cy="4" r="12" />
            <circle cx="16" cy="4" r="12" />
            <path d="M-4 3 h8" />
          </g>
          <circle cx="-28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
          <circle cx="28" cy="20" r="7" fill="#FF6B6B" opacity=".22" />
        </g>
        {/* quem aparece dentro dos celulares */}
        <g id="fone-papo">
          <g transform="translate(-75 -60) scale(.5)">
            <use href="#papo-asa-esq" />
            <use href="#papo-asa-dir" />
            <use href="#papo-rosto" />
          </g>
        </g>
        <g id="fone-joao">
          <rect x="-11" y="36" width="22" height="26" fill="#6B3E22" />
          <path d="M-52 124 C-52 74 -30 58 0 58 C30 58 52 74 52 124 Z" fill="#FFC23D" />
          <use href="#cab-joao" />
          <path
            d="M-25 -13 Q-16 -19 -7 -14 M7 -14 Q16 -19 25 -13"
            fill="none"
            stroke="#1E1A17"
            strokeWidth="5"
            strokeLinecap="round"
          />{' '}
          <path d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
        <g id="fone-bia">
          <rect x="-11" y="36" width="22" height="26" fill="#A8693F" />
          <path d="M-52 124 C-52 74 -30 58 0 58 C30 58 52 74 52 124 Z" fill="#2F7BFF" />
          <use href="#cab-bia" />
          <path
            d="M-25 -13 Q-16 -19 -7 -14 M7 -14 Q16 -19 25 -13"
            fill="none"
            stroke="#1E1A17"
            strokeWidth="5"
            strokeLinecap="round"
          />{' '}
          <path d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
        <g id="fone-leo">
          <rect x="-11" y="36" width="22" height="26" fill="#E8B88C" />
          <path d="M-52 124 C-52 74 -30 58 0 58 C30 58 52 74 52 124 Z" fill="#3DD68C" />
          <use href="#cab-leo" />
          <path
            d="M-26 -11 Q-16 -17 -6 -12 M6 -12 Q16 -17 26 -11"
            fill="none"
            stroke="#6B3A1A"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
        <g id="fone-tia">
          <rect x="-11" y="36" width="22" height="26" fill="#C98F68" />
          <path d="M-52 124 C-52 74 -30 58 0 58 C30 58 52 74 52 124 Z" fill="#FF4D5E" />
          <use href="#cab-tia" />
          <path
            d="M-25 -13 Q-16 -19 -7 -14 M7 -14 Q16 -19 25 -13"
            fill="none"
            stroke="#8A847C"
            strokeWidth="5"
            strokeLinecap="round"
          />{' '}
          <path d="M-14 20 Q0 40 14 20 Z" fill="#7A2A10" />
        </g>
      </defs>
    </svg>
  );
}
