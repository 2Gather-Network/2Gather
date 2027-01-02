// Copyright 2026 DayBalancer LLC. All rights reserved.
(function () {
  var GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var KEEP = 'cw-eco-list', PAGE = 50;
  var ME = '', PEOPLE = null, SHOWN = PAGE, OPEN = {}, ACT = {}, ON = false, BACK = 'contacts', ASKING = false, ONLINE_NOW = null;

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function el(tag, text, css, cls) {
    var n = document.createElement(tag);
    if (text) { n.textContent = text; }
    if (css) { n.style.cssText = css; }
    if (cls) { n.className = cls; }
    return n;
  }
  function ask(action, extra) {
    var u = GS + '?action=' + action + '&appearId=' + encodeURIComponent(ME) + '&meToken=' + encodeURIComponent(ls('cw-token')) + (extra || '') + '&t=' + Date.now();
    return fetch(u, { cache: 'no-store' }).then(function (r) { return r.json(); });
  }
  function when(v) {
    if (!v) { return ''; }
    var d = new Date(v);
    if (isNaN(d.getTime())) { return String(v); }
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function day(v) {
    if (!v) { return ''; }
    var s = String(v), d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T12:00:00' : s);
    return isNaN(d.getTime()) ? s : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function seenWithin(v) {
    var t = v ? new Date(v).getTime() : NaN;
    if (isNaN(t)) { return ''; }
    var days = (Date.now() - t) / 86400000;
    if (days <= 1) { return 'Within the last day'; }
    if (days <= 31) { return 'Within the last month'; }
    if (days <= 92) { return 'Within the last quarter'; }
    if (days <= 366) { return 'Within the last year'; }
    return 'Within the last ' + Math.ceil(days / 365.25) + ' years';
  }
  function nameOf(p) { return p.name || p.emails[0] || 'No name'; }
  function initials(s) { return String(s).split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }

  function start() {
    try { sessionStorage.removeItem(KEEP); } catch (e) {}
    var me = null, real = '';
    try { me = window.CW && CW.me(); real = window.CW && typeof CW.realMe === 'function' ? String(CW.realMe().id || '') : ''; } catch (e) {}
    ME = me && me.id ? String(me.id).trim() : '';
    if (!ME || (real && real !== ME)) { why('Sign in with your own super admin account to see the star.'); return; }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (tries > 400) { clearInterval(timer); why('No star: this account was not confirmed as super admin and support.'); return; }
      var add = document.getElementById('add'), seg = document.getElementById('ctabs');
      if (!operator() || !add || !seg || !add.parentNode) { return; }
      clearInterval(timer);
      build(add, seg);
    }, 300);
  }

  function operator() {
    if (window.CW_OPERATOR_OK === true) { return true; }
    try { var f = JSON.parse(ls('cw-super-for') || 'null'); return !!(f && f.op === true && ls('cw-super') === 'yes'); } catch (e) { return false; }
  }

  function why(text) {
    if (!window.CW_ECO_TEST) { return; }
    var wrap = document.querySelector('.wrap');
    if (wrap) { wrap.insertBefore(el('p', text, 'background:#fff;border:1.5px solid #1F699E;border-radius:14px;padding:12px 16px;margin:0 0 14px;font-size:14px;'), wrap.firstChild); }
  }

  function build(add, seg) {
    var star = el('button', '\u2606', 'width:26px;height:26px;flex:none;padding:0;border:1.5px solid #B9D3EA;border-radius:50%;background:#fff;color:#5A6878;font-size:17px;line-height:22px;text-align:center;cursor:pointer;font-family:inherit;');
    star.type = 'button';
    star.id = 'eco-star';
    star.setAttribute('aria-pressed', 'false');
    star.setAttribute('aria-label', 'Show ecosystem');
    add.parentNode.insertBefore(star, add);
    var area = document.getElementById('body');
    function fits() { star.style.display = area && area.hidden ? 'none' : ''; }
    fits();
    if (area) { new MutationObserver(fits).observe(area, { attributes: true, attributeFilter: ['hidden'] }); }

    document.head.appendChild(el('style', '@media(max-width:600px){#ctabs.eco-four{flex-wrap:wrap;}#ctabs.eco-four .tab{flex:1 1 calc(50% - 8px);}}'));

    var tab = el('button', '', '', 'tab');
    tab.type = 'button';
    tab.setAttribute('data-t', 'eco');
    tab.hidden = true;
    tab.style.display = 'none';
    var l1 = el('span', '', '', 'tabl1'), count = el('span', '', ''), ic = el('span', '', '', 'tabic');
    count.id = 'tn-eco';
    l1.appendChild(count);
    l1.appendChild(document.createTextNode(' Ecosystem'));
    ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
    tab.appendChild(l1);
    tab.appendChild(ic);
    seg.appendChild(tab);

    var panel = el('div');
    panel.id = 'cp-eco';
    panel.setAttribute('data-cp', 'eco');
    panel.hidden = true;
    var find = el('input', '', 'width:100%;box-sizing:border-box;margin:10px 0;');
    find.type = 'search';
    find.id = 'eco-find';
    find.autocomplete = 'off';
    find.placeholder = 'Search by name or email';
    find.setAttribute('aria-label', 'Search by name or email');
    var busy = el('p', 'Updating...', '', 'cw-loading');
    busy.id = 'eco-busy';
    busy.hidden = true;
    var say = el('p', '', 'font-size:14px;margin:8px 0;');
    say.id = 'eco-say';
    var now = el('p', '', 'font-size:14px;margin:8px 0;');
    now.id = 'eco-now';
    now.hidden = true;
    var list = el('div');
    list.id = 'eco-list';
    var more = el('button', 'Show more', 'margin-top:14px;', 'btn ghost');
    more.type = 'button';
    more.id = 'eco-more';
    more.hidden = true;
    more.style.display = 'none';
    [find, busy, now, say, list, more].forEach(function (n) { panel.appendChild(n); });
    seg.parentNode.appendChild(panel);

    find.oninput = function () { SHOWN = PAGE; draw(); };
    more.onclick = function () { SHOWN += PAGE; draw(); };
    tab.onclick = function () { show(); };
    star.onclick = function () {
      ON = !ON;
      star.textContent = ON ? '\u2605' : '\u2606';
      star.style.color = ON ? '#D99A00' : '#5A6878';
      star.setAttribute('aria-pressed', ON ? 'true' : 'false');
      star.setAttribute('aria-label', ON ? 'Hide ecosystem' : 'Show ecosystem');
      tab.hidden = !ON;
      tab.style.display = ON ? '' : 'none';
      seg.classList.toggle('eco-four', ON);
      if (ON) {
        var cur = seg.querySelector('.tab.on');
        BACK = cur ? cur.getAttribute('data-t') : 'contacts';
        show();
        load();
      } else if (!panel.hidden) {
        var go = seg.querySelector('[data-t="' + BACK + '"]');
        if (go) { go.click(); }
      }
    };
  }

  function show() {
    Array.prototype.forEach.call(document.querySelectorAll('#ctabs .tab'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === 'eco'); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-cp]'), function (p) { p.hidden = p.getAttribute('data-cp') !== 'eco'; });
  }

  function load() {
    var busy = document.getElementById('eco-busy'), say = document.getElementById('eco-say');
    if (ASKING) { return; }
    ASKING = true;
    busy.hidden = false;
    say.textContent = '';
    ask('ecoList').then(function (d) {
      ASKING = false;
      busy.hidden = true;
      if (!d || d.status !== 'ok') { say.textContent = 'The list did not load. Press the star twice to try again.'; return; }
      PEOPLE = d.people;
      ONLINE_NOW = typeof d.onlineNow === 'number' ? d.onlineNow : null;
      draw();
    }).catch(function () {
      ASKING = false;
      busy.hidden = true;
      say.textContent = 'The list did not load. Press the star twice to try again.';
    });
  }

  function draw() {
    var list = document.getElementById('eco-list');
    if (!list || !PEOPLE) { return; }
    var q = document.getElementById('eco-find').value.trim().toLowerCase();
    var hits = !q ? PEOPLE : PEOPLE.filter(function (p) { return (p.name + ' ' + p.emails.join(' ')).toLowerCase().indexOf(q) > -1; });
    document.getElementById('tn-eco').textContent = PEOPLE.length;
    var now = document.getElementById('eco-now');
    now.hidden = ONLINE_NOW === null;
    now.textContent = ONLINE_NOW === null ? '' : ONLINE_NOW + ' online now';
    list.textContent = '';
    hits.slice(0, SHOWN).forEach(function (p) { list.appendChild(row(p)); });
    document.getElementById('eco-more').hidden = hits.length <= SHOWN;
    document.getElementById('eco-more').style.display = hits.length <= SHOWN ? 'none' : '';
    document.getElementById('eco-say').textContent = hits.length ? '' : 'No one matches that search.';
  }

  function row(p) {
    var key = p.id || p.emails[0];
    var box = el('div', '', 'border-bottom:1px solid #DDE4EE;padding:10px 0;');
    var line = el('div', '', 'display:flex;align-items:center;gap:12px;');
    var av = el('span', initials(nameOf(p)), '', 'av');
    if (p.photo) {
      var img = el('img', '', 'width:100%;height:100%;object-fit:cover;border-radius:50%;');
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = function () { av.textContent = initials(nameOf(p)); };
      img.src = p.photo;
      av.textContent = '';
      av.appendChild(img);
    }
    if (p.online) {
      var dot = el('span', '', 'position:absolute;right:-2px;bottom:-2px;width:14px;height:14px;border-radius:50%;background:#12A150;border:2px solid #fff;box-sizing:border-box;', 'cw-online-dot');
      dot.setAttribute('role', 'img');
      dot.setAttribute('aria-label', 'Online');
      dot.title = 'Online';
      av.style.position = 'relative';
      av.style.overflow = 'visible';
      av.appendChild(dot);
    }
    var nm = el('div', nameOf(p), 'flex:1;min-width:0;font-weight:700;overflow-wrap:anywhere;');
    var btn = el('button', OPEN[key] ? 'Hide card' : 'Show card', 'flex:none;', 'btn ghost');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', OPEN[key] ? 'true' : 'false');
    btn.onclick = function () {
      OPEN[key] = !OPEN[key];
      box.parentNode.replaceChild(row(p), box);
    };
    line.appendChild(av);
    line.appendChild(nm);
    line.appendChild(btn);
    box.appendChild(line);
    if (OPEN[key]) { box.appendChild(card(p, key)); }
    return box;
  }

  function field(box, label, lines) {
    var f = el('div', '', 'margin:0 0 10px;');
    f.appendChild(el('div', label, 'font-size:13px;font-weight:700;color:#5A6878;'));
    var has = lines.filter(Boolean);
    (has.length ? has : ['None']).forEach(function (t) { f.appendChild(el('div', t, 'font-size:13px;line-height:1.5;overflow-wrap:anywhere;')); });
    box.appendChild(f);
  }

  function rule(box) { box.appendChild(el('hr', '', 'border:0;border-top:1px solid #DDE4EE;margin:12px 0;')); }
  function head(box, text) { box.appendChild(el('div', text, 'font-size:15px;font-weight:700;margin:0 0 10px;')); }
  function waiting() { return el('span', 'Updating...', 'font-size:13px;', 'cw-loading'); }
  function count(box, label, d, name) {
    var line = el('div', '', 'font-size:13px;line-height:1.7;');
    line.appendChild(el('span', label + ': ', 'font-weight:700;color:#5A6878;'));
    if (!d) { line.appendChild(waiting()); }
    else { var v = d.counts ? d.counts[name] : null; line.appendChild(document.createTextNode(v === null || v === undefined ? 'Could not read' : String(v))); }
    box.appendChild(line);
  }
  function events(box, label, d, which) {
    if (!d) { field(box, label, ['Updating...']); box.lastChild.lastChild.className = 'cw-loading'; return; }
    if (!d.events) { field(box, label, ['Could not read']); return; }
    field(box, label, d.events[which].map(function (x) { return x.name + (x.at ? ', ' + day(x.at) : ''); }));
  }

  function card(p, key) {
    var box = el('div', '', 'border:1.5px solid #C9DFF3;border-radius:12px;margin-top:10px;padding:12px 14px;');
    var got = p.id ? ACT[key] : { items: [], missing: [], counts: null, events: { hosted: [], joined: [] } };
    var d = got && got.items ? got : null;

    field(box, 'Last seen', [seenWithin(p.lastSeen)]);
    field(box, 'Stage', [p.stage]);
    count(box, '# of people met', d, 'met');
    count(box, '# of contacted', d, 'contacted');
    count(box, '# of connections', d, 'connections');
    count(box, '# of connections of 1st degree connections', d, 'second');
    count(box, '# of introductions made', d, 'introsMade');
    count(box, '# of introductions received', d, 'introsReceived');
    count(box, '# of appreciations made', d, 'thanksMade');
    count(box, '# of appreciations received', d, 'thanksReceived');
    rule(box);

    head(box, 'Activity');
    field(box, 'Groups hosted', p.groups.filter(function (g) { return g.role !== 'member'; }).map(function (g) { return g.name + (g.role === 'cohost' ? ' (co-host)' : ''); }));
    field(box, 'Groups joined', p.groups.filter(function (g) { return g.role === 'member'; }).map(function (g) { return g.name + (g.at ? ', ' + day(g.at) : ''); }));
    events(box, 'Events hosted', d, 'hosted');
    events(box, 'Events joined', d, 'joined');
    rule(box);

    field(box, 'Email', p.emails);
    field(box, 'Origin', [p.origin]);
    field(box, 'First sign-in', [when(p.firstIn)]);
    field(box, 'Date joined', [when(p.joined)]);
    field(box, 'ID', p.ids);
    if (p.test) { field(box, 'Account', ['Test account']); }
    if (d && d.missing && d.missing.length) { box.appendChild(el('div', 'Could not read: ' + d.missing.join(', '), 'font-size:13px;color:#5A6878;')); }

    var act = el('div');
    box.appendChild(act);
    activity(p, key, act);
    return box;
  }

  function activity(p, key, into) {
    into.textContent = '';
    if (!p.id) { return; }
    var d = ACT[key];
    if (d && d.items) {
      rule(into);
      field(into, 'History', d.items.map(function (i) { return (when(i.at) || 'No date') + ', ' + i.what + (i.about ? ': ' + i.about : ''); }));
      if (d.more) { into.appendChild(el('div', d.more + ' older ones are not shown.', 'font-size:13px;color:#5A6878;')); }
      return;
    }
    if (d === 'asking') { return; }
    ACT[key] = 'asking';
    ask('ecoPerson', '&person=' + encodeURIComponent(p.id)).then(function (r) {
      ACT[key] = r && r.status === 'ok' ? r : null;
      if (!ACT[key]) { failed(into); return; }
      draw();
    }).catch(function () {
      ACT[key] = null;
      failed(into);
    });
  }

  function failed(into) {
    var box = into.parentNode;
    if (box) { Array.prototype.forEach.call(box.querySelectorAll('.cw-loading'), function (n) { n.className = ''; n.textContent = 'Could not read'; }); }
    into.textContent = 'Activity did not load. Hide the card and show it again.';
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
