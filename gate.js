/* سعراتي — كود الدخول والترخيص */
window.LICENSE = (function () {
  'use strict';

  /* ===== الإعدادات =====
     on: false  => التطبيق بيفتح عادي من غير كود (الوضع الحالي)
     لما الجدول يتعمل على Supabase ويوافق Mohamed:
       on: true, mode: 'supabase', supabaseUrl: '...', anonKey: '...'
     mode: 'local' للتجربة بس (أكواد تحت) */
  var CFG = {
    on: true,
    mode: 'supabase',
    supabaseUrl: 'https://glvkkbqtgwfezurkbmek.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdmtrYnF0Z3dmZXp1cmtibWVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxNjM4OTAsImV4cCI6MjEwOTczOTg5MH0.5yu6-kfwmbTnQ57w4LbutNzVEBZSRSly86v68YJAW88',
    rpc: 'se3rati_activate',
    whatsapp: '201026666802',
    demo: {
      'SE3RATI-DEMO-01': 'محمد تجريبي',
      'SE3RATI-DEMO-02': 'أحمد تجريبي'
    }
  };

  var LKEY = 'se3rati.lic.v1';
  var DKEY = 'se3rati.dev.v1';

  function $(s) { return document.querySelector(s); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  function deviceId() {
    var d = read(DKEY);
    if (d && d.id) return d.id;
    var id = 'd_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
    write(DKEY, { id: id, at: Date.now() });
    return id;
  }

  function lic() { return read(LKEY); }
  function isOn() { return !CFG.on || !!(lic() && lic().code); }

  function paintBadge() {
    var l = lic();
    var b = $('#licBadge');
    if (b) {
      if (l && l.name) {
        b.setAttribute('data-name', l.name);
        b.textContent = (window.I18N && window.I18N.isEN ? window.I18N.isEN() : false) ? 'Licensed to ' + l.name : 'نسخة لـ ' + l.name;
        b.classList.remove('hidden');
      }
      else { b.textContent = ''; b.removeAttribute('data-name'); b.classList.add('hidden'); }
    }
    var t = $('#introLic');
    if (t) {
      t.textContent = l && l.name ? 'النسخة دي مسجلة باسم ' + l.name + '.' : '';
      t.style.display = l && l.name ? 'block' : 'none';
    }
  }

  function show(msg) {
    var g = $('#gate');
    if (!g) return;
    g.classList.add('on');
    setErr(msg || '');
    var i = $('#gateInput');
    if (i) { i.value = ''; setTimeout(function () { i.focus(); }, 120); }
    window.scrollTo(0, 0);
  }
  function hide() { var g = $('#gate'); if (g) g.classList.remove('on'); }

  function setErr(msg, ok) {
    var e = $('#gateErr');
    if (!e) return;
    e.textContent = msg || '';
    e.className = 'gateerr' + (msg ? ' on' : '') + (ok ? ' ok' : '');
  }
  function busy(on) {
    var b = $('#gateBtn'), i = $('#gateInput');
    if (b) { b.disabled = !!on; b.textContent = on ? 'بنتأكد…' : 'دخول'; }
    if (i) i.disabled = !!on;
  }

  var MSG = {
    invalid: 'الكود مش مظبوط. راجع الكود اللي وصلك، أو كلّمنا على الواتساب.',
    disabled: 'الكود ده متوقف. كلّمنا على الواتساب عشان نفعّله تاني.',
    used: 'الكود ده مستخدم على جهاز تاني، كلّمنا على الواتساب.',
    offline: 'مفيش نت دلوقتي. وصّل النت وجرب تاني.',
    server: 'حصلت مشكلة في التحقق. جرب تاني بعد شوية.'
  };

  function done(name, code) {
    write(LKEY, { code: code, name: name, at: Date.now(), device: deviceId() });
    paintBadge();
    setErr('تمام، اتفعل', true);
    setTimeout(hide, 700);
  }

  function activateLocal(code) {
    var k = Object.keys(CFG.demo);
    for (var i = 0; i < k.length; i++) {
      if (k[i].toUpperCase() === code) return { ok: true, name: CFG.demo[k[i]] };
    }
    return { ok: false, error: 'invalid' };
  }

  function activate(code, cb) {
    if (CFG.mode === 'local') { cb(activateLocal(code)); return; }
    fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + CFG.rpc, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': CFG.anonKey,
        'Authorization': 'Bearer ' + CFG.anonKey
      },
      body: JSON.stringify({ p_code: code, p_device: deviceId() })
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j && j.ok) cb({ ok: true, name: j.name });
      else cb({ ok: false, error: (j && j.error) || 'invalid' });
    }).catch(function (e) {
      cb({ ok: false, error: (navigator.onLine === false) ? 'offline' : 'server' });
    });
  }

  function submit() {
    var el = $('#gateInput');
    var v = ((el && el.value) || '').trim().toUpperCase().replace(/\s+/g, '');
    if (v.length < 6) { setErr('اكتب الكود كامل.'); return; }
    busy(true); setErr('');
    activate(v, function (res) {
      busy(false);
      if (res.ok) { done(res.name, v); }
      else { setErr(MSG[res.error] || MSG.invalid); }
    });
  }

  function init() {
    paintBadge();
    var g = $('#gate');
    if (!g) return;
    var btn = $('#gateBtn');
    if (btn) btn.addEventListener('click', submit);
    var inp = $('#gateInput');
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    if (CFG.on && !lic()) show();
  }

  return {
    init: init, show: show, hide: hide, submit: submit,
    config: CFG, lic: lic, device: deviceId, isOn: isOn, paintBadge: paintBadge
  };
})();
