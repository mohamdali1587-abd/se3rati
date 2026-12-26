var CACHE = "se3rati-v35";
var ASSETS = ['./', 'index.html', 'app.js', 'i18n.js', 'academy-data.js', 'store.js', 'gate.js', 'guide.js', 'foods.js', 'foods-eg.js', 'foods-usda.js', 'fooddb.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'foods/ful.webp', 'foods/taameya.webp', 'foods/koshari.webp', 'foods/baladi.webp', 'foods/molokhia.webp', 'foods/mahshi.webp', 'foods/hawawshi.webp', 'foods/bechamel.webp', 'foods/chocolate.webp', 'foods/ful_oil.webp', 'foods/fino.webp', 'foods/eish_sen.webp', 'foods/moussaka.webp', 'foods/feteer.webp', 'foods/lentil_soup.webp', 'foods/shakshuka.webp', 'foods/pasta_sauce.webp', 'foods/rice_vermicelli.webp', 'foods/rice_moammar.webp', 'foods/kofta_sauce.webp', 'foods/potato_stew.webp', 'foods/fasolia.webp', 'foods/lobia.webp', 'foods/okra.webp', 'foods/baladi_salad.webp', 'foods/lamb.webp', 'foods/kofta.webp', 'foods/liver.webp', 'foods/salmon.webp', 'foods/mackerel.webp', 'foods/tuna_oil.webp', 'foods/egg_fried.webp', 'foods/sausage.webp', 'foods/pane.webp', 'foods/u173424.webp', 'foods/cheese_white.webp', 'foods/cheese_cheddar.webp', 'foods/cheese_mozzarella.webp', 'foods/milk_full.webp', 'foods/greek_yogurt.webp', 'foods/rice_brown.webp', 'foods/toast.webp', 'foods/potato_boiled.webp', 'foods/fries.webp', 'foods/sweet_potato.webp', 'foods/oats.webp', 'foods/hummus_dip.webp', 'foods/u169753.webp', 'foods/salad.webp', 'foods/u170457.webp', 'foods/u168409.webp', 'foods/u170026.webp', 'foods/u170000.webp', 'foods/apple.webp', 'foods/u173944.webp', 'foods/u169097.webp', 'foods/u174683.webp', 'foods/u167762.webp', 'foods/u169910.webp', 'foods/u167765.webp', 'foods/u168191.webp', 'foods/tea.webp', 'foods/coffee.webp', 'foods/oj.webp', 'foods/cola.webp', 'foods/pizza.webp', 'foods/burger.webp', 'foods/shawarma.webp'];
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
