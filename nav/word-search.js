/* Copyright 2026 DayBalancer LLC. All rights reserved. hello@creating.works */
(function (w) {
  if (w.cwWords) { return; }
  var KEY = 'cw-wordlist-v1', GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var list = null, by = {}, asked = null, waiting = [];
  function low(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
  function use(words) {
    var out = [], map = {};
    (words || []).forEach(function (x) {
      var n = String((x && x.n) || '').trim();
      if (!n || map[low(n)]) { return; }
      var e = { n: n, o: (x.o || []).map(low), k: (x.k || []).map(low), c: x.c || [], a: ' ' + low(x.a).replace(/[,;|]+/g, ' ').replace(/\s+/g, ' '), s: !!x.s };
      map[low(n)] = e; out.push(e);
    });
    if (!out.length) { return false; }
    list = out; by = map; return true;
  }
  try { var kept = JSON.parse(w.localStorage.getItem(KEY) || 'null'); if (kept) { use(kept); } } catch (e) {}
  function tell() { waiting.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); }
  function load(done) {
    if (done) { if (list) { done(); } if (!asked || asked.busy) { waiting.push(done); } }
    if (asked) { return asked.p; }
    asked = { busy: true };
    asked.p = w.fetch(GS + '?action=getWordList', { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (d) {
      asked.busy = false;
      if (d && d.ok && d.words && use(d.words)) { try { w.localStorage.setItem(KEY, JSON.stringify(d.words)); } catch (e) {} tell(); }
      waiting = [];
    }).catch(function () { asked.busy = false; waiting = []; });
    return asked.p;
  }
  function under(word, test, seen) {
    if (!word) { return false; }
    if (test(word)) { return true; }
    seen = seen || {};
    return word.k.some(function (p) { if (seen[p]) { return false; } seen[p] = 1; return under(by[p], test, seen); });
  }
  function rank(x, q) {
    var n = low(x.n);
    if (n.indexOf(q) === 0) { return 0; }
    if ((' ' + n).indexOf(' ' + q) > -1 || x.o.some(function (v) { return v.indexOf(q) === 0; })) { return 1; }
    if (n.indexOf(q) > -1 || x.o.some(function (v) { return v.indexOf(q) > -1; })) { return 2; }
    if (x.a.indexOf(' ' + q) > -1) { return 3; }
    return -1;
  }
  function match(text, opts) {
    var q = low(text), o = opts || {}, found = {}, hits = [];
    if (!q || !list) { return []; }
    list.forEach(function (x) { var r = rank(x, q); if (r > -1) { found[low(x.n)] = r; hits.push(x); } });
    if (q.length >= 3) {
      var near = {};
      hits.forEach(function (x) { x.k.forEach(function (p) { near[p] = 1; }); });
      list.forEach(function (x) {
        var n = low(x.n);
        if (found[n] !== undefined) { return; }
        if (near[n] || x.k.some(function (p) { return found[p] !== undefined && found[p] < 4; })) { found[n] = 4; }
      });
    }
    var have = (o.have || []).map(low);
    return list.filter(function (x) { var n = low(x.n); return found[n] !== undefined && have.indexOf(n) < 0 && (!o.keep || o.keep(x)); })
      .sort(function (a, b) { return found[low(a.n)] - found[low(b.n)] || a.n.localeCompare(b.n); })
      .slice(0, o.max || 8).map(function (x) { return x.n; });
  }
  w.cwWords = { load: load, ready: function () { return !!list; }, match: match, under: under };
}(window));
