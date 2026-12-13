import type { ReactNode, RefObject } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { rotas } from '@/routes/paths';
import { PapoVivo } from './Papo';

/** Tela cheia com o Papo, um recado e o botão de voltar (fim, erro, sem vidas, nota do treino). */
export function Aviso({
  titulo,
  texto,
  tituloRef,
  voltar,
  children,
  comemora = false,
}: {
  titulo: string;
  texto: string;
  tituloRef?: RefObject<HTMLHeadingElement | null>;
  voltar: string;
  children?: ReactNode;
  /** Papo pula de alegria (fim de lição, treino aprovado). */
  comemora?: boolean;
}) {
  return (
    <main className="licao licao-aviso">
      <PapoVivo className={comemora ? 'comemora' : undefined} />
      <h1 ref={tituloRef} tabIndex={-1}>
        {titulo}
      </h1>
      <p>{texto}</p>
      {children}
      <ButtonLink to={voltar}>{voltar === rotas.trilhas ? 'Ver as trilhas' : 'Voltar pro mapa'}</ButtonLink>
    </main>
  );
}
