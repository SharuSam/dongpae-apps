importScripts('config.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// 서버는 빈 신호만 보냅니다. 업무 내용은 앱을 열어야 보입니다.
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification(self.APP.name, {
  body: '새 알림이 있습니다. 눌러서 확인하세요.', icon: 'icon-192.png', badge: 'badge.png', tag: 'new', renotify: true, vibrate: [200, 100, 200, 100, 200],
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow('./?from=note'));
});
