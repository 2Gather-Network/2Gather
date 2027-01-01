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
      if (x && x.status === 'ok' && x.used === true) {
        phone.used = true;
        try { w.localStorage.setItem(usedKey(), '1'); } catch (err) {}
        paintAll();
      }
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
  var PHONE_WORDS = {
    install: 'On an iPhone, add 2Appear to your Home Screen first. In Safari, tap Share, then Add to Home Screen. Open 2Appear from the new icon and turn this on.',
    denied: /Android/.test(w.navigator.userAgent) && /Chrome\//.test(w.navigator.userAgent) && !/SamsungBrowser|EdgA|OPR/.test(w.navigator.userAgent)
      ? 'Notifications are off for 2Appear. In Chrome, tap \u22ee, then Site controls, then Permissions. Turn Notifications on.'
      : 'Notifications are off for 2Appear. Turn them on in your phone settings, under Notifications.',
    unable: 'This browser cannot show notifications.'
  };
  var nav = w.navigator;
  var PHONE_HERE = /(^|\.)2appear\.network$/i.test(w.location.hostname);
  var PHONE_IPHONE = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  var PHONE_INSTALLED = nav.standalone === true || !!(w.matchMedia && w.matchMedia('(display-mode: standalone)').matches);
  var PHONE_ABLE = 'serviceWorker' in nav && 'PushManager' in w && 'Notification' in w;
  var phone = { asked: false, loaded: false, allowed: false, key: '', reg: null, sub: null, choice: 'none', busy: false, said: '', help: '', used: false };
  var iosAt = /OS (\d+)_(\d+)/.exec(nav.userAgent) || /Version\/(\d+)\.(\d+)/.exec(nav.userAgent);
  var PHONE_OLD = PHONE_IPHONE && !!iosAt && (+iosAt[1] < 16 || (+iosAt[1] === 16 && +iosAt[2] < 4));
  var needsInstall = PHONE_IPHONE && !PHONE_INSTALLED && !PHONE_OLD;

  function realId() {
    try { var p = w.CW && w.CW.realMe && w.CW.realMe(); return (p && p.id) || who(); } catch (err) { return who(); }
  }
  function usedKey() { return 'cw-chat-used-' + String(realId()).split('.').join('').toLowerCase(); }
  function phoneKey() { return 'cw-msgphone-' + String(realId()).split('.').join('').toLowerCase(); }
  function push(path, body, again) {
    return signIn(again).then(function () {
      return w.fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-msg-session': session }, body: JSON.stringify(body) });
    }).then(function (r) {
      if (r.status === 401 && !again) { return push(path, body, true); }
      return r.status === undefined ? r : r.json();
    });
  }
  function phoneHead() {
    if (d.querySelector('link[rel="manifest"]')) { return; }
    [['link', { rel: 'manifest', href: '/manifest.webmanifest' }], ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }], ['meta', { name: 'apple-mobile-web-app-title', content: '2Appear' }], ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }]].forEach(function (t) {
      var e = d.createElement(t[0]);
      Object.keys(t[1]).forEach(function (k) { e.setAttribute(k, t[1][k]); });
      d.head.appendChild(e);
    });
  }
  function phoneMark(yes) {
    try {
      if (yes) { w.localStorage.setItem('cw-phone-for', w.localStorage.getItem('cw-id') || w.localStorage.getItem('appear-id') || ''); }
      else { w.localStorage.removeItem('cw-phone-for'); }
    } catch (err) {}
  }
  function phoneBytes(s) {
    var raw = w.atob(s.replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) { out[i] = raw.charCodeAt(i); }
    return out;
  }
  function phoneLoad() {
    if (phone.asked || !who() || realId() !== who()) { return; }
    phone.asked = true;
    try {
      phone.allowed = w.localStorage.getItem(phoneKey()) === '1';
      phone.used = phone.used || w.localStorage.getItem(usedKey()) === '1';
    } catch (err) {}
    var said = null;
    push('/push/state', {})
      .then(function (x) {
        said = x;
        if (!x || x.status !== 'ok' || !x.allowed || !PHONE_HERE) { return null; }
        phoneHead();
        if (!PHONE_ABLE) { return null; }
        return nav.serviceWorker.register('/sw.js').then(function () { return nav.serviceWorker.ready; }).then(function (reg) {
          said.reg = reg;
          return reg.pushManager.getSubscription().then(function (sub) {
            if (!sub || w.Notification.permission !== 'granted') { return null; }
            return push('/push/state', { endpoint: sub.endpoint }).then(function (y) { if (y && y.on) { said.sub = sub; said.choice = y.choice; } });
          });
        }).catch(function () {});
      })
      .then(function () {
        if (!said || said.status !== 'ok') { phone.allowed = false; paintAll(); return; }
        var yes = !!said.allowed;
        phone.loaded = true;
        phone.allowed = yes;
        phone.key = yes ? said.key : '';
        phone.reg = (yes && said.reg) || null;
        phone.sub = (yes && said.sub) || null;
        phone.choice = (yes && said.choice) || 'none';
        try { w.localStorage.setItem(phoneKey(), yes ? '1' : '0'); } catch (err) {}
        if (phone.sub) { phoneMark(true); }
        paintAll();
      })
      .catch(function () { phone.asked = false; phone.allowed = false; paintAll(); });
  }
  function phoneWhy() {
    if (needsInstall) { return PHONE_WORDS.install; }
    if (!PHONE_ABLE || !phone.reg) { return PHONE_WORDS.unable; }
    return w.Notification.permission === 'denied' ? PHONE_WORDS.denied : '';
  }
  function phonePress() {
    if (phone.busy) { return; }
    phone.said = '';
    if (!PHONE_ABLE || !phone.reg) { phone.help = phoneWhy(); paintAll(); return; }
    phone.busy = true;
    var over = false;
    var done = function () { over = true; w.clearTimeout(slow); phone.busy = false; paintAll(); };
    var slow = w.setTimeout(function () { phone.said = phone.sub ? 'Please press the switch again, because it did not save.' : 'That did not turn on. Try again.'; done(); }, 20000);
    var failed = function () {
      if (w.Notification.permission === 'denied') { phone.help = PHONE_WORDS.denied; }
      else { phone.said = 'That did not turn on. Try again.'; }
      done();
    };
    var unsaved = function () { phone.said = 'Please press the switch again, because it did not save.'; done(); };
    if (phone.sub) {
      var old = phone.sub;
      push('/push/off', { endpoint: old.endpoint }).then(function (x) {
        if (!x || x.status !== 'ok') { unsaved(); return; }
        phone.sub = null;
        phone.said = '';
        phoneMark(false);
        done();
        old.unsubscribe();
      }).catch(unsaved);
    } else {
      phone.reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: phoneBytes(phone.key) }).then(function (sub) {
        return push('/push/on', { subscription: sub.toJSON(), choice: phone.choice }).then(function (x) {
          if (!x || x.status !== 'ok') { sub.unsubscribe(); failed(); return; }
          phone.sub = sub;
          phone.help = '';
          phone.said = '';
          phoneMark(true);
          done();
        });
      }).catch(failed);
    }
    if (!over) { paintAll(); }
  }
  function phoneRow() {
    var box = el('div', 'display:none;border-top:1.5px solid #DDE4EE;margin:10px -12px 0;padding:10px 12px 0;');
    var head = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;');
    var name = el('span', 'font-weight:700;', 'Notify my phone about new ');
    var last = el('span', 'white-space:nowrap;', 'messages');
    name.appendChild(last);
    var info = el('button', 'display:none;width:36px;height:36px;margin:-7px 0 -7px 0;padding:0;border:0;background:none;vertical-align:middle;align-items:center;justify-content:center;cursor:pointer;');
    info.type = 'button';
    info.setAttribute('aria-label', 'How phone notifications work');
    var dot = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:1.5px solid #1F699E;font:800 14px/1 \'Nunito Sans\',sans-serif;', 'i');
    info.appendChild(dot);
    last.appendChild(info);
    var sw = toggle();
    var wait = el('span', 'color:#1F699E;font-weight:700;flex:none;', 'Updating...');
    wait.setAttribute('role', 'status');
    if (wait.animate) { wait.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 1600, iterations: Infinity }); }
    head.appendChild(name);
    head.appendChild(sw);
    head.appendChild(wait);
    var help = el('div', 'display:none;gap:8px;align-items:flex-start;background:#E8F2F9;border-radius:10px;padding:10px 14px;margin-top:8px;');
    var words = el('span', 'flex:1;min-width:0;');
    var text = el('span', '');
    words.appendChild(text);
    var video = null;
    var shut = el('button', 'border:0;background:none;color:#1F699E;font:inherit;font-weight:800;font-size:16px;line-height:1;padding:4px;cursor:pointer;', '\u2715');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Close');
    help.appendChild(words);
    help.appendChild(shut);
    var said = el('div', 'display:none;margin-top:6px;color:#7A2410;font-weight:700;');
    said.setAttribute('role', 'status');
    var link = el('a', 'display:inline-block;margin-top:4px;color:#1F699E;font-weight:700;text-decoration:none;', 'Manage in Permissions');
    link.href = '/account/#permissions';
    if (PHONE_OLD) {
      link.textContent = 'Tell support';
      link.href = '/support/?topic=phone-notify&re=' + encodeURIComponent(w.location.origin + w.location.pathname.replace(/^\/(group|people)\/.*/, '/$1/'));
    }
    box.appendChild(head);
    box.appendChild(help);
    box.appendChild(said);
    box.appendChild(link);
    info.onclick = function () { phone.help = phone.help ? '' : phoneWhy(); paintAll(); };
    shut.onclick = function () { phone.help = ''; paintAll(); };
    sw.onclick = phonePress;
    view(box, function () {
      var shown = PHONE_HERE && phone.allowed && phone.used;
      box.style.display = shown ? 'block' : 'none';
      if (!shown) { return; }
      if (PHONE_OLD) {
        [sw, wait, info, help].forEach(function (n) { n.style.display = 'none'; });
        said.style.display = 'block';
        said.style.color = '#5A6878';
        said.style.fontWeight = '400';
        said.textContent = 'This device cannot show notifications. Upgrade to a newer device.';
        return;
      }
      var ready = phone.loaded && !phone.busy;
      sw.set(!!phone.sub, 'Notify my phone about new messages');
      sw.style.display = !needsInstall && ready ? '' : 'none';
      wait.style.display = !needsInstall && !ready ? '' : 'none';
      info.style.display = needsInstall || phone.help ? 'inline-flex' : 'none';
      info.setAttribute('aria-expanded', phone.help ? 'true' : 'false');
      dot.style.background = phone.help ? '#1F699E' : '#fff';
      dot.style.color = phone.help ? '#fff' : '#1F699E';
      help.style.display = phone.help ? 'flex' : 'none';
      text.textContent = phone.help;
      if (phone.help === PHONE_WORDS.install && !video) {
        video = el('video', 'display:block;width:100%;max-width:150px;aspect-ratio:592/1280;margin-top:10px;border-radius:10px;border:1px solid #C9DFF3;background:#fff;');
        video.controls = true;
        video.muted = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('preload', 'metadata');
        video.setAttribute('aria-label', 'Add to Home Screen');
        video.src = 'https://creating.works/account/home-screen.mp4#t=0.001';
        words.appendChild(video);
      }
      if (video) { video.style.display = phone.help === PHONE_WORDS.install ? 'block' : 'none'; }
      said.textContent = phone.said;
      said.style.display = phone.said ? '' : 'none';
    });
    return box;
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
    phoneLoad();
    var wrap = el('span', 'position:relative;display:inline-block;');
    var gear = el('button', 'width:32px;height:32px;border-radius:50%;border:1.5px solid #DDE4EE;background:#fff;color:#2F3D4F;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;');
    gear.type = 'button';
    gear.title = 'Message settings';
    gear.setAttribute('aria-label', 'Message settings');
    gear.setAttribute('aria-expanded', 'false');
    gear.innerHTML = gearSvg(19);
    var panel = el('div', 'display:none;position:absolute;right:0;top:40px;z-index:30;width:290px;max-width:78vw;box-sizing:border-box;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 12px;max-height:70vh;overflow-y:auto;font-size:13.5px;line-height:1.45;color:#1A2E42;text-align:left;font-weight:400;');
    var split = null;
    if (first) {
      split = el('div', 'border-top:1.5px solid #DDE4EE;margin:10px -12px;');
      panel.appendChild(first);
      panel.appendChild(split);
    }
    var enter = row();
    var title = enter.title, sw = enter.sw, line = enter.line;
    panel.appendChild(enter.node);
    panel.appendChild(phoneRow());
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
    watch: view,
    newGear: function () { return phone.allowed; },
    gearIcon: gearIcon
  };
})(window, document);
