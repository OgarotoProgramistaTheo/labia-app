/**
 * Ponto único para registrar erros. Hoje escreve no console do navegador.
 * Quando houver monitoramento (ver ROADMAP.md), ele entra aqui sem mexer no resto do app.
 *
 * Nunca registre dado pessoal, senha, token ou corpo de requisição.
 */
export function reportarErro(erro: unknown, contexto?: string): void {
  // Contexto como argumento separado: um "%s" dentro dele não vira formatação do console.
  console.error('[Lábia]', contexto ?? '', erro);
}
