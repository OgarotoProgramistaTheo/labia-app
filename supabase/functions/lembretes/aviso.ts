// Qual aviso mandar pra cada pessoa. Separado pra dar pra testar sem banco.
export type Turno = 'manha' | 'tarde' | 'noite';
export type Aviso = { title: string; body: string; url: string };
export type Pessoa = { estudou: boolean; plano: string; sequencia: number; nome: string | null };

/** Texto do aviso, ou null quando não tem por que incomodar. */
export function avisoPara(p: Pessoa, turno: Turno, dia: number): Aviso | null {
  const oi = p.nome ? `${p.nome.split(' ')[0]}, ` : '';
  if (!p.estudou) {
    if (turno === 'manha')
      return { title: 'O Papo separou sua lição', body: `${oi}bom dia! São só 3 minutinhos pra começar o dia vendendo melhor.`, url: '/trilhas' };
    if (turno === 'tarde')
      return { title: 'Bora uma rapidinha?', body: `${oi}uma lição agora e o dia de hoje já conta.`, url: '/trilhas' };
    return p.sequencia > 0
      ? { title: `Seus ${p.sequencia} dias de corre estão em jogo`, body: `${oi}faz uma lição antes da meia-noite pra não perder a sequência.`, url: '/trilhas' }
      : { title: 'Ainda dá tempo', body: `${oi}a lição de hoje leva 3 minutinhos. O Papo te espera.`, url: '/trilhas' };
  }
  // Já estudou: só o plano grátis, só à tarde e só dia sim dia não.
  if (p.plano !== 'gratis' || turno !== 'tarde' || dia % 2 !== 0) return null;
  const planos: Aviso[] = [
    { title: 'Mandou bem hoje!', body: 'No plano Corre você tem 15 vidas e 5 treinos com IA por dia pra ir mais longe.', url: '/planos' },
    { title: 'Quer treinar mais?', body: 'Nos planos pagos você treina mais vezes com o cliente da IA e erra sem parar a lição.', url: '/planos' },
  ];
  return planos[Math.floor(dia / 2) % planos.length]!;
}

