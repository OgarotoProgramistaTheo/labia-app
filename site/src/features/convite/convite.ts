import { z } from 'zod';
import { codigoDeConvite, meuConvite } from '@/schemas/indicacao';
import { api } from '@/services/http/api';

const GUARDADO = 'labia_convite';

export const linkDoConvite = (codigo: string) => `${window.location.origin}/c/${codigo}`;

export const buscarMeuConvite = (signal: AbortSignal) =>
  api.post('/banco/rpc/meu_convite', {}, meuConvite, { signal });

/** Chegou por /c/<codigo>: guarda até a pessoa entrar. Código torto é ignorado. */
export function guardarConvite(codigo: string | undefined): void {
  const ok = codigoDeConvite.safeParse(codigo);
  if (ok.success) localStorage.setItem(GUARDADO, ok.data);
}

/** Depois do login: avisa o banco quem convidou. Quem decide se vale (conta nova, não é a própria) é ele. */
export async function registrarConviteGuardado(): Promise<void> {
  const codigo = localStorage.getItem(GUARDADO);
  if (!codigo) return;
  await api.post('/banco/rpc/registrar_convite', { p_codigo: codigo }, z.boolean());
  localStorage.removeItem(GUARDADO);
}

/** Marcos da ofensiva que merecem post (00-ideia-base.md, 7.1). */
const MARCOS = [7, 30, 50, 100, 200, 365];
export const eMarco = (dias: number) => MARCOS.includes(dias);

/** Frase da imagem, no tom zoeiro do Papo. */
export function fraseDaOfensiva(dias: number): string {
  if (dias <= 0) return 'Bora começar uma ofensiva nova comigo?';
  if (dias === 1) return 'Primeiro dia de corre. Ninguém me segura.';
  if (dias < 7) return 'Tô pegando o ritmo. Amanhã tem mais.';
  if (dias < 30) return 'Uma semana inteira sem largar. Tá vendo isso?';
  if (dias < 100) return 'Mais de um mês de corre. Isso aqui virou hábito.';
  if (dias < 365) return 'Mais de 100 dias. Já sou outra pessoa vendendo.';
  return 'Um ano inteiro de corre. Lenda.';
}
