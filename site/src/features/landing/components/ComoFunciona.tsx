import { useEffect, useRef } from 'react';
import { Fase, FaseVisual } from './como/Fase';
import { Motivacao } from './como/Motivacao';
import { TelaDaLicao } from './como/TelaDaLicao';
import { TreinoDemo } from './como/TreinoDemo';
import { TrilhasGrid } from './como/TrilhasGrid';

/** A linha da trilha vai enchendo de laranja conforme a pessoa desce (--prog de 0 a 1). */
function useProgressoDaTrilha(trilhaRef: React.RefObject<HTMLOListElement | null>) {
  useEffect(() => {
    const trilha = trilhaRef.current;
    if (!trilha) return;
    let pedido = 0;
    const enche = () => {
      pedido = 0;
      const caixa = trilha.getBoundingClientRect();
      const progresso = (window.innerHeight * 0.55 - caixa.top) / caixa.height;
      trilha.style.setProperty('--prog', Math.max(0, Math.min(1, progresso)).toFixed(4));
    };
    const aoRolar = () => {
      if (!pedido) pedido = requestAnimationFrame(enche);
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', enche);
    enche();
    return () => {
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('resize', enche);
      if (pedido) cancelAnimationFrame(pedido);
    };
  }, [trilhaRef]);
}

export function ComoFunciona() {
  const trilhaRef = useRef<HTMLOListElement>(null);
  useProgressoDaTrilha(trilhaRef);

  return (
    <section className="como" aria-labelledby="t-como">
      <div className="container">
        <div className="como-intro revela">
          <p className="rotulo">Como funciona</p>
          <h2 id="t-como">É igual jogo, você vai passando de fase</h2>
        </div>

        <ol className="trilha" ref={trilhaRef}>
          <Fase
            numero={1}
            larga
            titulo="Escolhe o que quer aprender"
            texto="São 7 trilhas. Cada uma tem 5 seções, do básico ao nível profissional, e cada seção termina com um chefão."
          >
            <FaseVisual>
              <TrilhasGrid />
            </FaseVisual>
          </Fase>

          <Fase
            numero={2}
            titulo="Faz uma lição de 3 minutinhos"
            texto="Pergunta rápida, exemplo da vida real e pronto. Acertou, ganha XP. Errou, o Papo explica e você tenta de novo. Dá pra fazer no busão, na fila ou antes de dormir."
          >
            <FaseVisual legenda="Tela de exemplo: trilha de Vendas, lição sobre objeção de preço">
              <TelaDaLicao />
            </FaseVisual>
          </Fase>

          <Fase
            numero={3}
            titulo="Treina com um cliente de IA"
            texto="A IA faz o cliente difícil. Fala que tá caro, que vai pensar, que já tem alguém. Você responde do seu jeito e no fim ganha uma nota com dica do que melhorar. Quando for de verdade, você já chega craque."
          >
            <FaseVisual legenda="Exemplo de como funciona um treino">
              <TreinoDemo />
            </FaseVisual>
          </Fase>

          <Fase
            numero={4}
            titulo="Cria com IA e vende o que criou"
            texto="Você aprende a fazer site, atendente de IA e vídeo. E aprende a achar quem paga por isso. Porque não adianta saber fazer e não saber vender, né?"
          >
            <FaseVisual>
              <div className="ponte">
                <div className="grupo criar">
                  <h4>Criar</h4>
                  <ul>
                    <li>Vibe coding</li>
                    <li>Inteligência artificial</li>
                    <li>Automação e agentes</li>
                    <li>Vídeo com IA</li>
                    <li>Cybersegurança</li>
                  </ul>
                </div>
                <div className="seta" aria-hidden="true">
                  <svg className="ico" viewBox="0 0 24 24">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </div>
                <div className="grupo vender">
                  <h4>Vender</h4>
                  <ul>
                    <li>Prospecção</li>
                    <li>Vendas</li>
                  </ul>
                </div>
              </div>
            </FaseVisual>
          </Fase>

          <Fase
            numero={5}
            titulo="Fica no corre"
            texto="Estuda um pouquinho todo dia e vê o fogo subir. Junta comissão, a moedinha do app, e sobe no ranking. Sumiu uns dias? O Papo vem te cobrar."
          >
            <FaseVisual legenda="Exemplo do seu progresso no app">
              <Motivacao />
            </FaseVisual>
          </Fase>

          <li className="fase chefao">
            <span className="marco" aria-hidden="true">
              <svg>
                <use href="#i-trofeu-liso" />
              </svg>
            </span>
            <div className="chefao-card revela">
              <div>
                <p className="rotulo">Fim de cada seção</p>
                <h3>Encara o chefão</h3>
                <p>
                  No fim de cada seção tem um cliente de IA bem difícil te esperando. Venceu, ganha troféu e
                  libera a próxima.
                </p>
              </div>
              <svg viewBox="0 -10 300 325" aria-hidden="true">
                <use href="#papo-inteiro" />
              </svg>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
