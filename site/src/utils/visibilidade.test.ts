import { observarVisibilidade } from './visibilidade';

/** IntersectionObserver falso: os testes disparam a entrada na tela na mão. */
class ObservadorFalso {
  static instancias: ObservadorFalso[] = [];
  readonly observados = new Set<Element>();
  readonly avisar: IntersectionObserverCallback;
  constructor(avisar: IntersectionObserverCallback) {
    this.avisar = avisar;
    ObservadorFalso.instancias.push(this);
  }
  observe(el: Element) {
    this.observados.add(el);
  }
  unobserve(el: Element) {
    this.observados.delete(el);
  }
  disconnect() {
    this.observados.clear();
  }
  mostrar(el: Element, visivel: boolean) {
    this.avisar(
      [{ target: el, isIntersecting: visivel } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

describe('observarVisibilidade', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', ObservadorFalso);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('avisa todos os interessados no mesmo elemento (animação e contador juntos)', () => {
    const el = document.createElement('div');
    const animacao = vi.fn();
    const contador = vi.fn();
    const pararAnimacao = observarVisibilidade(el, animacao, '0px 0px -99% 0px');
    observarVisibilidade(el, contador, '0px 0px -99% 0px');
    const observador = ObservadorFalso.instancias.at(-1);

    observador?.mostrar(el, true);
    expect(animacao).toHaveBeenCalledWith(true);
    expect(contador).toHaveBeenCalledWith(true);

    // Um para de observar, o outro continua.
    pararAnimacao();
    expect(observador?.observados.has(el)).toBe(true);
    observador?.mostrar(el, false);
    expect(animacao).toHaveBeenCalledTimes(1);
    expect(contador).toHaveBeenLastCalledWith(false);
  });

  it('para de observar o elemento quando ninguém mais quer saber', () => {
    const el = document.createElement('div');
    const parar = observarVisibilidade(el, vi.fn(), '1px');
    const observador = ObservadorFalso.instancias.at(-1);
    expect(observador?.observados.has(el)).toBe(true);
    parar();
    expect(observador?.observados.has(el)).toBe(false);
  });
});
