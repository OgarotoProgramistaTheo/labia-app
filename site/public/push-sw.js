// Avisos do Papo (Web Push). Entra no service worker gerado pelo vite-plugin-pwa (workbox.importScripts).
self.addEventListener('push', (evento) => {
  let aviso = { title: 'Lábia', body: 'O Papo tem uma lição pra você.', url: '/trilhas' };
  try {
    aviso = { ...aviso, ...evento.data.json() };
  } catch {
    // Sem dados ou dados estranhos: fica o aviso padrão.
  }
  // Só caminhos do próprio site.
  const url = typeof aviso.url === 'string' && aviso.url.startsWith('/') ? aviso.url : '/trilhas';
  evento.waitUntil(
    self.registration.showNotification(aviso.title, {
      body: aviso.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'lembrete',
      data: { url },
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const url = evento.notification.data?.url ?? '/trilhas';
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      const aberta = janelas.find((j) => 'focus' in j);
      if (aberta) return aberta.navigate(url).then((j) => (j ?? aberta).focus());
      return self.clients.openWindow(url);
    }),
  );
});
