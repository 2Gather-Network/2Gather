(function () {
  if (window.cwLinks) return;
  var GATE = 'https://cw-api-gate.jessieupp.workers.dev';
  var P = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var KINDS = [
    { k: 'booking', btn: 'Book a time', lab: 'Booking link', ex: 'Ex: https://calendly.com/riley', ico: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>' },
    { k: 'workemail', btn: 'Email me', lab: 'Work email', ex: 'Ex: riley@rootedneighbors.org', ico: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>' },
    { k: 'phone', btn: 'Call me', lab: 'Phone or text number', ex: 'Ex: (206) 555-0187', ico: '<path d="M6 4h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z"/>' },
    { k: 'blog', btn: 'Blog', lab: 'Blog or newsletter', ex: 'Ex: https://rileymoreno.com/blog', ico: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8"/>' },
    { k: 'portfolio', btn: 'Portfolio', lab: 'Portfolio or website', ex: 'Ex: https://rileymoreno.com', ico: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>' },
    { k: 'video', btn: 'Video intro', lab: 'Video intro', ex: 'Ex: a YouTube, Loom or Vimeo link', ico: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>' },
    { k: 'tipjar', btn: 'Tip jar', lab: 'Tip jar', ex: 'Ex: a Venmo, PayPal or Ko-fi link', ico: '<path d="M7 4h10M8 4v3a5 5 0 0 0-3 4.6V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.4A5 5 0 0 0 16 7V4"/><path d="M12 11v5M10 13.5h4"/>' }
  ];
  var S = { key: null, opts: {}, links: null, own: false, stale: false, editing: false, failed: false };
  var box = null, wbox = null;
  var WORK = { blog: 1, portfolio: 1 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { return localStorage.getItem('cw-token') || ''; } catch (e) { return ''; } }
  function who() { try { return (window.CW && CW.realMe) ? String(CW.realMe().id || '') : ''; } catch (e) { return ''; } }
  function href(kind, v) {
    v = String(v || '');
    if (kind === 'workemail') return 'mailto:' + encodeURIComponent(v).replace(/%40/g, '@');
    if (kind === 'phone') return 'tel:' + v.replace(/[^0-9+]/g, '');
    return /^https:\/\//i.test(v) ? v : '';
  }
  function post(action, extra) {
    var body = { appearId: who(), meToken: tok() };
    Object.keys(extra || {}).forEach(function (k) { body[k] = extra[k]; });
    return fetch(GATE + '?action=' + action + (action === 'saveContactLinks' ? '&appearId=' + encodeURIComponent(who()) : ''), { method: 'POST', body: JSON.stringify(body), cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json(); });
  }
  function kept() { try { return window.CWPC ? CWPC.get('links') : null; } catch (e) { return null; } }
  function keep(list) { try { if (window.CWPC) CWPC.put('links', { links: list }); } catch (e) {} }

  var WORDS = {
    chat: 'Start here. Our messages stay together on 2Appear and we can look back on how we got to know each other and how we can help support each other.',
    booking: 'Pick a time on my calendar.',
    copyemail: 'Copy my email address to send an email.',
    video: 'Watch my video intro.',
    tipjar: 'Leave me a tip.',
    gather: 'Go to the commons on 2Gather. The commons is a shared 24x7 virtual place for members to use and connect when logged in.',
    events: 'See events I\u2019m hosting.',
    intro: 'Introduce me to someone you know. Pick the person and add a note if you like. We each get an email asking if we want the introduction. If we both say yes, we each receive an intro via email (so we get the other\u2019s email address).',
    appr: 'Send me a thank you.',
    phone: 'Use your own phone. 2Appear does not keep your texts or calls.'
  };
  function kindOf(n) { return n.id === 'cwsc-btn' ? 'chat' : (n.getAttribute('data-w') || ''); }
  function help(on) {
    if (typeof on === 'boolean') S.help = on;
    var list = box && box.querySelector('.cwl-list'), i = box && box.querySelector('.cwl-t .v2-info');
    if (i) i.setAttribute('aria-expanded', S.help ? 'true' : 'false');
    if (!list) return;
    if (!S.help) {
      [].slice.call(list.querySelectorAll('.cwl-item')).forEach(function (it) { [].slice.call(it.querySelectorAll('.cwl-link')).forEach(function (n) { list.insertBefore(n, it); }); list.removeChild(it); });
      var x0 = list.querySelector('.cwl-x'); if (x0) x0.remove();
      list.classList.remove('cwl-help');
      return;
    }
    list.classList.add('cwl-help');
    var two = null;
    [].slice.call(list.children).forEach(function (n) {
      if (!n.classList.contains('cwl-link')) return;
      var k = kindOf(n);
      if (k === 'phone' && two) { two.appendChild(n); return; }
      var it = document.createElement('div'), l = document.createElement('div'), p = document.createElement('p');
      it.className = 'cwl-item'; l.className = 'cwl-two'; p.textContent = WORDS[k] || '';
      list.insertBefore(it, n); l.appendChild(n); it.appendChild(l); it.appendChild(p);
      if (k === 'phone') two = l;
    });
    if (!list.querySelector('.cwl-x')) { var x = document.createElement('button'); x.type = 'button'; x.className = 'cwl-x'; x.setAttribute('data-do', 'helpx'); x.setAttribute('aria-label', 'Close'); x.textContent = '\u00D7'; list.appendChild(x); }
  }

  function css() {
    if (document.getElementById('cw-links-css')) return;
    var st = document.createElement('style'); st.id = 'cw-links-css';
    st.textContent = '#profile-view .v2card .v2-pill[hidden]{display:none !important;}'
      + '#profile-view .cwl-slot{grid-column:1 / -1;min-width:0;}'
      + 'html.cw-pc-wait #cwl-box button:not([data-do="visitor"]){visibility:hidden !important;}'
      + '#cwl-box .cwl-note{font-size:14px;line-height:1.5;color:#1A2E42;margin:12px 0 0;}#cwl-box .cwl-note:empty{display:none;}#cwl-box .cwl-list .cwl-note{margin:0;text-align:center;}'
      + '#cwl-box{text-align:left;color:#1A2E42;}'
      + '#cwl-box h3{font-size:16px;font-weight:700;margin:0 0 4px;}'
      + '#cwl-box .cwl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 4px;}'
      + '#cwl-box .cwl-head h3{margin:0;}'
      + '#cwl-box .cwl-head .cw-btn{flex:0 0 auto;}'
      + '#cwl-box .cwl-line{font-size:13px;line-height:1.5;color:#2F3D4F;margin:0 0 10px;}'
      + '#cwl-box .cwl-hint{font-size:13.5px;line-height:1.5;color:#2F3D4F;margin:0 0 10px;}'
      + '#cwl-box .cwl-list{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;}'
      + '#cwl-box .cwl-link{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;height:36px;padding:0 18px;border:1.5px solid #1F699E;border-radius:18px;background:#fff;color:#1F699E;font:700 14px "Nunito Sans",system-ui,sans-serif;text-decoration:none;}'
      + '#cwl-box .cwl-link:active,#cwl-box .cwl-link:focus-visible{background:#1F699E;color:#fff;}'
      + '@media(max-width:640px){#cwl-box .cwl-list{flex-direction:column;flex-wrap:nowrap;gap:10px;}#cwl-box .cwl-link{width:100%;}}'
      + '#cwl-box .cwl-t{display:inline-flex;align-items:center;min-width:0;}#cwl-box .cwl-t .v2-info{margin:-9px 0;}#cwl-box:not(:has(.cwl-link)) .cwl-t .v2-info{display:none;}'
      + '#cwl-box #cwsc-btn,#cwl-box .cwl-link[data-w="chat"]{background:#1F699E;color:#fff;}'
      + '#cwl-box .cwl-list.cwl-help{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;background:#E8F2F9;border-radius:12px;padding:40px 14px 14px;}'
      + '#cwl-box .cwl-item{display:grid;grid-template-columns:212px minmax(0,1fr);gap:8px 16px;align-items:center;background:#fff;border:1.5px solid #C9DFF3;border-radius:12px;padding:10px 12px;}'
      + '#cwl-box .cwl-two{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0;}#cwl-box .cwl-item .cwl-link{white-space:nowrap;}#cwl-box .cwl-item p{margin:0;font-size:13.5px;line-height:1.5;color:#1A2E42;}'
      + '#cwl-box .cwl-x{position:absolute;top:4px;right:8px;width:32px;height:32px;padding:0;background:none;border:0;font-size:22px;line-height:1;color:#2F3D4F;cursor:pointer;}'
      + '@media(max-width:640px){#cwl-box .cwl-item{grid-template-columns:minmax(0,1fr);}}'
      + '#cwl-box .cwl-link svg{width:20px;height:20px;}#cwl-box button.cwl-link,#cwl-box button.cwl-link span{cursor:pointer;font-family:"Nunito Sans",system-ui,sans-serif;font-size:14px;font-weight:700 !important;}'
      + '#cwl-box .cwl-row{margin:0 0 12px;}'
      + '#cwl-box .cwl-top{display:flex;align-items:center;justify-content:space-between;gap:10px;}'
      + '#cwl-box .cwl-lab{font-size:14px;font-weight:700;}'
      + '#cwl-box .cwl-sw{display:inline-flex;align-items:center;gap:8px;min-height:44px;background:none;border:0;padding:0;cursor:pointer;font:600 13px "Nunito Sans",system-ui,sans-serif;color:#2F3D4F;}'
      + '#cwl-box .cwl-track{position:relative;display:inline-block;width:38px;height:22px;border-radius:11px;background:#C9D3DE;}'
      + '#cwl-box .cwl-knob{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s;}'
      + '#cwl-box .cwl-sw[aria-checked="true"] .cwl-track{background:#1F699E;}'
      + '#cwl-box .cwl-sw[aria-checked="true"] .cwl-knob{left:19px;}'
      + '#cwl-box input{width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #DDE3EA;border-radius:10px;font:inherit;font-size:15px;color:#1A2E42;background:#fff;}'
      + '#cwl-box .cwl-bad{font-size:13px;font-weight:600;color:#7A2410;margin:4px 0 0;}'
      + '#cwl-box .cwl-bad:empty{display:none;}'
      + '#cwl-box .cwl-opt{display:flex;gap:10px;align-items:flex-start;min-height:44px;margin:0 0 8px;font-size:13.5px;line-height:1.5;color:#1A2E42;cursor:pointer;}'
      + '#cwl-box .cwl-opt input{flex:none;width:18px;height:18px;margin:1px 0 0;padding:0;accent-color:#1F699E;}'
      + '#cwl-box .cwl-who{border-top:1px solid #DDE3EA;padding-top:12px;}'
      + '#cwl-box .cwl-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-end;margin:12px 0 0;}'
      + '#cwl-box .cwl-upd{color:#1F699E;font-size:14px;animation:cwlB 1.6s ease-in-out infinite;}'
      + '@keyframes cwlB{0%,100%{opacity:1}50%{opacity:.62}}';
    st.textContent = st.textContent + st.textContent.replace(/#cwl-box/g, '#cwl-work');
    document.head.appendChild(st);
  }

  function make() {
    css();
    if (!box) {
      box = document.createElement('div'); box.id = 'cwl-box'; box.className = 'v2-box';
      box.addEventListener('click', onClick);
      box.addEventListener('change', function () { save(); });
    }
    if (!wbox) { wbox = document.createElement('div'); wbox.id = 'cwl-work'; wbox.className = 'v2-box'; wbox.style.display = 'none'; }
  }

  function place() {
    var slot = document.querySelector('#profile-view .cwl-slot'); if (slot && box.parentNode !== slot) slot.appendChild(box);
    var wg = document.querySelector('#profile-view .v2-g2[data-wp="a"]'); if (wg && wbox.parentNode !== wg) wg.appendChild(wbox);
  }

  function paintTab() {
    var pill = document.querySelector('#profile-view .v2-pill[data-w="d"]'); if (!pill) return;
    pill.hidden = !(S.own ? (S.links !== null || S.failed) : !!(S.chat || document.querySelector('#profile-view .v2card.cwsc-has') || (S.links && S.links.filter(function (l) { return !WORK[l.kind]; }).length)));
    try { if (pill.hidden && (S.links !== null || S.failed)) { var _g = document.querySelector('#profile-view [data-wp="d"]'), _c = document.querySelector('#profile-view .v2-pill[data-w="c"]'); if (_g && !_g.hidden && _c) _c.click(); } } catch (e) {}
    var row = pill.parentNode;
    var seen = row.querySelectorAll('.v2-pill:not([hidden])');
    row.style.display = seen.length > 1 ? '' : 'none';
    if (S.opts.viewingAs && seen.length === 1 && seen[0].getAttribute('aria-pressed') !== 'true') seen[0].click();
  }

  var XI = {
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    text: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    intro: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    appr: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>'
  };
  function myCode() {
    try { return String(CW.refCode(CW.realMe().id) || '').toLowerCase(); } catch (e) { return ''; }
  }
  function isSelf(code) {
    try { var rm = String(CW.realMe().id || ''); return !!(rm && code && CW.refCode && String(CW.refCode(rm) || '').toLowerCase() === String(code).toLowerCase()); } catch (e) { return false; }
  }
  function extras(list) {
    var o = S.opts || {};
    var R = { chat: '', text: '', copy: '', rest: '' };
    var signed = !!(who() && parseInt(tok().split('.')[1], 10) > Date.now()), mine = !!(S.own && signed), code = mine ? myCode() : String(o.code || '').toLowerCase();
    if (o.viewingAs || !code || (!mine && (o.own || isSelf(code)))) return R;
    function a(w, u, ico, lab, ext) { return '<a class="cwl-link" data-w="' + w + '" href="' + esc(u) + '"' + (ext || '') + '>' + P + ico + '</svg><span>' + lab + '</span></a>'; }
    function v(w, u, ico, lab) { return mine ? '<button type="button" class="cwl-link" data-w="' + w + '" data-do="visitor">' + P + ico + '</svg><span>' + lab + '</span></button>' : a(w, u, ico, lab); }
    if (mine) R.chat = v('chat', '', '<g stroke-width="2"><path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="M8 9h8M8 13h5"/></g>', 'Send a chat');
    var ph = list.filter(function (l) { return l.kind === 'phone'; })[0], em = list.filter(function (l) { return l.kind === 'workemail'; })[0];
    if (ph && String(ph.value || '').replace(/[^0-9+]/g, '')) R.text = v('phone', 'sms:' + String(ph.value).replace(/[^0-9+]/g, ''), XI.text, 'Text me');
    if (signed) R.rest += '<a class="cwl-link" data-w="gather" href="https://2gather.network/commons"><span aria-hidden="true" style="font-size:20px;line-height:1;">&#9728;&#xFE0E;</span><span>Gather</span></a>';
    if (em && href('workemail', em.value)) R.copy = '<button type="button" class="cwl-link" data-w="copyemail" data-do="copyemail" data-v="' + esc(em.value) + '">' + P + XI.copy + '</svg><span>Copy email</span></button>';
    if (signed) R.rest += a('events', '/events/' + encodeURIComponent(code) + '/hosting', XI.cal, 'See my events');
    if (signed) { R.rest += v('intro', '/people/' + encodeURIComponent(code) + '/introduce', XI.intro, 'Make an intro'); R.rest += v('appr', '/people/' + encodeURIComponent(code) + '/appreciate', XI.appr, 'Show appreciation'); }
    return R;
  }
  function askChat() {
    var o = S.opts || {}, key = S.key;
    if (o.own || o.viewingAs || !o.code || !who() || !tok() || isSelf(o.code) || S.chatAsked) return;
    S.chatAsked = true;
    fetch(GATE + '?action=messageCheck&me=' + encodeURIComponent(who()) + '&meToken=' + encodeURIComponent(tok()) + '&to=' + encodeURIComponent(o.code) + '&shared=1')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (S.key !== key) return;
        var gs = ((d && d.status === 'ok' && d.groups) || []).filter(function (g) { return g && g.canMessage && g.slug; });
        if (gs.length) { S.chat = true; paint(); }
      }).catch(function () {});
  }

  function paint() {
    paintTab();
    if (S.editing) { if (!box.querySelector('input')) form(); return; }
    var list = S.links || [];
    var act = '';
    if (S.own) {
      if (S.stale) act = '<span class="cwl-upd" role="status">Updating...</span>';
      else if (!S.failed) act = '<button type="button" class="cw-btn solid sm" data-do="edit">' + (list.length ? 'Edit' : 'Add links') + '</button>';
    }
    var ex = extras(list);
    var conn = list.filter(function (l) { return !WORK[l.kind]; });
    var h = '<div class="cwl-head"><span class="cwl-t"><h3>Ways to connect</h3><button type="button" class="v2-info" data-do="help" aria-expanded="false" aria-label="What these buttons do"><span aria-hidden="true">i</span></button></span>' + act + '</div>';
    if (S.failed && !list.length) h += '<p class="cwl-hint">This did not load. Reload the page to try again.</p>';
    else if (!conn.length && !(ex.chat + ex.text + ex.copy + ex.rest)) h += '<p class="cwl-hint">No links yet.</p>';
    else {
      if (ex.chat) h += '<p class="cwl-line">Click Send a chat and get acquainted on 2Appear in seconds.</p>';
      var callMe = '';
      h += '<div class="cwl-list">' + ex.chat;
      KINDS.forEach(function (K) {
        if (WORK[K.k]) return;
        var x = list.filter(function (l) { return l.kind === K.k; })[0]; if (!x) return;
        var u = href(K.k, x.value); if (!u) return;
        var one = '<a class="cwl-link" data-w="' + K.k + '" href="' + esc(u) + '"' + (/^https/i.test(u) ? ' target="_blank" rel="noopener noreferrer nofollow"' : '') + '>' + P + K.ico + '</svg><span>' + K.btn + '</span></a>';
        if (K.k === 'phone') { callMe = one; return; }
        h += K.k === 'workemail' ? ex.copy : one;
      });
      if (!list.some(function (l) { return l.kind === 'workemail'; })) h += ex.copy;
      h += ex.rest + ex.text + callMe + '</div>';
      if (ex.chat) h += '<p class="cwl-note" role="status"></p>';
    }
    box.innerHTML = h;
    if (S.help) help();
    var wh = '';
    KINDS.forEach(function (K) {
      if (!WORK[K.k]) return;
      var x = list.filter(function (l) { return l.kind === K.k; })[0]; if (!x) return;
      var u = href(K.k, x.value); if (!u) return;
      wh += '<a class="cwl-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer nofollow">' + P + K.ico + '</svg><span>' + K.btn + '</span></a>';
    });
    if (wbox) { wbox.innerHTML = wh ? '<div class="cwl-list">' + wh + '</div>' : ''; wbox.style.display = wh ? '' : 'none'; }
  }

  function form() {
    var have = {}; (S.links || []).forEach(function (l) { have[l.kind] = l; });
    var h = '<h3>How can people reach you?</h3>';
    KINDS.forEach(function (K) {
      var x = have[K.k] || {};
      h += '<div class="cwl-row" data-k="' + K.k + '"><div class="cwl-top"><label class="cwl-lab" for="cwl-' + K.k + '">' + K.lab + '</label></div>'
        + '<input id="cwl-' + K.k + '" type="' + (K.k === 'phone' ? 'tel' : (K.k === 'workemail' ? 'email' : 'url')) + '" maxlength="300" autocomplete="off" placeholder="' + esc(K.ex) + '" value="' + esc(x.value || '') + '">'
        + '<p class="cwl-bad" role="status"></p></div>';
    });
    var list = S.links || [], out = !!list.length && list.every(function (l) { return l.pub === true; });
    h += '<div class="cwl-who" role="radiogroup" aria-label="Who sees your contact links">'
      + '<label class="cwl-opt"><input type="radio" name="cwl-who" value="in"' + (out ? '' : ' checked') + '><span><strong>Signed in:</strong> only your people see your added contact links when signed in.</span></label>'
      + '<label class="cwl-opt"><input type="radio" name="cwl-who" value="out"' + (out ? ' checked' : '') + '><span><strong>Signed out with contact links:</strong> your profile is shared publicly and anyone can view your added contact links when signed out.</span></label></div>';
    h += '<div class="cwl-acts"><span class="cwl-say" role="status"></span><button type="button" class="cw-btn solid sm" data-do="close">Close</button></div>';
    box.innerHTML = h;
  }

  function onClick(e) {
    var b = e.target.closest('[data-do]'); if (!b || b.disabled) return;
    var act = b.getAttribute('data-do');
    if (act === 'help') help(!S.help);
    if (act === 'helpx') { help(false); var ib = box.querySelector('.cwl-t .v2-info'); if (ib) ib.focus(); }
    if (act === 'edit') { S.help = false; S.editing = true; box.innerHTML = ''; paint(); }
    if (act === 'close') close();
    if (act === 'visitor') { var nt = box.querySelector('.cwl-note'); if (nt) { (window.matchMedia('(max-width:640px)').matches ? b : b.parentNode).insertAdjacentElement('afterend', nt); nt.textContent = 'This button is for your visitors.'; } }
    if (act === 'copyemail') {
      var v = b.getAttribute('data-v') || '', sp = b.querySelector('span'), back = function () { setTimeout(function () { sp.textContent = 'Copy email'; }, 1800); };
      try { navigator.clipboard.writeText(v).then(function () { sp.textContent = 'Copied'; back(); }, function () { sp.textContent = v; back(); }); } catch (x) { sp.textContent = v; back(); }
    }
  }

  function close() {
    var done = function () { if (!S.editing) return; if (box.querySelector('.cwl-bad:not(:empty)')) return; S.editing = false; paint(); };
    if (S.saving) S.saving.then(done, done); else done();
  }

  function save() {
    if (S.saving) { S.again = true; return; }
    var radio = box.querySelector('input[value=out]'), out = !!(radio && radio.checked);
    var list = [].map.call(box.querySelectorAll('.cwl-row'), function (r) {
      return { kind: r.getAttribute('data-k'), value: r.querySelector('input').value.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '').trim(), pub: out };
    }).filter(function (x) { return x.value; });
    var say = box.querySelector('.cwl-say'), key = S.key;
    if (say) { say.className = 'cwl-say cwl-upd'; say.textContent = 'Saving...'; }
    S.saving = post('saveContactLinks', { links: JSON.stringify(list) }).then(function (d) {
      S.saving = null;
      if (S.key !== key) return;
      var say2 = box.querySelector('.cwl-say');
      [].forEach.call(box.querySelectorAll('.cwl-bad'), function (n) { n.textContent = ''; });
      if (d && d.status === 'ok') {
        S.links = d.links || []; keep(S.links);
        if (say2) { say2.className = 'cwl-say'; say2.textContent = ''; }
        if (S.again) { S.again = false; save(); }
        return;
      }
      S.again = false;
      if (say2) say2.className = 'cwl-say cwl-bad';
      if (d && d.code === 'bad') {
        if (say2) say2.textContent = '';
        (d.bad || []).forEach(function (k) { var r = box.querySelector('.cwl-row[data-k="' + k + '"]'); if (r) r.querySelector('.cwl-bad').textContent = 'Check this one and try again.'; });
      } else if (say2) say2.textContent = (d && d.code === 'signin') ? 'Sign in again to save.' : 'That did not save. Try again.';
    }, function () {
      S.saving = null; S.again = false;
      var say3 = box.querySelector('.cwl-say'); if (say3) { say3.className = 'cwl-say cwl-bad'; say3.textContent = 'That did not save. Try again.'; }
    });
  }

  function load() {
    var o = S.opts, key = S.key;
    if (o.own) {
      var c = kept();
      if (c && Array.isArray(c.links)) { S.links = c.links; S.stale = true; }
    }
    if (o.pub) S.links = o.anyone || [];
    askChat();
    if (o.viewingAs || !who() || !tok()) return;
    post('getContactLinks', o.own ? {} : { to: o.code }).then(function (d) {
      if (S.key !== key) return;
      if (!d || d.status !== 'ok') throw new Error('x');
      S.stale = false;
      if (o.own) { S.links = d.links || []; keep(S.links); }
      else if (!d.own) S.links = d.links || [];
      paint();
    }).catch(function () {
      if (S.key !== key) return;
      S.stale = false;
      if (o.own) S.failed = true;
      paint();
    });
  }

  window.cwLinks = {
    help: function (on) { if (box && S.key && !S.editing) help(on); },
    draw: function (opts) {
      opts = opts || {};
      make();
      var key = (opts.own ? 'own' : 'c:' + (opts.code || '')) + '|' + who() + '|' + (opts.viewingAs ? 'v' : '') + (opts.pub ? 'p' : '');
      var fresh = key !== S.key;
      if (fresh) { S = { key: key, opts: opts, links: null, own: !!opts.own && !opts.viewingAs, stale: false, editing: false, failed: false }; box.innerHTML = ''; }
      place();
      if (fresh) load();
      paint();
    }
  };
})();
