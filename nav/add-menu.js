(function () {
  if (window.CWAddMenu) return;
  var HOME = 'https://2appear.network';
  var ICONS = {
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    place: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    thing: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5"/><path d="M12 12v9"/>',
    exp: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    megaphone: '<path d="M3 10v4h4l9 5V5L7 10z"/><path d="M19 9a4 4 0 0 1 0 6"/><path d="M7 14l1.2 5h2.3"/>',
    goods: '<path d="M3 4h8l9 9-7 7-9-9z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    food: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M8 8c0-1.5 1.5-1.5 1.5-3"/><path d="M13 8c0-1.5 1.5-1.5 1.5-3"/>',
    living: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 16c0-3-2-5-6-5 0 3 2 5 6 5z"/>'
  };
  var ROWS = [
    [['skill', 'offer', 'person', 'Offer my work skill', 'Offer their work skill'], ['work', 'offer', 'work', 'Offer a work opportunity']],
    [['place', 'offer', 'place', 'Offer a place'], ['place', 'seek', 'place', 'Request a place']],
    [['thing', 'offer', 'thing', 'Offer a thing'], ['thing', 'seek', 'thing', 'Request a thing']],
    [['exp', 'offer', 'exp', 'Offer an experience'], ['exp', 'seek', 'exp', 'Request an experience']]
  ];
  var KINDS = { place: [['Residential'], ['Work space']], thing: [['Goods', 'goods'], ['Food and drink', 'food'], ['Living', 'living']], exp: [['Event'], ['Peer group']] };
  var CSS = '.cwam{display:block;text-align:left;padding:2px}.cwam-r{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;box-sizing:border-box;background:#fff;border:1.5px solid #DDE4EE;border-radius:12px;padding:6px 12px;margin:0 0 4px;font:700 14px/1.3 \'Nunito Sans\',sans-serif;color:#1A2E42;text-align:left;cursor:pointer}.cwam-r span{flex:1}.cwam-r svg{flex:none}.cwam-b{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border:1.5px solid #DDE4EE;border-radius:12px;margin:0 0 4px;background:#fff;overflow:hidden}.cwam-b .cwam-r{border:0;border-radius:0;margin:0;gap:8px;padding:6px 10px;font-size:13px}.cwam-b .cwam-r+.cwam-r{border-left:1.5px solid #DDE4EE}.cwam-n{margin:0 0 4px 8px;padding-left:8px;border-left:3px solid #DDE4EE}.cwam-n[hidden]{display:none}';
  var END = { shut: '<path d="M9 6l6 6-6 6"/>', open: '<path d="M6 9l6 6 6-6"/>' };
  var path = { other: false, preset: '' };
  function svg(d, size) { var s = document.createElement('span'); s.style.cssText = 'flex:none;line-height:0'; s.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="#1F699E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; return s; }
  function row(label, icon) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cwam-r';
    if (icon) b.appendChild(svg(ICONS[icon], 20));
    var t = document.createElement('span'); t.textContent = label; b.appendChild(t);
    return b;
  }
  function pick(host, who, dir, what) {
    if (window.cwFind) { window.cwFind(who, dir, what); return; }
    if (what === 'skill' && who === 'self') { location.href = HOME + '/work/'; return; }
    var from = host.getAttribute('data-from');
    location.href = HOME + '/possibilities/?am=' + [who, dir, what].join('.') + (from ? '&from=' + encodeURIComponent(from) : '');
  }
  function choices(host, box, who) {
    ROWS.forEach(function (pair) {
      var line = document.createElement('div'); line.className = 'cwam-b';
      pair.forEach(function (c) {
        var b = row(who === 'other' && c[4] ? c[4] : c[3], c[2]);
        b.addEventListener('click', function () { pick(host, who, c[1], c[0]); });
        line.appendChild(b);
      });
      box.appendChild(line);
    });
  }
  function menu(host) {
    var preset = host.getAttribute('data-who') || '';
    if (preset && preset !== path.preset) path.other = preset === 'other';
    path.preset = preset;
    var root = document.createElement('div'); root.className = 'cwam';
    root.addEventListener('click', function (e) { e.stopPropagation(); });
    choices(host, root, 'self');
    var head = row('Socialize for someone else', 'megaphone'), nest = document.createElement('div'), end = svg(END[path.other ? 'open' : 'shut'], 18);
    head.appendChild(end); head.setAttribute('aria-expanded', String(path.other));
    nest.className = 'cwam-n'; nest.hidden = !path.other;
    head.addEventListener('click', function () {
      path.other = nest.hidden; nest.hidden = !path.other; head.setAttribute('aria-expanded', String(path.other)); end.firstChild.innerHTML = END[path.other ? 'open' : 'shut'];
    });
    choices(host, nest, 'other');
    root.appendChild(head); root.appendChild(nest); host.appendChild(root); fit(host);
  }
  function fit(host) {
    if (host.style.position !== 'absolute') return;
    host.style.right = '0px';
    var left = host.getBoundingClientRect().left;
    if (host.offsetWidth && left < 8) host.style.right = (left - 8) + 'px';
  }
  function kinds(host) {
    var what = host.getAttribute('data-cw-findkind');
    var root = document.createElement('div'); root.className = 'cwam';
    (KINDS[what] || []).forEach(function (k) {
      var b = row(k[0], k[1]);
      b.addEventListener('click', function () { if (window.cwFindKind) window.cwFindKind(k[0]); });
      root.appendChild(b);
    });
    host.appendChild(root);
  }
  function mount(host) {
    if (host.getAttribute('data-on')) return;
    host.setAttribute('data-on', '1');
    if (host.hasAttribute('data-cw-findkind')) kinds(host); else menu(host);
  }
  function scan() { Array.prototype.forEach.call(document.querySelectorAll('[data-cw-addmenu],[data-cw-findkind]'), mount); }
  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  function shut() {
    path.other = false;
    Array.prototype.forEach.call(document.querySelectorAll('[data-cw-addmenu][data-on]'), function (h) { h.textContent = ''; h.removeAttribute('data-on'); mount(h); });
    document.dispatchEvent(new CustomEvent('cwam:shut'));
  }
  window.addEventListener('pagehide', shut);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') shut(); });
  window.CWAddMenu = { mount: mount };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
