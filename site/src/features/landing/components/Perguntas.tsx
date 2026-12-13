import { Link } from 'react-router';
import { rotas } from '@/routes/paths';

/** Perguntas frequentes. O mesmo texto vai no JSON-LD (FAQPage) pra buscador e IA lerem. */
const perguntas = [
  {
    p: 'A Lábia é de graça?',
    r: 'É. O plano grátis tem todas as lições, 5 vidas que voltam juntas em 24h e 2 treinos por dia com o cliente de IA. Quem quiser mais vidas e mais treinos tem planos a partir de R$ 9,90 por mês.',
  },
  {
    p: 'Preciso saber programar?',
    r: 'Não. Nas trilhas de criar você monta site, app e atendente de IA pedindo pra IA, em português, sem escrever código.',
  },
  {
    p: 'Quanto tempo leva por dia?',
    r: 'Cada lição leva uns 3 minutinhos. Uma por dia já mantém sua sequência de dias de corre.',
  },
  {
    p: 'Funciona no celular?',
    r: 'Funciona no navegador do celular e do computador. No celular dá pra pôr a Lábia na tela de início e usar como app, com aviso pra não perder o dia.',
  },
  {
    p: 'O que eu aprendo?',
    r: 'São 7 trilhas: Vendas, Prospecção, Vibe coding, Inteligência artificial, Automação e agentes, Vídeo e conteúdo com IA e Cibersegurança. Cada uma vai do básico ao nível profissional.',
  },
  {
    p: 'Como funciona o treino com cliente de IA?',
    r: 'A IA faz o papel de um cliente difícil: diz que tá caro, que vai pensar, que já tem alguém. Você responde do seu jeito e no fim ganha uma nota com dica do que melhorar.',
  },
  {
    p: 'Posso cancelar um plano pago?',
    r: 'Pode, quando quiser e sem multa. O plano vale até o fim do período pago. E se pedir em até 7 dias depois de assinar, recebe o dinheiro de volta.',
  },
] as const;

const dadosEstruturados = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: perguntas.map(({ p, r }) => ({
    '@type': 'Question',
    name: p,
    acceptedAnswer: { '@type': 'Answer', text: r },
  })),
});

export function Perguntas() {
  return (
    <section className="perguntas" aria-labelledby="t-perguntas">
      <div className="container perguntas-conteudo">
        <h2 id="t-perguntas">Perguntas que todo mundo faz</h2>
        {perguntas.map(({ p, r }) => (
          <details key={p} className="pergunta">
            <summary>{p}</summary>
            <p>{r}</p>
          </details>
        ))}
        <p className="perguntas-mais">
          Quer ver tudo o que dá pra aprender? <Link to={rotas.aprender}>Conhece as trilhas</Link>.
        </p>
      </div>
      <script type="application/ld+json">{dadosEstruturados}</script>
    </section>
  );
}
