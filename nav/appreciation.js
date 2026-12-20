(function () {
  if (window.cwAppreciation) { return; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function viewing() { try { var m = window.CW && CW.me && CW.me(); return !!(m && m.viewing) || !!(window.CW && CW.viewingAs && CW.viewingAs()); } catch (e) { return false; } }
  function chips(host, d, label) {
    var cnt = {}, order = [];
    ((d && d.received) || []).forEach(function (x) { (x.showedUpAs || []).forEach(function (k) { if (!cnt[k]) { cnt[k] = 0; order.push(k); } cnt[k]++; }); });
    var tt = d && d.totals; if (tt && typeof tt === 'object') { cnt = {}; order = []; Object.keys(tt).forEach(function (k) { if (tt[k] > 0) { cnt[k] = tt[k]; order.push(k); } }); }
    order.sort(function (a, b) { return cnt[b] - cnt[a]; });
    if (order.length) {
      var tp = el('div', 'tot', ''); tp.style.cssText = 'margin:6px 0;line-height:1.5;';
      if (label) { var tl = el('div', '', label + ':'); tl.style.cssText = 'font-size:14px;font-weight:700;margin:0 0 4px;'; tp.appendChild(tl); }
      var row = el('div', '', ''); row.style.cssText = 'display:flex;flex-wrap:wrap;';
      order.forEach(function (k) {
        var tc = el('span', '', k); tc.style.cssText = 'display:inline-flex;align-items:center;box-sizing:border-box;background:#fff;border:1.5px solid #B3CFE9;border-radius:16px;font-size:13px;color:#1F699E;padding:3px 4px 3px 11px;gap:6px;margin:0 6px 6px 0;';
        var n = el('span', '', String(cnt[k])); n.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:22px;height:22px;padding:0 6px;margin-left:3px;border:1.5px solid #B3CFE9;border-radius:12px;font-size:12px;font-weight:800;color:#1F699E;';
        tc.appendChild(n); row.appendChild(tc);
      });
      tp.appendChild(row); host.appendChild(tp);
    }
  }
  function draw(host, d, opts) {
    var limit = (opts && opts.limit) || 2;
    if (!host || viewing()) { return false; }
    var got = ((d && d.received) || []).slice(0, limit);
    if (!got.length) { host.appendChild(el('p', 'none', 'Nothing here yet.')); return false; }
    if (!(opts && opts.noTotals)) { chips(host, d, opts && opts.label); }
    got.forEach(function (x) {
      var w = el('div', 'ln'), t = el('div', 'tx'), as = (x.showedUpAs || []);
      var pic = el('span', '', '');
      pic.setAttribute('aria-hidden', 'true');
      pic.style.cssText = 'display:inline-block;vertical-align:middle;box-sizing:border-box;width:18px;height:18px;margin-right:8px;border-radius:50%;background:#DDE3EA center/cover no-repeat;';
      if (/^https:\/\/[A-Za-z0-9.-]+\/[^\s"'()\\]+$/.test(String(x.photo || ''))) { pic.style.backgroundImage = 'url("' + String(x.photo) + '")'; }
      t.appendChild(pic);
      t.appendChild(document.createTextNode(as.join(', ')));
      w.appendChild(t); host.appendChild(w);
    });
    return true;
  }
  function total(t, list) { var n = 0; if (t && typeof t === 'object') { Object.keys(t).forEach(function (k) { n += Number(t[k]) || 0; }); return n; } (list || []).forEach(function (x) { n += (x.showedUpAs || []).length; }); return n; }
  window.cwAppreciation = { draw: draw, chips: chips, total: total };
})();
