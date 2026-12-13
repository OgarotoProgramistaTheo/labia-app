/** Junta classes CSS ignorando valores falsos: cx('btn', ativo && 'ativo'). */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
