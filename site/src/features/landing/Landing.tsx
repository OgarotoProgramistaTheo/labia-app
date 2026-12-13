import { useRef } from 'react';
import { useClassesAoRolar, type RegraDeRolagem } from '@/hooks/useClassesAoRolar';
import { Abertura } from './components/Abertura';
import { ChamadaFinal } from './components/ChamadaFinal';
import { ComoFunciona } from './components/ComoFunciona';
import { Onde } from './components/Onde';
import { Perguntas } from './components/Perguntas';
import { PorQue } from './components/PorQue';

/**
 * O que acontece ao rolar a página. Os componentes só escrevem as classes de marcação
 * (`fase`, `revela`, `demo`, `cena-viva`); aqui fica quando cada uma acende.
 * Fora do componente para ser estável (o hook observa de novo se a lista mudar).
 */
const regrasDeRolagem: readonly RegraDeRolagem[] = [
  // Marcadores da trilha acendem quando a linha laranja chega neles.
  { seletor: '.fase', classe: 'feita', rootMargin: '0px 0px -45% 0px' },
  { seletor: '.revela', classe: 'visivel', rootMargin: '0px 0px -12% 0px' },
  { seletor: '.demo', classe: 'rodando', rootMargin: '0px 0px -12% 0px' },
  // As cenas só se mexem quando estão na tela (poupa bateria e PC fraco).
  { seletor: '.cena-viva', classe: 'ligada', rootMargin: '0px 0px -8% 0px', alternar: true },
];

export function Landing() {
  const raizRef = useRef<HTMLDivElement>(null);
  useClassesAoRolar(raizRef, regrasDeRolagem);

  return (
    <div className="landing" ref={raizRef}>
      <Abertura />
      <PorQue />
      <ComoFunciona />
      <Onde />
      <Perguntas />
      <ChamadaFinal />
    </div>
  );
}
