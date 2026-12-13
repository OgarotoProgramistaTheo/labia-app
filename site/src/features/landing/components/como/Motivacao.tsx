import { useEffect, useRef, useState } from 'react';
import { useAoAparecer } from '@/hooks/useAoAparecer';
import { podeAnimar } from '@/utils/motion';

const DURACAO_DA_CONTAGEM_MS = 1100;

/** Número que conta do zero até `fim` quando `iniciar` vira true (sem animação, já mostra o final). */
function Contador({ fim, iniciar }: { fim: number; iniciar: boolean }) {
  const [valor, setValor] = useState(() => (podeAnimar() ? 0 : fim));

  useEffect(() => {
    if (!iniciar || !podeAnimar()) return;
    let inicio: number | undefined;
    let quadro = requestAnimationFrame(function passo(agora) {
      inicio ??= agora;
      const k = Math.min(1, (agora - inicio) / DURACAO_DA_CONTAGEM_MS);
      setValor(Math.round(fim * (1 - Math.pow(1 - k, 3))));
      if (k < 1) quadro = requestAnimationFrame(passo);
    });
    return () => {
      cancelAnimationFrame(quadro);
    };
  }, [fim, iniciar]);

  return <span className="num">{valor}</span>;
}

/** Fogo, comissão e ranking de exemplo, e o Papo cobrando quem sumiu. */
export function Motivacao() {
  const cobrancaRef = useRef<HTMLDivElement>(null);
  const [contar, setContar] = useState(false);
  useAoAparecer(
    cobrancaRef,
    (visivel) => {
      if (visivel) setContar(true);
    },
    { rootMargin: '0px 0px -12% 0px' },
  );

  return (
    <div className="motiva" aria-hidden="true">
      <div className="stats">
        <div className="stat fogo">
          <svg>
            <use href="#i-fogo" />
          </svg>
          <Contador fim={12} iniciar={contar} />
          <small>dias de corre</small>
        </div>
        <div className="stat">
          <svg>
            <use href="#i-moeda" />
          </svg>
          <Contador fim={340} iniciar={contar} />
          <small>de comissão</small>
        </div>
        <div className="stat">
          <svg>
            <use href="#i-trofeu" />
          </svg>
          <span className="num">3º</span>
          <small>no ranking</small>
        </div>
      </div>
      <div className="cobranca revela" ref={cobrancaRef}>
        <svg viewBox="0 -10 300 325">
          <use href="#papo-inteiro" />
        </svg>
        <p className="fala">E aí, sumiu? O cliente não vai se prospectar sozinho não, hein</p>
      </div>
    </div>
  );
}
