/* Copyright Creating.Works. All rights reserved. */
(function (w, d) {
  'use strict';
  if (w.cwHomeCards) { return; }
  var CAL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var PERSON = ICON + '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
  var PEOPLE = ICON + '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c3 .5 4 3 4 6"/></svg>';
  var CARDS = [
    ['Be seen the way you want to be seen', 'Build my page', '/intro/start', PERSON, 'Describe what drives you and what you bring. You choose what shows and who sees it.', true],
    ['Find events that matter to you', 'Find events', '/events/', CAL, 'Explore and share interests and get matched to events.'],
    ['Exchange skills, resources, and opportunities', 'Start a group', '/groups/create', PEOPLE, 'Discover shared interests - with people you know and don\'t know yet.', true]
  ];
  function css() {
    if (d.getElementById('cwhc-css')) { return; }
    var s = d.createElement('style'); s.id = 'cwhc-css';
    s.textContent = '.cwhc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:16px;row-gap:0;margin-top:26px;text-align:left;}'
      + '.cwhc-card{background:#F7FBFF;border:1px solid #C9DFF3;border-radius:14px;padding:20px 18px;min-width:0;display:grid;grid-template-rows:subgrid;grid-row:span 3;row-gap:0;color:#1A2E42;}'
      + '.cwhc-card h2{font-size:18px;font-weight:800;line-height:1.3;margin:0 0 8px;}'
      + '.cwhc-card p{font-size:15px;line-height:1.65;color:#2F3D4F;margin:0;}'
      + '.cwhc-foot{display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-start;align-self:end;margin-top:12px;min-height:52px;}'
      + '.cwhc-note{font-size:11px;line-height:1.3;color:#5A6878;margin:4px 8px 0 0;}'
      + '.cwhc-foot a{display:inline-flex;gap:8px;align-items:center;background:#1F699E;color:#fff;font-family:inherit;font-size:14px;font-weight:700;line-height:18px;text-decoration:none;border-radius:24px;padding:7px 14px;}'
      + '.cwhc-card a:focus-visible{outline:3px solid #1A2E42;outline-offset:2px;}'
      + '@media(max-width:999px){.cwhc{grid-template-columns:1fr;row-gap:16px;}.cwhc-card{display:block;grid-row:auto;}}';
    d.head.appendChild(s);
  }
  w.cwHomeCards = function (into) {
    css();
    var wrap = d.createElement('div'); wrap.className = 'cwhc';
    CARDS.forEach(function (c) {
      var card = d.createElement('div'); card.className = 'cwhc-card';
      var h = d.createElement('h2'); h.textContent = c[0]; card.appendChild(h);
      var p = d.createElement('p'), a = d.createElement('a'); a.href = c[2];
      a.innerHTML = c[3]; a.appendChild(d.createTextNode(c[1]));
      p.appendChild(d.createTextNode(c[4])); card.appendChild(p);
      var f = d.createElement('div'); f.className = 'cwhc-foot'; f.appendChild(a);
      if (c[5]) { var n = d.createElement('span'); n.className = 'cwhc-note'; n.textContent = 'Requires login'; f.appendChild(n); }
      card.appendChild(f);
      wrap.appendChild(card);
    });
    into.appendChild(wrap);
    return wrap;
  };
})(window, document);
