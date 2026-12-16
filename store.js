/* سعراتي — طبقة البيانات والحساب.
   الوضع الحالي: حسابات حقيقية على Supabase (مشروع Coach Gado) + نسخة محلية للعمل أوفلاين.
   الجداول: se3rati_profiles / se3rati_meals / se3rati_progress / se3rati_academy — كلها RLS على صف المستخدم نفسه. */
window.STORE = (function () {
  'use strict';
  var URL = 'https://glvkkbqtgwfezurkbmek.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdmtrYnF0Z3dmZXp1cmtibWVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQxNjM4OTAsImV4cCI6MjEwOTczOTg5MH0.5yu6-kfwmbTnQ57w4LbutNzVEBZSRSly86v68YJAW88';
  var SKEY = 'se3rati.session.v2';
  var sb = null, user = null, readyResolve;
  var readyP = new Promise(function (r) { readyResolve = r; });

  function client() {
    if (!sb && window.supabase && window.supabase.createClient) {
      try { sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) { sb = null; }
    }
    return sb;
  }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function scope() { return user ? 'se3rati.u.' + user.id + '.' : 'se3rati.'; }
  function k(name) { return scope() + name; }

  function setUser(u) {
    user = u ? { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || '' } : null;
    if (user) write(SKEY, { id: user.id, email: user.email });
    else { try { localStorage.removeItem(SKEY); } catch (e) { } }
  }

  /* ---------- تنزيل البيانات من السيرفر إلى النسخة المحلية ---------- */
  function dayStr(d) { return d; }
  function pull() {
    var c = client();
    if (!c || !user) return Promise.resolve(null);
    var uid = user.id;
    return Promise.all([
      c.from('se3rati_profiles').select('*').eq('user_id', uid).maybeSingle(),
      c.from('se3rati_meals').select('day,food_id,name_ar,name_en,grams,kcal,p,c,f,created_at').eq('user_id', uid).order('created_at', { ascending: true }).limit(2000),
      c.from('se3rati_progress').select('day,weight,waist,notes').eq('user_id', uid).order('day', { ascending: true }),
      c.from('se3rati_academy').select('chapter_id,answers,score,total,completed_at').eq('user_id', uid)
    ]).then(function (res) {
      var prof = res[0].data || null;
      var meals = res[1].data || [];
      var prog = res[2].data || [];
      var acad = res[3].data || [];

      var app = read(k('app.v1'), { profile: null, target: null, log: {}, recents: [] });
      app.profile = app.profile || {};
      if (prof) {
        ['sex', 'age', 'weight', 'height', 'activity', 'goal', 'protein_gkg', 'fat_gkg', 'lang'].forEach(function (f) {
          if (prof[f] !== null && prof[f] !== undefined) app.profile[f] = prof[f];
        });
        if (prof.target_kcal) app.target = { kcal: prof.target_kcal, p: prof.target_p, c: prof.target_c, f: prof.target_f };
      }
      var log = {};
      meals.forEach(function (m) {
        var d = (m.day || '').slice(0, 10);
        if (!d) return;
        (log[d] = log[d] || []).push({
          id: m.food_id || ('srv_' + Math.random().toString(36).slice(2, 8)),
          ar: m.name_ar || '', en: m.name_en || '',
          grams: Number(m.grams) || 0, kcal: Number(m.kcal) || 0,
          p: Number(m.p) || 0, c: Number(m.c) || 0, f: Number(m.f) || 0, at: m.created_at
        });
      });
      if (Object.keys(log).length) app.log = log;
      write(k('app.v1'), app);

      write(k('progress.v1'), prog.map(function (r) {
        return { day: (r.day || '').slice(0, 10), w: Number(r.weight) || 0, wa: Number(r.waist) || 0, note: r.notes || '' };
      }));
      write(k('academy.v1'), acad || []);
      return { meals: meals.length, progress: prog.length };
    }).catch(function () { return null; });
  }

  /* ---------- رفع التغييرات ---------- */
  function pushApp(app, day) {
    var c = client();
    if (!c || !user) return;
    var uid = user.id;
    var p = app.profile || {};
    var t = app.target || null;
    var row = {
      user_id: uid, lang: p.lang || 'ar', sex: p.sex || null, age: p.age || null,
      weight: p.weight || null, height: p.height || null, activity: p.activity || null,
      goal: p.goal || null, protein_gkg: p.protein_gkg || null, fat_gkg: p.fat_gkg || null,
      updated_at: new Date().toISOString()
    };
    if (t) { row.target_kcal = t.kcal; row.target_p = t.p; row.target_c = t.c; row.target_f = t.f; }
    c.from('se3rati_profiles').upsert(row, { onConflict: 'user_id' }).then(function () { }, function () { });

    if (day && app.log && app.log[day]) {
      var rows = app.log[day].map(function (e) {
        return {
          user_id: uid, day: day, food_id: String(e.id || ''), name_ar: e.ar || null, name_en: e.en || null,
          grams: e.grams || 1, kcal: e.kcal || 0, p: e.p || 0, c: e.c || 0, f: e.f || 0
        };
      });
      c.from('se3rati_meals').delete().eq('user_id', uid).eq('day', day).then(function () {
        if (rows.length) c.from('se3rati_meals').insert(rows).then(function () { }, function () { });
      }, function () { });
    }
  }

  function pushProgress(entry) {
    var c = client();
    if (!c || !user) return;
    c.from('se3rati_progress').upsert({
      user_id: user.id, day: entry.day, weight: entry.w || null, waist: entry.wa || null, notes: entry.note || null
    }, { onConflict: 'user_id,day' }).then(function () { }, function () { });
  }
  function delProgressRemote(day) {
    var c = client();
    if (!c || !user) return;
    c.from('se3rati_progress').delete().eq('user_id', user.id).eq('day', day).then(function () { }, function () { });
  }
  function saveAcademy(chapterId, answers, score, total) {
    var c = client();
    if (!c || !user) return;
    c.from('se3rati_academy').upsert({
      user_id: user.id, chapter_id: String(chapterId), answers: answers || {}, score: score || 0,
      total: total || 0, completed_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,chapter_id' }).then(function () { }, function () { });
  }

  /* ---------- الحساب ---------- */
  function signUp(email, pass, name) {
    var c = client();
    if (!c) return Promise.resolve({ ok: false, error: 'offline' });
    email = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.resolve({ ok: false, error: 'email' });
    if (!pass || pass.length < 6) return Promise.resolve({ ok: false, error: 'pass' });
    return c.auth.signUp({ email: email, password: pass, options: { data: { name: String(name || '').trim() } } }).then(function (r) {
      if (r.error) {
        var m = (r.error.message || '').toLowerCase();
        if (m.indexOf('already') > -1 || m.indexOf('registered') > -1) return { ok: false, error: 'exists' };
        return { ok: false, error: 'generic', message: r.error.message };
      }
      if (!r.data.session) return { ok: false, error: 'confirm' };
      setUser(r.data.user);
      return pull().then(function () { return { ok: true, user: user }; });
    }, function () { return { ok: false, error: 'generic' }; });
  }

  function signIn(email, pass) {
    var c = client();
    if (!c) return Promise.resolve({ ok: false, error: 'offline' });
    email = String(email || '').trim().toLowerCase();
    return c.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
      if (r.error) return { ok: false, error: 'invalid' };
      setUser(r.data.user);
      return pull().then(function () { return { ok: true, user: user }; });
    }, function () { return { ok: false, error: 'generic' }; });
  }

  function signOut() {
    var c = client();
    var done = c ? c.auth.signOut().then(function () { }, function () { }) : Promise.resolve();
    return done.then(function () { setUser(null); });
  }

  function ready() {
    var c = client();
    if (!c) { readyResolve(null); return readyP; }
    c.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session;
      if (s && s.user) { setUser(s.user); return pull().then(function () { readyResolve(user); }); }
      readyResolve(null);
    }, function () { readyResolve(null); });
    return readyP;
  }

  return {
    mode: function () { return 'supabase'; },
    ready: ready,
    current: function () { return user; },
    signUp: signUp, signIn: signIn, signOut: signOut,
    pull: pull, pushApp: pushApp, pushProgress: pushProgress, delProgressRemote: delProgressRemote, saveAcademy: saveAcademy,
    scope: scope,
    progressList: function () { return read(k('progress.v1'), []); },
    saveProgress: function (e) { var l = this.saveProgressLocal(e); this.pushProgress(e); return l; },
    delProgress: function (day) { this.delProgressRemote(day); return this.delProgressLocal(day); },
    saveProgressLocal: function (e) {
      var l = read(k('progress.v1'), []).filter(function (x) { return x.day !== e.day; });
      l.push(e); write(k('progress.v1'), l);
      return l.slice().sort(function (a, b) { return a.day < b.day ? -1 : 1; });
    },
    delProgressLocal: function (day) {
      var l = read(k('progress.v1'), []).filter(function (x) { return x.day !== day; });
      write(k('progress.v1'), l); return l;
    }
  };
})();
