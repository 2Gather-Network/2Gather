/* Copyright Creating Works. Shared doc: one plain text page that a group (or an event) shares. Version 2: bold (**word**) and bullets (- line) with Bold and Bullets buttons; plain text is what is saved. */
(function(){
  if (window.cwSharedDoc) return;
  var CSS = '.cwsd-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}'
    + '.cwsd-say{font-size:13px;font-weight:700;color:#1F699E;min-height:18px}'
    + '.cwsd-say.w{font-weight:400;animation:cwsd-b 1.6s ease-in-out infinite}@keyframes cwsd-b{50%{opacity:.35}}'
    + '.cwsd-page{box-sizing:border-box;display:block;width:100%;min-height:300px;resize:none;overflow:hidden;background:#fff;border:1.5px solid #DDE4EE;border-radius:14px;padding:16px;font-family:inherit;font-size:16px;line-height:1.6;color:#1A2E42;outline:none}'
    + '.cwsd-page:focus{border-color:#1F699E}'
    + '.cwsd-page[hidden],.cwsd-tools[hidden],.cwsd-view[hidden]{display:none}'
    + '.cwsd-tools{display:flex;gap:8px;margin-bottom:10px}'
    + '.cwsd-tool{box-sizing:border-box;height:32px;padding:0 14px;border-radius:16px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:inherit;font-size:14px;font-weight:700;cursor:pointer}'
    + '.cwsd-tool:focus-visible{outline:2px solid #1F699E;outline-offset:2px}'
    + '.cwsd-view{box-sizing:border-box;width:100%;min-height:300px;background:#fff;border:1.5px solid #DDE4EE;border-radius:14px;padding:16px;font-size:16px;line-height:1.6;color:#1A2E42;cursor:text;overflow-wrap:anywhere;white-space:pre-wrap}'
    + '.cwsd-view:focus-visible{outline:2px solid #1F699E}'
    + '.cwsd-view ul{margin:0;padding-left:24px}.cwsd-view li{white-space:pre-wrap}'
    + '.cwsd-meta{position:relative;font-size:13px;color:#2F3D4F;margin-top:10px;min-height:20px}'
    + '.cwsd-who{background:transparent;border:0;padding:0;font:inherit;font-weight:700;color:#1F699E;text-decoration:underline;cursor:pointer}'
    + '.cwsd-menu{position:absolute;left:0;bottom:calc(100% + 6px);z-index:50;background:#fff;border:1.5px solid #DDE4EE;border-radius:14px;padding:6px;width:220px;max-width:calc(100vw - 48px);box-sizing:border-box;box-shadow:0 6px 20px rgba(0,0,0,.12)}'
    + '.cwsd-menu[hidden]{display:none}'
    + '.cwsd-i{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;box-sizing:border-box;border-radius:10px;font-size:14px;font-weight:600;color:#1A2E42;text-decoration:none}'
    + '.cwsd-i:hover,.cwsd-i:focus-visible{background:#EEF1F5;outline:none}'
    + '.cwsd-i svg{width:18px;height:18px;flex:none;color:#1F699E}';
  var ICON = {
    msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
  };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function item(icon, words, href){
    var a = el('a', 'cwsd-i'); a.href = href; a.setAttribute('role', 'menuitem');
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[icon] + '</svg>';
    a.appendChild(el('span', '', words));
    return a;
  }
  function span(a, b, text){
    var p = 0, n = Math.min(a.length, b.length);
    while (p < n && a.charCodeAt(p) === b.charCodeAt(p)) p++;
    var s = 0;
    while (s < n - p && a.charCodeAt(a.length - 1 - s) === b.charCodeAt(b.length - 1 - s)) s++;
    return { p: p, s: s, from: a.slice(p, a.length - s), to: b.slice(p, b.length - s) };
  }
  function merge(base, mine, theirs){
    if (mine === base) return { text: theirs, kept: true };
    if (theirs === base) return { text: mine, kept: true };
    var m = span(base, mine), t = span(base, theirs);
    var mEnd = base.length - m.s, tEnd = base.length - t.s;
    if (mEnd <= t.p || tEnd <= m.p) {
      var first = m.p <= t.p ? m : t, second = m.p <= t.p ? t : m;
      var fEnd = base.length - first.s;
      return { text: base.slice(0, first.p) + first.to + base.slice(fEnd, second.p) + second.to + base.slice(base.length - second.s), kept: true };
    }
    return { text: theirs + (theirs && !/\n$/.test(theirs) ? '\n' : '') + mine.slice(m.p, mine.length - m.s), kept: false };
  }
  function inline(parent, text){
    var re = /\*\*([^*\n]+?)\*\*/g, at = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > at) parent.appendChild(document.createTextNode(text.slice(at, m.index)));
      parent.appendChild(el('strong', '', m[1]));
      at = m.index + m[0].length;
    }
    if (at < text.length) parent.appendChild(document.createTextNode(text.slice(at)));
  }
  function draw(into, text){
    into.textContent = '';
    var ul = null;
    text.split('\n').forEach(function(line){
      var b = /^- (.*)$/.exec(line);
      if (b) { if (!ul) { ul = el('ul'); into.appendChild(ul); } var li = el('li'); inline(li, b[1]); ul.appendChild(li); return; }
      ul = null;
      var d = el('div');
      if (line === '') d.appendChild(el('br')); else inline(d, line);
      into.appendChild(d);
    });
  }
  window.cwSharedDoc = { merge: merge, mount: function(host, o){
    var api = o.api, idKey = o.idKey || 'groupId', id = String(o.id || ''), getA = o.get || 'getGroupDoc', saveA = o.save || 'saveGroupDoc';
    var textKey = o.textKey || 'doc', max = o.max || 20000, poll = o.poll || 10000;
    var storeKey = 'cw-sd-' + getA + '-' + id;
    var me = function(){ try { return o.me ? String(o.me()) : ''; } catch (e) { return ''; } };
    var tok = function(){ try { return localStorage.getItem('cw-token') || ''; } catch (e) { return ''; } };
    var viewing = function(){ try { return !!(o.viewing && o.viewing()); } catch (e) { return false; } };
    if (!document.getElementById('cwsd-css')) { var st = el('style'); st.id = 'cwsd-css'; st.textContent = CSS; document.head.appendChild(st); }
    host.innerHTML = '';
    var bar = el('div', 'cwsd-bar'), say = el('span', 'cwsd-say w', 'Updating...'); say.setAttribute('role', 'status');
    bar.appendChild(say);
    var area = el('textarea', 'cwsd-page'); area.setAttribute('aria-label', o.label || 'Shared doc'); area.maxLength = max; area.hidden = true;
    var tools = el('div', 'cwsd-tools'); tools.hidden = true;
    var boldBtn = el('button', 'cwsd-tool', 'Bold'), bulBtn = el('button', 'cwsd-tool', 'Bullets');
    boldBtn.type = 'button'; bulBtn.type = 'button'; boldBtn.style.fontWeight = '800';
    tools.appendChild(boldBtn); tools.appendChild(bulBtn);
    var view = el('div', 'cwsd-view'); view.hidden = true; view.tabIndex = 0; view.setAttribute('aria-label', (o.label || 'Shared doc') + ', press to edit');
    var meta = el('div', 'cwsd-meta');
    host.appendChild(bar); host.appendChild(tools); host.appendChild(area); host.appendChild(view); host.appendChild(meta);
    var avail = false, editing = false;
    function mode(){
      var ed = avail && !area.disabled && (editing || area.value === '');
      area.hidden = !ed; tools.hidden = !ed; view.hidden = !(avail && !ed);
    }
    var base = null, saved = '', saving = false, timer = null, loaded = false, gone = false, lastAt = '';
    function tell(words, wait){ say.textContent = words; say.className = 'cwsd-say' + (wait ? ' w' : ''); }
    function fit(){
      draw(view, area.value); mode();
      if (area.hidden || !area.offsetParent) return;
      var y = window.scrollY;
      area.style.height = 'auto';
      area.style.height = Math.max(300, area.scrollHeight + area.offsetHeight - area.clientHeight) + 'px';
      window.scrollTo(window.scrollX, y);
    }
    function when(at){
      if (!at) return '';
      var d = new Date(at); if (isNaN(d)) return '';
      var now = new Date(), same = d.toDateString() === now.toDateString();
      var t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      return same ? 'today at ' + t : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' at ' + t;
    }
    function drawMeta(by, at){
      meta.innerHTML = '';
      if (!by || !by.code) return;
      meta.appendChild(document.createTextNode('Last changed by '));
      var w = by.mine ? 'you' : (by.name || 'someone');
      if (by.mine) { meta.appendChild(document.createTextNode(w)); }
      else {
        var b = el('button', 'cwsd-who', w); b.type = 'button'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
        var menu = el('div', 'cwsd-menu'); menu.hidden = true; menu.setAttribute('role', 'menu');
        menu.appendChild(item('msg', 'Chat with ' + (by.name || 'them'), '/messages/?to=' + encodeURIComponent('c:' + by.code)));
        menu.appendChild(item('user', 'View profile', 'https://2appear.network/hi/?v=' + encodeURIComponent(by.code)));
        b.addEventListener('click', function(e){ e.stopPropagation(); menu.hidden = !menu.hidden; b.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true'); });
        document.addEventListener('click', function(){ menu.hidden = true; b.setAttribute('aria-expanded', 'false'); });
        document.addEventListener('keydown', function(e){ if (e.key === 'Escape') menu.hidden = true; });
        meta.appendChild(b); meta.appendChild(menu);
      }
      var tw = when(at); if (tw) meta.appendChild(document.createTextNode(', ' + tw));
    }
    function show(text, by, at){
      area.value = text; saved = text; drawMeta(by, at); lastAt = at || '';
      avail = true; fit();
    }
    function url(action, extra){
      var q = '?action=' + action + '&' + idKey + '=' + encodeURIComponent(id) + '&appearId=' + encodeURIComponent(me()) + '&meToken=' + encodeURIComponent(tok()) + '&t=' + Date.now();
      return api + q + (extra || '');
    }
    function load(quiet){
      return fetch(url(getA), { cache: 'no-store', referrerPolicy: 'no-referrer' }).then(function(r){ return r.json(); }).then(function(d){
        if (gone) return;
        if (d && d.status === 'ok' && d.allowed) {
          var first = !loaded; loaded = true;
          var dirty = area.value !== saved;
          if (first || (!dirty && d.base !== base)) { base = d.base; if (first || area.value !== (d[textKey] || '')) show(d[textKey] || '', d.by, d.at); else { saved = area.value; drawMeta(d.by, d.at); } }
          else if (dirty && d.base !== base) { var mg = merge(saved, area.value, d[textKey] || ''); base = d.base; saved = d[textKey] || ''; area.value = mg.text; drawMeta(d.by, d.at); fit(); queueSave(); }
          area.disabled = viewing(); mode();
          tell(viewing() ? 'You are viewing as someone, so this stays read only.' : '', false);
          try { localStorage.setItem(storeKey, JSON.stringify({ doc: d[textKey] || '', by: d.by || null, at: d.at || '' })); } catch (e) {}
        } else if (d && d.status === 'ok') {
          avail = false; mode(); tell('This shared doc is not available to you.', false);
        } else if (!quiet) { tell('The shared doc did not load. Refresh to try again.', false); }
      }, function(){ if (!quiet && !loaded) tell('The shared doc did not load. Refresh to try again.', false); });
    }
    function queueSave(){ clearTimeout(timer); timer = setTimeout(save, 1500); }
    function save(){
      clearTimeout(timer);
      if (saving || !loaded || area.disabled || area.value === saved) return;
      if (area.value.length > max) { tell('The doc can be up to ' + max.toLocaleString() + ' characters.', false); return; }
      saving = true; var sent = area.value; tell('Updating...', true);
      var body = { appearId: me(), meToken: tok(), realMe: '', base: base };
      body[idKey] = id; body[textKey] = sent;
      fetch(api + '?action=' + saveA + '&t=' + Date.now(), { method: 'POST', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function(r){ return r.json(); }).then(function(d){
          saving = false;
          if (d && d.status === 'ok') {
            base = d.base; saved = sent; drawMeta(d.by, d.at); tell('Saved', false);
            try { localStorage.setItem(storeKey, JSON.stringify({ doc: sent, by: d.by || null, at: d.at || '' })); } catch (e) {}
            if (area.value !== sent) queueSave();
          } else if (d && d.code === 'changed') {
            var theirs = d[textKey] || '', mg = merge(saved, area.value, theirs);
            base = d.base; saved = theirs; area.value = mg.text; drawMeta(d.by, d.at); fit();
            tell(mg.kept ? 'Saved' : 'Someone changed the same part. Your words were added at the end.', false);
            queueSave();
          } else if (d && d.code === 'long') { tell('The doc can be up to ' + max.toLocaleString() + ' characters.', false); }
          else { tell('Could not save. Trying again in a moment.', false); timer = setTimeout(save, 6000); }
        }, function(){ saving = false; tell('Could not save. Trying again in a moment.', false); timer = setTimeout(save, 6000); });
    }
    area.addEventListener('input', function(){ fit(); tell('Updating...', true); queueSave(); });
    function startEdit(){
      if (area.disabled || !avail) return;
      editing = true; mode(); fit(); area.focus();
      area.setSelectionRange(area.value.length, area.value.length);
    }
    view.addEventListener('click', startEdit);
    view.addEventListener('focus', startEdit);
    area.addEventListener('focus', function(){ editing = true; });
    area.addEventListener('blur', function(e){
      save();
      if (e.relatedTarget && tools.contains(e.relatedTarget)) return;
      editing = false; fit();
    });
    [boldBtn, bulBtn].forEach(function(b){ b.addEventListener('mousedown', function(e){ e.preventDefault(); }); });
    function put(from, to, text, selFrom, selTo){
      area.focus(); area.setRangeText(text, from, to, 'preserve');
      area.setSelectionRange(selFrom, selTo);
      area.dispatchEvent(new Event('input', { bubbles: true }));
    }
    boldBtn.addEventListener('click', function(){
      var v = area.value, a = area.selectionStart, z = area.selectionEnd;
      if (v.slice(a - 2, a) === '**' && v.slice(z, z + 2) === '**' && a >= 2) { put(a - 2, z + 2, v.slice(a, z), a - 2, z - 2); return; }
      if (a === z) { put(a, z, '****', a + 2, a + 2); return; }
      put(a, z, '**' + v.slice(a, z) + '**', a + 2, z + 2);
    });
    bulBtn.addEventListener('click', function(){
      var v = area.value, a = area.selectionStart, z = area.selectionEnd;
      var from = v.lastIndexOf('\n', a - 1) + 1, e = v.indexOf('\n', z); if (e < 0) e = v.length;
      var lines = v.slice(from, e).split('\n');
      var all = lines.every(function(l){ return /^- /.test(l); });
      var out = lines.map(function(l){ return all ? l.slice(2) : (/^- /.test(l) ? l : '- ' + l); }).join('\n');
      put(from, e, out, from, from + out.length);
    });
    area.addEventListener('keydown', function(ev){
      if (ev.key !== 'Enter' || ev.shiftKey || ev.isComposing || area.selectionStart !== area.selectionEnd) return;
      var v = area.value, a = area.selectionStart, from = v.lastIndexOf('\n', a - 1) + 1, line = v.slice(from, a);
      if (!/^- /.test(line)) return;
      ev.preventDefault();
      if (line === '- ') put(from, a, '', from, from); else put(a, a, '\n- ', a + 3, a + 3);
    });
    var onVis = function(){ if (document.visibilityState === 'hidden') save(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', fit);
    var pt = setInterval(function(){ if (gone) return clearInterval(pt); if (document.visibilityState === 'visible' && !saving && host.offsetParent) load(true); }, poll);
    var kept = null; try { kept = JSON.parse(localStorage.getItem(storeKey) || 'null'); } catch (e) {}
    if (kept && typeof kept.doc === 'string') { avail = true; area.disabled = true; area.value = kept.doc; saved = kept.doc; drawMeta(kept.by, kept.at); fit(); }
    load(false);
    return { save: save, refresh: function(){ return load(true); }, fit: fit, destroy: function(){ gone = true; document.removeEventListener('visibilitychange', onVis); } };
  } };
})();
