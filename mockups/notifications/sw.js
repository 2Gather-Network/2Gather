self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = { title: '2Appear', body: 'You have a new message' };
  try { d = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: '/logo.png' }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (open) {
    var here = open.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; })[0];
    return here ? here.focus() : self.clients.openWindow('./');
  }));
});
