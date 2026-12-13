import { useCallback, useEffect, useRef, useState } from 'react';
import { appPronto } from '@/app/splash';
import { podeAnimar, temMouse } from '@/utils/motion';
import { observarVisibilidade } from '@/utils/visibilidade';
import { falasDoPapo } from '../conteudo';

/** Cada ação é uma classe no <svg> do Papo (abertura.css), removida quando a animação acaba. */
const duracaoDaAcao = {
  'acao-oi': 1500,
  'acao-pisca': 450,
  'acao-blink': 300,
  'acao-olha': 2000,
  'acao-pulo': 700,
} as const;
type Acao = keyof typeof duracaoDaAcao;

/** O que ele faz sozinho de vez em quando (piscar aparece mais). */
const sorteio: readonly Acao[] = [
  'acao-blink',
  'acao-blink',
  'acao-olha',
  'acao-pulo',
  'acao-oi',
  'acao-pisca',
];

const TROCA_DE_FALA_MS = 180;

interface Controle {
  cutucar: () => void;
  acenar: () => void;
}

/**
 * Dá vida ao Papo da abertura: entra depois da tela de carregamento, dá oi, pisca,
 * faz coisas sozinho, segue o mouse com os olhos e responde quando cutucam.
 *
 * As ações mexem direto no classList do <svg> (nada de re-render a cada piscada).
 * Só o balão de fala é estado do React.
 */
export function usePapoVivo() {
  const papoRef = useRef<SVGSVGElement>(null);
  const aberturaRef = useRef<HTMLElement>(null);
  const controle = useRef<Controle | null>(null);
  const [fala, setFala] = useState<string>(falasDoPapo[0]);
  const [falaVisivel, setFalaVisivel] = useState(false);

  useEffect(() => {
    const papo = papoRef.current;
    const abertura = aberturaRef.current;
    if (!papo || !abertura) return;

    const mov = podeAnimar();
    const timers = new Set<number>();
    const depois = (ms: number, fazer: () => void): number => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fazer();
      }, ms);
      timers.add(id);
      return id;
    };

    let ativo = true;
    let naTela = true;
    let mouseRecente = 0;
    let qualFala = 0;
    let falaAtual: string = falasDoPapo[0];
    let proximaAcao: number | undefined;

    const acao = (nome: Acao) => {
      if (!mov) return;
      papo.classList.remove(nome);
      void papo.getBoundingClientRect(); // reinicia a animação se for a mesma
      papo.classList.add(nome);
      depois(duracaoDaAcao[nome], () => {
        papo.classList.remove(nome);
      });
    };

    const mostraFala = (texto: string) => {
      if (!mov) {
        falaAtual = texto;
        setFala(texto);
        return;
      }
      const espera = falaAtual === texto ? 0 : TROCA_DE_FALA_MS;
      falaAtual = texto;
      setFalaVisivel(false);
      depois(espera, () => {
        setFala(texto);
        setFalaVisivel(true);
      });
    };

    const agenda = () => {
      if (proximaAcao !== undefined) {
        window.clearTimeout(proximaAcao);
        timers.delete(proximaAcao);
      }
      proximaAcao = depois(3500 + Math.random() * 3000, () => {
        if (naTela && !document.hidden) {
          let escolhida = sorteio[Math.floor(Math.random() * sorteio.length)] ?? 'acao-blink';
          // Se a pessoa está mexendo o mouse, os olhos já estão seguindo ela: não olha pro lado.
          if (escolhida === 'acao-olha' && Date.now() - mouseRecente < 3000) escolhida = 'acao-blink';
          acao(escolhida);
        }
        agenda();
      });
    };

    void appPronto.then(() => {
      if (!ativo) return;
      if (!mov) {
        setFalaVisivel(true);
        return;
      }
      // Chega pulando (CSS), dá oi, mostra o balão, pisca e fica vivo.
      depois(1000, () => {
        acao('acao-oi');
        mostraFala(falasDoPapo[0]);
      });
      depois(2700, () => {
        acao('acao-pisca');
      });
      depois(3300, () => {
        papo.classList.add('vivo');
        agenda();
      });
    });

    controle.current = {
      cutucar: () => {
        qualFala = (qualFala + 1) % falasDoPapo.length;
        mostraFala(falasDoPapo[qualFala] ?? falasDoPapo[0]);
        acao('acao-pulo');
        if (Math.random() < 0.5) {
          depois(700, () => {
            acao('acao-pisca');
          });
        }
        agenda();
      },
      acenar: () => {
        if (papo.classList.contains('vivo')) acao('acao-oi');
      },
    };

    // Pausa o Papo quando a abertura sai da tela (economiza bateria).
    const pararDeObservar = observarVisibilidade(abertura, (visivel) => {
      naTela = visivel;
      papo.classList.toggle('pausado', !visivel);
    });

    // Os olhos seguem o mouse (só no computador).
    let pararOlhos: () => void = () => undefined;
    if (mov && temMouse()) {
      let alvoX = 0;
      let alvoY = 0;
      let pedido = 0;
      const aoMover = (evento: PointerEvent) => {
        mouseRecente = Date.now();
        if (!naTela) return;
        alvoX = evento.clientX;
        alvoY = evento.clientY;
        if (pedido) return;
        pedido = requestAnimationFrame(() => {
          pedido = 0;
          const caixa = papo.getBoundingClientRect();
          const dx = alvoX - (caixa.left + caixa.width / 2);
          const dy = alvoY - (caixa.top + caixa.height * 0.42);
          const distancia = Math.max(1, Math.hypot(dx, dy));
          const forca = Math.min(1, distancia / 320);
          papo.style.setProperty('--px', ((dx / distancia) * 7 * forca).toFixed(2));
          papo.style.setProperty('--py', ((dy / distancia) * 6 * forca).toFixed(2));
        });
      };
      window.addEventListener('pointermove', aoMover, { passive: true });
      pararOlhos = () => {
        window.removeEventListener('pointermove', aoMover);
        if (pedido) cancelAnimationFrame(pedido);
      };
    }

    return () => {
      ativo = false;
      controle.current = null;
      timers.forEach((id) => {
        window.clearTimeout(id);
      });
      timers.clear();
      pararDeObservar();
      pararOlhos();
    };
  }, []);

  const cutucar = useCallback(() => controle.current?.cutucar(), []);
  const acenar = useCallback(() => controle.current?.acenar(), []);

  return { papoRef, aberturaRef, fala, falaVisivel, cutucar, acenar };
}
