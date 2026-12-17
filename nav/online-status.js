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
  function norm(x) { return String(x || '').split('.').join('').toLowerCase(); }
  function myOn(meId) {
    try {
      if (w.CW && w.CW.me && w.CW.me().viewing) { return false; }
      return !!meId && w.localStorage.getItem('cw-online-' + norm(meId)) === '1';
    } catch (e) { return false; }
  }
  function home(h) {
    var cs = ''; try { cs = w.getComputedStyle(h).overflow; } catch (e) {}
    if (cs && cs !== 'visible') {
      var p = h.parentNode;
      if (p && p.className === 'cw-online-wrap') { return p; }
      if (!p) { return h; }
      var x = document.createElement('span');
      x.className = 'cw-online-wrap';
      x.setAttribute('style', 'position:relative;display:inline-block;flex:none;line-height:0;');
      p.insertBefore(x, h); x.appendChild(h);
      return x;
    }
    try { if (w.getComputedStyle(h).position === 'static') { h.style.position = 'relative'; } } catch (e) {}
    return h;
  }
  function put(it, withWord) {
    var h = home(it.holder);
    if (h.querySelector('.cw-online-dot')) { return; }
    h.appendChild(dot());
    if (withWord && it.label) { it.label.appendChild(word()); }
  }
  function show(meId, items) {
    var codes = {}, byCode = {};
    (items || []).forEach(function (it) {
      var c = String((it && it.code) || '').replace(/^c:/i, '').trim().toLowerCase();
      if (!/^[a-z0-9]{4,12}$/.test(c) || !it.holder) { return; }
      codes[c] = 1; (byCode[c] = byCode[c] || []).push(it);
    });
    var key = Object.keys(codes).slice(0, 60).join(',');
    var tok = token();
    (items || []).forEach(function (it) { if (it && it.holder && it.mine && myOn(meId)) { put(it, true); } });
    if (!key || !meId || !tok) { return Promise.resolve({}); }
    var u = GS + '?action=getOnline&appearId=' + encodeURIComponent(meId) + '&meToken=' + encodeURIComponent(tok) + '&codes=' + encodeURIComponent(key) + '&t=' + Date.now();
    return fetch(u, { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (r) {
      var on = (r && r.status === 'ok' && r.online) ? r.online : {};
      Object.keys(on).forEach(function (c) {
        (byCode[String(c).toLowerCase()] || []).forEach(function (it) { put(it, true); });
      });
      return on;
    }).catch(function () { return {}; });
  }
  function watch(meId, find) {
    var cache = {}, at = {}, busy = false, timer = null;
    function run() {
      timer = null;
      var items = []; try { items = find() || []; } catch (e) {}
      var ask = [], seen = {};
      items.forEach(function (it) {
        if (!it || !it.holder) { return; }
        var h = it.holder.closest ? (it.holder.closest('.cw-online-wrap') || it.holder) : it.holder;
        if (it.mine) {
          var on = myOn(meId), d = h.querySelector('.cw-online-dot');
          if (on && !d) { put(it, false); } else if (!on && d) { d.parentNode.removeChild(d); }
          return;
        }
        var c = String(it.code || '').replace(/^c:/i, '').trim().toLowerCase();
        if (!/^[a-z0-9]{4,12}$/.test(c)) { return; }
        if (cache[c] && Date.now() - at[c] < 60000) { put(it, false); return; }
        if (cache[c] === false && Date.now() - at[c] < 60000) { return; }
        if (!seen[c]) { seen[c] = 1; ask.push(c); }
        it.holder.setAttribute('data-cw-on-ask', c);
      });
      if (!ask.length || busy) { return; }
      busy = true;
      var fake = ask.map(function (c) { return { code: c, holder: document.createElement('span') }; });
      show(meId, fake).then(function (on) {
        ask.forEach(function (c) { cache[c] = !!(on && on[c]); at[c] = Date.now(); });
        busy = false; run();
      }, function () { busy = false; });
    }
    function later() { if (!timer) { timer = setTimeout(run, 250); } }
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(run, 30000);
    later();
  }
  w.cwOnlineStatus = { show: show, watch: watch, dot: dot, word: word, myOn: myOn };
})(window);
