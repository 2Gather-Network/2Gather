(function (w, d) {
  'use strict';
  if (w.CW_ONLINE_SWITCH) { return; }
  w.CW_ONLINE_SWITCH = true;

  var GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var BEAT = 120000;

  function norm(x) { return String(x || '').split('.').join('').toLowerCase(); }
  function ls(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }

  function who() {
    return ls(function () { return String((w.CW && w.CW.realMe && w.CW.realMe().id) || '').trim(); }, '');
  }
  function viewing() {
    return ls(function () { return !!(w.CW && w.CW.me && w.CW.me().viewing); }, false);
  }
  function token() {
    return ls(function () {
      var t = String(w.localStorage.getItem('cw-token') || '');
      var x = parseInt(t.split('.')[1], 10);
      return (t && x && x > Date.now()) ? t : '';
    }, '');
  }
  function keyFor(id) { return 'cw-online-' + norm(id); }

  var on = false, beat = null, bar = null, box = null, ask = null, me = '', confirmed = false;
  function lastMe() { return ls(function () { return String(w.localStorage.getItem('cw-online-me') || ''); }, ''); }

  function send(flag, keep, isBeat) {
    var tk = token();
    if (!me || !tk || !confirmed) { return Promise.resolve(false); }
    return fetch(GS + '?action=setOnline&userID=' + encodeURIComponent(me) + '&available=' + (flag ? 'true' : 'false') +
      (isBeat ? '&beat=1' : '') + '&editToken=' + encodeURIComponent(tk), { keepalive: !!keep, cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json(); })
      .then(function (j) { return !!(j && j.status === 'ok'); })
      .catch(function () { return false; });
  }

  function faceDot() {
    var m = d.querySelector('#cw-topbar .cwtb-me'), x = m && m.querySelector('.cw-online-dot');
    if (on && m && !x && !viewing()) {
      if (w.getComputedStyle(m).position === 'static') { m.style.position = 'relative'; }
      x = d.createElement('span');
      x.className = 'cw-online-dot'; x.setAttribute('role', 'img'); x.setAttribute('aria-label', 'You are online'); x.setAttribute('title', 'You are online');
      x.setAttribute('style', 'position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:50%;background:#12A150;border:2px solid #fff;box-sizing:border-box;pointer-events:none;');
      m.appendChild(x);
    } else if (x && (!on || viewing())) { x.parentNode.removeChild(x); }
  }
  setInterval(function () { try { faceDot(); } catch (e) {} }, 2000);

  function paint() {
    try { faceDot(); } catch (e) {}
    if (!box) { return; }
    box.className = 'cwtb-ol ' + (on ? 'cwtb-ol-on' : 'cwtb-ol-off');
    box.setAttribute('aria-checked', on ? 'true' : 'false');
    box.querySelector('.cwtb-ol-word').textContent = on ? 'Online' : 'Offline';
  }
  function stopBeat() { if (beat) { clearInterval(beat); beat = null; } }
  function startBeat() {
    stopBeat();
    beat = setInterval(function () {
      if (!on || viewing() || !token()) { return; }
      if (ls(function () { return w.localStorage.getItem(keyFor(me)) !== '1'; }, false)) {
        on = false; paint(); stopBeat(); return;
      }
      send(true, false, true);
    }, BEAT);
  }
  function closeAsk() { if (ask && ask.parentNode) { ask.parentNode.removeChild(ask); } ask = null; }

  function set(flag) {
    closeAsk();
    var before = on;
    on = flag;
    paint();
    ls(function () { w.localStorage.setItem(keyFor(me), flag ? '1' : '0'); });
    if (flag) { startBeat(); } else { stopBeat(); }
    send(flag, false).then(function (ok) {
      if (ok || on !== flag) { return; }
      on = before;
      paint();
      ls(function () { w.localStorage.setItem(keyFor(me), before ? '1' : '0'); });
      if (before) { startBeat(); } else { stopBeat(); }
      box.title = 'Could not change this. Try again.';
    });
  }

  function openAsk() {
    if (ask) { closeAsk(); return; }
    var toOn = !on;
    ask = d.createElement('div');
    ask.className = 'cwtb-ol-ask';
    var q = d.createElement('b'); q.textContent = toOn ? 'Go online?' : 'Go offline?';
    var yes = d.createElement('button'); yes.type = 'button'; yes.className = 'cwtb-ol-yes';
    yes.textContent = toOn ? 'Go online' : 'Go offline';
    yes.onclick = function () { set(toOn); };
    var no = d.createElement('button'); no.type = 'button'; no.className = 'cwtb-ol-no';
    no.textContent = toOn ? 'Stay offline' : 'Stay online';
    no.onclick = closeAsk;
    ask.appendChild(q); ask.appendChild(yes); ask.appendChild(no);
    var nt = d.createElement('div'); nt.className = 'cwtb-ol-note';
    nt.appendChild(d.createTextNode('Online shows only to your '));
    var ln = d.createElement('a'); ln.href = 'https://2appear.network/people/connected/'; ln.textContent = 'connections'; nt.appendChild(ln);
    nt.appendChild(d.createTextNode('.'));
    ask.appendChild(nt);
    box.appendChild(ask);
  }

  function css() {
    if (d.getElementById('cwtb-ol-css')) { return; }
    var s = d.createElement('style');
    s.id = 'cwtb-ol-css';
    s.textContent =
      '.cwtb-ol{position:relative;display:inline-flex;align-items:center;gap:10px;cursor:pointer;font-size:14px;font-weight:500;line-height:1;font-family:inherit;white-space:nowrap;flex:0 0 auto;-webkit-user-select:none;user-select:none;}' +
      '.cwtb-ol-track{width:42px;height:23px;border-radius:20px;position:relative;box-sizing:border-box;border:2px solid;flex-shrink:0;}' +
      '.cwtb-ol-knob{position:absolute;top:2px;width:15px;height:15px;border-radius:50%;}' +
      '.cwtb-ol-on{color:#fff;}.cwtb-ol-on .cwtb-ol-track{background:#fff;border-color:#fff;}' +
      '.cwtb-ol-on .cwtb-ol-knob{right:2px;background:#1F699E;}' +
      '.cwtb-ol-off{color:#C3CDD8;}.cwtb-ol-off .cwtb-ol-track{background:transparent;border-color:#C3CDD8;}' +
      '.cwtb-ol-off .cwtb-ol-knob{left:2px;background:#B4B2A9;}' +
      '.cwtb-ol-ask{position:absolute;top:40px;right:0;background:#fff;color:#1F699E;border-radius:12px;padding:10px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;z-index:50;box-shadow:0 2px 10px rgba(0,0,0,.18);font-size:14px;cursor:default;width:max-content;max-width:min(340px,calc(100vw - 16px));box-sizing:border-box;}' +
      '.cwtb-ol-note{flex:0 0 100%;font-size:12px;line-height:1.35;color:#5A6878;font-weight:400;white-space:normal;}.cwtb-ol-note a{color:#1F699E;text-decoration:underline;}' +
      '.cwtb-ol-yes{background:#1F699E;color:#fff;border:0;border-radius:20px;padding:6px 12px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap;}' +
      '.cwtb-ol-no{background:none;color:#1F699E;border:0;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;white-space:nowrap;padding:0;}' +
      '@media(max-width:700px){.cwtb-ol{gap:6px;font-size:13px;}.cwtb-ol-ask{position:fixed;top:56px;right:8px;}}';
    d.head.appendChild(s);
  }

  function build() {
    if (box && box.parentNode) { return true; }
    var tabs = d.querySelector('#cw-topbar .cwtb-tabs');
    if (!tabs || !tabs.parentNode) { return false; }
    css();
    box = d.createElement('span');
    box.setAttribute('role', 'switch');
    box.setAttribute('tabindex', '0');
    box.setAttribute('aria-label', 'Show whether you are online');
    box.innerHTML = '<span class="cwtb-ol-word"></span><span class="cwtb-ol-track"><span class="cwtb-ol-knob"></span></span>';
    box.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('.cwtb-ol-ask')) { return; }
      openAsk();
    });
    box.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Enter' || ev.key === ' ') && !(ev.target.closest && ev.target.closest('.cwtb-ol-ask'))) { ev.preventDefault(); openAsk(); }
    });
    tabs.parentNode.insertBefore(box, tabs.nextSibling);
    paint();
    return true;
  }

  function start() {
    var real = who();
    if (real) {
      if (real !== me) { me = real; ls(function () { w.localStorage.setItem('cw-online-me', real); }); if (box) { on = ls(function () { return w.localStorage.getItem(keyFor(me)) === '1'; }, false); paint(); } }
    } else if (!me) {
      me = lastMe();
    }
    if (!me || !token()) { return; }
    if (real && viewing()) { if (box && box.parentNode) { box.parentNode.removeChild(box); box = null; } stopBeat(); return; }
    if (!build()) { return; }
    if (!box.getAttribute('data-ready')) {
      box.setAttribute('data-ready', '1');
      on = ls(function () { return w.localStorage.getItem(keyFor(me)) === '1'; }, false);
      paint();
    }
    if (real && !confirmed) {
      confirmed = true;
      if (on) { startBeat(); send(true, false); }
    }
  }

  d.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('[data-signout]')) {
      if (me && on) { send(false, true); }
      stopBeat();
      if (me) { ls(function () { w.localStorage.setItem(keyFor(me), '0'); w.localStorage.removeItem('cw-online-me'); }); }
    }
    if (ask && box && !(t && box.contains(t))) { closeAsk(); }
  }, true);

  d.addEventListener('visibilitychange', function () {
    if (d.visibilityState !== 'visible' || !on || !me || viewing() || !token()) { return; }
    if (ls(function () { return w.localStorage.getItem(keyFor(me)) !== '1'; }, false)) { return; }
    send(true, false);
  });

  start();
  var tries = 0, tick = setInterval(function () {
    if (confirmed) { clearInterval(tick); return; }
    start();
    if (++tries > 80) { clearInterval(tick); }
  }, 250);
})(window, document);
