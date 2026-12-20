/* اعرف جسمك — كاش مشترك لبيانات المنتجات.
   الترتيب: كاش المتصفح ← كاش السيرفر (select مفتوح) ← سيرفرنا (Edge Function) اللي بيجيب من Open Food Facts ويتحقق ويكتب.
   الكتابة في الجدول بقت من السيرفر بس. لو السيرفر وقع أو رجّع خطأ، التطبيق بيكمل من Open Food Facts مباشرة زي الأول. */
window.FOODDB = (function () {
  'use strict';
  var URL = 'https://glvkkbqtgwfezurkbmek.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdmtrYnF0Z3dmZXp1cmtibWVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxNjM4OTAsImV4cCI6MjEwOTczOTg5MH0.5yu6-kfwmbTnQ57w4LbutNzVEBZSRSly86v68YJAW88';
  var FN = URL + '/functions/v1/food-cache';
  var tableOn = true;
  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : null; }
  function ok(v) { return v && v.kcal !== null && v.p !== null && v.c !== null && v.f !== null; }
  function headers() { return { apikey: KEY, Authorization: 'Bearer ' + KEY }; }

  /* القراءة من كاش السيرفر (select عادي) */
  function sharedGet(code) {
    if (!tableOn) return Promise.resolve(null);
    return fetch(URL + '/rest/v1/se3rati_food_cache?code=eq.' + encodeURIComponent(code) +
      '&select=code,name,brand,kcal,p,c,f,source&limit=1', { headers: headers() })
      .then(function (r) {
        if (!r.ok) { if (r.status === 404 || r.status === 400) tableOn = false; return null; }
        return r.json().then(function (a) {
          var row = a && a[0]; if (!row) return null;
          var v = { kcal: n(row.kcal), p: n(row.p), c: n(row.c), f: n(row.f) };
          if (!ok(v)) return null;
          return { name: row.name, brand: row.brand, v: v, source: row.source || 'off' };
        });
      })
      .catch(function () { return null; });
  }

  /* السيرفر بياخد الباركود بس: بيجيب البيانات من Open Food Facts، يتحقق منها، ويكتبها في الكاش.
     بيرجع { ok: true, product } أو { ok: true, product: null } لو المنتج مش موجود، أو { ok: false } لو السيرفر مش رادّ. */
  function serverLookup(code) {
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) { } }, 12000) : null;
    var opts = {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: String(code) })
    };
    if (ctl) opts.signal = ctl.signal;
    return fetch(FN, opts).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) return { ok: false };
      return r.json().then(function (d) {
        var p = d && d.product;
        if (!p) return { ok: true, product: null };
        var v = { kcal: n(p.kcal), p: n(p.p), c: n(p.c), f: n(p.f) };
        if (!ok(v)) return { ok: true, product: null };
        return { ok: true, product: { name: p.name || '', brand: p.brand || '', v: v, source: p.source || 'off' } };
      });
    }).catch(function () { if (timer) clearTimeout(timer); return { ok: false }; });
  }

  function usdaSearch(q, limit) {
    var s = (q || '').toString().toLowerCase().trim();
    if (!s) return [];
    var out = [];
    var all = window.FOODS || [];
    for (var i = 0; i < all.length; i++) {
      var f = all[i];
      if (f.src !== 'usda') continue;
      var hay = ((f.en || '') + ' ' + (f.ar || '')).toLowerCase();
      if (hay.indexOf(s) > -1) out.push(f);
      if (out.length >= (limit || 20)) break;
    }
    return out;
  }

  return { sharedGet: sharedGet, serverLookup: serverLookup, usdaSearch: usdaSearch };
})();
