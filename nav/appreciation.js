(function () {
  if (window.cwAppreciation) { return; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function viewing() { try { var m = window.CW && CW.me && CW.me(); return !!(m && m.viewing) || !!(window.CW && CW.viewingAs && CW.viewingAs()); } catch (e) { return false; } }
  function draw(host, d, opts) {
    var limit = (opts && opts.limit) || 2;
    if (!host || viewing()) { return false; }
    var got = ((d && d.received) || []).slice(0, limit);
    if (!got.length) { host.appendChild(el('p', 'none', 'Nothing here yet.')); return false; }
    var cnt = {}, order = [];
    ((d && d.received) || []).forEach(function (x) { (x.showedUpAs || []).forEach(function (k) { if (!cnt[k]) { cnt[k] = 0; order.push(k); } cnt[k]++; }); });
    var tt = d && d.totals; if (tt && typeof tt === 'object') { cnt = {}; order = []; Object.keys(tt).forEach(function (k) { if (tt[k] > 0) { cnt[k] = tt[k]; order.push(k); } }); }
    order.sort(function (a, b) { return cnt[b] - cnt[a]; });
    if (order.length) { var tp = el('p', 'tot', ''); if (opts && opts.label) { var tl = el('span', '', opts.label + ':'); tl.style.cssText = 'display:inline-block;margin-right:14px;font-size:14px;font-weight:400;'; tp.appendChild(tl); } tp.style.cssText = 'font-size:14px;font-weight:400;line-height:1.5;margin:6px 0;'; order.forEach(function (k) { var tc = el('span', '', '(' + cnt[k] + ') ' + k); tc.style.cssText = 'display:inline-block;margin-right:14px;font-size:14px;font-weight:400;'; tp.appendChild(tc); }); host.appendChild(tp); }
    got.forEach(function (x) {
      var w = el('div', 'ln'), t = el('div', 'tx'), as = (x.showedUpAs || []);
      var pic = el('span', '', '');
      pic.setAttribute('aria-hidden', 'true');
      pic.style.cssText = 'display:inline-block;vertical-align:middle;box-sizing:border-box;width:18px;height:18px;margin-right:8px;border-radius:50%;background:#DDE3EA center/cover no-repeat;';
      if (/^https:\/\/[A-Za-z0-9.-]+\/[^\s"'()\\]+$/.test(String(x.photo || ''))) { pic.style.backgroundImage = 'url("' + String(x.photo) + '")'; }
      t.appendChild(pic);
      as.forEach(function (k) { var c = el('span', '', k); c.style.cssText = 'display:inline-block;margin:2px 6px 2px 0;padding:3px 10px;border:1.5px solid #C9D3DE;border-radius:20px;background:#fff;font-size:13px;'; t.appendChild(c); });
      w.appendChild(t); host.appendChild(w);
    });
    return true;
  }
  window.cwAppreciation = { draw: draw };
})();
