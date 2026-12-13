import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { prepararDocumento } from '@/app/boot';
import { iniciarSplash } from '@/app/splash';
import { iniciarTema } from '@/app/tema';
import { guardarOrigem } from '@/features/auth/aceite';
import { ouvirPedidoDeInstalar } from '@/features/avisos/aparelho';
import { criarRoteador } from '@/routes/router';
import { reportarErro } from '@/services/logger';
import './styles/index.css';

// Antes de pintar: classes que decidem se anima (ver src/app/boot.ts).
prepararDocumento();
iniciarTema();
ouvirPedidoDeInstalar();
guardarOrigem();

// Quem já entrou neste aparelho (o cookie labia_csrf vive 1 ano junto com a sessão) abre direto no app.
// Se a sessão tiver caído, a área logada manda pro /entrar, então não tem loop.
if (location.pathname === '/' && document.cookie.includes('labia_csrf=')) {
  history.replaceState(null, '', '/trilhas');
}

// Aba aberta antes de uma atualização pede pedaço de página que não existe mais: recarrega e pega a versão nova.
// Uma vez por minuto no máximo, pra não ficar em loop se o problema for outro (sem internet, por exemplo).
window.addEventListener('vite:preloadError', () => {
  try {
    const ultima = Number(sessionStorage.getItem('labia_recarregou') ?? 0);
    if (Date.now() - ultima < 60_000) return;
    sessionStorage.setItem('labia_recarregou', String(Date.now()));
  } catch {
    return;
  }
  window.location.reload();
});

const raiz = document.getElementById('root');
if (!raiz) throw new Error('Elemento #root não encontrado no index.html');

createRoot(raiz, {
  onUncaughtError: (erro) => {
    reportarErro(erro, 'erro não tratado');
  },
}).render(
  <StrictMode>
    <RouterProvider router={criarRoteador()} />
  </StrictMode>,
);

iniciarSplash();
