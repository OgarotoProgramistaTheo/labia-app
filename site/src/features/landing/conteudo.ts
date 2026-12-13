/**
 * Textos da página inicial. Tom: informal, BR, sem travessão, sem emoji (ver NOTAS.md, Escrita).
 * Mudou texto? Mude aqui, não no componente.
 */

/** O que o Papo fala na abertura. A primeira aparece sozinha; as outras quando cutucam ele. */
export const falasDoPapo = [
  'Eu sou o Papo. Vou te ensinar a ter lábia.',
  'Opa, me cutucou? Bora pra primeira lição',
  'Dica de graça: quem pergunta mais, vende mais',
  'Cliente disse que tá caro? Eu te ensino a responder',
  '3 minutinhos por dia e você já sai na frente',
  'Pode cutucar, eu não mordo. Só dou umas bicadas',
] as const;

export type CategoriaTrilha = 'vender' | 'criar' | 'proteger';
export type IconeTrilha = 'etiqueta' | 'alvo' | 'codigo' | 'brilho' | 'raio' | 'video' | 'escudo';

export interface TrilhaResumo {
  nome: string;
  resumo: string;
  categoria: CategoriaTrilha;
  icone: IconeTrilha;
}

/** Vitrine das trilhas (texto de marketing). O catálogo de verdade virá da API: ver src/schemas/catalogo.ts. */
export const trilhas: readonly TrilhaResumo[] = [
  {
    nome: 'Vendas',
    resumo: 'Do primeiro papo até o sim do cliente, sem parecer chato.',
    categoria: 'vender',
    icone: 'etiqueta',
  },
  {
    nome: 'Prospecção',
    resumo: 'Onde achar cliente e o que mandar na primeira mensagem.',
    categoria: 'vender',
    icone: 'alvo',
  },
  {
    nome: 'Vibe coding',
    resumo: 'Cria site e app pedindo pra IA, sem saber programar.',
    categoria: 'criar',
    icone: 'codigo',
  },
  {
    nome: 'Inteligência artificial',
    resumo: 'Prompt que funciona e IA no seu dia a dia.',
    categoria: 'criar',
    icone: 'brilho',
  },
  {
    nome: 'Automação e agentes',
    resumo: 'Atendente de IA no WhatsApp e tarefa que roda sozinha.',
    categoria: 'criar',
    icone: 'raio',
  },
  {
    nome: 'Vídeo e conteúdo com IA',
    resumo: 'Roteiro, edição e vídeo que prende do começo ao fim.',
    categoria: 'criar',
    icone: 'video',
  },
  {
    nome: 'Cybersegurança',
    resumo: 'Protege você, o que você cria e o seu cliente.',
    categoria: 'proteger',
    icone: 'escudo',
  },
];

export const nomeDaCategoria: Record<CategoriaTrilha, string> = {
  vender: 'Vender',
  criar: 'Criar',
  proteger: 'Proteger',
};

export const porQue = {
  licao: {
    titulo: 'Parece jogo. E ensina de verdade.',
    texto:
      'Lição de 3 minutinhos, com pergunta, exemplo e resposta na hora. Acertou, ganha XP. Errou, o Papo explica. É de graça e você nem vê o tempo passar.',
  },
  criar: {
    titulo: 'Aprende fazendo coisa de verdade',
    texto:
      'Nas trilhas de criar, você monta site, atendente de IA e vídeo pedindo pra IA, sem saber programar. Sai de lá com coisa pronta pra mostrar pro cliente.',
  },
  vidaReal: {
    titulo: 'Com exemplo da vida real',
    texto:
      'Nada de teoria chata. Você aprende com o que acontece todo dia: cliente que pergunta preço, que pede desconto, que some depois do orçamento.',
  },
  sequencia: {
    titulo: 'Todo dia um pouquinho',
    texto:
      'Três minutinhos por dia já contam. Cada dia seguido o fogo sobe, e quem tá no pique sobe no ranking da semana.',
  },
} as const;
