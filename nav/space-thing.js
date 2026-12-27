/* (c) Creating Works. space-thing v1 */
(function () {
  if (window.CWSpaceThing) return;
  var TYPES = { space: [['Home', '🏠'], ['Room', '🛏'], ['Meeting room', '🗣'], ['Venue', '🎪'], ['Studio', '🎨'], ['Workshop', '🔧'], ['Desk', '💻'], ['Other', '']], thing: [['Physical goods', '📦'], ['Consumables', '🍲'], ['Living things', '🪴'], ['Other', '']] };
  var COSTS = ['Paid', 'Unpaid', 'Exchange'];
  var LOCAL = [['city', 'Near me'], ['state', 'My region'], ['any', 'Anywhere']];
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
    var S = { step: E ? 'form' : 'type', type: P.type, other: !!P.type && names.indexOf(P.type) < 0, cost: E ? String(E.ex || '') : '', local: E ? String(E.localDepth || '') : '', details: P.details, busy: '', note: '', draft: false };
    function title() { return P.need ? 'I need a ' + P.kind : 'I have a ' + P.kind + ' to share'; }
    function typeText() { return String(S.type || '').replace(/\./g, '').replace(/\|/g, ' ').trim(); }
    function needs() { var d = S.details.trim(); return ((P.need ? 'Needs a ' : 'Has a ') + P.kind + ': ' + typeText() + (d ? '. ' + d : '')).slice(0, 600); }
    function chips(list, on, act) { return '<div class="cw-fchips">' + list.map(function (x) { return '<button type="button" class="cw-fchip' + (on === x[0] ? ' on' : '') + '" aria-pressed="' + (on === x[0]) + '" data-st="' + act + '" data-v="' + esc(x[0]) + '">' + (x[2] ? '<span aria-hidden="true">' + x[2] + '</span> ' : '') + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
    function typeChips() { return chips(TYPES[P.kind].map(function (t) { return [t[0], t[0], t[1]]; }), S.other ? 'Other' : S.type, 'type'); }
    function otherField() { return S.other ? '<input class="stf" id="st-other" maxlength="60" aria-label="Other" placeholder="Other" autocomplete="off" value="' + esc(S.type) + '" style="margin-top:12px">' : ''; }
    function costs() { return chips(COSTS.map(function (c) { return [c, c]; }), S.cost, 'cost'); }
    function preview() { var d = S.details.trim(), l = LOCAL.filter(function (x) { return x[0] === S.local; })[0]; return '<div class="aof"><div class="scard" style="margin:0"><p><b>' + (P.need ? 'Needs a ' : 'Has a ') + P.kind + ':</b> ' + esc(typeText()) + (d ? '<br>' + esc(d) : '') + (S.cost ? '<br>' + esc(S.cost) : '') + (l ? '<br>' + l[1] : '') + '</p></div></div>'; }
    function box(h, body) { return '<div class="cw-fbox"><h3>' + h + '</h3>' + body + '</div>'; }
    function html() {
      var q = 'What type of ' + P.kind + '?';
      if (S.step === 'done') {
        if (S.draft) return '<p class="cw-pq">Saved for now</p><p class="cw-statement">It is in My possibilities. No one sees it until you publish it.</p><a class="cw-btn solid sm" data-st="mine">See my possibilities</a>';
        return '<p class="cw-pq">Your possibility is being shared with people you know in their feed as well as shared groups and events.</p><p class="cw-statement">Visit <a data-st="mine" style="color:#1F699E;font-weight:700;cursor:pointer;text-decoration:none">My possibilities</a> to see people interested.</p><p class="cw-statement">If someone is interested, you\'ll be notified via email. People you are connected with, and people in a group or at an event with you, see your name. You will see who is interested before anyone can message you.</p>';
      }
      if (S.step === 'type') return '<p class="cw-pq">' + q + '</p>' + typeChips() + otherField() + (S.other ? '<div class="cw-foot" style="justify-content:flex-end"><button type="button" class="cw-btn solid form" data-st="othernext">Next</button></div>' : '');
      if (S.step === 'cost') return '<p class="cw-pq">Paid, unpaid or exchange?</p>' + costs();
      var published = E && E.status !== 'draft';
      return '<p class="cw-pq">' + title() + '</p>' +
        box('Details', typeChips() + otherField() + '<textarea class="stf" id="st-details" maxlength="500" aria-label="Add details" placeholder="Add details" style="margin-top:12px">' + esc(S.details) + '</textarea>') +
        box('How local is it?', chips(LOCAL, S.local, 'local')) +
        box('Paid, unpaid or exchange?', costs()) +
        box('Post it', '<p class="cw-fhelp">Others see</p><div id="st-preview">' + preview() + '</div>') +
        (S.note ? '<div class="cw-status info">' + esc(S.note) + '</div>' : '') +
        '<div class="cw-foot" style="justify-content:flex-end">' + (published ? '' : '<button type="button" class="cw-btn ghost form" data-st="save">' + (S.busy === 'draft' ? 'Saving...' : 'Save for now') + '</button>') + '<button type="button" class="cw-btn solid form" data-st="publish">' + (S.busy === 'publish' ? 'Publishing...' : 'Publish') + '</button></div>';
    }
    function draw() { root.innerHTML = '<div class="cwst">' + html() + '</div>'; if (o.onChange) { try { o.onChange(S.step === 'done' ? 'done' : 'post'); } catch (e) {} } }
    function go(s) { S.step = s; S.note = ''; draw(); window.scrollTo(0, 0); }
    function save(draft) {
      if (S.busy) return;
      if (!typeText() || !S.cost) { S.note = !typeText() ? 'What type of ' + P.kind + '?' : 'Paid, unpaid or exchange?'; draw(); return; }
      S.busy = draft ? 'draft' : 'publish'; S.note = ''; draw();
      var body = { dir: P.need ? 'Seeking it' : 'Offering it', kind: P.kind === 'space' ? 'Place' : 'Thing', sub: '', time: '', category: '', categories: '', answers: '', ex: S.cost, words: typeText(), needs: needs(), who: E && E.who ? E.who : 'Anyone', localDepth: S.local, stayAnonymous: E && String(E.stayAnonymous) === 'TRUE' ? 'TRUE' : 'FALSE', groupId: o.group || '', draft: draft ? 'TRUE' : '' };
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
      else if (a === 'local') { S.local = S.local === v ? '' : v; draw(); }
      else if (a === 'save') save(true);
      else if (a === 'publish') save(false);
      else if (a === 'mine' && o.onMine) o.onMine();
    });
    root.addEventListener('input', function (e) {
      if (e.target.id === 'st-other') S.type = e.target.value; else if (e.target.id === 'st-details') S.details = e.target.value; else return;
      var p = root.querySelector('#st-preview'); if (p) p.innerHTML = preview();
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'st-other' && S.step === 'type' && typeText()) go('cost'); });
    root.classList.add('cwadd');
    if (o.onWhat) o.onWhat(P.kind === 'space' ? 'Space' : 'Thing');
    draw();
    return {
      back: function () {
        if (S.step === 'cost') go('type');
        else if (S.step === 'form' && !E) go('cost');
        else if (o.onExit) o.onExit();
      }
    };
  }
  window.CWSpaceThing = { start: start, is: is };
})();
