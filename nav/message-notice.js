/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.CW_MESSAGE_NOTICE) { return; }
  w.CW_MESSAGE_NOTICE = true;
  var MSG = 'https://cw-messages.jessieupp.workers.dev';
  var EVERY = 60000;
  function ls(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function norm(x) { return String(x || '').split('.').join('').toLowerCase(); }
  function who() { return ls(function () { return String((w.CW && w.CW.realMe && w.CW.realMe().id) || '').trim(); }, ''); }
  function viewing() { return ls(function () { return !!(w.CW && w.CW.me && w.CW.me().viewing); }, false); }
  function token() {
    return ls(function () {
      var t = String(w.localStorage.getItem('cw-token') || '');
      var x = parseInt(t.split('.')[1], 10);
      return (t && x && x > Date.now()) ? t : '';
    }, '');
  }
  function key(kind) { return 'cw-msg' + kind + '-' + norm(who()); }
  function isOn(kind) { return ls(function () { return w.localStorage.getItem(key(kind)) !== '0'; }, true); }
  function setOn(kind, v) { ls(function () { w.localStorage.setItem(key(kind), v ? '1' : '0'); }); }

  function row(kind, label) {
    var r = d.createElement('div');
    r.className = 'cwtb-msgrow';
    r.setAttribute('role', 'switch');
    r.setAttribute('tabindex', '0');
    r.setAttribute('aria-label', label);
    r.setAttribute('style', 'display:flex;align-items:center;gap:10px;padding:5px 22px;font-size:13px;color:#1A2E42;cursor:pointer;');
    var t = d.createElement('span'); t.textContent = label; t.setAttribute('style', 'flex:none;width:92px;');
    var tr = d.createElement('span');
    tr.setAttribute('style', 'width:28px;height:16px;border-radius:20px;position:relative;box-sizing:border-box;border:2px solid #1F699E;flex:none;');
    var kn = d.createElement('span');
    kn.setAttribute('style', 'position:absolute;top:2px;width:8px;height:8px;border-radius:50%;');
    tr.appendChild(kn); r.appendChild(t); r.appendChild(tr);
    function paint() {
      var on = isOn(kind);
      r.setAttribute('aria-checked', on ? 'true' : 'false');
      tr.style.background = on ? '#1F699E' : 'transparent';
      kn.style.background = on ? '#fff' : '#1F699E';
      kn.style.left = on ? '' : '2px';
      kn.style.right = on ? '2px' : '';
    }
    function flip(ev) { ev.preventDefault(); ev.stopPropagation(); setOn(kind, !isOn(kind)); paint(); if (kind === 'sound' && isOn('sound')) { chime(); } }
    r.addEventListener('click', flip);
    r.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { flip(ev); } });
    paint();
    return r;
  }
  function addRows() {
    if (!who() || viewing()) { return; }
    var outs = d.querySelectorAll('#cw-topbar [data-signout]');
    Array.prototype.forEach.call(outs, function (o) {
      var host = o.parentNode;
      if (!host || host.querySelector('.cwtb-msgrow')) { return; }
      var line = d.createElement('div');
      line.setAttribute('style', 'border-top:1.5px solid #E3ECF5;margin:6px 0;');
      host.insertBefore(line, o);
      host.insertBefore(row('sound', 'Chat sound'), line.nextSibling);
      host.insertBefore(row('notice', 'Chat notices'), line.nextSibling);
    });
  }

  var ctx = null;
  function chime() {
    try {
      var A = w.AudioContext || w.webkitAudioContext;
      if (!A) { return; }
      ctx = ctx || new A();
      if (ctx.state === 'suspended') { ctx.resume(); }
      [[660, 0], [880, 0.13]].forEach(function (n) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + n[1];
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
  }

  function card(name, href) {
    var old = d.getElementById('cw-msg-card');
    if (old && old.parentNode) { old.parentNode.removeChild(old); }
    var c = d.createElement('div');
    c.id = 'cw-msg-card';
    c.setAttribute('role', 'status');
    c.setAttribute('style', 'position:fixed;right:16px;bottom:16px;z-index:2147483000;width:260px;max-width:calc(100vw - 32px);box-sizing:border-box;background:#fff;color:#1A2E42;border:1.5px solid #1F699E;border-radius:12px;padding:12px 14px;font-family:inherit;font-size:15px;line-height:1.35;');
    var top = d.createElement('div'); top.setAttribute('style', 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;');
    var b = d.createElement('b'); b.setAttribute('style', 'font-weight:700;'); b.textContent = name + ' sent you a message';
    var x = d.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    x.setAttribute('style', 'background:none;border:0;color:#5A6878;font-size:20px;line-height:1;cursor:pointer;padding:0 2px;font-family:inherit;');
    x.textContent = '×';
    x.onclick = function () { if (c.parentNode) { c.parentNode.removeChild(c); } };
    top.appendChild(b); top.appendChild(x);
    var a = d.createElement('a'); a.href = href; a.textContent = 'Open chat';
    a.setAttribute('style', 'display:inline-block;margin-top:6px;color:#1F699E;font-weight:700;text-decoration:none;');
    c.appendChild(top); c.appendChild(a);
    d.body.appendChild(c);
    setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 20000);
  }

  var baseline = null, shown = {};
  function session(me, tk) {
    var sk = 'cw-msg-session-' + me;
    var kept = ls(function () { return w.sessionStorage.getItem(sk) || ''; }, '');
    if (kept && parseInt(kept.split('.')[1] || '0', 10) > Date.now() + 60000) { return Promise.resolve(kept); }
    return fetch(MSG + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: me, token: tk }) })
      .then(function (r) { return r.json(); })
      .then(function (x) { if (!x || x.status !== 'ok' || !x.session) { throw new Error('no'); } ls(function () { w.sessionStorage.setItem(sk, x.session); }); return x.session; });
  }
  function first(n) { return String(n || 'Someone').trim().split(/\s+/)[0] || 'Someone'; }
  function look() {
    var me = who(), tk = token();
    if (!me || !tk || viewing() || d.hidden) { return; }
    if (!isOn('notice') && !isOn('sound')) { return; }
    session(me, tk).then(function (s) { return fetch(MSG + '/threads', { headers: { 'x-msg-session': s } }); })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        if (!x || x.status !== 'ok') { return; }
        var fresh = [], seen = {};
        (x.threads || []).forEach(function (t) {
          if (!t || !t.unread || !t.last || t.last.mine) { return; }
          var k = String(t.id) + '|' + String(t.last.at || '');
          seen[k] = 1;
          if (baseline && !baseline[k] && !shown[k]) { fresh.push({ k: k, t: t }); }
        });
        if (!baseline) { baseline = seen; return; }
        Object.keys(seen).forEach(function (k) { baseline[k] = 1; });
        if (!fresh.length) { return; }
        fresh.forEach(function (f) { shown[f.k] = 1; });
        if (/^\/messages\b/.test(w.location.pathname)) { return; }
        var t = fresh[fresh.length - 1].t, o = t.other || {};
        if (isOn('notice')) { card(first(o.name), o.code ? '/messages/?to=' + encodeURIComponent('c:' + o.code) : '/messages/'); }
        if (isOn('sound')) { chime(); }
      }).catch(function () {});
  }

  function begin() {
    addRows();
    try { new MutationObserver(function () { addRows(); }).observe(d.body, { childList: true, subtree: true }); } catch (e) {}
    setTimeout(look, 6000);
    setInterval(look, EVERY);
  }
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})(window, document);
