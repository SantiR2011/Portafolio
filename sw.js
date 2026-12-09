// Service worker mínimo: primero la red (la página y los precios siempre se actualizan) y, sin conexión, la última copia guardada.
const C = 'patrimonio-v1'
self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './index.html', './manifest.json', './1796846083423~3.jpg'])).catch(() => {}))
})
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  // Solo archivos propios de la app: las consultas de precios (proxies, Finnhub, dolarapi) pasan sin tocar.
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith(
    fetch(e.request)
      .then((r) => { if (r.ok) { const c = r.clone(); caches.open(C).then((x) => x.put(e.request, c)) } return r })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))),
  )
})
