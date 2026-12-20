var CACHE = "se3rati-v31";
var ASSETS = ['./', 'index.html', 'app.js', 'i18n.js', 'academy-data.js', 'store.js', 'gate.js', 'guide.js', 'foods.js', 'foods-eg.js', 'foods-usda.js', 'fooddb.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).catch(function () { }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  /* طلبات السيرفرات التانية (زي Supabase) متتحفظش ومتتقريش من الكاش —
     الكاش بتاعها بيتظبط في fooddb.js نفسه، ومنعزلهاش نرد بكاش قديم. */
  if (u.origin !== self.location.origin) return;
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { });
      }
      return res;
    }).catch(function () { return caches.match('index.html'); });
  }));
});
