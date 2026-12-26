var CACHE = "se3rati-v45";
var ASSETS = ['./', 'index.html', 'reminders.js', 'app.js', 'i18n.js', 'academy-data.js', 'store.js', 'gate.js', 'guide.js', 'foods.js', 'foods-eg.js', 'foods-usda.js', 'fooddb.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'foods/alex_liver.webp', 'foods/anise_tea.webp', 'foods/apple.webp', 'foods/arugula.webp', 'foods/avocado.webp', 'foods/baba_ghanoush.webp', 'foods/baladi.webp', 'foods/baladi_salad.webp', 'foods/balah_sham.webp', 'foods/basbousa.webp', 'foods/basturma.webp', 'foods/bechamel.webp', 'foods/beetroot.webp', 'foods/bouri.webp', 'foods/bramily.webp', 'foods/broccoli.webp', 'foods/burger.webp', 'foods/cabbage_mahshi.webp', 'foods/cashew.webp', 'foods/cauliflower_fried.webp', 'foods/cheese_cheddar.webp', 'foods/cheese_mozzarella.webp', 'foods/cheese_white.webp', 'foods/chicken.webp', 'foods/chicken_soup.webp', 'foods/chips.webp', 'foods/chocolate.webp', 'foods/cinnamon_tea.webp', 'foods/coffee.webp', 'foods/cola.webp', 'foods/corn.webp', 'foods/cornflakes.webp', 'foods/creme_caramel.webp', 'foods/egg_fried.webp', 'foods/eggplant.webp', 'foods/eggs_tomato.webp', 'foods/eish_sen.webp', 'foods/eshta.webp', 'foods/fasolia.webp', 'foods/fasolia_meat.webp', 'foods/fatta.webp', 'foods/feteer.webp', 'foods/figs_fresh.webp', 'foods/fino.webp', 'foods/freekeh.webp', 'foods/fries.webp', 'foods/ful.webp', 'foods/ful_oil.webp', 'foods/ful_sandwich.webp', 'foods/ful_tomato.webp', 'foods/ghee.webp', 'foods/ghorayeba.webp', 'foods/greek_yogurt.webp', 'foods/green_beans.webp', 'foods/guava_juice.webp', 'foods/halawa.webp', 'foods/halloumi.webp', 'foods/hawawshi.webp', 'foods/hazelnut.webp', 'foods/helba.webp', 'foods/hummus_dip.webp', 'foods/irksous.webp', 'foods/karkade.webp', 'foods/kharoub.webp', 'foods/kofta.webp', 'foods/kofta_sauce.webp', 'foods/konafa.webp', 'foods/koshari.webp', 'foods/lamb.webp', 'foods/lemon_juice.webp', 'foods/lentil_soup.webp', 'foods/lettuce.webp', 'foods/lisan_soup.webp', 'foods/liver.webp', 'foods/liver_sandwich.webp', 'foods/lobia.webp', 'foods/lubia_sauce.webp', 'foods/mackerel.webp', 'foods/mahalabia.webp', 'foods/mahshi.webp', 'foods/mango_juice.webp', 'foods/milk_full.webp', 'foods/molokhia.webp', 'foods/molokhia_chicken.webp', 'foods/moussaka.webp', 'foods/mushroom.webp', 'foods/oats.webp', 'foods/oj.webp', 'foods/okra.webp', 'foods/okra_meat.webp', 'foods/om_ali.webp', 'foods/pane.webp', 'foods/pasta_sauce.webp', 'foods/peanut_butter.webp', 'foods/peas.webp', 'foods/peas_carrots.webp', 'foods/petit_four.webp', 'foods/pigeon_mahshi.webp', 'foods/pistachio.webp', 'foods/pizza.webp', 'foods/potato_boiled.webp', 'foods/potato_stew.webp', 'foods/prickly_pear.webp', 'foods/qatayef.webp', 'foods/quinoa.webp', 'foods/rayeb.webp', 'foods/reqaq.webp', 'foods/rice_brown.webp', 'foods/rice_moammar.webp', 'foods/rice_pudding.webp', 'foods/rice_vermicelli.webp', 'foods/ringa.webp', 'foods/sahlab.webp', 'foods/salad.webp', 'foods/salmon.webp', 'foods/sardine_fried.webp', 'foods/sausage.webp', 'foods/sausage_sandwich.webp', 'foods/shakshuka.webp', 'foods/shami_bread.webp', 'foods/shawarma.webp', 'foods/sheikh_mahshi.webp', 'foods/shrimp_fried.webp', 'foods/simit.webp', 'foods/sobia.webp', 'foods/spinach_meat.webp', 'foods/sugarcane.webp', 'foods/sweet_potato.webp', 'foods/taameya.webp', 'foods/taameya_sandwich.webp', 'foods/tahini.webp', 'foods/tahini_sauce.webp', 'foods/tamarind_drink.webp', 'foods/taro_stew.webp', 'foods/tea.webp', 'foods/tea_milk.webp', 'foods/toast.webp', 'foods/torshi.webp', 'foods/tuna_oil.webp', 'foods/turkey.webp', 'foods/u167746.webp', 'foods/u167762.webp', 'foods/u167765.webp', 'foods/u168153.webp', 'foods/u168191.webp', 'foods/u168409.webp', 'foods/u168462.webp', 'foods/u169094.webp', 'foods/u169097.webp', 'foods/u169118.webp', 'foods/u169134.webp', 'foods/u169230.webp', 'foods/u169231.webp', 'foods/u169640.webp', 'foods/u169700.webp', 'foods/u169751.webp', 'foods/u169753.webp', 'foods/u169910.webp', 'foods/u169928.webp', 'foods/u169949.webp', 'foods/u169975.webp', 'foods/u169986.webp', 'foods/u169988.webp', 'foods/u170000.webp', 'foods/u170026.webp', 'foods/u170112.webp', 'foods/u170150.webp', 'foods/u170187.webp', 'foods/u170393.webp', 'foods/u170416.webp', 'foods/u170457.webp', 'foods/u170493.webp', 'foods/u170567.webp', 'foods/u170688.webp', 'foods/u171284.webp', 'foods/u171287.webp', 'foods/u171413.webp', 'foods/u171697.webp', 'foods/u171804.webp', 'foods/u171986.webp', 'foods/u172179.webp', 'foods/u172388.webp', 'foods/u172421.webp', 'foods/u173044.webp', 'foods/u173420.webp', 'foods/u173424.webp', 'foods/u173430.webp', 'foods/u173756.webp', 'foods/u173799.webp', 'foods/u173806.webp', 'foods/u173944.webp', 'foods/u174034.webp', 'foods/u174683.webp', 'foods/u175177.webp', 'foods/u175180.webp', 'foods/veg_soup.webp', 'foods/zalabya.webp', 'foods/zucchini.webp', 'foods/zucchini_mahshi.webp'];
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

/* ---------- تذكير الوجبات: إشعار بيوصل من السيرفر والتطبيق مقفول ---------- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {
    try { d = { body: e.data ? e.data.text() : '' }; } catch (e2) { d = {}; }
  }
  var title = d.title || 'اعرف جسمك';
  var opts = {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || ('se3rati-meal-' + (d.slot || 'x')),
    renotify: true,
    dir: d.dir || 'rtl',
    lang: d.lang || 'ar',
    vibrate: [90, 60, 90],
    data: { url: d.url || './?view=add', slot: d.slot || '' }
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {};
  var target = self.registration.scope;
  try { target = new URL(data.url || './', self.registration.scope).href; } catch (err) { }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) !== 0) continue;
      return c.focus().then(function (cl) {
        if (cl && cl.postMessage && data.slot) cl.postMessage({ type: 'se3rati-reminder', slot: data.slot });
        return cl;
      }).catch(function () { return null; });
    }
    return self.clients.openWindow(target);
  }));
});
