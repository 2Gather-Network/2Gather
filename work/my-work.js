(function () {
  var GS = 'https://cw-api-gate.jessieupp.workers.dev', KEPT = 'mywork';
  var S = { on: false, id: '', posts: null, mailOff: false, fresh: false, fail: false, menu: '', confirm: '', arch: false, resp: null, qs: null, busy: '', acting: '', note: '', mailHelp: false, mailBusy: false };
  function me() { try { var m = window.CW.me(); return m && m.id && !m.viewing && localStorage.getItem('cw-token') ? String(m.id).trim() : ''; } catch (e) { return ''; } }
  if (!me()) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function send(action, params) {
    var body = { action: action, appearId: me(), meToken: localStorage.getItem('cw-token') || '' };
    Object.keys(params || {}).forEach(function (k) { body[k] = String(params[k] == null ? '' : params[k]); });
    return fetch(GS + '?action=' + action + '&t=' + Date.now(), { method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function job(p) { var a = p.answers; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } } return !p.via && a && a.job ? a.job : null; }
  function matches(p) { var on = false; try { on = localStorage.getItem('cw-match-on-' + me()) === '1'; } catch (e) {} return on && !p.shared && !p.inGroup && /(^|\|)Job(\||$)/.test(String(p.sub || '')) && p.dir !== 'Needed'; }
  function lacks(p) {
    var j = job(p), sub = String(p.sub || 'Job');
    if (!j || p.shared || sub === 'Service') return false;
    if (!(p.categories && p.categories.length) && !p.category) return true;
    if (!(j.kinds || []).length) return true;
    return sub === 'Job' && (!j.where || (j.where !== 'Remote full-time' && !j.loc));
  }
  function isArch(p) { return /^archived/.test(String(p.status || '')); }
  function isDraft(p) { return p.status === 'draft' || p.status === 'archived-draft'; }
  function num(v) { return parseInt(v, 10) || 0; }
  function find(id) { return (S.posts || []).filter(function (p) { return p.postId === id; })[0]; }
  function title(p) { var j = job(p); return String((j && j.title) || p.title || '').replace(/^I['\u2019]m (offering|seeking):\s*/i, ''); }
  var UPD = '<span class="cw-sc-upd" role="status">Updating...</span>', LOADING = '<span class="cw-sc-upd" role="status">Loading information...</span>';
  function btn(act, label, cls, id, v) { return '<button type="button" class="wk-btn mw-sm' + (cls ? ' ' + cls : '') + '" data-mw="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + (v ? ' data-v="' + v + '"' : '') + '>' + label + '</button>'; }
  function item(act, label, id) { return '<button type="button" role="menuitem" data-mw="' + act + '" data-id="' + esc(id) + '">' + label + '</button>'; }
  function card(p, full) {
    var j = job(p), id = p.postId, arch = isArch(p), opens = !full && (p.shared ? p.status === 'open' : num(p.responses) + num(p.questions) > 0);
    var lines = window.CWPostJob ? window.CWPostJob.html(j).map(function (t) { return t.replace(/\n/g, '<br>'); }) : [];
    var cats = (p.categories && p.categories.length ? p.categories : [p.category]).filter(Boolean);
    if (cats.length) lines.push('<b>' + (cats.length > 1 ? 'Categories' : 'Category') + ':</b> ' + esc(cats.join(', ')));
    if (full && !isDraft(p) && p.createdAt) lines.push('<b>Published:</b> ' + esc(new Date(p.createdAt).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' })));
    var menu = S.menu === id ? '<div class="mw-menu" role="menu">' + (arch ? item('unarch', 'Put it back', id) : item('edit', 'Edit', id) + (p.status === 'draft' ? item('pub', 'Publish this', id) : p.status === 'open' ? item('unpub', 'Unpublish this', id) : '') + item('askarch', 'Archive this possibility', id)) + '</div>' : '';
    var foot = p.status === 'draft' ? '<div class="mw-foot mw-dim">Not published. No one sees it until you publish it.</div>' : isDraft(p) || p.shared ? '' : '<div class="mw-foot"><b>People interested:</b> ' + (num(p.responses) || 'None yet') + '<br><b>Questions:</b> ' + (num(p.questions) || 'None yet') + '</div>';
    var confirm = S.confirm === id ? '<div class="mw-row">' + btn('arch', 'Yes, archive it', '', id) + btn('keep', 'Keep it', 'ghost') + '</div>' : '';
    return '<div class="mw-card"' + (opens ? ' data-mw="open" data-id="' + esc(id) + '" role="link" tabindex="0" style="cursor:pointer"' : '') + '><div class="mw-top"><div class="mw-title">' + esc(title(p)) + '</div><button type="button" class="mw-dots" data-mw="menu" data-id="' + esc(id) + '" aria-label="More" aria-expanded="' + (menu ? 'true' : 'false') + '">\u22EF</button></div>' + menu + '<div class="mw-lines">' + lines.join('<br>') + '</div>' + (S.busy === id ? '<div class="mw-foot">' + UPD + '</div>' : foot) + confirm + '</div>';
  }
  function notif() {
    if (!(S.posts || []).some(function (p) { return p.status === 'open' && !p.shared; })) return '';
    var on = !S.mailOff;
    return '<div class="mw-ntf"><button type="button" class="mw-tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Notifications" data-mw="mail"></button><span>Notifications ' + (on ? 'on' : 'off') + '</span><button type="button" class="mw-i" data-mw="mailhelp" aria-label="What notifications do" aria-expanded="' + S.mailHelp + '">i</button></div>' + (S.mailHelp ? '<div class="mw-help">When someone is interested in a possibility you published, we email you.<br><b>On</b> sends at most one email every six hours for each possibility.<br><b>Off</b> stops these emails. Interest still shows on your card.</div>' : '');
  }
  function note() { return S.note ? '<div class="mw-note" role="status">' + esc(S.note) + '</div>' : ''; }
  function listHtml() {
    var head = '<div class="mw-head"><h2>My work</h2><a class="wk-btn mw-sm" href="/work/new/">+ Post</a></div>';
    if (S.posts === null) return head + (S.fail ? '<p>We could not load your possibilities. Please try again later.</p>' : LOADING);
    var all = S.posts.slice().sort(function (a, b) { return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0); });
    var live = all.filter(function (p) { return !isArch(p) && p.status !== 'draft'; }), drafts = all.filter(function (p) { return p.status === 'draft'; }), gone = all.filter(isArch);
    var h = head + notif() + note();
    if (!live.length && !drafts.length) h += '<p>You have not shared a possibility yet</p>';
    var grid = function (l) { return '<div class="mw-grid">' + l.map(function (p) { return card(p); }).join('') + '</div>'; };
    if (live.length) h += grid(live);
    if (drafts.length) h += '<p class="mw-sec">Not published</p>' + grid(drafts);
    if (gone.length && S.arch) h += '<p class="mw-sec">Archived</p>' + grid(gone);
    if (gone.length) h += '<div class="mw-row">' + btn('sharch', S.arch ? 'Hide archived' : 'Show archived', 'ghost') + '</div>';
    return h;
  }
  function oneHtml(p) {
    if (!p) return S.posts === null || !S.fresh ? (S.fail ? '<p>We could not load your possibilities. Please try again later.</p>' : LOADING) : '<p>This possibility is not available.</p>';
    var h = '<div class="mw-grid mw-one">' + card(p, true) + '</div>' + note();
    if (isDraft(p) || p.shared) return h;
    h += '<p class="mw-sec">People interested</p>';
    if (S.resp === null) h += LOADING;
    else if (!S.resp.length) h += '<p>None yet.</p>';
    else h += S.resp.map(function (r) {
      return '<div class="mw-card"><div class="mw-chips">' + (r.categories || []).concat(r.place ? [r.place] : []).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' + (S.acting === r.responseId ? '<div class="mw-row">' + UPD + '</div>' : r.both ? '<div class="mw-note">You both said yes.</div>' : isArch(p) ? '' : '<div class="mw-row">' + btn('answer', 'Yes, connect us', '', r.responseId, 'TRUE') + btn('answer', 'Not now', 'ghost', r.responseId, 'FALSE') + '</div>') + '</div>';
    }).join('');
    h += '<p class="mw-sec">Questions</p>';
    if (S.qs === null) h += LOADING;
    else if (!S.qs.length) h += '<p>None yet.</p>';
    else h += S.qs.map(function (q) { return '<div class="mw-card"><p>' + esc(q.text) + '</p>' + (S.acting === q.questionId ? UPD : btn('report', 'Report', 'ghost', q.questionId)) + '</div>'; }).join('');
    return h;
  }
  var CSS = 'html.mw-on .page-body>*:not(#mw){display:none !important}#mw{display:none}html.mw-on #mw{display:block}#mw-crumb{color:#fff;font-size:15px;font-weight:500;opacity:.92;margin-bottom:24px}#mw-crumb a{color:#fff;text-decoration:none}#mw-crumb b{font-weight:800}#mw-box{background:#fff;border-radius:14px;padding:18px 20px;color:#1A2E42;font-size:14px;line-height:1.55}.mw-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}.mw-head h2{margin:0;font-size:22px;font-weight:800}.mw-head a{text-decoration:none}.wk-btn.mw-sm{padding:7px 16px;font-size:13px;display:inline-flex;align-items:center}.mw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:12px;margin-bottom:8px}.mw-grid.mw-one{grid-template-columns:minmax(0,560px)}.mw-card{position:relative;border:1.5px solid #DDE4EE;border-radius:14px;padding:14px 16px;background:#fff;overflow-wrap:anywhere;margin-bottom:10px}.mw-grid>.mw-card{margin-bottom:0}.mw-top{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}.mw-title{font-weight:800;font-size:15px}.mw-dots{border:1.5px solid #1F699E;background:#fff;color:#1F699E;border-radius:24px;padding:4px 12px;font-weight:700;cursor:pointer}.mw-menu{position:absolute;right:14px;top:48px;z-index:5;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.14);display:flex;flex-direction:column;min-width:200px;padding:4px}.mw-menu button{border:0;background:#fff;text-align:left;font:inherit;font-size:14px;font-weight:600;color:#1A2E42;padding:10px 12px;cursor:pointer;border-radius:8px}.mw-menu button:hover{background:#F1F7FC}.mw-foot{margin-top:10px;border-top:1px solid #DDE4EE;padding-top:8px}.mw-dim{color:#4B5A6D}.mw-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.mw-sec{font-weight:800;font-size:15px;margin:18px 0 8px}.mw-note{margin:10px 0;padding:10px 14px;border:1px solid #DDE4EE;border-radius:14px}.mw-chips{display:flex;gap:6px;flex-wrap:wrap}.mw-chips span{border:1px solid #DDE4EE;border-radius:16px;padding:3px 10px;font-size:12px;font-weight:700}.mw-ntf{display:flex;align-items:center;gap:8px;margin-bottom:12px;font-weight:700;font-size:13px}.mw-tg{width:42px;height:24px;border-radius:12px;border:0;cursor:pointer;background:radial-gradient(circle 9px at 12px 50%,#fff 98%,transparent 100%),#C6CDD8}.mw-tg.on{background:radial-gradient(circle 9px at 30px 50%,#fff 98%,transparent 100%),#1F699E}.mw-i{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:22px;height:22px;padding:0;border-radius:50%;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:800 14px/1 "Nunito Sans",sans-serif;cursor:pointer}.mw-i::after{content:"";position:absolute;top:-8.5px;right:-8.5px;bottom:-8.5px;left:-8.5px}.mw-i[aria-expanded="true"]{background:#1F699E;color:#fff}.mw-help{border:1px solid #DDE4EE;border-radius:12px;padding:10px 14px;margin-bottom:12px;font-size:13px}#mw-end{margin-top:16px}#mw-end a{background:#fff;color:#1F699E;border:1.5px solid #fff;border-radius:24px;font-size:13px;font-weight:700;min-height:34px;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none}button.wk-btn.mw-sm#mw-btn{white-space:nowrap;border-radius:8px;padding:9px 14px;flex:0 0 auto}.rc-top:has(#mw-btn){flex-wrap:wrap !important;row-gap:8px}.rc-top:has(#mw-btn) #list-search,.rc-top:has(#mw-btn) #search-input{flex:1 1 150px !important;min-width:140px !important}';
  function fromPoss() { return new URLSearchParams(location.search).get('bk') === 'poss'; }
  function url(id) { return '/work/?mine=' + (id ? encodeURIComponent(id) : '1') + (fromPoss() ? '&bk=poss' : ''); }
  function draw() {
    var root = document.getElementById('mw'), body = document.querySelector('.page-body');
    if (!body) return;
    if (!root) { root = document.createElement('div'); root.id = 'mw'; body.appendChild(root); }
    document.documentElement.classList.toggle('mw-on', S.on);
    if (!S.on) { root.innerHTML = ''; return; }
    var p = S.id ? find(S.id) : null, fp = fromPoss(), bq = fp ? '?bk=poss' : '';
    var crumb = (fp ? '<a href="/possibilities/">Possibilities</a> / ' : '') + '<a href="/work/' + bq + '">Work</a> / ' + (S.id ? '<a href="' + url('') + '" data-mw="list">My work</a> / <b>' + esc(p ? title(p) : '') + '</b>' : '<b>My work</b>');
    root.innerHTML = '<nav id="mw-crumb" aria-label="Breadcrumb">' + crumb + '</nav><div id="mw-box">' + (S.fresh || S.posts === null ? '' : '<div>' + (S.fail ? '' : UPD) + '</div>') + (S.id ? oneHtml(p) : listHtml()) + '</div><div id="mw-end">' + (S.id ? '<a href="' + url('') + '" data-mw="list">Back</a>' : '<a href="/work/' + bq + '">Back</a>') + '</div>';
  }
  function load() {
    S.fresh = false; S.fail = false;
    if (S.posts === null && window.cwSaved) { var had = window.cwSaved.get(KEPT); if (had) S.posts = had; }
    send('getMyOpportunities', {}).then(function (j) {
      if (!j || !j.ok) { S.fail = true; draw(); return; }
      S.posts = (j.posts || []).filter(job); S.mailOff = !!j.mailOff; S.fresh = true; if (window.cwSaved) window.cwSaved.put(KEPT, S.posts); draw();
    }).catch(function () { S.fail = true; draw(); });
  }
  function thread(id) {
    var p = find(id);
    if (p && (isDraft(p) || p.shared)) return;
    send('getOpportunityResponses', { postId: id }).then(function (j) { S.acting = ''; if (S.id === id) { S.resp = j && j.ok ? j.responses : []; draw(); } }).catch(function () { S.acting = ''; if (S.id === id) { S.resp = []; draw(); } });
    send('getOpportunityQuestions', { postId: id }).then(function (j) { if (S.id === id) { S.qs = j && j.ok ? j.questions : []; draw(); } }).catch(function () { if (S.id === id) { S.qs = []; draw(); } });
  }
  function read() {
    var v = new URLSearchParams(location.search).get('mine') || '';
    S.on = !!v; S.id = v && v !== '1' ? v : ''; S.menu = ''; S.confirm = ''; S.note = ''; S.resp = null; S.qs = null;
    if (S.on) { load(); if (S.id) thread(S.id); }
    draw();
  }
  function go(u) { history.pushState(null, '', u); read(); window.scrollTo(0, 0); }
  function change(id, action, params, done) {
    if (S.busy) return;
    var fail = function () { S.busy = ''; S.note = 'That did not work. Please try again.'; draw(); };
    S.busy = id; S.menu = ''; S.confirm = ''; S.note = ''; draw();
    send(action, params).then(function (j) { if (j && j.error === 'unfinished') { location.href = '/work/new/?edit=' + encodeURIComponent(id); return; } if (!j || !j.ok) return fail(); S.busy = ''; if (window.cwSaved) { window.cwSaved.drop(KEPT); window.cwSaved.drop('mine'); } done(j); load(); draw(); }).catch(fail);
  }
  function answer(a, t) {
    var id = t.getAttribute('data-id'), v = t.getAttribute('data-v');
    if (a === 'menu') { S.menu = S.menu === id ? '' : id; S.confirm = ''; draw(); }
    else if (a === 'open') { var o = find(id); if (o && o.shared) location.href = '/work/#post-' + encodeURIComponent(id); else go(url(id)); }
    else if (a === 'list') go(url(''));
    else if (a === 'mine') go(url(''));
    else if (a === 'edit') location.href = '/work/new/?edit=' + encodeURIComponent(id);
    else if (a === 'askarch') { S.menu = ''; S.confirm = id; draw(); }
    else if (a === 'keep') { S.confirm = ''; draw(); }
    else if (a === 'sharch') { S.arch = !S.arch; draw(); }
    else if (a === 'pub' && find(id) && lacks(find(id))) location.href = '/work/new/?edit=' + encodeURIComponent(id);
    else if (a === 'pub') change(id, 'saveOpportunity', { postId: id }, function () { var p = find(id); if (p) p.status = 'open'; S.note = p && matches(p) ? 'Published. Matching has started.' : 'Published.'; });
    else if (a === 'unpub') change(id, 'archiveOpportunity', { postId: id, unpublish: '1' }, function () { var p = find(id); if (p) p.status = 'draft'; });
    else if (a === 'arch') change(id, 'archiveOpportunity', { postId: id, back: '' }, function () { var p = find(id); if (p) p.status = 'archived'; if (S.id) go(url('')); });
    else if (a === 'unarch') change(id, 'archiveOpportunity', { postId: id, back: '1' }, function (j) { var p = find(id); if (p) p.status = j.status || 'open'; });
    else if (a === 'mail') { if (S.mailBusy) return; var want = !S.mailOff, undo = function () { S.mailBusy = false; S.mailOff = !want; S.note = 'That did not save. Please try again.'; draw(); }; S.mailBusy = true; S.mailOff = want; draw(); send('setOpportunityMail', { off: want ? '1' : '0' }).then(function (j) { if (!(j && j.ok)) return undo(); S.mailBusy = false; window.cwSaved && window.cwSaved.drop('mine'); }).catch(undo); }
    else if (a === 'mailhelp') { S.mailHelp = !S.mailHelp; draw(); }
    else if (a === 'answer') { if (S.acting) return; var bad = function () { S.acting = ''; S.note = 'That did not save. Please try again.'; draw(); }; S.acting = id; S.note = ''; draw(); send('answerOpportunityResponse', { responseId: id, yes: v }).then(function (j) { if (!(j && j.ok)) return bad(); thread(S.id); }).catch(bad); }
    else if (a === 'report') { if (S.acting) return; S.acting = id; S.note = ''; draw(); send('reportOpportunityQuestion', { questionId: id }).then(function (j) { S.acting = ''; if (j && j.ok) { S.qs = (S.qs || []).filter(function (q) { return q.questionId !== id; }); S.note = 'Reported. It is hidden now.'; } else S.note = 'That did not send. Please try again.'; draw(); }).catch(function () { S.acting = ''; S.note = 'That did not send. Please try again.'; draw(); }); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-mw]') : null;
    if (!t) { if (S.menu) { S.menu = ''; draw(); } return; }
    e.preventDefault(); e.stopPropagation(); answer(t.getAttribute('data-mw'), t);
  }, true);
  document.addEventListener('keydown', function (e) { var t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('data-mw') === 'open') { e.preventDefault(); go(url(t.getAttribute('data-id'))); } });
  window.addEventListener('popstate', read);
  function button() {
    var pe = document.getElementById('post-event-top');
    if (pe && !document.getElementById('mw-btn')) { var b = document.createElement('button'); b.type = 'button'; b.id = 'mw-btn'; b.className = 'wk-btn ghost mw-sm'; b.setAttribute('data-mw', 'mine'); b.textContent = 'My work'; pe.parentNode.insertBefore(b, pe); }
  }
  function start() {
    var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    button(); new MutationObserver(button).observe(document.body, { childList: true, subtree: true });
    read();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
