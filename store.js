/* سعراتي — طبقة البيانات. النسخة الحالية: تخزين محلي مؤقت (MODE='local').
   لما الـSQL يتعتمد على Supabase بيتغيّر MODE لـ 'supabase' وتتنفذ نفس الدوال على الجداول. */
window.STORE = (function () {
  'use strict';
  var MODE = 'local';
  var UKEY = 'se3rati.users.v1';
  var SKEY = 'se3rati.session.v1';

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }
  function uid() { return 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function norm(e) { return String(e || '').trim().toLowerCase(); }

  function users() { return read(UKEY, []); }
  function saveUsers(list) { write(UKEY, list); }

  function current() {
    var s = read(SKEY, null);
    if (!s || !s.id) return null;
    var u = users().filter(function (x) { return x.id === s.id; })[0];
    return u ? { id: u.id, email: u.email, name: u.name } : null;
  }

  function signUp(email, pass, name) {
    email = norm(email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'email' };
    if (!pass || pass.length < 6) return { ok: false, error: 'pass' };
    var list = users();
    if (list.some(function (u) { return u.email === email; })) return { ok: false, error: 'exists' };
    var u = { id: uid(), email: email, name: String(name || '').trim() || email.split('@')[0], ph: hash(pass), at: Date.now() };
    list.push(u); saveUsers(list);
    write(SKEY, { id: u.id, at: Date.now() });
    return { ok: true, user: { id: u.id, email: u.email, name: u.name } };
  }

  function signIn(email, pass) {
    email = norm(email);
    var u = users().filter(function (x) { return x.email === email; })[0];
    if (!u) return { ok: false, error: 'invalid' };
    if (u.ph !== hash(pass)) return { ok: false, error: 'invalid' };
    write(SKEY, { id: u.id, at: Date.now() });
    return { ok: true, user: { id: u.id, email: u.email, name: u.name } };
  }

  function signOut() { try { localStorage.removeItem(SKEY); } catch (e) { } }

  function scope() { var c = current(); return c ? 'se3rati.u.' + c.id + '.' : 'se3rati.'; }
  function k(name) { return scope() + name; }

  function profile() { return read(k('profile.v1'), null); }
  function saveProfile(p) { write(k('profile.v1'), p); }

  function meals(day) {
    var all = read(k('meals.v1'), {});
    return all[day] || [];
  }
  function saveMeals(day, list) {
    var all = read(k('meals.v1'), {});
    all[day] = list;
    write(k('meals.v1'), all);
  }

  function progressList() {
    var l = read(k('progress.v1'), []);
    return l.slice().sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });
  }
  function saveProgress(entry) {
    var l = progressList().filter(function (e) { return e.day !== entry.day; });
    l.push(entry);
    write(k('progress.v1'), l);
    return progressList();
  }
  function delProgress(day) {
    write(k('progress.v1'), progressList().filter(function (e) { return e.day !== day; }));
    return progressList();
  }

  return {
    mode: function () { return MODE; },
    current: current, signUp: signUp, signIn: signIn, signOut: signOut,
    profile: profile, saveProfile: saveProfile,
    meals: meals, saveMeals: saveMeals,
    progressList: progressList, saveProgress: saveProgress, delProgress: delProgress,
    scope: scope
  };
})();
