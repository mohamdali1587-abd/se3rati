/* اعرف جسمك — تذكير الوجبات.
   إشعار ويب (Web Push) بيتبعت من السيرفر في وقت كل وجبة، فبيوصل حتى لو التطبيق مقفول.
   الإعدادات بتتحفظ على الجهاز وفي جدول se3rati_reminders، والاشتراك في جدول se3rati_push_subs. */
window.REMINDERS = (function () {
  'use strict';

  /* المفتاح العام لـ VAPID — عام ومش سر، السر (المفتاح الخاص) على السيرفر بس. */
  var VAPID = 'BHwStIo29H3rm2d5H8FmBNBeUrtKm5h4NbiD3Kf5hl2Rsf7H6MY7z8YC--lilb8qVHPqAywU_T39HN8kdx2Ln9c';
  var LKEY = 'se3rati.reminders.v1';
  var SLOTS = ['b', 'l', 'd', 's'];
  var DEF_T = { b: '08:00', l: '14:00', d: '20:00', s: '17:00' };
  var ICON = {
    b: '<path d="M12 4v3"/><path d="M4.9 8.9 6 10"/><path d="M19.1 8.9 18 10"/><path d="M3 17h18"/><path d="M7 17a5 5 0 0 1 10 0"/>',
    l: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    d: '<path d="M12 4v3"/><path d="M3 17h18"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M9 9l3 3 3-3"/>',
    s: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'
  };
  var pendingPerm = false;   /* مستنيين إذن الإشعارات */
  var lastErr = '';
  var beat;                  /* نبضة السيرفر: undefined لسه، null مش معروف، '' مفيش، أو تاريخ */

  function T(k) { return window.I18N ? window.I18N.T(k) : k; }
  function isEN() { return !!(window.I18N && window.I18N.isEN && window.I18N.isEN()); }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function user() { return (window.STORE && window.STORE.current) ? window.STORE.current() : null; }
  function guessTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo'; } catch (e) { return 'Africa/Cairo'; }
  }
  function supported() { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }
  function perm() { return ('Notification' in window) ? Notification.permission : 'unsupported'; }
  function validTime(t) { return /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(String(t || '')); }

  /* ---------- الإعدادات على الجهاز ---------- */
  function readCfg() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(LKEY)); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    var slots = {};
    SLOTS.forEach(function (k) {
      var v = raw.slots && raw.slots[k];
      slots[k] = {
        on: v && typeof v.on === 'boolean' ? v.on : true,
        t: (v && validTime(v.t)) ? v.t : DEF_T[k]
      };
    });
    return {
      on: raw.on === true,
      tz: (typeof raw.tz === 'string' && raw.tz) ? raw.tz : guessTz(),
      slots: slots,
      synced: raw.synced === true
    };
  }
  function writeCfg(c) {
    try { localStorage.setItem(LKEY, JSON.stringify(c)); } catch (e) { }
  }
  function activeCount(c) { return SLOTS.filter(function (k) { return c.slots[k].on; }).length; }

  /* ---------- السيرفر ---------- */
  function syncServer() {
    var c = readCfg();
    if (!user()) return Promise.resolve({ ok: false, error: 'noauth' });
    return Promise.resolve(window.STORE.remSave({
      enabled: c.on, tz: c.tz, times: c.slots, lang: isEN() ? 'en' : 'ar'
    })).then(function (r) {
      c = readCfg();
      c.synced = !!(r && r.ok);
      writeCfg(c);
      return r || { ok: false };
    }, function () { return { ok: false }; });
  }
  function saveSub(sub) {
    var j = sub && sub.toJSON ? sub.toJSON() : { endpoint: sub && sub.endpoint, keys: {} };
    var keys = (j && j.keys) || {};
    return Promise.resolve(window.STORE.pushSubSave({
      endpoint: j.endpoint, p256dh: keys.p256dh, auth: keys.auth, ua: navigator.userAgent
    })).then(function (r) { return !!(r && r.ok); }, function () { return false; });
  }
  function ensureSub() {
    if (!supported()) return Promise.reject({ code: 'unsupported' });
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        if (sub) return sub;
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64(VAPID)
        });
      });
    });
  }
  function b64(s) {
    var pad = '='.repeat((4 - s.length % 4) % 4);
    var raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  /* ---------- التشغيل والإيقاف ---------- */
  function enable() {
    if (!supported()) { lastErr = 'rem.unsupported'; render(); return Promise.resolve(); }
    if (!user()) { lastErr = 'rem.noauth'; render(); return Promise.resolve(); }
    if (perm() === 'denied') { lastErr = 'rem.denied'; render(); return Promise.resolve(); }
    if (perm() === 'default') { pendingPerm = true; lastErr = ''; render(); return Promise.resolve(); }
    var c = readCfg();
    c.on = true;
    writeCfg(c);
    lastErr = '';
    render();
    return activate();
  }
  function activate() {
    return ensureSub().then(function (sub) {
      return saveSub(sub).then(function (subOk) {
        return syncServer().then(function (r) {
          if (!r || !r.ok) { lastErr = r && r.error === 'nodb' ? 'rem.nodb' : 'rem.err'; }
          else if (!subOk) { lastErr = 'rem.err'; }
          else { lastErr = ''; }
          return r && r.ok;
        });
      });
    }).then(function (ok) {
      if (!ok) {
        var c = readCfg();
        c.on = false;
        writeCfg(c);
      }
      render();
      refreshSettings();
      checkBeat();
      return ok;
    }, function (err) {
      var c = readCfg();
      c.on = false;
      writeCfg(c);
      lastErr = (err && err.code === 'unsupported') ? 'rem.unsupported' : 'rem.err';
      render();
      refreshSettings();
      return false;
    });
  }
  function disable() {
    var c = readCfg();
    c.on = false;
    writeCfg(c);
    lastErr = '';
    pendingPerm = false;
    render();
    refreshSettings();
    return syncServer().then(function () { render(); });
  }
  function askPermission() {
    if (!('Notification' in window) || !Notification.requestPermission) { lastErr = 'rem.unsupported'; render(); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      pendingPerm = false;
      if (p === 'granted') {
        var c = readCfg();
        c.on = true;
        writeCfg(c);
        render();
        return activate();
      }
      lastErr = 'rem.denied';
      render();
    }, function () { lastErr = 'rem.err'; render(); });
  }

  /* ---------- الشكل ---------- */
  function injectCss() {
    if ($('#rmCss')) return;
    var st = document.createElement('style');
    st.id = 'rmCss';
    st.textContent = [
      '.rmv{position:fixed;inset:0;z-index:75;background:var(--bg,#0B0B0C);overflow-y:auto;display:none}',
      '.rmv.on{display:block}',
      '.rmv *{box-sizing:border-box}',
      '.rmbar{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 18px 12px;position:sticky;top:0;background:rgba(11,11,12,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);z-index:2;border-bottom:1px solid rgba(255,255,255,.05)}',
      '.rmbar button{background:none;border:0;color:#9CA3AF;font-family:inherit;font-size:13.5px;display:inline-flex;align-items:center;gap:6px;cursor:pointer;padding:4px 0}',
      '.rmbar button svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
      '.rmbar b{font-size:15px;font-weight:700;flex:1;text-align:center;padding-inline-end:46px}',
      '.rmbody{max-width:640px;margin:0 auto;padding:16px 18px calc(40px + env(safe-area-inset-bottom))}',
      '.rmlead{font-size:12.5px;line-height:1.85;color:#9CA3AF;margin:0 0 14px}',
      '.rmcard{background:#171719;border:1px solid rgba(255,255,255,.075);border-radius:20px;padding:15px 15px;display:flex;align-items:center;gap:12px}',
      '.rmcard .rmtxt{flex:1;min-width:0}',
      '.rmcard .rmtxt b{display:flex;align-items:center;gap:7px;font-size:15px;font-weight:700}',
      '.rmcard .rmtxt span{display:block;font-size:11.5px;color:#9CA3AF;margin-top:3px}',
      '.rmsw{width:52px;height:31px;flex:none;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:#26262B;position:relative;cursor:pointer;padding:0;transition:background .16s ease,border-color .16s ease}',
      '.rmsw i{position:absolute;top:3px;left:3px;width:23px;height:23px;border-radius:50%;background:#8A8A93;transition:transform .16s ease,background .16s ease;display:block}',
      '.rmsw[aria-pressed="true"]{background:#DB2126;border-color:#DB2126}',
      '.rmsw[aria-pressed="true"] i{background:#fff;transform:translateX(21px)}',
      'html[dir="rtl"] .rmsw i{left:auto;right:3px}',
      'html[dir="rtl"] .rmsw[aria-pressed="true"] i{transform:translateX(-21px)}',
      '.rmsw.sm{width:44px;height:27px}',
      '.rmsw.sm i{width:19px;height:19px}',
      '.rmsw.sm[aria-pressed="true"] i{transform:translateX(17px)}',
      'html[dir="rtl"] .rmsw.sm[aria-pressed="true"] i{transform:translateX(-17px)}',
      '.rmsw[disabled]{opacity:.45;cursor:not-allowed}',
      '.rmgrp{margin-top:14px;background:#171719;border:1px solid rgba(255,255,255,.075);border-radius:20px;overflow:hidden}',
      '.rmrow{display:flex;align-items:center;gap:11px;padding:12px 14px}',
      '.rmrow+.rmrow{border-top:1px solid rgba(255,255,255,.06)}',
      '.rmic{width:34px;height:34px;flex:none;border-radius:11px;background:#111827;border:1px solid rgba(255,255,255,.06);display:grid;place-items:center}',
      '.rmic svg{width:17px;height:17px;fill:none;stroke:#C9CDD4;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
      '.rmrow .rmnm{flex:1;font-size:14.5px;font-weight:600;min-width:0}',
      '.rmtime{width:132px;flex:none;background:#101012;border:1px solid rgba(255,255,255,.1);border-radius:11px;color:#F4F4F5;font-family:inherit;font-size:14px;padding:8px 6px;text-align:center;direction:ltr;font-variant-numeric:tabular-nums}',
      '.rmtime:focus{outline:none;border-color:#DB2126}',
      '.rmtime[disabled]{opacity:.4}',
      '.rmrow.off .rmnm,.rmrow.off .rmic{opacity:.5}',
      '.rmnote{margin-top:14px;border-radius:16px;padding:13px 14px;font-size:12.5px;line-height:1.8;display:none}',
      '.rmnote.on{display:block}',
      '.rmnote.warn{background:rgba(219,33,38,.1);border:1px solid rgba(219,33,38,.32);color:#FFB4B6}',
      '.rmnote.info{background:rgba(90,169,255,.09);border:1px solid rgba(90,169,255,.28);color:#BBD8FF}',
      '.rmnote.ok{background:rgba(63,191,127,.1);border:1px solid rgba(63,191,127,.3);color:#9BE3BE}',
      '.rmperm{margin-top:14px;background:#171719;border:1px solid rgba(219,33,38,.35);border-radius:20px;padding:16px 15px;display:none}',
      '.rmperm.on{display:block}',
      '.rmperm p{margin:0 0 13px;font-size:13px;line-height:1.9;color:#D9D9DE}',
      '.rmbtn{width:100%;border:0;border-radius:15px;padding:14px;font-family:inherit;font-size:14.5px;font-weight:800;background:#DB2126;color:#fff;cursor:pointer}',
      '.rmbtn.ghost{background:transparent;color:#F4F4F5;border:1px solid rgba(255,255,255,.16);font-weight:700;margin-top:14px}',
      '.rmbtn:active{transform:scale(.995)}',
      '.rmlink{width:100%;background:none;border:0;color:#9CA3AF;font-family:inherit;font-size:13px;padding:11px;cursor:pointer;margin-top:2px}',
      '.rmfoot{margin:16px 0 0;font-size:11.5px;line-height:1.85;color:#6B7280}',
      '.rmpill{display:inline-block;flex:none;font-size:10.5px;font-weight:700;border-radius:999px;padding:3px 9px;background:rgba(63,191,127,.14);color:#7FE0AE;white-space:nowrap}',
      '.rmpill.off{background:rgba(255,255,255,.07);color:#9CA3AF}'
    ].join('');
    document.head.appendChild(st);
  }

  function noteHtml() {
    if (pendingPerm) return '';
    if (lastErr) {
      var cls = (lastErr === 'rem.nodb' || lastErr === 'rem.noauth') ? 'info' : 'warn';
      return '<div class="rmnote on ' + cls + '">' + esc(T(lastErr)) + '</div>';
    }
    var c = readCfg();
    if (c.on && !c.synced) return '<div class="rmnote on info">' + esc(T('rem.nodb')) + '</div>';
    if (c.on) {
      if (beat === '') return '<div class="rmnote on info">' + esc(T('rem.nodb')) + '</div>';
      if (beat && !freshBeat()) return '<div class="rmnote on info">' + esc(T('rem.nodb')) + '</div>';
      return '<div class="rmnote on ok">' + esc(T('rem.okLine')) + '</div>';
    }
    return '';
  }
  function freshBeat() {
    if (!beat) return false;
    var t = Date.parse(beat);
    return !!t && (Date.now() - t) < 15 * 60 * 1000;
  }
  function checkBeat() {
    if (!user() || !window.STORE || !window.STORE.remState) { beat = null; return Promise.resolve(); }
    return Promise.resolve(window.STORE.remState()).then(function (v) {
      beat = (v === null || v === undefined) ? null : v;
      if ($('#rmView.on')) render();
    }, function () { beat = null; });
  }

  function render() {
    injectCss();
    var host = $('#rmView');
    if (!host) return;
    var c = readCfg();
    var canPush = supported();
    var rows = SLOTS.map(function (k) {
      var s = c.slots[k];
      var dis = (!c.on || !canPush) ? ' disabled' : '';
      return '<div class="rmrow' + (s.on ? '' : ' off') + '">' +
        '<span class="rmic"><svg viewBox="0 0 24 24">' + ICON[k] + '</svg></span>' +
        '<span class="rmnm">' + esc(T('meal.' + k)) + '</span>' +
        '<input class="rmtime" type="time" value="' + esc(s.t) + '" data-time="' + k + '"' + dis + '>' +
        '<button class="rmsw sm" data-slot="' + k + '" aria-pressed="' + (s.on ? 'true' : 'false') + '"' + (c.on ? '' : ' disabled') + '><i></i></button>' +
        '</div>';
    }).join('');
    host.innerHTML =
      '<div class="rmbar"><button id="rmBack"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg><span>' + esc(T('rem.back')) + '</span></button>' +
      '<b>' + esc(T('rem.title')) + '</b></div>' +
      '<div class="rmbody">' +
      '<p class="rmlead">' + esc(T('rem.sub')) + '</p>' +
      '<div class="rmcard"><div class="rmtxt"><b>' + esc(T('rem.master')) +
      '<span class="rmpill' + (c.on ? '' : ' off') + '">' + esc(c.on ? T('rem.onShort') : T('rem.offShort')) + '</span></b>' +
      '<span>' + esc(c.on ? (activeCount(c) + ' ' + T('rem.mealsOn')) : T('rem.masterSub')) + '</span></div>' +
      '<button class="rmsw" id="rmMaster" aria-pressed="' + (c.on ? 'true' : 'false') + '"><i></i></button></div>' +
      (pendingPerm ? '<div class="rmperm on"><p>' + esc(T('rem.why')) + '</p>' +
        '<button class="rmbtn" id="rmAllow">' + esc(T('rem.allow')) + '</button>' +
        '<button class="rmlink" id="rmLater">' + esc(T('rem.later')) + '</button></div>' : '') +
      noteHtml() +
      '<div class="rmgrp">' + rows + '</div>' +
      '<button class="rmbtn ghost" id="rmTest">' + esc(T('rem.test')) + '</button>' +
      '<p class="rmfoot">' + esc(T('rem.foot')) + '</p>' +
      '</div>';

    $('#rmBack').addEventListener('click', close);
    $('#rmMaster').addEventListener('click', function () {
      if (readCfg().on) disable(); else enable();
    });
    if ($('#rmAllow')) $('#rmAllow').addEventListener('click', askPermission);
    if ($('#rmLater')) $('#rmLater').addEventListener('click', function () { pendingPerm = false; render(); });
    $$('.rmsw[data-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c2 = readCfg(), k = b.dataset.slot;
        c2.slots[k].on = !c2.slots[k].on;
        writeCfg(c2);
        render();
        syncServer();
      });
    });
    $$('.rmtime[data-time]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var c2 = readCfg(), k = inp.dataset.time;
        if (!validTime(inp.value)) { inp.value = c2.slots[k].t; return; }
        c2.slots[k].t = inp.value;
        writeCfg(c2);
        syncServer().then(function (r) {
          if (r && r.ok) toast(T('rem.saved')); else if (r && r.error === 'nodb') { lastErr = 'rem.nodb'; render(); }
        });
      });
    });
    $('#rmTest').addEventListener('click', testNotify);
  }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function testNotify() {
    if (!supported()) { lastErr = 'rem.unsupported'; render(); return; }
    if (perm() !== 'granted') { lastErr = 'rem.denied'; render(); return; }
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.showNotification(T('rem.testTitle'), {
        body: T('rem.testBody'),
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        tag: 'se3rati-test',
        dir: isEN() ? 'ltr' : 'rtl',
        lang: isEN() ? 'en' : 'ar',
        vibrate: [90, 60, 90],
        data: { url: './?view=add&slot=' + (SLOTS[0]), slot: '' }
      });
    }).then(function () { toast(T('rem.testSent')); }, function () { lastErr = 'rem.err'; render(); });
  }

  function refreshSettings() {
    if (window.__se3ratiRefreshSettings) { try { window.__se3ratiRefreshSettings(); } catch (e) { } }
  }

  function open() {
    injectCss();
    var host = $('#rmView');
    if (!host) {
      host = document.createElement('div');
      host.className = 'rmv';
      host.id = 'rmView';
      document.body.appendChild(host);
    }
    render();
    host.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    if (!user()) { lastErr = 'rem.noauth'; render(); }
    else if (perm() === 'denied' && readCfg().on) { lastErr = 'rem.denied'; render(); }
    checkBeat();
  }
  function close() {
    var host = $('#rmView');
    if (host) host.classList.remove('on');
    document.documentElement.style.overflow = '';
    refreshSettings();
  }

  /* ملخص قصير لصف الإعدادات */
  function shortLabel() {
    var c = readCfg();
    if (!c.on) return T('rem.offShort');
    return T('rem.onShort') + ' · ' + activeCount(c);
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    injectCss();
    var host = document.createElement('div');
    host.className = 'rmv';
    host.id = 'rmView';
    document.body.appendChild(host);

    /* تغيير اللغة وهو فاتح الشاشة */
    window.addEventListener('langchange', function () { if ($('#rmView.on')) render(); });

    /* ضغط الإشعار والتطبيق مفتوح: افتح تسجيل الوجبة */
    if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        var d = ev.data || {};
        if (d.type !== 'se3rati-reminder' || !d.slot) return;
        close();
        if (window.__se3ratiOpenAdd) window.__se3ratiOpenAdd(d.slot);
      });
    }

    /* رابط من الإشعار والتطبيق مقفول: ?view=add&slot=b */
    function slotFromUrl() {
      var q = (location.search || '').replace(/^\?/, '').split('&'), out = '';
      for (var i = 0; i < q.length; i++) {
        var p = q[i].split('=');
        if (p[0] === 'slot') out = decodeURIComponent(p[1] || '');
      }
      return out;
    }
    var wantSlot = slotFromUrl();
    if (wantSlot && SLOTS.indexOf(wantSlot) > -1) {
      setTimeout(function () {
        if (window.__se3ratiOpenAdd) { try { window.__se3ratiOpenAdd(wantSlot); } catch (e) { } }
      }, 800);
    }

    /* لو التذكير شغال: جدّد الاشتراك على السيرفر بهدوء (المفتاح ممكن يتغير) */
    setTimeout(function () {
      var c = readCfg();
      if (!c.on || !user() || !supported() || perm() !== 'granted') return;
      ensureSub().then(function (sub) { return saveSub(sub).then(function () { return syncServer(); }); })
        .then(function (r) {
          if (r && !r.ok) { lastErr = r.error === 'nodb' ? 'rem.nodb' : ''; }
          else { lastErr = ''; }
        }, function () { });
    }, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { open: open, close: close, shortLabel: shortLabel, render: render };
})();
