/* عاداتي برو — عامل الخدمة للعمل دون إنترنت */
importScripts('version.js?b=40');
const CACHE = 'habits-pro-' + self.APP_BUILD;
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'qr.js',
  'sync.js',
  'push.js',
  'boot.js',
  'version.js',
  'manifest.webmanifest',
  'icon.svg',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // كل ملف يُخزن مستقلاً: فشل ملف واحد (مثل أيقونة) لا يوقف العمل دون إنترنت
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(ASSETS.map((asset) => cache.add(new Request(asset, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        // تنبيه "تم التحديث" فقط لو كان في نسخة قديمة فعلاً (مو أول تثبيت)
        const old = keys.filter((k) => k !== CACHE && k.indexOf('habits-pro-') === 0);
        return Promise.all(old.map((k) => caches.delete(k))).then(() => old.length > 0);
      })
      .then((wasUpdate) => self.clients.claim().then(() => wasUpdate))
      .then((wasUpdate) => wasUpdate ? self.clients.matchAll({ type: 'window' }) : [])
      .then((list) => list.forEach((c) => { try { c.postMessage({ type: 'sw-updated' }); } catch (e) {} }))
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  // صفحات التنقل: الشبكة أولاً، وعند انقطاع الإنترنت نرجع النسخة المخزنة
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'reload' })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // الأصول: الشبكة أولاً (حتى يصل التحديث فوراً)، وعند انقطاع الإنترنت النسخة المخزنة
  event.respondWith(
    fetch(req, { cache: 'reload' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});

// تذكيرات Web Push: نعرض إشعاراً دائماً (iOS يشترط ذلك)
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(self.registration.showNotification(d.title || 'عاداتي برو 🔔', {
    body: d.body || 'حان وقت عادتك',
    tag: d.tag || 'habit',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow((event.notification.data && event.notification.data.url) || './');
  }));
});

// لو المتصفح جدّد/ألغى اشتراك الـ push: نبلّغ الصفحة لتعيد الاشتراك وتحفظه
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => list.forEach((c) => { try { c.postMessage({ type: 'push-resubscribe' }); } catch (e) {} })));
});
