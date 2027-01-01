(function (w, d) {
  'use strict';
  if (w.cwWorkLines) { return; }
  var API = 'https://cw-api-gate.jessieupp.workers.dev';
  var PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z"/></svg>';
  var EXCH = ['Gift', 'Trade', 'Time bank', 'Care rotation', 'Skill share', 'Repair'];
  var ALIAS = { 'Host a job shadow': 'Job shadow', 'Time banks': 'Time bank', 'Care cooperatives': 'Care rotation', 'Repair caf\u00e9s': 'Repair', 'Skill shares': 'Skill share' };
  var GIG = ['House sitting', 'Pet sitting', 'Transportation', 'Home care', 'Child care', 'Elder care'];
  var ROLES = ['Casual', 'Volunteer', 'Service provider', 'Performer', 'Creator', 'Maker', 'Competitor', 'Coach', 'Mentor', 'Consultant', 'Facilitator', 'Trainer', 'Host'];
  var PAID = ['jobTypes', 'jobWhere', 'jobHow', 'projectKinds', 'projectHow', 'paidHow', 'openToPaidWork'];
  var DIRECT = ['workKinds'].concat(PAID, ['unpaidHow', 'openToUnpaidWork', 'openToUnpaidTime', 'gigWork', 'workRoles', 'languages']);
  var MORE = {
    Jobs: [['jobHow', 'How would you work?', ['Freelance/gig work', 'Subcontractor work', 'Through my own entity']], ['jobTypes', 'What type of jobs are you open to?', ['Full-time', 'Part-time']], ['jobWhere', 'Where do you prefer working?', ['Onsite', 'Hybrid', 'Remote']]],
    Projects: [['projectHow', 'How would you work?', ['Solo work', 'Collaborative work']]]
  };
  var UNPAID = ['Mentor', 'Advisor', 'Board member', 'Tutor', 'Volunteer', 'Intern', 'Job shadow'];
  var ALL = DIRECT.concat(['sectors', 'focus', 'careFocus']);
  var C = null, N = null, O = null, H = null, L = {}, ed = null, busy = false, timer = 0, skills = [], cares = [], salary = false, sectorKey = 'domainsTags';

  function el(t, c, x) { var e = d.createElement(t); if (c) { e.className = c; } if (x != null) { e.textContent = x; } return e; }
  function low(x) { return String(x || '').replace(/^[^\p{L}\p{N}]+/u, '').trim().toLowerCase(); }
  function split(v, re) { return (Array.isArray(v) ? v : String(v || '').split(re || '|')).map(function (x) { return String(x || '').trim(); }).filter(Boolean); }
  function bare(x) { return String(x).split(':')[0].trim(); }
  function at(list, v) { var k = low(bare(v)); for (var i = 0; i < list.length; i++) { if (low(bare(list[i])) === k) { return i; } } return -1; }
  function has(list, v) { return at(list, v) > -1; }
  function put(list, v) { if (!has(list, v)) { list.push(v); } }
  function cut(list, v) { var i = at(list, v); if (i > -1) { list.splice(i, 1); } }
  function copy(o) { var r = {}; ALL.forEach(function (f) { r[f] = o[f].slice(); }); return r; }
  function same(a, b) { return a.join('|') === b.join('|'); }
  function diff() { return ALL.filter(function (f) { return !same(C[f], N[f]); }); }

  function read(raw) {
    var s = {};
    DIRECT.forEach(function (f) { s[f] = split(raw[f], f === 'languages' ? /[|,]/ : '|'); });
    var how = []; s.unpaidHow.forEach(function (v) { put(how, ALIAS[v] || v); }); s.unpaidHow = how;
    var where = []; s.jobWhere.forEach(function (v) { put(where, v.replace(/^(Onsite|Remote) full-time$/i, '$1')); }); s.jobWhere = where;
    sectorKey = raw.domains !== undefined ? 'domainsTags' : 'caresTags';
    s.sectors = []; split(raw.domains || raw.sectors).forEach(function (v) { put(s.sectors, bare(v)); });
    skills = []; s.focus = [];
    split(raw.skills).forEach(function (v) { var n = bare(v); if (!n || has(skills, n)) { return; } skills.push(n); if (/:work(:|$)/i.test(v)) { s.focus.push(n); } });
    cares = []; s.careFocus = [];
    split(raw.cares || raw.values).forEach(function (v) { var n = bare(v); if (!n || has(ref('domains'), n)) { return; } put(cares, n); if (/:work(:|$)/i.test(v)) { put(s.careFocus, n); } });
    return s;
  }
  function exch(v) { return EXCH.indexOf(v) > -1; }
  function on(kind) {
    if (kind === 'Paid') { return has(N.workKinds, 'Paid') || N.openToPaidWork.length > 0 || N.paidHow.length > 0; }
    if (kind === 'Unpaid') { return has(N.workKinds, 'Unpaid') || N.openToUnpaidWork.length > 0 || N.openToUnpaidTime.length > 0 || N.unpaidHow.some(function (v) { return !exch(v); }); }
    return has(N.workKinds, 'Exchange') || N.unpaidHow.some(exch);
  }
  function flip(kind) {
    var was = on(kind);
    if (kind === 'Paid') {
      if (was) { ['Paid', 'Jobs', 'Projects', 'Job', 'Project'].forEach(function (k) { cut(N.workKinds, k); }); PAID.forEach(function (f) { N[f] = []; }); }
      else { ['Jobs', 'Projects', 'Job', 'Project'].forEach(function (k) { if (has(O.workKinds, k)) { put(N.workKinds, k); } }); PAID.forEach(function (f) { N[f] = O[f].slice(); }); put(N.workKinds, 'Paid'); }
      return;
    }
    var mine = function (v) { return kind === 'Exchange' ? exch(v) : !exch(v); };
    N.unpaidHow = N.unpaidHow.filter(function (v) { return !mine(v); });
    if (was) { cut(N.workKinds, kind); if (kind === 'Unpaid') { cut(N.workKinds, 'Volunteer'); N.openToUnpaidWork = []; N.openToUnpaidTime = []; } return; }
    put(N.workKinds, kind); N.unpaidHow = N.unpaidHow.concat(O.unpaidHow.filter(mine));
    if (kind === 'Unpaid') { N.openToUnpaidWork = O.openToUnpaidWork.slice(); N.openToUnpaidTime = O.openToUnpaidTime.slice(); }
  }
  function kind(v) {
    var job = v === 'Jobs', one = job ? 'Job' : 'Project', own = job ? ['jobTypes', 'jobWhere', 'jobHow'] : ['projectKinds', 'projectHow'];
    if (kindOn(v)) { cut(N.workKinds, v); cut(N.workKinds, one); own.forEach(function (f) { N[f] = []; }); }
    else { put(N.workKinds, 'Paid'); put(N.workKinds, v); own.forEach(function (f) { N[f] = O[f].slice(); }); }
    if (kindOn('Projects') && !kindOn('Jobs')) { if (has(N.paidHow, 'Salary')) { cut(N.paidHow, 'Salary'); salary = true; } }
    else if (salary && kindOn('Jobs')) { put(N.paidHow, 'Salary'); salary = false; }
  }
  function kindOn(v) { return has(N.workKinds, v) || has(N.workKinds, v.slice(0, -1)); }
  function soft(v) { return /^[A-Z][a-z]/.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v; }
  function names(list) { return list.map(bare).join(', '); }

  function rowOf(list, picked, press, label, star) {
    var row = el('div', 'v2-sk-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
    list.forEach(function (v) {
      var b = el('button', 'v2-sk-chip', v); b.type = 'button'; b.setAttribute('aria-pressed', picked(v) ? 'true' : 'false'); b._v = v;
      if (star) { var i = el('span', 'v2-wl-star', picked(v) ? '\u2605' : '\u2606'); i.setAttribute('aria-hidden', 'true'); b.insertBefore(i, b.firstChild); }
      b.onclick = function () { press(v); draw(); changed(); var again = ed && [].slice.call(ed.querySelectorAll('.v2-sk-chip')).filter(function (x) { return x._v === v && x.parentNode.getAttribute('aria-label') === label; })[0]; if (again) { again.focus({ preventScroll: true }); } };
      row.appendChild(b);
    });
    return row;
  }
  function picks(host, f, list, other, o) {
    o = o || {};
    var all = list.slice(); O[f].concat(N[f]).forEach(function (v) { if (!o.skip || !o.skip(v)) { put(all, bare(v)); } });
    var row = rowOf(all, function (v) { return has(N[f], v); }, function (v) { if (has(N[f], v)) { cut(N[f], v); } else { N[f].push(v); } if (o.also) { o.also(); } }, o.label || L[ed._k].ask, o.star);
    host.appendChild(row);
    if (!other) { return; }
    var ob = el('button', 'v2-sk-chip v2-sk-other', '+ Other'); ob.type = 'button'; ob.setAttribute('aria-expanded', 'false'); row.appendChild(ob);
    var line = el('div', 'v2-qe-nrow'), inp = el('input', 'v2-qe-in'), add = el('button', 'v2-qe-btn solid cw-done', 'Add');
    line.hidden = true; line.style.display = 'none'; inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Your own word'; inp.setAttribute('aria-label', 'Your own word'); add.type = 'button';
    ob.onclick = function () { var open = line.style.display === 'none'; line.hidden = !open; line.style.display = open ? '' : 'none'; ob.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { inp.focus(); } };
    var go = function () { var v = inp.value.replace(/[:|,+~=]/g, ' ').replace(/\s+/g, ' ').trim(); if (!v) { inp.focus(); return; } var i = at(all, v); v = i > -1 ? all[i] : v.charAt(0).toUpperCase() + v.slice(1); put(N[f], v); if (o.also) { o.also(); } draw(); changed(); };
    add.onclick = go; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    line.appendChild(inp); line.appendChild(add); host.appendChild(line);
  }
  function ref(k) { var r = w._cwRef && w._cwRef[k]; return Array.isArray(r) ? r.map(function (v) { return String(v && v.item !== undefined ? v.item : v).trim(); }).filter(Boolean) : []; }
  function langs(host) {
    var say = el('div', 'v2-qe-nrow'), inp = el('input', 'v2-qe-in'), add = el('button', 'v2-qe-btn solid cw-done', 'Add'), spot = el('div');
    inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Search or add a language'; inp.setAttribute('aria-label', 'Search or add a language'); inp.value = ed._q || ''; add.type = 'button';
    say.appendChild(inp); say.appendChild(add); host.appendChild(say); host.appendChild(spot);
    var list = ref('languages'); O.languages.concat(N.languages).forEach(function (v) { put(list, v); });
    var paint = function () {
      spot.textContent = ''; ed._q = inp.value; var t = low(inp.value);
      spot.appendChild(rowOf(list.filter(function (v) { return !t || low(v).indexOf(t) > -1; }), function (v) { return has(N.languages, v); }, function (v) { if (has(N.languages, v)) { cut(N.languages, v); } else { N.languages.push(v); } }, L.languages.ask));
    };
    var go = function () { var v = inp.value.replace(/[:|,]/g, ' ').replace(/\s+/g, ' ').trim(); if (!v) { inp.focus(); return; } var i = at(list, v); put(N.languages, i > -1 ? list[i] : v.charAt(0).toUpperCase() + v.slice(1)); ed._q = ''; draw(); changed(); };
    inp.addEventListener('input', paint); add.onclick = go; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    paint();
  }

  L = {
    open: { label: 'Open to', ask: 'Are you open to paid, unpaid, or exchange work right now?',
      text: function () { var how = names(N.paidHow); return ['Paid', 'Unpaid', 'Exchange'].filter(on).map(function (k) { return k === 'Paid' && how ? 'Paid (' + split(how, ',').map(soft).join(', ') + ')' : k; }).join(', '); },
      body: function (host) {
        host.appendChild(rowOf(['Paid', 'Unpaid', 'Exchange'], on, flip, L.open.ask));
        if (!on('Paid')) { return; }
        var ask = 'How do you prefer being paid?', list = ['Hourly', 'Salary', 'Per project'];
        if (has(N.workKinds, 'Projects') && !has(N.workKinds, 'Jobs') && !has(N.paidHow, 'Salary')) { list = ['Hourly', 'Per project']; }
        O.paidHow.concat(N.paidHow).forEach(function (v) { put(list, v); });
        host.appendChild(el('div', 'v2-qe-q', ask));
        host.appendChild(rowOf(list, function (v) { return has(N.paidHow, v); }, function (v) { put(N.workKinds, 'Paid'); if (has(N.paidHow, v)) { cut(N.paidHow, v); } else { N.paidHow.push(v); } }, ask));
      } },
    jobs: { label: 'Paid work', ask: 'What kind of work are you open to?', show: function () { return on('Paid'); },
      text: function () { return ['Jobs', 'Projects'].filter(kindOn).join(', '); },
      body: function (host) {
        host.appendChild(rowOf(['Jobs', 'Projects'], kindOn, kind, L.jobs.ask));
        ['Jobs', 'Projects'].filter(kindOn).forEach(function (k) {
          var sub = el('div', 'v2-wl-in'); sub.setAttribute('role', 'group'); sub.setAttribute('aria-label', k); sub.appendChild(el('div', 'v2-wl-inh', k)); host.appendChild(sub);
          MORE[k].forEach(function (m) {
            var list = m[0] === 'jobTypes' && ref('paidWorkTypes').length ? ref('paidWorkTypes').filter(function (v) { return v !== 'One-time'; }) : m[2];
            sub.appendChild(el('div', 'v2-qe-q', m[1])); picks(sub, m[0], list, false, { label: k + ': ' + m[1] });
          });
        });
      } },
    unpaid: { label: 'Unpaid work', ask: 'What kind of unpaid work?', show: function () { return on('Unpaid'); },
      text: function () { return names(N.unpaidHow.filter(function (v) { return !exch(v); })); },
      body: function (host) { var g = ref('unpaidWorkTypes').map(function (v) { return ALIAS[v] || v; }); picks(host, 'unpaidHow', g.length ? g : UNPAID, true, { skip: exch, also: function () { put(N.workKinds, 'Unpaid'); } }); } },
    exchange: { label: 'Exchange', ask: 'Instead of people paying for your solutions, what exchange options are you open to?',
      show: function () { return on('Exchange'); },
      text: function () { return N.unpaidHow.filter(exch).join(', '); },
      body: function (host) { host.appendChild(rowOf(EXCH, function (v) { return has(N.unpaidHow, v); }, function (v) { put(N.workKinds, 'Exchange'); if (has(N.unpaidHow, v)) { cut(N.unpaidHow, v); } else { N.unpaidHow.push(v); } }, L.exchange.ask)); } },
    gig: { label: 'Open to temp work', ask: 'Are you open to one-time or occasional work?', text: function () { return names(N.gigWork); }, body: function (host) { var g = ref('gigWorkTypes'); picks(host, 'gigWork', g.length ? g : GIG, true); } },
    focus: { label: 'Focused work', ask: 'Select the skills you are focusing on right now.', show: function () { return skills.length > 0; }, text: function () { return names(N.focus); }, body: function (host) { picks(host, 'focus', skills); } },
    sectors: { label: 'Focused sectors', ask: 'Which sectors do you work in, or want to?', text: function () { return names(N.sectors); }, body: function (host) { picks(host, 'sectors', ref('domains')); } },
    cares: { label: 'Focused cares', ask: 'Select the cares you are focusing on right now.', show: function () { return cares.length > 0; }, text: function () { return names(N.careFocus); }, body: function (host) { picks(host, 'careFocus', cares, false, { star: true }); } },
    roles: { label: 'Roles', ask: 'Select which of the following apply to you.', text: function () { return names(N.workRoles); }, body: function (host) { var g = ref('practiceRoles').concat(ref('guideRoles')); picks(host, 'workRoles', g.length ? g : ROLES, true); } },
    languages: { label: 'Languages', ask: 'What language(s) do you speak fluently, including sign language? Check all that apply.', text: function () { return names(N.languages); }, body: langs }
  };
  var ORDER = ['open', 'jobs', 'unpaid', 'exchange', 'gig', 'focus', 'sectors', 'cares', 'roles'];

  function paintLine(k) {
    var q = L[k]; if (!q.p) { return; }
    var t = q.text(), v = q.p.querySelector('.v2-wl-v');
    v.textContent = ''; if (!t && q.alt) { v.appendChild(q.alt); } else { v.textContent = t || 'Not answered yet'; } v.classList.toggle('v2-wl-none', !t && !q.alt);
    q.p.hidden = !!q.show && !q.show(); q.p.style.display = q.p.hidden ? 'none' : '';
  }
  function paintAll() { Object.keys(L).forEach(paintLine); }
  function upd(k, yes) { var q = L[k], u = q.p && q.p.querySelector('.pc-upd'); if (yes && q.p && !u) { u = el('span', 'pc-upd v2-wl-upd', 'Updating...'); u.setAttribute('role', 'status'); q.p.appendChild(u); } if (!yes && u) { u.parentNode.removeChild(u); } }
  function bad(k, text) { var q = L[k]; unbad(); if (!q.p) { return; } var n = el('div', 'v2-qe-note v2-qe-bad v2-wl-bad', text); n.setAttribute('role', 'status'); q.p.parentNode.insertBefore(n, (ed && ed.previousSibling === q.p ? ed : q.p).nextSibling); }
  function unbad() { [].slice.call(d.querySelectorAll('.v2-wl-bad')).forEach(function (x) { x.parentNode.removeChild(x); }); }
  function keyOf(f) { return f === 'gigWork' ? 'gig' : f === 'focus' ? 'focus' : f === 'sectors' ? 'sectors' : f === 'workRoles' ? 'roles' : f === 'languages' ? 'languages' : f === 'careFocus' ? 'cares' : ed && /^(jobs|unpaid|exchange)$/.test(ed._k) ? ed._k : 'open'; }

  function draw() {
    paintAll(); if (!ed) { return; }
    var host = ed._host; host.textContent = ''; host.appendChild(el('div', 'v2-qe-q', L[ed._k].ask));
    if (ed._k === 'roles') { host.appendChild(el('div', 'v2-wl-sub', 'These will provide matches to people seeking these roles.')); }
    L[ed._k].body(host);
  }
  function changed() { unbad(); if (ed && diff().length) { ed._told = ed._k; upd(ed._k, true); } clearTimeout(timer); timer = setTimeout(push, 700); }

  function pass() { try { return w.CW && CW.passParam ? CW.passParam() : ''; } catch (e) { return ''; } }
  function whoAmI() { try { return w.CW && CW.realMe ? String(CW.realMe().id || '') : ''; } catch (e) { return ''; } }
  function address(fields, sent) {
    var qs = '', rep = [];
    fields.forEach(function (f) {
      if (f === 'focus' || f === 'careFocus') { return; }
      if (f === 'sectors') {
        var add = sent.sectors.filter(function (x) { return !has(C.sectors, x); }), drop = C.sectors.filter(function (x) { return !has(sent.sectors, x); }), t = {};
        if (add.length) { qs += '&domainsTags=' + encodeURIComponent(add.join('|')); }
        if (drop.length) { t[sectorKey] = drop.map(function (x) { return x.replace(/^[^\p{L}\p{N}]+/u, ''); }); qs += '&tagDrop=' + encodeURIComponent(JSON.stringify(t)); }
        return;
      }
      rep.push(f); qs += '&' + f + '=' + encodeURIComponent(sent[f].join(f === 'languages' ? ', ' : '|'));
    });
    return qs ? API + '?action=saveIntro&appearId=' + encodeURIComponent(whoAmI()) + pass() + (rep.length ? '&replaceFields=' + rep.join(',') : '') + qs : '';
  }
  function send(fields, sent) {
    var url = address(fields, sent), QS = w.CWQuickSave, focus = fields.indexOf('focus') > -1 || fields.indexOf('careFocus') > -1;
    var one = !url ? Promise.resolve('ok') : QS.direct(function () { return fetch(url, { cache: 'no-store', keepalive: true }).then(function (r) { return r.json(); }).then(function (j) { return j && j.status === 'ok' ? 'ok' : 'fail'; }, function () { return 'fail'; }); });
    return one.then(function (r) {
      if (r !== 'ok' || !focus) { return r; }
      return QS.run('joys', function (fr) {
        var map = fr._gpWorkSkills; if (!map) { throw new Error('x'); }
        skills.forEach(function (s) { var want = has(sent.focus, s), was = has(C.focus, s); if (want === was) { return; } var key = Object.keys(map).filter(function (x) { return low(x) === low(s); })[0] || s; map[key] = want; });
        if (fields.indexOf('careFocus') > -1) {
          var held = fr.gpPickedWords('introValues'), orig = fr._gpOrig.introValues = fr._gpOrig.introValues || {};
          cares.forEach(function (s) {
            var want = has(sent.careFocus, s), word = held.filter(function (x) { return low(bare(x)) === low(s); })[0];
            if (want === has(C.careFocus, s) || !word) { return; }
            var k = word.toLowerCase(), was = String(orig[k] || word).replace(/:work$/i, '').replace(/:Value:?$/i, '');
            orig[k] = was + (want ? ':work' : '');
          });
        }
        return true;
      }).then(function (x) { return x === 'notes' ? 'ok' : x; });
    });
  }
  function push() {
    clearTimeout(timer); timer = 0; if (busy || !C) { return; }
    var f = diff(); if (!f.length) { Object.keys(L).forEach(function (k) { upd(k, false); }); return; }
    if (!whoAmI() || !w.CWQuickSave) { N = copy(C); draw(); bad(keyOf(f[0]), 'Could not save just now. Try again.'); return; }
    busy = true; var sent = copy(N), mine = C; f.forEach(function (x) { upd(keyOf(x), true); });
    try { localStorage.removeItem('cw-intro-answers:' + whoAmI()); } catch (e) {}
    H.bg(send(f, sent).catch(function () { return 'fail'; }), function (r) {
      busy = false; if (C !== mine) { return; }
      if (r === 'ok') { f.forEach(function (x) { C[x] = sent[x].slice(); }); }
      else { var k = keyOf(f[0]); f.forEach(function (x) { N[x] = C[x].slice(); }); draw(); Object.keys(L).forEach(function (q) { upd(q, false); }); bad(k, 'Could not save just now. Try again.'); }
      push();
    });
  }

  function close(back) {
    if (!ed) { return; }
    var k = ed._k, b = L[k].p && L[k].p.querySelector('.v2-wl-pen');
    if (ed.parentNode) { ed.parentNode.removeChild(ed); } ed = null; if (timer) { push(); }
    if (b) { b.setAttribute('aria-expanded', 'false'); if (back) { b.focus({ preventScroll: true }); } }
  }
  function open(k) {
    var again = ed && ed._k === k; close(again); if (again) { return; }
    unbad(); if (w._profFetchFailed) { bad(k, 'Could not check that just now. Try again.'); return; }
    if (!busy && !diff().length) { O = copy(C); }
    var q = L[k], done = el('button', 'v2-qe-btn solid cw-done', 'Done'), acts = el('div', 'v2-qe-acts');
    ed = el('div', 'v2-qe v2-wl-ed'); ed._k = k; ed._host = el('div', 'v2-wl-host'); ed.id = 'cw-wl-ed'; ed.setAttribute('role', 'group'); ed.setAttribute('aria-label', q.label);
    done.type = 'button'; done.onclick = function () { close(true); }; acts.appendChild(el('div', 'v2-qe-l')); acts.appendChild(done);
    ed.appendChild(ed._host); ed.appendChild(acts); ed.addEventListener('click', function (e) { e.stopPropagation(); }); ed.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(true); } });
    q.p.parentNode.insertBefore(ed, q.p.nextSibling); q.p.querySelector('.v2-wl-pen').setAttribute('aria-expanded', 'true');
    draw(); ed.scrollIntoView({ block: 'nearest' });
  }

  function dress(p, k) {
    var q = L[k], key = p.querySelector('.pv-wt-k'); q.p = p; p.classList.add('v2-wl');
    q.alt = k === 'cares' && !N.careFocus.length ? p.querySelector('.v2-mycares') : null;
    while (key.nextSibling) { p.removeChild(key.nextSibling); }
    p.appendChild(d.createTextNode(' ')); p.appendChild(el('span', 'v2-wl-v'));
    var b = el('button', 'v2-subpen v2-wl-pen'); b.type = 'button'; b.innerHTML = PEN; b.setAttribute('aria-label', 'Edit ' + q.label); b.title = 'Edit ' + q.label; b.setAttribute('aria-expanded', 'false');
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(k); }; p.appendChild(b);
  }
  function skillPen(can, wt) {
    var p = wt.querySelector('.pv-wt-skills'), pill = can.querySelector('.v2-skillpill,.v2-secpen');
    if (!pill) { return; }
    if (!p) { p = wt.appendChild(line('Skills')); p.appendChild(d.createTextNode(' ')); p.appendChild(el('span', 'v2-wl-v v2-wl-none', 'Not answered yet')); }
    var b = el('button', 'v2-subpen v2-wl-pen'); b.type = 'button'; b.innerHTML = PEN; b.setAttribute('aria-label', 'Edit Skills'); b.title = 'Edit Skills';
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); close(false); pill.click(); }; p.appendChild(b);
  }
  function line(label) { var p = el('p', 'pv-wt-line'); p.appendChild(el('span', 'pv-wt-k', label + ':')); return p; }
  function find(host, label) { return [].slice.call(host.querySelectorAll('.pv-wt-line')).filter(function (p) { var k = p.querySelector('.pv-wt-k'); return k && k.textContent.trim() === label + ':'; })[0]; }

  function mount(card, o) {
    var box = card.querySelector('.v2-wttext'); if (!box || box._wl || !o || !o.raw || !o.bg) { return; }
    box._wl = 1; H = o; ed = null; clearTimeout(timer); timer = 0;
    C = read(o.raw); N = copy(C); O = copy(C); salary = false;
    ORDER.forEach(function (k) { var p = find(box, L[k].label) || line(L[k].label); box.insertBefore(p, null); dress(p, k); });
    L.languages.p = null;
    var can = o.can, wt = can && can.querySelector('.pv-wt');
    if (can) {
      if (!wt) { wt = el('div', 'pv-wt'); var hd = can.querySelector('.pv-section-header'); can.insertBefore(wt, hd ? hd.nextSibling : can.firstChild); }
      var lp = find(wt, 'Languages') || wt.insertBefore(line('Languages'), wt.firstChild); lp.classList.add('pv-wt-lang'); dress(lp, 'languages'); skillPen(can, wt);
    }
    paintAll();
    var sec = box.closest('.pv-section'), pill = sec && sec.querySelector('.v2-secpen'); if (pill) { pill.addEventListener('click', function () { close(false); }, true); }
  }
  w.addEventListener('pagehide', function () { if (!C || busy || !diff().length) { return; } try { var u = address(diff(), N); if (u) { fetch(u, { keepalive: true }); } } catch (e) {} });

  var st = el('style'); st.textContent = '.v2-wl-none{color:#5B6B7D}'
    + '.v2card .v2-subpen.v2-wl-pen{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;margin:-8px 0 -8px 2px;border-radius:50%;vertical-align:middle;}'
    + '.v2card .v2-wl-pen:hover,.v2card .v2-wl-pen[aria-expanded=true]{background:#F2F4F7;}'
    + '.v2-wl-upd{margin-left:8px;}.v2-wl-sub{font-size:13px;color:#2F3D4F;margin-top:-4px;}'
    + '.v2-wl-ed{box-sizing:border-box;margin:2px 0 14px;padding:14px;background:#fff;border:1.5px solid #C9DFF3;border-radius:12px;}'
    + '.v2-wl-host{display:flex;flex-direction:column;gap:10px;}.v2-wl-ed .v2-sk-row{display:flex;flex-wrap:wrap;gap:8px;}.v2card .v2-wl-ed .v2-sk-row .v2-sk-chip{height:auto !important;min-height:32px !important;max-width:100%;padding:6px 14px !important;line-height:1.25 !important;text-align:left;overflow-wrap:anywhere;border-radius:18px !important;}.v2-wl-bad{margin:0 0 10px;}.v2-wl-in{display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px;border:1.5px solid #C9DFF3;border-radius:12px;}.v2-wl-inh{font-size:13px;font-weight:700;color:#2F3D4F;}.v2-wl-star{flex:none;margin-right:6px;font-size:15px;line-height:1;}';
  (d.head || d.documentElement).appendChild(st);
  w.cwWorkLines = { mount: mount, close: close };
})(window, document);
