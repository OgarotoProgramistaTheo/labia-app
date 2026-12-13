import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';

/**
 * Papo montado em partes pra animar cada uma (respira, pisca, mexe o bico, acena).
 * As partes ficam em <g> sem `transform`, que é onde o CSS mexe. Com "menos movimento" ligado, fica parado.
 */
export function PapoVivo({ className }: { className?: string | undefined }) {
  return (
    <svg className={cx('papo-vivo', className)} viewBox="0 -10 300 325" aria-hidden="true">
      <g className="pv-corpo">
        <g className="pv-asa-e">
          <use href="#papo-asa-esq" />
        </g>
        <g className="pv-asa-d">
          <use href="#papo-asa-dir" />
        </g>
        <use href="#papo-base" />
        <g className="pv-olhos">
          <use href="#olho-esq" />
          <use href="#olho-dir" />
        </g>
        <g className="pv-bico">
          <use href="#papo-bico" />
        </g>
        <use href="#papo-pes" />
      </g>
    </svg>
  );
}

/** Papo falando: ele do lado e o texto no balão, como personagem de jogo. */
export function PapoFala({ children, grande = false }: { children: ReactNode; grande?: boolean }) {
  return (
    <div className={cx('papo-fala', grande && 'grande')}>
      <PapoVivo className="falando" />
      <div className="papo-balao">{children}</div>
    </div>
  );
}
