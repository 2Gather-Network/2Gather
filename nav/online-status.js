/* Copyright Creating.Works. All rights reserved. */
(function (w) {
  if (w.cwOnlineStatus) { return; }
  var GS = 'https://cw-api-gate.jessieupp.workers.dev';
  function token() { try { return w.localStorage.getItem('cw-token') || ''; } catch (e) { return ''; } }
  function dot() {
    var d = document.createElement('span');
    d.className = 'cw-online-dot';
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', 'Online');
    d.setAttribute('title', 'Online');
    d.setAttribute('style', 'position:absolute;right:-2px;bottom:-2px;width:14px;height:14px;border-radius:50%;background:#12A150;border:2px solid #fff;box-sizing:border-box;pointer-events:none;');
    return d;
  }
  function word() {
    var s = document.createElement('div');
    s.className = 'cw-online-word';
    s.textContent = 'Online';
    s.setAttribute('style', 'font-size:13px;color:#1A6B34;');
    return s;
  }
  /* items: [{ code: 'abc123', holder: element with position:relative, label: optional element to put the word under }]
     Asks once. The server answers only for people this reader is connected with who have turned Online on. */
  function show(meId, items) {
    var codes = {}, byCode = {};
    (items || []).forEach(function (it) {
      var c = String((it && it.code) || '').replace(/^c:/i, '').trim().toLowerCase();
      if (!/^[a-z0-9]{4,12}$/.test(c) || !it.holder) { return; }
      codes[c] = 1; (byCode[c] = byCode[c] || []).push(it);
    });
    var key = Object.keys(codes).slice(0, 60).join(',');
    var tok = token();
    if (!key || !meId || !tok) { return Promise.resolve({}); }
    var u = GS + '?action=getOnline&appearId=' + encodeURIComponent(meId) + '&meToken=' + encodeURIComponent(tok) + '&codes=' + encodeURIComponent(key) + '&t=' + Date.now();
    return fetch(u, { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (r) {
      var on = (r && r.status === 'ok' && r.online) ? r.online : {};
      Object.keys(on).forEach(function (c) {
        (byCode[String(c).toLowerCase()] || []).forEach(function (it) {
          if (it.holder.querySelector('.cw-online-dot')) { return; }
          it.holder.appendChild(dot());
          if (it.label) { it.label.appendChild(word()); }
        });
      });
      return on;
    }).catch(function () { return {}; });
  }
  w.cwOnlineStatus = { show: show, dot: dot, word: word };
})(window);
