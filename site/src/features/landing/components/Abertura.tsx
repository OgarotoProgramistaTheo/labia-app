import { Fragment } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { rotas } from '@/routes/paths';
import { cx } from '@/utils/cx';
import { usePapoVivo } from '../hooks/usePapoVivo';

/** Palavras do título entram uma a uma (abertura.css usa --i para o atraso). */
const palavras: readonly { texto: string; destaque?: 'v' | 'c' }[] = [
  { texto: 'Aprende' },
  { texto: 'a' },
  { texto: 'vender', destaque: 'v' },
  { texto: 'e' },
  { texto: 'a' },
  { texto: 'criar com IA', destaque: 'c' },
  { texto: 'jogando' },
];

export function Abertura() {
  const { papoRef, aberturaRef, fala, falaVisivel, cutucar, acenar } = usePapoVivo();

  return (
    <section className="abertura" aria-labelledby="titulo" ref={aberturaRef}>
      <div className="container">
        <div>
          <h1 id="titulo">
            {palavras.map(({ texto, destaque }, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className={cx('pal', destaque)} style={{ '--i': i }}>
                  {texto}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="sub">Lições de 3 minutinhos, tipo fase de jogo. De graça, no celular ou no PC.</p>
          <div className="acoes">
            <ButtonLink to={rotas.cadastro} onMouseEnter={acenar} onFocus={acenar}>
              Começar de graça
            </ButtonLink>
            <ButtonLink to={rotas.entrar} variante="secundario">
              Já tenho conta
            </ButtonLink>
          </div>
        </div>
        <div className="cena">
          <p className={cx('fala-papo', falaVisivel && 'mostra')} id="fala-papo" aria-live="polite">
            {fala}
          </p>
          <button
            className="papo-botao"
            id="papo-botao"
            type="button"
            aria-label="Cutucar o Papo"
            onClick={cutucar}
          >
            <svg className="papo" id="papo" viewBox="-10 -14 320 384" aria-hidden="true" ref={papoRef}>
              <ellipse cx="150" cy="342" rx="122" ry="30" fill="#E0A21A" />
              <ellipse cx="150" cy="330" rx="122" ry="30" fill="#FFC23D" />
              <ellipse
                className="papo-sombra"
                cx="150"
                cy="330"
                rx="84"
                ry="10"
                fill="#8A5A00"
                opacity=".14"
              />
              <g transform="translate(0 26)">
                <g className="papo-pulo">
                  <g className="papo-respira">
                    <g className="papo-asa-e">
                      <use href="#papo-asa-esq" />
                    </g>
                    <g className="papo-asa">
                      <use href="#papo-asa-dir" />
                    </g>
                    <use href="#papo-base" />
                    <g className="olho olho-e">
                      <ellipse cx="106" cy="132" rx="40" ry="44" fill="#fff" />
                      <g className="pupila">
                        <ellipse cx="119" cy="140" rx="18" ry="25" fill="#12161C" />
                        <circle cx="112" cy="127" r="8" fill="#fff" />
                      </g>
                    </g>
                    <g className="olho olho-d">
                      <ellipse cx="194" cy="132" rx="40" ry="44" fill="#fff" />
                      <g className="pupila">
                        <ellipse cx="207" cy="140" rx="18" ry="25" fill="#12161C" />
                        <circle cx="200" cy="127" r="8" fill="#fff" />
                      </g>
                    </g>
                    <use href="#papo-bico" />
                    <use href="#papo-pes" />
                  </g>
                </g>
              </g>
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
