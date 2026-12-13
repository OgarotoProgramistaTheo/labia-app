import { destinoSeguro } from './sessao';

describe('destinoSeguro', () => {
  it('volta só pra caminho do próprio site', () => {
    expect(destinoSeguro('/trilha/vendas', '/trilhas')).toBe('/trilha/vendas');
    expect(destinoSeguro('//golpe.test', '/trilhas')).toBe('/trilhas');
    expect(destinoSeguro(String.raw`/\golpe.test`, '/trilhas')).toBe('/trilhas');
    expect(destinoSeguro('https://golpe.test', '/trilhas')).toBe('/trilhas');
    expect(destinoSeguro(null, '/trilhas')).toBe('/trilhas');
  });
});
