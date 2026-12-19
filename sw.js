// Service worker: приложение открывается без интернета (оболочка в кэше), данные сервера всегда свежие.
const CACHE = 'ordo-v1';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'src/css/base.css', 'src/css/app.css', 'src/vendor/supabase.js',
  'src/js/icons.js', 'src/js/data.js', 'src/js/reco.js', 'src/js/core.js', 'src/js/i18n.js', 'src/js/i18n-ui.js', 'src/js/api.js', 'src/js/shell.js',
  'src/js/views/auth.js', 'src/js/views/home.js', 'src/js/views/sections.js', 'src/js/views/me.js', 'src/js/views/stats.js', 'src/js/actions.js',
  'public/icons/icon-192.png', 'public/icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // запросы к Supabase и шрифтам идут напрямую
  // Сначала сеть (чтобы после деплоя сразу была новая версия), при отсутствии сети — кэш
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
