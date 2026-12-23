// تنبيهات لقمة هنية: يعرض التنبيه، والضغط عليه يفتح الصفحة المطلوبة
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.split('#')[0] === url.split('#')[0] && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
