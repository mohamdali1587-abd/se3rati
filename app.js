/* اعرف جسمك — منطق التطبيق */
(function () {
  'use strict';
  var KEY = 'se3rati.v1';
  var DEFAULT_TARGET = { kcal: 2000, p: 120, c: 220, f: 60 };
  var AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var EN_MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function T(k) { return window.I18N ? window.I18N.T(k) : k; }
  function isEN() { return !!(window.I18N && window.I18N.isEN()); }
  function fname(f) { return (isEN() && f.en) ? f.en : (f.ar || f.en); }
  var CATS = ['مصري', 'بروتين', 'نشويات', 'خضار وفاكهة', 'ألبان', 'مكسرات وزيوت', 'مشروبات', 'عالمي'];

  /* إعدادات المحتوى المجاني — الرقمين دول بس اللي بيتغيروا من مكان واحد */
  var FREE = { FOODS: 20, CALCS: 3, WA_PRIMARY: false };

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

  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function isUuidStr(v) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || '')); }

  /* ---------- الوجبات والأيام: أدوات مشتركة ---------- */
  var MEAL_DEF = [
    { k: 'b', ic: 'sunrise', tint: 'a' },
    { k: 'l', ic: 'sun', tint: 'b' },
    { k: 'd', ic: 'sunset', tint: 'c' },
    { k: 's', ic: 'moon', tint: 'd' }
  ];
  var SLOT_DB = { b: 'breakfast', l: 'lunch', d: 'dinner', s: 'snacks', unspecified: 'unspecified' };
  var SLOT_LOCAL = { breakfast: 'b', lunch: 'l', dinner: 'd', snacks: 's', unspecified: 'unspecified' };
  function entryMeal(e) { return (e && e.m && e.m !== 'unspecified' && SLOT_DB[e.m]) ? e.m : 'unspecified'; }
  function mealByHour() { var h = new Date().getHours(); return h < 11 ? 'b' : h < 16 ? 'l' : h < 21 ? 'd' : 's'; }
  function mname(k) { return T('meal.' + k); }
  function dayKeyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dayItems(dk) { return (S.log && S.log[dk]) || []; }
  function dayTotals(dk) {
    var t = { k: 0, p: 0, c: 0, f: 0 };
    dayItems(dk).forEach(function (e) { t.k += (e.kcal || 0); t.p += (e.p || 0); t.c += (e.c || 0); t.f += (e.f || 0); });
    return t;
  }
  function mealTotals(dk, mk) {
    var t = { k: 0, p: 0, c: 0, f: 0, n: 0 };
    dayItems(dk).forEach(function (e) {
      if (entryMeal(e) !== mk) return;
      t.k += (e.kcal || 0); t.p += (e.p || 0); t.c += (e.c || 0); t.f += (e.f || 0); t.n++;
    });
    return t;
  }
  function shiftDay(dk, n) {
    var x = new Date(dk + 'T12:00:00');
    if (isNaN(x.getTime())) x = new Date();
    x.setDate(x.getDate() + n);
    return dayKeyOf(x);
  }
  function weekStart(off) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    var back = (d.getDay() + 1) % 7;   /* الأسبوع يبدأ السبت زي مصر */
    d.setDate(d.getDate() - back + (off || 0) * 7);
    return d;
  }
  function weekDays(off) {
    var s = weekStart(off), out = [];
    for (var i = 0; i < 7; i++) { var x = new Date(s.getTime()); x.setDate(s.getDate() + i); out.push(x); }
    return out;
  }
  var DAY_SHORT = { ar: ['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
  function shortDay(d) { return (isEN() ? DAY_SHORT.en : DAY_SHORT.ar)[d.getDay()]; }
  function dateLabel(d) {
    return isEN()
      ? EN_DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + EN_MON[d.getMonth()].slice(0, 3)
      : AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MON[d.getMonth()];
  }
  function dayTitle(dk) {
    var t = todayKey();
    if (dk === t) return T('home.today');
    if (dk === shiftDay(t, -1)) return T('home.yesterday');
    var x = new Date(dk + 'T12:00:00');
    return isNaN(x.getTime()) ? dk : shortDay(x) + ' ' + x.getDate();
  }
  var v2 = { day: todayKey(), rtab: 'kcal', woff: 0, doff: 0 };
  var curMeal = mealByHour();


  function storeKey() {
    var u = window.STORE ? window.STORE.current() : null;
    return u ? 'se3rati.u.' + u.id + '.app.v1' : KEY;
  }
  var S = load();
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(storeKey()));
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
  function normalizeDay(dk) {
    dayItems(dk).forEach(function (e) { if (!isUuidStr(e.id)) e.id = uuid(); });
  }
  function persist() { try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch (e) { } }
  /* اليوم اللي بيتحفظ هو اللي بيتبعت للسيرفر — مش النهاردة على طول. */
  function save(day) {
    var d = day || todayKey();
    normalizeDay(d);
    persist();
    syncDay(d);
  }
  function markPending(d, r) {
    S.pending = (S.pending || []).filter(function (x) { return x !== d; });
    S.pending.push(d);
    persist();
    renderSyncWarn();
    var why = (r && r.error === 'insert') ? T('err.refused') : T('err.offline');
    toast(T('err.saveFailed') + ' — ' + why);
  }
  function clearPending(d) {
    if (!S.pending || S.pending.indexOf(d) < 0) return;
    S.pending = S.pending.filter(function (x) { return x !== d; });
    persist();
    renderSyncWarn();
  }
  function syncDay(d) {
    /* من غير حساب مسجل: التطبيق بيشتغل محلي بس، ومفيش داعي نزعق للمستخدم. */
    if (!(window.STORE && window.STORE.current && window.STORE.current())) { clearPending(d); return; }
    var p = null;
    try { if (window.STORE && window.STORE.pushApp) p = window.STORE.pushApp(S, d); } catch (e) { p = null; }
    if (!p) { markPending(d); return; }
    Promise.resolve(p).then(function (r) {
      if (r && r.ok) {
        clearPending(d);
        if (r.stale) toast(T('err.stale'));
      } else { markPending(d, r || {}); }
    }, function () { markPending(d, { error: 'network' }); });
  }
  function retryPending() { (S.pending || []).slice().forEach(function (d) { syncDay(d); }); }
  function renderSyncWarn() {
    var host = $('#view-today');
    if (!host) return;
    var el = $('#syncWarn'), n = (S.pending || []).length;
    if (!n) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'syncWarn';
      el.className = 'hint';
      var anchor = $('#v2Today');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor);
      else host.appendChild(el);
    }
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.textContent = T('err.pending');
    el.onclick = retryPending;
  }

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
      ? T('today.left') + ' <b class="num">' + fmt(left) + '</b> ' + T('unit.kcal')
      : T('today.over') + ' <b class="num">' + fmt(-left) + '</b> ' + T('unit.kcal');

    setMacro('#mP', '#mPg', '#bP', tot.p, tg.p);
    setMacro('#mC', '#mCg', '#bC', tot.c, tg.c);
    setMacro('#mF', '#mFg', '#bF', tot.f, tg.f);

    var hint = $('#goalHint');
    if (!S.target) {
      hint.classList.remove('hidden');
      hint.innerHTML = T('today.hint');
    } else { hint.classList.add('hidden'); }

    var n = list.length;
    $('#itemsCount').textContent = !n ? '' : (n === 1 ? T('count.one') : n === 2 ? T('count.two') : fmt(n) + (isEN() ? ' items' : ' أصناف'));
    var ul = $('#todayList');
    if (!list.length) {
      ul.innerHTML = '<div class="empty">' + T('today.empty') + '</div>';
      return;
    }
    ul.innerHTML = list.slice().reverse().map(function (e) {
      return '<li data-id="' + e.id + '">' +
        '<div class="fi">' +
        '<div class="l1"><b>' + ((isEN() && e.en) ? e.en : e.ar) + '</b><span class="kc"><span class="num">' + fmt(e.kcal) + '</span><em> سعرة</em></span></div>' +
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
    var html = '<button class="chip' + (curCat === 'الكل' ? ' on' : '') + '" data-c="الكل">' + T('cat.الكل') + '</button>';
    CATS.forEach(function (c) {
      html += '<button class="chip' + (curCat === c ? ' on' : '') + '" data-c="' + c + '">' + T('cat.' + c) + '</button>';
    });
    $('#cats').innerHTML = html;
  }
  function servingKcal(f) { return f.kcal * f.u[1] / 100; }
  var OPEN_IDS = null;
  function openFoodIds() {
    if (!OPEN_IDS) {
      OPEN_IDS = {};
      FOODS.slice(0, FREE.FOODS).forEach(function (f) { OPEN_IDS[f.id] = 1; });
    }
    return OPEN_IDS;
  }
  /* صور الأطعمة المحلية — تُحمّل من ملفات التطبيق وتعمل أوفلاين بعد أول زيارة. */
  var FOOD_PHOTOS = {
    alex_liver: 'foods/alex_liver.webp',
    almond: 'foods/u170567.webp',
    anise_tea: 'foods/anise_tea.webp',
    apple: 'foods/apple.webp',
    arugula: 'foods/arugula.webp',
    avocado: 'foods/avocado.webp',
    baba_ghanoush: 'foods/baba_ghanoush.webp',
    baladi: 'foods/baladi.webp',
    baladi_salad: 'foods/baladi_salad.webp',
    balah_sham: 'foods/balah_sham.webp',
    banana: 'foods/u173944.webp',
    basbousa: 'foods/basbousa.webp',
    basturma: 'foods/basturma.webp',
    bechamel: 'foods/bechamel.webp',
    beef_minced: 'foods/u174034.webp',
    beetroot: 'foods/beetroot.webp',
    bolti: 'foods/u175177.webp',
    bouri: 'foods/bouri.webp',
    bramily: 'foods/bramily.webp',
    broccoli: 'foods/broccoli.webp',
    bulgur: 'foods/u170688.webp',
    burger: 'foods/burger.webp',
    butter: 'foods/u173430.webp',
    cabbage: 'foods/u169975.webp',
    cabbage_mahshi: 'foods/cabbage_mahshi.webp',
    carrot: 'foods/u170393.webp',
    cashew: 'foods/cashew.webp',
    cauliflower: 'foods/u169986.webp',
    cauliflower_fried: 'foods/cauliflower_fried.webp',
    cheese_cheddar: 'foods/cheese_cheddar.webp',
    cheese_mozzarella: 'foods/cheese_mozzarella.webp',
    cheese_qareesh: 'foods/u172179.webp',
    cheese_white: 'foods/cheese_white.webp',
    chicken_breast: 'foods/chicken.webp',
    chicken_soup: 'foods/chicken_soup.webp',
    chicken_thigh: 'foods/u172388.webp',
    chips: 'foods/chips.webp',
    chocolate: 'foods/chocolate.webp',
    cinnamon_tea: 'foods/cinnamon_tea.webp',
    coffee: 'foods/coffee.webp',
    cola: 'foods/cola.webp',
    corn: 'foods/corn.webp',
    cornflakes: 'foods/cornflakes.webp',
    creme_caramel: 'foods/creme_caramel.webp',
    cucumber: 'foods/u168409.webp',
    dates: 'foods/u168191.webp',
    eg_rez_brown: 'foods/rice_brown.webp',
    eg_toast: 'foods/toast.webp',
    egg_boiled: 'foods/u173424.webp',
    egg_fried: 'foods/egg_fried.webp',
    eggplant: 'foods/eggplant.webp',
    eggs_tomato: 'foods/eggs_tomato.webp',
    eish_sen: 'foods/eish_sen.webp',
    eshta: 'foods/eshta.webp',
    fasolia: 'foods/fasolia.webp',
    fasolia_meat: 'foods/fasolia_meat.webp',
    fatta: 'foods/fatta.webp',
    feteer: 'foods/feteer.webp',
    figs_fresh: 'foods/figs_fresh.webp',
    fino: 'foods/fino.webp',
    freekeh: 'foods/freekeh.webp',
    fries: 'foods/fries.webp',
    ful: 'foods/ful.webp',
    ful_oil: 'foods/ful_oil.webp',
    ful_sandwich: 'foods/ful_sandwich.webp',
    ful_tomato: 'foods/ful_tomato.webp',
    ghee: 'foods/ghee.webp',
    ghorayeba: 'foods/ghorayeba.webp',
    grapes: 'foods/u174683.webp',
    greek_yogurt: 'foods/greek_yogurt.webp',
    green_beans: 'foods/green_beans.webp',
    guava: 'foods/u173044.webp',
    guava_juice: 'foods/guava_juice.webp',
    halawa: 'foods/halawa.webp',
    halloumi: 'foods/halloumi.webp',
    hawawshi: 'foods/hawawshi.webp',
    hazelnut: 'foods/hazelnut.webp',
    helba: 'foods/helba.webp',
    honey: 'foods/u169640.webp',
    hummus: 'foods/u173799.webp',
    hummus_dip: 'foods/hummus_dip.webp',
    irksous: 'foods/irksous.webp',
    karkade: 'foods/karkade.webp',
    kharoub: 'foods/kharoub.webp',
    kofta: 'foods/kofta.webp',
    kofta_sauce: 'foods/kofta_sauce.webp',
    konafa: 'foods/konafa.webp',
    koshari: 'foods/koshari.webp',
    lamb: 'foods/lamb.webp',
    lemon: 'foods/u167746.webp',
    lemon_juice: 'foods/lemon_juice.webp',
    lentil_soup: 'foods/lentil_soup.webp',
    lentils: 'foods/u172421.webp',
    lettuce: 'foods/lettuce.webp',
    lisan_soup: 'foods/lisan_soup.webp',
    liver: 'foods/liver.webp',
    liver_sandwich: 'foods/liver_sandwich.webp',
    lobia: 'foods/lobia.webp',
    lubia_sauce: 'foods/lubia_sauce.webp',
    mackerel: 'foods/mackerel.webp',
    mahalabia: 'foods/mahalabia.webp',
    mahshi: 'foods/mahshi.webp',
    mango: 'foods/u169910.webp',
    mango_juice: 'foods/mango_juice.webp',
    milk_full: 'foods/milk_full.webp',
    milk_skim: 'foods/milk_full.webp',
    molokhia: 'foods/molokhia.webp',
    molokhia_chicken: 'foods/molokhia_chicken.webp',
    moussaka: 'foods/moussaka.webp',
    mushroom: 'foods/mushroom.webp',
    oats: 'foods/oats.webp',
    oj: 'foods/oj.webp',
    okra: 'foods/okra.webp',
    okra_meat: 'foods/okra_meat.webp',
    olive_oil: 'foods/u171413.webp',
    om_ali: 'foods/om_ali.webp',
    onion: 'foods/u170000.webp',
    orange: 'foods/u169097.webp',
    pane: 'foods/pane.webp',
    pasta: 'foods/u169751.webp',
    pasta_sauce: 'foods/pasta_sauce.webp',
    peanut: 'foods/u173806.webp',
    peanut_butter: 'foods/peanut_butter.webp',
    peas: 'foods/peas.webp',
    peas_carrots: 'foods/peas_carrots.webp',
    petit_four: 'foods/petit_four.webp',
    pigeon_mahshi: 'foods/pigeon_mahshi.webp',
    pistachio: 'foods/pistachio.webp',
    pizza: 'foods/pizza.webp',
    pomegranate: 'foods/u169134.webp',
    potato_boiled: 'foods/potato_boiled.webp',
    potato_stew: 'foods/potato_stew.webp',
    prickly_pear: 'foods/prickly_pear.webp',
    qatayef: 'foods/qatayef.webp',
    quinoa: 'foods/quinoa.webp',
    rayeb: 'foods/rayeb.webp',
    reqaq: 'foods/reqaq.webp',
    rice_brown: 'foods/rice_brown.webp',
    rice_moammar: 'foods/rice_moammar.webp',
    rice_pudding: 'foods/rice_pudding.webp',
    rice_vermicelli: 'foods/rice_vermicelli.webp',
    rice_white: 'foods/u169753.webp',
    ringa: 'foods/ringa.webp',
    sahlab: 'foods/sahlab.webp',
    salad: 'foods/salad.webp',
    salmon: 'foods/salmon.webp',
    sardine_fried: 'foods/sardine_fried.webp',
    sausage: 'foods/sausage.webp',
    sausage_sandwich: 'foods/sausage_sandwich.webp',
    shakshuka: 'foods/shakshuka.webp',
    shami_bread: 'foods/shami_bread.webp',
    shawarma: 'foods/shawarma.webp',
    sheikh_mahshi: 'foods/sheikh_mahshi.webp',
    shrimp: 'foods/u175180.webp',
    shrimp_fried: 'foods/shrimp_fried.webp',
    simit: 'foods/simit.webp',
    sobia: 'foods/sobia.webp',
    spinach: 'foods/u168462.webp',
    spinach_meat: 'foods/spinach_meat.webp',
    strawberry: 'foods/u167762.webp',
    sugarcane: 'foods/sugarcane.webp',
    sweet_potato: 'foods/sweet_potato.webp',
    taameya: 'foods/taameya.webp',
    taameya_sandwich: 'foods/taameya_sandwich.webp',
    tahini: 'foods/tahini.webp',
    tahini_sauce: 'foods/tahini_sauce.webp',
    tamarind_drink: 'foods/tamarind_drink.webp',
    taro_stew: 'foods/taro_stew.webp',
    tea: 'foods/tea.webp',
    tea_milk: 'foods/tea_milk.webp',
    toast: 'foods/toast.webp',
    tomato: 'foods/u170457.webp',
    torshi: 'foods/torshi.webp',
    tuna_oil: 'foods/tuna_oil.webp',
    tuna_water: 'foods/u171986.webp',
    turkey: 'foods/turkey.webp',
    u167746: 'foods/u167746.webp',
    u167750: 'foods/prickly_pear.webp',
    u167762: 'foods/u167762.webp',
    u167765: 'foods/u167765.webp',
    u167777: 'foods/u169118.webp',
    u168153: 'foods/u168153.webp',
    u168177: 'foods/u169118.webp',
    u168191: 'foods/u168191.webp',
    u168409: 'foods/u168409.webp',
    u168431: 'foods/lettuce.webp',
    u168462: 'foods/u168462.webp',
    u168482: 'foods/sweet_potato.webp',
    u168506: 'foods/beetroot.webp',
    u168901: 'foods/u169751.webp',
    u168917: 'foods/quinoa.webp',
    u169094: 'foods/u169094.webp',
    u169097: 'foods/u169097.webp',
    u169118: 'foods/u169118.webp',
    u169134: 'foods/u169134.webp',
    u169145: 'foods/beetroot.webp',
    u169146: 'foods/beetroot.webp',
    u169225: 'foods/u168409.webp',
    u169228: 'foods/eggplant.webp',
    u169230: 'foods/u169230.webp',
    u169231: 'foods/u169231.webp',
    u169247: 'foods/lettuce.webp',
    u169249: 'foods/lettuce.webp',
    u169291: 'foods/zucchini.webp',
    u169329: 'foods/broccoli.webp',
    u169339: 'foods/u170393.webp',
    u169342: 'foods/u169988.webp',
    u169352: 'foods/eggplant.webp',
    u169354: 'foods/molokhia.webp',
    u169640: 'foods/u169640.webp',
    u169700: 'foods/u169700.webp',
    u169728: 'foods/u169751.webp',
    u169751: 'foods/u169751.webp',
    u169753: 'foods/u169753.webp',
    u169910: 'foods/u169910.webp',
    u169916: 'foods/u169097.webp',
    u169918: 'foods/u169097.webp',
    u169919: 'foods/u169097.webp',
    u169928: 'foods/u169928.webp',
    u169949: 'foods/u169949.webp',
    u169961: 'foods/green_beans.webp',
    u169975: 'foods/u169975.webp',
    u169986: 'foods/u169986.webp',
    u169988: 'foods/u169988.webp',
    u169998: 'foods/corn.webp',
    u170000: 'foods/u170000.webp',
    u170008: 'foods/u170000.webp',
    u170026: 'foods/u170026.webp',
    u170112: 'foods/u170112.webp',
    u170150: 'foods/u170150.webp',
    u170187: 'foods/u170187.webp',
    u170379: 'foods/broccoli.webp',
    u170393: 'foods/u170393.webp',
    u170416: 'foods/u170416.webp',
    u170419: 'foods/peas.webp',
    u170457: 'foods/u170457.webp',
    u170493: 'foods/u170493.webp',
    u170502: 'foods/u170457.webp',
    u170531: 'foods/u168462.webp',
    u170567: 'foods/u170567.webp',
    u170688: 'foods/u170688.webp',
    u170845: 'foods/cheese_mozzarella.webp',
    u170847: 'foods/cheese_mozzarella.webp',
    u170886: 'foods/u171284.webp',
    u170887: 'foods/u171284.webp',
    u171265: 'foods/milk_full.webp',
    u171269: 'foods/milk_full.webp',
    u171284: 'foods/u171284.webp',
    u171287: 'foods/u171287.webp',
    u171413: 'foods/u171413.webp',
    u171477: 'foods/chicken.webp',
    u171697: 'foods/u171697.webp',
    u171705: 'foods/avocado.webp',
    u171706: 'foods/avocado.webp',
    u171707: 'foods/avocado.webp',
    u171804: 'foods/u171804.webp',
    u171986: 'foods/u171986.webp',
    u172179: 'foods/u172179.webp',
    u172217: 'foods/milk_full.webp',
    u172388: 'foods/u172388.webp',
    u172421: 'foods/u172421.webp',
    u173021: 'foods/figs_fresh.webp',
    u173040: 'foods/u174683.webp',
    u173044: 'foods/u173044.webp',
    u173420: 'foods/u173420.webp',
    u173423: 'foods/u173424.webp',
    u173424: 'foods/u173424.webp',
    u173430: 'foods/u173430.webp',
    u173756: 'foods/u173756.webp',
    u173798: 'foods/ful.webp',
    u173799: 'foods/u173799.webp',
    u173806: 'foods/u173806.webp',
    u173944: 'foods/u173944.webp',
    u174034: 'foods/u174034.webp',
    u174683: 'foods/u174683.webp',
    u175177: 'foods/u175177.webp',
    u175180: 'foods/u175180.webp',
    veg_soup: 'foods/veg_soup.webp',
    walnut: 'foods/u170187.webp',
    watermelon: 'foods/u167765.webp',
    yogurt: 'foods/u171284.webp',
    zalabya: 'foods/zalabya.webp',
    zucchini: 'foods/zucchini.webp',
    zucchini_mahshi: 'foods/zucchini_mahshi.webp',
  };
  function foodPhoto(f) {
    var src = FOOD_PHOTOS[f.id];
    if (!src) return '<span class="food-thumb food-thumb-empty" aria-hidden="true">🍽️</span>';
    return '<img class="food-thumb" src="' + src + '" alt="' + String(f.ar || f.en || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '" loading="lazy" decoding="async">';
  }

  function foodRow(f) {
    var nm = fname(f);
    var alt = (isEN() && f.en) ? (f.ar || '') : (f.en || '');
    if (!licensed() && !openFoodIds()[f.id]) {
      return '<li data-fid="' + esc(f.id) + '" data-locked="1">' + foodPhoto(f) +
        '<div class="fi"><b>' + esc(nm) + '</b><span>' + esc(alt || '') + '</span>' +
        '<em>🔒 ' + (isEN() ? 'Subscribers only' : 'للمشتركين') + '</em></div>' +
        '<div class="kc"><span class="lockbtn">' + (isEN() ? 'Pricing' : 'الأسعار') + '</span></div>' +
        '</li>';
    }
    return '<li data-fid="' + esc(f.id) + '">' + foodPhoto(f) +
      '<div class="fi"><b>' + esc(nm) + '</b><span>' + esc(alt || '') + '</span>' +
      '<em>' + esc(f.u[0]) + ' · <span class="num">' + fmt(f.u[1]) + '</span> ' + T('unit.g') + '</em></div>' +
      '<div class="kc"><span class="num">' + fmt(servingKcal(f)) + '</span> ' + T('unit.kcal') + '</div>' +
      '<button type="button" data-plate="' + esc(f.id) + '" title="' + (isEN() ? 'Add to plate' : 'ضيف للطبق') + '" style="margin-inline-start:8px;width:30px;height:30px;flex:0 0 30px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(219,33,38,.14);color:#fff;font-size:17px;line-height:1;cursor:pointer">+</button>' +
      '</li>';
  }
  /* تطبيع البحث بس: بيوحّد الهمزات والتاء المربوطة والياء، وشايل التشكيل والتطويل.
     مش بيلمس أي اسم أو بيانات — اللي بيتخزن وبيتعرض زي ما هو. */
  function snorm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  /* أشكال الاسم: زي ما هو، وكمان من غير الألف اللي في الأول —
     عشان «أرز» و«ارز» و«رز» كلهم يوصلوا لنفس الأكلة. */
  function sforms(s) {
    var n = snorm(s), out = [n];
    if (n.length > 1 && n.charAt(0) === 'ا') out.push(n.slice(1));
    return out;
  }
  function smatch(name, qf) {
    var f = sforms(name), i, j;
    for (i = 0; i < f.length; i++) {
      if (!f[i]) continue;
      for (j = 0; j < qf.length; j++) { if (f[i].indexOf(qf[j]) > -1) return true; }
    }
    return false;
  }
  /* الترتيب: الاسم بالظبط، بعده اللي بيبدأ بالكلمة، بعده اللي فيه الكلمة. */
  function srank(name, qf) {
    var f = sforms(name), best = 9, i, j;
    for (i = 0; i < f.length; i++) {
      if (!f[i]) continue;
      for (j = 0; j < qf.length; j++) {
        var q = qf[j];
        if (!q) continue;
        var r = f[i] === q ? 0 : f[i].indexOf(q) === 0 ? 1 : f[i].indexOf(q) > -1 ? 2 : 9;
        if (r < best) best = r;
      }
    }
    return best;
  }
  function score(f, qf) {
    var a = srank(f.ar, qf);
    if (a < 9) return a;
    var e = srank(f.en, qf);
    if (e < 9) return 3 + Math.min(e, 2);
    return 6;
  }
  function renderResults() {
    var q = snorm($('#q').value);
    var qf = q ? sforms(q) : [];
    var out = FOODS.filter(function (f) {
      if (curCat !== 'الكل' && f.cat !== curCat) return false;
      if (!q) return true;
      return smatch(f.ar, qf) || smatch(f.en, qf);
    });
    out = out.slice().sort(function (a, b) {
      if (q) { var d = score(a, qf) - score(b, qf); if (d) return d; }
      return (b.pop ? 1 : 0) - (a.pop ? 1 : 0);
    });
    var totalHits = out.length;
    if (!q && out.length > 60) out = out.slice(0, 60);
    $('#recentsWrap').classList.toggle('hidden', !!q || !(S.recents || []).length);
    $('#results').innerHTML = out.length
      ? out.map(foodRow).join('')
      : '<div class="empty">' + T('add.empty') + '</div>';
    if (!q && totalHits > out.length) {
      $('#results').insertAdjacentHTML('beforeend', '<div class="empty" style="font-size:12.5px;opacity:.75">' + (isEN() ? 'Showing 60 of ' + totalHits + ' — type to search the rest.' : 'معروض 60 من ' + totalHits + ' صنف — اكتب في البحث تشوف الباقي.') + '</div>');
    }
  }
  function renderRecents() {
    var ids = (S.recents || []).map(foodById).filter(Boolean);
    var wrap = $('#recentsWrap');
    if (!ids.length) { wrap.classList.add('hidden'); $('#recents').innerHTML = ''; return; }
    wrap.classList.remove('hidden');
    $('#recents').innerHTML = ids.map(foodRow).join('');
  }

  /* ---------- شيت الإضافة ---------- */
  function openSheet(food, entry, day) {
    sheetState = { food: food, entry: entry || null, mode: 'g', touched: !!entry, day: day || todayKey(),
      slot: entry ? entryMeal(entry) : (curMeal || mealByHour()) };
    paintSheetSeg();
    $('#shName').textContent = fname(food);
    $('#shSub').innerHTML =
      (food.en ? '<div style="direction:ltr;text-align:right;font-size:11px;opacity:.85;margin-bottom:3px">' + food.en + '</div>' : '') +
      '<div><span class="num">' + fmt(food.kcal) + '</span> ' + T('unit.kcal') + ' ' + T('food.per100') + ' · ' + food.u[0] +
      ' <span class="num">' + fmt(food.u[1]) + '</span> ' + T('unit.g') + '</div>';
    $('#shDelete').classList.toggle('hidden', !entry);
    $('#shSave').textContent = entry ? (isEN() ? 'Save changes' : 'احفظ التعديل') : T('sheet.save');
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
        var lbl = isEN() ? (v === 0.5 ? '½ serving' : v === 1 ? '1 serving' : v === 1.5 ? '1.5 servings' : v === 2 ? '2 servings' : '3 servings')
          : (v === 0.5 ? 'نص حصة' : v === 1 ? 'حصة' : v === 1.5 ? 'حصة ونص' : v === 2 ? 'حصتين' : '<span class="num">3</span> حصص');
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
    if (!(g > 0)) { toast(T('toast.qty')); return; }
    var f = sheetState.food, r = g / 100;
    var dk = sheetState.day || todayKey();
    var data = { fid: f.id, ar: f.ar, en: f.en, grams: Math.round(g), kcal: f.kcal * r, p: f.p * r, c: f.c * r, f: f.f * r };
    if (sheetState.entry) {
      Object.assign(sheetState.entry, data);
      if (sheetState.slot) sheetState.entry.m = sheetState.slot;
      toast(T('toast.edited'));
    } else {
      data.id = uuid(); data.ts = Date.now();
      data.m = curMeal || mealByHour();
      if (!S.log[dk]) S.log[dk] = [];
      S.log[dk].push(data);
      S.recents = [f.id].concat((S.recents || []).filter(function (x) { return x !== f.id; })).slice(0, 6);
      toast(T('toast.added'));
    }
    save(dk); refreshAll(); renderRecents(); closeSheet();
  }
  /* بيشيل إدخال واحد بالظبط: أول واحد بيطابق المعرف، مش كل اللي بيطابقه. */
  function deleteEntry(dk, id) {
    var k = dk || todayKey();
    var arr = S.log[k] || [], out = [], removed = false;
    arr.forEach(function (e) {
      if (!removed && e.id === id) { removed = true; return; }
      out.push(e);
    });
    S.log[k] = out;
    save(k);
    refreshAll();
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
    var bmr = 10 * w + 6.25 * h - 5 * age + (csex === 'm' ? 5 : -161);
    var tdee = bmr * act;
    var kcal = cgoal === 'cut' ? tdee * 0.85 : cgoal === 'bulk' ? tdee * 1.10 : tdee;
    var pkEl = $('#pk'), fkEl = $('#fk');
    var pk = parseFloat(pkEl && pkEl.value); if (!(pk > 0)) pk = 2.0;
    var fk = parseFloat(fkEl && fkEl.value); if (!(fk > 0)) fk = 0.8;
    var p = w * pk;
    var f = w * fk;
    var c = (kcal - p * 4 - f * 9) / 4;
    if (c < 0) { c = 0; }
    return {
      bmr: bmr, tdee: tdee, kcal: kcal, p: p, c: c, f: f,
      profile: { sex: csex, age: age, weight: w, height: h, act: act, goal: cgoal, pk: pk, fk: fk }
    };
  }
  function calcCount() { try { return parseInt(localStorage.getItem('se3rati.calc.used') || '0', 10) || 0; } catch (e) { return 0; } }
  function bumpCalcOnce() {
    try {
      if (sessionStorage.getItem('se3rati.calc.counted')) return;
      localStorage.setItem('se3rati.calc.used', String(calcCount() + 1));
      sessionStorage.setItem('se3rati.calc.counted', '1');
    } catch (e) {}
  }
  function calcNoteEl() {
    var n = $('#calcNote');
    if (!n) {
      var rGoalEl = $('#rGoal');
      if (rGoalEl) {
        n = document.createElement('p');
        n.id = 'calcNote';
        n.style.cssText = 'margin:10px 2px 0;font-size:12.5px;line-height:1.8;opacity:.78';
        var box = rGoalEl.closest('div').parentNode;
        box.parentNode.insertBefore(n, box.nextSibling);
      }
    }
    return n;
  }
  function fieldErr(id, msg) {
    var el = $(id);
    if (!el) return;
    var holder = el.closest('label') || el.parentNode;
    var e = holder.querySelector('.ferr');
    if (!e) {
      e = document.createElement('em');
      e.className = 'ferr';
      e.style.cssText = 'display:block;margin-top:5px;font-size:11.5px;font-style:normal;color:#ff8a8a';
      holder.appendChild(e);
    }
    e.textContent = msg || '';
    e.style.display = msg ? 'block' : 'none';
    el.style.borderColor = msg ? '#DB2126' : '';
  }
  function validateCalc() {
    var miss = [], errs = {};
    var age = parseFloat(($('#age') || {}).value);
    var w = parseFloat(($('#weight') || {}).value);
    var h = parseFloat(($('#height') || {}).value);
    var pk = parseFloat(($('#pk') || {}).value);
    var fk = parseFloat(($('#fk') || {}).value);
    var act = parseFloat(($('#act') || {}).value);
    if (!(age > 0)) { miss.push(isEN() ? 'age' : 'السن'); errs['#age'] = isEN() ? 'Required' : 'الخانة دي مطلوبة'; }
    else if (age < 18 || age > 80) errs['#age'] = isEN() ? 'Age must be 18 to 80' : 'السن لازم يكون بين ١٨ و٨٠ سنة';
    if (!(w > 0)) { miss.push(isEN() ? 'weight' : 'الوزن'); errs['#weight'] = isEN() ? 'Required' : 'الخانة دي مطلوبة'; }
    else if (w < 30 || w > 250) errs['#weight'] = isEN() ? 'Weight must be 30 to 250 kg' : 'الوزن لازم يكون بين ٣٠ و٢٥٠ كجم';
    if (!(h > 0)) { miss.push(isEN() ? 'height' : 'الطول'); errs['#height'] = isEN() ? 'Required' : 'الخانة دي مطلوبة'; }
    else if (h < 120 || h > 220) errs['#height'] = isEN() ? 'Height must be 120 to 220 cm' : 'الطول لازم يكون بين ١٢٠ و٢٢٠ سم';
    if (!(act > 0)) miss.push(isEN() ? 'activity' : 'مستوى الحركة');
    if (!(pk > 0)) { miss.push(isEN() ? 'protein' : 'البروتين'); errs['#pk'] = isEN() ? 'Required' : 'الخانة دي مطلوبة'; }
    else if (pk < 0.8 || pk > 3.5) errs['#pk'] = isEN() ? 'Protein 0.8 to 3.5 g/kg' : 'البروتين بين ٠.٨ و٣.٥ غ/كجم';
    if (!(fk > 0)) { miss.push(isEN() ? 'fats' : 'الدهون'); errs['#fk'] = isEN() ? 'Required' : 'الخانة دي مطلوبة'; }
    else if (fk < 0.4 || fk > 2) errs['#fk'] = isEN() ? 'Fats 0.4 to 2 g/kg' : 'الدهون بين ٠.٤ و٢ غ/كجم';
    fieldErr('#age', errs['#age'] || '');
    fieldErr('#weight', errs['#weight'] || '');
    fieldErr('#height', errs['#height'] || '');
    fieldErr('#pk', errs['#pk'] || '');
    fieldErr('#fk', errs['#fk'] || '');
    return { ok: !miss.length && !Object.keys(errs).length, miss: miss, errs: errs };
  }
  var __numBox = null;
  function resultsBox() {
    if (__numBox && document.body.contains(__numBox)) return __numBox;
    var g = $('#rBmr');
    if (!g) return null;
    __numBox = g.closest('div').parentNode;
    return __numBox;
  }
  function setResultsVisible(on) {
    var n = calcNoteEl();
    var ids = ['#rBmr', '#rTdee', '#rGoal', '#rP', '#rC', '#rF'];
    var cards = [];
    ids.forEach(function (id) {
      var e = $(id);
      var c = e ? e.closest('.card') : null;
      if (c && cards.indexOf(c) < 0) cards.push(c);
    });
    if (n && cards.length && cards[0].parentNode) {
      var last = cards[cards.length - 1];
      cards[0].parentNode.insertBefore(n, last.nextSibling);
    }
    cards.forEach(function (c) { c.style.display = on ? '' : 'none'; });
    var wa = $('#waShare');
    if (wa) wa.style.display = on ? '' : 'none';
  }
  function renderCalc() {
    var noteEl = calcNoteEl();
    var v = validateCalc();
    if (!v.ok) {
      setResultsVisible(false);
      if (noteEl) noteEl.textContent = (isEN() ? 'Complete your data to see results: ' : 'كمّل بياناتك عشان تطلع النتيجة: ') + v.miss.join(isEN() ? ', ' : '، ');
      return;
    }
    setResultsVisible(true);
    var r = computeCalc();
    if (r && !licensed() && calcCount() >= FREE.CALCS) {
      setResultsVisible(false);
      ['#rBmr', '#rTdee', '#rGoal', '#rP', '#rC', '#rF'].forEach(function (s) { var e = $(s); if (e) e.textContent = '—'; });
      if (noteEl) {
        var arN = { 0: '٠', 1: '١', 2: '٢', 3: '٣', 4: '٤', 5: '٥', 6: '٦', 7: '٧', 8: '٨', 9: '٩' };
        var nTxt = String(FREE.CALCS).replace(/[0-9]/g, function (d) { return arN[d]; });
        noteEl.innerHTML = (isEN()
          ? 'You have used the ' + FREE.CALCS + ' free calculations on this device. Subscribe to keep calculating and to open the meal log, progress and academy. '
          : 'استخدمت الـ' + nTxt + ' عمليات المجانية على الجهاز ده. اشترك عشان تكمل الحساب وتفتح سجل الوجبات والتقدم والأكاديمية. ') +
          '<button type="button" id="calcGoPricing" style="margin-inline-start:6px;background:#DB2126;color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer">' + (isEN() ? 'See pricing' : 'الأسعار') + '</button>';
        var b = $('#calcGoPricing');
        if (b) b.onclick = function () { setTab('pricing'); };
      }
      return;
    }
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
    if (noteEl) noteEl.textContent = isEN()
      ? 'These numbers are estimates (Mifflin-St Jeor) and update with every change.'
      : 'الأرقام دي تقديرية بمعادلة Mifflin-St Jeor، وبتتحدّث مع أي تغيير.';
    waButton(r);
    if (!licensed()) bumpCalcOnce();
  }
  function waButton(r) {
    var goalTxt = cgoal === 'cut' ? (isEN() ? 'cut' : 'تخسيس')
      : cgoal === 'bulk' ? (isEN() ? 'bulk' : 'زيادة') : (isEN() ? 'maintain' : 'محافظة');
    var msg = (isEN()
      ? 'My numbers from Know Your Body:\nTarget calories: ' + fmt(r.kcal) + '\nProtein: ' + fmt(r.p) + ' g\nCarbs: ' + fmt(r.c) + ' g\nFats: ' + fmt(r.f) + ' g\nGoal: ' + goalTxt
      : 'أرقامي من اعرف جسمك:\nالسعرات المستهدفة: ' + fmt(r.kcal) + '\nبروتين: ' + fmt(r.p) + ' جم\nكارب: ' + fmt(r.c) + ' جم\nدهون: ' + fmt(r.f) + ' جم\nالهدف: ' + goalTxt);
    var href = 'https://wa.me/201026666802?text=' + encodeURIComponent(msg);
    var el = $('#waShare');
    if (!el) {
      var goalEl = $('#rGoal');
      if (!goalEl) return;
      var box = goalEl.closest('div').parentNode;
      el = document.createElement('a');
      el.id = 'waShare';
      el.target = '_blank';
      el.rel = 'noopener';
      el.style.cssText = FREE.WA_PRIMARY
        ? 'display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 2px 0;padding:14px 18px;border-radius:14px;border:0;background:#DB2126;color:#fff;text-decoration:none;font-weight:800;font-size:15px'
        : 'display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 2px 0;padding:12px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.16);color:inherit;text-decoration:none;font-weight:700;font-size:14px;background:rgba(255,255,255,.03)';
      box.parentNode.insertBefore(el, box.nextSibling);
    }
    el.textContent = isEN() ? 'Send your result on WhatsApp' : 'ابعت نتيجتك على واتساب';
    el.href = href;
  }

  /* ---------- احسب طبقك ---------- */
  var PLATE = [];
  function plateHost() {
    var host = document.querySelector('#view-add');
    if (!host) return null;
    var p = document.querySelector('#platePanel');
    if (!p) {
      p = document.createElement('div');
      p.id = 'platePanel';
      p.style.cssText = 'margin:14px 0 8px;padding:14px;border-radius:18px;background:#141416;border:1px solid rgba(255,255,255,.1)';
      var box = host.querySelector('.searchbox');
      if (box) host.insertBefore(p, box); else host.appendChild(p);
    }
    return p;
  }
  function plateTotals() {
    var t = { kcal: 0, p: 0, c: 0, f: 0 };
    PLATE.forEach(function (it) {
      var f = foodById(it.id);
      if (!f) return;
      var r = (it.qty * f.u[1]) / 100;
      t.kcal += f.kcal * r; t.p += f.p * r; t.c += f.c * r; t.f += f.f * r;
    });
    return t;
  }
  function renderPlate() {
    var p = plateHost();
    if (!p) return;
    var t = plateTotals();
    var rows = PLATE.map(function (it, i) {
      var f = foodById(it.id);
      if (!f) return '';
      return '<li style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)">' +
        '<b style="flex:1;font-size:13.5px">' + fname(f) + '</b>' +
        '<span style="font-size:11.5px;opacity:.65">' + f.u[0] + '</span>' +
        '<input data-pq="' + i + '" type="number" min="0.25" step="0.25" value="' + it.qty + '" style="width:62px;background:#0B0B0C;color:inherit;border:1px solid rgba(255,255,255,.15);border-radius:9px;padding:6px;text-align:center;font:inherit">' +
        '<button data-pd="' + i + '" type="button" style="background:transparent;border:0;color:#ff8a8a;font-size:15px;cursor:pointer">✕</button></li>';
    }).join('');
    p.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
      '<b style="font-size:14.5px">' + (isEN() ? 'Calculate your plate' : 'احسب طبقك') + '</b>' +
      '<span style="font-size:11.5px;opacity:.6">' + (PLATE.length ? PLATE.length + (isEN() ? ' items' : ' صنف') : (isEN() ? 'pick from the foods below' : 'اختار من الأصناف تحت')) + '</span></div>' +
      (PLATE.length ? '<ul style="list-style:none;margin:0;padding:0">' + rows + '</ul>' : '') +
      '<div style="display:flex;justify-content:space-between;gap:6px;margin-top:10px;font-size:12.5px;flex-wrap:wrap">' +
      '<span>' + (isEN() ? 'kcal' : 'سعرات') + ' <b class="num">' + fmt(t.kcal) + '</b></span>' +
      '<span>' + (isEN() ? 'protein' : 'بروتين') + ' <b class="num">' + fmt(t.p) + '</b></span>' +
      '<span>' + (isEN() ? 'carbs' : 'كارب') + ' <b class="num">' + fmt(t.c) + '</b></span>' +
      '<span>' + (isEN() ? 'fats' : 'دهون') + ' <b class="num">' + fmt(t.f) + '</b></span></div>' +
      (PLATE.length ? '<button id="plateClear" type="button" style="width:100%;margin-top:10px;background:transparent;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px;font:inherit;cursor:pointer">' + (isEN() ? 'Clear plate' : 'امسح الطبق') + '</button>' : '');
    var cl = $('#plateClear');
    if (cl) cl.onclick = function () { PLATE = []; renderPlate(); };
    $$('[data-pd]').forEach(function (b) { b.onclick = function () { PLATE.splice(+b.dataset.pd, 1); renderPlate(); }; });
    $$('[data-pq]').forEach(function (inp) {
      inp.onchange = function () {
        var v = parseFloat(inp.value);
        PLATE[+inp.dataset.pq].qty = (v > 0 ? v : 1);
        renderPlate();
      };
    });
  }
  function addToPlate(id) {
    var found = null;
    PLATE.forEach(function (it) { if (it.id === id) found = it; });
    if (found) found.qty += 1; else PLATE.push({ id: id, qty: 1 });
    renderPlate();
  }

  /* ---------- مين ورا التطبيق ---------- */
  function renderCoach() {
    var host = document.querySelector('#view-calc');
    if (!host || document.querySelector('#coachCard')) return;
    var card = document.createElement('div');
    card.id = 'coachCard';
    card.style.cssText = 'margin:18px 0 6px;padding:18px;border-radius:20px;background:#141416;border:1px solid rgba(255,255,255,.1)';
    card.innerHTML =
      '<b style="display:block;font-size:16px;margin-bottom:10px">' + (isEN() ? 'Who is behind the app' : 'مين ورا التطبيق') + '</b>' +
      '<p style="margin:0 0 10px;font-size:13.5px;line-height:1.9;opacity:.85">' +
      (isEN()
        ? 'Coach Gado: 12 years of training, more than 500 clients, NASM and ISSA certified.'
        : '<bdi dir="rtl">Coach Gado</bdi>: <bdi>12</bdi> سنة تدريب، أكثر من <bdi>500</bdi> عميل.') + '</p>' +
      '<p style="margin:0 0 10px;font-size:13.5px;line-height:1.9;opacity:.85">' +
      (isEN() ? 'Certified: NASM and ISSA.' : 'شهادات معتمدة: <bdi dir="ltr">NASM · ISSA</bdi>') + '</p>' +
      '<p style="margin:0;font-size:13px;line-height:1.9;opacity:.7">' +
      (isEN()
        ? 'The app is built on the same method he uses with his clients: know your number first, then build the system around it.'
        : 'التطبيق مبني على نفس الطريقة اللي بيشتغل بيها مع عملائه: تعرف رقمك الأول، وبعدها تبني النظام عليه.') + '</p>';
    var vhost = document.querySelector('#v2Settings');
    if (vhost) { vhost.appendChild(card); return; }
    var anchor = document.querySelector('#calcNote');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    else host.appendChild(card);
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
    if (p.pk && $('#pk')) $('#pk').value = p.pk;
    if (p.fk && $('#fk')) $('#fk').value = p.fk;
    $$('#sexSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === csex); });
    $$('#goalSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === cgoal); });
  }


  /* ---------- الرئيسية ---------- */
  var hsex = 'm', hgoal = 'cut';

  function computeFor(age, w, h, sex, goal, act) {
    var ok = age >= 12 && age <= 90 && w >= 30 && w <= 250 && h >= 120 && h <= 220;
    if (!ok) return null;
    var bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161);
    var tdee = bmr * act;
    var kcal = goal === 'cut' ? tdee * 0.85 : goal === 'bulk' ? tdee * 1.10 : tdee;
    var p = w * 2.0;
    var f = w * 0.8;
    var c = (kcal - p * 4 - f * 9) / 4;
    if (c < 0) { c = 0; }
    return { bmr: bmr, tdee: tdee, kcal: kcal, p: p, c: c, f: f };
  }

  var ACAD_CH = {
    energy: ['calories'], bmr: ['calories'], macros: ['macros'],
    approaches: ['lowcarb', 'keto', 'carbcycling', 'carnivore'],
    micros: ['vitamins'], progress: []
  };
  var ACAD_ICO = [
    '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
    '<path d="M12 21s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.4-7 10-7 10z"/>',
    '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="12" cy="17" r="3"/>',
    '<path d="M12 3l7 4v10l-7 4-7-4V7z"/>',
    '<path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/>',
    '<path d="M4 19h16"/><path d="M6 19V9M12 19V5M18 19v-6"/>'
  ];

  function chapterIndex(id) {
    var chs = (window.GUIDE && window.GUIDE.chapters) || [];
    for (var i = 0; i < chs.length; i++) { if (chs[i].id === id) return i; }
    return -1;
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderAcad() {
    var host = $('#acadGrid');
    if (host && !licensed()) {
      host.innerHTML = '<div class="acard" style="cursor:default"><div class="atext"><h3>' + T('lock.title') + '</h3><p>' + T('lock.sub') + '</p></div></div>';
      return;
    }
    var el = $('#acadGrid');
    if (!el) return;
    var A = window.ACADEMY || [];
    el.innerHTML = A.map(function (c, i) {
      var t = isEN() ? c.tEn : c.tAr;
      var sm = isEN() ? c.sEn : c.sAr;
      var chips = (ACAD_CH[c.id] || []).map(function (id) {
        var k = chapterIndex(id);
        return k < 0 ? '' : '<button class="alesson" data-ch="' + k + '">' + T('acad.lesson.' + id) + '</button>';
      }).join('');
      return '<div class="acard">' +
        '<span class="ico"><svg viewBox="0 0 24 24">' + ACAD_ICO[i % ACAD_ICO.length] + '</svg></span>' +
        '<b>' + t + '</b><p>' + sm + '</p>' +
        '<div class="alessons"><button class="alesson" data-acad="' + i + '">' + T('acad.open') + '</button>' + chips + '</div>' +
        '</div>';
    }).join('');
  }

  function openAcad(i) {
    var A = window.ACADEMY || [], c = A[i];
    if (!c) return;
    var en = isEN();
    var html = '<h1 class="ac-h1">' + (en ? c.tEn : c.tAr) + '</h1><p class="ac-sum">' + (en ? c.sEn : c.sAr) + '</p>';
    (c.sec || []).forEach(function (sec) {
      html += '<div class="ac-sec"><h2>' + esc(en ? sec.hEn : sec.hAr) + '</h2><p class="ac-p">' + esc(en ? sec.bEn : sec.bAr) + '</p></div>';
    });
    var tk = en ? c.tkEn : c.tkAr;
    if (tk) html += '<div class="ac-take"><b>' + T('acad.take') + '</b><p>' + esc(tk) + '</p></div>';
    if ((c.q || []).length) {
      html += '<div class="quiz"><div class="qh">' + T('acad.quiz') + '</div>';
      c.q.forEach(function (q, qi) {
        html += '<div class="qz" data-q="' + qi + '"><b>' + (qi + 1) + '. ' + esc(en ? q.qEn : q.qAr) + '</b>';
        q.o.forEach(function (o, oi) {
          html += '<button class="opt" data-o="' + oi + '" data-c="' + q.c + '">' + esc(en ? o.en : o.ar) + '</button>';
        });
        html += '<p class="ex">' + esc(en ? q.eEn : q.eAr) + '</p></div>';
      });
      html += '</div>';
    }
    var chs = ACAD_CH[c.id] || [];
    var links = chs.map(function (id) {
      var k = chapterIndex(id);
      return k < 0 ? '' : '<button class="btnghost" data-ch="' + k + '">' + T('acad.book') + ' · ' + T('acad.lesson.' + id) + '</button>';
    }).join('');
    if (links) html += '<div class="ac-link">' + links + '</div>';
    html += '<p class="ac-disc">' + T('acad.disc') + '</p>';
    $('#avBody').innerHTML = html;
    $('#avProg').innerHTML = '<span class="num" dir="ltr">' + (i + 1) + ' / ' + A.length + '</span>';
    $('#acadView').classList.add('on');
    window.scrollTo(0, 0);
  }
  function closeAcad() { $('#acadView').classList.remove('on'); }

  function renderTools() {
    var el = $('#toolsGrid');
    if (!el) return;
    var items = [
      { go: 'calc', k: 'calc', ico: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12h.01M8 16h2M12 16h2"/>' },
      { go: 'add', k: 'food', ico: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>' },
      { go: 'today', k: 'today', ico: '<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M8 3v3M16 3v3M3.5 10h17"/>' }
    ];
    el.innerHTML = items.map(function (it) {
      return '<button class="tcard" data-go="' + it.go + '">' +
        '<span class="ico"><svg viewBox="0 0 24 24">' + it.ico + '</svg></span>' +
        '<span class="tx"><b>' + T('tool.' + it.k + '.t') + '</b><span>' + T('tool.' + it.k + '.d') + '</span></span>' +
        '<span class="ar"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></span></button>';
    }).join('');
  }

  function renderFoodPrev() {
    var el = $('#hFoods');
    if (!el || !window.FOODS) return;
    var pick = FOODS.filter(function (f) { return f.pop; }).slice(0, 5);
    if (pick.length < 5) {
      FOODS.slice(0, 5).forEach(function (f) { if (pick.indexOf(f) < 0 && pick.length < 5) pick.push(f); });
    }
    el.innerHTML = pick.map(function (f) {
      return '<li>' + foodPhoto(f) + '<div class="fi"><b>' + esc(fname(f)) + '</b><span>' + esc((isEN() && f.en) ? f.ar : f.en) + ' · ' + T('food.per100') + '</span></div>' +
        '<div class="kc"><span class="num">' + fmt(f.kcal) + '</span> ' + T('unit.kcal') + '</div></li>';
    }).join('');
  }

  /* ---------- الشكل الجديد: الرئيسية ---------- */
  function iconPath(n) {
    if (n === 'sunrise') return '<path d="M12 4v3M6 7.5l2 2M4 14h2.5M17.5 14H20M16 9.5l2-2"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M3.5 21h17"/>';
    if (n === 'sun') return '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>';
    if (n === 'sunset') return '<path d="M12 3v4M6 7.5l2 2M4 14h2.5M17.5 14H20M16 9.5l2-2"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M3.5 21h17"/><path d="M9.5 14.5l2.5 2.5 2.5-2.5"/>';
    return '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>';
  }
  function ringSvg(pct, big, sub) {
    var r = 58, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
    return '<div class="v2-ring"><svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="#2B2B31" stroke-width="11"/>' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="#DB2126" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '"/></svg>' +
      '<div class="v2-ctr"><b>' + big + '</b><i>' + sub + '</i></div></div>';
  }
  function macRow(lb, now, goal, col) {
    var pct = goal > 0 ? Math.min(100, (now / goal) * 100) : 0;
    return '<div class="v2-mac"><span class="lb">' + lb + '</span><span class="bar"><i style="width:' + pct.toFixed(1) + '%;background:' + col + '"></i></span>' +
      '<span class="vl" dir="ltr">' + fmt(now) + ' / ' + fmt(goal) + '</span></div>';
  }
  function lastWeight() {
    var list = (window.STORE && window.STORE.progressList) ? window.STORE.progressList() : [];
    var w = list.filter(function (e) { return e.w > 0; });
    if (w.length) return w[w.length - 1];
    var p = S.profile || {};
    return p.weight ? { w: p.weight, day: '' } : null;
  }
  function homeRows() {
    var lw = lastWeight(), p = S.profile || {};
    var wv = lw ? (fmt(lw.w) + ' ' + T('unit.kg')) : '—';
    var pv = '<span dir="ltr">' + (p.weight ? fmt(p.weight) : '—') + ' · ' + (p.height ? fmt(p.height) : '—') + '</span>';
    function row(go, t, v) {
      return '<button class="v2-row" data-go="' + go + '"><span class="t">' + t + '</span><span class="v">' + v + '</span>' +
        '<span class="ch"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>';
    }
    return '<div class="v2-list">' +
      row('progress', T('home.weight'), wv) +
      row('calc', T('home.numbers'), pv) +
      row('guide', T('home.guide'), T('home.chapters')) +
      '</div>';
  }
  function renderHomeV2() {
    var host = $('#v2Home');
    if (!host) return;
    var dk = todayKey(), tot = dayTotals(dk), tg = S.target;
    var head = '<div class="v2-titles"><h1>' + T('home.today') + '</h1><span class="v2-d">' + dateLabel(new Date()) + '</span></div>';
    var html;
    if (!tg) {
      html = head + '<div class="v2-hero" style="display:block;text-align:center">' +
        '<div style="font-size:17px;font-weight:800">' + T('home.noGoalTitle') + '</div>' +
        '<div style="font-size:12.5px;color:var(--v-mut);margin:6px 0 14px">' + T('home.noGoalSub') + '</div>' +
        '<button class="v2-addbtn" data-go="calc">' + T('home.openCalc') + '</button></div>' + homeRows() +
        '<p class="v2-note">' + T('foot.note') + '</p>';
    } else {
      var left = Math.round(tg.kcal - tot.k);
      var sub = left >= 0 ? T('home.left') + ' ' + fmt(tg.kcal) : T('home.over') + ' ' + fmt(tg.kcal);
      var chips = MEAL_DEF.map(function (m) {
        var t = mealTotals(dk, m.k);
        return '<button class="v2-chip' + (t.n ? '' : ' plus') + '" data-slot="' + m.k + '"><b>' + mname(m.k) + '</b>' +
          '<i>' + (t.n ? fmt(t.k) + ' ' + T('unit.kcal') : '+ ' + T('meal.add')) + '</i></button>';
      }).join('');
      html = head +
        '<div class="v2-hero">' +
          ringSvg(tg.kcal > 0 ? tot.k / tg.kcal : 0, fmt(left >= 0 ? left : Math.abs(left)), sub) +
          '<div class="v2-side">' +
            macRow(T('macro.p'), tot.p, tg.p, '#5AA9FF') +
            macRow(T('macro.c'), tot.c, tg.c, '#F0AA3C') +
            macRow(T('macro.f'), tot.f, tg.f, '#FF785A') +
            '<button class="v2-addbtn" data-add="1">' + T('home.addFood') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="v2-tiles">' +
          '<div class="v2-tile"><b>' + fmt(left >= 0 ? left : 0) + '</b><i>' + T('home.left') + '</i></div>' +
          '<div class="v2-tile"><b>' + fmt(tot.k) + '</b><i>' + T('home.eaten') + '</i></div>' +
          '<div class="v2-tile"><b>' + fmt(tg.kcal) + '</b><i>' + T('home.goal') + '</i></div>' +
        '</div>' +
        '<div class="v2-chips">' + chips + '</div>' +
        homeRows() +
        '<p class="v2-note">' + T('foot.note') + '</p>';
    }
    host.innerHTML = html;
    $$('[data-add]', host).forEach(function (b) { b.addEventListener('click', function () { openAddFor(mealByHour()); }); });
    $$('[data-slot]', host).forEach(function (b) { b.addEventListener('click', function () { openAddFor(b.dataset.slot); }); });
    $$('[data-go]', host).forEach(function (b) { b.addEventListener('click', function () { setTab(b.dataset.go); }); });
  }

  /* ---------- الشكل الجديد: شاشة النهاردة ---------- */
  function entryRow(e) {
    var sub = fmt(e.grams) + ' ' + T('unit.g') + ' · ' + (isEN() ? 'P ' : 'ب ') + d1(e.p) + ' · ' + (isEN() ? 'C ' : 'ك ') + d1(e.c) + ' · ' + (isEN() ? 'F ' : 'د ') + d1(e.f);
    return '<li data-edit="' + esc(e.id) + '" role="button" tabindex="0" aria-label="' + T('meal.edit') + '">' +
      '<span class="n">' + esc((isEN() && e.en) ? e.en : e.ar) + '<small>' + sub + '</small></span>' +
      '<span class="k">' + fmt(e.kcal) + '</span>' +
      '<button class="x" data-del="' + esc(e.id) + '" aria-label="' + T('common.delete') + '">' +
      '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
  }
  function mealCard(dk, mk) {
    var m = null;
    MEAL_DEF.forEach(function (x) { if (x.k === mk) m = x; });
    var list = dayItems(dk).filter(function (e) { return entryMeal(e) === mk; });
    var t = mealTotals(dk, mk);
    var ic = m ? m.ic : 'moon', tint = m ? m.tint : 'u';
    var sub = t.n ? (fmt(t.k) + ' ' + T('unit.kcal') + ' · ' + t.n + ' ' + (isEN() ? (t.n === 1 ? 'item' : 'items') : (t.n === 1 ? 'صنف' : 'أصناف'))) : T('meal.nothing');
    var yList = dayItems(shiftDay(dk, -1)).filter(function (e) { return entryMeal(e) === mk; });
    var copy = (!t.n && yList.length) ? '<button class="v2-copy" data-copy="' + mk + '">' + T('meal.copyYest') + '</button>' : '';
    var add = m ? '<button class="v2-add" data-addslot="' + mk + '" aria-label="' + T('meal.add') + '"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>' : '';
    return '<div class="v2-meal"><div class="v2-mhead">' +
      '<span class="v2-ic ' + tint + '"><svg viewBox="0 0 24 24">' + iconPath(ic) + '</svg></span>' +
      '<span class="v2-mtxt"><span class="v2-nm">' + mname(mk) + '</span><span class="v2-sb">' + sub + '</span></span>' +
      copy + add + '</div>' +
      (t.n ? '<ul class="v2-items">' + list.map(entryRow).join('') + '</ul>' : '') +
      '</div>';
  }
  function renderTodayV2() {
    var host = $('#v2Today');
    if (!host) return;
    var dk = v2.day || todayKey();
    var tot = dayTotals(dk), tg = target();
    var left = Math.round(tg.kcal - tot.k);
    var days = weekDays(v2.doff);
    var wkLabel = v2.doff === 0 ? T('rep.thisWeek') : v2.doff === -1 ? T('rep.lastWeek')
      : T('rep.weekOf') + ' ' + days[0].getDate() + ' ' + (isEN() ? EN_MON[days[0].getMonth()] : AR_MON[days[0].getMonth()]);
    var wkNav = '<div class="v2-seg v2-wknav"><button class="arw" data-doff="1" aria-label="' + T('rep.thisWeek') + '">' +
      '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<span class="mid">' + wkLabel + '</span>' +
      '<button class="arw" data-doff="-1" aria-label="' + T('rep.lastWeek') + '">' +
      '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button></div>';
    var strip = days.map(function (d) {
      var k = dayKeyOf(d), has = dayItems(k).length > 0, on = k === dk;
      return '<button class="v2-day' + (has ? ' has' : '') + (on ? ' on' : '') + '" data-day="' + k + '">' +
        '<i>' + d.getDate() + '</i><em>' + shortDay(d) + '</em></button>';
    }).join('');
    var filled = Math.round(Math.max(0, Math.min(1, tg.kcal > 0 ? tot.k / tg.kcal : 0)) * 35);
    var dots = '';
    for (var i = 0; i < 35; i++) dots += '<i' + (i < filled ? ' class="f"' : '') + '></i>';
    function mcell(lb, now, goal, cls) {
      var pct = goal > 0 ? Math.min(100, (now / goal) * 100) : 0;
      return '<div class="v2-mcell"><div class="lb">' + lb + '</div><div class="vl">' + fmt(now) + ' <small>/ ' + fmt(goal) + '</small></div>' +
        '<div class="v2-mbar ' + cls + '"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>';
    }
    var meals = MEAL_DEF.map(function (m) { return mealCard(dk, m.k); }).join('');
    if (dayItems(dk).filter(function (e) { return entryMeal(e) === 'unspecified'; }).length) meals += mealCard(dk, 'unspecified');
    host.innerHTML =
      '<div class="v2-titles"><h1>' + dayTitle(dk) + '</h1><span class="v2-d">' + dateLabel(new Date(dk + 'T12:00:00')) + '</span></div>' +
      wkNav + '<div class="v2-week">' + strip + '</div>' +
      '<div class="v2-sum"><div class="v2-srows">' +
        '<div class="v2-srow big"><span>' + (left >= 0 ? T('home.left') : T('home.over')) + '</span><b>' + fmt(Math.abs(left)) + '</b></div>' +
        '<div class="v2-srow"><span>' + T('home.eaten') + '</span><b>' + fmt(tot.k) + '</b></div>' +
        '<div class="v2-srow hr"><span>' + T('home.goal') + '</span><b>' + fmt(tg.kcal) + '</b></div>' +
      '</div><div class="v2-dots" aria-hidden="true">' + dots + '</div></div>' +
      '<div class="v2-macbox">' +
        mcell(T('macro.p'), tot.p, tg.p, 'p') + mcell(T('macro.c'), tot.c, tg.c, 'c') + mcell(T('macro.f'), tot.f, tg.f, 'f') +
      '</div>' +
      '<div class="v2-meals">' + meals + '</div>';
    $$('[data-doff]', host).forEach(function (b) {
      b.addEventListener('click', function () { setWeek(v2.doff + parseInt(b.dataset.doff, 10)); });
    });
    $$('[data-day]', host).forEach(function (b) {
      b.addEventListener('click', function () { v2.day = b.dataset.day; renderTodayV2(); });
    });
    $$('[data-addslot]', host).forEach(function (b) {
      b.addEventListener('click', function () { openAddFor(b.dataset.addslot); });
    });
    $$('[data-copy]', host).forEach(function (b) {
      b.addEventListener('click', function () { copyYesterday(b.dataset.copy); });
    });
    $$('[data-del]', host).forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        deleteEntry(dk, b.dataset.del);
        toast(T('toast.deleted'));
      });
    });
    /* دوس على الصف يفتح شيت التعديل — الكمية والوجبة. زر الحذف بيفضل شغال لوحده. */
    function editEntry(id) {
      var e = dayItems(dk).filter(function (x) { return x.id === id; })[0];
      if (e) openSheet(foodFromEntry(e), e, dk);
    }
    $$('[data-edit]', host).forEach(function (li) {
      li.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-del]')) return;
        editEntry(li.dataset.edit);
      });
      li.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); editEntry(li.dataset.edit); }
      });
    });
  }
  function copyYesterday(mk) {
    var dk = v2.day || todayKey();
    var src = dayItems(shiftDay(dk, -1)).filter(function (e) { return entryMeal(e) === mk; });
    if (!src.length) return;
    if (!S.log[dk]) S.log[dk] = [];
    src.forEach(function (e) {
      var c = { id: uuid(), ts: Date.now(), fid: e.fid, ar: e.ar, en: e.en, grams: e.grams, kcal: e.kcal, p: e.p, c: e.c, f: e.f, m: mk };
      S.log[dk].push(c);
    });
    save(dk);
    refreshAll();
    toast(T('meal.copied'));
  }
  function openAddFor(slot) {
    curMeal = slot || mealByHour();
    setTab('add');
    paintMealSeg();
  }
  function paintSheetSeg() {
    var seg = $('#sheetSeg');
    if (!seg) return;
    var editing = !!(sheetState && sheetState.entry);
    seg.style.display = editing ? 'flex' : 'none';
    $$('button', seg).forEach(function (b) {
      b.classList.toggle('on', !!(sheetState && b.dataset.sm === sheetState.slot));
    });
  }
  /* التنقل بين أسابيع شاشة اليوم، بنفس أسلوب التقرير: من غير ما نروح للمستقبل. */
  function setWeek(off) {
    if (off > 0) off = 0;
    var cur = new Date((v2.day || todayKey()) + 'T12:00:00');
    var idx = isNaN(cur.getTime()) ? 0 : (cur.getDay() + 1) % 7;
    var w = weekDays(off);
    v2.doff = off;
    v2.day = dayKeyOf(w[idx]);
    renderTodayV2();
  }
  function paintMealSeg() {
    var seg = $('#mealSeg');
    if (!seg) return;
    $$('button', seg).forEach(function (b) {
      var on = b.dataset.m === curMeal;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------- الشكل الجديد: تقرير الأسبوع ---------- */
  function renderReportsV2() {
    var host = $('#reportTop');
    if (!host) return;
    var days = weekDays(v2.woff), keys = days.map(dayKeyOf);
    var totals = keys.map(function (k) { return dayTotals(k); });
    var kcalDay = totals.map(function (t) { return t.k; });
    var logged = kcalDay.filter(function (v) { return v > 0; }).length;
    var sum = kcalDay.reduce(function (a, b) { return a + b; }, 0);
    var sumP = totals.reduce(function (a, t) { return a + t.p; }, 0);
    var sumC = totals.reduce(function (a, t) { return a + t.c; }, 0);
    var sumF = totals.reduce(function (a, t) { return a + t.f; }, 0);
    var tg = target();
    var avg = logged ? Math.round(sum / logged) : 0;
    var label = v2.woff === 0 ? T('rep.thisWeek') : v2.woff === -1 ? T('rep.lastWeek')
      : T('rep.weekOf') + ' ' + days[0].getDate() + ' ' + (isEN() ? EN_MON[days[0].getMonth()] : AR_MON[days[0].getMonth()]);
    var arrows = '<button class="arw" data-woff="1" aria-label="' + T('rep.thisWeek') + '"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<span class="mid">' + label + '</span>' +
      '<button class="arw" data-woff="-1" aria-label="' + T('rep.lastWeek') + '"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>';
    var body;
    if (v2.rtab === 'macros') {
      var rowOf = function (lb, val, goal, col) {
        var pct = goal > 0 ? Math.min(100, (val / goal) * 100) : 0;
        return '<div class="v2-mrow"><span class="mn">' + lb + '</span><span class="mb"><i style="width:' + pct.toFixed(1) + '%;background:' + col + '"></i></span>' +
          '<span class="mv">' + fmt(val) + ' / ' + fmt(goal) + ' ' + T('unit.g') + '</span></div>';
      };
      body = '<div class="v2-rcard"><div class="h">' + T('rep.proteinAvg') + '</div>' +
        '<div class="big">' + fmt(logged ? Math.round(sumP / logged) : 0) + ' <small style="font-size:14px;color:var(--v-mut2)">' + T('unit.g') + '</small></div>' +
        '<div class="v2-meta"><span>' + T('rep.logged') + ' <b>' + logged + ' / 7</b></span><span>' + T('rep.total') + ' <b>' + fmt(sum) + '</b></span></div>' +
        '<div style="margin-top:12px">' + rowOf(T('macro.p'), logged ? Math.round(sumP / logged) : 0, tg.p, '#5AA9FF') +
        rowOf(T('macro.c'), logged ? Math.round(sumC / logged) : 0, tg.c, '#3FBF7F') +
        rowOf(T('macro.f'), logged ? Math.round(sumF / logged) : 0, tg.f, '#F0AA3C') + '</div></div>';
    } else {
      var maxV = Math.max(Math.round(tg.kcal * 1.12), Math.max.apply(null, kcalDay.concat([1])), 1);
      var bars = days.map(function (d, i) {
        var v = kcalDay[i];
        var hgt = v > 0 ? Math.max(6, Math.round(v / maxV * 150)) : 0;
        var cls = v > 0 ? '' : ' class="zero"';
        return '<div class="v2-bcol' + (keys[i] === todayKey() ? ' on' : '') + '">' +
          '<i' + cls + ' style="height:' + hgt + 'px"></i>' +
          '<em><b>' + (v > 0 ? fmt(v) : '0') + '</b>' + shortDay(d) + '</em></div>';
      }).join('');
      var goalTop = Math.round((1 - tg.kcal / maxV) * 150);
      var grid = '';
      [0.25, 0.5, 0.75].forEach(function (f) { grid += '<div class="v2-gl" style="bottom:' + Math.round(f * 150) + 'px"></div>'; });
      body = '<div class="v2-rcard"><div class="h">' + T('rep.total') + '</div>' +
        '<div class="big">' + fmt(sum) + '</div>' +
        '<div class="v2-meta"><span>' + T('rep.avg') + ' <b>' + fmt(avg) + '</b></span><span>' + T('rep.goal') + ' <b>' + fmt(tg.kcal) + '</b></span></div>' +
        '<div class="v2-chart">' + grid + '<div class="v2-goal" style="bottom:' + goalTop + 'px"></div>' + bars + '</div></div>';
    }
    var dist = '';
    var totAll = 0, perMeal = {};
    ['b', 'l', 'd', 's', 'unspecified'].forEach(function (mk) {
      var k = 0;
      keys.forEach(function (dk) { k += mealTotals(dk, mk).k; });
      perMeal[mk] = k; totAll += k;
    });
    if (totAll > 0) {
      var rows = ['b', 'l', 'd', 's', 'unspecified'].filter(function (mk) { return perMeal[mk] > 0; }).map(function (mk) {
        var col = { b: '#F0AA3C', l: '#5AA9FF', d: '#FF785A', s: '#A778FF', unspecified: '#9CA3AF' }[mk];
        var pct = Math.round((perMeal[mk] / totAll) * 100);
        return '<div class="v2-rrow"><span class="v2-dot" style="background:' + col + '"></span><span class="rn">' + mname(mk) + '</span>' +
          '<span class="rp">' + pct + '%</span><span class="rk">' + fmt(perMeal[mk]) + '</span></div>';
      }).join('');
      dist = '<div class="v2-rows"><div class="v2-rrow head"><span class="rn" style="flex:1">' + T('rep.byMeal') + '</span>' +
        '<span class="rp">' + T('rep.share') + '</span><span class="rk">' + T('rep.kcal') + '</span></div>' + rows + '</div>';
    }
    host.innerHTML = '<div class="v2-titles"><h1>' + T('rep.title') + '</h1></div>' +
      '<div class="v2-seg">' + arrows + '</div>' +
      '<div class="v2-tabs"><button class="v2-tab' + (v2.rtab === 'kcal' ? ' on' : '') + '" data-rtab="kcal">' + T('rep.calories') + '</button>' +
      '<button class="v2-tab' + (v2.rtab === 'macros' ? ' on' : '') + '" data-rtab="macros">' + T('rep.macros') + '</button></div>' +
      body + dist;
    $$('[data-rtab]', host).forEach(function (b) { b.addEventListener('click', function () { v2.rtab = b.dataset.rtab; renderReportsV2(); }); });
    $$('[data-woff]', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var n = v2.woff + parseInt(b.dataset.woff, 10);
        if (n > 0) n = 0;
        v2.woff = n;
        renderReportsV2();
      });
    });
  }

  /* ---------- الشكل الجديد: حسابي والإعدادات ---------- */
  function openCalc() {
    var s = $('#v2Settings'), l = $('#legacyCalc');
    if (s) s.classList.add('hidden');
    if (l) l.classList.remove('hidden');
    renderCalc();
  }
  function closeCalc() {
    var s = $('#v2Settings'), l = $('#legacyCalc');
    if (l) l.classList.add('hidden');
    if (s) s.classList.remove('hidden');
    renderSettingsV2();
  }
  /* ملخص صف التذكير في الإعدادات */
  function remLabel() {
    return (window.REMINDERS && window.REMINDERS.shortLabel) ? window.REMINDERS.shortLabel() : T('set.soon');
  }
  function renderSettingsV2() {
    var host = $('#v2Settings');
    if (!host) return;
    var u = window.STORE ? window.STORE.current() : null;
    var lic = window.LICENSE ? window.LICENSE.lic() : null;
    var on = licensed();
    var name = (u && u.name) || (lic && lic.name) || T('guest');
    var email = (u && u.email) || '';
    var tg = S.target, lw = lastWeight(), p = S.profile || {};
    var chips = '<div class="v2-chip2"><svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4.5"/></svg><b>' + (tg ? fmt(tg.kcal) : '—') + '</b></div>' +
      '<div class="v2-chip2"><svg viewBox="0 0 24 24"><path d="M4 18a8 8 0 0 1 16 0"/><path d="M12 13l3-3"/></svg><b>' + (lw ? fmt(lw.w) + ' ' + T('unit.kg') : '—') + '</b></div>' +
      '<div class="v2-chip2"><svg viewBox="0 0 24 24"><path d="M4 12h16M4 8h16M4 16h10"/></svg><b>' + (p.waist ? fmt(p.waist) + ' ' + T('unit.cm') : '—') + '</b></div>';
    function grow(id, t, v, ico) {
      return '<button class="v2-grow" data-act="' + id + '"><span class="gi"><svg viewBox="0 0 24 24">' + ico + '</svg></span>' +
        '<span class="gt">' + t + '</span><span class="gv">' + v + '</span>' +
        '<span class="ch"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button>';
    }
    var icoUser = '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>';
    var icoTarget = '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>';
    var icoChart = '<path d="M4 19h16"/><path d="M7 19v-6M12 19V6M17 19v-9"/>';
    var icoCode = '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';
    var icoLang = '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4a14 14 0 0 1 0 16M12 4a14 14 0 0 0 0 16"/>';
    var icoBell = '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>';
    var icoInfo = '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>';
    var icoOut = '<path d="M14 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M17 9l3 3-3 3M20 12h-8"/>';
    host.innerHTML =
      '<div class="v2-titles"><h1>' + T('set.title') + '</h1><span class="v2-d">' + T('set.sub') + '</span></div>' +
      '<div class="v2-prof"><span class="v2-av"><svg viewBox="0 0 24 24">' + icoUser + '</svg></span>' +
      '<span class="pi"><span class="nm">' + esc(name) + '</span><span class="em">' + esc(email) + '</span>' +
      (on ? '<span class="v2-badge">' + T('set.active') + '</span>' : '<span class="v2-badge" style="background:rgba(255,255,255,.07);color:#9CA3AF">' + T('set.noCode') + '</span>') +
      '</span></div>' +
      '<div class="v2-chips2">' + chips + '</div>' +
      '<div class="v2-grp">' +
        grow('calc', T('set.myData'), (p.weight ? fmt(p.weight) : '—') + ' · ' + (p.height ? fmt(p.height) : '—'), icoUser) +
        grow('calc', T('set.targets'), tg ? ('P ' + fmt(tg.p) + ' · C ' + fmt(tg.c) + ' · F ' + fmt(tg.f)) : '—', icoTarget) +
        grow('progress', T('set.weightProg'), lw ? pday(lw.day) : '—', icoChart) +
      '</div>' +
      '<div class="v2-grp">' +
        grow('pricing', T('set.code'), on ? T('set.active') : T('set.activate'), icoCode) +
        grow('lang', T('set.lang'), isEN() ? 'English' : 'عربي', icoLang) +
        grow('reminders', T('set.reminders'), remLabel(), icoBell) +
      '</div>' +
      '<div class="v2-grp">' +
        grow('about', T('set.about'), '', icoInfo) +
        grow('out', T('set.logout'), '', icoOut) +
      '</div>' +
      '<p class="v2-note">' + T('foot.note') + '</p>';
    $$('[data-act]', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.act;
        if (a === 'calc') { openCalc(); return; }
        if (a === 'progress') { setTab('progress'); return; }
        if (a === 'pricing') { setTab('pricing'); return; }
        if (a === 'lang') { if (window.I18N) window.I18N.toggle(); return; }
        if (a === 'reminders') { if (window.REMINDERS && window.REMINDERS.open) window.REMINDERS.open(); return; }
        if (a === 'about') { if (window.__se3ratiIntro) window.__se3ratiIntro(); return; }
        if (a === 'out') {
          var out = $('#accOut');
          if (out) { out.click(); return; }
          Promise.resolve(window.STORE && window.STORE.signOut()).then(function () { location.reload(); });
        }
      });
    });
    renderCoach();
  }
  function refreshAll() {
    renderToday();
    renderHomeV2();
    renderTodayV2();
    renderReportsV2();
    renderSettingsV2();
    renderSyncWarn();
    renderProgress();
  }

  function renderHome() { renderHomeV2(); renderAcad(); renderTools(); renderFoodPrev(); }

  /* ---------- التنقّل ---------- */
  function licensed() { return !!(window.LICENSE && window.LICENSE.isOn && window.LICENSE.isOn()); }
  /* المقفول بالكود: سجل الوجبات ومتابعة التقدم. دليل الأطعمة مفتوح للزائر (٢٠ صنف). */
  var LOCKED = { today: 1, progress: 1 };
  function showLock() {
    var p = $('#lockPanel');
    if (!p) {
      p = document.createElement('div');
      p.id = 'lockPanel';
      p.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(11,11,12,.95)';
      p.innerHTML = '<div style="max-width:420px;width:100%;text-align:center;background:#141416;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:26px 22px">' +
        '<div style="font-size:32px;margin-bottom:8px">🔒</div>' +
        '<h3 style="margin:0 0 8px;font-size:20px">' + (isEN() ? 'Subscribers only' : 'المحتوى ده للمشتركين') + '</h3>' +
        '<p style="margin:0 0 18px;font-size:13.5px;line-height:1.85;opacity:.75">' + (isEN() ? 'The meal log, progress tracking and the academy open with a subscription code.' : 'سجل الوجبات ومتابعة التقدم والأكاديمية بتتفتح بكود الاشتراك.') + '</p>' +
        '<button type="button" id="lockPricing" style="width:100%;background:#DB2126;color:#fff;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;cursor:pointer">' + (isEN() ? 'See pricing' : 'شوف الأسعار') + '</button>' +
        '<button type="button" id="lockCode" style="width:100%;margin-top:9px;background:transparent;color:inherit;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:12px;font:inherit;font-weight:700;cursor:pointer">' + (isEN() ? 'I have a code' : 'عندي كود') + '</button>' +
        '<button type="button" id="lockBack" style="width:100%;margin-top:9px;background:transparent;color:inherit;border:0;padding:8px;font:inherit;opacity:.7;cursor:pointer">' + (isEN() ? 'Back' : 'رجوع') + '</button></div>';
      document.body.appendChild(p);
      $('#lockPricing').onclick = function () { hideLock(); setTab('pricing'); };
      $('#lockCode').onclick = function () { hideLock(); var g = $('#gate'); if (g) g.classList.add('on'); };
      $('#lockBack').onclick = hideLock;
    }
    p.classList.add('on');
    p.style.display = 'flex';
  }
  function hideLock() {
    var p = $('#lockPanel');
    if (!p) return;
    p.classList.remove('on');
    p.style.display = 'none';
  }
  function setTab(name) {
    if (LOCKED[name] && !licensed()) { showLock(); return; }
    $$('main > section').forEach(function (s) { s.classList.toggle('hidden', s.id !== 'view-' + name); });
    $$('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
    window.scrollTo(0, 0);
    if (name === 'home') renderHome();
    if (name === 'today') renderTodayV2();
    if (name === 'calc') { renderSettingsV2(); renderCalc(); }
    if (name === 'add') { renderResults(); renderPlate(); paintMealSeg(); }
    if (name === 'guide' && window.GUIDE) window.GUIDE.show();
    if (name === 'progress') { renderReportsV2(); renderProgress(); }
    if (name === 'pricing') window.scrollTo(0, 0);
  }
  window.__se3ratiTab = setTab;
  window.__se3ratiOpenAdd = openAddFor;
  window.__se3ratiRefreshSettings = renderSettingsV2;

  /* فتح تاب مباشرة من اللينك: #pricing مثلاً */
  (function () {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var ok = ['home', 'today', 'add', 'calc', 'progress', 'pricing', 'guide'];
    if (ok.indexOf(h) < 0) return;
    setTimeout(function () { try { setTab(h); } catch (e) { } }, 350);
  })();

  /* ---------- التشغيل ---------- */
  function paintDate() {
    var d = new Date(), el = $('#topDate');
    if (!el) return;
    el.innerHTML = isEN()
      ? EN_DAYS[d.getDay()].slice(0, 3) + ' <span class="num">' + d.getDate() + '</span> ' + EN_MON[d.getMonth()].slice(0, 3)
      : AR_DAYS[d.getDay()] + ' <span class="num">' + d.getDate() + '</span> ' + AR_MON[d.getMonth()];
  }


  /* ---------- متابعة التقدم ---------- */
  function pday(d) {
    var x = new Date(d + 'T00:00:00');
    if (isNaN(x.getTime())) return d;
    return (isEN() ? (x.getDate() + ' ' + EN_MON[x.getMonth()].slice(0, 3)) : (x.getDate() + ' ' + AR_MON[x.getMonth()]));
  }
  function drawChart(el, pts, empty) {
    if (!el) return;
    if (!pts.length) { el.innerHTML = '<div class="empty" style="padding:26px 8px;text-align:center;color:var(--mut);font-size:12.5px">' + T('prog.empty') + '</div>'; return; }
    var W = 320, H = 168, pl = 30, pr = 10, pt = 14, pb = 24;
    var vals = pts.map(function (p) { return p.v; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    if (mx - mn < 0.8) { mx = mx + 0.4; mn = mn - 0.4; }
    var pad = (mx - mn) * 0.18; mn -= pad; mx += pad;
    var n = pts.length;
    function X(i) { return n === 1 ? (pl + (W - pl - pr) / 2) : pl + i * (W - pl - pr) / (n - 1); }
    function Y(v) { return pt + (mx - v) * (H - pt - pb) / (mx - mn); }
    var g = '', i;
    for (i = 0; i < 3; i++) {
      var yv = mn + (mx - mn) * (i / 2), yy = Y(yv);
      g += '<line x1="' + pl + '" y1="' + yy.toFixed(1) + '" x2="' + (W - pr) + '" y2="' + yy.toFixed(1) + '" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
      g += '<text x="' + (pl - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="9" fill="#8A8A93" direction="ltr">' + (Math.round(yv * 10) / 10) + '</text>';
    }
    var line = '', area = '', dots = '';
    pts.forEach(function (p, k) {
      var x = X(k), y = Y(p.v);
      line += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (k === n - 1 ? 4 : 3) + '" fill="' + (k === n - 1 ? '#DB2126' : '#0B0B0C') + '" stroke="#DB2126" stroke-width="2"/>';
      if (k === n - 1) dots += '<text x="' + x.toFixed(1) + '" y="' + (y - 9).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#F2F2F3" direction="ltr">' + p.v + '</text>';
    });
    area = line + 'L' + X(n - 1).toFixed(1) + ' ' + (H - pb) + ' L' + X(0).toFixed(1) + ' ' + (H - pb) + ' Z';
    var lx = '<text x="' + pl + '" y="' + (H - 6) + '" font-size="9.5" fill="#8A8A93">' + pday(pts[0].d) + '</text>';
    if (n > 1) lx += '<text x="' + (W - pr) + '" y="' + (H - 6) + '" text-anchor="end" font-size="9.5" fill="#8A8A93">' + pday(pts[n - 1].d) + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img">' +
      '<defs><linearGradient id="gg' + (el.id || '') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(219,33,38,.28)"/><stop offset="1" stop-color="rgba(219,33,38,0)"/></linearGradient></defs>' +
      g + '<path d="' + area + '" fill="url(#gg' + (el.id || '') + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="#DB2126" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + lx + '</svg>';
  }
  function deltaText(pts, unit) {
    if (pts.length < 2) return { txt: '', cls: '' };
    var d = pts[pts.length - 1].v - pts[0].v;
    if (Math.abs(d) < 0.05) return { txt: '±0 ' + unit, cls: '' };
    return { txt: (d > 0 ? '+' : '') + (Math.round(d * 10) / 10) + ' ' + unit, cls: d > 0 ? 'up' : 'down' };
  }
  function renderProgress() {
    var list = window.STORE ? window.STORE.progressList() : [];
    var w = list.filter(function (e) { return e.w > 0; }).map(function (e) { return { d: e.day, v: e.w }; });
    var wa = list.filter(function (e) { return e.wa > 0; }).map(function (e) { return { d: e.day, v: e.wa }; });
    drawChart($('#chartW'), w);
    drawChart($('#chartWa'), wa);
    var dW = deltaText(w, isEN() ? 'kg' : 'كجم'), dWa = deltaText(wa, isEN() ? 'cm' : 'سم');
    if ($('#prWD')) { $('#prWD').textContent = dW.txt; $('#prWD').className = 'chd ' + dW.cls; }
    if ($('#prWaD')) { $('#prWaD').textContent = dWa.txt; $('#prWaD').className = 'chd ' + dWa.cls; }
    if ($('#prDay') && !$('#prDay').value) $('#prDay').value = todayKey();
    var el = $('#prList');
    if (!el) return;
    el.innerHTML = list.slice().reverse().map(function (e) {
      var parts = [];
      if (e.w) parts.push('<span class="n"><span class="num">' + e.w + '</span><small>' + (isEN() ? 'kg' : 'كجم') + '</small></span>');
      if (e.wa) parts.push('<span class="n"><span class="num">' + e.wa + '</span><small>' + (isEN() ? 'cm' : 'سم') + '</small></span>');
      return '<div class="prrow">' + parts.join('') +
        '<span class="nt">' + (e.note ? String(e.note).replace(/[<>&]/g, '') : '') + '</span>' +
        '<span class="dt">' + pday(e.day) + '</span>' +
        '<button data-pdel="' + e.day + '">' + T('prog.del') + '</button></div>';
    }).join('');
  }

  /* ---------- الحساب ---------- */
  var authMode = 'in';
  function authErr(msg, ok) {
    var e = $('#authErr');
    if (!e) return;
    e.textContent = msg || '';
    e.className = 'gateerr' + (msg ? ' on' : '') + (ok ? ' ok' : '');
  }
  function setAuthMode(m) {
    authMode = m;
    if (!$('#authIn')) return;
    $('#authIn').classList.toggle('on', m === 'in');
    $('#authUp').classList.toggle('on', m === 'up');
    $('#authName').classList.toggle('hidden', m !== 'up');
    $('#authBtn').textContent = T(m === 'up' ? 'auth.signup' : 'auth.signin');
    $('#authPass').setAttribute('autocomplete', m === 'up' ? 'new-password' : 'current-password');
    authErr('');
  }
  function closeAuth() {
    var a = $('#auth'); if (a) a.classList.remove('on');
  }
  function npErr(msg, ok) {
    var e = $('#npErr');
    if (!e) return;
    e.textContent = msg || '';
    e.className = 'gateerr' + (msg ? ' on' : '') + (ok ? ' ok' : '');
  }
  function wireReset() {
    var f = $('#authForgot');
    if (f) f.addEventListener('click', function () {
      var e = ($('#authEmail').value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { authErr(T('auth.e.email')); return; }
      f.disabled = true;
      Promise.resolve(window.STORE.resetPassword(e)).then(function (r) {
        f.disabled = false;
        if (!r || !r.ok) { authErr(T('auth.e.' + ((r && r.error) || 'generic'))); return; }
        authErr(T('auth.reset.sent'), true);
      });
    });
    var g = $('#newpass');
    if (!g) return;
    if (!(window.STORE && window.STORE.recoveryMode && window.STORE.recoveryMode())) return;
    g.classList.add('on');
    $('#npBtn').addEventListener('click', function () {
      var a = $('#npPass').value || '', b = $('#npPass2').value || '';
      if (a.length < 8) { npErr(T('np.e.short')); return; }
      if (a !== b) { npErr(T('np.e.match')); return; }
      var btn = $('#npBtn'); btn.disabled = true; npErr('');
      Promise.resolve(window.STORE.updatePassword(a)).then(function (r) {
        btn.disabled = false;
        if (!r || !r.ok) { npErr(T('np.e.' + ((r && r.error) || 'generic'))); return; }
        npErr(T('np.ok'), true);
        try { history.replaceState(null, '', location.pathname); } catch (x) { }
        setTimeout(function () { g.classList.remove('on'); afterAuth(); }, 1200);
      });
    });
  }
  function paintAccount() {
    var row = $('#accRow'), em = $('#accEmail');
    var u = window.STORE ? window.STORE.current() : null;
    if (!row) return;
    row.classList.toggle('on', !!u);
    if (em) em.textContent = u ? (u.email || '') : '—';
  }
  function afterAuth() {
    S = load();
    fillProfile(); renderResults(); renderHome(); refreshAll(); paintAccount();
  }
  function maybeAuth() {
    if (!window.STORE || window.STORE.current()) return;
    var skip = false;
    try { skip = localStorage.getItem('se3rati.authskip.v1') === '1'; } catch (e) { }
    if (skip) return;
    var a = $('#auth');
    if (a) { a.classList.add('on'); setAuthMode('in'); }
  }
  function wireAuth() {
    if (!$('#auth')) return;
    $('#authIn').addEventListener('click', function () { setAuthMode('in'); });
    $('#authUp').addEventListener('click', function () { setAuthMode('up'); });
    $('#authBtn').addEventListener('click', function () {
      var e = ($('#authEmail').value || '').trim(), p = $('#authPass').value, n = $('#authName').value || '';
      var btn = $('#authBtn'), lbl = btn.textContent;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { authErr('اكتب إيميل صحيح.'); return; }
      if (!p) { authErr('اكتب كلمة السر.'); return; }
      if (authMode === 'up' && p.length < 8) { authErr('كلمة السر لازم ٨ حروف أو أرقام على الأقل.'); return; }
      if (authMode === 'up' && n.trim().length < 2) { authErr('اكتب اسمك.'); return; }
      btn.disabled = true; btn.textContent = '…'; authErr('');
      var call = authMode === 'up' ? window.STORE.signUp(e, p, n) : window.STORE.signIn(e, p);
      Promise.resolve(call).then(function (r) {
        btn.disabled = false; btn.textContent = lbl;
        if (!r || !r.ok) { authErr(T('auth.e.' + ((r && r.error) || 'generic'))); return; }
        try { localStorage.removeItem('se3rati.authskip.v1'); } catch (x) { }
        authErr(''); closeAuth(); afterAuth();
        toast(T('auth.hi') + ' ' + ((r.user && r.user.name) || ''));
      });
    });
    var out = $('#accOut');
    if (out) out.addEventListener('click', function () {
      Promise.resolve(window.STORE.signOut()).then(function () { afterAuth(); maybeAuth(); });
    });
    $('#authSkip').addEventListener('click', function () {
      try { localStorage.setItem('se3rati.authskip.v1', '1'); } catch (x) { }
      closeAuth();
    });
    ['#authEmail', '#authPass', '#authName'].forEach(function (s2) {
      var el = $(s2);
      if (el) el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') $('#authBtn').click(); });
    });
    var pl = $('#prList');
    if (pl) pl.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-pdel]');
      if (!b) return;
      window.STORE.delProgress(b.dataset.pdel);
      renderProgress();
    });
    var ps = $('#prSave');
    if (ps) ps.addEventListener('click', function () {
      var wv = parseFloat($('#prW').value), wav = parseFloat($('#prWa').value);
      if (!(wv > 0) && !(wav > 0)) { toast(T('prog.need')); return; }
      var day = $('#prDay').value || todayKey();
      window.STORE.saveProgress({ day: day, w: wv > 0 ? Math.round(wv * 10) / 10 : 0, wa: wav > 0 ? Math.round(wav * 10) / 10 : 0, note: ($('#prNote').value || '').trim(), at: Date.now() });
      $('#prNote').value = '';
      renderProgress();
      toast(T('prog.saved'));
    });
    var main2 = $('main');
    if (main2) main2.addEventListener('click', function (ev) {
      var pl = ev.target.closest('[data-plan]');
      if (pl) {
        var plan = pl.dataset.plan;
        var names = { founders: [T('price.founders.name'), '399'], basic: [T('price.basic.name'), '799'] };
        var n = names[plan] || ['', ''];
        var msg = T('price.wa') + ' ' + n[0] + ' ' + T('price.wa2') + ' ' + n[1] + ' ' + T('price.wa3') + ' ';
        var num = (window.LICENSE && window.LICENSE.whatsapp) || '201026666802';
        window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank');
        return;
      }
      var g = ev.target.closest('[data-go]');
      if (g) setTab(g.dataset.go);
    });
  }


  /* ---------- تثبيت التطبيق + حالة الشبكة ---------- */
  var deferredPrompt = null;
  function wirePWA() {
    var bar = $('#instBar'), btn = $('#instBtn'), x = $('#instX'), hint = $('#iosHint'), off = $('#offBar');
    var dismissed = false;
    try { dismissed = localStorage.getItem('se3rati.instskip.v1') === '1'; } catch (e) { }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      if (!dismissed && bar) bar.classList.add('on');
    });

    window.addEventListener('appinstalled', function () {
      if (bar) bar.classList.remove('on');
      deferredPrompt = null;
    });

    if (btn) btn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; if (bar) bar.classList.remove('on'); });
    });
    if (x) x.addEventListener('click', function () {
      if (bar) bar.classList.remove('on');
      try { localStorage.setItem('se3rati.instskip.v1', '1'); } catch (e) { }
    });

    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (isIOS && !standalone && !dismissed && hint) hint.classList.add('on');

    function net() { if (off) off.classList.toggle('on', navigator.onLine === false); }
    window.addEventListener('online', net);
    window.addEventListener('offline', net);
    net();
  }


  /* ---------- فورم الطلب ---------- */
  function wireOrder() {
    var btn = $('#oSubmit');
    if (!btn) return;
    var msg = $('#oMsg');
    function show(kind, text) {
      if (!msg) return;
      msg.className = 'ordmsg ' + kind;
      msg.textContent = text;
    }
    btn.addEventListener('click', function () {
      var name = ($('#oName').value || '').trim();
      var phone = ($('#oPhone').value || '').trim();
      var plan = $('#oPlan').value;
      var tx = ($('#oTx').value || '').trim();
      var notes = ($('#oNotes').value || '').trim();
      var file = ($('#oFile').files || [])[0];
      if (name.length < 2) { show('err', T('ord.e.name')); return; }
      var ph = phone.replace(/[\s\-()]/g, '').replace(/^(\+20|0020)/, '0');
      if (!/^01[0125][0-9]{8}$/.test(ph)) { show('err', T('ord.e.phone')); return; }
      phone = ph;
      if (!file) { show('err', T('ord.e.file')); return; }
      if (file.size > 5242880) { show('err', T('ord.e.size')); return; }
      if (['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].indexOf(file.type) < 0) { show('err', T('ord.e.type')); return; }
      var amount = plan === 'founders' ? 399 : 799;
      btn.disabled = true;
      var lbl = btn.textContent;
      btn.textContent = T('ord.sending');
      show('', '');
      window.STORE.submitOrder({ name: name, phone: phone, plan: plan, amount: amount, txRef: tx, notes: notes, file: file }).then(function (r) {
        btn.disabled = false;
        btn.textContent = lbl;
        if (r && r.ok) {
          show('ok', T('ord.ok'));
          $('#oName').value = ''; $('#oPhone').value = ''; $('#oTx').value = ''; $('#oNotes').value = ''; $('#oFile').value = '';
        } else {
          show('err', T('ord.e.net'));
        }
      });
    });
  }


  function wireLock() {
    var p = $('#lockPanel');
    if (!p) return;
    var a = $('#lkPricing'), b = $('#lkCode'), c = $('#lkClose');
    if (a) a.addEventListener('click', function () { hideLock(); setTab('pricing'); });
    if (b) b.addEventListener('click', function () { hideLock(); if (window.LICENSE && window.LICENSE.show) window.LICENSE.show(); });
    if (c) c.addEventListener('click', function () { hideLock(); setTab('home'); });
  }

  /* ---------- باركود المنتجات المعلبة (Open Food Facts) ---------- */
  var OFF_KEY = 'se3rati.off.v1', MAN_KEY = 'se3rati.manual.v1';
  var offQ = [], offBusy = false, offLast = 0;

  function readMap(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function writeMap(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  function offFetch(code) {
    return new Promise(function (resolve) {
      offQ.push({ code: code, resolve: resolve });
      pumpOff();
    });
  }
  function pumpOff() {
    if (offBusy || !offQ.length) return;
    var wait = Math.max(0, 3000 - (Date.now() - offLast));
    offBusy = true;
    setTimeout(function () {
      var job = offQ.shift();
      offLast = Date.now();
      var url = 'https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(job.code) +
        '.json?fields=code,product_name,product_name_ar,brands,nutriments';
      fetch(url, { headers: { 'Accept': 'application/json' } }).then(function (r) { return r.json(); }).then(function (d) {
        offBusy = false; job.resolve(d); pumpOff();
      }, function () { offBusy = false; job.resolve(null); pumpOff(); });
    }, wait);
  }

  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }

  function offNumbers(p) {
    var n = (p && p.nutriments) || {};
    return {
      kcal: num(n['energy-kcal_100g']),
      p: num(n.proteins_100g),
      c: num(n.carbohydrates_100g),
      f: num(n.fat_100g)
    };
  }
  function complete(v) { return v && v.kcal !== null && v.p !== null && v.c !== null && v.f !== null; }

  function scanMsg(html) {
    var o = document.querySelector('#scanOut');
    if (o) o.innerHTML = html;
  }

  function fmtScan(val, isKcal) {
    if (val === null || val === undefined) return '—';
    return isKcal ? String(Math.round(val)) : (Math.round(val * 10) / 10).toFixed(1);
  }

  function renderScanResult(code, name, brand, v, source) {
    var en = isEN();
    var rows = [
      [en ? 'Calories' : 'سعرات', v.kcal, en ? 'kcal' : 'سعرة'],
      [en ? 'Protein' : 'بروتين', v.p, en ? 'g' : 'جم'],
      [en ? 'Carbs' : 'كارب', v.c, en ? 'g' : 'جم'],
      [en ? 'Fat' : 'دهون', v.f, en ? 'g' : 'جم']
    ];
    var src = source === 'off'
      ? (en ? 'Source: Open Food Facts · barcode ' : 'المصدر: Open Food Facts · باركود ') + '<bdi dir="ltr">' + esc(code) + '</bdi>'
      : (en ? 'Source: your own entry (not verified)' : 'المصدر: إدخال منك (مش متحقق منه)');
    var html = '<div style="padding:12px;border-radius:14px;background:#0B0B0C;border:1px solid rgba(255,255,255,.12)">' +
      '<div style="font-weight:800;font-size:14.5px">' + esc(name) + '</div>' +
      (brand ? '<div style="font-size:12px;opacity:.65;margin-top:2px">' + esc(brand) + '</div>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;font-size:13px">' +
      rows.map(function (r) {
        return '<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:9px;background:rgba(255,255,255,.04)"><span style="opacity:.75">' + r[0] + '</span><b>' + fmtScan(r[1], r[2] === 'kcal' || r[2] === 'سعرة') + ' ' + r[2] + '</b></div>';
      }).join('') +
      '</div>' +
      '<div style="margin-top:10px;display:flex;gap:8px;align-items:center">' +
      '<input id="scanGrams" type="number" min="1" step="1" value="100" style="width:90px;background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:8px;text-align:center;font:inherit">' +
      '<span style="font-size:12.5px;opacity:.7">' + (en ? 'grams' : 'جرام') + '</span>' +
      '<b id="scanCalc" style="margin-inline-start:auto;font-size:13.5px"></b></div>' +
      '<div style="font-size:11.5px;opacity:.55;margin-top:8px">' + src + '</div>' +
      '<button id="scanAdd" type="button" style="width:100%;margin-top:10px;background:#DB2126;color:#fff;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:800;cursor:pointer">' + (en ? 'Add to today' : 'ضيف لليوم') + '</button>' +
      '</div>';
    scanMsg(html);
    var g = document.querySelector('#scanGrams');
    function paintCalc() {
      var grams = parseFloat((g && g.value) || '0') || 0;
      var k = grams / 100;
      var out = document.querySelector('#scanCalc');
      if (out) out.innerHTML = Math.round((v.kcal || 0) * k) + ' ' + (en ? 'kcal' : 'سعرة') +
        ' · ' + (en ? 'P ' : 'ب ') + ((v.p || 0) * k).toFixed(1) +
        ' · ' + (en ? 'C ' : 'ك ') + ((v.c || 0) * k).toFixed(1) +
        ' · ' + (en ? 'F ' : 'د ') + ((v.f || 0) * k).toFixed(1);
    }
    if (g) g.addEventListener('input', paintCalc);
    paintCalc();
    var addBtn = document.querySelector('#scanAdd');
    if (addBtn) addBtn.addEventListener('click', function () {
      var grams = parseFloat((document.querySelector('#scanGrams') || {}).value || '100') || 100;
      addToDay(name, v, grams);
    });
  }

  /* إضافة منتج بالباركود لسجل اليوم مباشرة */
  function addToDay(name, v, grams) {
    var r = grams / 100;
    var data = { fid: 'scan', ar: name, en: '', grams: Math.round(grams), kcal: v.kcal * r, p: v.p * r, c: v.c * r, f: v.f * r };
    data.id = uuid(); data.ts = Date.now(); data.m = curMeal || mealByHour();
    items().push(data);
    save(); refreshAll();
    toast(isEN() ? 'Added to today' : 'اتضاف لليوم');
  }

  function renderManual(code) {
    var en = isEN();
    scanMsg('<div style="padding:12px;border-radius:14px;background:#0B0B0C;border:1px solid rgba(219,33,38,.45)">' +
      '<div style="font-size:13px;margin-bottom:8px">' + (en ? 'No usable data for this barcode. Enter it once, per 100 g:' : 'مفيش قيم صالحة للباركود ده. دخّلها مرة واحدة لكل ١٠٠ جرام:') + '</div>' +
      '<input id="mnName" placeholder="' + (en ? 'Product name' : 'اسم المنتج') + '" style="width:100%;margin-bottom:6px;background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:9px;font:inherit">' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
      '<input id="mnK" type="number" placeholder="' + (en ? 'kcal' : 'سعرات') + '" style="background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:9px;font:inherit">' +
      '<input id="mnP" type="number" placeholder="' + (en ? 'protein g' : 'بروتين جم') + '" style="background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:9px;font:inherit">' +
      '<input id="mnC" type="number" placeholder="' + (en ? 'carbs g' : 'كارب جم') + '" style="background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:9px;font:inherit">' +
      '<input id="mnF" type="number" placeholder="' + (en ? 'fat g' : 'دهون جم') + '" style="background:#141416;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:9px;font:inherit">' +
      '</div>' +
      '<button id="mnSave" style="width:100%;margin-top:8px;background:#DB2126;color:#fff;border:0;border-radius:11px;padding:10px;font:inherit;font-weight:800;cursor:pointer">' + (en ? 'Save' : 'احفظ') + '</button>' +
      '<div id="mnNote" style="font-size:11.5px;margin-top:6px;opacity:.7"></div></div>');
    var b = document.querySelector('#mnSave');
    if (b) b.addEventListener('click', function () {
      var name = (document.querySelector('#mnName').value || '').trim();
      var v = {
        kcal: num(document.querySelector('#mnK').value),
        p: num(document.querySelector('#mnP').value),
        c: num(document.querySelector('#mnC').value),
        f: num(document.querySelector('#mnF').value)
      };
      if (!name || !complete(v)) { scanMsg('<div style="color:#ff8a8a;font-size:13px">' + (en ? 'Fill the name and the four values.' : 'اكتب الاسم والأربع قيم.') + '</div>'); return; }
      var calc = 4 * v.c + 4 * v.p + 9 * v.f;
      var diff = v.kcal > 0 ? Math.abs(calc - v.kcal) / v.kcal : 0;
      var m = readMap(MAN_KEY);
      m[code] = { name: name, v: v, review: diff > 0.25, at: Date.now() };
      writeMap(MAN_KEY, m);
      renderScanResult(code, name, '', v, 'user');
      if (diff > 0.25) {
        var o = document.querySelector('#scanOut');
        if (o) o.insertAdjacentHTML('beforeend', '<div style="font-size:12px;color:#ffb84d;margin-top:8px">' + (en ? 'Flagged for review: the calories do not match the macros.' : 'معلّمة للمراجعة: السعرات مش متسقة مع الماكروز.') + '</div>');
      }
    });
  }

  function scanLookup(raw) {
    var code = String(raw || '').replace(/[^0-9]/g, '');
    if (code.length < 8) { scanMsg('<div style="color:#ff8a8a;font-size:13px">' + (isEN() ? 'Enter a valid barcode.' : 'اكتب باركود صحيح.') + '</div>'); return; }
    var man = readMap(MAN_KEY)[code];
    if (man) { renderScanResult(code, man.name, '', man.v, 'user'); return; }
    var cache = readMap(OFF_KEY)[code];
    if (cache && cache.v) { renderScanResult(code, cache.name, cache.brand, cache.v, cache.source || 'off'); return; }
    scanMsg('<div style="font-size:13px;opacity:.75">' + (isEN() ? 'Looking it up…' : 'بيدوّر على المنتج…') + '</div>');
    var shared = window.FOODDB ? FOODDB.sharedGet(code) : Promise.resolve(null);
    shared.then(function (rec) {
      if (rec && complete(rec.v)) {
        var cm0 = readMap(OFF_KEY);
        cm0[code] = { name: rec.name, brand: rec.brand, v: rec.v, source: rec.source, at: Date.now() };
        writeMap(OFF_KEY, cm0);
        renderScanResult(code, rec.name, rec.brand, rec.v, rec.source || 'off');
        return;
      }
      /* الباركود بيروح لسيرفرنا: هو اللي بيجيب القيم من Open Food Facts، يتحقق منها، ويكتبها في الكاش.
         لو السيرفر وقع أو رجّع خطأ، بنكمل من Open Food Facts مباشرة زي الأول. */
      var srv = (window.FOODDB && FOODDB.serverLookup) ? FOODDB.serverLookup(code) : Promise.resolve({ ok: false });
      srv.then(function (res) {
        if (res && res.ok) {
          var pr = res.product;
          if (pr && complete(pr.v)) {
            var cm1 = readMap(OFF_KEY);
            cm1[code] = { name: pr.name, brand: pr.brand, v: pr.v, source: pr.source, at: Date.now() };
            writeMap(OFF_KEY, cm1);
            renderScanResult(code, pr.name, pr.brand, pr.v, pr.source || 'off');
          } else {
            renderManual(code);
          }
          return;
        }
        offFetch(code).then(function (d) {
          if (!d || d.status !== 1 || !d.product) { renderManual(code); return; }
          var p = d.product;
          var v = offNumbers(p);
          var nm = p.product_name_ar || p.product_name || '';
          if (!nm) { renderManual(code); return; }
          var cm = readMap(OFF_KEY);
          cm[code] = { name: nm, brand: p.brands || '', v: v, source: 'off', at: Date.now() };
          writeMap(OFF_KEY, cm);
          if (!complete(v)) { renderManual(code); return; }
          renderScanResult(code, nm, p.brands || '', v, 'off');
        });
      });
    });
  }

  function renderScan() {
    var host = document.querySelector('#view-add');
    if (!host || document.querySelector('#scanBox')) return;
    var en = isEN();
    var box = document.createElement('div');
    box.id = 'scanBox';
    box.style.cssText = 'margin:12px 0 6px;padding:14px;border-radius:18px;background:#141416;border:1px solid rgba(255,255,255,.1)';
    box.innerHTML =
      '<div style="font-weight:800;font-size:14px;margin-bottom:8px">' + (en ? 'Packaged product by barcode' : 'منتج معلّب بالباركود') + '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<input id="scanCode" dir="ltr" inputmode="numeric" placeholder="6223000350065" style="flex:1;min-width:0;background:#0B0B0C;color:inherit;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:10px;font:inherit">' +
      '<button id="scanGo" type="button" style="background:#DB2126;color:#fff;border:0;border-radius:12px;padding:10px 14px;font:inherit;font-weight:800;cursor:pointer">' + (en ? 'Look up' : 'هات البيانات') + '</button>' +
      '</div>' +
      '<button id="scanCam" type="button" style="width:100%;margin-top:8px;background:transparent;color:inherit;border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:10px;font:inherit;font-weight:700;cursor:pointer">' + (en ? 'Scan with camera' : 'امسح بالكاميرا') + '</button>' +
      '<div id="scanCamBox" style="display:none;margin-top:10px"></div>' +
      '<div id="scanOut" style="margin-top:10px;font-size:13px;line-height:1.9"></div>';
    var sb = host.querySelector('.searchbox');
    if (sb) host.insertBefore(box, sb); else host.appendChild(box);
    var go = box.querySelector('#scanGo'), inp = box.querySelector('#scanCode');
    if (go) go.addEventListener('click', function () { scanLookup(inp.value); });
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') scanLookup(inp.value); });
    var camBtn = box.querySelector('#scanCam');
    if (camBtn) camBtn.addEventListener('click', function () { startCam(); });
  }

  /* ---------- ماسح الباركود بالكاميرا (html5-qrcode من CDN) ---------- */
  var camScanner = null;
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function startCam() {
    var en = isEN();
    var box = document.querySelector('#scanCamBox');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = '<div style="font-size:12.5px;opacity:.75">' + (en ? 'Opening the camera…' : 'بيفتح الكاميرا…') + '</div>';
    var ready = window.Html5Qrcode ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js');
    ready.then(function () {
      if (!window.Html5Qrcode) throw new Error('lib');
      box.innerHTML = '<div id="scanReader" style="width:100%;border-radius:14px;overflow:hidden"></div>';
      camScanner = new window.Html5Qrcode('scanReader');
      return camScanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 260, height: 160 } }, function (text) {
        var code = String(text || '').replace(/[^0-9]/g, '');
        if (code.length < 8) return;
        stopCam();
        var inp = document.querySelector('#scanCode');
        if (inp) inp.value = code;
        scanLookup(code);
      }, function () { });
    }).then(null, function () {
      box.innerHTML = '<div style="font-size:12.5px;color:#ff8a8a">' + (en ? 'Camera is not available here. Type the barcode instead.' : 'الكاميرا مش متاحة هنا. اكتب الباركود بدل ما تمسح.') + '</div>';
    });
  }
  function stopCam() {
    if (camScanner) { try { camScanner.stop().then(function () { camScanner.clear(); }); } catch (e) { } camScanner = null; }
  }

  function init() {
    if (window.I18N) window.I18N.init();
    var d = new Date();
    paintDate();

    fillProfile();
    renderCats(); renderRecents(); renderResults(); renderHome(); refreshAll();
    renderScan();

    /* قاعدة الأكل من السيرفر: بندمج اللي جاي من السيرفر مع اللي في الملفات الثابتة.
       نفس الـid → نسخة السيرفر تحل مكانها وبنفس ترتيبها (المجاني والترتيب ميتغيروش)،
       والصنف الجديد اللي مش موجود بالاسم بيتضاف في الآخر. لو الجدول لسه مش موجود، مفيش أي تغيير. */
    if (window.FOODDB && FOODDB.loadFoods) {
      FOODDB.loadFoods().then(function (list) {
        if (!list || !list.length) return;
        var idx = {}, seen = {}, added = 0;
        for (var i = 0; i < FOODS.length; i++) {
          if (idx[FOODS[i].id] === undefined) idx[FOODS[i].id] = i;
          if (FOODS[i].ar) seen['a:' + norm(FOODS[i].ar)] = 1;
          if (FOODS[i].en) seen['e:' + norm(FOODS[i].en)] = 1;
        }
        list.forEach(function (sf) {
          var j = idx[sf.id];
          if (j !== undefined) { FOODS[j] = sf; return; }
          if ((sf.ar && seen['a:' + norm(sf.ar)]) || (sf.en && seen['e:' + norm(sf.en)])) return;
          if (sf.ar) seen['a:' + norm(sf.ar)] = 1;
          if (sf.en) seen['e:' + norm(sf.en)] = 1;
          idx[sf.id] = FOODS.length;
          FOODS.push(sf);
          added++;
        });
        if (added) renderResults();
        renderRecents();
      });
    }

    renderHome();
    var hfa = $('#hFoodsAll'); if (hfa) hfa.addEventListener('click', function () { setTab('add'); setTimeout(function () { $('#q').focus(); }, 60); });
    var fa = $('#footAbout'); if (fa) fa.addEventListener('click', function () { if (window.__se3ratiIntro) window.__se3ratiIntro(); });
    var fp = $('#footPdf'); if (fp) fp.addEventListener('click', function () { window.location.href = 'guide.pdf'; });
    var ag = $('#acadGrid');
    if (ag) ag.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-acad]');
      if (a) { openAcad(parseInt(a.dataset.acad, 10)); return; }
      var b = ev.target.closest('[data-ch]');
      if (!b) return;
      setTab('guide');
      if (window.GUIDE && window.GUIDE.open) window.GUIDE.open(parseInt(b.dataset.ch, 10));
    });
    var av = $('#acadView');
    if (av) {
      av.addEventListener('click', function (ev) {
        var opt = ev.target.closest('.opt');
        if (opt) {
          var qz = opt.closest('.qz');
          if (qz.getAttribute('data-done')) return;
          qz.setAttribute('data-done', '1');
          var right = parseInt(opt.dataset.c, 10);
          var opts = qz.querySelectorAll('.opt');
          for (var i = 0; i < opts.length; i++) {
            var oi = parseInt(opts[i].dataset.o, 10);
            if (oi === right) opts[i].classList.add('right');
            else if (opts[i] === opt) opts[i].classList.add('wrong');
          }
          var ex = qz.querySelector('.ex');
          if (ex) ex.classList.add('on');
          return;
        }
        var ch = ev.target.closest('[data-ch]');
        if (ch) {
          closeAcad(); setTab('guide');
          if (window.GUIDE && window.GUIDE.open) window.GUIDE.open(parseInt(ch.dataset.ch, 10));
        }
      });
    }
    var avb = $('#avBack');
    if (avb) avb.addEventListener('click', closeAcad);
    var tg2 = $('#toolsGrid');
    if (tg2) tg2.addEventListener('click', function (ev) {
      var b = ev.target.closest('.tcard');
      if (!b) return;
      setTab(b.dataset.go);
      if (b.dataset.go === 'add') setTimeout(function () { $('#q').focus(); }, 60);
    });
    window.addEventListener('langchange', function () {
      paintDate(); renderAcad(); renderCats(); renderRecents(); renderResults(); renderCalc(); renderHome(); refreshAll();
      if (window.GUIDE) { if (window.GUIDE.rerender) window.GUIDE.rerender(); else if (window.GUIDE.show) window.GUIDE.show(); }
    });

    $$('nav.tabs button').forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.dataset.tab); });
    });
    $('#goAdd').addEventListener('click', function () {
      openAddFor(mealByHour());
      setTimeout(function () { $('#q').focus(); }, 60);
    });
    var sseg = $('#sheetSeg');
    if (sseg) sseg.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-sm]');
      if (!b || !sheetState) return;
      sheetState.slot = b.dataset.sm;
      paintSheetSeg();
    });
    var seg = $('#mealSeg');
    if (seg) seg.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-m]');
      if (!b) return;
      curMeal = b.dataset.m;
      paintMealSeg();
    });
    var cb2 = $('#v2CalcBack');
    if (cb2) cb2.addEventListener('click', closeCalc);
    $('#q').addEventListener('input', renderResults);
    $('#cats').addEventListener('click', function (ev) {
      var c = ev.target.closest('.chip');
      if (!c) return;
      curCat = c.dataset.c;
      renderCats(); renderResults();
    });
    function onFoodClick(ev) {
      var plus = ev.target.closest('[data-plate]');
      if (plus) { addToPlate(plus.dataset.plate); return; }
      var li = ev.target.closest('li[data-fid]');
      if (!li) return;
      if (li.dataset.locked) { setTab('pricing'); return; }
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
        if (confirm(T('confirm.del') + entry.ar + T('confirm.del2'))) { deleteEntry(todayKey(), id); toast(T('toast.deleted')); }
      } else {
        openSheet(foodFromEntry(entry), entry, todayKey());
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
      if (confirm(T('confirm.del') + entry.ar + T('confirm.del2'))) {
        deleteEntry((sheetState && sheetState.day) || todayKey(), entry.id); closeSheet(); toast(T('toast.deleted'));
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
      if (!r) { toast(T('toast.needAll')); return; }
      S.target = { kcal: Math.round(r.kcal), p: Math.round(r.p), c: Math.round(r.c), f: Math.round(r.f) };
      S.profile = r.profile;
      save();
      refreshAll();
      setTab('today'); toast(T('toast.goal'));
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
      $('#introGo').addEventListener('click', function () { closeIntro(); maybeAuth(); setTab('today'); });
      $('#introGuide').addEventListener('click', function () { closeIntro(); setTab('guide'); });
    }

    wireAuth();
    wireReset();
    wirePWA();
    wireOrder();
    wireLock();

    /* استرجاع الجلسة من Supabase */
    if (window.STORE && window.STORE.ready) {
      Promise.resolve(window.STORE.ready()).then(function (u) {
        if (u) { afterAuth(); closeAuth(); }
      });
    }

    /* كود الدخول والترخيص */
    if (window.LICENSE) window.LICENSE.init();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { });
      });
    }
  }
  init();
})();










