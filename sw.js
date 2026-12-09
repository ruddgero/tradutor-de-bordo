// Tradutor de Bordo — service worker: guarda o app no celular e libera o modo multi-thread (mais rápido)
const V = 'tb-v3';
const SHELL = ['./', './index.html', './app.js', './phrases.js', './worker.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './lib/transformers.min.js',
  './lib/ort-wasm-simd-threaded.jsep.mjs', './lib/ort-wasm-simd-threaded.jsep.wasm'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((k) => k.startsWith('tb-') && k !== V).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function isolate(res) {
  if (!res || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy', 'credentialless');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // modelos de IA: o próprio motor guarda no cache
  // Com internet: busca a versão nova (até 4 s) e guarda. Sem internet: usa a cópia guardada.
  e.respondWith((async () => {
    const cache = await caches.open(V);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit && url.pathname.endsWith('.wasm')) return isolate(hit); // arquivo grande do motor: não baixa de novo
    const net = fetch(req).then((r) => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    let res = await Promise.race([net, new Promise((ok) => setTimeout(() => ok(null), 4000))]);
    res = res || hit || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    return isolate(res || new Response('Offline', { status: 503 }));
  })());
});
