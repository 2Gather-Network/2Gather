/* Copyright Creating Works. Shared doc: one plain text page that a group (or an event) shares. Version 4: bold (**word**), italic (_word_) and bullets (- line) with Bold, Italic and Bullets buttons, and a Google Docs paste keeps them; plain text is what is saved. */
(function(){
  if (window.cwSharedDoc) return;
  var CSS = '.cwsd-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}'
    + '.cwsd-say{font-size:13px;font-weight:700;color:#1F699E;min-height:18px}'
    + '.cwsd-say.w{font-weight:400;animation:cwsd-b 1.6s ease-in-out infinite}@keyframes cwsd-b{50%{opacity:.35}}'
    + '.cwsd-page{box-sizing:border-box;display:block;width:100%;min-height:300px;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;border:1.5px solid #DDE4EE;border-radius:14px;padding:16px;font-family:inherit;font-size:16px;line-height:1.6;color:#1A2E42;outline:none}'
    + '.cwsd-page:focus{border-color:#1F699E}'
    + '.cwsd-page[hidden],.cwsd-tools[hidden]{display:none}'
    + '.cwsd-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}'
    + '.cwsd-tool{display:inline-flex;align-items:center;gap:6px}.cwsd-tool svg{width:16px;height:16px;flex:none}'
    + '.cwsd-hint{flex-basis:100%;font-size:13px;color:#2F3D4F}'
    + '.cwsd-page em,.cwsd-page i{font-style:italic}'
    + '.cwsd-tool{box-sizing:border-box;height:32px;padding:0 14px;border-radius:16px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:inherit;font-size:14px;font-weight:700;cursor:pointer}'
    + '.cwsd-tool:focus-visible{outline:2px solid #1F699E;outline-offset:2px}'
    + '.cwsd-page ul{margin:0;padding-left:24px}.cwsd-page li{white-space:pre-wrap}'
    + '.cwsd-meta{position:relative;font-size:13px;color:#2F3D4F;margin-top:10px;min-height:20px}'
    + '.cwsd-who{background:transparent;border:0;padding:0;font:inherit;font-weight:700;color:#1F699E;text-decoration:underline;cursor:pointer}'
    + '.cwsd-menu{position:absolute;left:0;bottom:calc(100% + 6px);z-index:50;background:#fff;border:1.5px solid #DDE4EE;border-radius:14px;padding:6px;width:220px;max-width:calc(100vw - 48px);box-sizing:border-box;box-shadow:0 6px 20px rgba(0,0,0,.12)}'
    + '.cwsd-menu[hidden]{display:none}'
    + '.cwsd-i{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;box-sizing:border-box;border-radius:10px;font-size:14px;font-weight:600;color:#1A2E42;text-decoration:none}'
    + '.cwsd-i:hover,.cwsd-i:focus-visible{background:#EEF1F5;outline:none}'
    + '.cwsd-i svg{width:18px;height:18px;flex:none;color:#1F699E}';
  var ICON = {
    msg: '<path d="M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="M8 9h8M8 13h5"/>',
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
    var re = /\*\*([^*\n]+?)\*\*|(^|[^A-Za-z0-9_])_([^_\n]+?)_(?![A-Za-z0-9_])/g, at = 0, m;
    while ((m = re.exec(text))) {
      var lead = m[1] != null ? '' : (m[2] || ''), start = m.index + lead.length;
      if (start > at) parent.appendChild(document.createTextNode(text.slice(at, start)));
      var w = el(m[1] != null ? 'strong' : 'em'); inline(w, m[1] != null ? m[1] : m[3]); parent.appendChild(w);
      at = m.index + m[0].length;
    }
    if (at < text.length) parent.appendChild(document.createTextNode(text.slice(at)));
  }
  var TOOL = {
    b: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    i: '<path d="M11 5h6M7 19h6M14 5l-4 14"/>',
    l: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'
  };
  function tool(icon, words){
    var b = el('button', 'cwsd-tool'); b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + TOOL[icon] + '</svg>';
    b.appendChild(document.createTextNode(words)); return b;
  }
  function fromHtml(html){
    var doc; try { doc = new DOMParser().parseFromString(html, 'text/html'); } catch (e) { return null; }
    var out = '', BLOCK = /^(P|DIV|H[1-6]|LI|UL|OL|TR|BLOCKQUOTE|PRE|TABLE)$/;
    function nl(){ if (out && !/\n$/.test(out) && !/(^|\n)- $/.test(out)) out += '\n'; }
    function walk(n, b, i){
      if (n.nodeType === 3) { var t = n.nodeValue.replace(/[\u00A0\s]+/g, ' '); if (!t.trim()) { if (t && out && !/[\s]$/.test(out)) out += ' '; return; }
        var lead = /^\s/.test(t) ? ' ' : '', tail = /\s$/.test(t) ? ' ' : '', core = t.trim();
        if (i) core = '_' + core + '_'; if (b) core = '**' + core + '**';
        if (lead && /\n$|^$/.test(out)) lead = '';
        out += lead + core + tail; return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName, st = n.style || {};
      if (/^(SCRIPT|STYLE|META|TITLE|HEAD)$/.test(tag)) return;
      if (tag === 'BR') { out += '\n'; return; }
      var fw = st.fontWeight || '', fs = st.fontStyle || '';
      var nb = b, ni = i;
      if (tag === 'B' || tag === 'STRONG' || /^H[1-6]$/.test(tag)) nb = true;
      if (fw === 'normal' || fw === '400' || (+fw && +fw < 600)) nb = false; else if (fw === 'bold' || +fw >= 600) nb = true;
      if (tag === 'I' || tag === 'EM') ni = true;
      if (fs === 'normal') ni = false; else if (fs === 'italic') ni = true;
      if (BLOCK.test(tag)) nl();
      if (tag === 'LI') out += '- ';
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c, nb, ni);
      if (BLOCK.test(tag)) { out = out.replace(/ +$/, ''); nl(); }
    }
    walk(doc.body, false, false);
    return out.replace(/\*\*\*\*/g, '').replace(/(^|[^_])__(?!_)/g, '$1').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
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
  function toText(root){
    var lines = [], runs = null;
    function open(prefix){ if (!runs) runs = [{ pre: prefix || '' }]; }
    function close(){
      if (!runs) return;
      var out = runs[0].pre, list = runs.slice(1), i = 0;
      function wrap(mark, t){
        var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
        return m[2] ? m[1] + mark + m[2] + mark + m[3] : t;
      }
      while (i < list.length) {
        var bold = list[i].b, part = '';
        while (i < list.length && list[i].b === bold) {
          var it = list[i].i, t = '';
          while (i < list.length && list[i].b === bold && list[i].i === it) t += list[i++].t;
          part += it ? wrap('_', t) : t;
        }
        out += bold ? wrap('**', part) : part;
      }
      lines.push(out); runs = null;
    }
    function walk(n, b, i){
      if (n.nodeType === 3) {
        var t = n.nodeValue.replace(/\u00A0/g, ' ');
        if (!t) return;
        open(); t.split('\n').forEach(function(x, k){ if (k) { close(); open(); } if (x) runs.push({ t: x, b: b, i: i }); });
        return;
      }
      if (n.nodeType !== 1) return;
      var tag = n.tagName, st = n.style || {}, fw = st.fontWeight || '', fs = st.fontStyle || '';
      if (tag === 'BR') { open(); if (n.nextSibling) { close(); } return; }
      if (tag === 'B' || tag === 'STRONG') b = true;
      if (fw === 'normal' || (+fw && +fw < 600)) b = false; else if (fw === 'bold' || +fw >= 600) b = true;
      if (tag === 'I' || tag === 'EM') i = true;
      if (fs === 'normal') i = false; else if (fs === 'italic') i = true;
      var block = /^(DIV|P|LI|UL|OL|H[1-6]|BLOCKQUOTE|PRE)$/.test(tag);
      if (block) close();
      if (tag === 'LI') open('- ');
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c, b, i);
      if (block) close();
    }
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c, false, false);
    close();
    return lines.join('\n');
  }
  function caretGet(box){
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount || !box.contains(sel.anchorNode)) return null;
    var r = document.createRange(); r.selectNodeContents(box); r.setEnd(sel.anchorNode, sel.anchorOffset);
    return r.toString().length;
  }
  function caretSet(box, at){
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n, r = document.createRange(), sel = window.getSelection();
    r.selectNodeContents(box); r.collapse(false);
    while (at != null && (n = w.nextNode())) { if (at <= n.length) { r.setStart(n, at); r.collapse(true); break; } at -= n.length; }
    sel.removeAllRanges(); sel.addRange(r);
  }
  function editor(label){
    var box = el('div', 'cwsd-page'), raw = '', off = false;
    box.setAttribute('role', 'textbox'); box.setAttribute('aria-multiline', 'true'); box.setAttribute('aria-label', label);
    box.contentEditable = 'true';
    Object.defineProperty(box, 'value', {
      get: function(){ return raw !== null ? raw : toText(box); },
      set: function(text){
        var at = document.activeElement === box ? caretGet(box) : null;
        raw = String(text); if (raw) draw(box, raw); else box.textContent = '';
        if (at != null) caretSet(box, at);
      }
    });
    Object.defineProperty(box, 'disabled', {
      get: function(){ return off; },
      set: function(v){ off = !!v; box.contentEditable = off ? 'false' : 'true'; }
    });
    box.addEventListener('input', function(){ raw = null; });
    return box;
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
    var area = editor(o.label || 'Shared doc'); area.hidden = true;
    var tools = el('div', 'cwsd-tools'); tools.hidden = true;
    var boldBtn = tool('b', 'Bold'), itBtn = tool('i', 'Italic'), bulBtn = tool('l', 'Bullets');
    tools.appendChild(boldBtn); tools.appendChild(itBtn); tools.appendChild(bulBtn);
    tools.appendChild(el('div', 'cwsd-hint', 'Pasting from a Google Doc keeps bold, italic and bullets.'));
    var meta = el('div', 'cwsd-meta');
    host.appendChild(bar); host.appendChild(tools); host.appendChild(area); host.appendChild(meta);
    var avail = false, editing = false;
    function mode(){
      area.hidden = !avail;
      tools.hidden = !(avail && !area.disabled && (editing || area.value === ''));
    }
    var base = null, saved = '', saving = false, timer = null, loaded = false, gone = false, lastAt = '';
    function tell(words, wait){ say.textContent = words; say.className = 'cwsd-say' + (wait ? ' w' : ''); }
    function fit(){ mode(); }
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
    area.addEventListener('focus', function(){
      editing = true; mode();
      try { document.execCommand('defaultParagraphSeparator', false, 'div'); document.execCommand('styleWithCSS', false, false); } catch (e) {}
    });
    area.addEventListener('blur', function(e){
      save();
      if (e.relatedTarget && tools.contains(e.relatedTarget)) return;
      editing = false; fit();
    });
    [boldBtn, itBtn, bulBtn].forEach(function(b){ b.addEventListener('mousedown', function(e){ e.preventDefault(); }); });
    function act(cmd, arg){
      if (area.disabled) return;
      if (document.activeElement !== area) { area.focus(); caretSet(area, null); }
      document.execCommand(cmd, false, arg);
    }
    boldBtn.addEventListener('click', function(){ act('bold'); });
    itBtn.addEventListener('click', function(){ act('italic'); });
    bulBtn.addEventListener('click', function(){ act('insertUnorderedList'); });
    area.addEventListener('paste', function(ev){
      var cd = ev.clipboardData; if (!cd) return;
      ev.preventDefault();
      var html = cd.getData('text/html'), md = html ? fromHtml(html) : null, plain = cd.getData('text/plain') || '';
      var text = md != null && md.trim() ? md : plain.replace(/\r\n?/g, '\n');
      var room = max - area.value.length + String(window.getSelection()).length;
      if (text.length > room) text = text.slice(0, Math.max(0, room));
      if (!text) return;
      if (!/\n|\*\*|_|^- /.test(text)) { act('insertText', text); return; }
      var tmp = el('div'); draw(tmp, text);
      if (tmp.childNodes.length === 1 && tmp.firstChild.tagName === 'DIV') tmp = tmp.firstChild;
      act('insertHTML', tmp.innerHTML);
    });
    area.addEventListener('drop', function(ev){ ev.preventDefault(); });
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
