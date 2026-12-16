/* سعراتي — منطق التطبيق */
(function () {
  'use strict';
  var KEY = 'se3rati.v1';
  var DEFAULT_TARGET = { kcal: 2000, p: 120, c: 220, f: 60 };
  var AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var CATS = ['مصري', 'بروتين', 'نشويات', 'خضار وفاكهة', 'ألبان', 'مكسرات وزيوت', 'مشروبات', 'عالمي'];

  /* شاشة الكود: مبنية وجاهزة، ومتفعلة شغالة. لما السعر والكود يتحددوا:
     خلي GATE.on = true وحط الأكواد في GATE.codes. من غير كده التطبيق بيفتح عادي. */
  var GATE = { on: false, codes: [], key: 'se3rati.gate.v1' };
  var INTRO_KEY = 'se3rati.intro.v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmt(n) { n = Math.round(n || 0); return n.toLocaleString('en-US'); }
  function d1(n) { return (Math.round((n || 0) * 10) / 10).toFixed(1); }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var S = load();
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && typeof raw === 'object') {
        return {
          profile: raw.profile || null,
          target: raw.target || null,
          log: raw.log || {},
          recents: raw.recents || []
        };
      }
    } catch (e) { }
    return { profile: null, target: null, log: {}, recents: [] };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  function items() { var k = todayKey(); if (!S.log[k]) S.log[k] = []; return S.log[k]; }
  function target() { return S.target || DEFAULT_TARGET; }

  /* ---------- توست ---------- */
  var toastT = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  /* ---------- شاشة اليوم ---------- */
  function renderToday() {
    var list = items();
    var tot = { k: 0, p: 0, c: 0, f: 0 };
    list.forEach(function (e) { tot.k += e.kcal; tot.p += e.p; tot.c += e.c; tot.f += e.f; });
    var tg = target();

    $('#kcalNow').textContent = fmt(tot.k);
    $('#kcalGoal').textContent = fmt(tg.kcal);
    var pct = tg.kcal > 0 ? Math.round((tot.k / tg.kcal) * 100) : 0;
    var bar = $('#kcalBar');
    bar.firstElementChild.style.width = Math.min(100, pct) + '%';
    bar.className = 'bar' + (pct >= 100 ? ' over' : (pct >= 85 ? ' ok' : ''));
    $('#kcalPct').textContent = pct + '%';
    var left = Math.round(tg.kcal) - Math.round(tot.k);
    $('#kcalLeft').innerHTML = left >= 0
      ? 'فاضل <b class="num">' + fmt(left) + '</b> سعرة'
      : 'عدّيت الهدف بـ <b class="num">' + fmt(-left) + '</b> سعرة';

    setMacro('#mP', '#mPg', '#bP', tot.p, tg.p);
    setMacro('#mC', '#mCg', '#bC', tot.c, tg.c);
    setMacro('#mF', '#mFg', '#bF', tot.f, tg.f);

    var hint = $('#goalHint');
    if (!S.target) {
      hint.classList.remove('hidden');
      hint.innerHTML = '<div>الأرقام دي على هدف <b>2,000 سعرة</b> لحد ما تحسب هدفك. افتح تبويب <b>«حسابي»</b> ودخّل وزنك وطولك وسنك، والهدف والماكروز هيتظبطوا عليك.</div>';
    } else { hint.classList.add('hidden'); }

    var n = list.length;
    $('#itemsCount').textContent = !n ? '' : (n === 1 ? 'صنف واحد' : n === 2 ? 'صنفين' : fmt(n) + ' أصناف');
    var ul = $('#todayList');
    if (!list.length) {
      ul.innerHTML = '<div class="empty">لسه مسجلتش حاجة النهاردة.<br>دوس «ضيف أكل» واختار اللي أكلته.</div>';
      return;
    }
    ul.innerHTML = list.slice().reverse().map(function (e) {
      return '<li data-id="' + e.id + '">' +
        '<div class="fi">' +
        '<div class="l1"><b>' + e.ar + '</b><span class="kc"><span class="num">' + fmt(e.kcal) + '</span><em> سعرة</em></span></div>' +
        '<div class="l2"><span class="num">' + fmt(e.grams) + '</span> جم · ب <span class="num">' + d1(e.p) + '</span> · ك <span class="num">' + d1(e.c) + '</span> · د <span class="num">' + d1(e.f) + '</span></div>' +
        '</div>' +
        '<div class="acts">' +
        '<button class="iconbtn" data-act="edit" aria-label="تعديل">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>' +
        '<button class="iconbtn" data-act="del" aria-label="حذف">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
        '</div>' +
        '</li>';
    }).join('');
  }

  function setMacro(nowSel, goalSel, barSel, val, goal) {
    $(nowSel).textContent = fmt(val);
    $(goalSel).textContent = fmt(goal);
    var el = $(barSel);
    if (el) el.style.width = Math.min(100, goal > 0 ? (val / goal) * 100 : 0) + '%';
  }

  /* ---------- البحث ---------- */
  var curCat = 'الكل';
  var sheetState = null;

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function foodById(id) {
    for (var i = 0; i < FOODS.length; i++) { if (FOODS[i].id === id) return FOODS[i]; }
    return null;
  }
  function renderCats() {
    var html = '<button class="chip' + (curCat === 'الكل' ? ' on' : '') + '" data-c="الكل">الكل</button>';
    CATS.forEach(function (c) {
      html += '<button class="chip' + (curCat === c ? ' on' : '') + '" data-c="' + c + '">' + c + '</button>';
    });
    $('#cats').innerHTML = html;
  }
  function servingKcal(f) { return f.kcal * f.u[1] / 100; }
  function foodRow(f) {
    return '<li data-fid="' + f.id + '">' +
      '<div class="fi"><b>' + f.ar + '</b><span>' + f.en + '</span>' +
      '<em>' + f.u[0] + ' · <span class="num">' + fmt(f.u[1]) + '</span> جم</em></div>' +
      '<div class="kc"><span class="num">' + fmt(servingKcal(f)) + '</span> سعرة</div>' +
      '</li>';
  }
  function score(f, q) {
    var ar = norm(f.ar), en = norm(f.en);
    if (ar.indexOf(q) === 0) return 0;
    if (ar.indexOf(q) > -1) return 1;
    if (en.indexOf(q) === 0) return 2;
    if (en.indexOf(q) > -1) return 3;
    return 4;
  }
  function renderResults() {
    var q = norm($('#q').value);
    var out = FOODS.filter(function (f) {
      if (curCat !== 'الكل' && f.cat !== curCat) return false;
      if (!q) return true;
      return norm(f.ar).indexOf(q) > -1 || norm(f.en).indexOf(q) > -1;
    });
    out = out.slice().sort(function (a, b) {
      if (q) { var d = score(a, q) - score(b, q); if (d) return d; }
      return (b.pop ? 1 : 0) - (a.pop ? 1 : 0);
    });
    $('#recentsWrap').classList.toggle('hidden', !!q || !(S.recents || []).length);
    $('#results').innerHTML = out.length
      ? out.map(foodRow).join('')
      : '<div class="empty">مفيش أكل بالاسم ده.<br>جرّب كلمة تانية أو اختار قسم من فوق.</div>';
  }
  function renderRecents() {
    var ids = (S.recents || []).map(foodById).filter(Boolean);
    var wrap = $('#recentsWrap');
    if (!ids.length) { wrap.classList.add('hidden'); $('#recents').innerHTML = ''; return; }
    wrap.classList.remove('hidden');
    $('#recents').innerHTML = ids.map(foodRow).join('');
  }

  /* ---------- شيت الإضافة ---------- */
  function openSheet(food, entry) {
    sheetState = { food: food, entry: entry || null, mode: 'g', touched: !!entry };
    $('#shName').textContent = food.ar;
    $('#shSub').innerHTML =
      (food.en ? '<div style="direction:ltr;text-align:right;font-size:11px;opacity:.85;margin-bottom:3px">' + food.en + '</div>' : '') +
      '<div><span class="num">' + fmt(food.kcal) + '</span> سعرة لكل <span class="num">100</span> جم · الحصة: ' + food.u[0] +
      ' <span class="num">' + fmt(food.u[1]) + '</span> جم</div>';
    $('#shDelete').classList.toggle('hidden', !entry);
    $('#shSave').textContent = entry ? 'احفظ التعديل' : 'ضيف لليوم';
    $('#qty').value = entry ? Math.round(entry.grams) : 100;
    setMode('g');
    $('#sheet').classList.add('on');
  }
  function closeSheet() { $('#sheet').classList.remove('on'); sheetState = null; }
  function setMode(m) {
    var prev = sheetState.mode, f = sheetState.food;
    if (prev !== m) {
      var cur = parseFloat($('#qty').value) || 0;
      var grams = prev === 'g' ? cur : cur * f.u[1];
      if (!sheetState.touched) {
        $('#qty').value = m === 's' ? 1 : Math.round(f.u[1]);
      } else if (m === 's') {
        var sv = grams > 0 ? Math.round((grams / f.u[1]) * 100) / 100 : 1;
        if (sv < 0.25) sv = 1;
        $('#qty').value = sv;
      } else {
        $('#qty').value = Math.round(grams > 0 ? grams : f.u[1]);
      }
    }
    sheetState.mode = m;
    $$('#modeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === m); });
    $('#qtyUnit').textContent = m === 'g' ? 'جم' : f.u[0];
    buildPresets(); syncSheet();
  }
  function buildPresets() {
    var html = '';
    if (sheetState.mode === 'g') {
      [50, 100, 150, 200].forEach(function (v) { html += '<button class="chip" data-q="' + v + '"><span class="num">' + v + '</span> جم</button>'; });
    } else {
      [0.5, 1, 2, 3].forEach(function (v) {
        var lbl = v === 0.5 ? 'نص حصة' : v === 1 ? 'حصة' : v === 1.5 ? 'حصة ونص' : v === 2 ? 'حصتين' : '<span class="num">3</span> حصص';
        html += '<button class="chip" data-q="' + v + '">' + lbl + '</button>';
      });
    }
    $('#presets').innerHTML = html;
  }
  function sheetGrams() {
    var q = parseFloat($('#qty').value) || 0;
    return sheetState.mode === 'g' ? q : q * sheetState.food.u[1];
  }
  function syncSheet() {
    if (!sheetState) return;
    var g = sheetGrams(), f = sheetState.food, r = g / 100;
    $('#liveKcal').textContent = fmt(f.kcal * r);
    $('#liveP').textContent = d1(f.p * r);
    $('#liveC').textContent = d1(f.c * r);
    $('#liveF').textContent = d1(f.f * r);
  }
  function saveSheet() {
    if (!sheetState) return;
    var g = sheetGrams();
    if (!(g > 0)) { toast('اكتب كمية أكبر من صفر'); return; }
    var f = sheetState.food, r = g / 100;
    var data = { fid: f.id, ar: f.ar, grams: Math.round(g), kcal: f.kcal * r, p: f.p * r, c: f.c * r, f: f.f * r };
    if (sheetState.entry) {
      Object.assign(sheetState.entry, data);
      toast('اتعدّل');
    } else {
      data.id = uid(); data.ts = Date.now();
      items().push(data);
      S.recents = [f.id].concat((S.recents || []).filter(function (x) { return x !== f.id; })).slice(0, 6);
      toast('اتضاف لليوم');
    }
    save(); renderToday(); renderRecents(); closeSheet();
  }
  function deleteEntry(id) {
    var k = todayKey();
    S.log[k] = (S.log[k] || []).filter(function (e) { return e.id !== id; });
    save(); renderToday();
  }
  function foodFromEntry(entry) {
    var f = foodById(entry.fid);
    if (f) return f;
    var r = 100 / (entry.grams || 100);
    return { id: entry.fid || 'x', ar: entry.ar, en: '', cat: '', kcal: entry.kcal * r, p: entry.p * r, c: entry.c * r, f: entry.f * r, u: ['حصة', 100] };
  }

  /* ---------- الحاسبة ---------- */
  var csex = 'm', cgoal = 'cut';
  function computeCalc() {
    var age = parseInt($('#age').value, 10);
    var w = parseFloat($('#weight').value);
    var h = parseFloat($('#height').value);
    var act = parseFloat($('#act').value) || 1.375;
    var ok = age >= 12 && age <= 90 && w >= 30 && w <= 250 && h >= 120 && h <= 220;
    if (!ok) return null;
    var bmr = 10 * w + 6.25 * h - 5 * age + (csex === 'm' ? 5 : -161);
    var tdee = bmr * act;
    var kcal = cgoal === 'cut' ? tdee * 0.8 : cgoal === 'bulk' ? tdee * 1.1 : tdee;
    var p = w * (cgoal === 'cut' ? 2.0 : 1.8);
    var f = (kcal * 0.25) / 9;
    var c = (kcal - p * 4 - f * 9) / 4;
    if (c < 0) { c = 0; f = Math.max(0, (kcal - p * 4) / 9); }
    return {
      bmr: bmr, tdee: tdee, kcal: kcal, p: p, c: c, f: f,
      profile: { sex: csex, age: age, weight: w, height: h, act: act, goal: cgoal }
    };
  }
  function renderCalc() {
    var r = computeCalc();
    if (!r) {
      ['#rBmr', '#rTdee', '#rGoal', '#rP', '#rC', '#rF'].forEach(function (s) { $(s).textContent = '—'; });
      return;
    }
    $('#rBmr').textContent = fmt(r.bmr);
    $('#rTdee').textContent = fmt(r.tdee);
    $('#rGoal').textContent = fmt(r.kcal);
    $('#rP').textContent = fmt(r.p);
    $('#rC').textContent = fmt(r.c);
    $('#rF').textContent = fmt(r.f);
  }
  function fillProfile() {
    var p = S.profile;
    if (!p) return;
    csex = p.sex || 'm';
    cgoal = p.goal || 'cut';
    $('#age').value = p.age || '';
    $('#weight').value = p.weight || '';
    $('#height').value = p.height || '';
    $('#act').value = String(p.act || 1.375);
    $$('#sexSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === csex); });
    $$('#goalSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === cgoal); });
  }

  /* ---------- التنقّل ---------- */
  function setTab(name) {
    $$('main > section').forEach(function (s) { s.classList.toggle('hidden', s.id !== 'view-' + name); });
    $$('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
    window.scrollTo(0, 0);
    if (name === 'calc') renderCalc();
    if (name === 'add') renderResults();
    if (name === 'guide' && window.GUIDE) window.GUIDE.show();
  }
  window.__se3ratiTab = setTab;

  /* ---------- التشغيل ---------- */
  function init() {
    var d = new Date();
    $('#topDate').innerHTML = AR_DAYS[d.getDay()] + ' <span class="num">' + d.getDate() + '</span> ' + AR_MON[d.getMonth()];

    fillProfile();
    renderCats(); renderRecents(); renderToday(); renderResults();

    $$('nav.tabs button').forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.dataset.tab); });
    });
    $('#goAdd').addEventListener('click', function () {
      setTab('add');
      setTimeout(function () { $('#q').focus(); }, 60);
    });
    $('#q').addEventListener('input', renderResults);
    $('#cats').addEventListener('click', function (ev) {
      var c = ev.target.closest('.chip');
      if (!c) return;
      curCat = c.dataset.c;
      renderCats(); renderResults();
    });
    function onFoodClick(ev) {
      var li = ev.target.closest('li[data-fid]');
      if (!li) return;
      var f = foodById(li.dataset.fid);
      if (f) openSheet(f, null);
    }
    $('#results').addEventListener('click', onFoodClick);
    $('#recents').addEventListener('click', onFoodClick);

    $('#todayList').addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-act]');
      if (!btn) return;
      var li = btn.closest('li[data-id]');
      var id = li.getAttribute('data-id');
      var entry = items().filter(function (e) { return e.id === id; })[0];
      if (!entry) return;
      if (btn.dataset.act === 'del') {
        if (confirm('تمسح «' + entry.ar + '» من يوم النهاردة؟')) { deleteEntry(id); toast('اتمسح'); }
      } else {
        openSheet(foodFromEntry(entry), entry);
      }
    });

    $$('#modeSeg button').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.v); });
    });
    $('#presets').addEventListener('click', function (ev) {
      var c = ev.target.closest('.chip');
      if (!c) return;
      $('#qty').value = c.dataset.q;
      sheetState.touched = true;
      syncSheet();
    });
    $('#qty').addEventListener('input', function () { sheetState.touched = true; syncSheet(); });
    $('#minus').addEventListener('click', function () {
      var step = sheetState.mode === 'g' ? 25 : 0.5;
      var v = (parseFloat($('#qty').value) || 0) - step;
      $('#qty').value = Math.max(step, Math.round(v * 100) / 100);
      sheetState.touched = true;
      syncSheet();
    });
    $('#plus').addEventListener('click', function () {
      var step = sheetState.mode === 'g' ? 25 : 0.5;
      var v = (parseFloat($('#qty').value) || 0) + step;
      $('#qty').value = Math.round(v * 100) / 100;
      sheetState.touched = true;
      syncSheet();
    });
    $('#shSave').addEventListener('click', saveSheet);
    $('#shDelete').addEventListener('click', function () {
      if (!sheetState || !sheetState.entry) return;
      var entry = sheetState.entry;
      if (confirm('تمسح «' + entry.ar + '» من يوم النهاردة؟')) {
        deleteEntry(entry.id); closeSheet(); toast('اتمسح');
      }
    });
    $('#sheet').addEventListener('click', function (ev) {
      if (ev.target === $('#sheet')) closeSheet();
    });

    $$('#sexSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        csex = b.dataset.v;
        $$('#sexSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
        renderCalc();
      });
    });
    $$('#goalSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        cgoal = b.dataset.v;
        $$('#goalSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
        renderCalc();
      });
    });
    ['#age', '#weight', '#height', '#act'].forEach(function (s) {
      $(s).addEventListener('input', renderCalc);
      $(s).addEventListener('change', renderCalc);
    });
    $('#saveGoal').addEventListener('click', function () {
      var r = computeCalc();
      if (!r) { toast('كمّل السن والوزن والطول الأول'); return; }
      S.target = { kcal: Math.round(r.kcal), p: Math.round(r.p), c: Math.round(r.c), f: Math.round(r.f) };
      S.profile = r.profile;
      save(); renderToday(); setTab('today'); toast('هدفك اليومي اتظبط');
    });

    /* صفحة التعريف: أول مرة بس */
    var introEl = $('#intro');
    if (introEl) {
      var seen = false;
      try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch (e) { }
      window.__se3ratiIntro = function () { introEl.classList.add('on'); window.scrollTo(0, 0); };
      if (!seen) window.__se3ratiIntro();
      function closeIntro() {
        introEl.classList.remove('on');
        try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { }
      }
      $('#introGo').addEventListener('click', function () { closeIntro(); setTab('today'); });
      $('#introGuide').addEventListener('click', function () { closeIntro(); setTab('guide'); });
    }

    /* شاشة الكود: بتظهر بس لما GATE.on يبقى true */
    var gateEl = $('#gate');
    if (gateEl) {
      var passed = false;
      try { passed = localStorage.getItem(GATE.key) === 'ok'; } catch (e) { }
      if (GATE.on && !passed) gateEl.classList.add('on');
      function tryGate() {
        var v = ($('#gateInput').value || '').trim().toUpperCase();
        if (GATE.codes.indexOf(v) > -1) {
          try { localStorage.setItem(GATE.key, 'ok'); } catch (e) { }
          gateEl.classList.remove('on');
          toast('تمام، اتفعل');
        } else {
          toast('الكود مش مظبوط');
        }
      }
      $('#gateBtn').addEventListener('click', tryGate);
      $('#gateInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryGate(); });
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { });
      });
    }
  }
  init();
})();
