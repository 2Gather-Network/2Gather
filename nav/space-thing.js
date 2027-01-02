/* Copyright Creating.Works. All rights reserved. */
(function () {
  if (window.CWSpaceThing) return;
  var TYPES = { space: [['Residential', '🏠'], ['Work space', '💻']], thing: [['Goods', '📦'], ['Food and drink', '🍲'], ['Living', '🪴']] };
  var COSTS = ['Paid', 'Unpaid', 'Exchange'];
  var LEVELS = ['region', 'country', 'state', 'county', 'city', 'neighborhood'];
  var BIO = 'font:inherit;font-size:15px;padding:11px 12px;border:1.5px solid #C9DFF3;border-radius:12px;background:#fff;color:#1A2E42;';
  var SEQ = 0;
  function locOf(p) { var a = p && p.answers; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = null; } } return a && a.loc && a.loc.level ? a.loc : null; }
  function placeText(l) {
    if (!l) return '';
    var st = l.state ? ', ' + l.state : '', t = '';
    if (l.level === 'city') t = l.city ? (l.zip ? l.zip + ', ' : '') + l.city + st : '';
    else if (l.level === 'county') t = l.county ? l.county + st : '';
    else if (l.level === 'state') t = l.state ? l.state + (l.country ? ', ' + l.country : '') : '';
    else if (l.level === 'country') t = l.country || '';
    else t = l.region || '';
    return t && l.bioregion ? t + ' \u00b7 ' + l.bioregion : t;
  }
  var CSS = '.cwst .cw-fbox{margin:0 0 14px}.cwst h3{font-size:16px;font-weight:800;margin:0 0 10px}.cwst .stf{width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:10px;padding:10px 14px;font:inherit;font-size:15px;color:var(--ink);background:#fff;outline:none}.cwst textarea.stf{min-height:70px;resize:vertical}';
  var HEAD = /^(Needs|Has) a (space|thing): /;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function is(p) { return !!p && (p.kind === 'Place' || p.kind === 'Thing') && HEAD.test(String(p.needs || '')); }
  function parse(p) {
    var m = String(p.needs).match(HEAD), rest = String(p.needs).slice(m[0].length), i = rest.indexOf('. ');
    return { need: m[1] === 'Needs', kind: m[2], type: i > -1 ? rest.slice(0, i) : rest, details: i > -1 ? rest.slice(i + 2) : '' };
  }
  function start(root, o) {
    if (window.CWAdd && CWAdd.css) CWAdd.css();
    if (!document.getElementById('cwst-css')) { var st = document.createElement('style'); st.id = 'cwst-css'; st.textContent = CSS; document.head.appendChild(st); }
    var E = o.edit || null, P = E ? parse(E) : { need: o.need, kind: o.kind, type: '', details: '' };
    var names = TYPES[P.kind].map(function (t) { return t[0]; });
    var pre = !E && o.type || '';
    var S = { step: E ? 'form' : pre ? 'cost' : 'type', type: pre || P.type, other: !!P.type && names.indexOf(P.type) < 0, cost: E ? String(E.ex || '') : '', details: P.details, busy: '', note: '', draft: false };
    var saved = locOf(E), picker = null, placeNode = null, bioWrap = null, bio = saved && saved.bioregion || '';
    function fine(level) { return LEVELS.indexOf(level) >= 2; }
    function meId() { try { var m = CW.me(); return m && m.id ? String(m.id).trim() : ''; } catch (e) { return ''; } }
    function place() {
      if (!picker) return saved;
      var g = picker.get(); if (!g.confirmed || !placeText(g)) return null;
      delete g.confirmed; if (bio && fine(g.level)) g.bioregion = bio; return g;
    }
    function mountPlace() {
      var slot = root.querySelector('#st-place'); if (!slot || !window.cwJobPlacePicker) return;
      if (placeNode) { slot.appendChild(placeNode); return; }
      var id = 'st-place-root' + (++SEQ), r = document.createElement('div'), bh = document.createElement('span');
      placeNode = document.createElement('div'); bioWrap = document.createElement('div'); r.id = id; bioWrap.style.cssText = 'margin-top:12px'; bioWrap.appendChild(bh); placeNode.appendChild(r); placeNode.appendChild(bioWrap); slot.appendChild(placeNode);
      picker = window.cwJobPlacePicker({ root: id, meId: meId(), chipClass: 'cw-fchip', lead: 'This ' + P.kind + (P.need ? ' is needed' : ' is offered'), choose: P.need ? 'Choose where you need it' : 'Choose where it is', question: 'Is it this location?', onLevel: function (level) { bioWrap.style.display = fine(level) ? '' : 'none'; gate(); } });
      if (window.cwBioregion) window.cwBioregion(bh, { value: bio, style: BIO, onChange: function (v) { bio = v; repaint(); } });
      if (saved) picker.set(saved.level, saved);
    }
    function gate() {
      var b = root.querySelector('[data-st="publish"]'), u = root.querySelector('#st-wait'), w = !!(picker && picker.waiting && picker.waiting());
      if (b) b.style.display = w ? 'none' : '';
      if (u) u.style.display = w ? '' : 'none';
    }
    function repaint() { var p = root.querySelector('#st-preview'); if (p) p.innerHTML = preview(); }
    function title() { return P.need ? 'I need a ' + P.kind : 'I have a ' + P.kind + ' to share'; }
    function typeText() { return String(S.type || '').replace(/\./g, '').replace(/\|/g, ' ').trim(); }
    function needs() { var d = S.details.trim(); return ((P.need ? 'Needs a ' : 'Has a ') + P.kind + ': ' + typeText() + (d ? '. ' + d : '')).slice(0, 600); }
    function chips(list, on, act) { return '<div class="cw-fchips">' + list.map(function (x) { return '<button type="button" class="cw-fchip' + (on === x[0] ? ' on' : '') + '" aria-pressed="' + (on === x[0]) + '" data-st="' + act + '" data-v="' + esc(x[0]) + '">' + (x[2] ? '<span aria-hidden="true">' + x[2] + '</span> ' : '') + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
    function typeChips() { return chips(TYPES[P.kind].map(function (t) { return [t[0], t[0], t[1]]; }), S.other ? 'Other' : S.type, 'type'); }
    function otherField() { return S.other ? '<input class="stf" id="st-other" maxlength="60" aria-label="Other" placeholder="Other" autocomplete="off" value="' + esc(S.type) + '" style="margin-top:12px">' : ''; }
    function costs() { return chips(COSTS.map(function (c) { return [c, c]; }), S.cost, 'cost'); }
    function preview() { var d = S.details.trim(), at = placeText(place()); return '<div class="aof"><div class="scard" style="margin:0"><p><b>' + (P.need ? 'Needs a ' : 'Has a ') + P.kind + ':</b> ' + esc(typeText()) + (d ? '<br>' + esc(d) : '') + (S.cost ? '<br>' + esc(S.cost) : '') + (at ? '<br>' + esc(at) : '') + '</p></div></div>'; }
    function box(h, body) { return '<div class="cw-fbox"><h3>' + h + '</h3>' + body + '</div>'; }
    function html() {
      var q = 'What type of ' + P.kind + '?';
      if (S.step === 'done') {
        if (S.draft) return '<p class="cw-pq">Saved for now</p><p class="cw-statement">It is in My shares. No one sees it until you publish it.</p><a class="cw-btn solid sm" data-st="mine">See my shares</a>';
        return '<p class="cw-statement">Your name shows only to people you know, including those who share a group with you. In addition, people can still find your published post based on their criteria. It will show up as anonymous and you can choose which people to respond to.</p><p class="cw-statement">Visit <a data-st="mine" style="color:#1F699E;font-weight:700;cursor:pointer;text-decoration:none">My shares</a> to see people interested.</p><p class="cw-statement">If someone is interested, you\'ll be notified via email. You will see who is interested before anyone can message you.</p>';
      }
      if (S.step === 'type') return '<p class="cw-pq">' + q + '</p>' + typeChips() + otherField() + (S.other ? '<div class="cw-foot" style="justify-content:flex-end"><button type="button" class="cw-btn solid form" data-st="othernext">Next</button></div>' : '');
      if (S.step === 'cost') return '<p class="cw-pq">Paid, unpaid or exchange?</p>' + costs();
      var published = E && E.status !== 'draft';
      return '<p class="cw-pq">' + title() + '</p>' +
        box('Details', typeChips() + otherField() + '<textarea class="stf" id="st-details" maxlength="500" aria-label="Add details" placeholder="Add details" style="margin-top:12px">' + esc(S.details) + '</textarea>') +
        '<div class="cw-fbox" id="st-place"></div>' +
        box('Paid, unpaid or exchange?', costs()) +
        box('Post it', '<p class="cw-fhelp">Others see</p><div id="st-preview">' + preview() + '</div>') +
        (S.note ? '<div class="cw-status info">' + esc(S.note) + '</div>' : '') +
        '<div class="cw-foot" style="justify-content:flex-end">' + (published ? '' : '<button type="button" class="cw-btn ghost form" data-st="save">' + (S.busy === 'draft' ? 'Saving...' : 'Save for now') + '</button>') + '<span class="cw-upd" id="st-wait" role="status" style="display:none">Updating...</span><button type="button" class="cw-btn solid form" data-st="publish">' + (S.busy === 'publish' ? 'Publishing...' : 'Publish') + '</button></div>';
    }
    function draw() { root.innerHTML = '<div class="cwst">' + html() + '</div>'; if (S.step === 'form') { mountPlace(); gate(); repaint(); } if (o.onChange) { try { o.onChange(S.step === 'done' ? 'done' : 'post'); } catch (e) {} } }
    function go(s) { S.step = s; S.note = ''; draw(); window.scrollTo(0, 0); }
    function save(draft) {
      if (S.busy) return;
      if (!typeText() || !S.cost) { S.note = !typeText() ? 'What type of ' + P.kind + '?' : 'Paid, unpaid or exchange?'; draw(); return; }
      var at = place();
      if (!draft && window.cwJobPlacePicker && !at) { S.note = picker && picker.empty && picker.empty() ? (P.need ? 'Choose where you need it' : 'Choose where it is') : 'Is it this location?'; draw(); return; }
      S.busy = draft ? 'draft' : 'publish'; S.note = ''; draw();
      var body = { dir: P.need ? 'Seeking it' : 'Offering it', kind: P.kind === 'space' ? 'Place' : 'Thing', sub: '', time: '', category: '', categories: '', answers: at ? JSON.stringify({ loc: at }) : '', ex: S.cost, words: typeText(), needs: needs(), who: E && E.who ? E.who : 'Anyone', localDepth: '', stayAnonymous: E && String(E.stayAnonymous) === 'TRUE' ? 'TRUE' : 'FALSE', groupId: o.group || '', draft: draft ? 'TRUE' : '' };
      if (E) body.editId = String(E.postId || '');
      function fail() { S.busy = ''; S.note = 'That did not save. Please try again.'; draw(); }
      Promise.resolve(o.send('saveOpportunity', body)).then(function (j) {
        if (!j || !j.ok) { fail(); return; }
        S.busy = '';
        if (E && o.onEdited) { try { o.onEdited(); } catch (e) {} return; }
        S.draft = draft; if (o.onSaved) { try { o.onSaved({ draft: draft }); } catch (e) {} } go('done');
      }).catch(fail);
    }
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-st]'); if (!t || S.busy) return;
      var a = t.getAttribute('data-st'), v = t.getAttribute('data-v');
      if (a === 'type') { S.other = v === 'Other'; if (S.other) { S.type = names.indexOf(S.type) > -1 ? '' : S.type; draw(); var f = root.querySelector('#st-other'); if (f) f.focus(); return; } S.type = v; if (S.step === 'type') go('cost'); else draw(); }
      else if (a === 'othernext') { if (typeText()) go('cost'); }
      else if (a === 'cost') { S.cost = v; if (S.step === 'cost') go('form'); else draw(); }
      else if (a === 'save') save(true);
      else if (a === 'publish') save(false);
      else if (a === 'mine' && o.onMine) o.onMine();
    });
    root.addEventListener('input', function (e) {
      if (e.target.id === 'st-other') S.type = e.target.value; else if (e.target.id === 'st-details') S.details = e.target.value; else return;
      repaint();
    });
    root.addEventListener('click', function () { setTimeout(repaint, 0); });
    root.addEventListener('change', function () { setTimeout(repaint, 0); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'st-other' && S.step === 'type' && typeText()) go('cost'); });
    root.classList.add('cwadd');
    if (o.onWhat) o.onWhat(P.kind === 'space' ? 'Space' : 'Thing');
    draw();
    return {
      back: function () {
        if (S.step === 'cost' && !pre) go('type');
        else if (S.step === 'form' && !E) go('cost');
        else if (o.onExit) o.onExit();
      }
    };
  }
  window.CWSpaceThing = { start: start, is: is, place: function (p) { return placeText(locOf(p)); } };
})();
