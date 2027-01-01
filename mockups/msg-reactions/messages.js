(function () {
  var API = 'https://cw-messages.jessieupp.workers.dev';
  var devAs = '';
  try {
    var qs = new URLSearchParams(location.search);
    if (location.hostname === 'localhost' && qs.get('msgapi') === 'local') { API = 'http://localhost:8788'; devAs = qs.get('devAs') || ''; }
  } catch (e) {}

  var ctx = null, box = null, session = '', me = '', poll = null, openId = '';

  function grows(ta) {
    ta.style.resize = 'none';
    var fit = function () {
      if (!ta.offsetParent) return;
      var x = window.pageXOffset, y = window.pageYOffset;
      ta.style.height = 'auto';
      var cs = window.getComputedStyle(ta);
      var extra = cs.boxSizing === 'border-box' ? ta.offsetHeight - ta.clientHeight : -(parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom));
      ta.style.height = Math.min(ta.scrollHeight + extra, Math.round(window.innerHeight * 0.5)) + 'px';
      ta.style.overflowY = ta.scrollHeight > ta.clientHeight + 1 ? 'auto' : 'hidden';
      window.scrollTo(x, y);
    };
    ta.addEventListener('input', fit);
    ta.cwGrow = fit;
    setTimeout(fit, 0);
  }
  function typing(ta, send) {
    grows(ta);
    if (window.cwMessageKeys) window.cwMessageKeys.attach(ta, send);
  }
  function enterGear(first) {
    return window.cwMessageKeys ? window.cwMessageKeys.setting(first) : null;
  }
  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || 'them'; }
  function el(tag, style, text) {
    var n = document.createElement(tag);
    if (style) n.setAttribute('style', style);
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(label, kind) {
    var b = el('button', 'font:inherit;font-size:14px;font-weight:700;border-radius:18px;height:36px;box-sizing:border-box;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border:1.5px solid #1F699E;'
      + (kind === 'ghost' ? 'background:#fff;color:#1F699E;' : kind === 'quiet' ? 'background:#fff;color:#2F3D4F;border-color:#DDE4EE;' : 'background:#1F699E;color:#fff;'), label);
    b.type = 'button';
    return b;
  }
  function smallPill(b) {
    b.style.fontSize = '13.5px';
    b.style.padding = '0 16px';
    b.style.border = '1.5px solid ' + (b.style.borderColor || '#B5D3EA');
    b.style.lineHeight = '1.4';
    b.style.borderRadius = '16px';
    b.style.height = '32px'; b.style.boxSizing = 'border-box'; b.style.display = 'inline-flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center';
    return b;
  }
  function scrollKit(box) {
    box.style.maxHeight = 'none';
    box.style.minHeight = '0';
    box.style.overscrollBehavior = 'contain';
    box.style.overflowAnchor = 'none';
    box.style.webkitOverflowScrolling = 'touch';
    var wrap = el('div', 'position:relative;');
    box.parentNode.insertBefore(wrap, box);
    wrap.appendChild(box);
    var pill = el('button', 'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:none;font:inherit;font-size:13.5px;font-weight:700;background:#1F699E;color:#fff;border:0;border-radius:16px;padding:0 16px;height:32px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.22);', 'Latest messages');
    pill.type = 'button';
    wrap.appendChild(pill);
    var kit = {
      near: function () { return box.scrollHeight - box.scrollTop - box.clientHeight < 80; },
      bottom: function () { box._hand = false; box.scrollTop = box.scrollHeight; pill.style.display = 'none'; },
      pill: function () { pill.style.display = 'block'; }
    };
    pill.onclick = function () { box._stuck = true; kit.bottom(); };
    var hand = function () { box._hand = true; };
    ['touchmove', 'wheel', 'mousedown', 'keydown'].forEach(function (n) { box.addEventListener(n, hand, { passive: true }); });
    box.addEventListener('scroll', function () {
      if (box._hand) box._stuck = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
      if (kit.near()) pill.style.display = 'none';
    }, { passive: true });
    box.addEventListener('load', function () { if (box._stuck) kit.bottom(); }, true);
    try {
      if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { if (box._stuck !== false && (box._stuck || kit.near())) kit.bottom(); });
    } catch (e) {}
    return kit;
  }
  function fitChat(host, list) {
    if (!document.getElementById('cw-chatlist-style')) {
      var css = el('style', null, '.cw-chatlist>:first-child{margin-top:auto;}');
      css.id = 'cw-chatlist-style';
      document.head.appendChild(css);
    }
    list.classList.add('cw-chatlist');
    var moved = false, opened = false, ro = null, plain = 0;
    var events = ['wheel', 'touchstart', 'mousedown', 'keydown'];
    var touched = function () { moved = true; };
    var page = function () { return host.closest ? host.closest('.wrap') : null; };
    var topBar = function () {
      var t = document.getElementById('cw-topbar');
      return t && window.getComputedStyle(t).display !== 'none' ? t.getBoundingClientRect().height : 0;
    };
    function fit() {
      if (!list.isConnected) { stop(); return; }
      if (!list.offsetParent) return;
      var wrap = page();
      if (wrap && wrap.style.paddingBottom !== '8px') wrap.style.paddingBottom = '8px';
      var vv = window.visualViewport;
      var vh = vv ? vv.height : window.innerHeight;
      var hr = host.getBoundingClientRect(), lr = list.getBoundingClientRect();
      var inside = hr.bottom - lr.bottom, below = inside;
      var back = host.nextElementSibling;
      if (back && back.classList.contains('backrow')) below += back.getBoundingClientRect().bottom - hr.bottom;
      var above = lr.top - hr.top;
      plain = vh - (hr.top + window.pageYOffset) - above - below - 8;
      var room = vh - topBar() - above - 16;
      var tall = plain >= 360 ? plain : (room - below >= 200 ? room - below : room - inside);
      if (window.innerWidth >= 900) tall -= 0.25 * (above + tall + inside);
      var h = Math.max(120, Math.floor(tall)) + 'px';
      if (list.style.height === h) return;
      var near = list._stuck !== false && (list._stuck || list.scrollHeight - list.scrollTop - list.clientHeight < 80);
      list.style.height = h;
      if (near) list.scrollTop = list.scrollHeight;
    }
    function stop() {
      if (ro) { ro.disconnect(); ro = null; }
      window.removeEventListener('resize', fit);
      if (window.visualViewport) window.visualViewport.removeEventListener('resize', fit);
      events.forEach(function (n) { window.removeEventListener(n, touched, true); });
      var wrap = page();
      if (wrap && !document.querySelector('.cw-chatlist')) wrap.style.paddingBottom = '';
    }
    window.addEventListener('resize', fit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
    events.forEach(function (n) { window.addEventListener(n, touched, true); });
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { fit(); }); ro.observe(host); ro.observe(document.body); }
    return {
      open: function () {
        if (opened) return;
        opened = true;
        setTimeout(function () {
          fit();
          list.scrollTop = list.scrollHeight;
          if (moved || !list.offsetParent || plain >= 360) return;
          var r = host.getBoundingClientRect(), vv = window.visualViewport;
          window.scrollTo(0, Math.max(0, r.top + window.pageYOffset - topBar() - 8, r.bottom + window.pageYOffset - (vv ? vv.height : window.innerHeight) + 4));
        }, 0);
      }
    };
  }
  function searchBar(host, anchor, listEl, hint) {
    var wrap = el('div', 'margin:0 0 10px;');
    var inp = el('input', 'width:100%;box-sizing:border-box;font:inherit;font-size:14.5px;color:#1A2E42;background:#fff;-webkit-appearance:none;appearance:none;border:1.5px solid #DDE4EE;border-radius:8px;padding:8px 14px;');
    inp.type = 'search'; inp.placeholder = 'Search these messages'; inp.setAttribute('aria-label', 'Search these messages');
    inp.autocomplete = 'off';
    var cnt = el('div', 'font-size:12.5px;color:#2F3D4F;margin:5px 4px 0;min-height:16px;', '');
    wrap.appendChild(inp); wrap.appendChild(cnt);
    host.insertBefore(wrap, anchor);
    var hasRows = function () { return Array.prototype.some.call(listEl.children, function (r) { return r.getAttribute && r.getAttribute('data-q') != null; }); };
    var syncShow = function () { wrap.style.display = hasRows() ? '' : 'none'; };
    syncShow();
    try { new MutationObserver(syncShow).observe(listEl, { childList: true }); } catch (e) {}
    var api2 = {
      apply: function () {
        var q = String(inp.value || '').trim().toLowerCase(), n = 0, shown = 0;
        Array.prototype.forEach.call(listEl.children, function (r) {
          var t = r.getAttribute && r.getAttribute('data-q');
          if (t == null) return;
          n += 1;
          var hit = !q || t.indexOf(q) > -1;
          if (r._shown === undefined) r._shown = r.style.display;
          r.style.display = hit ? r._shown : 'none';
          if (hit) shown += 1;
        });
        cnt.textContent = q ? (shown ? shown + (shown === 1 ? ' message matches' : ' messages match') + (hint ? '. ' + hint : '') : 'No messages match' + (hint ? '. ' + hint : '')) : '';
      },
      q: function () { return String(inp.value || '').trim(); }
    };
    inp.addEventListener('input', api2.apply);
    return api2;
  }
  function linkify(node, text) {
    var t = String(text == null ? '' : text), re = /https?:\/\/[^\s<>"']+/g, last = 0, m;
    while ((m = re.exec(t)) !== null) {
      var url = m[0], trail = '';
      var tm = url.match(/[.,;:!?)\]]+$/);
      if (tm) { trail = tm[0]; url = url.slice(0, url.length - trail.length); }
      if (m.index > last) node.appendChild(document.createTextNode(t.slice(last, m.index)));
      if (url.length > 8) {
        var a = document.createElement('a');
        a.href = url; a.textContent = url; a.rel = 'noopener noreferrer';
        a.setAttribute('style', 'color:#1F699E;text-decoration:none;');
        node.appendChild(a);
      } else node.appendChild(document.createTextNode(url));
      if (trail) node.appendChild(document.createTextNode(trail));
      last = m.index + m[0].length;
    }
    if (last < t.length) node.appendChild(document.createTextNode(t.slice(last)));
    return node;
  }
  function photoOk(u) {
    var v = String(u || '');
    if (v.length >= 400) return false;
    return v.indexOf('https://cw-photos.jessieupp.workers.dev/') === 0
      || /^https:\/\/storage\.googleapis\.com\/glide-prod\.appspot\.com\/uploads-v2\/[A-Za-z0-9_-]+\/pub\/[^\s"'<>]+$/.test(v);
  }
  function photoCircle(src, size, who) {
    var c = el('div', 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex:none;overflow:hidden;background:linear-gradient(135deg,#C9DFF3,#7FB6E2);');
    if (who) { c.setAttribute('data-cw-on', who); onlineWatch(); }
    if (src && photoOk(src)) {
      var im = document.createElement('img');
      im.alt = ''; im.width = size; im.height = size; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
      im.setAttribute('style', 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;object-fit:cover;display:block;');
      im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
      c.appendChild(im); im.src = src;
    }
    return c;
  }
  var onlineOn = false;
  function onlineWatch() {
    if (onlineOn || !ctx || !ctx.meId) return;
    onlineOn = true;
    var go = function () {
      if (!window.cwOnlineStatus) return;
      window.cwOnlineStatus.watch(ctx.meId, function () {
        return Array.prototype.slice.call(document.querySelectorAll('[data-cw-on]')).map(function (n) {
          var v = n.getAttribute('data-cw-on');
          return v === 'me' ? { holder: n, mine: true } : { holder: n, code: v };
        });
      });
    };
    if (window.cwOnlineStatus) { go(); return; }
    var sc = document.createElement('script');
    sc.src = '/nav/online-status.js?v=2'; sc.onload = go;
    document.head.appendChild(sc);
  }
  function waitPill(text) {
    var p = document.createElement('span');
    p.className = 'cw-loading';
    p.textContent = text;
    return p;
  }
  function say(where, text, bad) {
    where.textContent = text || '';
    where.style.color = bad ? '#7A2410' : '#1E6B3A';
  }
  function when(at) {
    try {
      var d = new Date(at), now = new Date();
      if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) { return ''; }
  }
  function skey() { return 'cw-msg-session-' + String(ctx.meId || ''); }
  function keptSession() {
    try {
      var s = sessionStorage.getItem(skey()) || '';
      var exp = parseInt(s.split('.')[1] || '0', 10);
      if (s && exp > Date.now() + 60000) return s;
    } catch (e) {}
    return '';
  }
  function api(path, opts) {
    opts = opts || {};
    var h = { 'Content-Type': 'application/json' };
    if (session) h['x-msg-session'] = session;
    var used = session;
    return fetch(API + path, { method: opts.body ? 'POST' : 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().then(function (d) { d._http = r.status; d._used = used; return d; }); });
  }
  function token() { return devAs || (ctx.token ? ctx.token() : ''); }
  var SESSION_WAIT = 60000, starting = null, refusedToken = null, refusedAt = 0, renewedAt = 0;
  function start() {
    session = keptSession();
    if (session) { me = session.split('.')[0]; return Promise.resolve(true); }
    if (starting) return starting;
    var t = token();
    if (refusedToken === t && Date.now() - refusedAt < SESSION_WAIT) return Promise.resolve(false);
    starting = api('/session', { body: { id: ctx.meId, token: t } }).then(function (d) {
      starting = null;
      if (!d || d.status !== 'ok') { refusedToken = t; refusedAt = Date.now(); return false; }
      session = d.session; me = d.me;
      try { sessionStorage.setItem(skey(), session); } catch (e) {}
      return true;
    }, function (e) { starting = null; throw e; });
    return starting;
  }
  function again(d) {
    if (d && d._http === 401 && d.code === 'session') {
      var now = keptSession();
      if (starting || (now && now !== d._used)) return true;
      try { sessionStorage.removeItem(skey()); } catch (e) {}
      session = '';
      if (Date.now() - renewedAt < SESSION_WAIT) return false;
      renewedAt = Date.now();
      return true;
    }
    return false;
  }

  function people() {
    var g = ctx.group() || {}, list = ctx.people() || [];
    var hosts = {};
    [].concat(g.hostCodes || [], g.coHostCodes || []).forEach(function (c) { if (c) hosts[String(c)] = 1; });
    var out = [];
    list.forEach(function (p) {
      var c = String(p.code || '');
      if (!c || c === me) return;
      var isHost = !!hosts[c];
      out.push({ code: c, name: p.name || p.first || 'Someone', host: isHost });
    });
    out.sort(function (a, b) { return (b.host - a.host) || a.name.localeCompare(b.name); });
    return out;
  }

  function allTab(on) {
    var a = document.getElementById('all-tab');
    if (a) a.hidden = !on;
  }

  var view = '', listShown = 10, listQuery = '', picking = false, wantPick = false, listThreads = [], myPeople = null;
  var BUBBLE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right:7px;"><path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="M8 9h8M8 13h5"/></svg>';
  var ENTER = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5A6878" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;"><path d="M20 5v7a3 3 0 0 1-3 3H5"/><path d="M9 11l-4 4 4 4"/></svg>';

  function newChatBtn() {
    var b = smallPill(btn(''));
    b.style.borderRadius = '8px';
    b.innerHTML = BUBBLE + '<span>New chat</span>';
    return b;
  }
  function onMsgPage() {
    if (!document.getElementById('msg-tabs') || ctx.groupId) return false;
    try { return !new URLSearchParams(location.search).get('group'); } catch (e) { return true; }
  }
  function searchField(words) {
    var wrap = el('div', 'flex:1 1 150px;min-width:0;display:flex;align-items:center;gap:6px;border:1.5px solid #DDE4EE;border-radius:8px;background:#fff;padding:0 10px 0 14px;height:38px;box-sizing:border-box;');
    var inp = el('input', 'flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:#1A2E42;');
    inp.type = 'search'; inp.placeholder = '\uD83D\uDD0D ' + words; inp.setAttribute('aria-label', words); inp.autocomplete = 'off';
    var mark = el('span', 'display:flex;');
    mark.innerHTML = ENTER;
    wrap.appendChild(inp); wrap.appendChild(mark);
    return { wrap: wrap, inp: inp };
  }
  function paintRows(list) {
    var q = listQuery.trim().toLowerCase(), hits = 0;
    Array.prototype.forEach.call(list.children, function (row) {
      var name = row.getAttribute && row.getAttribute('data-name');
      if (name == null) return;
      var hit = !q || name.indexOf(q) > -1;
      if (hit) hits++;
      row.style.display = hit && hits <= listShown ? 'flex' : 'none';
    });
    var few = document.querySelectorAll ? document.querySelectorAll('#sc-list a') : [];
    Array.prototype.forEach.call(few, function (a) { a.style.display = !q || String(a.textContent || '').toLowerCase().indexOf(q) > -1 ? 'flex' : 'none'; });
    var more = document.getElementById('msg-more');
    if (more) {
      more.hidden = picking || hits <= listShown;
      more.onclick = function () { listShown += 10; paintRows(list); };
    }
  }

  function idKey(v) { return String(v || '').split('.').join('').toLowerCase(); }
  function peopleFrom(contacts, tabs) {
    var seen = {}, out = [];
    [contacts, tabs && tabs.fpMatched, tabs && tabs.connected].forEach(function (rows, i) {
      (Array.isArray(rows) ? rows : []).forEach(function (c) {
        var code = String((c && c.person) || '').toLowerCase(), name = String((c && c.name) || '').trim();
        if (!code || seen[code]) return;
        if (i === 0 && c.archived) { seen[code] = 1; return; }
        if (!name || code === String(me).toLowerCase()) return;
        seen[code] = 1;
        out.push({ code: code, name: name, photo: String(c.photo || '') });
      });
    });
    out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  }
  function savedPeople() {
    try {
      var o = JSON.parse(localStorage.getItem('cw-rms-bm-last') || 'null');
      if (!o || !o.ct || idKey(o.who) !== idKey(ctx.meId) || !(Date.now() - o.ct.at < 86400000)) return null;
      return peopleFrom(o.ct.contacts, o.ct.tabs);
    } catch (e) { return null; }
  }
  function loadPeople() {
    var url = 'https://cw-api-gate.jessieupp.workers.dev?action=getContacts&withMatched=1&appearId=' + encodeURIComponent(ctx.meId) + '&meToken=' + encodeURIComponent(token()) + '&t=' + Date.now();
    return fetch(url, { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !Array.isArray(d.contacts)) throw new Error('people');
      return peopleFrom(d.contacts, d.tabs);
    });
  }
  function pickPerson(p) {
    picking = false;
    var t = listThreads.filter(function (x) { return x.other && String(x.other.code || '').toLowerCase() === p.code; })[0];
    if (t) { drawThread(t.id); return; }
    try { sessionStorage.setItem('cw-chat-name', JSON.stringify({ code: p.code, name: p.name })); } catch (e) {}
    drawNew(p.code);
  }
  function startPick(head) {
    picking = true;
    while (head.children.length > 1) head.removeChild(head.children[head.children.length - 1]);
    var more = document.getElementById('msg-more');
    if (more) more.hidden = true;
    var f = searchField('Search my people');
    head.appendChild(f.wrap);
    var results = el('div', 'display:none;border:1.5px solid #DDE4EE;border-radius:12px;background:#fff;max-height:280px;overflow:auto;margin:-4px 0 12px;');
    var status = el('div', 'margin-bottom:10px;');
    box.insertBefore(results, head.nextSibling);
    box.insertBefore(status, results);
    var rows = myPeople || savedPeople() || [], hits = [], loading = !myPeople;
    function suggest() {
      var q = f.inp.value.trim().toLowerCase();
      results.innerHTML = '';
      hits = q ? rows.filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1; }).slice(0, 20) : [];
      results.style.display = hits.length ? 'block' : 'none';
      hits.forEach(function (p) {
        var r = el('button', 'display:flex;width:100%;gap:10px;align-items:center;border:0;background:none;font:inherit;font-size:15px;color:#1A2E42;text-align:left;padding:8px 14px;cursor:pointer;');
        r.type = 'button';
        r.appendChild(photoCircle(p.photo, 30, p.code));
        r.appendChild(el('span', 'flex:1;', p.name));
        r.onclick = function () { pickPerson(p); };
        results.appendChild(r);
      });
    }
    f.inp.addEventListener('input', suggest);
    f.inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && hits.length) { ev.preventDefault(); pickPerson(hits[0]); } });
    f.inp.focus();
    if (loading) {
      status.appendChild(waitPill('Updating...'));
      loadPeople().then(function (got) { myPeople = got; rows = got; status.innerHTML = ''; suggest(); })
        .catch(function () { status.innerHTML = ''; if (!rows.length) say(status, 'That did not load. Try again.', true); });
    }
  }

  function chatCrumbs(name) {
    var cr = document.getElementById('crumbs');
    if (!cr || !onMsgPage()) return;
    if (!cr._was) cr._was = { html: cr.innerHTML, show: cr.style.display };
    cr.innerHTML = '';
    var a = document.createElement('a');
    a.href = '/messages/'; a.textContent = 'All chats';
    a.onclick = function (ev) { ev.preventDefault(); drawList(); };
    cr.appendChild(a);
    if (name) { cr.appendChild(document.createTextNode(' / ')); cr.appendChild(el('span', 'font-weight:800;', name)); }
    cr.style.display = '';
  }
  function chatCrumbsOff() {
    var cr = document.getElementById('crumbs');
    if (!cr || !cr._was) return;
    cr.innerHTML = cr._was.html; cr.style.display = cr._was.show; cr._was = null;
  }
  function frame(title) {
    chatCrumbsOff();
    view = 'other'; picking = false;
    var more = document.getElementById('msg-more');
    if (more) more.hidden = true;
    allTab(true);
    box.innerHTML = '';
    var head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;');
    if (title === 'Messages') {
      head.appendChild(el('div', 'font-size:17px;font-weight:800;color:#1A2E42;', title));
    } else head.appendChild(el('div', 'font-size:17px;font-weight:800;color:#1A2E42;', title));
    box.appendChild(head);
    return head;
  }

  function allPill(head, go) {
    if (document.getElementById('msg-tabs')) return;
    var b = smallPill(btn('All messages', 'quiet'));
    b.onclick = go;
    head.appendChild(b);
    return b;
  }

  function drawList() {
    stopPoll();
    openId = '';
    var gF = '';
    try { gF = (!ctx.groupId && new URLSearchParams(location.search).get('group')) || ''; } catch (e) {}
    var head = frame(gF ? 'Direct messages' : 'Messages');
    var ppl = people();
    var main = onMsgPage();
    view = 'list';
    if (gF) {
      allPill(head, function () { window.location.href = 'https://2appear.network/messages/'; });
    }
    allTab(!!gF);
    if (ppl.length && gF && !drawList._asked && /[?&]new=1/.test(location.search)) { drawList._asked = true; drawNew(); return; }
    var find = null;
    if (main) {
      find = searchField('Search chats');
      find.wrap.style.height = '32px'; find.wrap.style.borderRadius = '8px';
      find.inp.value = listQuery;
      head.appendChild(find.wrap);
      var chatB = newChatBtn();
      chatB.onclick = function () { startPick(head); };
      head.appendChild(chatB);
    } else if (!ppl.length && !gF && !ctx.groupId) {
      var chooseB = newChatBtn();
      chooseB.onclick = function () { drawGroupChoose(); };
      head.appendChild(chooseB);
    }
    if (ppl.length) {
      var nb = ppl.length === 1 || ppl.every(function (p) { return p.host; }) ? smallPill(btn('Message the host')) : newChatBtn();
      nb.onclick = function () { drawNew(); };
      head.appendChild(nb);
    }
    var list = el('div', 'display:flex;flex-direction:column;gap:0;');
    var wait = el('div', 'font-size:14px;color:#2F3D4F;', 'Looking for your messages…');
    box.appendChild(wait);
    box.appendChild(list);
    if (find) find.inp.addEventListener('input', function () { listQuery = find.inp.value; listShown = 10; paintRows(list); });
    if (main && wantPick) { wantPick = false; startPick(head); }
    api('/threads' + (gF ? '?group=' + encodeURIComponent(gF) : '')).then(function (d) {
      if (again(d)) return start().then(drawList);
      if (!d || d.status !== 'ok') { say(wait, 'Your messages did not load. Reload the page to try again.', true); return; }
      wait.remove();
      var ts = d.threads || [];
      listThreads = ts;
      tile(ts.reduce(function (n, t) { return n + (t.unread || 0); }, 0));
      var needPhoto = ts.filter(function (t) { return t.other && !t.other.photo && t.id; }).slice(0, 5);
      if (needPhoto.length && !drawList._warmed) {
        drawList._warmed = true;
        needPhoto.reduce(function (p, t) {
          return p.then(function () { return api('/warm', { body: { threadId: t.id, id: ctx.meId, token: token() } }).catch(function () {}); });
        }, Promise.resolve()).then(function () {
          setTimeout(function () { if (!openId && view === 'list' && !picking && !listQuery) drawList(); }, 4000);
        });
      }
      if (!ts.length) {
        list.appendChild(el('div', 'font-size:14px;color:#2F3D4F;line-height:1.5;', (gF ? 'No messages with people in this group yet.' : 'No messages yet.')
          + (ppl.length ? ' Start one above.' : '')));
        return;
      }
      list.style.gap = '10px';
      ts.forEach(function (t) {
        var asking = t.status === 'request' && !t.iStarted;
        var base = 'display:flex;gap:14px;align-items:center;padding:14px 16px;border:1.5px solid #DDE4EE;border-radius:14px;background:#fff;cursor:pointer;transition:border-color .12s,background .12s,box-shadow .12s;';
        var row = el('div', base + (t.unread ? 'border-color:#B5D3EA;background:#F7FBFF;' : ''));
        row.setAttribute('role', 'button'); row.tabIndex = 0;
        var on = function () { row.style.borderColor = '#1F699E'; row.style.background = '#F7FBFF'; row.style.boxShadow = '0 2px 10px rgba(31,105,158,.14)'; };
        var off = function () { row.style.borderColor = t.unread ? '#B5D3EA' : '#DDE4EE'; row.style.background = t.unread ? '#F7FBFF' : '#fff'; row.style.boxShadow = 'none'; };
        row.addEventListener('mouseenter', on); row.addEventListener('mouseleave', off);
        row.addEventListener('focus', on); row.addEventListener('blur', off);
        var nm = t.other.name || 'Someone';
        row.setAttribute('data-name', nm.toLowerCase());
        row.appendChild(photoCircle(t.other.photo, 44, t.other.code || ''));
        var txt = el('div', 'flex:1;min-width:0;');
        var top = el('div', 'display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;');
        top.appendChild(el('b', 'font-size:16px;color:#1A2E42;' + (t.unread ? '' : 'font-weight:700;'), nm));
        if (t.last) top.appendChild(el('span', 'font-size:12.5px;color:#6B7A8D;margin-left:auto;', when(t.last.at)));
        txt.appendChild(top);
        var line = asking ? 'Wants to message you' : (t.status === 'request' ? 'Waiting for them to accept' : (t.status === 'pending' ? 'Delivering\u2026' : (t.status === 'refused' ? 'Did not go through' : (t.status === 'closed' ? 'Closed' : ''))));
        var prev = t.last ? (t.last.mine ? 'You: ' : '') + t.last.body : '';
        txt.appendChild(el('div', 'font-size:14px;margin-top:2px;color:' + (t.unread ? '#1A2E42' : '#2F3D4F') + ';font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', line ? line + (prev && asking ? ': ' + prev : '') : prev));
        row.appendChild(txt);
        if (t.unread) row.appendChild(el('span', 'min-width:22px;height:22px;border-radius:11px;background:#1F699E;color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0 6px;flex:none;', String(t.unread > 99 ? '99+' : t.unread)));
        row.appendChild(el('span', 'font-size:22px;line-height:1;color:#7FB6E2;flex:none;', '\u203a'));
        var openIt = function () { drawThread(t.id); };
        row.onclick = openIt;
        row.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openIt(); } });
        list.appendChild(row);
      });
      if (main) paintRows(list);
    }).catch(function () { say(wait, 'Your messages did not load. Reload the page to try again.', true); });
  }

  function drawGroupChoose() {
    stopPoll();
    var head = frame('Which group?');
    allPill(head, drawList);
    var wait = el('div', 'font-size:14px;color:#2F3D4F;', 'Looking for your groups\u2026');
    box.appendChild(wait);
    var find = el('input', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;color:#1A2E42;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 14px;margin:2px 0 10px;');
    find.type = 'search'; find.placeholder = 'Find your group'; find.setAttribute('aria-label', 'Find your group'); find.autocomplete = 'off';
    box.appendChild(find);
    var list = el('div', 'display:flex;flex-direction:column;gap:10px;margin-top:6px;');
    box.appendChild(list);
    find.addEventListener('input', function () {
      var q = find.value.trim().toLowerCase();
      Array.prototype.forEach.call(list.children, function (r) { r.style.display = (!q || (r.textContent || '').toLowerCase().indexOf(q) > -1) ? '' : 'none'; });
    });
    fetch('https://cw-api-gate.jessieupp.workers.dev?action=getMyGroups&appearId=' + encodeURIComponent(ctx.meId))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        wait.remove();
        var gs = (d && Array.isArray(d.groups)) ? d.groups : null;
        if (!gs) { box.appendChild(el('div', 'font-size:14px;color:#7A2410;', 'Your groups did not load. Reload the page to try again.')); return; }
        if (!gs.length) { box.appendChild(el('div', 'font-size:14px;color:#2F3D4F;', 'You are not in a group yet.')); return; }
        gs.forEach(function (g) {
          var r = el('div', 'padding:12px 16px;border:1.5px solid #DDE4EE;border-radius:14px;background:#fff;cursor:pointer;font-size:16px;font-weight:700;color:#1A2E42;', g.name || 'Group');
          r.setAttribute('role', 'link'); r.tabIndex = 0;
          var go = function () { window.location.href = 'https://2appear.network/messages/?group=' + encodeURIComponent(g.groupId || g.id || '') + '&new=1'; };
          r.onclick = go;
          r.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
          list.appendChild(r);
        });
      }).catch(function () { wait.remove(); box.appendChild(el('div', 'font-size:14px;color:#7A2410;', 'Your groups did not load. Reload the page to try again.')); });
  }

  function chatName(pick) {
    try {
      var o = JSON.parse(sessionStorage.getItem('cw-chat-name') || 'null');
      return o && pick && String(o.code || '').toLowerCase() === String(pick).toLowerCase() ? String(o.name || '').trim() : '';
    } catch (e) { return ''; }
  }
  var askLoading = null;
  function loadAsk() {
    if (window.cwSendChat && window.cwSendChat.request) return Promise.resolve();
    if (askLoading) return askLoading;
    askLoading = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = '/nav/send-a-chat.js?v=14';
      s.onload = function () { ok(); };
      s.onerror = function () { askLoading = null; s.remove(); no(new Error('load')); };
      document.head.appendChild(s);
    });
    return askLoading;
  }

  function drawNew(pick) {
    stopPoll();
    var head = frame('New message');
    allPill(head, drawList);
    var ppl = people();
    var lab = el('div', 'font-size:16px;font-weight:700;color:#1A2E42;margin:4px 0 6px;', 'To');
    box.appendChild(lab);
    var chosen = null, asking = false;
    var field = el('div', 'position:relative;');
    var inp = el('input', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:10px 14px;border:1.5px solid #DDE4EE;border-radius:12px;background:#fff;color:#1A2E42;');
    inp.type = 'text'; inp.id = 'msg-to'; inp.placeholder = 'Type a name'; inp.autocomplete = 'off';
    var chip = el('div', 'display:none;align-items:center;gap:8px;padding:8px 14px;border:1.5px solid #1F699E;background:#E6F1FB;border-radius:12px;font-size:15px;font-weight:700;color:#1A2E42;');
    var list = el('div', 'display:none;position:absolute;left:0;right:0;top:100%;margin-top:4px;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;box-shadow:0 6px 18px rgba(26,46,66,.12);max-height:240px;overflow:auto;z-index:5;');
    field.appendChild(inp); field.appendChild(chip); field.appendChild(list);
    box.appendChild(field);
    var reqLine = el('div', 'display:none;font-size:13px;color:#6B7A8D;margin-top:6px;line-height:1.45;');
    var gr = ctx.group() || {}, iHost = [].concat(gr.hostCodes || [], gr.coHostCodes || []).map(String).indexOf(String(me)) > -1;
    function fitLine() {
      var t = !chosen ? '' : !asking && chosen.host ? 'A host sees it straight away.' : !asking && iHost ? '' : 'They see it as a request first and choose whether to reply.';
      reqLine.textContent = t; reqLine.style.display = t ? 'block' : 'none';
    }
    function askPaint() {
      if (!send) return;
      send.textContent = asking ? 'Send a request' : 'Send';
      ta.maxLength = asking ? 300 : 2000;
      count.style.display = asking ? '' : 'none';
      count.textContent = ta.value.length + ' / 300';
    }
    function choose(p, ask) {
      chosen = p; asking = !!ask; fitLine(); askPaint();
      if (asking) loadAsk().catch(function () {}); inp.style.display = 'none'; list.style.display = 'none';
      chip.style.display = 'flex'; chip.innerHTML = '';
      chip.appendChild(el('span', 'flex:1;', p.name + (p.host ? ' (host)' : '')));
      var x = el('button', 'font:inherit;font-size:14px;font-weight:700;border:0;background:none;color:#1F699E;cursor:pointer;', 'Change');
      x.type = 'button';
      x.onclick = function () { if (onMsgPage() && !people().length) { wantPick = true; drawList(); return; } chosen = null; asking = false; fitLine(); askPaint(); chip.style.display = 'none'; inp.style.display = ''; inp.value = ''; inp.focus(); };
      chip.appendChild(x);
      if (!asking) { try { api('/precheck', { body: { id: ctx.meId, token: token(), to: p.code } }).catch(function () {}); } catch (e) {} }
      setTimeout(function () { if (ta) ta.focus(); }, 0);
    }
    function suggest() {
      var q = inp.value.trim().toLowerCase();
      list.innerHTML = '';
      if (!q) { list.style.display = 'none'; return; }
      var hits = ppl.filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1; }).slice(0, 8);
      if (!hits.length) {
        list.appendChild(el('div', 'padding:10px 14px;font-size:14px;color:#6B7A8D;', 'No one in this group matches that name.'));
      } else {
        hits.forEach(function (p) {
          var r = el('div', 'padding:10px 14px;font-size:15px;color:#1A2E42;cursor:pointer;', p.name + (p.host ? ' (host)' : ''));
          r.onmousedown = function (ev) { ev.preventDefault(); choose(p); };
          r.ontouchstart = function () { choose(p); };
          list.appendChild(r);
        });
      }
      list.style.display = 'block';
    }
    inp.addEventListener('input', suggest);
    inp.addEventListener('blur', function () { setTimeout(function () { list.style.display = 'none'; }, 150); });
    var exact = pick && ppl.filter(function (p) { return p.code === pick; })[0];
    if (exact) choose(exact);
    else if (pick) {
      field.style.display = 'none'; lab.style.display = 'none';
      var wp = el('div', 'margin:6px 0 12px;');
      wp.appendChild(waitPill('Opening your conversation\u2026'));
      box.insertBefore(wp, field);
      api('/who', { body: { id: ctx.meId, token: token(), to: pick, event: (function(){ try { return String(new URLSearchParams(location.search).get('event') || '').slice(0, 64); } catch (e) { return ''; } })() } }).then(function (d) {
        if (again(d)) return start().then(function () { drawNew(pick); });
        wp.remove();
        if (d && d.status === 'ok' && d.allowed && d.threadId) { drawThread(d.threadId); return; }
        field.style.display = ''; lab.style.display = ''; send.style.display = '';
        if (d && d.status === 'ok' && d.allowed && d.name) { choose({ code: d.code || pick, name: d.name, host: d.role === 'host' || d.role === 'cohost' }); }
        else if (d && d.status === 'ok' && !d.allowed && pick !== me && chatName(pick)) { choose({ code: pick, name: chatName(pick) }, true); }
        else say(note, 'You can message people you share a group with who are taking messages.', true);
      }).catch(function () { wp.remove(); field.style.display = ''; lab.style.display = ''; send.style.display = ''; say(note, 'That did not load. Reload the page to try again.', true); });
    }
    var ta = el('textarea', 'width:100%;box-sizing:border-box;margin-top:12px;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 12px;min-height:110px;resize:vertical;');
    ta.placeholder = 'Say hello, and what you would like to talk about';
    ta.maxLength = 2000;
    var _ol1 = takeOfferLine(); if (_ol1) ta.value = _ol1;
    box.appendChild(ta);
    var count = el('div', 'display:none;text-align:right;font-size:12px;color:#5A6878;margin-top:4px;');
    ta.addEventListener('input', function () { count.textContent = ta.value.length + ' / 300'; });
    box.appendChild(count);
    box.appendChild(reqLine);
    var bar = el('div', 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:flex-end;margin-top:10px;');
    var send = btn('Send');
    typing(ta, send);
    var note = el('span', 'font-size:14px;font-weight:700;');
    bar.appendChild(note); bar.appendChild(send);
    box.appendChild(bar);
    if (pick && !exact) send.style.display = 'none';
    askPaint();
    function sendRequest(text) {
      if (text.length > 300) { ta.focus(); return; }
      var to = chosen, wait = waitPill('Updating...');
      send.style.display = 'none'; bar.appendChild(wait); say(note, '');
      var back2 = function (msg) { wait.remove(); send.style.display = ''; say(note, msg, true); };
      loadAsk().then(function () { return window.cwSendChat.request(to.code, text); }).then(function (x) {
        if (!x || x.status !== 'ok') { back2((x && x.message) || 'That did not send. Try again.'); return; }
        [lab, field, ta, count, reqLine, bar].forEach(function (n) { n.remove(); });
        window.cwSendChat.sent(box, String(to.name).split(/\s+/)[0]);
      }).catch(function () { back2('That did not send. Try again.'); });
    }
    send.onclick = function () {
      var text = ta.value.trim();
      if (!chosen) {
        var q = inp.value.trim().toLowerCase();
        var one = q ? ppl.filter(function (p) { return p.name.toLowerCase() === q; }) : [];
        if (one.length === 1) choose(one[0]); else { say(note, 'Pick who it is for first.', true); inp.focus(); return; }
      }
      if (!text) { say(note, 'Write something first.', true); return; }
      if (asking) { sendRequest(text); return; }
      send.disabled = true; say(note, '');
      var slow = setTimeout(function () { say(note, 'Still sending. The first message can take up to a minute.'); }, 12000);
      api('/start', { body: { id: ctx.meId, token: token(), to: chosen.code, body: text, event: (function(){ try { return String(new URLSearchParams(location.search).get('event') || '').slice(0, 64); } catch (e) { return ''; } })() } }).then(function (d) {
        clearTimeout(slow);
        send.disabled = false;
        if (again(d)) { return start().then(function () { send.onclick(); }); }
        if (!d || d.status !== 'ok') { say(note, (d && d.message) || 'That did not go through. Try again in a moment.', true); return; }
        if (!d.sent && (d.reason === 'off' || d.reason === 'not-in-group' || d.reason === 'not-taking-messages')) { choose(chosen, true); return; }
        if (!d.sent) { say(note, d.message || 'That did not go through.', true); return; }
        drawThread(d.threadId);
      }).catch(function () { clearTimeout(slow); send.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
    };
    (exact ? ta : inp).focus();
  }

  function takeOfferLine() {
    try {
      var t = (new URLSearchParams(location.search).get('to') || '').toLowerCase();
      var o = JSON.parse(sessionStorage.getItem('cw-offer-line') || 'null');
      if (!o) return '';
      sessionStorage.removeItem('cw-offer-line');
      if (!t || String(o.to || '').toLowerCase() !== t || !o.line) return '';
      return String(o.line).slice(0, 2000);
    } catch (e) { return ''; }
  }
  var PICTURE_MS = 24 * 3600 * 1000;
  var PICTURE_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>';
  function pictureLeft(at) {
    var h = Math.ceil((at + PICTURE_MS - Date.now()) / 3600000);
    return h <= 1 ? 'Deletes in less than an hour' : 'Deletes in ' + Math.min(24, h) + ' hours';
  }
  function shrinkPicture(file, done) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onerror = function () { URL.revokeObjectURL(url); done(''); };
    img.onload = function () {
      var side = 1600, quality = 0.82, out = '';
      try {
        for (var i = 0; i < 6; i++) {
          var k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
          var x = c.getContext('2d');
          x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          out = c.toDataURL('image/jpeg', quality);
          if (out.length < 800000) break;
          side = Math.round(side * 0.75); quality = 0.75;
        }
      } catch (e) { out = ''; }
      URL.revokeObjectURL(url);
      done(out.length < 1200000 ? out : '');
    };
    img.src = url;
  }
  function pictureKit(id, bar, note) {
    var ok = false, waiting = null, pending = '', shown = {};
    var pick = el('button', 'flex:none;width:36px;height:36px;margin-bottom:3px;border-radius:50%;border:1.5px solid #B5D3EA;background:#fff;color:#1F699E;display:none;align-items:center;justify-content:center;cursor:pointer;padding:0;');
    pick.type = 'button'; pick.title = 'Add picture'; pick.setAttribute('aria-label', 'Add picture');
    pick.innerHTML = PICTURE_SVG;
    bar.insertBefore(pick, bar.firstChild);
    if (bar.style.flexDirection === 'column') pick.style.alignSelf = 'flex-start';
    var area = el('div', 'margin-top:10px;');
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
    var panel = el('div', '');
    area.appendChild(input); area.appendChild(panel);
    bar.parentNode.insertBefore(area, bar);
    function clear() { pending = ''; panel.innerHTML = ''; input.value = ''; }
    function choose() { input.value = ''; input.click(); }
    function explain() {
      panel.innerHTML = '';
      var card = el('div', 'border:1.5px solid #DDE4EE;border-radius:12px;padding:12px 14px;color:#1A2E42;');
      card.appendChild(el('div', 'font-size:15px;font-weight:800;margin-bottom:4px;', 'Pictures last 24 hours'));
      card.appendChild(el('div', 'font-size:14px;line-height:1.45;margin-bottom:10px;', 'Then they are deleted. Anyone who sees one can still save a copy.'));
      var yes = btn('I understand');
      yes.onclick = function () {
        ok = true;
        panel.innerHTML = '';
        waiting = api('/prefs', { body: { pictureOk: true } }).catch(function () { ok = false; });
        choose();
      };
      card.appendChild(yes);
      panel.appendChild(card);
    }
    pick.onclick = function () {
      say(note, '');
      if (ok) choose();
      else if (panel.firstChild) panel.innerHTML = '';
      else explain();
    };
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      panel.innerHTML = '';
      panel.appendChild(waitPill('Updating...'));
      shrinkPicture(file, function (data) {
        panel.innerHTML = '';
        if (!data) { say(note, 'That picture did not open. Try a JPG or PNG.', true); return; }
        pending = data;
        var card = el('div', 'border:1.5px solid #DDE4EE;border-radius:12px;padding:8px 10px;display:flex;gap:10px;align-items:center;color:#1A2E42;');
        var thumb = el('img', 'width:64px;height:48px;object-fit:cover;border-radius:8px;flex:none;');
        thumb.src = data; thumb.alt = 'Your picture';
        var x = el('button', 'flex:none;width:28px;height:28px;border:0;background:transparent;color:#6B7A8D;font:inherit;font-size:22px;line-height:1;cursor:pointer;padding:0;', '\u00D7');
        x.type = 'button'; x.setAttribute('aria-label', 'Remove picture');
        x.onclick = clear;
        card.appendChild(thumb);
        card.appendChild(el('div', 'flex:1;font-size:14px;', 'This picture is deleted after 24 hours.'));
        card.appendChild(x);
        panel.appendChild(card);
      });
    };
    return {
      show: function (yes, said) { pick.style.display = yes ? 'inline-flex' : 'none'; if (said) ok = true; if (!yes) clear(); },
      data: function () { return pending; },
      waiting: function () { return waiting || Promise.resolve(); },
      explain: function () { ok = false; explain(); },
      clear: clear,
      paint: function (mb, m) {
        if (!m.picture) return;
        var holder = el('div', 'margin-top:6px;');
        mb.appendChild(holder);
        var gone = function () {
          delete shown[m.id];
          holder.innerHTML = '';
          holder.setAttribute('style', 'font-size:13px;font-style:italic;color:#6B7A8D;margin-top:4px;');
          holder.textContent = 'Picture deleted after 24 hours';
        };
        if (m.picture !== 'live' || Date.now() - m.at >= PICTURE_MS) { gone(); return; }
        var put = function (img) {
          holder.innerHTML = '';
          holder.appendChild(img);
          holder.appendChild(el('div', 'font-size:12px;color:#6B7A8D;margin-top:4px;', pictureLeft(m.at)));
        };
        if (shown[m.id]) { put(shown[m.id]); return; }
        holder.appendChild(waitPill('Updating...'));
        api('/thread/picture?id=' + encodeURIComponent(id) + '&message=' + encodeURIComponent(m.id)).then(function (d) {
          if (d && d.status === 'ok') {
            var img = el('img', 'display:block;max-width:min(100%,320px);max-height:320px;border-radius:10px;');
            img.alt = 'Picture'; img.src = 'data:image/jpeg;base64,' + d.data;
            shown[m.id] = img; put(img);
          }
          else if (d && d.status === 'gone') gone();
          else holder.textContent = 'This picture did not load.';
        }).catch(function () { holder.textContent = 'This picture did not load.'; });
      }
    };
  }

  function drawThread(id) {
    openId = id;
    try { api('/warm', { body: { threadId: id, id: ctx.meId, token: token() } }).catch(function () {}); } catch (e) {}
    var head = frame('Messages');
    allTab(false);
    chatCrumbs('');
    var back = allPill(head, drawList);
    var curName = '', curDrawn = '', sharedLoaded = false;
    var sub = el('div', 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px;color:#1A2E42;margin:0;', '');
    if (head.firstChild) head.removeChild(head.firstChild);
    head.insertBefore(sub, head.firstChild);
    var rightSide = el('div', 'display:flex;align-items:center;gap:10px;flex:none;');
    var gl = null;
    Array.prototype.slice.call(head.children).forEach(function (c) { if (c !== sub && c !== back) gl = c; });
    if (back) rightSide.appendChild(back);
    if (gl) { gl.style.marginLeft = '0'; gl.style.order = '0'; rightSide.appendChild(gl); }
    head.appendChild(rightSide);
    sub.style.flex = '1'; sub.style.minWidth = '0';
    rightSide.style.marginLeft = 'auto'; rightSide.style.alignSelf = 'flex-start';
    var keys = window.cwMessageKeys;
    var rc = null, rcRow = null, gearBox = null, rcVer = 0, rcBusy = false, rcName = 'them', rcStatus = '', askDrawn = false;
    if (keys) {
      rcRow = keys.row();
      rcRow.node.style.display = 'none';
      gearBox = enterGear(rcRow.node);
      gearBox.showFirst(false);
      rightSide.appendChild(gearBox);
      rcRow.sw.onclick = function () { if (rc) setReceipts(!rc.on, false); };
    }
    var stopped = false, actName = 'them', actBox = null, stopB = null;
    if (gearBox) {
      actBox = el('div', 'display:none;border-top:1.5px solid #DDE4EE;margin:10px -12px 0;padding:10px 12px 0;');
      var actRow = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
      var actAsk = el('div', 'font-size:13.5px;color:#1A2E42;line-height:1.45;');
      stopB = btn('Stop messages', 'quiet');
      var delB = btn('Delete chat', 'quiet');
      smallPill(stopB); smallPill(delB);
      actRow.appendChild(stopB); actRow.appendChild(delB);
      actBox.appendChild(actRow); actBox.appendChild(actAsk);
      gearBox.lastChild.appendChild(actBox);
      var act = function (path, done) {
        actAsk.innerHTML = '';
        actAsk.appendChild(waitPill('Updating...'));
        actRow.style.display = 'none';
        var bad = function () { actRow.style.display = 'flex'; actAsk.textContent = 'That did not save. Try again.'; };
        api(path, { body: path === '/unblock' ? { code: actBox._code } : { threadId: id } }).then(function (d) {
          if (openId !== id) return;
          if (!d || d.status !== 'ok') { bad(); return; }
          actRow.style.display = 'flex'; actAsk.innerHTML = '';
          done();
        }).catch(bad);
      };
      var confirmAct = function (words, yesWords, path, done) {
        actAsk.innerHTML = '';
        actAsk.appendChild(el('div', 'margin:10px 0 8px;', words));
        var two = el('div', 'display:flex;gap:8px;');
        var yes = smallPill(btn(yesWords)), no = smallPill(btn('No', 'quiet'));
        yes.onclick = function (ev) { ev.stopPropagation(); act(path, done); };
        no.onclick = function (ev) { ev.stopPropagation(); actAsk.innerHTML = ''; };
        two.appendChild(yes); two.appendChild(no); actAsk.appendChild(two);
      };
      var reload = function () { seen = ''; load(false); };
      stopB.onclick = function () {
        if (stopped) { act('/unblock', reload); return; }
        confirmAct('Stop messages from ' + actName + '? They can\u2019t message you in any group. They are not told.', 'Yes, stop', '/thread/stop', reload);
      };
      delB.onclick = function () {
        confirmAct('Delete this chat? It goes from your list. ' + actName + ' keeps their copy.', 'Yes, delete', '/thread/clear', drawList);
      };
    }
    var groupsList = el('div', 'display:none;border:1.5px solid #C9DFF3;background:#F7FBFF;border-radius:12px;padding:10px 14px;margin-bottom:12px;');
    box.appendChild(groupsList);
    function drawSub(t) {
      sub.innerHTML = '';
      var nm = (t.other && t.other.name) || 'Someone';
      var code = (t.other && t.other.code) || '';
      chatCrumbs(nm);
      if (code) {
        var a = el('a', 'font-size:14px;font-weight:700;color:#1F699E;text-decoration:none;cursor:pointer;', nm);
        a.href = /^[0-9a-z]{6}$/i.test(code) ? 'https://2appear.network/people/' + code.toLowerCase() + '/view?bk=chat' : 'https://2gather.network/hi/?v=' + encodeURIComponent(code);
        sub.appendChild(a);
      } else sub.appendChild(el('b', 'font-size:14px;', nm));
      if (code) {
        var gp = el('button', 'font:inherit;font-size:13.5px;font-weight:700;color:#1F699E;background:#fff;border:1.5px solid #B5D3EA;border-radius:16px;padding:0 16px;height:32px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;line-height:1.4;cursor:pointer;', 'Shared groups');
        gp.type = 'button';
        gp.onclick = function () {
          if (groupsList.style.display !== 'none') { groupsList.style.display = 'none'; return; }
          groupsList.style.display = '';
          if (sharedLoaded) return;
          groupsList.textContent = 'Looking for your shared groups…';
          api('/shared', { body: { id: ctx.meId, token: token(), to: code } })
            .then(function (d) {
              if (again(d)) return start().then(function () { sharedLoaded = false; groupsList.style.display = 'none'; });
              groupsList.innerHTML = '';
              var gl = (d && d.groups) || [];
              if (!gl.length) { groupsList.textContent = 'No shared groups to show.'; return; }
              sharedLoaded = true;
              groupsList.appendChild(el('div', 'font-size:12px;font-weight:800;color:#2F3D4F;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px;', 'Groups you share with ' + nm));
              gl.forEach(function (g) {
                var ga = el('a', 'display:block;font-size:14.5px;font-weight:700;color:#1F699E;text-decoration:none;padding:4px 0;cursor:pointer;', g.name || 'Group');
                ga.href = g.slug ? 'https://2appear.network/group/' + encodeURIComponent(String(g.slug).split(',')[0].trim()) : 'https://2appear.network/group/?id=' + encodeURIComponent(g.id || '');
                groupsList.appendChild(ga);
              });
            }).catch(function () { groupsList.textContent = 'That did not load. Try again in a moment.'; });
        };
        sub.appendChild(gp);
      }
      if (back && window.matchMedia && window.matchMedia('(max-width:600px)').matches) sub.appendChild(back);
    }
    var asks = el('div', '');
    box.appendChild(asks);
    var msgs = el('div', 'display:flex;flex-direction:column;max-height:460px;overflow:auto;padding-right:4px;min-height:80px;');
    box.appendChild(msgs);
    var sk = scrollKit(msgs);
    var fitter = fitChat(box, msgs);
    var srch = searchBar(box, msgs.parentNode === box ? msgs : msgs.parentNode, msgs, '');
    var bar = el('div', 'display:flex;gap:8px;margin-top:14px;align-items:flex-end;');
    var ta = el('textarea', 'flex:1;min-width:0;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:18px;padding:9px 14px;min-height:42px;resize:vertical;');
    ta.placeholder = 'Write a reply';
    ta.maxLength = 2000;
    var _ol2 = window._cwPrefill || takeOfferLine(); if (_ol2) { ta.value = String(_ol2).slice(0, 2000); window._cwPrefill = ''; }
    var send = btn('Send');
    typing(ta, send);
    var ask = el('div', 'display:none;');
    box.appendChild(ask);
    bar.appendChild(ta); bar.appendChild(send);
    if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) { bar.style.flexDirection = 'column'; bar.style.alignItems = 'stretch'; ta.style.flex = 'none'; ta.style.width = '100%'; ta.style.boxSizing = 'border-box'; ta.style.fontSize = '16px'; send.style.alignSelf = 'flex-end'; }
    box.appendChild(bar);
    var note = el('div', 'font-size:14px;font-weight:700;margin-top:6px;');
    box.appendChild(note);
    var pics = pictureKit(id, bar, note);
    var seen = '';
    function paintReceipts() {
      if (!rc) return;
      if (rcRow) {
        gearBox.showFirst(rc.open || rc.on);
        rcRow.title.textContent = rc.on ? 'Read receipts on' : 'Read receipts off';
        rcRow.line.textContent = (rcName === 'them' ? 'They' : rcName) + (rc.on ? ' can see' : ' can\u2019t see') + ' when you\u2019ve read their messages.';
        rcRow.sw.set(rc.on, 'Read receipts');
      }
      paintAsk();
      paintRead();
    }
    function paintRead() {
      var old = msgs.querySelector('.gp-read');
      var want = rc && rc.readId ? msgs.querySelector('[data-mid="' + Number(rc.readId) + '"] .gp-who') : null;
      if (old && old.parentNode === want) return;
      if (old) old.remove();
      if (!want) return;
      var mark = el('span', 'font-weight:700;color:#5A6878;margin-left:6px;font-size:12.5px;', 'Read');
      mark.className = 'gp-read';
      want.appendChild(mark);
    }
    function paintAsk() {
      var on = !!(rcRow && rc && rc.ask && rcStatus === 'open');
      if (!on) { ask.style.display = 'none'; return; }
      ask.style.display = '';
      if (askDrawn) return;
      askDrawn = true;
      ask.innerHTML = '';
      var card = el('div', 'border:1.5px solid #DDE4EE;background:#fff;border-radius:14px;padding:12px 14px;margin-top:12px;color:#1A2E42;');
      card.appendChild(el('div', 'font-size:15px;font-weight:800;margin-bottom:4px;', 'Turn on read receipts for ' + rcName + '?'));
      card.appendChild(el('div', 'font-size:14px;line-height:1.45;', (rcName === 'them' ? 'They' : rcName) + ' will see when you\u2019ve read their messages.'));
      var row = el('div', 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;');
      var yes = btn('Turn on'), no = btn('Keep off', 'quiet');
      yes.onclick = function () { setReceipts(true, row); };
      no.onclick = function () { setReceipts(false, row); };
      row.appendChild(yes); row.appendChild(no);
      card.appendChild(row);
      var foot = el('div', 'font-size:12.5px;color:#5A6878;margin-top:8px;line-height:1.6;', 'Change this any time with the ');
      foot.appendChild(keys.gearIcon(16));
      foot.appendChild(document.createTextNode(' at the top of this chat.'));
      card.appendChild(foot);
      ask.appendChild(card);
    }
    function setReceipts(want, row, retried) {
      if (rcBusy) return;
      rcBusy = true; rcVer++;
      var was = { on: rc.on, ask: rc.ask };
      var wait = null;
      var btns = row ? Array.prototype.slice.call(row.querySelectorAll('button')) : [];
      var old = row && row.querySelector('.gp-rc-bad');
      if (old) old.remove();
      btns.forEach(function (b) { b.style.display = 'none'; });
      if (row) { wait = waitPill('Updating...'); row.appendChild(wait); }
      else { rc.on = want; paintReceipts(); }
      if (rcRow) { rcRow.sw.disabled = true; rcRow.say('Updating...'); }
      var done = function (text) {
        rcBusy = false; rcVer++;
        if (wait) wait.remove();
        btns.forEach(function (b) { b.style.display = ''; });
        if (rcRow) { rcRow.sw.disabled = false; rcRow.say(row ? '' : text); }
        if (row && text) { var bad = el('span', 'font-size:14px;font-weight:700;color:#7A2410;', text); bad.className = 'gp-rc-bad'; row.appendChild(bad); }
      };
      var fail = function () { rc.on = was.on; rc.ask = was.ask; done('That did not save. Try again.'); paintReceipts(); };
      api('/thread/receipts', { body: { threadId: id, on: want } }).then(function (d) {
        if (openId !== id) return;
        if (again(d) && !retried) return start().then(function () { rcBusy = false; if (wait) wait.remove(); btns.forEach(function (b) { b.style.display = ''; }); setReceipts(want, row, true); });
        if (!d || d.status !== 'ok') { fail(); return; }
        rc.on = !!d.on; rc.ask = false;
        done('');
        paintReceipts();
      }).catch(fail);
    }
    function load(first) {
      var ver = rcVer;
      return api('/thread?id=' + encodeURIComponent(id)).then(function (d) {
        if (openId !== id) return;
        if (again(d)) return start().then(function () { return load(first); });
        if (!d || d.status !== 'ok') { if (first) say(sub, (d && d.message) || 'This conversation did not load.', true); return; }
        var t = d.thread;
        var drawKey = ((t.other && t.other.code) || '') + '|' + ((t.other && t.other.name) || '') + '|' + ((t.other && t.other.role) || '');
        curName = (t.other && t.other.name) || '';
        if (drawKey !== curDrawn) { curDrawn = drawKey; drawSub(t); }
        asks.innerHTML = '';
        var asking = t.status === 'request' && !t.iStarted;
        if (asking) {
          var a = el('div', 'border:1.5px solid #C9DFF3;background:#F7FBFF;border-radius:14px;padding:12px 14px;margin-bottom:12px;');
          a.appendChild(el('div', 'font-size:14.5px;color:#1A2E42;margin-bottom:8px;', (t.other.name || 'Someone') + ' from ' + (t.groupName || 'this group') + ' wants to message you.'));
          var row = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
          [['Accept', '', 'accept'], ['Decline', 'ghost', 'decline'], ['Stop messages', 'quiet', 'block']].forEach(function (x) {
            var b = btn(x[0], x[1]);
            b.onclick = function () {
              b.disabled = true;
              api('/respond', { body: { threadId: id, action: x[2] } }).then(function (r) {
                if (!r || r.status !== 'ok') { b.disabled = false; say(note, (r && r.message) || 'That did not go through.', true); return; }
                if (x[2] === 'accept') load(false); else drawList();
              });
            };
            row.appendChild(b);
          });
          a.appendChild(row);
          a.appendChild(el('div', 'font-size:12.5px;color:#6B7A8D;margin-top:8px;line-height:1.45;', 'Decline is quiet: they are not told why. Stop messages means they can\'t message you in any group. You can undo this in your Settings.'));
          asks.appendChild(a);
        }
        var waiting = t.status === 'request' && t.iStarted;
        var closed = t.status === 'closed';
        var refused = t.status === 'refused';
        var delivering = t.status === 'pending';
        bar.style.display = (waiting || closed || refused) ? 'none' : 'flex';
        if (waiting) say(note, 'Sent. Waiting for ' + (t.other.name || 'them') + ' to accept.');
        else if (delivering) say(note, 'Sent. Delivering\u2026');
        else if (refused) say(note, 'This did not go through. Not taking messages through this group right now.', true);
        else if (closed) say(note, 'This conversation is closed.', true);
        else if (note.textContent.indexOf('Waiting') === 0) say(note, '');
        rcName = firstName(t.other && t.other.name);
        rcStatus = t.status;
        stopped = !!t.stopped;
        if (actBox) {
          actName = rcName === 'them' ? 'them' : rcName;
          actBox._code = (t.other && t.other.code) || '';
          actBox.style.display = asking ? 'none' : '';
          stopB.textContent = stopped ? 'Allow messages' : 'Stop messages';
          stopB.style.display = stopped || t.status === 'open' ? 'inline-flex' : 'none';
        }
        pics.show(!!t.pictures && !stopped, t.pictureOk);
        if (stopped) { bar.style.display = 'none'; say(note, 'You stopped messages from ' + rcName + '.'); }
        else if (note.textContent.indexOf('You stopped') === 0) say(note, '');
        var fresh = d.receipts && ver === rcVer && !rcBusy;
        if (fresh) rc = d.receipts;
        var photoKey = d.messages.length + '|' + (t.myPhoto || '') + '|' + ((t.other && t.other.photo) || '') + '|' + d.messages.map(function (m) { return m.picture ? m.id + (m.picture === 'live' ? pictureLeft(m.at) : 'gone') : ''; }).join('');
        var rxNow = t.status === 'open' && !stopped ? (d.reactions || null) : null;
        rxOne.map = rxNow;
        if (photoKey === seen) { if (fresh) paintReceipts(); rxSet(msgs, rxOne, rxNow); return; }
        seen = photoKey;
        var firstDraw = !msgs.firstChild;
        var wasNear = sk.near();
        var newest = d.messages[d.messages.length - 1];
        var lastMine = !!newest && newest.mine && newest.id !== msgs._newest;
        msgs._newest = newest && newest.id;
        var keepTop = msgs.scrollTop;
        msgs.innerHTML = '';
        var otherName = (t.other && t.other.name) || 'Someone';
        d.messages.forEach(function (m) {
          var row = el('div', 'display:flex;gap:10px;align-items:flex-start;padding:6px 0;');
          var nameShown = m.mine ? 'You' : otherName;
          row.appendChild(photoCircle(m.mine ? t.myPhoto : (t.other && t.other.photo), 32, m.mine ? 'me' : ((t.other && t.other.code) || '')));
          var mb = el('div', 'min-width:0;flex:1;');
          var who = el('div', 'font-size:13.5px;font-weight:800;color:#1A2E42;', nameShown);
          who.appendChild(el('span', 'font-weight:600;color:#6B7A8D;margin-left:6px;font-size:12.5px;', when(m.at)));
          who.className = 'gp-who';
          mb.appendChild(who);
          if (m.body) mb.appendChild(linkify(el('div', 'font-size:14.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2px;color:#1A2E42;'), m.body));
          pics.paint(mb, m);
          row.appendChild(mb);
          if (m.id) row.setAttribute('data-mid', String(m.id));
          row._mb = mb;
          rxWire(row, mb, m.id, rxOne);
          if (m.mine && m.id) row.appendChild(deleteX(function () { askDelete(m, mb, t); }));
          row.title = new Date(m.at).toLocaleString();
          row.setAttribute('data-q', (nameShown + ' ' + (m.body || '')).toLowerCase());
          msgs.appendChild(row);
        });
        paintReceipts();
        srch.apply();
        if (firstDraw || wasNear || lastMine) { sk.bottom(); msgs._stuck = true; }
        else { msgs._hand = false; msgs.scrollTop = keepTop; msgs._stuck = false; sk.pill(); }
        fitter.open();
        if (!first) return;
        tileRefresh();
      }).catch(function () { if (first) say(sub, 'This conversation did not load. Reload the page to try again.', true); });
    }
    var rxOne = { map: null, send: function (mid, code) { return api('/thread/react', { body: { threadId: id, messageId: Number(mid), reaction: code } }); }, fail: function (t) { say(note, t, true); } };
    function askDelete(m, mb, t) {
      var old = mb.querySelector('.gp-del-ask');
      if (old) { old.remove(); return; }
      var ask = el('div', 'margin-top:6px;');
      ask.className = 'gp-del-ask';
      ask.appendChild(el('div', 'font-size:13.5px;color:#1A2E42;margin-bottom:6px;', 'Delete this message? This removes it for both of you: you and ' + ((t.other && t.other.name) || 'them') + '.'));
      var r2 = el('div', 'display:flex;gap:8px;');
      var yes = btn('Yes, delete'), no = btn('No', 'quiet');
      yes.onclick = function () {
        yes.disabled = true;
        api('/thread/delete', { body: { threadId: id, messageId: m.id, id: ctx.meId, token: token() } }).then(function (d) {
          if (d && d.status === 'ok') { seen = ''; load(false); }
          else { yes.disabled = false; say(note, (d && d.message) || 'That did not go through.', true); }
        }).catch(function () { yes.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
      };
      no.onclick = function () { ask.remove(); };
      r2.appendChild(yes); r2.appendChild(no); ask.appendChild(r2);
      mb.appendChild(ask);
      showAsk(ask);
    }
    send.onclick = function () {
      var text = ta.value.trim(), pic = pics.data();
      if (!text && !pic) return;
      send.disabled = true; ta.readOnly = true;
      say(note, '');
      var slow = setTimeout(function () { say(note, 'Still sending. The first reply in a while can take up to a minute.'); }, 6000);
      var going = !pic ? api('/reply', { body: { threadId: id, body: text, id: ctx.meId, token: token() } })
        : pics.waiting().then(function () { return api('/thread/picture', { body: { threadId: id, body: text, picture: pic.slice(pic.indexOf(',') + 1), id: ctx.meId, token: token() } }); });
      going.then(function (d) {
        clearTimeout(slow); ta.readOnly = false;
        send.disabled = false;
        if (!d || d.status !== 'ok') { say(note, (d && d.message) || 'That did not go through.', true); return; }
        if (d.reason === 'ack') { pics.explain(); return; }
        if (!d.sent) { say(note, d.message || 'That did not go through.', true); return; }
        if (pic) pics.clear();
        ta.value = ''; ta.cwGrow(); say(note, '');
        load(false);
      }).catch(function () { clearTimeout(slow); ta.readOnly = false; send.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
    };
    load(true);
    stopPoll();
    poll = setInterval(function () { if (!document.hidden && openId === id) load(false); }, 30000);
    var quick = setInterval(function () { if (openId !== id) { clearInterval(quick); return; } if (note.textContent.indexOf('Delivering') > -1) load(false); else clearInterval(quick); }, 4000);
  }
  function stopPoll() { if (poll) { clearInterval(poll); poll = null; } }

  function tile(n) {
    var s = document.getElementById('gp-tile-msg-sub');
    if (s) s.textContent = n ? (n === 1 ? '1 new message' : n + ' new messages') : 'No new messages';
  }
  function tileRefresh() {
    if (!session) return;
    api('/unread').then(function (d) { if (d && d.status === 'ok') tile(d.unread); }).catch(function () {});
  }

  try {
    if (window.CW && typeof CW.forget === 'function' && !CW.forget._msg) {
      var f = CW.forget;
      CW.forget = function () {
        try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('cw-msg-session-') === 0) sessionStorage.removeItem(k); }); } catch (e) {}
        return f.apply(this, arguments);
      };
      CW.forget._msg = 1;
    }
  } catch (e) {}

  var chat = { box: null, poll: null, last: 0, first: 0, role: '', ctx: null, open: false };
  function chatGroupId() { return chat.ctx ? String(chat.ctx.groupId || '') : ''; }
  function chatTime(at) { return when(at); }
  function showAsk(node) {
    if (node.scrollIntoView) node.scrollIntoView({ block: 'nearest' });
  }
  function deleteX(onTap) {
    var b = el('button', 'flex:none;position:sticky;top:0;align-self:flex-start;margin-left:auto;width:28px;height:28px;border:0;background:#fff;border-radius:50%;color:#6B7A8D;font:inherit;font-size:22px;font-weight:400;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;', '\u00D7');
    b.type = 'button'; b.title = 'Delete this message'; b.setAttribute('aria-label', 'Delete this message');
    b.onmouseover = b.onfocus = function () { b.style.color = '#1A2E42'; };
    b.onmouseout = b.onblur = function () { b.style.color = '#6B7A8D'; };
    b.onclick = onTap;
    return b;
  }
  var RX = [['love', 'Love'], ['yes', 'Yes'], ['funny', 'Funny'], ['celebrate', 'Celebrate'], ['thanks', 'Thank you'], ['question', 'Question']];
  var RX_ART = {
    love: '<path d="M12 20C5 15 3 12 3 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.8C21 12 19 15 12 20Z" fill="#E2607A"/>',
    yes: '<circle cx="12" cy="12" r="10" fill="#3E9C73"/><path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    funny: '<circle cx="12" cy="12" r="10" fill="#F4C24B"/><path d="M6.5 9.5l3 1-3 1M17.5 9.5l-3 1 3 1" fill="none" stroke="#1A2E42" stroke-width="1.6" stroke-linecap="round"/><path d="M7 14h10a5 5 0 0 1-10 0Z" fill="#1A2E42"/>',
    celebrate: '<path d="M3 21l5-13 8 8Z" fill="#8266C4"/><path d="M13 7c0-2 1-3 3-3M16 11c2-1 3-1 5 0" fill="none" stroke="#E2607A" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="5" r="1.6" fill="#F4C24B"/><circle cx="11" cy="4" r="1.3" fill="#3E9C73"/>',
    thanks: '<g fill="#F08A4B"><circle cx="12" cy="6" r="4"/><circle cx="18" cy="11" r="4"/><circle cx="15.5" cy="17.5" r="4"/><circle cx="8.5" cy="17.5" r="4"/><circle cx="6" cy="11" r="4"/></g><circle cx="12" cy="12.5" r="3.5" fill="#F4C24B"/>',
    question: '<circle cx="12" cy="12" r="10" fill="#5B93C9"/><path d="M9 9.5a3 3 0 1 1 4 2.8c-.8.4-1 .9-1 1.9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.5" fill="#fff"/>'
  };
  function rxSvg(code, size) { return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true">' + RX_ART[code] + '</svg>'; }
  function rxName(code) { var x = RX.filter(function (r) { return r[0] === code; })[0]; return x ? x[1] : ''; }
  function rxButton(code, on, size, extra) {
    var b = el('button', 'display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:13px;color:#1A2E42;cursor:pointer;background:#fff;border-radius:999px;' + extra + 'border:1.5px solid ' + (on ? '#1F699E' : 'transparent') + ';');
    b.type = 'button'; b.title = rxName(code); b.setAttribute('aria-label', rxName(code)); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = rxSvg(code, size);
    return b;
  }
  function rxChips(mb, info, pick) {
    var old = mb.querySelector('.gp-rx'); if (old) old.remove();
    var have = info ? RX.filter(function (r) { return info.n[r[0]]; }) : [];
    if (!have.length) return;
    var line = el('div', 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;'); line.className = 'gp-rx';
    have.forEach(function (r) {
      var on = info.my === r[0];
      var b = rxButton(r[0], on, 16, 'padding:2px 9px;');
      if (!on) b.style.borderColor = '#DDE4EE';
      b.appendChild(document.createTextNode(String(info.n[r[0]])));
      b.setAttribute('aria-label', rxName(r[0]) + ', ' + info.n[r[0]]);
      b.onclick = function () { pick(on ? '' : r[0]); };
      line.appendChild(b);
    });
    mb.appendChild(line);
  }
  function rxClosePick(root) { Array.prototype.slice.call(root.querySelectorAll('.gp-rx-pick')).forEach(function (n) { n.remove(); }); }
  function rxShift(info, code) {
    var n = {}; Object.keys(info.n).forEach(function (k) { n[k] = info.n[k]; });
    if (info.my) { n[info.my] -= 1; if (!n[info.my]) delete n[info.my]; }
    if (code) n[code] = (n[code] || 0) + 1;
    return { n: n, my: code };
  }
  // A row can be reacted on only when the server sent reactions for this chat (host.map), so the page shows nothing against an older server.
  function rxWire(row, mb, id, host) {
    if (!host || !host.map || !id) return;
    function paint() { rxChips(mb, host.map && host.map[id], pick); }
    function pick(code) {
      if (!host.map) return;
      var before = host.map[id] || { n: {}, my: '' };
      host.map[id] = rxShift(before, code); paint(); rxClosePick(mb);
      host.send(id, code).then(function (d) {
        if (!d || d.status !== 'ok') { host.map[id] = before; paint(); host.fail((d && d.message) || 'That did not go through.'); return; }
        host.map[id] = d.rx; paint();
      }).catch(function () { host.map[id] = before; paint(); host.fail('That did not reach the server. Try again in a moment.'); });
    }
    function open() {
      if (!host.map) return;
      var had = mb.querySelector('.gp-rx-pick');
      rxClosePick(row.parentNode || mb);
      if (had) return;
      var info = host.map[id] || { n: {}, my: '' };
      var bar = el('div', 'display:inline-flex;gap:2px;flex-wrap:wrap;border:1.5px solid #DDE4EE;border-radius:999px;padding:3px 6px;margin-top:8px;background:#fff;'); bar.className = 'gp-rx-pick';
      RX.forEach(function (r) {
        var on = info.my === r[0];
        var b = rxButton(r[0], on, 26, 'padding:3px;');
        b.onclick = function () { pick(on ? '' : r[0]); };
        bar.appendChild(b);
      });
      mb.appendChild(bar);
      showAsk(bar);
    }
    mb.rxPick = pick;
    mb.tabIndex = 0;
    mb.style.cursor = 'pointer';
    mb.onclick = function (e) {
      if (e.target.closest && e.target.closest('a,button,img,input,textarea,.gp-del-ask,.gp-rx,.gp-rx-pick')) return;
      if (window.getSelection && String(window.getSelection())) return;
      open();
    };
    mb.onkeydown = function (e) { if (e.target !== mb) return; if (e.key === 'Enter') { e.preventDefault(); open(); } if (e.key === 'Escape') rxClosePick(mb); };
    paint();
  }
  function rxSet(feed, host, map) {
    if (!host || !map) return;
    host.map = map;
    Array.prototype.slice.call(feed.querySelectorAll('[data-mid]')).forEach(function (r) {
      if (!r._mb || r._gone) return;
      var id = r.getAttribute('data-mid');
      if (!r._mb.onclick) rxWire(r, r._mb, id, host); else rxChips(r._mb, map[id], function (code) { r._mb.rxPick(code); });
    });
  }
  function chatRow(m, st) {
    st = st || chat;
    var isHost = st.role === 'host' || st.role === 'cohost';
    var row = el('div', 'display:flex;gap:10px;align-items:flex-start;padding:6px 0;');
    row.setAttribute('data-mid', String(m.id));
    if (!m.removed) row.setAttribute('data-q', ((m.name || '') + ' ' + (m.body || '')).toLowerCase());
    var av = el('div', 'width:32px;height:32px;border-radius:50%;flex:none;background:' + (m.removed ? '#E7ECF2' : 'linear-gradient(135deg,#C9DFF3,#7FB6E2)') + ';');
    if (!m.removed) {
      var who0 = '';
      if (m.mine) who0 = 'me';
      else {
        var nmK = String(m.name || m.from || '').trim().toLowerCase(), hit0 = [];
        try { ((ctx && ctx.people && ctx.people()) || []).forEach(function (p) { if (nmK && String(p.name || p.first || '').trim().toLowerCase() === nmK && p.code) hit0.push(String(p.code)); }); } catch (e) {}
        if (hit0.length === 1) who0 = hit0[0];
      }
      if (who0) { av.setAttribute('data-cw-on', who0); onlineWatch(); }
    }
    if (!m.removed && m.photo && photoOk(m.photo)) {
      var im = document.createElement('img');
      im.alt = ''; im.width = 32; im.height = 32; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
      im.setAttribute('style', 'width:32px;height:32px;border-radius:50%;object-fit:cover;display:block;');
      im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
      av.appendChild(im); im.src = m.photo;
      av.style.overflow = 'hidden';
    }
    var mb = el('div', 'min-width:0;flex:1;');
    var who = el('div', 'font-size:13.5px;font-weight:800;color:' + (m.removed ? '#6B7A8D' : '#1A2E42') + ';');
    who.textContent = m.removed ? 'Removed by ' + (m.removedBy || 'a host') : (m.mine ? 'You' : (m.name || 'Someone'));
    if (!m.removed && (m.role === 'host' || m.role === 'cohost')) who.appendChild(el('span', 'font-size:11.5px;font-weight:800;color:#1F699E;background:#E6F1FB;border-radius:8px;padding:0 6px;margin-left:6px;', m.role === 'cohost' ? 'Co-host' : 'Host'));
    who.appendChild(el('span', 'font-weight:600;color:#6B7A8D;margin-left:6px;font-size:12.5px;', chatTime(m.at)));
    if (isHost && !m.removed && st.onPin) {
      var pl = el('a', 'font-weight:700;color:#1F699E;margin-left:8px;font-size:12.5px;cursor:pointer;', 'Pin');
      pl.setAttribute('role', 'button'); pl.tabIndex = 0;
      pl.onclick = function () { st.onPin(m); };
      who.appendChild(pl);
    }
    mb.appendChild(who);
    var p = el('div', 'font-size:14.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2px;' + (m.removed ? 'color:#6B7A8D;font-style:italic;' : 'color:#1A2E42;'));
    if (m.removed) p.textContent = 'This message was removed.'; else linkify(p, m.body);
    mb.appendChild(p);
    row.appendChild(av); row.appendChild(mb);
    row._mb = mb;
    row._gone = !!m.removed;
    if (!m.removed) rxWire(row, mb, m.id, st.rx);
    if (m.mine && !m.removed && st.onDelete) row.appendChild(deleteX(function () { st.onDelete(m, row); }));
    return row;
  }
  function roundBtn(label) {
    var b = el('button', 'width:32px;height:32px;border-radius:50%;border:1.5px solid #DDE4EE;background:#fff;color:#2F3D4F;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;', '');
    b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    return b;
  }
  function askBox(head) {
    var a = el('div', 'display:none;background:#F7FBFF;border:1.5px solid #C9DFF3;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45;color:#1A2E42;margin-bottom:10px;');
    head.parentNode.insertBefore(a, head.nextSibling);
    a.ask = function (title, text, yesLabel, noLabel, onYes) {
      if (a.style.display !== 'none' && a._t === title) { a.style.display = 'none'; return; }
      a._t = title;
      a.innerHTML = '';
      a.appendChild(el('div', 'font-weight:800;margin-bottom:4px;', title));
      a.appendChild(el('div', '', text));
      var row = el('div', 'display:flex;gap:8px;margin-top:10px;');
      var yes = btn(yesLabel), no = btn(noLabel, 'quiet');
      yes.onclick = function () { yes.disabled = true; onYes(function () { yes.disabled = false; }); };
      no.onclick = function () { a.style.display = 'none'; };
      row.appendChild(yes); row.appendChild(no); a.appendChild(row);
      a.style.display = '';
    };
    a.hide = function () { a.style.display = 'none'; };
    return a;
  }
  function muteMoon(ask, text, save) {
    var b = roundBtn('Mute this chat'), muted = false;
    function paint() {
      var label = muted ? 'Unmute this chat' : 'Mute this chat';
      b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' + (muted ? '<path d="M3 3l18 18"/>' : '') + '</svg>';
      b.title = label; b.setAttribute('aria-label', label);
      b.style.background = muted ? '#1A2E42' : '#fff';
      b.style.borderColor = muted ? '#1A2E42' : '#DDE4EE';
      b.style.color = muted ? '#fff' : '#2F3D4F';
    }
    function set(want, done) {
      b.disabled = true;
      save(want).then(function (m) {
        b.disabled = false; if (done) done();
        if (typeof m === 'boolean') { muted = m; paint(); if (ask._t === 'Mute this chat?') ask.hide(); }
      }).catch(function () { b.disabled = false; if (done) done(); });
    }
    b.onclick = function () {
      if (muted) { set(false); return; }
      ask.ask('Mute this chat?', text, 'Yes, mute it', 'Keep listening', function (done) { set(true, done); });
    };
    paint();
    return { btn: b, paint: function (m) { muted = !!m; paint(); } };
  }
  function chatStop() { if (chat.poll) { clearInterval(chat.poll); chat.poll = null; } chat.open = false; }
  function chatBadge(n, muted) {
    var b = document.getElementById('gp-chat-badge');
    if (!b) return;
    b.textContent = (n && !muted) ? String(n > 99 ? '99+' : n) : '';
    b.style.display = (n && !muted) ? 'inline-flex' : 'none';
  }
  function chatDraw(ready) {
    var box = chat.box;
    box.innerHTML = '';
    var gname = chat.ctx.groupName() || 'This group';
    var head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;');
    var titleBox = el('div', '');
    titleBox.appendChild(el('div', 'font-size:17px;font-weight:800;color:#1A2E42;', gname + ' Group Chat'));
    head.appendChild(titleBox);
    var headBtns = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
    head.appendChild(headBtns);
    box.appendChild(head);
    var moon = muteMoon(askBox(head), 'You will stop receiving email notifications of this group\u2019s chat messages. You can still open the chat and read everything. Tap the moon again any time to unmute.', function (want) {
      return api('/chat/prefs', { body: { groupId: chatGroupId(), muted: want, id: chat.ctx.meId, token: token() } }).then(function (d) { return d && d.status === 'ok' ? !!d.muted : null; });
    });
    var muteBtn = moon.btn;
    if (window.name !== 'cw-group-chat-window') {
      var popBtn = roundBtn('Open in new window');
      popBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5"/><path d="M11 13l9-9"/><path d="M15 4h5v5"/></svg>';
      popBtn.onclick = function () {
        var m = /^\/group\/([^\/]+)/.exec(location.pathname);
        if (!m) return;
        var w = window.open('/group/' + m[1] + '/chat', 'cw-group-chat-window', 'popup,width=480,height=760');
        if (w) { try { w.focus(); } catch (e) {} }
      };
      headBtns.appendChild(popBtn);
    }
    var penBtn = roundBtn('Edit welcome message');
    penBtn.innerHTML = pencilSvg(18);
    penBtn.style.display = 'none';
    penBtn.onclick = function () { editWelcome(); };
    headBtns.appendChild(penBtn);
    headBtns.appendChild(muteBtn);
    var gear = enterGear();
    if (gear) headBtns.appendChild(gear);
    var welcomeBox = el('div', 'display:none;background:#E6F1FB;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45;color:#1A2E42;margin-bottom:10px;');
    box.appendChild(welcomeBox);
    var pinBox = el('div', 'display:none;background:#FFF8E1;border-radius:12px;padding:10px 14px;font-size:13.5px;line-height:1.45;color:#1A2E42;margin-bottom:10px;');
    box.appendChild(pinBox);
    var older = el('button', 'display:none;align-self:center;margin:0 auto 6px;font:inherit;font-size:13px;color:#1F699E;font-weight:700;cursor:pointer;background:none;border:0;', 'Show earlier messages');
    older.type = 'button';
    box.appendChild(older);
    var feed = el('div', 'display:flex;flex-direction:column;max-height:460px;overflow:auto;padding-right:4px;');
    box.appendChild(feed);
    var fk = scrollKit(feed);
    var fitter = fitChat(box, feed);
    var fsrch = searchBar(box, feed.parentNode === box ? feed : feed.parentNode, feed, 'Show earlier messages to search further back');
    var empty = el('div', 'font-size:14px;color:#2F3D4F;padding:8px 0;', '');
    empty.appendChild(waitPill('Opening the chat…'));
    feed.appendChild(empty);
    var bar = el('div', 'display:flex;gap:8px;margin-top:12px;align-items:flex-end;');
    var ta = el('textarea', 'flex:1;min-width:0;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:18px;padding:9px 14px;min-height:42px;resize:vertical;');
    ta.placeholder = 'Write to members of ' + gname; ta.maxLength = 1500;
    var send = btn('Send');
    typing(ta, send);
    bar.appendChild(ta); bar.appendChild(send);
    if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) { bar.style.flexDirection = 'column'; bar.style.alignItems = 'stretch'; ta.style.flex = 'none'; ta.style.width = '100%'; ta.style.boxSizing = 'border-box'; ta.style.fontSize = '16px'; send.style.alignSelf = 'flex-end'; }
    box.appendChild(bar);
    var note = el('div', 'font-size:14px;font-weight:700;margin-top:6px;');
    box.appendChild(note);
    var isHostNow = function () { return chat.role === 'host' || chat.role === 'cohost'; };
    var welcomeCur = null;
    function pencilSvg(sz) { return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'; }
    function editWelcome() {
      var cur = welcomeCur || { note: '', by: '' };
      welcomeBox.innerHTML = ''; welcomeBox.style.display = '';
      welcomeBox.appendChild(el('div', 'font-size:12px;font-weight:800;color:#1F699E;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px;', 'Welcome from ' + (cur.by || 'the host')));
      var wta = el('textarea', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 12px;min-height:84px;resize:vertical;background:#fff;');
      wta.maxLength = 800; wta.value = cur.note || '';
      welcomeBox.appendChild(wta);
      var wrow = el('div', 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;');
      var wsave = btn('Save'), wcancel = btn('Cancel', 'quiet');
      var wnote = el('div', 'font-size:14px;font-weight:700;margin-top:6px;');
      wrow.appendChild(wsave); wrow.appendChild(wcancel);
      welcomeBox.appendChild(wrow); welcomeBox.appendChild(wnote);
      wcancel.onclick = function () { paintWelcome(welcomeCur); };
      wsave.onclick = function () {
        var v = wta.value.trim();
        wsave.disabled = true; wcancel.disabled = true;
        window.cwGroupWelcome.save(chat.ctx.meId, token(), chatGroupId(), v).then(function (d) {
          if (d && d.status === 'ok') { paintWelcome({ note: d.note || v, by: cur.by }); }
          else { wsave.disabled = false; wcancel.disabled = false; say(wnote, 'That did not save. Try again.', true); }
        }).catch(function () { wsave.disabled = false; wcancel.disabled = false; say(wnote, 'That did not reach the server. Try again in a moment.', true); });
      };
      wta.focus();
    }
    function paintWelcome(w) {
      welcomeCur = w && w.note ? w : null;
      welcomeBox.innerHTML = '';
      if (!welcomeCur) { welcomeBox.style.display = 'none'; return; }
      var host = isHostNow();
      welcomeBox.style.display = '';
      welcomeBox.style.position = 'relative';
      welcomeBox.appendChild(el('div', 'font-size:12px;font-weight:800;color:#1F699E;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px;' + (host ? 'padding-right:40px;' : ''), 'Welcome from ' + (w.by || 'the host')));
      welcomeBox.appendChild(el('div', 'white-space:pre-wrap;overflow-wrap:anywhere;', w.note));
      if (host) {
        var pen = roundBtn('Edit welcome message');
        pen.innerHTML = pencilSvg(16);
        pen.style.position = 'absolute'; pen.style.top = '8px'; pen.style.right = '10px';
        pen.onclick = editWelcome;
        welcomeBox.appendChild(pen);
        return;
      }
      var got = btn('Got it');
      got.style.marginTop = '10px';
      got.onclick = function () {
        got.disabled = true;
        api('/chat/welcome/seen', { body: { groupId: chatGroupId(), id: chat.ctx.meId, token: token() } }).then(function (d) {
          if (d && d.status === 'ok') { welcomeBox.style.display = 'none'; chat.welcomeGone = true; } else got.disabled = false;
        }).catch(function () { got.disabled = false; });
      };
      welcomeBox.appendChild(got);
    }
    function paintPin(pin) {
      pinBox.innerHTML = '';
      if (!pin) { pinBox.style.display = 'none'; return; }
      pinBox.style.display = '';
      pinBox.appendChild(el('div', 'font-size:12px;font-weight:800;color:#8A6200;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px;', '📌 Pinned by ' + (pin.by || 'a host')));
      var line = el('div', 'white-space:pre-wrap;overflow-wrap:anywhere;');
      if (pin.from) line.appendChild(el('b', '', pin.from + ': '));
      line.appendChild(document.createTextNode(pin.body));
      pinBox.appendChild(line);
      if (isHostNow()) {
        var un = el('a', 'display:inline-block;margin-top:6px;font-size:13px;font-weight:700;color:#1F699E;cursor:pointer;', 'Unpin');
        un.setAttribute('role', 'button'); un.tabIndex = 0;
        un.onclick = function () { setPin(0); };
        pinBox.appendChild(un);
      }
    }
    function setPin(mid) {
      api('/chat/pin', { body: { groupId: chatGroupId(), messageId: mid, id: chat.ctx.meId, token: token() } }).then(function (d) {
        if (d && d.status === 'ok') { say(note, ''); paintPin(d.pin); } else say(note, (d && d.message) || 'That did not save.', true);
      }).catch(function () { say(note, 'That did not reach the server. Try again in a moment.', true); });
    }
    chat.onPin = function (m) { setPin(m.id); };
    chat.onDelete = function (m, rowEl) {
      var old = rowEl.querySelector('.gp-del-ask');
      if (old) { old.remove(); return; }
      var ask = el('div', 'margin-top:6px;');
      ask.className = 'gp-del-ask';
      ask.appendChild(el('div', 'font-size:13.5px;color:#1A2E42;margin-bottom:6px;', 'Delete this message? It disappears for everyone in the chat.'));
      var r2 = el('div', 'display:flex;gap:8px;');
      var yes = btn('Yes, delete'), no = btn('No', 'quiet');
      yes.onclick = function () {
        yes.disabled = true;
        api('/chat/delete', { body: { groupId: chatGroupId(), messageId: m.id, id: chat.ctx.meId, token: token() } }).then(function (d) {
          if (d && d.status === 'ok') { add([{ id: m.id, mine: true, name: '', role: '', body: '', at: m.at, removed: true, removedBy: 'the sender' }]); }
          else { yes.disabled = false; say(note, (d && d.message) || 'That did not go through.', true); }
        }).catch(function () { yes.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
      };
      no.onclick = function () { ask.remove(); };
      r2.appendChild(yes); r2.appendChild(no); ask.appendChild(r2);
      (rowEl._mb || rowEl).appendChild(ask);
      showAsk(ask);
    };
    chat.rx = { map: null, send: function (mid, code) { return api('/chat/react', { body: { groupId: chatGroupId(), messageId: Number(mid), reaction: code, id: chat.ctx.meId, token: token() } }); }, fail: function (t) { say(note, t, true); } };
    function add(list, atTop) {
      if (empty.parentNode) empty.remove();
      var nearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80;
      if (atTop) {
        var h0 = feed.scrollHeight;
        list.slice().reverse().forEach(function (m) { feed.insertBefore(chatRow(m), feed.firstChild); });
        feed.scrollTop = feed.scrollHeight - h0;
      } else {
        list.forEach(function (m) {
          var have = feed.querySelector('[data-mid="' + m.id + '"]');
          if (have) have.replaceWith(chatRow(m)); else feed.appendChild(chatRow(m));
        });
        if (nearBottom || list.some(function (m) { return m.mine; })) { feed.scrollTop = feed.scrollHeight; if (fk) { feed._stuck = true; fk.bottom(); } }
        else if (fk && list.length) { feed._stuck = false; fk.pill(); }
      }
      list.forEach(function (m) { if (m.id > chat.last) chat.last = m.id; if (!chat.first || m.id < chat.first) chat.first = m.id; });
      fsrch.apply();
    }
    older.onclick = function () {
      older.textContent = 'Loading…';
      api('/chat/open', { body: { groupId: chatGroupId(), before: chat.first, id: chat.ctx.meId, token: token() } }).then(function (d) {
        older.textContent = 'Show earlier messages';
        if (!d || d.status !== 'ok' || !d.allowed) return;
        if (d.reactions) { Object.keys(chat.rx.map || {}).forEach(function (k) { if (!d.reactions[k]) d.reactions[k] = chat.rx.map[k]; }); chat.rx.map = d.reactions; }
        add(d.messages, true);
        older.style.display = d.more ? '' : 'none';
      }).catch(function () { older.textContent = 'Show earlier messages'; });
    };
    send.onclick = function () {
      var text = ta.value.trim();
      if (!text) return;
      send.disabled = true; ta.readOnly = true; say(note, '');
      api('/chat/send', { body: { groupId: chatGroupId(), body: text, id: chat.ctx.meId, token: token() } }).then(function (d) {
        send.disabled = false; ta.readOnly = false;
        if (!d || d.status !== 'ok' || !d.sent) { say(note, (d && d.message) || 'That did not go through.', true); return; }
        ta.value = ''; ta.cwGrow(); say(note, ''); add([d.message]); ta.focus();
      }).catch(function () { send.disabled = false; ta.readOnly = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
    };
    var _cName = 'gp-chat-' + chatGroupId();
    var _cSaved = window.cwSaved ? cwSaved.get(_cName) : null;
    var _cMarked = false;
    var _cUnmark = function () { if (_cMarked) { _cMarked = false; cwSaved.mark(box, false); } };
    function paintOpen(d) {
      if (!d.allowed) { empty.textContent = d.reason === 'chat-off' ? 'The host has turned the group chat off.' : ''; bar.style.display = 'none'; muteBtn.style.display = 'none'; return false; }
      bar.style.display = 'flex'; muteBtn.style.display = '';
      chat.role = d.role || '';
      penBtn.style.display = isHostNow() ? '' : 'none';
      moon.paint(d.muted); paintPin(d.pin); paintWelcome(d.welcome);
      if (isHostNow() && window.cwGroupWelcome && !(d.welcome && d.welcome.note)) {
        window.cwGroupWelcome.get(chat.ctx.meId, token(), chatGroupId()).then(function (g) { if (g && g.status === 'ok' && g.note) paintWelcome({ note: g.note, by: g.by || '' }); }).catch(function () {});
      }
      Array.prototype.slice.call(feed.querySelectorAll('[data-mid]')).forEach(function (r) { r.remove(); });
      chat.first = 0; chat.last = 0;
      chat.rx.map = d.reactions || null;
      if (!d.messages.length) { if (!empty.parentNode) feed.appendChild(empty); empty.textContent = 'No messages yet. Say hello.'; }
      else add(d.messages);
      feed.scrollTop = feed.scrollHeight;
      older.style.display = d.more ? '' : 'none';
      fitter.open();
      return true;
    }
    if (_cSaved) {
      try { paintOpen(_cSaved); cwSaved.mark(box, true); _cMarked = true; } catch (e) { _cSaved = null; }
    }
    var openNow = function () {
    api('/chat/open', { body: { groupId: chatGroupId(), id: chat.ctx.meId, token: token() } }).then(function (d) {
      if (again(d)) { _cUnmark(); return start().then(function () { chatDraw(); }); }
      say(note, '');
      if (!d || d.status !== 'ok') { _cUnmark(); if (!_cSaved) empty.textContent = (d && d.message) || 'The chat did not open. Reload the page to try again.'; return; }
      if (window.cwSaved) cwSaved.put(_cName, { allowed: d.allowed, reason: d.reason, role: d.role, muted: d.muted, pin: d.pin, welcome: d.welcome, messages: d.messages || [], more: d.more, reactions: d.reactions });
      var shown = paintOpen(d);
      _cUnmark();
      if (!shown) return;
      chatBadge(0, true);
      chatStop(); chat.open = true;
      chat.poll = setInterval(function () {
        if (document.hidden || !chat.open) return;
        fetch(API + '/chat/new?group=' + encodeURIComponent(chatGroupId()) + '&after=' + chat.last, { headers: { 'x-msg-session': session } })
          .then(function (r) { return r.json().then(function (x) { x._http = r.status; return x; }); })
          .then(function (x) {
            if (x && x._http === 409) { api('/chat/warm', { body: { groupId: chatGroupId(), id: chat.ctx.meId, token: token() } }).catch(function () {}); return; }
            if (x && x.status === 'ok') { if (x.messages.length) add(x.messages); paintPin(x.pin); rxSet(feed, chat.rx, x.reactions); }
          }).catch(function () {});
      }, 20000);
    }).catch(function () { say(note, ''); _cUnmark(); if (!_cSaved) empty.textContent = 'The chat did not open. Reload the page to try again.'; });
    };
    if (ready && ready.then) ready.then(function (ok) { if (ok === false) { _cUnmark(); return; } openNow(); }, function () { _cUnmark(); });
    else openNow();
  }
  window.cwGroupWelcome = {
    call: function (meId, tok, path, body) {
      var MSG = API, k = 'cw-msg-session-' + String(meId || '');
      var sess = function () {
        try { var kept = sessionStorage.getItem(k) || ''; if (kept && parseInt(kept.split('.')[1] || '0', 10) > Date.now() + 60000) return Promise.resolve(kept); } catch (e) {}
        return fetch(MSG + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: meId, token: devAs || tok }) })
          .then(function (x) { return x.json(); })
          .then(function (d) { if (!d || d.status !== 'ok') throw new Error('no'); try { sessionStorage.setItem(k, d.session); } catch (e) {} return d.session; });
      };
      return sess().then(function (sk) {
        return fetch(MSG + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'x-msg-session': sk }, body: body ? JSON.stringify(body) : undefined }).then(function (x) { return x.json(); });
      });
    },
    get: function (meId, tok, groupId) { return this.call(meId, tok, '/chat/welcome?group=' + encodeURIComponent(groupId)); },
    getHistory: function (meId, tok, groupId) { return this.call(meId, tok, '/chat/history?group=' + encodeURIComponent(groupId)); },
    saveHistory: function (meId, tok, groupId, yes) { return this.call(meId, tok, '/chat/history', { groupId: groupId, historyForNew: !!yes, id: meId, token: devAs || tok }); },
    save: function (meId, tok, groupId, note) { return this.call(meId, tok, '/chat/welcome', { groupId: groupId, note: note, id: meId, token: devAs || tok }); }
  };

  var peekMarked = {}, tileMarked = {};
  function peekBox() { return document.getElementById('gp-rs-chat'); }
  function tileBox() { var n = document.getElementById('gp-tile-gmsg-n'); return n ? n.parentNode.parentNode : null; }
  function peekDone(gid) { if (peekMarked[gid]) { peekMarked[gid] = false; cwSaved.mark(peekBox(), false); } }
  function tileDone(gid) { if (tileMarked[gid]) { tileMarked[gid] = false; cwSaved.mark(tileBox(), false); } }
  function savedPeeks(gid) {
    if (!window.cwSaved) return;
    var p = cwSaved.get('gp-peek-' + gid), t = cwSaved.get('gp-threads-' + gid);
    if (p && !peekMarked[gid]) { try { drawPeek(gid, p); if (peekBox()) { cwSaved.mark(peekBox(), true); peekMarked[gid] = true; } } catch (e) {} }
    if (t && !tileMarked[gid]) { try { drawTile(t); if (tileBox()) { cwSaved.mark(tileBox(), true); tileMarked[gid] = true; } } catch (e) {} }
  }
  function railPeek(gid, tries) {
    fetch(API + '/chat/peek?group=' + encodeURIComponent(gid), { headers: { 'x-msg-session': session } })
      .then(function (r) { return r.json().then(function (x) { x._http = r.status; return x; }); })
      .then(function (d) {
        if (d && d._http === 409 && tries > 0) { setTimeout(function () { railPeek(gid, tries - 1); }, 4000); return; }
        if (!d || d.status !== 'ok') { peekDone(gid); return; }
        if (window.cwSaved) cwSaved.put('gp-peek-' + gid, { unread: d.unread, muted: d.muted, welcome: d.welcome, pin: d.pin, recent: d.recent });
        drawPeek(gid, d);
        peekDone(gid);
      }).catch(function () { peekDone(gid); });
  }
  function drawPeek(gid, d) {
        chatBadge(d.unread, d.muted);
        var body = document.getElementById('gp-rs-chat-body');
        if (!body) return;
        body.innerHTML = '';
        var line = function (m, pinned) {
          var w = el('div', 'font-size:13.5px;line-height:1.4;color:#1A2E42;margin-bottom:8px;' + (pinned ? 'background:#FFF8E1;border-radius:8px;padding:6px 8px;' : ''));
          var c2 = el('div', 'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;');
          c2.appendChild(el('b', '', (pinned ? '\u{1F4CC} ' : '') + (m.mine ? 'You' : (m.name || 'Someone')) + ': '));
          c2.appendChild(document.createTextNode(m.body || ''));
          w.appendChild(c2);
          body.appendChild(w);
          if (c2.scrollHeight > c2.clientHeight + 2) {
            var more = el('a', 'font-size:12.5px;font-weight:700;color:#1F699E;cursor:pointer;', 'Read more...');
            more.setAttribute('role', 'link'); more.tabIndex = 0;
            more.onclick = function () { if (window.gpShow) window.gpShow('chat'); };
            w.appendChild(more);
          }
        };
        if (d.welcome && d.welcome.note) {
          var wb = el('div', 'background:#fff;border-radius:8px;padding:8px 10px;margin-top:12px;margin-bottom:8px;font-size:13.5px;line-height:1.4;color:#1A2E42;');
          var wt = el('div', 'display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap;');
          wt.appendChild(el('b', '', 'Welcome from ' + (d.welcome.by || 'the host') + ': '));
          wt.appendChild(document.createTextNode(d.welcome.note));
          wb.appendChild(wt);
          var cl = document.getElementById('gp-chat-link');
          if (cl && !cl._wSeen) {
            cl._wSeen = true;
            cl.addEventListener('click', function () {
              api('/chat/welcome/seen', { body: { groupId: gid, id: chat.ctx.meId, token: token() } }).then(function (r) {
                if (r && r.status === 'ok') { var cur = document.querySelector('#gp-rs-chat-body .gp-eb-welcome'); if (cur) cur.remove(); var bd = document.getElementById('gp-rs-chat-body'); if (bd && !bd.children.length) bd.appendChild(el('div', 'font-size:13.5px;color:#2F3D4F;', 'No messages yet.')); }
              }).catch(function () {});
            });
          }
          wb.className = 'gp-eb-welcome';
          body.appendChild(wb);
        }
        if (d.pin) line({ name: d.pin.from, body: d.pin.body }, true);
        (d.recent || []).forEach(function (m) { if (!d.pin || m.id !== d.pin.messageId) line(m, false); });
        if (!body.children.length) body.appendChild(el('div', 'font-size:13.5px;color:#2F3D4F;', 'No messages yet.'));
  }
  function tilePeek(gid) {
    fetch(API + '/threads?group=' + encodeURIComponent(gid), { headers: { 'x-msg-session': session } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || d.status !== 'ok') { tileDone(gid); return; }
        var slim = { threads: (d.threads || []).map(function (t) {
          var o = t.other || {};
          return { unread: t.unread || 0, name: o.name || '', code: o.code || '', photo: o.photo || '', body: (t.last && t.last.body) || '' };
        }) };
        if (window.cwSaved) cwSaved.put('gp-threads-' + gid, slim);
        drawTile(slim);
        tileDone(gid);
      }).catch(function () { tileDone(gid); });
  }
  function ebTile(d) {
    var n = document.getElementById('gp-tile-gmsg-n');
    if (!n || !d) return;
    var box = n.parentNode.parentNode;
    var mine = window.CW && CW.me && CW.me().viewing;
    var ts = mine ? [] : (d.threads || []).filter(function (t) { return t.name || t.body; });
    var old = box.querySelector('.gp-eb-msg');
    if (old) old.remove();
    if (!ts.length) { box.style.display = 'none'; return; }
    var href = document.getElementById('gp-tile-gmsg-btn');
    var view = (href && href.getAttribute('data-nav')) || 'https://2appear.network/messages/';
    Array.prototype.forEach.call(box.children, function (c) { if (!c.classList.contains('cw-sc-upd')) c.style.display = 'none'; });
    box.style.cssText = 'position:relative;display:block;background:#fff;border:1.5px solid #C9DFF3;border-radius:14px 16.5px 14px 14px;padding:14px 16px 16px;min-width:0;';
    var wrap = el('div', '');
    wrap.className = 'gp-eb-msg';
    var h = el('div', 'display:flex;align-items:center;gap:8px;min-height:30px;padding-right:76px;font-size:16px;font-weight:800;color:#1A2E42;', 'Direct messages');
    var un = ts.reduce(function (a, t) { return a + (t.unread || 0); }, 0);
    if (un) h.appendChild(el('span', 'display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;box-sizing:border-box;border-radius:11px;background:#1F699E;color:#fff;font-size:12px;font-weight:800;', un > 99 ? '99+' : String(un)));
    wrap.appendChild(h);
    var v = el('a', 'position:absolute;top:-1.5px;right:-1.5px;height:33px;display:flex;align-items:center;font-size:13.5px;font-weight:700;color:#1F699E;background:#fff;border:1.5px solid #C9DFF3;border-radius:16.5px;padding:0 14px;text-decoration:none;', 'View');
    v.href = view;
    wrap.appendChild(v);
    ts.slice(0, 3).forEach(function (t) {
      var name = String(t.name || '').trim() || 'Someone';
      var line = el('div', 'display:flex;align-items:flex-start;gap:10px;margin-top:10px;font-size:14px;line-height:1.5;color:#2F3D4F;');
      var face = el('span', 'width:30px;height:30px;flex:none;border-radius:50%;overflow:hidden;background:#EEF1F5;color:#1F699E;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;', t.photo ? '' : name.charAt(0).toUpperCase());
      if (t.photo) { var i = el('img', 'width:100%;height:100%;object-fit:cover;'); i.alt = ''; i.src = t.photo; face.appendChild(i); }
      line.appendChild(face);
      var tx = el('div', 'flex:1;min-width:0;overflow-wrap:anywhere;', name + ' ');
      var a = el('a', 'color:#1F699E;text-decoration:none;', t.body || 'New message');
      a.href = t.code ? 'https://2appear.network/messages/?to=' + encodeURIComponent('c:' + t.code) : view;
      tx.appendChild(a);
      line.appendChild(tx);
      wrap.appendChild(line);
    });
    box.appendChild(wrap);
  }
  function drawTile(d) { ebTile(d); }
  window.cwGroupChat = {
    tileOnly: function (c) {
      if (!ctx) ctx = c;
      var gid = String(c.groupId || '');
      var kept = window.cwSaved ? cwSaved.get('gp-threads-' + gid) : null;
      if (kept) drawTile(kept);
      var k = keptSession();
      if (k) { session = session || k; me = me || k.split('.')[0]; tilePeek(gid); }
      else start().then(function (ok) { if (ok) tilePeek(gid); }).catch(function () {});
    },
    init: function (c) {
      chat.ctx = c;
      if (!ctx) ctx = c;
      var gid = String(c.groupId || '');
      var warmAndPeek = function () {
        api('/chat/warm', { body: { groupId: gid, id: c.meId, token: c.token ? c.token() : '' } }).catch(function () {});
        railPeek(gid, 3);
        tilePeek(gid);
      };
      savedPeeks(gid);
      var k = keptSession();
      if (k) { session = session || k; me = me || k.split('.')[0]; warmAndPeek(); }
      else start().then(function (ok) { if (ok) warmAndPeek(); else { peekDone(gid); tileDone(gid); } }).catch(function () { peekDone(gid); tileDone(gid); });
      if (window._gpView === 'chat' && !chat.box) this.open();
    },
    open: function () {
      if (!chat.ctx) return;
      if (!ctx) ctx = chat.ctx;
      chat.box = document.getElementById(chat.ctx.chatBoxId || 'gp-chat');
      if (!chat.box) return;
      chat.box.innerHTML = '';
      var ready = start().then(function (ok) {
        if (!ok) return false;
        return true;
      });
      if (window.cwSaved && cwSaved.get('gp-chat-' + chatGroupId())) { chatDraw(ready); return; }
      var w = el('div', 'font-size:14px;color:#2F3D4F;', '');
      w.appendChild(waitPill('Opening the chat…'));
      chat.box.appendChild(w);
      ready.then(function (ok) {
        if (!ok) { say(w, 'Sign in again to see the chat.', true); return; }
        chatDraw();
      }).catch(function () { say(w, 'The chat did not open. Reload the page to try again.', true); });
    },
    close: chatStop
  };

  window.cwGroupMessages = {
    back: function () {
      if (!ctx || (view === 'list' && !picking) || !view) return false;
      drawList();
      return true;
    },
    init: function (c) {
      ctx = c;
      var s = document.getElementById('gp-tile-msg-sub');
      if (s) s.textContent = 'Your conversations';
      session = keptSession();
      if (session) { me = session.split('.')[0]; tileRefresh(); }
      if (window._gpView === 'messages' && !box) { var t = ''; try { t = new URLSearchParams(location.search).get('to') || ''; } catch (e) {} try { var _ol = JSON.parse(sessionStorage.getItem('cw-offer-line') || 'null'); sessionStorage.removeItem('cw-offer-line'); if (t && _ol && String(_ol.to || '').toLowerCase() === t.toLowerCase() && _ol.line) window._cwPrefill = String(_ol.line).slice(0, 2000); } catch (e) {} this.open(t); }
    },
    open: function (to) {
      to = String(to || '').replace(/^c:/i, '');
      if (!ctx) return;
      box = document.getElementById(ctx.boxId || 'gp-messages');
      if (!box) return;
      box.innerHTML = '';
      var w = el('div', 'font-size:14px;color:#2F3D4F;', '');
      w.appendChild(waitPill('Opening your messages…'));
      box.appendChild(w);
      start().then(function (ok) {
        if (!ok) { say(w, 'Sign in again to see your messages.', true); return; }
        if (to) drawNew(to); else drawList();
      }).catch(function () { say(w, 'Your messages did not load. Reload the page to try again.', true); });
    },
    openThread: function (id) {
      if (!ctx) return;
      box = document.getElementById(ctx.boxId || 'gp-messages');
      if (!box) return;
      var self = this;
      start().then(function (ok) {
        if (!ok) { self.open(''); return; }
        drawThread(id);
      }).catch(function () { self.open(''); });
    },
    close: stopPoll
  };

  var SC_MAX = 8, scPoll = null;
  var SC_GATE = 'https://cw-api-gate.jessieupp.workers.dev';
  var SVG_ADD = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M19 8v6M16 11h6"/></svg>';
  var SVG_LEAVE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/></svg>';
  function scStop() { if (scPoll) { clearInterval(scPoll); scPoll = null; } }
  function scCall(path, body, retried) {
    return start().then(function (ok) {
      if (!ok) { var er = new Error('Sign in to see your messages.'); er.plain = true; throw er; }
      var b = { id: ctx.meId, token: token() };
      Object.keys(body || {}).forEach(function (k) { b[k] = body[k]; });
      return api(path, { body: b });
    }).then(function (d) {
      if (!retried && again(d)) return scCall(path, body, true);
      return d;
    });
  }
  function scCrumbs(parts) {
    var cr = document.getElementById('crumbs');
    if (!cr) return;
    cr.innerHTML = '';
    parts.forEach(function (p, i) {
      if (i) cr.appendChild(document.createTextNode(' / '));
      var a;
      if (p.href) { a = document.createElement('a'); a.href = p.href; a.textContent = p.text; }
      else a = el('span', 'font-weight:800;', p.text);
      cr.appendChild(a);
    });
    cr.style.display = '';
  }
  function scGroupHref(c) {
    var sl = String(c.groupSlug || '').split(',')[0].trim();
    return sl ? 'https://2appear.network/group/' + encodeURIComponent(sl) : 'https://2appear.network/group/?id=' + encodeURIComponent(c.groupId || '');
  }
  function scNames(people, withMe, more) {
    var others = (people || []).filter(function (p) { return !p.me; }).map(function (p) { return p.name.split(' ')[0] + (p.joined ? '' : ' (invited)'); });
    if (withMe) others.push('you');
    if (more) others.push(more + ' more invited');
    if (others.length <= 1) return others.join('');
    return others.slice(0, -1).join(', ') + ' and ' + others[others.length - 1];
  }
  function scTitle(c) { return c.name || scNames(c.people, false, 0) || 'Chat'; }
  function scRowOf(m) { return { id: m.id, mine: m.mine, name: m.from, role: '', body: m.body, at: m.at, photo: m.photo, removed: false }; }
  function scGroupPeople(gid) {
    return start().then(function () { return fetch(SC_GATE + '?action=getGroupBundle&codes=1&groupId=' + encodeURIComponent(gid) + '&me=' + encodeURIComponent(ctx.meId)); })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var ppl = ((d && d.attendees) || []).filter(function (p) { return p && p.code; }).map(function (p) {
          return { code: String(p.code), name: String(p.name || p.first || 'Someone').trim(), photo: p.photo || '' };
        }).filter(function (p) { return p.code !== me; });
        ppl.sort(function (a, b) { return a.name.localeCompare(b.name); });
        return { group: (d && d.group) || {}, people: ppl };
      });
  }
  function scPicker(host, pool, chosen, limit, withMe) {
    var chips = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px;');
    var field = el('div', 'position:relative;');
    var inp = el('input', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:10px 14px;border:1.5px solid #DDE4EE;border-radius:12px;background:#fff;color:#1A2E42;');
    inp.type = 'text'; inp.autocomplete = 'off'; inp.placeholder = 'Type a name'; inp.setAttribute('aria-label', 'Add someone');
    var list = el('div', 'display:none;position:absolute;left:0;right:0;top:100%;margin-top:4px;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;box-shadow:0 6px 18px rgba(26,46,66,.12);max-height:240px;overflow:auto;z-index:5;');
    field.appendChild(inp); field.appendChild(list);
    host.appendChild(chips); host.appendChild(field);
    function paint() {
      chips.innerHTML = '';
      chosen.forEach(function (c) {
        var p = pool.filter(function (x) { return x.code === c; })[0] || { name: 'Someone' };
        var chip = el('div', 'display:inline-flex;align-items:center;gap:8px;padding:5px 6px 5px 5px;border:1.5px solid #1F699E;background:#E6F1FB;border-radius:22px;font-size:14px;font-weight:700;color:#1A2E42;');
        chip.appendChild(photoCircle(p.photo, 24));
        chip.appendChild(el('span', '', p.name));
        var x = el('button', 'font:inherit;font-size:18px;line-height:1;border:0;background:none;color:#1F699E;cursor:pointer;padding:0 4px;', '×');
        x.type = 'button'; x.setAttribute('aria-label', 'Take ' + p.name + ' out');
        x.onclick = function () { chosen.splice(chosen.indexOf(c), 1); paint(); };
        chip.appendChild(x);
        chips.appendChild(chip);
      });
      if (withMe) {
        var mine = el('div', 'display:inline-flex;align-items:center;padding:5px 12px;border:1.5px solid #DDE4EE;border-radius:22px;font-size:14px;font-weight:700;color:#2F3D4F;', 'You');
        chips.appendChild(mine);
      }
      field.style.display = chosen.length >= limit ? 'none' : '';
    }
    function suggest() {
      var q = inp.value.trim().toLowerCase();
      list.innerHTML = '';
      if (!q) { list.style.display = 'none'; return; }
      var hits = pool.filter(function (p) { return chosen.indexOf(p.code) === -1 && p.name.toLowerCase().indexOf(q) > -1; }).slice(0, 8);
      if (!hits.length) list.appendChild(el('div', 'padding:10px 14px;font-size:14px;color:#6B7A8D;', 'No one in this group matches that name.'));
      hits.forEach(function (p) {
        var r = el('div', 'display:flex;gap:10px;align-items:center;padding:8px 14px;font-size:15px;color:#1A2E42;cursor:pointer;');
        r.appendChild(photoCircle(p.photo, 28)); r.appendChild(el('span', '', p.name));
        var pickIt = function () { chosen.push(p.code); inp.value = ''; list.style.display = 'none'; paint(); inp.focus(); };
        r.onmousedown = function (ev) { ev.preventDefault(); pickIt(); };
        r.ontouchstart = pickIt;
        list.appendChild(r);
      });
      list.style.display = 'block';
    }
    inp.addEventListener('input', suggest);
    inp.addEventListener('blur', function () { setTimeout(function () { list.style.display = 'none'; }, 150); });
    paint();
    return inp;
  }

  function scStart(host, o) {
    scStop();
    box = host;
    var gid = o.groupId;
    box.innerHTML = '';
    box.appendChild(waitPill('Opening Start a chat…'));
    scGroupPeople(gid).then(function (gp) {
      var g = gp.group || {}, pool = gp.people;
      var gname = String(g.name || '').trim() || 'this group';
      scCrumbs([{ text: 'My groups', href: 'https://2appear.network/mygroups/' }, { text: gname, href: scGroupHref({ groupSlug: g.slug, groupId: gid }) }, { text: 'Start a chat' }]);
      var chosen = [];
      (o.with || []).forEach(function (c) { if (chosen.length < SC_MAX - 1 && chosen.indexOf(c) === -1 && pool.some(function (p) { return p.code === c; })) chosen.push(c); });
      frame('Start a chat');
      box.appendChild(el('div', 'font-size:16px;font-weight:700;color:#1A2E42;margin:4px 0 8px;', 'Who is in it'));
      var inp = scPicker(box, pool, chosen, SC_MAX - 1, true);
      inp.placeholder = 'Add someone from ' + gname;
      box.appendChild(el('div', 'font-size:13px;color:#6B7A8D;margin-top:6px;line-height:1.45;', 'Up to 8 people, you included. Only members of this group. Each person joins before they see the chat.'));
      box.appendChild(el('label', 'display:block;font-size:16px;font-weight:700;color:#1A2E42;margin:16px 0 6px;', 'Name it (optional)'));
      var nm = el('input', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:10px 14px;border:1.5px solid #DDE4EE;border-radius:12px;background:#fff;color:#1A2E42;');
      nm.type = 'text'; nm.maxLength = 60; nm.id = 'sc-name'; box.lastChild.htmlFor = 'sc-name';
      var word = String(o.word || '').trim();
      if (word) nm.value = word.charAt(0).toUpperCase() + word.slice(1);
      box.appendChild(nm);
      box.appendChild(el('div', 'font-size:16px;font-weight:700;color:#1A2E42;margin:16px 0 6px;', 'Say why'));
      var ta = el('textarea', 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:12px;padding:10px 12px;min-height:110px;resize:vertical;');
      ta.placeholder = 'Write a first message'; ta.setAttribute('aria-label', 'First message'); ta.maxLength = 2000;
      box.appendChild(ta);
      grows(ta);
      var bar = el('div', 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;');
      var go = btn('Start chat'), cancel = btn('Cancel', 'quiet');
      var note = el('span', 'font-size:14px;font-weight:700;');
      cancel.onclick = function () { if (history.length > 1) history.back(); else location.href = '/messages/'; };
      bar.appendChild(go); bar.appendChild(cancel); bar.appendChild(note);
      box.appendChild(bar);
      go.onclick = function () {
        if (!chosen.length) { say(note, 'Choose who is in it.', true); inp.focus(); return; }
        if (!ta.value.trim()) { say(note, 'Write a first message.', true); ta.focus(); return; }
        go.disabled = true; cancel.disabled = true;
        say(note, 'Starting the chat. This can take up to a minute.');
        scCall('/small/start', { groupId: gid, to: chosen.slice(), name: nm.value, body: ta.value }).then(function (d) {
          if (d && d.started) { location.href = '/messages/?chat=' + encodeURIComponent(d.chatId) + (d.skipped ? '&skipped=' + d.skipped : ''); return; }
          go.disabled = false; cancel.disabled = false;
          say(note, (d && d.message) || 'That did not go through. Try again.', true);
        }).catch(function () { go.disabled = false; cancel.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
      };
    }).catch(function () { box.innerHTML = ''; box.appendChild(el('div', 'font-size:14px;color:#7A2410;', 'This group did not load. Reload the page to try again.')); });
  }

  function scRoom(host, id, o) {
    scStop();
    var at = document.getElementById('all-tab');
    if (at) at.hidden = true;
    box = host;
    box.innerHTML = '';
    box.appendChild(waitPill('Opening the chat…'));
    scCall('/small/chat', { chatId: id }).then(function (d) {
      if (!d || d.status !== 'ok') { box.innerHTML = ''; box.appendChild(el('div', 'font-size:14px;color:#2F3D4F;', (d && d.message) || 'That chat could not be found.')); return; }
      var c = d.chat, title = scTitle(c);
      scCrumbs([{ text: 'My messages', href: '/messages/' }, { text: title }]);
      box.innerHTML = '';
      var head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;');
      var titleBox = el('div', 'min-width:0;');
      titleBox.appendChild(el('div', 'font-size:17px;font-weight:800;color:#1A2E42;', title));
      var sub = el('div', 'font-size:13px;color:#6B7A8D;margin-top:2px;', scNames(c.people, true, c.moreInvited) + ' · from ');
      var ga = document.createElement('a'); ga.href = scGroupHref(c); ga.textContent = c.groupName || 'the group';
      ga.setAttribute('style', 'color:#1F699E;font-weight:700;');
      sub.appendChild(ga);
      titleBox.appendChild(sub);
      head.appendChild(titleBox);
      box.appendChild(head);

      if (c.status === 'invited') {
        var first = d.lines[0];
        var starter = c.invitedBy || (first ? first.from : 'Someone');
        box.appendChild(el('div', 'font-size:15px;color:#1A2E42;line-height:1.5;margin:6px 0 10px;', starter + (c.startedByMe ? '' : (first ? ' started this chat with you.' : ' added you to this chat.')) + ' Join to see it and get its messages.'));
        if (first) box.appendChild(chatRow(scRowOf(first), { role: '' }));
        var acts = el('div', 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;');
        var yes = btn('Join'), no = btn('No thanks', 'quiet');
        var note0 = el('span', 'font-size:14px;font-weight:700;');
        var answer = function (what) {
          yes.disabled = true; no.disabled = true;
          say(note0, what === 'join' ? 'Joining. This can take up to a minute.' : '');
          scCall('/small/respond', { chatId: c.id, action: what }).then(function (r) {
            if (what === 'decline') { location.href = '/messages/'; return; }
            if (r && r.joined) { scRoom(host, id, o); return; }
            if (r && r.gone) { say(note0, r.message || 'This chat is no longer open to join.', true); return; }
            yes.disabled = false; no.disabled = false;
            say(note0, (r && r.message) || 'That did not go through. Try again.', true);
          }).catch(function () { yes.disabled = false; no.disabled = false; say(note0, 'That did not reach the server. Try again in a moment.', true); });
        };
        yes.onclick = function () { answer('join'); };
        no.onclick = function () { answer('decline'); };
        acts.appendChild(yes); acts.appendChild(no); acts.appendChild(note0);
        box.appendChild(acts);
        return;
      }

      var headBtns = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
      head.appendChild(headBtns);
      var ask = askBox(head);
      var addB = roundBtn('Add people'); addB.innerHTML = SVG_ADD;
      var moon = muteMoon(ask, 'You will stop receiving email notifications of this chat’s messages. You can still open the chat and read everything. Tap the moon again any time to unmute.', function (want) {
        return scCall('/small/mute', { chatId: c.id, muted: want }).then(function (r) { return r && r.status === 'ok' ? !!r.muted : null; });
      });
      moon.paint(c.muted);
      var leaveB = roundBtn('Leave this chat'); leaveB.innerHTML = SVG_LEAVE;
      headBtns.appendChild(addB); headBtns.appendChild(moon.btn); headBtns.appendChild(leaveB);
      var scGear = enterGear();
      if (scGear) headBtns.appendChild(scGear);
      leaveB.onclick = function () {
        addBox.style.display = 'none';
        ask.ask('Leave this chat?', 'You will stop seeing its messages and getting its emails. The others keep the chat.', 'Yes, leave', 'Stay', function (done) {
          scCall('/small/leave', { chatId: c.id }).then(function () { location.href = '/messages/'; }).catch(function () { done(); });
        });
      };

      var addBox = el('div', 'display:none;background:#F7FBFF;border:1.5px solid #C9DFF3;border-radius:12px;padding:12px 14px;margin-bottom:10px;');
      box.appendChild(addBox);
      addB.onclick = function () {
        if (addBox.style.display !== 'none') { addBox.style.display = 'none'; return; }
        ask.hide();
        addBox.style.display = ''; addBox.innerHTML = '';
        addBox.appendChild(waitPill('Looking up ' + (c.groupName || 'the group') + '…'));
        scGroupPeople(c.groupId).then(function (gp) {
          var inNow = (c.people || []).map(function (p) { return p.code; });
          var pool = gp.people.filter(function (p) { return inNow.indexOf(p.code) === -1; });
          var room = SC_MAX - (c.people || []).length - (c.moreInvited || 0);
          addBox.innerHTML = '';
          addBox.appendChild(el('div', 'font-weight:800;color:#1A2E42;margin-bottom:8px;', 'Add people'));
          if (room < 1) { addBox.appendChild(el('div', 'font-size:14px;color:#2F3D4F;', 'This chat has 8 people, the most it can hold.')); return; }
          var picked = [];
          var pin = scPicker(addBox, pool, picked, room, false);
          pin.placeholder = 'Add someone from ' + (c.groupName || 'this group');
          addBox.appendChild(el('div', 'font-size:13px;color:#6B7A8D;margin-top:6px;', 'They join before they see the chat.'));
          var row = el('div', 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;');
          var inv = btn('Invite'), shut = btn('Cancel', 'quiet'), an = el('span', 'font-size:14px;font-weight:700;');
          shut.onclick = function () { addBox.style.display = 'none'; };
          inv.onclick = function () {
            if (!picked.length) { say(an, 'Choose someone to add.', true); return; }
            inv.disabled = true; say(an, 'Inviting. This can take up to a minute.');
            scCall('/small/add', { chatId: c.id, to: picked.slice() }).then(function (r) {
              inv.disabled = false;
              if (r && r.status === 'ok') { scRoom(host, id, { skipped: r.skipped }); return; }
              say(an, (r && r.message) || 'That did not go through. Try again.', true);
            }).catch(function () { inv.disabled = false; say(an, 'That did not reach the server. Try again in a moment.', true); });
          };
          row.appendChild(inv); row.appendChild(shut); row.appendChild(an);
          addBox.appendChild(row);
        }).catch(function () { addBox.innerHTML = ''; addBox.appendChild(el('div', 'font-size:14px;color:#7A2410;', 'The group did not load. Try again in a moment.')); });
      };

      if (!d.noteSeen) {
        var nb = el('div', 'background:#E6F1FB;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45;color:#1A2E42;margin-bottom:10px;');
        nb.appendChild(el('div', '', 'Everyone here gets an email for new messages unless they mute the chat. If you leave, the others keep the chat.'));
        var got = btn('Got it'); got.style.marginTop = '10px';
        got.onclick = function () {
          got.disabled = true;
          scCall('/small/note/seen', {}).then(function (r) { if (r && r.status === 'ok') nb.remove(); else got.disabled = false; }).catch(function () { got.disabled = false; });
        };
        nb.appendChild(got);
        box.appendChild(nb);
      }
      var sk = parseInt((o && o.skipped) || '0', 10) || 0;
      if (sk) box.appendChild(el('div', 'font-size:14px;color:#2F3D4F;margin-bottom:10px;', (sk === 1 ? 'One person you picked is' : sk + ' people you picked are') + ' not taking messages right now, so they were not invited.'));

      var st = { role: '', onPin: null, onDelete: null };
      var feed = el('div', 'display:flex;flex-direction:column;max-height:460px;overflow:auto;padding-right:4px;');
      box.appendChild(feed);
      var fk = scrollKit(feed);
      var fitter = fitChat(box, feed);
      var fsrch = searchBar(box, feed.parentNode === box ? feed : feed.parentNode, feed, '');
      var empty = el('div', 'font-size:14px;color:#2F3D4F;padding:8px 0;', 'No messages yet. Say hello.');
      var bar = el('div', 'display:flex;gap:8px;margin-top:12px;align-items:flex-end;');
      var ta = el('textarea', 'flex:1;min-width:0;font:inherit;font-size:15px;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:18px;padding:9px 14px;min-height:42px;resize:vertical;');
      ta.placeholder = 'Write to ' + (scNames((c.people || []).filter(function (p) { return p.joined; }), false, 0) || 'the chat'); ta.maxLength = 2000;
      var send = btn('Send');
      typing(ta, send);
      bar.appendChild(ta); bar.appendChild(send);
      if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) { bar.style.flexDirection = 'column'; bar.style.alignItems = 'stretch'; ta.style.flex = 'none'; ta.style.width = '100%'; ta.style.boxSizing = 'border-box'; ta.style.fontSize = '16px'; send.style.alignSelf = 'flex-end'; }
      box.appendChild(bar);
      var note = el('div', 'font-size:14px;font-weight:700;margin-top:6px;');
      box.appendChild(note);
      st.rx = { map: d.reactions || null, send: function (lid, code) { return scCall('/small/react', { chatId: c.id, lineId: Number(lid), reaction: code }); }, fail: function (t) { say(note, t, true); } };
      function paintLines(lines) {
        var nearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80;
        var keep = {};
        lines.forEach(function (m) { keep[String(m.id)] = 1; });
        Array.prototype.slice.call(feed.children).forEach(function (r) { var k = r.getAttribute('data-mid'); if (k && !keep[k]) r.remove(); });
        var added = false, mineNew = false;
        lines.forEach(function (m) {
          if (feed.querySelector('[data-mid="' + m.id + '"]')) return;
          feed.appendChild(chatRow(scRowOf(m), st)); added = true; if (m.mine) mineNew = true;
        });
        if (!feed.querySelector('[data-mid]')) { if (!empty.parentNode) feed.appendChild(empty); }
        else if (empty.parentNode) empty.remove();
        if (added && (nearBottom || mineNew)) { feed.scrollTop = feed.scrollHeight; if (fk) { feed._stuck = true; fk.bottom(); } }
        else if (added && fk) { feed._stuck = false; fk.pill(); }
        fsrch.apply();
      }
      st.onDelete = function (m, rowEl) {
        var old = rowEl.querySelector('.gp-del-ask');
        if (old) { old.remove(); return; }
        var a = el('div', 'margin-top:6px;'); a.className = 'gp-del-ask';
        a.appendChild(el('div', 'font-size:13.5px;color:#1A2E42;margin-bottom:6px;', 'Delete this message? It disappears for everyone in the chat.'));
        var r2 = el('div', 'display:flex;gap:8px;');
        var y = btn('Yes, delete'), n = btn('No', 'quiet');
        y.onclick = function () {
          y.disabled = true;
          scCall('/small/delete', { chatId: c.id, lineId: m.id }).then(function (x) {
            if (x && x.status === 'ok') { rowEl.remove(); if (!feed.querySelector('[data-mid]')) feed.appendChild(empty); return; }
            y.disabled = false; say(note, (x && x.message) || 'That did not go through.', true);
          }).catch(function () { y.disabled = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
        };
        n.onclick = function () { a.remove(); };
        r2.appendChild(y); r2.appendChild(n); a.appendChild(r2);
        (rowEl._mb || rowEl).appendChild(a);
        showAsk(a);
      };
      paintLines(d.lines || []);
      feed.scrollTop = feed.scrollHeight;
      fitter.open();
      var refresh = function () {
        if (document.hidden) return;
        scCall('/small/chat', { chatId: id }).then(function (r) {
          if (r && r.status === 'ok' && r.chat && r.chat.status === 'joined') { paintLines(r.lines || []); rxSet(feed, st.rx, r.reactions); }
        }).catch(function () {});
      };
      scPoll = setInterval(refresh, 15000);
      send.onclick = function () {
        var t = ta.value.trim();
        if (!t) return;
        send.disabled = true; ta.readOnly = true; say(note, '');
        scCall('/small/send', { chatId: c.id, body: t }).then(function (r) {
          send.disabled = false; ta.readOnly = false;
          if (r && r.sent) { ta.value = ''; ta.cwGrow(); ta.focus(); refresh(); return; }
          say(note, (r && r.message) || 'That did not go through.', true);
        }).catch(function () { send.disabled = false; ta.readOnly = false; say(note, 'That did not reach the server. Try again in a moment.', true); });
      };
    }).catch(function (e) { box.innerHTML = ''; box.appendChild(el('div', 'font-size:14px;color:#2F3D4F;', (e && e.plain && e.message) || 'The chat did not open. Reload the page to try again.')); });
  }

  function scList(host) {
    scCall('/small/list', {}).then(function (d) {
      var chats = (d && d.chats) || [];
      if (!chats.length) return;
      host.innerHTML = '';
      host.appendChild(el('div', 'font-size:17px;font-weight:800;color:#1A2E42;margin-bottom:12px;', 'Chats with a few people'));
      var list = el('div', 'display:flex;flex-direction:column;gap:10px;');
      chats.forEach(function (c) {
        var row = el('a', 'display:flex;gap:14px;align-items:center;padding:14px 16px;border:1.5px solid ' + (c.unread || c.status === 'invited' ? '#B5D3EA' : '#DDE4EE') + ';border-radius:14px;background:' + (c.unread || c.status === 'invited' ? '#F7FBFF' : '#fff') + ';text-decoration:none;color:#1A2E42;');
        row.href = '/messages/?chat=' + encodeURIComponent(c.id);
        var txt = el('div', 'flex:1;min-width:0;');
        var top = el('div', 'display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;');
        top.appendChild(el('b', 'font-size:16px;color:#1A2E42;', scTitle(c)));
        if (c.last && c.last.at) top.appendChild(el('span', 'font-size:12.5px;color:#6B7A8D;margin-left:auto;', when(c.last.at)));
        txt.appendChild(top);
        var line = c.status === 'invited'
          ? (c.invitedBy || 'Someone') + ' invited you to a chat in ' + (c.groupName || 'a group')
          : (c.last ? (c.last.mine ? 'You' : String(c.last.from || 'Someone').split(' ')[0]) + ': ' + c.last.body : scNames(c.people, true, c.moreInvited));
        txt.appendChild(el('div', 'font-size:14px;margin-top:2px;color:#2F3D4F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', line));
        row.appendChild(txt);
        if (c.status === 'invited') row.appendChild(el('span', 'border-radius:11px;background:#1F699E;color:#fff;font-size:12px;font-weight:800;padding:3px 9px;flex:none;', 'Join?'));
        else if (c.unread) row.appendChild(el('span', 'min-width:22px;height:22px;border-radius:11px;background:#1F699E;color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0 6px;flex:none;', String(c.unread > 99 ? '99+' : c.unread)));
        row.appendChild(el('span', 'font-size:22px;line-height:1;color:#7FB6E2;flex:none;', '›'));
        list.appendChild(row);
      });
      host.appendChild(list);
      host.hidden = false;
    }).catch(function () {});
  }

  window.cwSmallChats = {
    init: function (o) { if (!ctx) ctx = { meId: o.meId, token: o.token }; },
    start: scStart,
    room: scRoom,
    list: scList
  };
})();
