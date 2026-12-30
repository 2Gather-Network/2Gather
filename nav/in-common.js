(function(){
  if (window.cwInCommon) return;
  var GS = 'https://cw-api-gate.jessieupp.workers.dev';
  var KIND = { skills:'offer', professionalServices:'offer', haves:'offer', methods:'offer',
               interests:'enjoy', hobbies:'enjoy', expression:'enjoy',
               values:'value', domains:'value', sectors:'value', careAbout:'value',
               workValues:'value', advocating:'value',
               needs:'need' };
  var KINDS = [['comp','Offer/need match'],['coseek','You both need this'],['share','In common']];
  var CSS = '.cwic{font-family:\'Nunito Sans\',\'DM Sans\',system-ui,sans-serif;color:#1A2E42;text-align:left}'
    + '.cwic-h{font-size:15px;font-weight:800;margin:0 0 8px}'
    + '.cwic-w{font-size:14px;color:#1F699E;animation:cwic-b 1.6s ease-in-out infinite}@keyframes cwic-b{50%{opacity:.35}}'
    + '.cwic-none{font-size:14.5px;color:#5A6B7D;line-height:1.5}'
    + '.cwic-key,.cwic-tabs{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:2px 0 10px}'
    + '.cwic-tabs{gap:8px}'
    + '.cwic-key-item{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#6A8FAF}'
    + '.cwic-tab{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #DDE4EE;color:#1A2E42;border-radius:20px;padding:5px 12px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer}'
    + '.cwic-tab.on{border-color:#1F699E;color:#1F699E}'
    + '.cwic-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;display:inline-block}'
    + '.cwic-dot.share{background:#2E9E7A}.cwic-dot.comp{background:#D9781A}.cwic-dot.coseek{background:#7F77DD}'
    + '.cwic-list{display:flex;flex-direction:column;gap:8px}'
    + '.cwic-item{display:flex;align-items:flex-start;gap:8px;font-size:13px}.cwic-item[hidden]{display:none}'
    + '.cwic-item .cwic-dot{margin-top:6px}'
    + '.cwic-t{display:flex;flex-direction:column}.cwic-n{line-height:1.3}'
    + '.cwic-note{font-size:11px;color:#6A8FAF;margin-top:2px}';
  var styled = false;
  function style(){ if (styled) return; styled = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function esc(v){ return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function words(row, f){
    var v = row ? row[f] : '';
    return String(v == null ? '' : v).split(/[|,]/)
      .map(function(x){ return String(x).split('~')[0].split(':')[0].trim(); })
      .filter(Boolean);
  }
  function buckets(row){
    var out = { offer:{}, enjoy:{}, value:{}, need:{}, speak:{}, have:{} };
    Object.keys(KIND).forEach(function(f){ words(row, f).forEach(function(w){ out[KIND[f]][w.toLowerCase()] = w; }); });
    words(row, 'haves').forEach(function(w){ out.have[w.toLowerCase()] = w; });
    words(row, 'languages').forEach(function(w){ out.speak[w.toLowerCase()] = w; out.offer[w.toLowerCase()] = w; });
    return out;
  }
  function rows(A, B){
    var r = [], seen = {};
    var add = function(kind, item, note){ var k = String(item).toLowerCase(); if (seen[k]) return; seen[k] = 1; r.push({ kind: kind, item: item, note: note }); };
    var cross = function(a, b, fn){ Object.keys(a).forEach(function(k){ if (b[k]) fn(a[k]); }); };
    cross(B.offer, A.need,  function(w){ add('comp',   w, 'they offer / you need'); });
    cross(A.offer, B.need,  function(w){ add('comp',   w, 'you offer / they need'); });
    cross(A.need,  B.need,  function(w){ add('coseek', w, 'you are both looking for this'); });
    cross(A.enjoy, B.enjoy, function(w){ add('share',  w, 'you both enjoy this'); });
    cross(A.offer, B.offer, function(w){ if (A.speak[String(w).toLowerCase()]) return; add('share', w, (A.have[String(w).toLowerCase()] || B.have[String(w).toLowerCase()]) ? 'you both have this' : 'you are both good at this'); });
    cross(A.speak, B.speak, function(w){ add('share',  w, 'you both speak this'); });
    return r;
  }
  function keyHtml(list){
    var has = {}; list.forEach(function(x){ has[x.kind] = 1; });
    var ks = KINDS.filter(function(k){ return has[k[0]]; });
    if (ks.length < 2) return '<div class="cwic-key">' + ks.map(function(k){ return '<span class="cwic-key-item"><span class="cwic-dot ' + k[0] + '"></span>' + k[1] + '</span>'; }).join('') + '</div>';
    return '<div class="cwic-tabs" role="tablist"><button type="button" class="cwic-tab on" data-k="" role="tab" aria-selected="true">All</button>'
      + ks.map(function(k){ return '<button type="button" class="cwic-tab" data-k="' + k[0] + '" role="tab" aria-selected="false"><span class="cwic-dot ' + k[0] + '"></span>' + k[1] + '</button>'; }).join('') + '</div>';
  }
  function itemHtml(x){
    return '<div class="cwic-item" data-k="' + x.kind + '"><span class="cwic-dot ' + x.kind + '"></span><div class="cwic-t"><span class="cwic-n">' + esc(x.item) + '</span><span class="cwic-note">' + esc(x.note) + '</span></div></div>';
  }
  function resultHtml(mine, theirs){
    var list = rows(buckets(mine), buckets(theirs));
    if (!list.length) return '<div class="cwic-h">What we have in common</div><div class="cwic-none">Nothing the two of you have both written down yet. The more either of you fills in, the more there is to find.</div>';
    return keyHtml(list) + '<div class="cwic-h">What we have in common</div><div class="cwic-list">' + list.map(itemHtml).join('') + '</div>';
  }
  function wire(el){
    el.addEventListener('click', function(e){
      var t = e.target.closest && e.target.closest('.cwic-tab'); if (!t) return;
      var k = t.getAttribute('data-k') || '';
      el.querySelectorAll('.cwic-tab').forEach(function(b){ var on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      el.querySelectorAll('.cwic-item').forEach(function(i){ i.hidden = !!k && i.getAttribute('data-k') !== k; });
    });
  }
  function getJson(u){ return fetch(u, { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function(r){ return r.json(); }); }
  function show(el, o){
    style();
    o = o || {};
    var code = String(o.code || '').replace(/^c:/i, '').trim().toLowerCase();
    var me = '', tok = '';
    try { var m = window.CW && CW.me && CW.me(); me = m && m.id ? String(m.id) : ''; } catch (e) {}
    try { tok = localStorage.getItem('cw-token') || ''; } catch (e) {}
    el.className = 'cwic';
    if (!me || !tok) { el.innerHTML = '<div class="cwic-none">Sign in and we can show what the two of you share.</div>'; return; }
    if (!code) { el.innerHTML = '<div class="cwic-none">We could not read their answers just now. Try again.</div>'; return; }
    el.innerHTML = '<div class="cwic-w" role="status">Updating...</div>';
    if (!el._cwic) { el._cwic = 1; wire(el); }
    var ask = (el._cwicAsk = (el._cwicAsk || 0) + 1);
    var mineP = getJson(GS + '?action=getProfile&appearId=' + encodeURIComponent(me) + '&meToken=' + encodeURIComponent(tok));
    var theirP = getJson(GS + '?action=profileAsViewer&p=' + encodeURIComponent(code) + '&me=' + encodeURIComponent(me) + '&meToken=' + encodeURIComponent(tok));
    Promise.all([mineP, theirP]).then(function(r){
      if (el._cwicAsk !== ask) return;
      var a = r[0], b = r[1];
      if (!a || !a.found || !a.data) { el.innerHTML = '<div class="cwic-none">We could not read your own answers just now. Try again.</div>'; return; }
      if (!b || !b.found || !b.data) { el.innerHTML = '<div class="cwic-none">We could not read their answers just now. Try again.</div>'; return; }
      el.innerHTML = resultHtml(a.data, b.data);
    }, function(){
      if (el._cwicAsk !== ask) return;
      el.innerHTML = '<div class="cwic-none">We could not reach the server just now. Try again.</div>';
    });
  }
  window.cwInCommon = { show: show, buckets: buckets, rows: rows, resultHtml: resultHtml };
})();
