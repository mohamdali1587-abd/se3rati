/* اعرف جسمك — كاش مشترك لبيانات المنتجات.
   الترتيب: كاش المتصفح ← كاش السيرفر (Supabase) ← Open Food Facts.
   لو جدول الكاش مش موجود بعد، الكود بيكمل عادي من غير ما يوقف أي حاجة. */
window.FOODDB = (function () {
  'use strict';
  var URL = 'https://glvkkbqtgwfezurkbmek.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdmtrYnF0Z3dmZXp1cmtibWVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxNjM4OTAsImV4cCI6MjEwOTczOTg5MH0.5yu6-kfwmbTnQ57w4LbutNzVEBZSRSly86v68YJAW88';
  var tableOn = true;
  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : null; }
  function ok(v) { return v && v.kcal !== null && v.p !== null && v.c !== null && v.f !== null; }
  function headers() { return { apikey: KEY, Authorization: 'Bearer ' + KEY }; }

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

  function sharedPut(rec) {
    if (!tableOn || !rec || !ok(rec.v)) return;
    fetch(URL + '/rest/v1/rpc/se3rati_food_cache_put', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_code: rec.code, p_name: rec.name || '', p_brand: rec.brand || '',
        p_kcal: rec.v.kcal, p_p: rec.v.p, p_c: rec.v.c, p_f: rec.v.f, p_source: rec.source || 'off'
      })
    }).catch(function () { });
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

  return { sharedGet: sharedGet, sharedPut: sharedPut, usdaSearch: usdaSearch };
})();
