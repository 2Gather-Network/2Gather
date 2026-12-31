/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.cwMessageKeys) { return; }

  var API = 'https://cw-messages.jessieupp.workers.dev';
  var on = true, known = false, loaded = false, session = '', views = [];
  var ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#5A6878" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 5v6a3 3 0 0 1-3 3H5"/><path d="M9 10l-4 4 4 4"/></svg>';
  var GEAR = '<path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z"/><circle cx="12" cy="12" r="3"/>';

  function el(tag, style, text) {
    var e = d.createElement(tag);
    if (style) { e.style.cssText = style; }
    if (text) { e.textContent = text; }
    return e;
  }
  function gearSvg(size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GEAR + '</svg>';
  }
  function who() {
    try { var p = (w.CW && ((w.CW.me && w.CW.me()) || (w.CW.realMe && w.CW.realMe()))) || null; return (p && p.id) || ''; } catch (err) { return ''; }
  }
  function token(id) {
    try {
      var raw = w.localStorage.getItem('cw-edit-' + String(id).split('.').join('').toLowerCase());
      if (raw) { var o = JSON.parse(raw); if (o && o.t) { return o.t; } }
      return w.localStorage.getItem('cw-token') || '';
    } catch (err) { return ''; }
  }
  function key() { return 'cw-enter-sends-' + who(); }
  function cached() { try { var v = w.localStorage.getItem(key()); if (v) { on = v === '1'; known = true; } } catch (err) {} }
  function keep() { try { w.localStorage.setItem(key(), on ? '1' : '0'); } catch (err) {} }
  function signIn(fresh) {
    var id = who(), k = 'cw-msg-session-' + id;
    if (!id) { return Promise.reject(new Error('signed out')); }
    try { session = fresh ? '' : (w.sessionStorage.getItem(k) || ''); } catch (err) { session = ''; }
    if (session) { return Promise.resolve(); }
    return w.fetch(API + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, token: token(id) }) })
      .then(function (r) { return r.json(); })
      .then(function (x) {
        if (!x || x.status !== 'ok' || !x.session) { throw new Error('session'); }
        session = x.session;
        try { w.sessionStorage.setItem(k, session); } catch (err) {}
      });
  }
  function prefs(body, again) {
    return signIn(again).then(function () {
      var h = { 'x-msg-session': session };
      if (body) { h['Content-Type'] = 'application/json'; }
      return w.fetch(API + '/prefs', { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined });
    }).then(function (r) {
      if (r.status === 401 && !again) { return prefs(body, true); }
      return r.status === undefined ? r : r.json();
    });
  }
  function load() {
    if (loaded || !who()) { return; }
    loaded = true;
    cached();
    var was = on;
    prefs().then(function (x) {
      if (!x || x.status !== 'ok' || on !== was) { return; }
      known = true;
      on = x.enterSends !== false;
      keep();
      paintAll();
    }).catch(function () { loaded = false; });
  }
  w.addEventListener('storage', function (ev) {
    if (ev.key === key()) { cached(); paintAll(); }
  });

  function paintAll() {
    views = views.filter(function (v) { return v.node.isConnected || !v.seen; });
    views.forEach(function (v) { if (v.node.isConnected) { v.seen = true; } v.paint(); });
  }
  function view(node, paint) {
    views.push({ node: node, paint: paint, seen: false });
    paint();
  }

  function attach(ta, send) {
    load();
    ta.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' || ev.shiftKey || ev.isComposing || !known || !on) { return; }
      ev.preventDefault();
      if (!ta.value.trim() || send.disabled) { return; }
      send.click();
    });
  }

  function toggle() {
    var sw = el('button', 'width:38px;height:22px;border-radius:11px;border:0;padding:0;position:relative;flex:none;cursor:pointer;');
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    var dot = el('span', 'position:absolute;top:2px;width:18px;height:18px;border-radius:50%;background:#fff;');
    sw.appendChild(dot);
    sw.set = function (yes, label) {
      sw.setAttribute('aria-checked', yes ? 'true' : 'false');
      sw.setAttribute('aria-label', label);
      sw.style.background = yes ? '#1F699E' : '#B8C2CE';
      dot.style.left = yes ? '18px' : '2px';
    };
    return sw;
  }
  function row() {
    var box = el('div', '');
    var head = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;');
    var title = el('span', 'display:inline-flex;align-items:center;gap:6px;font-weight:700;');
    var sw = toggle();
    var line = el('div', 'color:#5A6878;margin-top:4px;');
    var note = el('div', 'margin-top:4px;font-weight:700;');
    note.setAttribute('role', 'status');
    var breathe = null;
    var say = function (text) {
      var busy = text === 'Updating...';
      note.textContent = text;
      note.style.color = busy ? '#1F699E' : '#7A2410';
      if (breathe) { breathe.cancel(); breathe = null; }
      if (busy && note.animate) { breathe = note.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 1600, iterations: Infinity }); }
    };
    head.appendChild(title);
    head.appendChild(sw);
    box.appendChild(head);
    box.appendChild(line);
    box.appendChild(note);
    return { node: box, title: title, sw: sw, line: line, say: say };
  }
  function gearIcon(size) {
    var s = el('span', 'display:inline-flex;vertical-align:-3px;');
    s.innerHTML = gearSvg(size);
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', 'gear');
    return s;
  }

  function setting(first) {
    load();
    var wrap = el('span', 'position:relative;display:inline-block;');
    var gear = el('button', 'width:32px;height:32px;border-radius:50%;border:1.5px solid #DDE4EE;background:#fff;color:#2F3D4F;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;');
    gear.type = 'button';
    gear.title = 'Message settings';
    gear.setAttribute('aria-label', 'Message settings');
    gear.setAttribute('aria-expanded', 'false');
    gear.innerHTML = gearSvg(19);
    var panel = el('div', 'display:none;position:absolute;right:0;top:40px;z-index:30;width:290px;max-width:78vw;box-sizing:border-box;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 12px;font-size:13.5px;line-height:1.45;color:#1A2E42;text-align:left;font-weight:400;');
    var split = null;
    if (first) {
      split = el('div', 'border-top:1.5px solid #DDE4EE;margin:10px -12px;');
      panel.appendChild(first);
      panel.appendChild(split);
    }
    var enter = row();
    var title = enter.title, sw = enter.sw, line = enter.line;
    panel.appendChild(enter.node);
    wrap.appendChild(gear);
    wrap.appendChild(panel);

    function open(yes) {
      panel.style.display = yes ? 'block' : 'none';
      gear.setAttribute('aria-expanded', yes ? 'true' : 'false');
      gear.style.borderColor = yes ? '#1F699E' : '#DDE4EE';
      gear.style.color = yes ? '#1F699E' : '#2F3D4F';
    }
    gear.onclick = function () { open(panel.style.display === 'none'); };
    wrap.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { open(false); gear.focus(); }
    });
    d.addEventListener('click', function outside(ev) {
      if (!wrap.isConnected) { d.removeEventListener('click', outside); return; }
      if (!wrap.contains(ev.target)) { open(false); }
    });
    sw.onclick = function () {
      var want = !on;
      sw.disabled = true;
      enter.say('Updating...');
      var fail = function () {
        on = !want;
        keep();
        paintAll();
        sw.disabled = false;
        enter.say('That did not save. Try again.');
      };
      on = want;
      known = true;
      keep();
      paintAll();
      prefs({ enterSends: want }).then(function (x) {
        if (!x || x.status !== 'ok') { fail(); return; }
        sw.disabled = false;
        enter.say('');
      }).catch(fail);
    };
    view(wrap, function () {
      title.textContent = on ? 'Enter sends' : 'Enter does not send';
      if (on) {
        var mark = el('span', 'display:inline-flex;');
        mark.innerHTML = ARROW;
        title.appendChild(mark);
      }
      line.textContent = on
        ? 'Clicking Enter sends the message. Shift + Enter starts a new line.'
        : 'Enter starts a new line. Click Send button to send your messages.';
      sw.set(on, 'Enter sends');
    });
    wrap.showFirst = function (yes) {
      if (!first) { return; }
      first.style.display = yes ? '' : 'none';
      split.style.display = yes ? '' : 'none';
    };
    return wrap;
  }

  w.cwMessageKeys = {
    attach: attach,
    setting: setting,
    row: row,
    gearIcon: gearIcon
  };
})(window, document);
