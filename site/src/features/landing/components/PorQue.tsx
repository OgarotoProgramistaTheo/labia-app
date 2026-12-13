import type { ComponentType } from 'react';
import { porQue } from '../conteudo';
import { CenaCriar } from './cenas/CenaCriar';
import { CenaLicao } from './cenas/CenaLicao';
import { CenaSequencia } from './cenas/CenaSequencia';
import { CenaVidaReal } from './cenas/CenaVidaReal';

interface Linha {
  Cena: ComponentType;
  classeDaCena: string;
  cor: 'laranja' | 'azul';
  texto: { titulo: string; texto: string };
}

const linhas: readonly Linha[] = [
  { Cena: CenaLicao, classeDaCena: 'cena-a', cor: 'laranja', texto: porQue.licao },
  { Cena: CenaCriar, classeDaCena: 'cena-b', cor: 'azul', texto: porQue.criar },
  { Cena: CenaVidaReal, classeDaCena: 'cena-c', cor: 'laranja', texto: porQue.vidaReal },
  { Cena: CenaSequencia, classeDaCena: 'cena-d', cor: 'azul', texto: porQue.sequencia },
];

/**
 * Quatro cenas animadas, uma por motivo. A cena só se mexe quando está na tela
 * (classe `ligada`, posta pela Landing) e entra suave (classe `revela`).
 */
export function PorQue() {
  return (
    <section className="porque" aria-label="Por que aprender com a Lábia">
      <div className="container">
        {linhas.map(({ Cena, classeDaCena, cor, texto }) => (
          <div className="porque-linha" key={classeDaCena}>
            <div className={`cena-viva ${classeDaCena} revela`} aria-hidden="true">
              <Cena />
            </div>
            <div className={`porque-texto ${cor} revela`}>
              <h2>{texto.titulo}</h2>
              <p>{texto.texto}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
