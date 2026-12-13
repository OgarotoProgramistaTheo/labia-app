import { eMarco, fraseDaOfensiva, guardarConvite } from './convite';

describe('convite', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('guarda só código válido', () => {
    guardarConvite('<script>');
    expect(localStorage.getItem('labia_convite')).toBeNull();
    guardarConvite('AB12cd34');
    expect(localStorage.getItem('labia_convite')).toBe('ab12cd34');
  });

  it('frase muda com a ofensiva e marcos são os combinados', () => {
    expect(fraseDaOfensiva(0)).toContain('começar');
    expect(fraseDaOfensiva(7)).toContain('semana');
    expect(fraseDaOfensiva(400)).toContain('ano');
    expect([7, 30, 8].map(eMarco)).toEqual([true, true, false]);
  });
});
