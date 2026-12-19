(function () {
  var P = 'cw-ct-run-', L = 'cw-ct-log', id = String(Date.now()) + Math.random().toString(36).slice(2, 6), key = P + id, t0 = Date.now();
  var run = { page: location.pathname + location.search, start: t0, beat: t0, clean: false, upd: false, trail: [] };
  function ls(fn) { try { return fn(window.localStorage); } catch (e) { return null; } }
  function save() { ls(function (s) { s.setItem(key, JSON.stringify(run)); }); }
  function sweep() {
    ls(function (s) {
      var log = []; try { log = JSON.parse(s.getItem(L) || '[]'); } catch (e) {}
      var keys = []; for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(P) === 0 && k !== key) keys.push(k); }
      keys.forEach(function (k) {
        var r = null; try { r = JSON.parse(s.getItem(k)); } catch (e) {}
        s.removeItem(k);
        if (r && !r.clean && Date.now() - r.beat > 15000) { log.unshift({ at: new Date(r.beat).toISOString(), page: r.page, ranFor: Math.round((r.beat - r.start) / 1000), updatingShown: r.upd, lastTaps: r.trail }); }
      });
      s.setItem(L, JSON.stringify(log.slice(0, 10)));
    });
  }
  function name(t) {
    var e = t && t.closest ? t.closest('button,a,[data-act],[role=button],input,select,label') || t : t; if (!e || !e.tagName) return '';
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.getAttribute && e.getAttribute('data-act') ? '[act=' + e.getAttribute('data-act') + ']' : '') + (e.getAttribute && e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label').slice(0, 30) + ']' : '');
  }
  document.addEventListener('click', function (e) {
    run.trail.push({ s: Math.round((Date.now() - t0) / 1000), tap: name(e.target), updating: !!document.querySelector('.cw-sc-wait') });
    if (run.trail.length > 12) run.trail.shift();
    run.beat = Date.now(); save();
  }, true);
  setInterval(function () { run.beat = Date.now(); run.upd = !!document.querySelector('.cw-sc-wait'); save(); }, 2000);
  window.addEventListener('pagehide', function () { run.clean = true; save(); });
  sweep(); save();
  if (/[?&]crashlog=1/.test(location.search)) {
    window.addEventListener('DOMContentLoaded', function () {
      var d = document.createElement('div'), log = ls(function (s) { return s.getItem(L); }) || '[]';
      d.style.cssText = 'position:relative;margin:16px;padding:12px;border:1px solid #ccc;border-radius:12px;background:#fff;font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-all';
      d.textContent = 'Saved on this device only. Possible freezes:\n' + JSON.stringify(JSON.parse(log), null, 1);
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Clear';
      b.style.cssText = 'display:block;margin-top:8px;font:inherit;border:1.5px solid #1F699E;color:#1F699E;background:#fff;border-radius:24px;padding:5px 14px;cursor:pointer';
      b.onclick = function () { ls(function (s) { s.removeItem(L); }); d.firstChild.nodeValue = 'Cleared.'; };
      d.appendChild(b); document.body.appendChild(d);
    });
  }
})();
