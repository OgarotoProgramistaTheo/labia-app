import { lerEnv } from './env';

describe('lerEnv', () => {
  it('usa valores padrão quando nada é definido', () => {
    expect(lerEnv({})).toEqual({ VITE_APP_ENV: 'development', VITE_API_URL: undefined });
  });

  it('aceita URL http(s) e tira a barra do fim', () => {
    expect(lerEnv({ VITE_API_URL: 'https://api.labia.test/' }).VITE_API_URL).toBe('https://api.labia.test');
  });

  it('trata URL vazia como "sem backend"', () => {
    expect(lerEnv({ VITE_API_URL: '' }).VITE_API_URL).toBeUndefined();
  });

  it('recusa valor inválido com mensagem clara', () => {
    expect(() => lerEnv({ VITE_API_URL: 'javascript:alert(1)' })).toThrow(/VITE_API_URL/);
    expect(() => lerEnv({ VITE_APP_ENV: 'teste' })).toThrow(/VITE_APP_ENV/);
  });
});
