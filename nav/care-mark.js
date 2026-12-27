(function(){
  if (window.CWCareMark) return;
  var API = 'https://cw-api-gate.jessieupp.workers.dev', KEY = 'cwCareList1';
  var have = null, shown = [], loaded = false, waiting = [];
  function norm(w){
    return String(w || '').split(':')[0].replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function setFrom(list){ have = {}; shown = []; list.forEach(function(w){ var k = norm(w); if (k && !have[k]) { have[k] = 1; shown.push(String(w).trim()); } }); }
  function done(){ loaded = true; var run = waiting.slice(); run.forEach(function(f){ try { f(); } catch (e) {} }); }
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && saved.length) { setFrom(saved); loaded = true; } } catch (e) {}
  fetch(API + '?action=getReferenceData', { referrerPolicy: 'no-referrer' }).then(function(r){ return r.json(); }).then(function(rd){
    var list = [];
    ['values', 'domains'].forEach(function(k){ ((rd && rd[k]) || []).forEach(function(v){ var w = (v && v.item !== undefined) ? v.item : v; if (w) list.push(String(w)); }); });
    if (list.length) { setFrom(list); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
    done();
  }).catch(done);

  function listed(word, extra){
    var k = norm(word);
    if (!k) return true;
    if (have && have[k]) return true;
    return (extra || []).some(function(w){ return norm(w) === k; });
  }
  function words(text){ return String(text || '').split(',').map(function(w){ return w.trim(); }).filter(Boolean); }

  function send(word, mark){
    try {
      var me = (window.CW && CW.realMe) ? String(CW.realMe().id || '') : '';
      if (!me || !mark || !String(word || '').trim()) return;
      if (window.CW && CW.me && CW.me() && CW.me().viewing) return;
      var url = API + '?action=addWord&appearId=' + encodeURIComponent(me) + ((window.CW && CW.passParam) ? CW.passParam() : '')
        + '&text=' + encodeURIComponent(String(word).trim().slice(0, 60)) + '&categories=' + encodeURIComponent(mark) + '&askedIn=care';
      var go = function(left){
        var again = function(){ if (left) setTimeout(function(){ go(left - 1); }, 5000); };
        fetch(url, { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(j){ if (!j || j.status !== 'ok') again(); }).catch(again);
      };
      go(1);
    } catch (e) {}
  }

  function style(){
    if (document.getElementById('cw-care-style')) return;
    var st = document.createElement('style'); st.id = 'cw-care-style';
    st.textContent = '.cw-care{margin:10px 0 0;flex-basis:100%;width:100%;}'
      + '.cw-care[hidden]{display:none;}'
      + '.cw-care-q{font-size:13.5px;font-weight:700;color:#1A2E42;margin:0 0 7px;}'
      + '.cw-care-row{display:flex;gap:8px;flex-wrap:wrap;}'
      + '.cw-care-b{font:inherit;font-size:13.5px;font-weight:700;padding:7px 16px;border-radius:20px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;cursor:pointer;}'
      + '.cw-care-b[aria-pressed="true"]{background:#1F699E;color:#fff;}'
      + '.cw-care-wait{font-size:13.5px;font-weight:700;color:#1F699E;animation:cwCareBreathe 1.6s ease-in-out infinite;}'
      + '@keyframes cwCareBreathe{0%,100%{opacity:.35;}50%{opacity:1;}}'
      + '@media (prefers-reduced-motion: reduce){.cw-care-wait{animation:none;}}';
    document.head.appendChild(st);
  }

  function buttons(onPick){
    var row = document.createElement('div'); row.className = 'cw-care-row';
    ['Social', 'Ecological'].forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cw-care-b'; b.textContent = o; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        onPick(Array.prototype.filter.call(row.children, function(x){ return x.getAttribute('aria-pressed') === 'true'; }).map(function(x){ return x.textContent; }).join(', '));
      });
      row.appendChild(b);
    });
    return row;
  }

  function gate(o){
    style();
    var el = document.createElement('div'); el.className = 'cw-care'; el.hidden = true;
    var mark = '', last = '', state = '';
    function need(){
      if (o.on && !o.on()) return [];
      return words(o.text()).filter(function(w){ return !listed(w, o.extra && o.extra()); });
    }
    function button(off, hide){
      var b = o.add && o.add(); if (!b) return;
      if (off) { if (!b.disabled) { b.disabled = true; b.setAttribute('data-cw-care', '1'); } b.style.opacity = '.45'; }
      else if (b.getAttribute('data-cw-care')) { b.disabled = false; b.removeAttribute('data-cw-care'); b.style.opacity = ''; }
      b.style.visibility = hide ? 'hidden' : '';
    }
    function refresh(){
      var list = need(), key = list.map(norm).join('|');
      if (key !== last) { last = key; mark = ''; state = ''; }
      if (!list.length) { el.hidden = true; el.textContent = ''; state = ''; button(false, false); return; }
      el.hidden = false;
      if (!loaded) {
        if (state !== 'wait') { state = 'wait'; el.textContent = ''; var w = document.createElement('div'); w.className = 'cw-care-wait'; w.textContent = 'Updating...'; el.appendChild(w); }
        button(true, true); return;
      }
      if (state !== 'ask') {
        state = 'ask'; el.textContent = '';
        var q = document.createElement('div'); q.className = 'cw-care-q'; q.textContent = 'Tag as social, ecological, or both.';
        el.appendChild(q);
        el.appendChild(buttons(function(m){ mark = m; button(!m, false); if (o.onPick) o.onPick(m); }));
      }
      button(!mark, false);
    }
    waiting.push(function(){ if (el.isConnected) refresh(); });
    return {
      el: el,
      refresh: refresh,
      need: function(){ return need().length > 0; },
      mark: function(){ return mark; },
      allow: function(){ refresh(); return !need().length || !!mark; },
      take: function(word){
        if (!mark) return;
        words(word || o.text()).forEach(function(w){ if (!listed(w, o.extra && o.extra())) send(w, mark); });
        mark = ''; last = ''; state = ''; el.hidden = true; el.textContent = ''; button(false, false);
      }
    };
  }

  window.CWCareMark = { gate: gate, listed: listed, names: function(){ return shown.slice(); }, send: send, buttons: buttons, style: style, ready: function(f){ if (loaded) f(); else waiting.push(f); } };
})();
