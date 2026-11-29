// Demo: le richieste al gateway passano alla pagina, che le serve da sé. Lo stato vive nella pagina.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !/^\/(api|audio)\//.test(url.pathname)) return;
  e.respondWith((async () => {
    const pagina = await self.clients.get(e.clientId);
    if (!pagina) return new Response('{"ok":false,"error":"ricarica la pagina"}', { status: 503 });
    const body = e.request.method === 'GET' ? null : await e.request.arrayBuffer();
    const r = await new Promise((resolve) => {
      const canale = new MessageChannel();
      canale.port1.onmessage = (m) => resolve(m.data);
      pagina.postMessage({ method: e.request.method, url: url.pathname + url.search, headers: Object.fromEntries(e.request.headers), body }, [canale.port2]);
    });
    return new Response([204, 304].includes(r.status) ? null : r.body, { status: r.status, headers: r.headers });
  })());
});
