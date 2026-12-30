/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.CW_MESSAGE_PILL) { return; }
  w.CW_MESSAGE_PILL = true;
  var MSG = 'https://cw-messages.jessieupp.workers.dev';
  var EVERY = 60000;
  var pill = null, count = 0, ext = 0;
  function ls(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function who() { return ls(function () { return String((w.CW && w.CW.realMe && w.CW.realMe().id) || '').trim(); }, ''); }
  function viewing() { return ls(function () { return !!(w.CW && w.CW.me && w.CW.me().viewing); }, false); }
  function token() {
    return ls(function () {
      var t = String(w.localStorage.getItem('cw-token') || '');
      var x = parseInt(t.split('.')[1], 10);
      return (t && x && x > Date.now()) ? t : '';
    }, '');
  }
  function css() {
    if (d.getElementById('cwtb-mp-css')) { return; }
    var s = d.createElement('style');
    s.id = 'cwtb-mp-css';
    s.textContent =
      '.cwtb-mp{display:inline-flex;align-items:center;box-sizing:border-box;height:38px;padding:0 15px;border-radius:26px;background:#fff;color:#1F699E;font-size:14px;font-weight:600;line-height:1;font-family:inherit;white-space:nowrap;text-decoration:none;flex:0 0 auto;cursor:pointer;margin:0 10px;}' +
      '@media(max-width:700px){.cwtb-mp{height:36px;padding:0 10px;font-size:13px;margin:0 6px;}}';
    d.head.appendChild(s);
  }
  function paint() {
    var tabs = d.querySelector('#cw-topbar .cwtb-tabs');
    if (count < 1 || viewing() || !tabs || !tabs.parentNode) {
      if (pill && pill.parentNode) { pill.parentNode.removeChild(pill); }
      return;
    }
    css();
    if (!pill) {
      pill = d.createElement('a');
      pill.className = 'cwtb-mp';
    }
    pill.href = ext > 0 ? '/messages/external/' : '/messages/';
    pill.textContent = 'Messages (' + (count > 99 ? '99+' : count) + ')';
    if (!pill.parentNode) {
      var ol = tabs.parentNode.querySelector('.cwtb-ol');
      var after = (ol && ol.parentNode === tabs.parentNode) ? ol : tabs;
      tabs.parentNode.insertBefore(pill, after.nextSibling);
    }
  }
  function session(me, tk) {
    var sk = 'cw-msg-session-' + me;
    var kept = ls(function () { return w.sessionStorage.getItem(sk) || ''; }, '');
    if (kept && parseInt(kept.split('.')[1] || '0', 10) > Date.now() + 60000) { return Promise.resolve(kept); }
    return fetch(MSG + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: me, token: tk }) })
      .then(function (r) { return r.json(); })
      .then(function (x) { if (!x || x.status !== 'ok' || !x.session) { throw new Error('no'); } ls(function () { w.sessionStorage.setItem(sk, x.session); }); return x.session; });
  }
  function look() {
    var me = who(), tk = token();
    if (!me || !tk || viewing() || d.hidden) { return; }
    session(me, tk).then(function (s) { return fetch(MSG + '/unread', { headers: { 'x-msg-session': s } }); })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        if (!x || x.status !== 'ok') { return; }
        count = Math.max(0, parseInt(x.unread, 10) || 0);
        ext = Math.max(0, parseInt(x.ext, 10) || 0);
        if (/(^|\.)2gather\.network$/.test(w.location.hostname)) { count = Math.max(0, count - ext); ext = 0; }
        w.CW_EXT_WAITING = ext;
        ls(function () { d.dispatchEvent(new CustomEvent('cw-ext-waiting', { detail: ext })); });
        paint();
      }).catch(function () {});
  }
  function begin() {
    setTimeout(look, 2500);
    setInterval(look, EVERY);
    setInterval(function () { if (count > 0 && !(pill && pill.parentNode)) { paint(); } }, 2000);
    d.addEventListener('cw-messages-changed', look);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) { look(); } });
  }
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})(window, document);
