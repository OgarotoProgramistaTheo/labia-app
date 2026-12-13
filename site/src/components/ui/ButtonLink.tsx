import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '@/utils/cx';

type Variante = 'primario' | 'secundario';

interface Props extends Omit<LinkProps, 'className'> {
  variante?: Variante;
  className?: string;
  children: ReactNode;
}

/** Link com cara de botão (botão "3D" da marca). Para navegação; ação na mesma tela usa <button>. */
export function ButtonLink({ variante = 'primario', className, children, ...props }: Props) {
  return (
    <Link className={cx('btn', `btn-${variante}`, className)} {...props}>
      {children}
    </Link>
  );
}
