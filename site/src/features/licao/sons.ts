/**
 * Sons da lição, gerados na hora pelo navegador (nenhum arquivo pra baixar).
 * Tocam pelo canal de mídia: funcionam com o celular no silencioso ou no "não perturbe".
 * Só não tocam se o volume de mídia estiver zerado.
 */

type Nota = [frequencia: number, inicio: number, duracao: number];

let contexto: AudioContext | undefined;

/** Chamar dentro do clique: o navegador só libera o áudio a partir de um toque da pessoa. */
export function prepararSom() {
  if (typeof AudioContext === 'undefined') return;
  // iPhone (iOS 16.4+): "playback" toca mesmo com a chave do silencioso. Pausa a música de outro app enquanto toca.
  const sessao = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (sessao) sessao.type = 'playback';
  contexto ??= new AudioContext();
  void contexto.resume();
}

function tocar(notas: Nota[], onda: OscillatorType, volume: number) {
  if (!contexto) return;
  const agora = contexto.currentTime;
  for (const [frequencia, inicio, duracao] of notas) {
    const osc = contexto.createOscillator();
    const ganho = contexto.createGain();
    const t = agora + inicio;
    osc.type = onda;
    osc.frequency.value = frequencia;
    // Ataque rápido e queda suave: sem estalo no começo nem no fim.
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
    osc.connect(ganho).connect(contexto.destination);
    osc.start(t);
    osc.stop(t + duracao + 0.02);
  }
}

/** Duas notas subindo, curtinhas e brilhantes. */
export const somDeAcerto = () => {
  tocar(
    [
      [784, 0, 0.12],
      [1175, 0.09, 0.24],
    ],
    'triangle',
    0.22,
  );
};

/** Duas notas graves descendo, mais secas. */
export const somDeErro = () => {
  tocar(
    [
      [233, 0, 0.14],
      [175, 0.12, 0.26],
    ],
    'square',
    0.07,
  );
};

/** Arpejo de comemoração no fim da lição. */
export const somDeFim = () => {
  tocar(
    [
      [523, 0, 0.14],
      [659, 0.11, 0.14],
      [784, 0.22, 0.14],
      [1047, 0.33, 0.45],
    ],
    'triangle',
    0.2,
  );
};
