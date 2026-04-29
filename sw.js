// ===== SERVICE WORKER - PWA =====
const CACHE_NAME = 'lacy-lenski-v1';
const ASSETS = [
  '/', '/index.html', '/manifest.json',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.0',
  'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js',
  'https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js',
  'https://images.unsplash.com/photo-1523580494863-132a890389f2?w=1600'
];

// Install: Cache assets
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

// Activate: Clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Fetch: Cache-first strategy
self.addEventListener('fetch', (e) => {
  // Ignorar requisições de API ou externas não listadas
  if (e.request.url.includes('lacylenski.edu.br') || e.request.url.startsWith('http')) {
    e.respondWith(caches.match(e.request).then(res => res || fetch(e.request).then(resp => {
      // Cache apenas GET e recursos estáticos
      if (e.request.method === 'GET' && e.request.url.match(/\.(css|js|png|jpg|svg|woff2?)$/i)) {
        const clone = resp.clone(); caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
      }
      return resp;
    }).catch(() => caches.match('/index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
  }
});

// Push notifications (simulado)
self.addEventListener('push', (e) => {
  const data = e.data?.json() || { title: 'Escola Lacy Lenski', body: 'Nova atualização disponível!', icon: '/icons/icon-192.png' };
  e.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: data.icon, badge: '/icons/icon-192.png', tag: data.tag }));
});

// Background sync (para envio offline de formulários)
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-forms') {
    e.waitUntil(/* Lógica para enviar formulários pendentes */ console.log('Sync de formulários executado'));
  }
});