import { useEffect, useRef, useState } from 'react';
import { useAoAparecer } from '@/hooks/useAoAparecer';
import { cx } from '@/utils/cx';
import { podeAnimar } from '@/utils/motion';

type Personagem = 'papo' | 'tia' | 'joao' | 'bia' | 'leo';

/** Quem aparece em qual celular, em ordem: o Papo pula de um pro outro e a turma vai entrando. */
const roteiro: readonly (readonly [fone: number, quem: Personagem])[] = [
  [0, 'papo'],
  [0, 'tia'],
  [2, 'papo'],
  [2, 'joao'],
  [3, 'papo'],
  [3, 'bia'],
  [1, 'papo'],
  [1, 'leo'],
];
const INTERVALO_MS = 2500;
const inicial: readonly Personagem[] = ['papo', 'tia', 'joao', 'bia'];

interface Vez {
  fone: number;
  /** Muda a cada passo para reiniciar a animação de "espiar" mesmo se repetir o celular. */
  passo: number;
}

/** Celulares flutuando com a turma espiando. Só roda com a seção na tela e a aba visível. */
export function Onde() {
  const secaoRef = useRef<HTMLElement>(null);
  const fonesRef = useRef<(HTMLDivElement | null)[]>([]);
  const [ligada, setLigada] = useState(false);
  const [quem, setQuem] = useState<readonly Personagem[]>(inicial);
  const [vez, setVez] = useState<Vez | null>(null);
  /** Continua de onde parou quando a seção sai e volta pra tela. */
  const passoRef = useRef(0);

  useAoAparecer(secaoRef, setLigada, { rootMargin: '0px 0px -8% 0px', umaVez: false });

  useEffect(() => {
    if (!ligada || !podeAnimar()) return;
    let timer = 0;
    const proximo = () => {
      timer = window.setTimeout(proximo, INTERVALO_MS);
      if (document.hidden) return;
      // Pula os celulares escondidos (no celular só aparecem alguns).
      let tentativas = roteiro.length;
      while (tentativas-- > 0) {
        const passo = passoRef.current++;
        const [fone, personagem] = roteiro[passo % roteiro.length] ?? [0, 'papo'];
        if (fonesRef.current[fone]?.offsetParent) {
          setQuem((atual) => atual.map((p, i) => (i === fone ? personagem : p)));
          setVez({ fone, passo });
          return;
        }
      }
    };
    proximo();
    return () => {
      window.clearTimeout(timer);
    };
  }, [ligada]);

  return (
    <section className={cx('onde', ligada && 'ligada')} aria-labelledby="t-onde" ref={secaoRef}>
      <div className="onde-palco">
        <div className="onde-texto revela">
          <h2 id="t-onde">Aprende onde e quando quiser</h2>
          <p>
            No busão, na fila do banco ou deitado no sofá. Abre no celular ou no PC e continua de onde parou.
          </p>
        </div>
        <div className="fones" aria-hidden="true">
          {quem.map((personagem, i) => (
            <div
              className={cx('fone', `f${String(i + 1)}`, vez?.fone === i && 'vez')}
              key={i}
              ref={(el) => {
                fonesRef.current[i] = el;
              }}
            >
              <div className="tela">
                <i className="tela-barra"></i>
                <i className="tela-card"></i>
                <svg className="quem" viewBox="-60 -70 120 140" key={vez?.fone === i ? vez.passo : 'parado'}>
                  <use href={`#fone-${personagem}`} />
                </svg>
              </div>
            </div>
          ))}
          <span className="solto s1">
            <svg viewBox="0 0 24 24">
              <use href="#i-fogo" />
            </svg>
          </span>
          <span className="solto s2">
            <svg viewBox="0 0 24 24">
              <use href="#i-moeda" />
            </svg>
          </span>
          <span className="solto s3">
            <svg viewBox="0 0 24 24">
              <use href="#i-coracao" />
            </svg>
          </span>
          <span className="solto s4">
            <svg viewBox="0 0 24 24">
              <use href="#i-trofeu" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  );
}
