/* Keeps the program on the device, so that it also opens without internet. It keeps no data of the office. */
const NAME = 'largus-follow-up-1', FILES = ['./', 'index.html', 'app.css', 'core.js', 'checks.js', 'practice.js', 'reader.js', 'countries.js', 'learn.js', 'ui.js'];
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('largus-follow-up') && n !== NAME).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(NAME).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
