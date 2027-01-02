/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.CW_BELL) { return; }
  w.CW_BELL = true;
  var MSG = 'https://cw-messages.jessieupp.workers.dev';
  var GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var APPEAR = 'https://2appear.network';
  var SHOW = 5;
  var AGE = { msg: 55000, inv: 5 * 60000, appr: 15 * 60000 };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ICON = {
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
    direct: '<path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="M8 9h8M8 13h5"/>',
    groups: '<path d="M21 14l-3-3h-7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1z"/><path d="M14 15v2a1 1 0 0 1-1 1H6l-3 3V11a1 1 0 0 1 1-1h2"/>',
    appr: '<path d="M12 20v-8M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    inv: '<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 11h6M19 8v6"/>',
    intro: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V20M15.5 4.7a3.5 3.5 0 0 1 0 6.6M18 14.7a4 4 0 0 1 3.5 3.8V20"/>'
  };
  var btn = null, panel = null, open = false, asking = false, saving = false, failed = false, busy = {};
  var data = null, dataFor = '', answered = false, tries = 0;

  function ls(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function who() { return ls(function () { return String((w.CW && w.CW.realMe && w.CW.realMe().id) || '').trim(); }, ''); }
  function justAnswered() { return ls(function () { return Date.now() - Number(w.localStorage.getItem('cw-intro-answered') || 0) < 6 * 3600000; }, false); }
  function viewing() { return ls(function () { return !!(w.CW && w.CW.me && w.CW.me().viewing); }, false); }
  function token() {
    return ls(function () {
      var t = String(w.localStorage.getItem('cw-token') || '');
      var x = parseInt(t.split('.')[1], 10);
      return (t && x && x > Date.now()) ? t : '';
    }, '');
  }
  function host() { return String(w.location.hostname || '').toLowerCase(); }
  function onAppear() { return /(^|\.)2appear\.network$/.test(host()); }
  function onGather() { return /(^|\.)2gather\.network$/.test(host()); }
  function toAppear(path) { return onAppear() ? path : APPEAR + path; }
  function toMessages(path) { return (onAppear() || onGather()) ? path : APPEAR + path; }

  function usedKey() { return 'cw-chat-used-' + who().split('.').join('').toLowerCase(); }
  function hasChatted() { return ls(function () { return w.localStorage.getItem(usedKey()) === '1'; }, false); }
  function empty() { return { msg: { direct: [], ext: [], groups: [] }, inv: [], intro: [], appr: [], at: {} }; }
  function load() {
    var me = who();
    if (data && dataFor === me) { return data; }
    dataFor = me;
    data = ls(function () { return JSON.parse(w.sessionStorage.getItem('cw-bell:' + me) || 'null'); }, null);
    if (!data || !data.msg || !data.at) { data = empty(); }
    if (!data.intro) { data.intro = []; delete data.at.inv; }
    return data;
  }
  function keep() { ls(function () { w.sessionStorage.setItem('cw-bell:' + dataFor, JSON.stringify(data)); }); }

  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) { h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; } return h.toString(36); }
  function day(t) { var x = new Date(t); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function seen() {
    var key = 'cw-bell-seen:' + who();
    var s = ls(function () { return JSON.parse(w.localStorage.getItem(key) || 'null'); }, null);
    if (!s || !s.since || !s.keys) {
      s = { since: day(Date.now() - 7 * 86400000), keys: [] };
      ls(function () { w.localStorage.setItem(key, JSON.stringify(s)); });
    }
    return s;
  }
  function apprKey(x) { return 'a' + hash([x.at, x.name, x.what].join('|')); }
  function invKey(x) { return 'i' + hash([x.id, x.at].join('|')); }
  function introKey(x) { return 'n' + hash(String(x.id)); }
  function extKey(x) { return 'e' + hash([x.at, x.name].join('|')); }
  function markSeen() {
    var s = seen(), has = {};
    s.keys.forEach(function (k) { has[k] = 1; });
    var add = data.appr.map(apprKey).concat(data.inv.map(invKey), data.intro.map(introKey), data.msg.ext.map(extKey));
    add.forEach(function (k) { if (!has[k]) { has[k] = 1; s.keys.push(k); } });
    s.keys = s.keys.slice(-600);
    ls(function () { w.localStorage.setItem('cw-bell-seen:' + who(), JSON.stringify(s)); });
  }

  function sections() {
    var x = load(), s = seen(), has = {};
    s.keys.forEach(function (k) { has[k] = 1; });
    var ext = onGather() ? [] : x.msg.ext.filter(function (r) { return !has[extKey(r)]; }).map(function (r) {
      return { name: r.name || 'Someone', text: r.text, at: r.at, href: toMessages('/messages/external/') };
    });
    var direct = ext.concat(x.msg.direct.map(function (r) {
      return { name: r.name || 'Someone', text: r.text, at: r.at, href: toMessages(r.code ? '/messages/?to=' + encodeURIComponent('c:' + r.code) : '/messages/') };
    })).sort(function (a, b) { return b.at - a.at; });
    var groups = x.msg.groups.map(function (r) {
      var slug = String(r.slug || '').split(',')[0].trim();
      var href = r.kind === 'small' ? toMessages('/messages/?chat=' + encodeURIComponent(r.id))
        : toAppear(slug ? '/group/' + encodeURIComponent(slug) + '/chat?view=chat' : '/group/?id=' + encodeURIComponent(r.id) + '&view=chat');
      return { name: r.name || 'Group chat', text: r.text, at: r.at, href: href };
    });
    var appr = x.appr.filter(function (r) { return r.at >= s.since && !has[apprKey(r)]; }).map(function (r) {
      return { name: r.name || 'Someone', tail: ' appreciated you', at: r.at, href: toAppear('/people/appreciation/') };
    });
    var inv = x.inv.filter(function (r) { return !has[invKey(r)]; }).map(function (r) {
      return { name: r.name || 'A group', tail: ' invited you', at: r.at, href: toAppear('/mygroups/?tab=invites') };
    });
    var intro = x.intro.filter(function (r) { return !has[introKey(r)]; }).map(function (r) {
      return { name: r.name || 'Someone', tail: ' would like to introduce you', at: r.at, wrap: true, href: toAppear('/network/introduction/#i=' + encodeURIComponent(r.id)) };
    });
    return [
      { key: 'direct', title: 'Direct messages', rows: direct, more: toMessages('/messages/') },
      { key: 'groups', title: 'Group messages', rows: groups, more: toMessages('/messages/') },
      { key: 'intro', title: 'Introductions', rows: intro, all: true },
      { key: 'appr', title: 'Appreciations', rows: appr, more: toAppear('/people/appreciation/') },
      { key: 'inv', title: 'Group invites', rows: inv, more: toAppear('/mygroups/?tab=invites') }
    ];
  }

  function when(at) {
    if (!at) { return ''; }
    var dateOnly = typeof at === 'string' && /^\d{4}-\d\d-\d\d$/.test(at);
    var x = dateOnly ? new Date(+at.slice(0, 4), +at.slice(5, 7) - 1, +at.slice(8, 10)) : new Date(at);
    if (isNaN(x.getTime())) { return ''; }
    if (!dateOnly && day(x.getTime()) === day(Date.now())) {
      return ((x.getHours() % 12) || 12) + ':' + ('0' + x.getMinutes()).slice(-2) + (x.getHours() < 12 ? ' am' : ' pm');
    }
    return x.getDate() + ' ' + MONTHS[x.getMonth()];
  }

  function css() {
    if (d.getElementById('cwtb-bell-css')) { return; }
    var s = d.createElement('style');
    s.id = 'cwtb-bell-css';
    s.textContent =
      '.cwtb-bell{position:relative;top:1px;flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;background:transparent;color:#fff;cursor:pointer;}' +
      '.cwtb-bell svg{width:24px;height:24px;}' +
      '.cwtb-n{display:inline-block;background:#FFCC4D;color:#1A2E42;border-radius:10px;padding:0 6px;font-size:11px;font-weight:700;line-height:18px;min-width:18px;box-sizing:border-box;text-align:center;}' +
      '.cwtb-bell .cwtb-n{position:absolute;top:1px;right:-1px;}' +
      '.cwtb-bellp{position:fixed;right:8px;width:360px;max-width:calc(100vw - 16px);box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:8px 8px 6px;background:#fff;border:1px solid #DDE4EE;border-radius:14px;box-shadow:0 10px 28px rgba(20,40,60,.22);z-index:10050;color:#1A2E42;font-size:14px;line-height:1.45;text-align:left;}' +
      '.cwtb-bx{background:#fff;border:1px solid #DDE4EE;border-radius:12px;padding:10px 12px;margin:0 0 8px;}' +
      '.cwtb-bh{display:flex;align-items:center;gap:8px;font-weight:700;margin-bottom:4px;}' +
      '.cwtb-bh svg{width:17px;height:17px;color:#1F699E;flex:none;}' +
      '.cwtb-br{display:flex;gap:10px;justify-content:space-between;align-items:baseline;padding:3px 0 3px 25px;}' +
      '.cwtb-bt{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
      '.cwtb-wr .cwtb-bt{white-space:normal;}' +
      '#cw-topbar .cwtb-bellp a,.cwtb-bellp a{color:#1F699E;font-weight:700;text-decoration:underline !important;}' +
      '.cwtb-bw{font-size:12px;color:#4A5A6B;white-space:nowrap;}' +
      '.cwtb-bm{text-align:right;margin-top:4px;}' +
      '.cwtb-bf{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;min-height:32px;}' +
      '.cwtb-bq{flex:1 1 100%;text-align:right;font-size:13px;}' +
      '.cwtb-bb{height:28px;box-sizing:border-box;padding:0 14px;border-radius:14px;border:1.5px solid #B8C2CF;background:#fff;color:#4A5A6B;font:inherit;font-size:13px;font-weight:700;cursor:pointer;}' +
      '.cwtb-bw8{color:#1F699E;font-size:13px;animation:cwtb-br8 1.4s ease-in-out infinite;}' +
      '.cwtb-be{flex:1 1 100%;text-align:right;font-size:13px;color:#8A6220;}' +
      '@keyframes cwtb-br8{0%,100%{opacity:1;}50%{opacity:.4;}}';
    d.head.appendChild(s);
  }

  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function el(tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) { n.className = cls; }
    if (text != null) { n.textContent = text; }
    return n;
  }
  function button(text, fn) {
    var b = el('button', 'cwtb-bb', text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  function fill() {
    var list = sections(), top = panel.scrollTop;
    panel.textContent = '';
    list.forEach(function (sec) {
      if (!sec.rows.length) { return; }
      var box = el('div', 'cwtb-bx'), head = el('div', 'cwtb-bh');
      head.innerHTML = svg(sec.key);
      head.appendChild(el('span', '', sec.title));
      head.appendChild(el('span', 'cwtb-n', sec.rows.length > 99 ? '99+' : String(sec.rows.length)));
      box.appendChild(head);
      (sec.all ? sec.rows : sec.rows.slice(0, SHOW)).forEach(function (r) {
        var row = el('div', r.wrap ? 'cwtb-br cwtb-wr' : 'cwtb-br'), t = el('span', 'cwtb-bt'), a = el('a', '', r.name);
        a.href = r.href;
        t.appendChild(a);
        if (r.tail) { t.appendChild(d.createTextNode(r.tail)); }
        else if (r.text) { t.appendChild(d.createTextNode(': ' + r.text)); }
        row.appendChild(t);
        row.appendChild(el('span', 'cwtb-bw', when(r.at)));
        box.appendChild(row);
      });
      if (!sec.all && sec.rows.length > SHOW) {
        var m = el('div', 'cwtb-bm'), ml = el('a', '', 'More');
        ml.href = sec.more;
        m.appendChild(ml);
        box.appendChild(m);
      }
      panel.appendChild(box);
    });
    var foot = el('div', 'cwtb-bf');
    if (saving || busy.msg || busy.inv || busy.appr) {
      var u = el('span', 'cwtb-bw8', 'Updating...');
      if (!saving) { u.style.marginRight = 'auto'; }
      foot.appendChild(u);
    }
    if (saving) {
      panel.appendChild(foot);
    } else if (asking) {
      foot.appendChild(el('span', 'cwtb-bq', 'This will mark everything read including chats. Proceed?'));
      foot.appendChild(button('Yes', readAll));
      foot.appendChild(button('Cancel', function () { asking = false; fill(); }));
      panel.appendChild(foot);
    } else if (!list.some(function (sec) { return sec.rows.length; })) {
      foot.appendChild(button('Messages', function () { w.location.href = toMessages('/messages/'); }));
      panel.appendChild(foot);
    } else {
      if (failed) { foot.appendChild(el('span', 'cwtb-be', 'That did not save. Try again.')); }
      foot.appendChild(button('Mark all read', function () { asking = true; failed = false; fill(); }));
      panel.appendChild(foot);
    }
    panel.scrollTop = top;
  }

  function place() {
    var bar = d.querySelector('#cw-topbar .cwtb-bar');
    if (!bar || !panel) { return; }
    var y = Math.max(0, btn.getBoundingClientRect().bottom) + 8;
    panel.style.top = y + 'px';
    panel.style.maxHeight = 'calc(100vh - ' + (y + 12) + 'px)';
  }
  function close() {
    open = false; asking = false; failed = false;
    if (panel && panel.parentNode) { panel.parentNode.removeChild(panel); }
    if (btn) { btn.setAttribute('aria-expanded', 'false'); }
  }
  function show() {
    if (!panel) { panel = el('div', 'cwtb-bellp'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'New for you'); }
    open = true;
    btn.setAttribute('aria-expanded', 'true');
    d.body.appendChild(panel);
    fill(); place();
    look(true);
  }

  function paint() {
    var bar = d.querySelector('#cw-topbar .cwtb-bar');
    var me = who(), on = !!bar && !!me && !!token() && !viewing();
    var total = on ? sections().reduce(function (n, s) { return n + s.rows.length; }, 0) : 0;
    if (on && !total && !hasChatted()) { on = false; }
    if (!on) {
      close();
      if (btn && btn.parentNode) { btn.parentNode.removeChild(btn); }
      return;
    }
    css();
    if (!btn) {
      btn = el('button', 'cwtb-bell');
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function (e) { e.stopPropagation(); if (open) { close(); } else { show(); } });
    }
    var label = total > 99 ? '99+' : String(total);
    if (btn.getAttribute('data-n') !== label) {
      btn.setAttribute('data-n', label);
      btn.setAttribute('aria-label', label + ' new');
      btn.innerHTML = svg('bell') + (total ? '<span class="cwtb-n">' + label + '</span>' : '');
    }
    if (btn.parentNode !== bar) {
      var face = bar.querySelector('.cwtb-me,.cwtb-mine');
      while (face && face.parentNode !== bar) { face = face.parentNode; }
      bar.insertBefore(btn, face || null);
    }
    if (open) { fill(); }
  }

  function session(me, tk) {
    var sk = 'cw-msg-session-' + me;
    var kept = ls(function () { return w.sessionStorage.getItem(sk) || ''; }, '');
    if (kept && parseInt(kept.split('.')[1] || '0', 10) > Date.now() + 60000) { return Promise.resolve(kept); }
    return fetch(MSG + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: me, token: tk }) })
      .then(function (r) { return r.json(); })
      .then(function (x) { if (!x || x.status !== 'ok' || !x.session) { throw new Error('no'); } ls(function () { w.sessionStorage.setItem(sk, x.session); }); return x.session; });
  }
  function msgCall(path, init, again) {
    var me = who(), tk = token();
    return session(me, tk).then(function (s) {
      var o = { headers: { 'x-msg-session': s } };
      if (init) { o.method = init.method; o.body = init.body; o.headers['Content-Type'] = 'application/json'; }
      return fetch(MSG + path, o);
    }).then(function (r) {
      if (r.status === 401 && !again) {
        ls(function () { w.sessionStorage.removeItem('cw-msg-session-' + me); });
        return msgCall(path, init, true);
      }
      return r.json();
    });
  }
  function gate(action, more) {
    return fetch(GS + '?action=' + action + '&appearId=' + encodeURIComponent(who()) + '&meToken=' + encodeURIComponent(token()) + (more || ''), { cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json(); });
  }
  function part(name, make, take) {
    var x = load(), forWho = dataFor;
    if (busy[name] || Date.now() - (x.at[name] || 0) < AGE[name]) { return; }
    busy[name] = true;
    make().then(function (r) {
      busy[name] = false;
      if (who() !== forWho || !take(load(), r)) { if (open) { fill(); } return; }
      data.at[name] = Date.now();
      keep();
      if (name === 'msg') { tellExt(); }
      paint();
    }).catch(function () { busy[name] = false; if (open) { fill(); } });
  }
  function tellExt() {
    var n = onGather() ? 0 : data.msg.ext.length;
    w.CW_EXT_WAITING = n;
    ls(function () { d.dispatchEvent(new CustomEvent('cw-ext-waiting', { detail: n })); });
  }
  function look(now) {
    if (!who() || !token() || viewing() || d.hidden) { return; }
    if (now) { load().at.msg = 0; }
    part('msg', function () { return msgCall('/bell'); }, function (x, r) {
      if (!r || r.status !== 'ok') { return false; }
      answered = true;
      x.msg = { direct: r.direct || [], ext: r.ext || [], groups: r.groups || [] };
      if (r.used === true || x.msg.direct.length || x.msg.ext.length || x.msg.groups.length) { ls(function () { w.localStorage.setItem(usedKey(), '1'); }); }
      return true;
    });
    part('inv', function () { return gate('getMyInvites', '&intros=1' + (justAnswered() ? '&nocache=1' : '')); }, function (x, r) {
      if (!r || !r.ok || !Array.isArray(r.invites)) { return false; }
      var hid = ls(function () { return JSON.parse(w.localStorage.getItem('cw-inv-hidden-v2') || '{}') || {}; }, {});
      x.inv = r.invites.filter(function (v) { return String(v.state || 'new') === 'new' && !hid[v.groupId]; })
        .map(function (v) { return { id: v.groupId, name: v.name, at: Date.parse(v.dateInvited) || 0 }; });
      x.intro = Array.isArray(r.intros) ? r.intros : [];
      return true;
    });
    part('appr', function () { return gate('getMyAppreciations', '&all=1'); }, function (x, r) {
      if (!r || r.status !== 'ok' || !Array.isArray(r.received)) { return false; }
      x.appr = r.received.map(function (v) { return { name: v.name, at: String(v.at || ''), what: (v.showedUpAs || []).join(',') }; });
      return true;
    });
    if (open) { fill(); }
  }

  function readAll() {
    saving = true; asking = false; failed = false;
    fill();
    msgCall('/bell/read', { method: 'POST', body: '{}' }).then(function (r) {
      if (!r || r.status !== 'ok') { throw new Error('no'); }
      saving = false;
      markSeen();
      data.msg = { direct: [], ext: data.msg.ext, groups: [] };
      data.at.msg = 0;
      keep();
      close();
      paint();
      ls(function () { d.dispatchEvent(new CustomEvent('cw-messages-changed')); });
    }).catch(function () { saving = false; failed = true; if (open) { fill(); } });
  }

  w.CW_paintInvites = function () { load().at.inv = 0; look(); };

  function first() {
    var wanted = !answered && !hasChatted();
    if (wanted && who()) { load().at.msg = 0; }
    look();
    if (wanted && tries < 4) { tries += 1; setTimeout(first, 2000 * Math.pow(2, tries)); }
  }

  function begin() {
    paint();
    setTimeout(first, 1500);
    setInterval(look, 60000);
    setInterval(paint, 2000);
    d.addEventListener('cw-messages-changed', function () { look(true); });
    d.addEventListener('visibilitychange', function () { if (!d.hidden) { look(); } });
    d.addEventListener('click', function (e) { if (open && panel && !panel.contains(e.target) && !(e.composedPath && e.composedPath().indexOf(panel) > -1)) { close(); } });
    d.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { close(); } });
    w.addEventListener('resize', function () { if (open) { place(); } });
  }
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})(window, document);
