(function () {
  var GS = 'https://cw-api-gate.jessieupp.workers.dev', KEPT = 'workseek', FLAG = 'cw-match-on-';
  var WHERE = ['Onsite', 'Hybrid', 'Remote'], KINDS = ['Paid', 'Unpaid', 'Exchange'];
  var S = { on: false, open: false, data: null, A: null, ref: null, fresh: false, fail: false, busy: false, note: '', dirty: false, langAll: false, mailOff: false, mailBusy: false, help: false };
  function me() { try { var m = window.CW.me(); return m && m.id && !m.viewing && localStorage.getItem('cw-token') ? String(m.id).trim() : ''; } catch (e) { return ''; } }
  if (!me()) return;
  try { S.on = localStorage.getItem(FLAG + me()) === '1'; } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function send(action, params) {
    var body = { action: action, appearId: me(), meToken: localStorage.getItem('cw-token') || '' };
    Object.keys(params || {}).forEach(function (k) { body[k] = String(params[k] == null ? '' : params[k]); });
    return fetch(GS + '?action=' + action + '&t=' + Date.now(), { method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function saveAnswers(fields) {
    var q = new URLSearchParams({ action: 'saveIntro', appearId: me(), meToken: localStorage.getItem('cw-token') || '', fromSite: '2appear', replaceFields: Object.keys(fields).join(',') });
    Object.keys(fields).forEach(function (k) { q.set(k, fields[k]); });
    return fetch(GS + '?' + q.toString() + '&t=' + Date.now(), { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); });
  }
  function words(v) { return String(v || '').split('|').map(function (x) { return x.split(':')[0].trim(); }).filter(Boolean); }
  function lc(x) { return String(x).toLowerCase(); }
  function has(list, v) { return list.map(lc).indexOf(lc(v)) > -1; }
  function flip(list, v) { var i = list.map(lc).indexOf(lc(v)); if (i > -1) list.splice(i, 1); else list.push(v); }
  function join(a, b) { return a.concat(b.filter(function (x) { return !has(a, x); })); }
  function ref(k, d) { var v = S.ref && S.ref[k]; return Array.isArray(v) && v.length ? v.map(function (x) { return String(x).trim(); }).filter(Boolean) : d; }
  function exchangeList() { return ref('exchangeWay', ['Gift', 'Trade', 'Time banks', 'Care cooperatives', 'Repair cafés', 'Skill shares']); }

  function amounts(v) { var out = {}; String(v || '').split('|').forEach(function (x) { var c = x.lastIndexOf(':'); if (c > 0) out[lc(x.slice(0, c).trim())] = x.slice(c + 1); }); return out; }

  function answers(d) {
    var a = d.answers || {}, k = d.seek || {}, ex = exchangeList(), norm = function (w) { return lc(w).replace(/s$/, ''); }, exNorm = ex.map(norm);
    var un = words(a.unpaidHow), pay = words(a.paidHow), lo = amounts(k.salaryMin), hi = amounts(k.salaryMax), rates = {};
    pay.forEach(function (f) { rates[f] = { min: lo[lc(f)] || '', max: hi[lc(f)] || '' }; });
    var A = {
      types: words(a.jobTypes), where: words(a.jobWhere), pay: pay, rates: rates,
      unpaid: un.filter(function (w) { return exNorm.indexOf(norm(w)) < 0; }),
      exch: un.filter(function (w) { return exNorm.indexOf(norm(w)) > -1; }),
      other: words(a.exchangeOther), langs: words(a.languages), workKinds: words(a.workKinds),
      shift: (k.workShift || []).slice(), hours: (k.hours || []).slice(), travel: (k.workTravel || []).slice(),
      education: k.education || '', benefits: (k.benefits || []).slice(), auth: k.workAuth || '', must: (k.mustHave || []).slice(), kinds: []
    };
    if (A.pay.length || has(A.workKinds, 'Jobs') || (!d.seek && A.types.length)) A.kinds.push('Paid');
    if (A.unpaid.length) A.kinds.push('Unpaid');
    if (A.exch.length || A.other.length) A.kinds.push('Exchange');
    return A;
  }

  function musts() {
    var A = S.A, out = [];
    function add(t, l) { if (l) out.push([t, l]); }
    if (A.kinds.indexOf('Paid') > -1) add('pay', A.pay.map(function (f) { var r = A.rates[f] || {}; return r.min ? 'At least ' + r.min + ' ' + lc(f) : ''; }).filter(Boolean).join(', '));
    add('where', A.where.join(', '));
    add('type', A.types.join(', '));
    add('shift', A.shift.join(', '));
    add('hours', A.hours.length ? A.hours.join(', ') + ' hours a week' : '');
    add('travel', A.travel.join(', '));
    A.langs.forEach(function (x) { add('lang:' + x, x); });
    A.benefits.forEach(function (x) { add('benefit:' + x, x); });
    return out;
  }

  function chips(key, opts, one) {
    var cur = S.A[key];
    return '<div class="cw-fchips">' + opts.map(function (v) {
      var on = one ? cur === v : has(cur, v);
      return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-sk="' + (one ? 'one' : 'many') + '" data-k="' + key + '" data-v="' + esc(v) + '">' + esc(v) + '</button>';
    }).join('') + '</div>';
  }
  function q(t) { return '<p class="sk-q">' + t + '</p>'; }
  function form() {
    var A = S.A, L = S.data.lists, h = '';
    h += q('Are you open to paid, unpaid, or exchange work right now?') + chips('kinds', KINDS);
    if (A.kinds.indexOf('Paid') > -1) {
      h += q('How do you prefer being paid?') + chips('pay', join(ref('paidHow', ['Hourly', 'Salary', 'Per project']).filter(function (v) { return v !== 'Donations'; }), A.pay));
      A.pay.forEach(function (f) {
        var r = A.rates[f] || {}, per = f === 'Hourly' ? ' per hour' : '';
        h += (A.pay.length > 1 ? q(esc(f)) : '') + '<div class="sk-row"><label class="sk-l">Minimum' + per + '<input class="sk-in" type="text" inputmode="decimal" maxlength="12" data-rate="min" data-f="' + esc(f) + '" value="' + esc(r.min || '') + '"></label><label class="sk-l">Maximum' + per + '<input class="sk-in" type="text" inputmode="decimal" maxlength="12" data-rate="max" data-f="' + esc(f) + '" value="' + esc(r.max || '') + '"></label></div>';
      });
    }
    if (A.kinds.indexOf('Unpaid') > -1) h += q('What kind of unpaid work?') + chips('unpaid', join(ref('unpaidWorkTypes', ['Mentor', 'Advisor', 'Board member', 'Tutor', 'Volunteer', 'Intern']), A.unpaid));
    if (A.kinds.indexOf('Exchange') > -1) h += q('What exchange options are you open to?') + chips('exch', join(exchangeList(), A.exch));
    h += q('What type of jobs are you open to?') + chips('types', join(ref('paidWorkTypes', ['Full-time', 'Part-time']).filter(function (v) { return v !== 'One-time'; }), A.types));
    h += q('Where do you prefer working?') + chips('where', join(WHERE, A.where));
    h += q('Which shifts work for you?') + chips('shift', L.workShift);
    h += q('How many hours a week do you want?') + chips('hours', L.workHours);
    h += q('How much travel are you open to?') + chips('travel', L.workTravel);
    var all = (window.CWPostJob && window.CWPostJob.langs) || ['English', 'Spanish'];
    h += q('What language(s) do you speak fluently, including sign language?') + chips('langs', S.langAll ? join(all, A.langs) : join(all.slice(0, 6), A.langs)) + '<button type="button" class="wk-btn ghost sk-sm" data-sk="langs" aria-expanded="' + S.langAll + '">' + (S.langAll ? 'Hide' : 'Show') + '</button>';
    h += q('What is your highest education?') + chips('education', L.education, true);
    h += q('Which benefits do you need?') + chips('benefits', L.workBenefits);
    h += q('Do you have the legal right to work in the US?') + chips('auth', L.workAuth, true);
    var m = musts();
    if (m.length) h += q('Which of these are non-negotiable?') + '<p class="sk-h">Only jobs that meet every one you pick are matched.</p><div class="cw-fchips">' + m.map(function (x) { var on = A.must.indexOf(x[0]) > -1; return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-sk="must" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
    return h;
  }
  function notif() {
    var on = !S.mailOff;
    return '<div class="mw-ntf"><button type="button" class="mw-tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Notifications" data-sk="mail"></button><span>Notifications ' + (on ? 'on' : 'off') + '</span><button type="button" class="mw-i" data-sk="help" aria-label="What notifications do" aria-expanded="' + S.help + '">i</button></div>' + (S.help ? '<div class="mw-help"><b>On</b> emails you when a job matches what you are looking for, and when someone is interested in or asks about something you posted.<br><b>Off</b> stops these emails. Matches still show at the top of Work.</div>' : '');
  }

  var CSS = 'html.sk-on .page-body>*:not(#sk){display:none !important}#sk{display:none;--brand:#1F699E;--line:#DDE4EE;--ink:#1A2E42}html.sk-on #sk{display:block}#sk-crumb{color:#fff;font-size:15px;font-weight:500;opacity:.92;margin-bottom:24px}#sk-crumb a{color:#fff;text-decoration:none}#sk-crumb b{font-weight:800}#sk-box{background:#fff;border-radius:14px;padding:18px 20px;color:#1A2E42;font-size:14px;line-height:1.55}#sk-box h2{margin:0 0 6px;font-size:22px;font-weight:800}.sk-q{font-weight:800;font-size:15px;margin:20px 0 8px}.sk-h{margin:0 0 10px;color:#4B5A6D}.sk-row{display:flex;gap:10px;flex-wrap:wrap}.sk-l{flex:1 1 140px;font-weight:700;font-size:13px;margin-top:10px}.sk-in{display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:9px 14px;border:1.5px solid #DDE4EE;border-radius:12px;font:inherit;font-size:14px;background:#fff;color:#1A2E42}.wk-btn.sk-sm{padding:6px 16px;font-size:13px;margin-top:10px}.sk-foot{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:24px}.sk-note{margin-right:auto;font-weight:700;color:#1F699E}#sk-end{margin-top:16px}#sk-end a{background:#fff;color:#1F699E;border:1.5px solid #fff;border-radius:24px;font-size:13px;font-weight:700;min-height:34px;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none}button.wk-btn#sk-btn{white-space:nowrap;border-radius:8px;padding:9px 14px;flex:0 0 auto;font-size:13px}';
  var UPD = '<span class="cw-sc-upd" role="status">Updating...</span>';
  function draw() {
    button();
    var root = document.getElementById('sk'), body = document.querySelector('.page-body');
    if (!body) return;
    if (!root) { root = document.createElement('div'); root.id = 'sk'; root.className = 'cwadd'; body.appendChild(root); }
    document.documentElement.classList.toggle('sk-on', S.open);
    if (!S.open) { root.innerHTML = ''; return; }
    var head = '<h2>What I’m looking for</h2><p class="sk-h">Only used to find matches. No one else sees this.</p>';
    var mid;
    if (S.data && !S.data.on) mid = '<p>This page is not available.</p>';
    else if (!S.A) mid = S.fail ? '<p>We could not load this. Please try again later.</p>' : '<span class="cw-sc-upd" role="status">Loading information...</span>';
    else mid = (S.fresh ? notif() : (S.fail ? '' : '<div>' + UPD + '</div>')) + form() + '<div class="sk-foot"><span class="sk-note" role="status">' + esc(S.note) + '</span>' + (S.busy || !S.fresh ? UPD : '<button type="button" class="wk-btn" data-sk="save">Save</button>') + '</div>';
    root.innerHTML = '<nav id="sk-crumb" aria-label="Breadcrumb"><a href="/work/">Work</a> / <b>What I’m looking for</b></nav><div id="sk-box">' + head + mid + '</div><div id="sk-end"><a href="/work/">Back</a></div>';
  }
  function button() {
    var pe = document.getElementById('post-event-top'), b = document.getElementById('sk-btn');
    if (!S.on) { if (b) b.parentNode.removeChild(b); return; }
    if (pe && !b) { b = document.createElement('button'); b.type = 'button'; b.id = 'sk-btn'; b.className = 'wk-btn ghost'; b.setAttribute('data-sk', 'open'); b.textContent = 'What I’m looking for'; pe.parentNode.insertBefore(b, pe); }
  }
  function load() {
    S.fresh = false; S.fail = false;
    if (!S.data && window.cwSaved) { var had = window.cwSaved.get(KEPT); if (had) { S.data = had.data; S.ref = had.ref; S.A = answers(had.data); } }
    var lists = S.ref ? Promise.resolve(S.ref) : fetch(GS + '?action=getReferenceData', { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); });
    Promise.all([send('getMyOpportunities', { seek: '1' }), lists.catch(function () { return {}; })]).then(function (res) {
      var j = res[0];
      if (!j || !j.ok) { S.fail = true; draw(); return; }
      S.ref = res[1]; S.on = !!j.on;
      try { if (S.on) localStorage.setItem(FLAG + me(), '1'); else localStorage.removeItem(FLAG + me()); } catch (e) {}
      S.data = j;
      if (!j.on) { S.A = null; if (window.cwSaved) window.cwSaved.drop(KEPT); draw(); return; }
      if (!S.dirty) S.A = answers(j);
      S.mailOff = !!j.mailOff; S.fresh = true;
      if (window.cwSaved && S.open) window.cwSaved.put(KEPT, { data: j, ref: S.ref });
      draw();
    }).catch(function () { S.fail = true; draw(); });
  }
  function save() {
    if (S.busy || !S.fresh) return;
    var A = S.A, paid = A.kinds.indexOf('Paid') > -1, pay = paid ? A.pay : [];
    if (paid && (!pay.length || pay.some(function (f) { var r = A.rates[f] || {}; return !String(r.min || '').trim() || !String(r.max || '').trim(); }))) { S.note = 'Add how you are paid, with a minimum and a maximum.'; draw(); return; }
    if (A.kinds.indexOf('Unpaid') > -1 && !A.unpaid.length) { S.note = 'Pick a kind of unpaid work, or untick Unpaid.'; draw(); return; }
    if (A.kinds.indexOf('Exchange') > -1 && !A.exch.length && !A.other.length) { S.note = 'Pick an exchange option, or untick Exchange.'; draw(); return; }
    var num = function (end) { return pay.map(function (f) { return f + ':' + String((A.rates[f] || {})[end] || '').replace(/[^0-9.]/g, ''); }).join('|'); };
    var unpaid = (A.kinds.indexOf('Unpaid') > -1 ? A.unpaid : []).concat(A.kinds.indexOf('Exchange') > -1 ? A.exch : []);
    var kinds = A.workKinds.filter(function (k) { return k !== 'Jobs'; });
    if (paid) kinds.unshift('Jobs');
    var keys = musts().map(function (x) { return x[0]; });
    var card = { salaryMin: num('min'), salaryMax: num('max'), workShift: A.shift, hours: A.hours, workTravel: A.travel, education: A.education, benefits: A.benefits, workAuth: A.auth, mustHave: A.must.filter(function (t) { return keys.indexOf(t) > -1; }) };
    var shared = { jobTypes: A.types.join('|'), jobWhere: A.where.join('|'), paidHow: pay.join('|'), unpaidHow: unpaid.join('|'), exchangeOther: A.kinds.indexOf('Exchange') > -1 ? A.other.join('|') : '', languages: A.langs.join('|'), workKinds: kinds.join('|') };
    var fail = function () { S.busy = false; S.note = 'That did not save. Please try again.'; draw(); };
    S.busy = true; S.note = ''; draw();
    saveAnswers(shared).then(function (r) {
      if (!r || r.status === 'error' || r.ok === false) return fail();
      return send('saveOpportunity', { seekSave: JSON.stringify(card) }).then(function (j) {
        if (!j || !j.ok) return fail();
        S.busy = false; S.dirty = false; S.note = 'Saved.';
        if (window.cwSaved) { window.cwSaved.drop(KEPT); window.cwSaved.drop('work-test-posts'); }
        draw(); load();
      });
    }).catch(fail);
  }
  function read() {
    S.open = new URLSearchParams(location.search).get('seek') === '1'; S.note = ''; S.dirty = false;
    draw();
    if (S.open) load();
  }
  window.cwSeekOn = function (on) {
    S.on = !!on;
    try { if (S.on) localStorage.setItem(FLAG + me(), '1'); else localStorage.removeItem(FLAG + me()); } catch (e) {}
    button();
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-sk]') : null;
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var a = t.getAttribute('data-sk'), k = t.getAttribute('data-k'), v = t.getAttribute('data-v');
    if (a === 'open') { history.pushState(null, '', '/work/?seek=1'); read(); window.scrollTo(0, 0); return; }
    if (a === 'save') { save(); return; }
    if (a === 'help') { S.help = !S.help; draw(); return; }
    if (a === 'langs') { S.langAll = !S.langAll; draw(); return; }
    if (a === 'mail') {
      if (S.mailBusy) return;
      var off = !S.mailOff, undo = function () { S.mailBusy = false; S.mailOff = !off; S.note = 'That did not save. Please try again.'; draw(); };
      S.mailBusy = true; S.mailOff = off; draw();
      send('setOpportunityMail', { off: off ? '1' : '0' }).then(function (j) { if (!(j && j.ok)) return undo(); S.mailBusy = false; }).catch(undo);
      return;
    }
    S.dirty = true; S.note = '';
    if (a === 'must') flip(S.A.must, v);
    else if (a === 'one') S.A[k] = S.A[k] === v ? '' : v;
    else if (a === 'many') flip(S.A[k], v);
    draw();
  }, true);
  document.addEventListener('input', function (e) {
    var t = e.target, end = t.getAttribute && t.getAttribute('data-rate');
    if (!end || !S.A) return;
    var f = t.getAttribute('data-f');
    (S.A.rates[f] = S.A.rates[f] || {})[end] = t.value; S.dirty = true;
  });
  window.addEventListener('popstate', read);
  function start() {
    var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    if (window.CWAdd) window.CWAdd.css();
    new MutationObserver(button).observe(document.body, { childList: true, subtree: true });
    read();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
