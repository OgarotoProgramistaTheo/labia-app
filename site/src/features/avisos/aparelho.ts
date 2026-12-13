import { z } from 'zod';
import { api } from '@/services/http/api';

export type Aparelho = 'iphone' | 'android' | 'computador';

/** Que tipo de aparelho é, pra mostrar o passo a passo certo de pôr na tela de início. */
export function qualAparelho(ua = navigator.userAgent, toques = navigator.maxTouchPoints): Aparelho {
  // iPad novo se apresenta como Mac, mas tem tela de toque.
  if (/iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && toques > 1)) return 'iphone';
  if (ua.includes('Android')) return 'android';
  return 'computador';
}

/** Já abriu pelo ícone da tela de início (app instalado)? */
export function estaInstalado(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches;
}

/** Dá pra receber aviso neste navegador agora? (No iPhone, só com o app na tela de início.) */
export function temAvisos(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

interface PedidoDeInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let pedido: PedidoDeInstalar | null = null;

/** O Chrome do Android avisa uma vez, logo no começo, que dá pra instalar. Guarda pra usar no botão. */
export function ouvirPedidoDeInstalar(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedido = e as PedidoDeInstalar;
  });
}
export const podeInstalarDireto = () => pedido !== null;

/** Abre a janela de instalar do próprio navegador. true se a pessoa aceitou. */
export async function instalarDireto(): Promise<boolean> {
  if (!pedido) return false;
  await pedido.prompt();
  const { outcome } = await pedido.userChoice;
  pedido = null;
  return outcome === 'accepted';
}

function chaveEmBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

/** Pede permissão, inscreve o aparelho e manda pro servidor. Devolve a permissão final. */
export async function ativarAvisos(): Promise<NotificationPermission> {
  const permissao = await Notification.requestPermission();
  if (permissao !== 'granted') return permissao;
  const chave = await api.post('/banco/rpc/chave_push', {}, z.string().min(20));
  const registro = await navigator.serviceWorker.ready;
  const inscricao =
    (await registro.pushManager.getSubscription()) ??
    (await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: chaveEmBytes(chave),
    }));
  const { endpoint, keys } = inscricao.toJSON();
  await api.post(
    '/banco/rpc/salvar_inscricao_push',
    { p_endpoint: endpoint, p_p256dh: keys?.p256dh, p_auth: keys?.auth },
    z.boolean(),
  );
  return permissao;
}

/** Este aparelho está recebendo avisos agora? */
export async function avisosLigados(): Promise<boolean> {
  if (!temAvisos() || Notification.permission !== 'granted') return false;
  const registro = await navigator.serviceWorker.ready;
  return (await registro.pushManager.getSubscription()) !== null;
}

/** Para os avisos só neste aparelho: cancela no navegador e apaga do banco. */
export async function desativarAvisos(): Promise<void> {
  const registro = await navigator.serviceWorker.ready;
  const inscricao = await registro.pushManager.getSubscription();
  if (!inscricao) return;
  await api.post('/banco/rpc/remover_inscricao_push', { p_endpoint: inscricao.endpoint }, z.boolean());
  await inscricao.unsubscribe();
}
