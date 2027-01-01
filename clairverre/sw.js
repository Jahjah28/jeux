// Le jeu vient du réseau quand il y en a, sinon de la copie gardée sur le téléphone
const CACHE = 'clairverre';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', copy))); }
    return r;
  }).catch(() => caches.match('./')));
});

// Notification envoyée quand l'autre joueur a joué et que le jeu n'est pas à l'écran
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.t || 'Clairverre', {body: d.b || 'Ta partie a avancé.', tag: 'clairverre', renotify: true, icon: 'icone.png', lang: 'fr'}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(l => { const c = l.find(x => x.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow('./'); }));
});
