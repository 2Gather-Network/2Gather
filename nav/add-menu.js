(function () {
  if (window.CWAddMenu) return;
  var HOME = 'https://2appear.network';
  var ICONS = {
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>',
    place: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    thing: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5"/><path d="M12 12v9"/>',
    exp: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    goods: '<path d="M3 4h8l9 9-7 7-9-9z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    food: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M8 8c0-1.5 1.5-1.5 1.5-3"/><path d="M13 8c0-1.5 1.5-1.5 1.5-3"/>',
    living: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 16c0-3-2-5-6-5 0 3 2 5 6 5z"/>'
  };
  var WHO = [['self', 'For myself'], ['other', 'For someone else']];
  var DIR = [['seek', 'Seeking'], ['offer', 'Offering']];
  var CATS = [['Person / service', 'person', ['Skills and services', 'Work']], ['Place', 'place', ['Residential', 'Work space']], ['Thing', 'thing', ['Goods', 'Food and drink', 'Living']], ['Experience', 'exp', ['Event', 'Adventure', 'Peer group']]];
  var CSS = '.cwam{display:block;text-align:left;padding:2px}.cwam-r{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;box-sizing:border-box;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;padding:6px 12px;margin:0 0 4px;font:700 14px/1.3 \'Nunito Sans\',sans-serif;color:#1A2E42;text-align:left;cursor:pointer}.cwam-r span{flex:1}.cwam-r svg{flex:none}.cwam-n{margin:0 0 4px 8px;padding-left:10px;border-left:3px solid #DDE4EE}.cwam-n[hidden]{display:none}';
  var END = { shut: '<path d="M9 6l6 6-6 6"/>', open: '<path d="M6 9l6 6 6-6"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
  var path = { who: '', dir: '', cat: -1, preset: '' };
  function svg(d, size) { var s = document.createElement('span'); s.style.cssText = 'flex:none;line-height:0'; s.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="#1F699E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; return s; }
  function row(label, icon, end) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cwam-r';
    if (icon) b.appendChild(svg(ICONS[icon], 20));
    var t = document.createElement('span'); t.textContent = label; b.appendChild(t);
    if (end) { var e = svg(END[end], 18); e.className = 'cwam-end'; b.appendChild(e); }
    return b;
  }
  function group(box, label, icon, isOpen, onToggle, fill) {
    var b = row(label, icon, isOpen ? 'open' : 'shut'), n = document.createElement('div'); n.className = 'cwam-n'; n.hidden = !isOpen; b.setAttribute('aria-expanded', String(isOpen));
    b.addEventListener('click', function () {
      var on = n.hidden;
      Array.prototype.forEach.call(box.children, function (c) { if (c.className === 'cwam-n') { c.hidden = true; var h = c.previousSibling; h.setAttribute('aria-expanded', 'false'); h.querySelector('.cwam-end svg').innerHTML = END.shut; } });
      n.hidden = !on; b.setAttribute('aria-expanded', String(on)); b.querySelector('.cwam-end svg').innerHTML = on ? END.open : END.shut; onToggle(on);
    });
    box.appendChild(b); box.appendChild(n); fill(n);
  }
  function pick(host, who, dir, c, i) {
    if (window.cwAddPick) { window.cwAddPick(who, dir, c, i); return; }
    if (c === 0) { location.href = HOME + '/work/'; return; }
    var from = host.getAttribute('data-from');
    location.href = HOME + '/possibilities/?am=' + [who, dir, c, i].join('.') + (from ? '&from=' + encodeURIComponent(from) : '');
  }
  function mount(host) {
    if (host.getAttribute('data-on')) return;
    host.setAttribute('data-on', '1');
    var preset = (host.getAttribute('data-who') || '') + '.' + (host.getAttribute('data-dir') || '');
    if (preset !== '.' && preset !== path.preset) { path.who = host.getAttribute('data-who') || ''; path.dir = host.getAttribute('data-dir') || ''; path.cat = -1; }
    path.preset = preset;
    var root = document.createElement('div'); root.className = 'cwam';
    root.addEventListener('click', function (e) { e.stopPropagation(); });
    WHO.forEach(function (w) {
      group(root, host.getAttribute('data-long') ? 'Share a possibility for ' + (w[0] === 'self' ? 'myself' : 'someone else') : w[1], '', path.who === w[0], function (on) { path.who = on ? w[0] : ''; path.dir = ''; path.cat = -1; }, function (wn) {
        DIR.forEach(function (d) {
          group(wn, d[1], '', path.who === w[0] && path.dir === d[0], function (on) { path.who = w[0]; path.dir = on ? d[0] : ''; path.cat = -1; }, function (dn) {
            CATS.forEach(function (c, ci) {
              group(dn, c[0], c[1], path.who === w[0] && path.dir === d[0] && path.cat === ci, function (on) { path.who = w[0]; path.dir = d[0]; path.cat = on ? ci : -1; }, function (cn) {
                c[2].forEach(function (label, i) { var b = row(label, ci === 2 ? ['goods', 'food', 'living'][i] : '', ci === 0 ? 'go' : ''); b.addEventListener('click', function () { pick(host, w[0], d[0], ci, i); }); cn.appendChild(b); });
              });
            });
          });
        });
      });
    });
    host.appendChild(root);
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('[data-cw-addmenu]'), mount); }
  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  function shut() {
    path.who = ''; path.dir = ''; path.cat = -1;
    Array.prototype.forEach.call(document.querySelectorAll('[data-cw-addmenu][data-on]'), function (h) { h.textContent = ''; h.removeAttribute('data-on'); mount(h); });
    document.dispatchEvent(new CustomEvent('cwam:shut'));
  }
  window.addEventListener('pagehide', shut);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') shut(); });
  window.CWAddMenu = { mount: mount };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
