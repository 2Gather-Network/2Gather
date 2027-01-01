/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.cwSendChat) { return; }
  var MSG = 'https://cw-messages.jessieupp.workers.dev';
  var BUBBLE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="M8 9h8M8 13h5"/></svg>';
  var MET = [['Event', 'Event', 'Which event?'], ['Group', 'Group', 'Which group?'], ['Online', 'Online'], ['Referral', 'Referral'], ['Other', '+ Other', 'In my own words']];
  function fresh(code) { return { code: code, name: '', open: false, state: 'form', msg: '', email: '', you: '', addMsg: '', met: {}, metName: {}, err: '', busy: false }; }
  var S = fresh('');
  var ASK = 'Send a request';

  function ls(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function token() {
    return ls(function () {
      var t = String(w.localStorage.getItem('cw-token') || '');
      var x = parseInt(t.split('.')[1], 10);
      return (t && x && x > Date.now()) ? t : '';
    }, '');
  }
  function me() { return ls(function () { return String((w.CW && w.CW.realMe && w.CW.realMe().id) || '').trim(); }, ''); }
  function signedIn() { return !!(me() && token()); }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function btn(label, cls, onClick) { var b = el('button', 'cwsc-pill' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.onclick = onClick; return b; }
  function css() {
    if (d.getElementById('cwsc-css')) { return; }
    var s = d.createElement('style'); s.id = 'cwsc-css';
    s.textContent = '.cwsc-bubble{display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:1.5px solid #1F699E;background:#fff;color:#1F699E;cursor:pointer;}'
      + '#cwsc-box{grid-column:1 / -1;min-width:0;}'
      + '#profile-view .v2card.cwsc-has #pv-message{display:none !important;}'
      + '#cwl-box #cwsc-panel{flex:1 0 100%;margin-top:0;}'
      + '#cwl-box #cwsc-panel[hidden]{display:none;}'
      + '#cwl-box .cwl-list.cwsc-open>:not(#cwsc-btn):not(#cwsc-panel){display:none !important;}'
      + '.cwsc-pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;min-height:36px;padding:0 18px;border-radius:24px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:700 14px "Nunito Sans",system-ui,sans-serif;cursor:pointer;text-decoration:none;}'
      + '.cwsc-pill.solid{background:#1F699E;color:#fff;}'
      + '#cwsc-panel{margin-top:14px;text-align:left;color:#1A2E42;font-size:14px;line-height:1.5;max-width:460px;}'
      + '#cwsc-panel .cwsc-ask{margin:16px 0 0;}'
      + '#cwsc-panel textarea{resize:none;overflow:hidden;}'
      + '#cwsc-panel [hidden]{display:none !important;}'
      + '#cwsc-panel .cwsc-q{font-weight:700;margin:12px 0 6px;}'
      + '#cwsc-panel .cwsc-choices{display:flex;flex-wrap:wrap;gap:8px;}'
      + '.cwsc-choice{box-sizing:border-box;height:32px;padding:0 16px;border-radius:16px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:700 13px "Nunito Sans",system-ui,sans-serif;cursor:pointer;}'
      + '.cwsc-choice[aria-pressed="true"]{background:#1F699E;color:#fff;}'
      + '.cwsc-choice:focus-visible{outline:0;box-shadow:0 0 0 3px rgba(31,105,158,.18);}'
      + '#cwsc-panel .cwsc-more{margin-top:8px;}'
      + '#cwsc-panel h3{font-size:16px;margin:16px 0 6px;}'
      + '#cwsc-panel label{display:block;font-weight:700;margin:10px 0 4px;}'
      + '#cwsc-panel textarea,#cwsc-panel input{display:block;width:100%;max-width:345px;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1.5px solid #DDE3EA;border-radius:12px;background:#fff;color:#1A2E42;}'
      + '.v2card.cwsc-has .v2-who-t .v2-sub.cw-pub-place{margin-top:10px;}'
      + '#cwsc-panel textarea:focus,#cwsc-panel input:focus{outline:0;border-color:#1F699E;box-shadow:0 0 0 3px rgba(31,105,158,.18);}'
      + '.cwsc-soft{color:#5A6878;font-size:13px;}'
      + '.cwsc-count{max-width:345px;text-align:right;color:#5A6878;font-size:12px;}'
      + '.cwsc-err{color:#7A2410;font-size:13px;margin-top:8px;}'
      + '.cwsc-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px;}'
      + '@media(min-width:761px){#cwl-box #cwsc-panel{order:99;max-width:none;box-sizing:border-box;flex:0 1 380px;border:1.5px solid #DDE4EE;border-radius:14px;margin-top:6px;padding:14px 16px;}#cwl-box #cwsc-panel>*{max-width:345px;}#cwl-box .cwl-list:has(#cwsc-panel:not([hidden]))::after{content:"";order:98;flex:0 0 100%;height:0;}#cwl-box #cwsc-panel .cwsc-in{display:flex;flex-wrap:wrap;gap:12px;align-items:center;}#cwl-box #cwsc-panel .cwsc-in .cwsc-acts{margin:0;}#cwl-box #cwsc-btn.cwsc-on{background:#1F699E;color:#fff;}}'
      + '#cwl-box #cwsc-panel textarea,#cwl-box #cwsc-panel input,#cwl-box #cwsc-panel .cwsc-count{max-width:345px;}'
      + '.cwsc-upd{color:#1F699E;animation:cwscB 1.6s ease-in-out infinite;}'
      + '@keyframes cwscB{0%,100%{opacity:1}50%{opacity:.62}}';
    d.head.appendChild(s);
  }
  function api(path, body, session) {
    var h = {}; if (body) { h['Content-Type'] = 'application/json'; } if (session) { h['x-msg-session'] = session; }
    return fetch(MSG + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json(); });
  }
  function session() {
    var who = me(), sk = 'cw-msg-session-' + who;
    var kept = ls(function () { return w.sessionStorage.getItem(sk) || ''; }, '');
    if (kept && parseInt(kept.split('.')[1] || '0', 10) > Date.now() + 60000) { return Promise.resolve(kept); }
    return api('/session', { id: who, token: token() }).then(function (x) {
      if (!x || x.status !== 'ok' || !x.session) { throw new Error('session'); }
      ls(function () { w.sessionStorage.setItem(sk, x.session); }); return x.session;
    });
  }
  function here() {
    var nm = /^\/hi\/([a-z0-9._-]{1,60})\/?$/i.exec(w.location.pathname);
    if (nm && /^[a-z0-9]{6}$/.test(S.code) && /(^|\.)2appear\.network$/.test(w.location.hostname)) { return '/hi/?p=' + S.code + '&hi=' + encodeURIComponent(nm[1]) + '&chat=1'; }
    return w.location.pathname + w.location.search + (w.location.search ? '&' : '?') + 'chat=1';
  }

  function metValue() {
        var out = [];
    MET.forEach(function (m) {
      var k = m[0]; if (!S.met[k]) { return; }
      var n = String(S.metName[k] || '').replace(/\|/g, ' ').trim();
      if (k === 'Other') { if (n) { out.push(n); } }
      else { out.push(n && m[2] ? k + ', ' + n : k); }
    });
    return out.join('|');
  }
  function send() {
    var inn = signedIn();
    S.msg = String(S.msg || '').trim();
    var msg = (inn || S.addMsg === 'yes') ? S.msg : '';
    if (inn && !msg) { S.err = 'Write your message first.'; return paint(); }
    if (!inn && !String(S.you).trim()) { S.err = 'Enter your name.'; return paint(); }
    if (!inn && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(S.email).trim())) { S.err = 'Enter your email address.'; return paint(); }
    S.err = ''; S.busy = true; paint();
    var body = { to: S.code, msg: msg };
    if (!inn) { body.email = String(S.email).trim(); body.name = String(S.you).trim(); body.met = metValue(); }
    (inn ? session().then(function (s) { return api('/ext/send', body, s); }) : api('/ext/send', body))
      .then(function (x) {
        S.busy = false;
        if (!x || x.status !== 'ok') { S.err = (x && x.message) || 'That did not send. Try again.'; return paint(); }
        if (x.state === 'confirm') {
          ls(function () { w.sessionStorage.setItem('cw-sent-to', S.name); });
          var keepName = S.name; S = fresh(S.code); S.name = keepName; paint();
          w.location.href = '/messages/sent/'; return;
        }
        S.state = 'sent'; paint();
      }).catch(function () { S.busy = false; S.err = 'That did not send. Try again.'; paint(); });
  }
  function textField(box, id, label, key, type, auto, max) {
    var lab = el('label', '', label); lab.setAttribute('for', id);
    var inp = el('input'); inp.id = id; inp.type = type; inp.autocomplete = auto; inp.maxLength = max; inp.value = S[key];
    inp.oninput = function () { S[key] = inp.value; };
    box.appendChild(lab); box.appendChild(inp);
  }
  function messageField(panel) {
    var id = 'cwsc-msg';
    var lab = el('label', '', 'Your message'); lab.setAttribute('for', id);
    var ta = el('textarea'); ta.id = id; ta.rows = 1; ta.maxLength = 300; ta.value = S.msg;
    var count = el('div', 'cwsc-count', S.msg.length + ' / 300');
    var grow = function () { if (!ta.scrollHeight) { return; } ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 3) + 'px'; };
    ta.oninput = function () { S.msg = ta.value; count.textContent = ta.value.length + ' / 300'; grow(); };
    w.setTimeout(grow, 0);
    panel.appendChild(lab); panel.appendChild(ta); panel.appendChild(count);
  }
  function choice(label, on, click) {
    var b = el('button', 'cwsc-choice', label); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = function () { click(b); }; return b;
  }
  function yesNo(panel, id, words, key) {
    var q = el('div', 'cwsc-q', words); q.id = id;
    var row = el('div', 'cwsc-choices'); row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', id);
    var more = el('div', 'cwsc-more'); more.hidden = S[key] !== 'yes';
    var both = [['yes', 'Yes'], ['no', 'No']].map(function (o) {
      return choice(o[1], S[key] === o[0], function (b) {
        S[key] = o[0];
        both.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        more.hidden = o[0] !== 'yes';
      });
    });
    both.forEach(function (b) { row.appendChild(b); });
    panel.appendChild(q); panel.appendChild(row); panel.appendChild(more);
    return more;
  }
  function metFields(box) {
    var row = el('div', 'cwsc-choices'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Where you met');
    box.appendChild(row);
    MET.forEach(function (m) {
      var k = m[0], name = null;
      if (m[2]) {
        name = el('div', 'cwsc-more'); name.hidden = !S.met[k];
        var inp = el('input'); inp.type = 'text'; inp.maxLength = 75; inp.autocomplete = 'off'; inp.placeholder = m[2]; inp.setAttribute('aria-label', m[2]); inp.value = S.metName[k] || '';
        inp.oninput = function () { S.metName[k] = inp.value; };
        name.appendChild(inp); box.appendChild(name);
      }
      row.appendChild(choice(m[1], !!S.met[k], function (b) {
        S.met[k] = !S.met[k]; b.setAttribute('aria-pressed', S.met[k] ? 'true' : 'false');
        if (name) { name.hidden = !S.met[k]; }
      }));
    });
  }
  function sentInto(panel, n) {
    panel.appendChild(el('h3', '', 'Sent to ' + n));
    panel.appendChild(el('div', 'cwsc-soft', 'Waiting for ' + n + ' to accept'));
    var a = el('a', 'cwsc-pill', 'My messages'); a.href = (/(^|\.)2gather\.network$/.test(w.location.hostname) ? 'https://2appear.network' : '') + '/messages/external/';
    var row0 = el('div', 'cwsc-acts'); row0.appendChild(a); panel.appendChild(row0);
  }
  function fill(panel) {
    var n = S.name, inn = signedIn();
    if (S.state === 'sent') { sentInto(panel, n); return; }
    if (!inn) {
      var inRow = el('div', 'cwsc-in');
      inRow.appendChild(el('div', '', 'To start a chat with ' + n + ', sign in.'));
      var si = el('a', 'cwsc-pill', 'Sign in'); si.href = '/signin/?next=' + encodeURIComponent(here());
      var r1 = el('div', 'cwsc-acts'); r1.appendChild(si); inRow.appendChild(r1); panel.appendChild(inRow);
      var ask = el('p', 'cwsc-ask');
      ask.appendChild(el('strong', '', 'Not a member yet?'));
      ask.appendChild(d.createTextNode(' Request to connect by sending a message to ' + n + ' below. They’ll be notified about your message.'));
      panel.appendChild(ask);
    } else {
      panel.appendChild(el('h3', '', 'Send ' + n + ' a message.'));
    }
    if (inn) { messageField(panel); }
    else {
      textField(panel, 'cwsc-name', 'Your name', 'you', 'text', 'name', 60);
      textField(panel, 'cwsc-email', 'Your email address', 'email', 'email', 'email', 200);
      messageField(yesNo(panel, 'cwsc-q-msg', 'Want to add a message?', 'addMsg'));
      var mq = el('div', 'cwsc-q', 'Want to share where you met?'); panel.appendChild(mq);
      var mb = el('div'); panel.appendChild(mb); metFields(mb);
    }
    if (S.err) { var er = el('div', 'cwsc-err', S.err); er.setAttribute('role', 'alert'); panel.appendChild(er); }
    var acts = el('div', 'cwsc-acts');
    if (S.busy) { var u = el('span', 'cwsc-upd', 'Updating...'); u.setAttribute('role', 'status'); acts.appendChild(u); }
    else {
      acts.appendChild(btn(ASK, 'solid', send));
      acts.appendChild(btn('Cancel', '', cancel));
    }
    panel.appendChild(acts);
  }
  function cancel() { var name = S.name; S = fresh(S.code); S.name = name; paint(); }
  function paint() {
    var panel = chatPanel; if (!panel) { return; }
    panel.textContent = '';
    panel.hidden = !S.open;
    if (chatBtn) { chatBtn.classList.toggle('cwsc-on', S.open); }
    if (S.open) { fill(panel); }
    if (panel.parentNode) { panel.parentNode.classList.toggle('cwsc-open', S.open && S.state === 'form'); }
  }
  function open(scroll) {
    if (w._cwMsgLink) { w.location.href = w._cwMsgLink; return; }
    var tab = d.querySelector('#profile-view .v2-pill[data-w="d"]'); if (tab) { tab.click(); }
    try { if (w.cwLinks && w.cwLinks.help) { w.cwLinks.help(false); } } catch (e) {}
    S.open = true; paint();
    var box = d.getElementById('cwsc-btn'); if (scroll && box && box.scrollIntoView) { box.scrollIntoView({ block: 'start' }); }
  }
  var chatBtn = null, chatPanel = null, watch = null;
  function build() {
    if (!chatBtn) {
      chatBtn = el('button'); chatBtn.type = 'button'; chatBtn.id = 'cwsc-btn';
      chatBtn.innerHTML = BUBBLE + '<span>Send a chat</span>';
      chatBtn.onclick = function () { open(false); };
      chatPanel = el('div'); chatPanel.id = 'cwsc-panel'; chatPanel.hidden = true;
      var keep = function (e) { e.stopPropagation(); };
      chatPanel.addEventListener('change', keep); chatPanel.addEventListener('input', keep);
    }
  }
  function home(card) {
    var group = card.querySelector('.v2-g2[data-wp="d"]'); if (!group) { return; }
    build();
    var head = group.querySelector('#cwl-box .cwl-head'), own = d.getElementById('cwsc-box');
    if (!head) {
      if (!own) { own = el('div', 'v2-box'); own.id = 'cwsc-box'; group.insertBefore(own, group.firstChild); }
      if (chatBtn.parentNode !== own) { chatBtn.className = 'cwsc-pill solid'; own.appendChild(chatBtn); own.appendChild(chatPanel); paint(); }
      return;
    }
    var box = head.parentNode, list = box.querySelector('.cwl-list');
    if (!list) { list = el('div', 'cwl-list'); box.insertBefore(list, head.nextSibling); }
    var hint = box.querySelector('.cwl-hint');
    if (hint && hint.textContent === 'No links yet.') { hint.remove(); }
    if (!box.querySelector('.cwl-line')) { box.insertBefore(el('p', 'cwl-line', 'Click Send a chat and get acquainted on 2Appear in seconds.'), head.nextSibling); }
    if (!list.contains(chatBtn)) { chatBtn.className = 'cwl-link'; list.insertBefore(chatPanel, list.firstChild); list.insertBefore(chatBtn, chatPanel); paint(); try { if (w.cwLinks && w.cwLinks.help) { w.cwLinks.help(); } } catch (e) {} }
    if (own) { own.remove(); }
  }
  function place() {
    var card = d.querySelector('#profile-view .v2card'); if (!card) { return false; }
    var nm = card.querySelector('.v2-nm');
    if (nm && !card.querySelector('.cwsc-bubble')) {
      var b = el('button', 'cwsc-bubble'); b.type = 'button'; b.innerHTML = BUBBLE;
      b.setAttribute('aria-label', 'Send a chat'); b.title = 'Send a chat';
      b.onclick = function () { open(true); };
      var row = nm.closest('.v2-nm-row');
      if (!row) { row = el('div', 'v2-nm-row'); nm.parentNode.insertBefore(row, nm); row.appendChild(nm); }
      row.insertBefore(b, nm.nextSibling);
    }
    card.classList.add('cwsc-has');
    home(card);
    var view = d.getElementById('profile-view');
    if (w.MutationObserver && view && !watch) {
      watch = new w.MutationObserver(function () {
        var now = d.querySelector('#profile-view .v2card.cwsc-has');
        if (now) { home(now); }
        watch.takeRecords();
      });
      watch.observe(view, { childList: true, subtree: true });
    }
    var tab = card.querySelector('.v2-pill[data-w="d"]');
    if (tab && tab.hidden) { tab.hidden = false; tab.parentNode.style.display = ''; }
    return true;
  }
  var tries = null;
  w.cwSendChat = {
    label: ASK,
    request: function (code, msg) { return session().then(function (s) { return api('/ext/send', { to: String(code || '').toLowerCase(), msg: msg }, s); }); },
    sent: function (box, name) { css(); var p = el('div'); p.id = 'cwsc-panel'; sentInto(p, name); box.appendChild(p); },
    draw: function (o) {
      o = o || {};
      var code = String(o.code || '').toLowerCase();
      if (o.own || !/^[a-z0-9]{6}$/.test(code)) { return; }
      css();
      if (code !== S.code) { S = fresh(code); }
      S.name = String(o.name || '').trim().split(/\s+/)[0] || 'them';
      var wanted = /[?&]chat=1\b/.test(w.location.search);
      var n = 0;
      clearInterval(tries);
      if (o.mount) {
        build();
        chatBtn.className = 'cwsc-pill solid'; o.mount.appendChild(chatBtn); o.mount.appendChild(chatPanel); paint();
        if (wanted && !S.open) { open(false); }
        return;
      }
      var go = function () {
        if (place()) {
          if (wanted && !S.open) { wanted = false; setTimeout(function () { if (!S.open) { open(true); } }, 1200); }
        }
        if (++n > 12) { clearInterval(tries); }
      };
      go(); tries = setInterval(go, 500);
    }
  };
})(window, document);
