import { fraseDaOfensiva } from './convite';

export type Formato = 'stories' | 'feed';

const LARGURA = 1080;
const ALTURA: Record<Formato, number> = { stories: 1920, feed: 1080 };
const FONTE = 'Fredoka, ui-rounded, system-ui, sans-serif';

function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => {
      ok(img);
    };
    img.onerror = falha;
    img.src = src;
  });
}

/** Quebra a frase em linhas que cabem na largura. */
function linhas(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const saida: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && atual) {
      saida.push(atual);
      atual = palavra;
    } else atual = teste;
  }
  if (atual) saida.push(atual);
  return saida;
}

/**
 * Imagem da ofensiva pra postar (00-ideia-base.md, 7.1): Papo, número grande, frase e o link de convite.
 * 9:16 pra Stories e Status, 1:1 pro feed. Tudo desenhado aqui no aparelho, sem servidor.
 */
export async function gerarImagemDaOfensiva(dias: number, link: string, formato: Formato): Promise<Blob> {
  const altura = ALTURA[formato];
  const alto = formato === 'stories';
  const tela = document.createElement('canvas');
  tela.width = LARGURA;
  tela.height = altura;
  const ctx = tela.getContext('2d');
  if (!ctx) throw new Error('Sem canvas');
  await Promise.all([document.fonts.load(`700 100px ${FONTE}`), document.fonts.load(`600 40px ${FONTE}`)]);
  const papo = await carregarImagem('/icons/icon-512.png');

  const fundo = ctx.createLinearGradient(0, 0, 0, altura);
  fundo.addColorStop(0, '#ff7a2e');
  fundo.addColorStop(1, '#cc4a0a');
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, LARGURA, altura);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const meio = LARGURA / 2;
  let y = alto ? 260 : 110;

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${alto ? 72 : 56}px ${FONTE}`;
  ctx.fillText('Lábia', meio, y);

  const ladoPapo = alto ? 460 : 230;
  y += alto ? 70 : 30;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(meio - ladoPapo / 2, y, ladoPapo, ladoPapo, ladoPapo * 0.24);
  ctx.clip();
  ctx.drawImage(papo, meio - ladoPapo / 2, y, ladoPapo, ladoPapo);
  ctx.restore();
  y += ladoPapo + (alto ? 300 : 190);

  ctx.font = `700 ${alto ? 330 : 210}px ${FONTE}`;
  ctx.fillStyle = '#8f3305';
  ctx.fillText(String(dias), meio, y + 14);
  ctx.fillStyle = '#ffc23d';
  ctx.fillText(String(dias), meio, y);

  y += alto ? 100 : 72;
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${alto ? 80 : 58}px ${FONTE}`;
  ctx.fillText(dias === 1 ? 'dia de corre' : 'dias de corre', meio, y);

  y += alto ? 110 : 70;
  ctx.font = `600 ${alto ? 54 : 40}px ${FONTE}`;
  for (const l of linhas(ctx, fraseDaOfensiva(dias), LARGURA - 200)) {
    ctx.fillText(l, meio, y);
    y += alto ? 70 : 50;
  }

  // Cartão do convite no pé da imagem.
  const altoCartao = alto ? 230 : 150;
  const topoCartao = altura - altoCartao - (alto ? 140 : 50);
  ctx.fillStyle = '#fff7ee';
  ctx.beginPath();
  ctx.roundRect(90, topoCartao, LARGURA - 180, altoCartao, 40);
  ctx.fill();
  ctx.fillStyle = '#4b5563';
  ctx.font = `600 ${alto ? 44 : 32}px ${FONTE}`;
  ctx.fillText('Aprende comigo, é de graça:', meio, topoCartao + (alto ? 90 : 60));
  ctx.fillStyle = '#cc4a0a';
  ctx.font = `700 ${alto ? 48 : 36}px ${FONTE}`;
  ctx.fillText(link.replace(/^https:\/\//, ''), meio, topoCartao + (alto ? 170 : 115), LARGURA - 240);

  return new Promise((ok, falha) => {
    tela.toBlob((b) => {
      if (b) ok(b);
      else falha(new Error('Sem imagem'));
    }, 'image/png');
  });
}
