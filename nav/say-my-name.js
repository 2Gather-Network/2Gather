(function () {
  if (window.cwSayName) return;
  var HOST = 'https://cw-photos.jessieupp.workers.dev/v/', RATE = 24000, MAX = 10;
  var SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var I = {
    play: SVG + '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>',
    pen: SVG.replace(/16/g, '14') + '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8.500 19z"/></svg>',
    stop: SVG + '<rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    mic: SVG + '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>'
  };
  var S = { key: null }, line = null, panel = null, sound = null, rec = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { return localStorage.getItem('cw-token') || ''; } catch (e) { return ''; } }
  function who() { try { return (window.CW && CW.realMe) ? String(CW.realMe().id || '') : ''; } catch (e) { return ''; } }
  function ask(method, tail, body, type) {
    var h = {}, id = who(), t = tok();
    if (id && t) { h['x-cw-id'] = id; h['x-cw-token'] = t; }
    if (type) h['Content-Type'] = type;
    return fetch(HOST + S.code + (tail || ''), { method: method, headers: h, body: body, cache: 'no-store', referrerPolicy: 'no-referrer' });
  }

  function css() {
    if (document.getElementById('cw-smn-css')) return;
    var st = document.createElement('style'); st.id = 'cw-smn-css';
    st.textContent = '.smn-line{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:6px 0 4px;text-align:left;}.smn-line:empty{display:none;}'
      + '.smn-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:32px;padding:0 14px;border-radius:24px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:700 13px "Nunito Sans",system-ui,sans-serif;white-space:nowrap;cursor:pointer;}'
      + '.smn-b[data-smn="save"]{height:36px;border-radius:18px;}.smn-b svg{flex:none;}.smn-b.smn-solid,.smn-b[aria-pressed="true"]{background:#1F699E;color:#fff;}.smn-b:focus-visible{outline:3px solid #1A2E42;outline-offset:2px;}'
      + '.smn-pen{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:32px;height:32px;padding:0;border-radius:50%;border:1.5px solid #C9D6E2;background:#fff;color:#1F699E;cursor:pointer;}.smn-pen:hover{background:#EAF3FB;border-color:#1F699E;}.smn-pen:focus-visible{outline:3px solid #1A2E42;outline-offset:2px;}'
      + '.smn-like{font-size:14px;line-height:1.4;color:#2F3D4F;overflow-wrap:anywhere;}'
      + '.smn-upd{color:#1F699E;font-size:14px;animation:smnB 1.6s ease-in-out infinite;}@keyframes smnB{0%,100%{opacity:1}50%{opacity:.62}}@media (prefers-reduced-motion:reduce){.smn-upd{animation:none;}}'
      + '.smn-panel{clear:both;box-sizing:border-box;margin:14px 0 4px;max-width:460px;padding:16px 18px;border:1.5px solid var(--line,#DDE4EE);border-radius:14px;background:#fff;color:#1A2E42;text-align:left;}.smn-panel[hidden]{display:none;}'
      + '.smn-panel h3{font-size:16px;font-weight:700;margin:0 0 4px;}'
      + '.smn-hint{font-size:13.5px;line-height:1.5;color:#2F3D4F;margin:0 0 10px;}'
      + '.smn-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;}'
      + '.smn-lab{display:block;font-size:14px;font-weight:700;margin:0 0 4px;}'
      + '.smn-panel input{width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #DDE3EA;border-radius:10px;font:inherit;font-size:16px;color:#1A2E42;background:#fff;}'
      + '.smn-note{font-size:13.5px;line-height:1.5;margin:6px 0 0;}.smn-note:empty{display:none;}.smn-bad{color:#7A2410;font-weight:600;}'
      + '.smn-end{display:flex;justify-content:flex-end;margin:12px 0 0;}'
      + '.v2card.cw-contactonly :is(.smn-line,.smn-panel){display:none !important;}';
    document.head.appendChild(st);
  }

  function hush() { if (sound) { try { sound.pause(); } catch (e) {} sound = null; } }
  function toggle(url) {
    if (sound) { hush(); paint(); return; }
    var a = new Audio(url), end = function () { if (sound === a) { sound = null; paint(); } };
    sound = a; a.onended = end; a.onerror = end;
    var p = a.play(); if (p && p.catch) p.catch(end);
    paint();
  }
  function keepUrl(name, blob) { if (S[name]) { try { URL.revokeObjectURL(S[name]); } catch (e) {} } S[name] = blob ? URL.createObjectURL(blob) : ''; }
  function btn(act, ico, word, solid, on) { return '<button type="button" class="smn-b' + (solid ? ' smn-solid' : '') + '" data-smn="' + act + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + '>' + ico + '<span>' + word + '</span></button>'; }

  function paint() {
    if (!line) return;
    var playing = !!sound, h = '';
    if (S.own && S.loading) h = '<span class="smn-upd" role="status">Updating...</span>';
    else if (S.own && !S.url && !S.failed && !S.open) h = btn('open', I.mic, 'Record my name');
    else if (S.url) {
      h = btn('play', playing && !S.draft ? I.stop : I.play, 'Say my name', false, playing && !S.draft);
      if (S.own && !S.open) h += '<button type="button" class="smn-pen" data-smn="open" aria-label="Edit my recording" title="Edit my recording">' + I.pen + '</button>';
      if (S.say) h += '<span class="smn-like">Sounds like: ' + esc(S.say) + '</span>';
    }
    var at = document.activeElement && line.contains(document.activeElement) ? document.activeElement.getAttribute('data-smn') : '';
    line.innerHTML = h;
    if (at) { var again = line.querySelector('[data-smn="' + at + '"]'); if (again) again.focus(); }
    paintPanel();
  }

  function paintPanel() {
    panel.hidden = !(S.own && S.open);
    if (panel.hidden) { panel.innerHTML = ''; return; }
    if (!panel.firstChild) {
      panel.innerHTML = '<h3>Say my name</h3><p class="smn-hint">Record up to ' + MAX + ' seconds. Anyone who can see your profile can play it.</p>'
        + '<div class="smn-row" data-at="acts"></div><div data-at="likes"><label class="smn-lab" for="smn-like">Sounds like (optional)</label>'
        + '<input id="smn-like" type="text" maxlength="60" autocomplete="off" placeholder="Ex: RYE-lee mor-EH-no"></div>'
        + '<p class="smn-note" role="status"></p><div class="smn-end">' + btn('close', '', 'Close') + '</div>';
      panel.querySelector('input').value = S.say || '';
    }
    var h, playing = !!sound;
    if (S.busy) h = '<span class="smn-upd" role="status">' + S.busy + '</span>';
    else if (rec) h = btn('stop', I.stop, 'Stop', true) + '<span class="smn-like" data-at="time"></span>';
    else if (S.draft) h = btn('save', '', 'Save', true) + btn('hear', playing ? I.stop : I.play, 'Play', false, playing) + btn('record', I.mic, 'Record again');
    else if (S.sure) h = '<span class="smn-like">Remove your recording? This can\u2019t be undone.</span>' + btn('remove', '', 'Remove', true) + btn('keep', '', 'Keep it');
    else if (S.url) h = btn('record', I.mic, 'Record again') + btn('sure', '', 'Remove');
    else h = btn('record', I.mic, 'Record', true);
    panel.querySelector('[data-at="acts"]').innerHTML = h;
    panel.querySelector('[data-at="likes"]').hidden = !S.url;
    panel.querySelector('.smn-end').style.display = rec || S.busy ? 'none' : '';
    var n = panel.querySelector('.smn-note'); n.textContent = S.note || ''; n.className = 'smn-note' + (S.bad ? ' smn-bad' : '');
    tick();
  }
  function tell(text, bad) { S.note = text || ''; S.bad = !!bad; }
  function tick() {
    var t = panel && panel.querySelector('[data-at="time"]');
    if (t && rec) t.textContent = 'Recording. ' + Math.max(0, Math.ceil(MAX - (Date.now() - rec.at) / 1000)) + ' seconds left';
  }

  function letGo() {
    var r = rec; rec = null;
    if (!r) return;
    clearInterval(r.timer);
    r.dead = true;
    try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch (e) {}
    r.stream.getTracks().forEach(function (t) { t.stop(); });
  }
  function record() {
    var key = S.key;
    hush(); keepUrl('draft', null); S.wav = null; S.sure = false; tell('');
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.OfflineAudioContext)) { tell('This browser can\u2019t record sound. Try another browser.', true); paint(); return; }
    S.busy = 'Turning on your microphone...'; paint();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (S.key !== key || !S.open) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var r = { stream: stream, mr: new MediaRecorder(stream), at: Date.now(), parts: [] };
      r.mr.ondataavailable = function (e) { if (e.data && e.data.size) r.parts.push(e.data); };
      r.mr.onstop = function () { if (!r.dead) finish(r, key); };
      r.timer = setInterval(function () { tick(); if (Date.now() - r.at >= MAX * 1000) stop(); }, 200);
      rec = r; S.busy = ''; r.mr.start(); paint();
    }).catch(function (e) {
      if (S.key !== key) return;
      S.busy = '';
      tell(e && e.name === 'NotFoundError' ? 'We couldn\u2019t find a microphone on this device.' : 'Your microphone is turned off for this page. Turn it on in your browser and try again.', true);
      paint();
    });
  }
  function stop() {
    var r = rec; if (!r) return;
    rec = null; clearInterval(r.timer);
    S.busy = 'Getting it ready...';
    try { r.mr.stop(); } catch (e) { S.busy = ''; tell('That did not record. Try again.', true); }
    r.stream.getTracks().forEach(function (t) { t.stop(); });
    paint();
  }
  function finish(r, key) {
    new Blob(r.parts, { type: r.mr.mimeType }).arrayBuffer().then(function (b) {
      var c = new OfflineAudioContext(1, 1, RATE);
      return new Promise(function (ok, no) { var p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
    }).then(function (a) {
      if (S.key !== key) return;
      var n = Math.min(a.length, RATE * MAX), mix = new Float32Array(n), top = 0, i, k;
      for (k = 0; k < a.numberOfChannels; k++) { var ch = a.getChannelData(k); for (i = 0; i < n; i++) mix[i] += ch[i] / a.numberOfChannels; }
      for (i = 0; i < n; i++) top = Math.max(top, Math.abs(mix[i]));
      S.busy = '';
      if (n < RATE * 0.3 || top < 0.01) { tell('We didn\u2019t hear anything. Try again.', true); paint(); return; }
      S.wav = wav(mix, Math.min(4, 0.9 / top)); keepUrl('draft', S.wav); tell(''); paint();
    }).catch(function () { if (S.key !== key) return; S.busy = ''; tell('That did not record. Try again.', true); paint(); });
  }
  function wav(f, gain) {
    var n = f.length * 2, v = new DataView(new ArrayBuffer(44 + n));
    var word = function (at, s) { for (var i = 0; i < 4; i++) v.setUint8(at + i, s.charCodeAt(i)); };
    word(0, 'RIFF'); v.setUint32(4, 36 + n, true); word(8, 'WAVE'); word(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); word(36, 'data'); v.setUint32(40, n, true);
    for (var i = 0; i < f.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i] * gain)) * 32767, true);
    return new Blob([v.buffer], { type: 'audio/wav' });
  }

  function send(wait, method, tail, body, type, bad, then) {
    var key = S.key;
    S.busy = wait; tell(''); paint();
    ask(method, tail, body, type).then(function (r) { return r.json(); }).then(function (d) {
      if (S.key !== key) return;
      S.busy = '';
      if (d && d.status === 'ok') then(d); else tell(d && d.code === 'signin' ? 'Sign in again to change this.' : bad, true);
      paint();
    }).catch(function () { if (S.key !== key) return; S.busy = ''; tell(bad, true); paint(); });
  }
  function saveSay() {
    var key = S.key, el = panel.querySelector('input'), v = el.value.trim();
    if (v === (S.say || '')) return;
    tell('Saving...'); paintPanel();
    S.saying = (S.saying || Promise.resolve()).then(function () { return ask('POST', '/say', v, 'text/plain'); }).then(function (r) { return r.json(); }).then(function (d) {
      if (S.key !== key) return;
      if (d && d.status === 'ok') { S.say = d.say || ''; tell(''); } else { S.open = true; tell(d && d.code === 'signin' ? 'Sign in again to change this.' : 'That did not save. Try again.', true); }
      paint();
    }).catch(function () { if (S.key !== key) return; S.open = true; tell('That did not save. Try again.', true); paint(); });
  }

  function onClick(e) {
    var b = e.target.closest('[data-smn]'); if (!b) return;
    var act = b.getAttribute('data-smn');
    if (act === 'play') { if (S.draft) hush(); toggle(S.url); }
    if (act === 'hear') toggle(S.draft);
    if (act === 'open') { S.open = true; S.sure = false; tell(''); paint(); var f = panel.querySelector('button'); if (f) f.focus(); }
    if (act === 'close') { hush(); letGo(); keepUrl('draft', null); S.wav = null; S.open = false; S.sure = false; tell(''); paint(); var g = line.querySelector('button'); if (g) g.focus(); }
    if (act === 'record') record();
    if (act === 'stop') stop();
    if (act === 'sure') { hush(); S.sure = true; tell(''); paint(); }
    if (act === 'keep') { S.sure = false; paint(); }
    if (act === 'save') {
      hush(); var w = S.wav;
      send('Saving...', 'POST', '', w, 'audio/wav', 'That did not save. Try again.', function (d) { keepUrl('url', w); keepUrl('draft', null); S.wav = null; S.say = d.say || ''; tell('Saved.'); });
    }
    if (act === 'remove') send('Removing...', 'DELETE', '', undefined, '', 'That was not removed. Try again.', function () {
      keepUrl('url', null); S.say = ''; S.sure = false; panel.querySelector('input').value = ''; tell('Your recording is deleted.');
    });
  }

  function load() {
    var key = S.key;
    ask('GET').then(function (r) {
      if (!/^audio\//.test(r.headers.get('Content-Type') || '')) return r.json().then(function (d) { if (!d || d.status !== 'ok') throw 0; return null; });
      var say = ''; try { say = decodeURIComponent(r.headers.get('x-cw-say') || ''); } catch (e) {}
      return r.blob().then(function (b) { return { b: b, say: say }; });
    }).then(function (d) {
      if (S.key !== key) return;
      S.loading = false;
      if (d) { keepUrl('url', d.b); S.say = d.say; }
      paint();
    }).catch(function () { if (S.key !== key) return; S.loading = false; S.failed = true; paint(); });
  }

  window.cwSayName = {
    draw: function (o) {
      var code = String((o && o.code) || '').toLowerCase();
      var row = document.querySelector('#profile-view .v2-nm-row') || document.querySelector('#profile-view .pv-title');
      if (!row || !/^[a-z0-9]{4,12}$/.test(code)) return;
      css();
      if (!line) {
        line = document.createElement('div'); line.className = 'smn-line'; line.addEventListener('click', onClick);
        panel = document.createElement('div'); panel.className = 'smn-panel'; panel.hidden = true; panel.addEventListener('click', onClick);
        panel.addEventListener('change', function (e) { if (e.target.id === 'smn-like') saveSay(); });
      }
      var own = !!(o.own && who() && tok()), key = code + '|' + (own ? 'own' : '') + '|' + who(), fresh = key !== S.key;
      if (fresh) {
        hush(); letGo(); if (S.key) { keepUrl('url', null); keepUrl('draft', null); }
        S = { key: key, code: code, own: own, loading: true, failed: false, open: false, sure: false, url: '', draft: '', say: '', note: '', busy: '' };
        panel.innerHTML = '';
      }
      if (row.nextSibling !== line) row.parentNode.insertBefore(line, row.nextSibling);
      var after = line.closest('.v2-who') || line;
      if (after.nextSibling !== panel) after.parentNode.insertBefore(panel, after.nextSibling);
      if (fresh) load();
      paint();
    }
  };
  window.addEventListener('pagehide', function () { hush(); letGo(); });
})();
