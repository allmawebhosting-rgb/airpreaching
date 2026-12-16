/* AirPreaching service worker — Web Push only.
   No fetch caching: the app must always load fresh (v28/v29 markers). */
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (_) {
    data = { title: 'AirPreaching', body: e.data ? e.data.text() : '' };
  }
  const title = data.title || 'AirPreaching';
  const options = {
    body: data.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: data.tag || data.kind || 'airpreaching',
    renotify: true,
    data: { url: data.url || '/' },
  };
  e.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          if ('navigate' in client && url !== '/') client.navigate(url).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

self.addEventListener('pushsubscriptionchange', (e) => {
  /* Browser rotated the subscription: re-subscribe with the same key.
     The app re-saves the endpoint next time it opens / Enable is tapped. */
  const key = e.oldSubscription && e.oldSubscription.options
    ? e.oldSubscription.options.applicationServerKey : null;
  if (!key) return;
  e.waitUntil(
    self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
      .catch(() => {})
  );
});
