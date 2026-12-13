import { ButtonLink } from '@/components/ui/ButtonLink';
import { rotas } from '@/routes/paths';

/** Coisinhas que flutuam em volta do balanço (--d desencontra o ritmo). */
const itens = [
  { icone: 'i-moeda', x: 70, y: 120, tamanho: 34, atraso: '0s' },
  { icone: 'i-fogo', x: 30, y: 210, tamanho: 38, atraso: '-1.2s' },
  { icone: 'i-moeda', x: 120, y: 250, tamanho: 26, atraso: '-2s' },
  { icone: 'i-moeda', x: 420, y: 110, tamanho: 30, atraso: '-0.6s' },
  { icone: 'i-coracao', x: 460, y: 200, tamanho: 32, atraso: '-1.6s' },
  { icone: 'i-trofeu', x: 380, y: 240, tamanho: 34, atraso: '-2.4s' },
] as const;

/** Último convite, com o Papo no balanço. */
export function ChamadaFinal() {
  return (
    <section className="final" aria-labelledby="t-final">
      <div className="container final-texto revela">
        <h2 id="t-final">Bora ter lábia?</h2>
        <p>Sua primeira lição leva 3 minutinhos. E é de graça.</p>
        <ButtonLink to={rotas.cadastro}>Começar de graça</ButtonLink>
      </div>
      <div className="cena-viva final-cena revela" aria-hidden="true">
        <svg viewBox="0 0 520 300">
          <g fill="#2BB673">
            <ellipse cx="64" cy="16" rx="24" ry="10" transform="rotate(-25 64 16)" />
            <ellipse cx="452" cy="34" rx="22" ry="9" transform="rotate(-30 452 34)" />
          </g>
          <path
            d="M-30 34 C120 12 300 46 550 16"
            fill="none"
            stroke="#8A5A2B"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <g fill="#3DD68C">
            <ellipse cx="98" cy="40" rx="22" ry="9" transform="rotate(30 98 40)" />
            <ellipse cx="420" cy="12" rx="24" ry="10" transform="rotate(20 420 12)" />
            <ellipse cx="160" cy="18" rx="18" ry="8" transform="rotate(-15 160 18)" />
          </g>
          <g className="balanco">
            <path d="M214 30 V262 M306 28 V262" stroke="#C9A46A" strokeWidth="4" />
            <circle cx="214" cy="30" r="6" fill="#C9A46A" />
            <circle cx="306" cy="28" r="6" fill="#C9A46A" />
            <g transform="translate(195.5 128) scale(.43)">
              <use href="#papo-asa-esq" />
              <g className="f-asa">
                <use href="#papo-asa-dir" />
              </g>
              <use href="#papo-base" />
              <g className="f-olhos">
                <use href="#olho-esq" />
                <use href="#olho-dir" />
              </g>
              <use href="#papo-bico" />
              <use href="#papo-pes" />
            </g>
            <rect x="184" y="256" width="152" height="14" rx="7" fill="#8A5A2B" />
          </g>
          {itens.map(({ icone, x, y, tamanho, atraso }) => (
            <g className="f-item" style={{ '--d': atraso }} key={`${icone}-${String(x)}`}>
              <use href={`#${icone}`} x={x} y={y} width={tamanho} height={tamanho} />
            </g>
          ))}
        </svg>
      </div>
      <svg className="onda" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 C240 0 480 0 720 40 C960 80 1200 90 1440 30 V100 H0Z" fill="#12161C" />
      </svg>
    </section>
  );
}
