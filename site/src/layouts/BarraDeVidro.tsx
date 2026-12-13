import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { rotas } from '@/routes/paths';
import { prefereMenosMovimento } from '@/utils/motion';

export interface ItemDaBarra {
  para: string;
  nome: string;
  icone: ReactNode;
}

/** Mapa de deslocamento de uma lente com cantos arredondados: a imagem entorta perto da borda, como vidro grosso. */
function mapaDeRefracao(w: number, h: number, raio: number, faixa: number) {
  const tela = document.createElement('canvas');
  tela.width = w;
  tela.height = h;
  const ctx = tela.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  const sdf = (x: number, y: number) => {
    const qx = Math.abs(x - w / 2) - (w / 2 - raio);
    const qy = Math.abs(y - h / 2) - (h / 2 - raio);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - raio;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = -sdf(x + 0.5, y + 0.5); // distância até a borda, positiva por dentro
      let dx = 0;
      let dy = 0;
      if (d > 0 && d < faixa) {
        const forca = (1 - d / faixa) ** 2;
        const nx = sdf(x + 1.5, y + 0.5) - sdf(x - 0.5, y + 0.5);
        const ny = sdf(x + 0.5, y + 1.5) - sdf(x + 0.5, y - 0.5);
        const n = Math.hypot(nx, ny) || 1;
        // puxa a imagem pra dentro perto da borda: o fundo parece dobrar na curva do vidro
        dx = (-nx / n) * forca;
        dy = (-ny / n) * forca;
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return tela.toDataURL();
}

// Refração no fundo só funciona no Chrome/Android (backdrop-filter com filtro SVG). No Safari fica o vidro sem a curva.
const refrataNoFundo = () =>
  typeof navigator !== 'undefined' &&
  navigator.userAgent.includes('Chrome/') &&
  !/iPhone|iPad/.test(navigator.userAgent);

// No computador a barra vira o menu do lado: sem bolha, sem arrastar.
const horizontal = () => !window.matchMedia('(min-width: 1024px)').matches;

function indiceAtivo(pathname: string, itens: ItemDaBarra[]) {
  return itens.findIndex(
    (i) => pathname === i.para || (i.para === rotas.trilhas && pathname.startsWith('/trilha/')),
  );
}

/**
 * Barra de baixo no estilo Liquid Glass do iOS 26: vidro com brilho na borda e uma bolha que dá pra arrastar.
 * Arrastando, a bolha cresce, estica com a velocidade e mostra os ícones ampliados por baixo (a lente).
 * Soltou, ela encaixa na aba mais perto e abre a página. Tocar numa aba continua sendo um link normal.
 * No computador a barra vira o menu do lado e a bolha some (CSS).
 */
export function BarraDeVidro({ itens }: { itens: ItemDaBarra[] }) {
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const ativo = indiceAtivo(pathname, itens);
  const barra = useRef<HTMLDivElement>(null);
  const bolha = useRef<HTMLDivElement>(null);
  const lente = useRef<HTMLDivElement>(null);
  const [mapas, setMapas] = useState<{
    barra: string;
    bolha: string;
    w: number;
    h: number;
    bw: number;
    bh: number;
  }>();

  // Estado da física (fora do React: muda a cada quadro).
  const f = useRef({
    x: 0,
    v: 0,
    alvo: 0, // posição da bolha
    erguida: 0,
    ve: 0,
    alvoErguida: 0, // 0 parada, 1 levantada (arrastando)
    largura: 0,
    arrastando: false,
    inicioX: 0,
    arrastou: false,
    quadro: 0,
    ultimo: 0,
    pronta: false,
  });

  // a lista tem 4px de folga de cada lado; as abas dividem o resto
  const largura = () => ((barra.current?.clientWidth ?? 8) - 8) / itens.length;

  function desenhar() {
    const s = f.current;
    const b = bolha.current;
    const l = lente.current;
    if (!b || !l) return;
    const lw = s.largura;
    const mov = prefereMenosMovimento() ? 0 : Math.min(Math.abs(s.v) / 2600, 0.28);
    const sx = 1 + 0.22 * s.erguida + mov;
    const sy = 1 + 0.22 * s.erguida - mov * 0.45;
    b.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    b.style.setProperty('--erguida', s.erguida.toFixed(3));
    // A lente desfaz a escala da bolha e amplia os ícones por conta própria, centrada na bolha.
    const zoom = 1 + 0.18 * s.erguida;
    l.style.transformOrigin = `${(lw / 2).toFixed(2)}px 50%`;
    l.style.transform = `scale(${(zoom / sx).toFixed(3)},${(zoom / sy).toFixed(3)}) translate3d(${(-s.x).toFixed(2)}px,0,0)`;
    // As abas reais somem embaixo da bolha (a lente já mostra elas por cima); assim não aparece ícone dobrado.
    const centro = s.x + lw / 2;
    barra.current?.querySelectorAll<HTMLElement>('ul .casca-item').forEach((el, i) => {
      const longe = horizontal() ? Math.abs(i * lw + lw / 2 - centro) / (lw * 0.85) : 1;
      el.style.opacity = Math.min(1, Math.max(0, longe)).toFixed(2);
    });
  }

  function passo(agora: number) {
    const s = f.current;
    const dt = Math.min(0.032, (agora - (s.ultimo || agora)) / 1000 || 0.016);
    s.ultimo = agora;
    // molas: posição mais firme arrastando (segue o dedo), mais solta encaixando (o balanço do iOS)
    const [k, c] = s.arrastando ? [900, 48] : [320, 24];
    s.v += (k * (s.alvo - s.x) - c * s.v) * dt;
    s.x += s.v * dt;
    s.ve += (500 * (s.alvoErguida - s.erguida) - 30 * s.ve) * dt;
    s.erguida = Math.max(0, s.erguida + s.ve * dt);
    desenhar();
    const parado =
      Math.abs(s.alvo - s.x) < 0.3 &&
      Math.abs(s.v) < 5 &&
      Math.abs(s.alvoErguida - s.erguida) < 0.002 &&
      Math.abs(s.ve) < 0.02;
    if (parado && !s.arrastando) {
      s.x = s.alvo;
      s.v = 0;
      s.erguida = s.alvoErguida;
      desenhar();
      s.quadro = 0;
      s.ultimo = 0;
      return;
    }
    s.quadro = requestAnimationFrame(passo);
  }
  const animar = () => {
    if (!f.current.quadro) f.current.quadro = requestAnimationFrame(passo);
  };

  // Mede a barra, gera os mapas de refração e põe a bolha na aba certa sem animar.
  useLayoutEffect(() => {
    const el = barra.current;
    if (!el) return;
    const medir = () => {
      const s = f.current;
      s.largura = largura();
      if (lente.current) lente.current.style.width = `${String(el.clientWidth - 8)}px`;
      s.alvo = Math.max(0, ativo) * s.largura;
      if (!s.pronta || !s.quadro) s.x = s.alvo;
      s.pronta = true;
      desenhar();
      if (refrataNoFundo() && el.clientWidth > 0) {
        const w = Math.round(el.clientWidth);
        const h = Math.round(el.clientHeight);
        const bw = Math.round(s.largura);
        const bh = h - 8;
        setMapas((m) =>
          m?.w === w && m.h === h
            ? m
            : {
                barra: mapaDeRefracao(w, h, h / 2, 18),
                bolha: mapaDeRefracao(bw, bh, bh / 2, 16),
                w,
                h,
                bw,
                bh,
              },
        );
      }
    };
    medir();
    // navegador antigo (e o jsdom dos testes) não tem ResizeObserver: a barra funciona, só não remede ao girar
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itens.length]);

  // Trocou de página (tocando, voltando): a bolha desliza até a aba nova.
  useEffect(() => {
    const s = f.current;
    if (s.arrastando || ativo < 0) return;
    s.alvo = ativo * s.largura;
    if (s.x !== s.alvo) animar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo]);

  useEffect(
    () => () => {
      cancelAnimationFrame(f.current.quadro);
    },
    [],
  );

  const posicaoDoDedo = (clientX: number) => {
    const r = barra.current?.getBoundingClientRect();
    const s = f.current;
    if (!r) return s.x;
    return Math.min(Math.max(clientX - r.left - s.largura / 2, 0), r.width - s.largura);
  };

  function aoApertar(e: React.PointerEvent) {
    if (!horizontal() || e.button !== 0) return;
    const s = f.current;
    s.inicioX = e.clientX;
    s.arrastou = false;
    s.arrastando = false;
    // dedo em cima da bolha: ela já levanta, como no iOS
    const naBolha = Math.abs(posicaoDoDedo(e.clientX) - s.x) < s.largura * 0.6;
    if (naBolha) {
      s.alvoErguida = 1;
      animar();
    }
  }
  function aoMover(e: React.PointerEvent) {
    const s = f.current;
    if (!horizontal() || !(e.buttons & 1)) return;
    if (!s.arrastando && Math.abs(e.clientX - s.inicioX) > 8) {
      s.arrastando = true;
      s.arrastou = true;
      s.alvoErguida = 1;
      barra.current?.setPointerCapture(e.pointerId);
    }
    if (s.arrastando) {
      s.alvo = posicaoDoDedo(e.clientX);
      animar();
    }
  }
  function aoSoltar() {
    const s = f.current;
    s.alvoErguida = 0;
    if (s.arrastando) {
      s.arrastando = false;
      const i = Math.min(itens.length - 1, Math.max(0, Math.round(s.alvo / s.largura)));
      s.alvo = i * s.largura;
      const destino = itens[i];
      if (destino && i !== ativo) void navegar(destino.para);
      // o click que vem logo depois do arraste é engolido; depois disso a trava solta (nem todo toque gera click)
      setTimeout(() => {
        s.arrastou = false;
      }, 0);
    }
    animar();
  }

  return (
    <div
      ref={barra}
      className="vidro-barra"
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={aoSoltar}
      onClickCapture={(e) => {
        // depois de arrastar, o "click" que o navegador solta não pode abrir outra aba
        if (f.current.arrastou) {
          e.preventDefault();
          e.stopPropagation();
          f.current.arrastou = false;
        }
      }}
    >
      {mapas && (
        <svg className="vidro-filtros" width="0" height="0" aria-hidden="true" focusable="false">
          <filter
            id="vidro-refracao-barra"
            x="0"
            y="0"
            width={mapas.w}
            height={mapas.h}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={mapas.barra}
              x="0"
              y="0"
              width={mapas.w}
              height={mapas.h}
              preserveAspectRatio="none"
              result="mapa"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="mapa"
              scale="34"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter
            id="vidro-refracao-bolha"
            x="0"
            y="0"
            width={mapas.bw}
            height={mapas.bh}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={mapas.bolha}
              x="0"
              y="0"
              width={mapas.bw}
              height={mapas.bh}
              preserveAspectRatio="none"
              result="mapa"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="mapa"
              scale="40"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      <div className={mapas ? 'vidro-fundo refrata' : 'vidro-fundo'} aria-hidden="true" />
      <ul>
        {itens.map((item, i) => (
          <li key={item.para}>
            <Link
              to={item.para}
              className={i === ativo ? 'casca-item ativo' : 'casca-item'}
              aria-current={i === ativo ? 'page' : undefined}
              draggable={false}
            >
              <span className="casca-icone" aria-hidden="true">
                {item.icone}
              </span>
              <span className="casca-nome">{item.nome}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={bolha} className={mapas ? 'vidro-bolha refrata' : 'vidro-bolha'} aria-hidden="true">
        <div className="vidro-bolha-janela">
          <div ref={lente} className="vidro-lente">
            {itens.map((item) => (
              <span key={item.para} className="casca-item">
                <span className="casca-icone">{item.icone}</span>
                <span className="casca-nome">{item.nome}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
