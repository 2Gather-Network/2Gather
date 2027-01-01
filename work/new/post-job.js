(function () {
  if (window.CWPostJob) return;
  var CSS = ".cwadd .pj .cw-fchip .cw-fi{stroke:#1F699E;flex:none;margin:0 6px 0 0;vertical-align:-4px}.cwadd .pj .cw-fchip:has(.cw-fi){gap:0;padding-left:16px;padding-right:16px;justify-content:flex-start;flex:none;min-width:0;width:auto}.cwadd .pj .cw-fchip.on .cw-fi{stroke:#fff}.cwadd .pj-add{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cwadd .pj-add input.field{flex:1 1 0;min-width:0;width:auto;margin:0!important;height:38px;min-height:38px;padding:0 12px;border-radius:8px;font-size:14px}.cwadd .pj-add .pj-addbtn{height:38px;min-height:38px;padding:0 18px;border-radius:8px;border:0;background:#1F699E;color:#fff;font:700 13px/1 inherit;font-family:inherit;cursor:pointer}.cwadd .pj-show{height:38px;padding:0 18px;border-radius:12px;border:1.5px solid #1F699E;background:#fff;color:#1F699E;font:700 13px/1 inherit;font-family:inherit;cursor:pointer}.cwadd .pj-l{display:block;font-weight:700;font-size:15px;margin:16px 0 6px}.cwadd .pj-l span{font-weight:400;color:var(--muted)}.cwadd .pj .field{box-sizing:border-box;width:100%}.cwadd .pj input.field[data-f='mgr.name']{border-radius:8px}.cwadd .pj textarea.field{min-height:120px;resize:vertical;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font:600 16px 'Nunito Sans',sans-serif;color:var(--ink)}.cwadd .pj .cw-fchips{margin-top:0}.cwadd .pj-row{display:flex;gap:10px;flex-wrap:wrap}.cwadd .pj-row>label{flex:1 1 140px}.cwadd .pj-sum p{margin:0 0 6px;white-space:pre-line}.cwadd .pj-lv{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.cwadd .pj-lv b{min-width:120px;font-size:14px}";
  var WHERE = ['Onsite full-time', 'Hybrid', 'Remote full-time'];
  var TRAVEL = ['Local only', 'Day trips', 'Occasional overnight trips', 'Frequent domestic travel', 'Frequent international travel', 'Location independent/anywhere', 'Based on project or season'];
  var TYPE = ['Full-time', 'Part-time', 'Temp'];
  var SHIFT = ['Mornings', 'Afternoons', 'Evenings', 'Fluctuating', 'Negotiable'];
  var OPENTO = ['Paid', 'Unpaid', 'Exchange'];
  var LEVELS = ['Beginner', 'Experienced', 'Guide'];
  var KEPT = 'cw-match-lists';
  function musts(j) {
    var out = [];
    function add(t, l) { if (l) out.push([t, l]); }
    add('where', j.where);
    add('type', arr(j.type).join(', '));
    add('shift', arr(j.shift).join(', '));
    add('hours', arr(j.hours).length ? arr(j.hours).join(', ') + ' hours a week' : '');
    add('travel', j.where !== 'Remote full-time' ? arr(j.travel).join(', ') : '');
    add('place', j.where !== 'Remote full-time' && j.loc && j.loc.state ? 'Lives in ' + j.loc.state : '');
    arr(j.langs).forEach(function (x) { add('lang:' + x, x); });
    arr(j.skills).forEach(function (x) { add('skill:' + x, x + ((j.skillLevels || {})[x] ? ' (' + j.skillLevels[x] + ' or higher)' : '')); });
    add('education', j.education ? j.education + ' or higher' : '');
    add('workAuth', j.workAuth === 'Yes' ? 'Legal right to work in the US' : '');
    return out;
  }
  var LANGS = ['English', 'Mandarin', 'Cantonese', 'Hindi', 'Spanish', 'Arabic', 'Bengali', 'Portuguese', 'French', 'Urdu', 'Russian', 'Indonesian', 'German', 'Japanese', 'Swahili', 'Marathi', 'Telugu', 'Turkish', 'Tamil', 'Vietnamese', 'Korean', 'Italian', 'Thai', 'Persian (Farsi)', 'Polish', 'Pashto', 'Punjabi', 'Ukrainian', 'Malayalam', 'Kannada', 'Romanian', 'Dutch', 'Greek', 'Czech', 'Hungarian', 'Gujarati', 'Somali', 'Swedish', 'Norwegian', 'Hebrew', 'Danish', 'Finnish', 'Albanian', 'Croatian', 'Lithuanian', 'Nepali', 'Khmer (Cambodian)', 'Hmong', 'Estonian', 'Laotian', 'Sign Language'];
  var NAT = {"English": "English", "Mandarin": "普通话", "Cantonese": "廣東話", "Hindi": "हिन्दी", "Spanish": "Español", "Arabic": "العربية", "Bengali": "বাংলা", "Portuguese": "Português", "French": "Français", "Urdu": "اردو", "Russian": "Русский", "Indonesian": "Bahasa Indonesia", "German": "Deutsch", "Japanese": "日本語", "Swahili": "Kiswahili", "Marathi": "मराठी", "Telugu": "తెలుగు", "Turkish": "Türkçe", "Tamil": "தமிழ்", "Vietnamese": "Tiếng Việt", "Korean": "한국어", "Italian": "Italiano", "Thai": "ไทย", "Persian (Farsi)": "فارسی", "Polish": "Polski", "Pashto": "پښتو", "Punjabi": "ਪੰਜਾਬੀ", "Ukrainian": "Українська", "Malayalam": "മലയാളം", "Kannada": "ಕನ್ನಡ", "Romanian": "Română", "Dutch": "Nederlands", "Greek": "Ελληνικά", "Czech": "Čeština", "Hungarian": "Magyar", "Gujarati": "ગુજરાતી", "Somali": "Soomaali", "Swedish": "Svenska", "Norwegian": "Norsk", "Hebrew": "עברית", "Danish": "Dansk", "Finnish": "Suomi", "Albanian": "Shqip", "Croatian": "Hrvatski", "Lithuanian": "Lietuvių", "Nepali": "नेपाली", "Khmer (Cambodian)": "ខ្មែរ", "Hmong": "Hmoob", "Estonian": "Eesti", "Laotian": "ລາວ", "Sign Language": "Sign Language"};
  var SVGO = '<svg class="cw-fi" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var WICON = { 'Onsite full-time': SVGO + '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>', 'Hybrid': SVGO + '<path d="M13 14H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"/><path d="M6 18h5"/><path d="M8 14v4"/><path d="M18 22s-4-3.4-4-6.2a4 4 0 0 1 8 0c0 2.8-4 6.2-4 6.2z"/><circle cx="18" cy="15.8" r="1.3"/></svg>', 'Remote full-time': SVGO + '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/></svg>' };
  var SECTORS = ['Aerospace', 'Agriculture and Food', 'Arts and Entertainment', 'Building and Construction', 'Ecology and Nature', 'Education and Learning', 'Energy and Utilities', 'Financial', 'Government and Policy', 'Hospitality', 'Manufacturing', 'Media', 'Medical', 'Real Estate', 'Retail', 'Security and Defense', 'Technology', 'Telecommunications', 'Transportation', 'Wellness and Fitness'];
  var JOBIDS = ['who', 'lead', 'where', 'details', 'budget', 'desc', 'expert'];
  var JOBONLY = ['lead', 'where', 'details', 'budget'];
  var TITLE = { who: 'Who and what', lead: 'Team lead', where: 'Location', details: 'Details', budget: 'Budget', desc: 'Role description', expert: 'Role expertise' };
  function extSteps() { var x = window.CWPostProjectSteps; return x && Array.isArray(x.steps) ? x.steps : []; }
  function stepsFor(sub) {
    var svc = sub === 'Service', job = /(^|\|)Job(\||$)/.test(sub), proj = /(^|\|)Project(\||$)/.test(sub), n = {}, ids = JOBIDS.slice();
    var X = extSteps().filter(function (d) { return (d.kind || 'Project') === (svc ? 'Service' : 'Project'); });
    if (svc) ids = ['who'];
    else if (X.length && proj && !job) ids = ids.filter(function (id) { return JOBONLY.indexOf(id) < 0; });
    if (svc || (X.length && proj)) X.forEach(function (d) { var a = d.after || 'who', at = ids.indexOf(a); n[a] = n[a] || 0; ids.splice((at < 0 ? 0 : at) + 1 + n[a]++, 0, d.id); });
    return ids.concat('post');
  }
  function extDef(id) { var X = extSteps(); for (var i = 0; i < X.length; i++) if (X[i].id === id) return X[i]; return null; }
  function workFields(body, J, sub, role) {
    var pipe = function (v) { return Array.isArray(v) ? v.join('|') : ''; };
    var ends = function (end) { var a = (J.paidHow || []).map(function (f) { return String(((J.rates || {})[f] || {})[end] || '').replace(/[^0-9.]/g, ''); }); return a.join('') ? a.join('|') : ''; };
    if (sub === 'Service') {
      body.serviceOffer = J.soffer || ''; body.serviceWho = J.swho || ''; body.servicePay = J.spay || ''; body.servicePayNote = J.spayNote || '';
      body.serviceWhere = J.swhere || ''; body.serviceArea = J.swhere && J.swhere !== 'Virtual' ? placeText(J.loc) : ''; body.serviceDetail = J.sdetail || '';
      body.workSpecialties = (J.specialties || []).join('|');
      body.paidHow = pipe(J.paidHow); body.salaryMin = ends('min'); body.salaryMax = ends('max');
      body.ex = { Paid: 'Paid', Unpaid: 'Volunteer', 'Not paid': 'Volunteer', Exchange: 'Trade' }[J.spay] || '';
      return;
    }
    body.workPosterRole = role || '';
    body.workKinds = pipe(J.kinds); body.paidHow = pipe(J.paidHow);
    body.salaryMin = ends('min'); body.salaryMax = ends('max');
    body.unpaidHow = pipe(J.exWay); body.exchangeOther = pipe(J.exOther);
    var m = { Paid: 'Paid', Unpaid: 'Volunteer', Exchange: 'Trade' }, ex = [];
    arr(J.kinds).forEach(function (x) { if (m[x] && ex.indexOf(m[x]) < 0) ex.push(m[x]); });
    body.ex = ex.join(',');
    if (sub === 'Project') {
      body.projectKind = J.pkind || ''; body.helpTypes = pipe(J.phelp); body.helpWho = J.phelpWho || ''; body.roles = pipe(J.proles);
      body.onlyMatch = arr(J.plimit).indexOf('Only people who match') > -1 ? 'TRUE' : ''; body.interestCap = J.pcap || '';
    }
  }
  function fromColumns(J, E) {
    var list = function (v) { return String(v || '') ? String(v).split('|') : []; };
    J.paidHow = list(E.paidHow); J.rates = {};
    var lo = String(E.salaryMin || '').split('|'), hi = String(E.salaryMax || '').split('|');
    J.paidHow.forEach(function (f, i) { J.rates[f] = { min: lo[i] || '', max: hi[i] || '' }; });
    if (J.geo) J.geoOn = 'Yes';
    if (String(E.sub || '') === 'Service') {
      J.soffer = E.serviceOffer || ''; J.swho = E.serviceWho || ''; J.spay = E.servicePay || ''; J.spayNote = E.servicePayNote || '';
      J.swhere = E.serviceWhere || ''; J.sdetail = E.serviceDetail || ''; J.specialties = list(E.workSpecialties);
      return;
    }
    J.orgShow = E.orgShow || '';
    J.kinds = list(E.workKinds); J.exWay = list(E.unpaidHow); J.exOther = list(E.exchangeOther);
    J.pkind = E.projectKind || ''; J.phelp = list(E.helpTypes); J.phelpWho = E.helpWho || ''; J.proles = list(E.roles);
    J.plimit = String(E.onlyMatch || '').toUpperCase() === 'TRUE' ? ['Only people who match'] : []; J.pcap = E.interestCap || '';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function placeText(l) {
    if (!l) return '';
    var st = l.state ? ', ' + l.state : '';
    if (l.level === 'city' && l.zip) return l.zip + ', ' + l.city + st;
    if (l.level === 'city') return l.city ? l.city + st : '';
    if (l.level === 'county') return l.county ? l.county + st : '';
    if (l.level === 'state') return l.state ? l.state + (l.country ? ', ' + l.country : '') : '';
    if (l.level === 'country') return l.country || '';
    return l.region || '';
  }
  function money(j) {
    var many = arr(j.paidHow).length > 1;
    return arr(j.paidHow).map(function (f) {
      var r = (j.rates || {})[f] || {};
      var t = r.min && r.max ? (r.min === r.max ? r.min : r.min + ' - ' + r.max) : (r.min ? 'From ' + r.min : (r.max ? 'Up to ' + r.max : ''));
      return t ? (many ? f + ': ' : '') + t + (f === 'Hourly' ? ' per hour' : '') : '';
    }).filter(Boolean).join('; ');
  }
  function lines(j) {
    var out = [];
    function add(k, v) { if (v) out.push([k, v]); }
    add('Organization', j.org);
    add('Earliest start', j.start);
    add('Reports to the person posting', j.reports === 'Not right now' ? 'No' : j.reports);
    add('Reports to', j.reports === 'Not right now' && !j.other && j.mgr && j.mgr.name);
    add('Where', [j.where, placeText(j.loc)].filter(Boolean).join(', '));
    add('Bioregion', j.loc && j.loc.bioregion);
    add('Travel', arr(j.travel).join(', '));
    add('Travel details', j.travelNote);
    add('Geographic preferences', j.geo);
    add('Type of work', arr(j.type).join(', '));
    add('Work shift', arr(j.shift).join(', '));
    add('Hours per week', arr(j.hours).join(', '));
    add('Education', j.education);
    add('Benefits', arr(j.benefits).join(', '));
    add('Right to work in the US', j.workAuth === 'Yes' ? 'Required' : '');
    add('Contract-to-hire', j.c2h ? 'Yes' : '');
    add('Open to', arr(j.kinds).join(', '));
    if (arr(j.kinds).indexOf('Paid') > -1) { add('How it pays', arr(j.paidHow).join(', ')); add('Pay', money(j)); }
    if (arr(j.kinds).indexOf('Exchange') > -1) add('Ways to exchange', arr(j.exWay).concat(arr(j.exOther)).join(', '));
    add('Description', j.desc);
    add('Skills', arr(j.skills).map(function (x) { return x + ((j.skillLevels || {})[x] ? ' (' + j.skillLevels[x] + ')' : ''); }).join(', '));
    add('Languages', arr(j.langs).join(', '));
    add('Expertise', arr(j.areas).map(function (x) { return x.a + ' (' + x.l + ' level)'; }).join(', '));
    add('Sectors', arr(j.sectors).join(', '));
    return out;
  }
  function html(j) { return lines(j).map(function (x) { return '<b>' + esc(x[0]) + ':</b> ' + esc(x[1]); }); }

  function start(o) {
    if (!document.getElementById('pj-css')) { var st = document.createElement('style'); st.id = 'pj-css'; st.textContent = CSS; document.head.appendChild(st); }
    var E = o.edit || null, J = {};
    if (E) { try { var ea = typeof E.answers === 'string' ? JSON.parse(E.answers || '{}') : (E.answers || {}); J = JSON.parse(JSON.stringify(ea.job || {})); } catch (e) {} }
    if (E && o.page) fromColumns(J, E);
    var F = (!E && o.fill) || null;
    if (F) Object.keys(F.J || {}).forEach(function (k) { J[k] = F.J[k]; });
    ['travel', 'type', 'shift', 'skills', 'langs', 'areas', 'sectors', 'kinds', 'paidHow', 'exWay', 'exOther', 'specialties', 'hours', 'benefits'].forEach(function (k) { J[k] = arr(J[k]); });
    J.skillLevels = J.skillLevels || {};
    var ML = null;
    if (o.page) { try { ML = JSON.parse(localStorage.getItem(KEPT + '-' + o.meId) || 'null'); } catch (e) { ML = null; } }
    var mustPicked = String((E && E.mustHave) || '').split('|').filter(Boolean);
    function loadMatch() {
      if (!o.page) return;
      Promise.resolve(o.send('getMyOpportunities', { seek: '1' })).then(function (r) {
        if (!r || !r.ok) return;
        var next = r.on ? r.lists : null, was = JSON.stringify(ML);
        ML = next;
        try { if (next) localStorage.setItem(KEPT + '-' + o.meId, JSON.stringify(next)); else localStorage.removeItem(KEPT + '-' + o.meId); } catch (e) {}
        if (was === JSON.stringify(ML) || !box || S.done || S.must) return;
        var a = document.activeElement, fk = a && box.contains(a) ? a.getAttribute('data-f') : null, at0 = fk ? a.selectionStart : null;
        draw();
        if (fk) { var el = box.querySelector('[data-f="' + fk + '"]'); if (el) { el.focus(); try { el.setSelectionRange(at0, at0); } catch (e) {} } }
      }).catch(function () {});
    }
    function isJob() { return /(^|\|)Job(\||$)/.test(sub); }
    function matching() { return !!ML && isJob(); }
    function levelRows() {
      if (!matching() || !J.skills.length) return '';
      return head('What level do they need for each skill?') + J.skills.map(function (v, i) { return '<div class="pj-lv"><b>' + esc(v) + '</b><div class="cw-fchips">' + LEVELS.map(function (l) { var on = J.skillLevels[v] === l; return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-pj="level" data-k="' + i + '" data-v="' + l + '">' + l + '</button>'; }).join('') + '</div></div>'; }).join('');
    }
    function extras() {
      if (!matching()) return '';
      return head('How many hours a week is it?') + chips('hours', ML.workHours) + head('What education does it need? <span>(optional)</span>') + chips('education', ML.education, true) + head('Which benefits come with it? <span>(optional)</span>') + chips('benefits', ML.workBenefits) + head('Must they have the legal right to work in the US?') + chips('workAuth', ML.workAuth, true);
    }
    J.rates = J.rates || {};
    J.mgr = J.mgr || {};
    var bio = String((J.loc && J.loc.bioregion) || ''), bioWrap = null;
    function fine(level) { return level === 'state' || level === 'county' || level === 'city' || level === 'neighborhood'; }
    J.within = J.reports === 'Not right now' && !J.other && !!J.mgr.name;
    var S = { step: 0, note: '', busy: false, done: false, draft: false, q: {} };
    var REF = null, box = null, placeNode = null, picker = null, geoNode = null, geoPicker = null, geoDropped = false, P = null, asked = false, SK = null, skAsked = false, CATS = null;
    var picked = (E ? ((E.categories && E.categories.length ? E.categories : [E.category]) || []) : ((F && F.cats) || [])).map(String).filter(Boolean);
    var catName = o.cat.name;
    var sub = String(o.sub || (E && E.sub) || 'Job');
    var STEPS = stepsFor(sub);
    S.step = E && !o.page ? STEPS.length - 1 : 0;
    extSteps().forEach(function (d) { arr(d.arrays).forEach(function (k) { J[k] = arr(J[k]); }); });
    var FORCED = null;
    function at(id) { return (FORCED || STEPS[S.step]) === id; }
    function chips(key, opts, one, q, icons) {
      return '<div class="cw-fchips">' + opts.map(function (v) {
        var on = one ? J[key] === v : J[key].indexOf(v) > -1;
        return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="' + (one ? 'one' : 'many') + '" data-k="' + key + '" data-v="' + esc(v) + '"' + (q && !on && v.toLowerCase().indexOf(q) < 0 ? ' style="display:none"' : '') + (q === undefined ? '' : ' data-find="' + key + '"') + '>' + (icons && icons[v] ? icons[v] : '') + esc(v) + '</button>';
      }).join('') + '</div>';
    }
    function input(key, label, opt, extra, val) {
      return '<label class="pj-l">' + label + (opt ? ' <span>(optional)</span>' : '') + '<input class="field" data-f="' + key + '" value="' + esc(val === undefined ? J[key] || '' : val) + '" ' + (extra || '') + '></label>';
    }
    function area(key, label, max) { return '<label class="pj-l">' + label + ' <span>(optional)</span><textarea class="field" data-f="' + key + '" maxlength="' + max + '">' + esc(J[key] || '') + '</textarea></label>'; }
    function head(t) { return '<p class="pj-l">' + t + '</p>'; }
    function keptGeo() { return !!(E && o.page && !geoDropped && J.geo); }
    function orgPick() {
      return head('Show the organization name to people who find this anonymously?') + '<div class="cw-fchips">' + [['TRUE', 'Show it'], ['FALSE', 'Keep it closed']].map(function (x) { return '<button type="button" class="cw-fchip' + (J.orgShow === x[0] ? ' on' : '') + '" aria-pressed="' + (J.orgShow === x[0]) + '" data-pj="one" data-k="orgShow" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><p class="cw-fhelp" style="margin:8px 0 0">Closed: only people who can see your name see the organization. A title or description that names it still shows it.</p>';
    }
    function peopleHtml() {
      if (P === null) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
      var q = String(J.mgr.name || '').toLowerCase().trim();
      var hit = q ? P.filter(function (n) { return n.toLowerCase().indexOf(q) > -1 && n.toLowerCase() !== q; }).slice(0, 8) : [];
      return hit.length ? '<div class="sug">' + hit.map(function (n) { return '<button type="button" data-pj="person" data-v="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' : '';
    }
    function showPeople() { var el = box && box.querySelector('#pj-people'); if (el) el.innerHTML = peopleHtml(); }
    function loadPeople() {
      if (asked) return;
      asked = true;
      Promise.resolve((o.read || o.send)('getContacts', {})).then(function (j) {
        P = [].concat((j && j.contacts) || [], (j && j.fpMatched) || []).map(function (c) { return String((c && c.name) || '').trim(); }).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).sort();
        showPeople();
      }).catch(function () { P = []; asked = false; showPeople(); });
    }
    function skillHtml() {
      var i = box && box.querySelector('#pj-skill'), q = String(i ? i.value : '').toLowerCase().trim();
      if (!q) return '';
      if (SK === null) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
      var have = J.skills.map(function (v) { return v.toLowerCase(); });
      var hit = SK.filter(function (x) { return x.find.indexOf(q) > -1 && have.indexOf(x.item.toLowerCase()) < 0; });
      hit.sort(function (a, b) { return (b.item.toLowerCase().indexOf(q) === 0) - (a.item.toLowerCase().indexOf(q) === 0) || a.item.localeCompare(b.item); });
      return hit.length ? '<div class="sug">' + hit.slice(0, 8).map(function (x) { return '<button type="button" data-pj="skill" data-v="' + esc(x.item) + '">' + esc(x.item) + '</button>'; }).join('') + '</div>' : '';
    }
    function showSkills() { var el = box && box.querySelector('#pj-skills'); if (el) el.innerHTML = skillHtml(); }
    function specSug() {
      var i = box && box.querySelector('#pj-spec'), q = String(i ? i.value : '').toLowerCase().trim(), W = window.cwWords;
      if (!q) return '';
      var ready = !!(W && W.ready());
      if (SK === null && !ready) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
      var have = J.specialties.map(function (v) { return v.toLowerCase(); }), skill = {};
      (SK || []).forEach(function (x) { skill[x.item.toLowerCase()] = 1; });
      var out = ready ? W.match(q, { have: J.specialties, keep: function (x) { return W.under(x, function (y) { return y.s || skill[y.n.toLowerCase()]; }); } }) : [];
      var got = out.map(function (v) { return v.toLowerCase(); }).concat(have);
      (SK || []).filter(function (x) { return x.find.indexOf(q) > -1 && got.indexOf(x.item.toLowerCase()) < 0; })
        .sort(function (a, b) { return (b.item.toLowerCase().indexOf(q) === 0) - (a.item.toLowerCase().indexOf(q) === 0) || a.item.localeCompare(b.item); })
        .forEach(function (x) { out.push(x.item); });
      return out.length ? '<div class="sug">' + out.slice(0, 8).map(function (v) { return '<button type="button" data-pj="spec" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '</div>' : '';
    }
    function showSpecs() { var el = box && box.querySelector('#pj-specs'); if (el) el.innerHTML = specSug(); }
    function specBlock() {
      loadSkills();
      if (window.cwWords) window.cwWords.load(showSpecs);
      return '<p class="pj-l">Which specialty do you need? <span>(optional)</span></p><div class="pj-add"><input class="field" id="pj-spec" maxlength="60" placeholder="Ex: Plumbing" aria-label="Which specialty do you need?"><button type="button" class="pj-addbtn" data-pj="addspec">Add</button></div><div id="pj-specs"></div><div class="cw-fchips" style="margin-top:10px">' + J.specialties.map(function (v, i) { return '<button type="button" class="cw-fchip on" data-pj="dropspec" data-v="' + i + '" aria-label="Remove ' + esc(v) + '">' + esc(v) + ' ×</button>'; }).join('') + '</div>';
    }
    function addSpec(v) { var i = box && box.querySelector('#pj-spec'); v = String(v || (i ? i.value : '')).trim().slice(0, 60); if (v && J.specialties.length < 10 && J.specialties.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) < 0) J.specialties.push(v); if (i) i.value = ''; }
    function specFocus() { var i = box.querySelector('#pj-spec'); if (i) i.focus(); }
    function catHtml() {
      var t = '<p class="pj-l">Which categories fit?</p><p class="cw-fhelp" style="margin:0 0 10px">Pick any that fit.</p>';
      if (CATS === null) return t + '<p class="cw-savestat cwa-wait" style="margin:0">Loading information...</p>';
      var q = String(S.q.cats || '').toLowerCase().trim();
      var top = CATS.map(function (c) { return c.label; }), extra = picked.filter(function (c) { return top.indexOf(c) < 0; });
      return t + '<div class="cw-search" style="max-width:none;margin:0 0 12px"><input data-q="cats" placeholder="Search categories" autocomplete="off" value="' + esc(S.q.cats || '') + '"></div><div class="cw-fchips">' + extra.concat(top).map(function (v) {
        var on = picked.indexOf(v) > -1, em = (CATS.filter(function (c) { return c.label === v; })[0] || {}).emoji || '';
        return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="cat" data-v="' + esc(v) + '" data-find="cats"' + (!q || v.toLowerCase().indexOf(q) > -1 ? '' : ' style="display:none"') + '>' + (em ? '<span aria-hidden="true">' + esc(em) + '</span>' : '') + esc(v) + '</button>';
      }).join('') + '</div>';
    }
    function catLine() { return picked.length ? '<b>' + (picked.length > 1 ? 'Categories' : 'Category') + ':</b> ' + esc(picked.join(', ')) : ''; }
    function loadSkills() {
      if (skAsked || !o.gs) return;
      skAsked = true;
      fetch(o.gs + '?action=getReferenceData', { referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (d) {
        REF = { paidHow: arr(d && d.paidHow), exchangeWay: arr(d && d.exchangeWay), payPeriod: arr(d && d.payPeriod) };
        var seen = {};
        SK = ((d && d.skills) || []).map(function (x) { var item = String((x && x.item) || '').trim(); return { item: item, find: (item + ' ' + String((x && x.associations) || '')).toLowerCase() }; }).filter(function (x) { if (!x.item || seen[x.item.toLowerCase()]) return false; seen[x.item.toLowerCase()] = 1; return true; });
        showSkills();
        CATS = ((d && d.topicCategories) || []).map(function (c) { return { label: catName(c && c.label), emoji: String((c && c.emoji) || '') }; }).filter(function (c) { return c.label; });
        if (at('who') && !S.done) draw();
      }).catch(function () { SK = []; CATS = []; REF = { paidHow: [], exchangeWay: [], payPeriod: [] }; skAsked = !!o.page; showSkills(); if (at('who') && !S.done) draw(); });
    }
    function payForms() {
      if (REF === null) return '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>';
        var forms = REF.paidHow.filter(function (v) { return v !== 'Donations' && !((sub === 'Project' || sub === 'Service') && v === 'Salary'); });
        var typed = J.paidHow.filter(function (v) { return forms.indexOf(v) < 0; });
        var h = head('What payment forms are you open to providing?') + '<div class="cw-fchips">' + forms.concat(typed).map(function (v) { var on = J.paidHow.indexOf(v) > -1; return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="many" data-k="paidHow" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '<button type="button" class="cw-fchip' + (S.payo ? ' on' : '') + '" data-pj="payo" aria-expanded="' + (S.payo ? 'true' : 'false') + '">+Other</button></div>';
        if (S.payo) h += '<div class="pj-add" style="margin-top:12px"><input class="field" id="pj-payo" maxlength="40" placeholder="Other" aria-label="Other"><button type="button" class="pj-addbtn" data-pj="addpayo">Add</button></div>';
        J.paidHow.forEach(function (f) {
          var hr = f === 'Hourly', r = J.rates[f] || {};
          var box1 = function (end, label) { return '<label class="pj-l">' + label + (matching() ? '' : ' <span>(optional)</span>') + '<input class="field" data-f="rate" data-form="' + esc(f) + '" data-end="' + end + '" value="' + esc(r[end] || '') + '" type="text" inputmode="decimal" maxlength="12"></label>'; };
          h += (!hr && J.paidHow.length > 1 ? head(esc(f)) : '') + '<div class="pj-row">' + box1('min', hr ? 'Minimum per hour' : 'Minimum budget') + box1('max', hr ? 'Maximum per hour' : 'Maximum budget') + '</div>';
        });
      return h;
    }
    function servicePay(html) {
      if (J.spay !== 'Paid') return html;
      var at2 = html.lastIndexOf('<label');
      return html.slice(0, at2) + payForms() + html.slice(at2);
    }
    function payBlock() {
      loadSkills();
      var kinds = arr(J.kinds), h = chips('kinds', OPENTO);
      if (kinds.indexOf('Paid') > -1 || kinds.indexOf('Exchange') > -1) { if (REF === null) return h + '<p class="cw-savestat cwa-wait" style="margin:10px 0 0">Loading information...</p>'; }
      if (kinds.indexOf('Paid') > -1) h += payForms();
      if (kinds.indexOf('Exchange') > -1) {
        h += head('What would you take in exchange?') + '<div class="cw-fchips">' + REF.exchangeWay.map(function (v) { var on = J.exWay.indexOf(v) > -1; return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="many" data-k="exWay" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + J.exOther.map(function (v, i) { return '<button type="button" class="cw-fchip on" data-pj="dropexo" data-v="' + i + '" aria-label="Remove ' + esc(v) + '">' + esc(v) + ' ×</button>'; }).join('') + '<button type="button" class="cw-fchip' + (S.exo ? ' on' : '') + '" data-pj="exo" aria-expanded="' + (S.exo ? 'true' : 'false') + '">+Other</button></div>';
        if (S.exo) h += '<div class="pj-add" style="margin-top:12px"><input class="field" id="pj-exo" maxlength="40" placeholder="Other" aria-label="Other"><button type="button" class="pj-addbtn" data-pj="addexo">Add</button></div>';
      }
      return h;
    }
    function addPayo() { var i = box && box.querySelector('#pj-payo'), v = i ? i.value.replace(/\|/g, ' ').trim().slice(0, 40) : ''; if (v && J.paidHow.length < 10 && J.paidHow.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) < 0) J.paidHow.push(v); if (i) i.value = ''; }
    function addExo() { var i = box && box.querySelector('#pj-exo'), v = i ? i.value.trim().slice(0, 40) : ''; if (v && J.exOther.length < 10 && J.exOther.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) < 0) J.exOther.push(v); if (i) i.value = ''; }
    function section() {
      var s = arguments[0] || STEPS[S.step], xd = extDef(s);
      if (xd) { var xh = xd.render(J, { chips: chips, input: input, area: area, head: head, esc: esc, pay: payBlock }); return (s === 'spay' ? servicePay(xh) : xh) + (s === 'soffer' ? specBlock() : ''); }
      if (s === 'who') return input('title', 'Opportunity title', false, 'type="text" maxlength="65"') + (sub === 'Service' ? '' : input('org', 'Organization', true, 'type="text" maxlength="100" placeholder="Type the name"') + (o.orgChoice ? '<div id="pj-orgq"' + (String(J.org || '').trim() ? '' : ' style="display:none"') + '>' + orgPick() + '</div>' : '')) + input('start', 'Earliest desired start date', true, 'type="date"') + (loadSkills(), catHtml());
      if (s === 'lead') {
        var h = head('Will they report to you?') + '<div class="cw-fchips">' + [['Yes', 'Yes'], ['No', 'Not right now']].map(function (x) { return '<button type="button" class="cw-fchip' + (J.reports === x[1] ? ' on' : '') + '" data-pj="reports" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>';
        if (J.reports === 'Not right now') {
          var pick = function (v, label, on) { return '<label style="display:flex;align-items:center;gap:10px;margin:14px 0 0;font-size:15px;cursor:pointer"><input type="radio" name="pj-boss" data-boss="' + v + '"' + (on ? ' checked' : '') + ' style="width:18px;height:18px;margin:0;accent-color:#1F699E">' + label + '</label>'; };
          h += pick('within', 'Manager is within our org', J.within);
          if (J.within) { loadPeople(); h += input('mgr.name', 'Who will they report to?', true, 'type="text" maxlength="80" autocomplete="off" placeholder="Search My people or type a new name"', J.mgr.name || '') + '<div id="pj-people">' + peopleHtml() + '</div>'; }
          h += pick('other', 'I’m recruiting for another organization', J.other);
          if (J.other) h += input('mgr.name', 'Manager’s name', false, 'type="text" maxlength="80"', J.mgr.name || '') + input('mgr.title', 'Manager’s title', true, 'type="text" maxlength="80"', J.mgr.title || '') + input('mgr.email', 'Manager’s email', false, 'type="email" maxlength="120"', J.mgr.email || '') + '<p class="cw-fhelp" style="margin:8px 0 0">The manager is emailed when someone is interested. Their name and email are not shown to anyone else.</p>';
        }
        return h;
      }
      if (s === 'where') {
        var l = chips('where', WHERE, true, undefined, WICON), away = J.where && J.where !== 'Remote full-time';
        if (away) l += '<div id="pj-place" style="margin-top:16px"></div>';
        if (away) l += head('How much travel does this work involve?') + chips('travel', TRAVEL) + input('travelNote', 'Travel details', true, 'type="text" maxlength="500"');
        l += head('Do you prefer people from a certain place?') + '<div class="cw-fchips">' + ['Yes', 'No'].map(function (x) { return '<button type="button" class="cw-fchip' + (J.geoOn === x ? ' on' : '') + '" data-pj="geoon" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>';
        if (J.geoOn === 'Yes') l += keptGeo() ? '<div class="cw-fchips" style="margin-top:12px"><button type="button" class="cw-fchip on" data-pj="dropgeo" aria-label="Remove ' + esc(J.geo) + '">' + esc(J.geo) + ' ×</button></div>' : '<div id="pj-geo" style="margin-top:12px"></div>';
        return l;
      }
      if (s === 'details') return head('Is this full-time, part-time or temp?') + chips('type', TYPE) + head('Which shifts does this work cover?') + chips('shift', SHIFT) + '<label class="cw-lp" style="margin:16px 0 0"><input type="checkbox" class="cw-lp-in" role="switch" data-c2h="1"' + (J.c2h ? ' checked aria-checked="true"' : ' aria-checked="false"') + '><span class="cw-lp-trk" aria-hidden="true"><span></span></span><span class="cw-lp-w">Contract-to-hire</span></label>' + extras();
      if (s === 'budget') return payBlock();
      if (s === 'desc') loadSkills();
      if (s === 'desc') return area('desc', 'Paste a role description, or skip', 3000) + head('Which skills should people bring?') + '<div class="pj-add"><input class="field" id="pj-skill" maxlength="60" placeholder="Add a skill"><button type="button" class="pj-addbtn" data-pj="addskill">Add</button></div><div id="pj-skills"></div><div class="cw-fchips" style="margin-top:10px">' + J.skills.map(function (v, i) { return '<button type="button" class="cw-fchip on" data-pj="dropskill" data-v="' + i + '" aria-label="Remove ' + esc(v) + '">' + esc(v) + ' ×</button>'; }).join('') + '</div>' + levelRows();
      var lq = String(S.q.langs || '').toLowerCase().trim(), lpool = LANGS.concat(J.langs.filter(function (v) { return LANGS.indexOf(v) < 0; }));
      var x = head('Which languages should people speak?') + '<div class="pj-add"><input class="field" id="pj-lang" data-q="langs" placeholder="Search languages" autocomplete="off" maxlength="40" value="' + esc(S.q.langs || '') + '"><button type="button" class="pj-show" data-pj="langshow" aria-expanded="' + (S.langAll ? 'true' : 'false') + '">' + (S.langAll ? 'Hide' : 'Show') + '</button><button type="button" class="pj-addbtn" data-pj="addlang">Add</button></div><div class="cw-fchips" style="margin-top:12px">' + lpool.map(function (v) {
        var on = J.langs.indexOf(v) > -1, t = (v + ' ' + (NAT[v] || '')).toLowerCase();
        return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" data-pj="many" data-k="langs" data-v="' + esc(v) + '" data-t="' + esc(t) + '" data-find="langs"' + (on || S.langAll || (lq && t.indexOf(lq) > -1) ? '' : ' style="display:none"') + '>' + esc(NAT[v] || v) + '</button>';
      }).join('') + '</div>';
      return x + head('Which sectors does this work touch?') + chips('sectors', SECTORS);
    }
    function card(full) {
      var ls = ['<b>' + esc(J.title || 'Your opportunity') + '</b>'].concat(full ? html(J) : [], full && catLine() ? [catLine()] : []);
      return '<div class="scard" style="margin:0 0 18px"><div class="pj-sum">' + ls.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div></div>';
    }
    function mustHtml() {
      var list = musts(J);
      return '<p class="cw-pq">Which of these are non-negotiable?</p><p class="cw-statement">Only people who meet every one you pick are matched. Pick none to match more people.</p><div class="cw-fchips">' + list.map(function (x) { var on = mustPicked.indexOf(x[0]) > -1; return '<button type="button" class="cw-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-pj="must" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' + (S.note ? '<div class="cw-status info" style="margin-top:14px">' + esc(S.note) + '</div>' : '') + '<div class="cw-foot" style="margin-top:24px;justify-content:flex-end"><a class="cw-btn solid form" data-pj="mustsave">' + (S.busy ? 'Saving...' : 'Save') + '</a></div>';
    }
    function saveMust() {
      if (S.busy) return;
      S.busy = true; S.note = ''; draw();
      var keys = musts(J).map(function (x) { return x[0]; });
      var fail = function () { S.busy = false; S.note = 'That did not save. Please try again.'; draw(); };
      Promise.resolve(o.send('saveOpportunity', { mustHaveFor: S.postId, mustHave: mustPicked.filter(function (t) { return keys.indexOf(t) > -1; }).join('|') })).then(function (r) {
        if (!r || !r.ok) return fail();
        S.busy = false; S.must = false;
        if (E && o.onEdited) { try { o.onEdited(); } catch (e) {} return; }
        S.done = true; draw(); window.scrollTo(0, 0);
      }).catch(fail);
    }
    function draw() {
      if (!box) return;
      var h = '<div class="aof pj">';
      if (S.must) { box.innerHTML = h + mustHtml() + '</div>'; return; }
      if (S.done) {
        h += S.draft ? '<p class="cw-pq">Saved for now</p><p class="cw-statement">It is in My work. No one sees it until you publish it.</p><a class="cw-btn solid sm" data-pj="mine">See my work</a>' : (S.match ? '<p class="cw-pq">Members who match can see your possibility.</p>' : (sub === 'Job' ? '<p class="cw-pq">Your job is posted.</p>' + (S.postId ? '<p><a class="cw-btn solid sm" href="/work/#post-' + encodeURIComponent(S.postId) + '">View job</a></p>' : '') : '<p class="cw-pq">Members can now see your ' + (sub === 'Service' ? 'request' : 'project') + '.</p>') + '<p class="cw-statement">Your name shows only to people you know, including those who share a group with you. In addition, people can still find your published post based on their criteria. It will show up as anonymous and you can choose which people to respond to.</p>') + '<p class="cw-statement">If someone is interested, you’ll be notified via email.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="cw-btn solid sm" data-pj="mine">My possibilities</a><a class="cw-btn ghost sm" data-pj="list">All possibilities</a></div>';
        box.innerHTML = h + '</div>'; return;
      }
      if (o.page) { drawPage(h); return; }
      h += '<p class="cw-fhelp" style="margin:0 0 8px;font-weight:700">Step ' + (S.step + 1) + ' of ' + STEPS.length + '</p>';
      if (!at('post')) h += '<p class="cw-pq">' + (extDef(STEPS[S.step]) ? extDef(STEPS[S.step]).title : TITLE[STEPS[S.step]]) + '</p>' + section();
      else h += '<p class="cw-pq">Here is your post</p>' + card(true) + '<p class="cw-statement">Matching starts as soon as you publish.</p>';
      if (S.note) h += '<div class="cw-status info" style="margin-top:14px">' + esc(S.note) + '</div>';
      h += '<div class="cw-foot" style="margin-top:32px;justify-content:flex-end">' + (!(E && E.status !== 'draft') && J.title ? '<a class="cw-btn ghost form" data-pj="draft">' + (S.busy === 'draft' ? 'Saving...' : 'Save for now') + '</a>' : '') + '<a class="cw-btn solid form" data-pj="next">' + (at('post') ? (S.busy === true ? 'Saving...' : 'Publish for matching') : 'Continue') + '</a></div></div>';
      box.innerHTML = h;
      mountGeo();
      var slot = box.querySelector('#pj-place');
      if (slot) {
        if (!placeNode) {
          placeNode = document.createElement('div'); placeNode.id = 'pj-place-in'; slot.appendChild(placeNode);
          var bw = document.createElement('div'), bh = document.createElement('span'), root = document.createElement('div'); root.id = 'pj-place-root'; bw.style.cssText = 'margin-top:12px'; bw.appendChild(bh); placeNode.appendChild(root); placeNode.appendChild(bw); bioWrap = bw;
          picker = window.cwJobPlacePicker({ root: 'pj-place-root', meId: o.meId, lead: sub === 'Service' ? 'This service is needed' : '', choose: sub === 'Service' ? 'Choose where you need it' : '', question: sub === 'Service' ? 'Is it this location?' : '', chipClass: 'cw-fchip', onLevel: function (level) { bw.style.display = fine(level) ? '' : 'none'; } });
          if (window.cwBioregion) window.cwBioregion(bh, { value: bio, style: 'font:inherit;font-size:15px;padding:11px 12px;border:1.5px solid #C9DFF3;border-radius:12px;background:#fff;color:#1A2E42;', onChange: function (v) { bio = v; } });
          if (J.loc) picker.set(J.loc.level, J.loc);
          else if (F && F.place) picker.suggest(F.place.level, F.place);
        } else slot.appendChild(placeNode);
      }
    }
    function panelIds() { return STEPS.filter(function (id) { return id !== 'post'; }); }
    function panelTitle(id) { var xd = extDef(id); return (o.titles && o.titles[id]) || (xd ? xd.title : TITLE[id]); }
    function panelDone(id) {
      var xd = extDef(id);
      if (id === 'swhere') return !!J.swhere && (J.swhere === 'Virtual' || !!J.loc || !!(picker && picker.get().confirmed));
      if (xd) return !(xd.check && xd.check(J));
      if (id === 'who') return !!String(J.title || '').trim() && !(CATS && CATS.length && !picked.length);
      if (id === 'lead') return !!J.reports;
      if (id === 'where') return !!J.where && (J.where === 'Remote full-time' || !!J.loc || !!(picker && picker.get().confirmed));
      if (id === 'details') return arr(J.type).length > 0;
      if (id === 'budget') return arr(J.kinds).length > 0;
      if (id === 'desc') return !!String(J.desc || '').trim() || arr(J.skills).length > 0;
      return arr(J.langs).length > 0 || arr(J.sectors).length > 0 || arr(J.areas).length > 0;
    }
    function refreshRail() {
      if (!box) return;
      panelIds().forEach(function (id) { var d = panelDone(id); box.querySelectorAll('[data-rail="' + id + '"] .efb-dot').forEach(function (n) { n.classList.toggle('done', d); }); });
    }
    function drawPage(h) {
      var ids = panelIds();
      function link(id, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' data-rail="' + id + '" href="#pjp-' + id + '"><span class="efb-dot' + (panelDone(id) ? ' done' : '') + '"></span>' + esc(panelTitle(id)) + (id === 'expert' ? '<span class="efb-o">optional</span>' : '') + '</a>'; }
      h += '<div class="modal-scroll-body">';
      h += '<div class="efb-msteps" id="efb-msteps"><button type="button" class="efb-mt" aria-expanded="false" aria-controls="efb-mbody"><span class="efb-mn" aria-hidden="true">1</span><span class="efb-mtt">Steps</span><svg class="efb-mc" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1F699E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="efb-mbody" id="efb-mbody">' + ids.map(function (id) { return link(id); }).join('') + '</div></div>';
      if (S.note) h += '<div class="cw-status info" style="margin:14px 0 0">' + esc(S.note) + '</div>';
      ids.forEach(function (id) { h += '<section class="efb-box" id="pjp-' + id + '"><div class="efb-bh"><h2>' + esc(panelTitle(id)) + '</h2></div>' + section(id) + '</section>'; });
      h += '</div><div class="modal-footer"><div class="modal-actions">' + (!(E && E.status !== 'draft') ? '<a class="cw-btn ghost form" data-pj="draft"' + (String(J.title || '').trim() ? '' : ' style="display:none"') + '>' + (S.busy === 'draft' ? 'Saving...' : 'Save for now') + '</a>' : '') + '<a class="cw-btn solid form" data-pj="postall">' + (S.busy === true ? 'Saving...' : (sub === 'Service' ? 'Publish request' : 'Post ' + (sub === 'Project' ? 'project' : 'job'))) + '</a></div></div>';
      h += '<aside class="efb-side" aria-label="Your progress"><nav class="efb-steps">' + ids.map(function (id) { return link(id); }).join('') + '</nav></aside></div>';
      box.innerHTML = h;
      mountGeo();
      if (window.CWPostFormat) window.CWPostFormat.bind();
      var slot = box.querySelector('#pj-place');
      if (slot) {
        if (!placeNode) {
          placeNode = document.createElement('div'); placeNode.id = 'pj-place-in'; slot.appendChild(placeNode);
          var bw = document.createElement('div'), bh = document.createElement('span'), root = document.createElement('div'); root.id = 'pj-place-root'; bw.style.cssText = 'margin-top:12px'; bw.appendChild(bh); placeNode.appendChild(root); placeNode.appendChild(bw);
          picker = window.cwJobPlacePicker({ root: 'pj-place-root', meId: o.meId, lead: sub === 'Service' ? 'This service is needed' : '', choose: sub === 'Service' ? 'Choose where you need it' : '', question: sub === 'Service' ? 'Is it this location?' : '', chipClass: 'cw-fchip', onLevel: function (level) { bw.style.display = fine(level) ? '' : 'none'; } });
          if (window.cwBioregion) window.cwBioregion(bh, { value: bio, style: 'font:inherit;font-size:15px;padding:11px 12px;border:1.5px solid #C9DFF3;border-radius:12px;background:#fff;color:#1A2E42;', onChange: function (v) { bio = v; } });
          if (J.loc) picker.set(J.loc.level, J.loc);
          else if (F && F.place) picker.suggest(F.place.level, F.place);
        } else slot.appendChild(placeNode);
      }
    }
    function postAll() {
      if (S.busy) return;
      readPlace(); addSkill(); addSpec(); addExo(); addPayo();
      var ids = panelIds(), m = '', bad = '';
      for (var i = 0; i < ids.length && !m; i++) { FORCED = ids[i]; m = check(); FORCED = null; if (m) bad = ids[i]; }
      if (m) { S.note = m; draw(); var pn = box.querySelector('#pjp-' + bad); if (pn && pn.scrollIntoView) pn.scrollIntoView({ block: 'start' }); return; }
      save(false);
    }
    function readGeo() {
      if (keptGeo() && J.geoOn === 'Yes') return;
      if (J.geoOn !== 'Yes' || !geoPicker) { if (J.geoOn !== 'Yes') J.geo = ''; return; }
      J.geo = placeText(geoPicker.get());
    }
    function mountGeo() {
      var slot = box && box.querySelector('#pj-geo'); if (!slot || !window.cwPrefPlacePicker) return;
      if (!geoNode) { geoNode = document.createElement('div'); geoNode.id = 'pj-geo-root'; slot.appendChild(geoNode); geoPicker = window.cwPrefPlacePicker({ root: 'pj-geo-root', meId: o.meId, chipClass: 'cw-fchip' }); }
      else slot.appendChild(geoNode);
    }
    function readPlace() {
      readGeo();
      var wh = sub === 'Service' ? (J.swhere === 'Virtual' ? 'Remote full-time' : J.swhere || '') : J.where;
      if (!picker || !wh || wh === 'Remote full-time') { if (wh === 'Remote full-time') delete J.loc; return; }
      var g = picker.get(); if (g.confirmed) { delete g.confirmed; if (bio && fine(g.level)) g.bioregion = bio; J.loc = g; } else delete J.loc;
    }
    function check() {
      var xc = extDef(FORCED || STEPS[S.step]);
      if (xc && xc.check) { var xm = xc.check(J); if (xm) return xm; }
      if (at('who') && !String(J.title || '').trim()) return 'Add a title to post this.';
      if (o.orgChoice && at('who') && sub !== 'Service' && String(J.org || '').trim() && !J.orgShow) return 'Choose whether the organization name shows.';
      if (at('who') && CATS && CATS.length && !picked.length) return 'Pick a category.';
      if (at('budget') && !arr(J.kinds).length) return 'Pick what you are open to.';
      if (at('budget') && matching() && J.kinds.indexOf('Paid') > -1 && (!J.paidHow.length || J.paidHow.some(function (f) { var r = J.rates[f] || {}; return !String(r.min || '').trim() || !String(r.max || '').trim(); }))) return 'Add how it pays, with a minimum and a maximum.';
      if (at('lead') && J.other && (!String(J.mgr.name || '').trim() || !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(String(J.mgr.email || '').trim()))) return 'Add the manager’s name and email.';
      if (at('where')) { if (!J.where) return 'Pick where the work is.'; if (J.where !== 'Remote full-time' && !J.loc) return 'Confirm the location with Yes.'; }
      if (at('desc')) addSkill();
      return '';
    }
    function addSkill() { var i = box.querySelector('#pj-skill'), v = i ? i.value.trim() : ''; if (v && J.skills.length < 20 && J.skills.indexOf(v) < 0) J.skills.push(v); if (i) i.value = ''; }
    function save(draft) {
      addSkill(); addSpec(); addExo(); addPayo();
      if (o.page) readPlace();
      S.busy = draft ? 'draft' : true; S.note = ''; draw();
      var j = JSON.parse(JSON.stringify(J));
      if (!j.other) { if (j.reports === 'Not right now' && String((j.mgr || {}).name || '').trim()) j.mgr = { name: j.mgr.name }; else delete j.mgr; }
      if (sub === 'Service' ? j.spay !== 'Paid' : j.kinds.indexOf('Paid') < 0) { j.paidHow = []; j.rates = {}; }
      if (j.kinds.indexOf('Exchange') < 0) { j.exWay = []; j.exOther = []; }
      J.paidHow = j.paidHow; J.rates = j.rates; J.exWay = j.exWay; J.exOther = j.exOther;
      if (j.where === 'Remote full-time') delete j.loc;
      var time = j.type.filter(function (t) { return t !== 'Temp'; });
      var body = { dir: sub === 'Service' ? 'Seeking it' : 'Offering it', kind: 'Experience', sub: sub, time: time.join('|'), category: picked[0] || '', categories: picked.join('|'), answers: JSON.stringify({ job: j }), words: (E && E.words) || '', needs: (sub === 'Service' ? "I'm seeking: " : "I'm offering: ") + j.title, who: sub === 'Project' && arr(J.plimit).indexOf('Only people who match') > -1 ? 'Only people who match' : 'Anyone', stayAnonymous: E && String(E.stayAnonymous).toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE', groupId: o.group || '', draft: draft ? 'TRUE' : '' };
      workFields(body, J, sub, o.role);
      if (o.draftOnly) body.draft = 'TRUE';
      if (o.orgChoice && String(j.org || '').trim() && J.orgShow) body.orgShow = J.orgShow;
      if (E) body.editId = String(E.postId || '');
      Promise.resolve(o.send('saveOpportunity', body)).then(function (r) {
        S.busy = false;
        var ask = !!(r && r.ok) && matching() && !draft && !o.draftOnly && !(E && E.status === 'draft' && draft) && musts(J).length > 0;
        if (r && r.ok && E && o.onEdited && !ask) { try { o.onEdited(); } catch (e) {} return; }
        if (r && r.ok) { S.postId = String(r.postId || (E && E.postId) || ''); S.must = ask; S.done = !ask; S.draft = draft || !!o.draftOnly; S.match = body.who === 'Only people who match'; if (o.onSaved) { try { o.onSaved({ draft: draft }); } catch (e) {} } if (o.onChange) o.onChange('done'); window.scrollTo(0, 0); }
        else S.note = r && r.error === 'bioregion' && r.note ? 'Not saved: ' + r.note + '.' : r && r.error === 'drafts' ? 'You have 10 drafts. Publish or archive one first.' : 'That did not save. Please try again.';
        draw();
      }).catch(function () { S.busy = false; S.note = 'That did not save. Please try again.'; draw(); });
    }
    function setF(el) { var k = el.getAttribute('data-f'); if (k === 'rate') { var fm = el.getAttribute('data-form'); (J.rates[fm] = J.rates[fm] || {})[el.getAttribute('data-end')] = el.value; return; } if (k.indexOf('mgr.') === 0) J.mgr[k.slice(4)] = el.value; else J[k] = el.value; }
    function mount(b) {
      box = document.createElement('div'); b.appendChild(box);
      box.addEventListener('input', function (e) {
        var t = e.target; if (!t.getAttribute) return;
        if (t.getAttribute('data-f')) setF(t);
        if (t.getAttribute('data-f') === 'title') { var sv = box.querySelector('.modal-actions [data-pj="draft"]'); if (sv) sv.style.display = t.value.trim() ? '' : 'none'; }
        if (t.getAttribute('data-f') === 'org') { var oq = box.querySelector('#pj-orgq'); if (oq) oq.style.display = t.value.trim() ? '' : 'none'; }
        if (t.id === 'pj-skill') showSkills();
        if (t.id === 'pj-spec') showSpecs();
        if (t.getAttribute('data-f') === 'mgr.name') showPeople();
        var q = t.getAttribute('data-q');
        if (q) { S.q[q] = t.value; var v = t.value.toLowerCase().trim(); Array.prototype.forEach.call(box.querySelectorAll('[data-find="' + q + '"]'), function (c) { var hit = (c.getAttribute('data-t') || c.getAttribute('data-v').toLowerCase()).indexOf(v) > -1, show = q === 'cats' ? hit : (q === 'langs' ? c.classList.contains('on') || S.langAll || (v && hit) : c.classList.contains('on') || hit); c.style.display = show ? '' : 'none'; }); }
      });
      box.addEventListener('change', function (e) { var t = e.target; if (t.getAttribute && t.getAttribute('data-c2h')) { J.c2h = !!t.checked; t.setAttribute('aria-checked', t.checked ? 'true' : 'false'); return; } var w = t.getAttribute && t.getAttribute('data-boss'); if (w) { J.within = w === 'within'; J.other = w === 'other'; J.mgr = {}; S.note = ''; draw(); } });
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'pj-skill') { e.preventDefault(); addSkill(); draw(); var i = box.querySelector('#pj-skill'); if (i) i.focus(); }
        if (e.key === 'Enter' && e.target.id === 'pj-spec') { e.preventDefault(); addSpec(); draw(); specFocus(); }
        if (e.key === 'Enter' && e.target.id === 'pj-exo') { e.preventDefault(); addExo(); draw(); var ie = box.querySelector('#pj-exo'); if (ie) ie.focus(); }
        if (e.key === 'Enter' && e.target.id === 'pj-payo') { e.preventDefault(); addPayo(); draw(); var ip = box.querySelector('#pj-payo'); if (ip) ip.focus(); } });
      box.addEventListener('click', function (e) {
        var t = e.target.closest('[data-pj]'); if (!t || S.busy) return;
        e.preventDefault();
        var a = t.getAttribute('data-pj'), k = t.getAttribute('data-k'), v = t.getAttribute('data-v');
        if (a === 'mustsave') { saveMust(); return; }
        if (a === 'must') { var mi = mustPicked.indexOf(v); if (mi > -1) mustPicked.splice(mi, 1); else mustPicked.push(v); draw(); return; }
        if (a === 'mine') { if (o.onMine) o.onMine(); return; }
        if (a === 'list') { if (o.onList) o.onList(); return; }
        S.note = '';
        if (a === 'one') { J[k] = J[k] === v ? '' : v; if (k === 'where' && J.where === 'Remote full-time') { J.travel = []; J.travelNote = ''; } }
        else if (a === 'many') { var i = J[k].indexOf(v); if (i > -1) J[k].splice(i, 1); else J[k].push(v); }
        else if (a === 'level') { var sk = J.skills[Number(k)]; if (sk) { if (J.skillLevels[sk] === v) delete J.skillLevels[sk]; else J.skillLevels[sk] = v; } }
        else if (a === 'person') J.mgr.name = v;
        else if (a === 'cat') { var ci = picked.indexOf(v); if (ci > -1) picked.splice(ci, 1); else if (picked.length < 6) picked.push(v); }
        else if (a === 'skill') { if (J.skills.length < 20 && J.skills.indexOf(v) < 0) J.skills.push(v); var si = box.querySelector('#pj-skill'); if (si) si.value = ''; draw(); var sf = box.querySelector('#pj-skill'); if (sf) sf.focus(); return; }
        else if (a === 'spec') { addSpec(v); draw(); specFocus(); return; }
        else if (a === 'addspec') { addSpec(); draw(); specFocus(); return; }
        else if (a === 'dropspec') J.specialties.splice(Number(v), 1);
        else if (a === 'reports') { J.reports = v; if (v === 'Yes') { J.within = false; J.other = false; J.mgr = {}; } }
        else if (a === 'addskill') addSkill();
        else if (a === 'geoon') { J.geoOn = J.geoOn === v ? '' : v; if (J.geoOn !== 'Yes') J.geo = ''; }
        else if (a === 'dropgeo') { geoDropped = true; J.geo = ''; }
        else if (a === 'langshow') S.langAll = !S.langAll;
        else if (a === 'addlang') { var li = box.querySelector('#pj-lang'), lv = li ? li.value.trim().slice(0, 40) : ''; if (lv) { var lk = lv.toLowerCase(), lf = LANGS.filter(function (n) { return n.toLowerCase() === lk || String(NAT[n] || '').toLowerCase() === lk; })[0] || lv.charAt(0).toUpperCase() + lv.slice(1); if (J.langs.length < 20 && J.langs.indexOf(lf) < 0) J.langs.push(lf); S.q.langs = ''; } }
        else if (a === 'postall') { postAll(); return; }
        else if (a === 'dropskill') J.skills.splice(Number(v), 1);
        else if (a === 'payo') { S.payo = !S.payo; draw(); var pf = box.querySelector('#pj-payo'); if (pf) pf.focus(); return; }
        else if (a === 'addpayo') { addPayo(); draw(); var pg = box.querySelector('#pj-payo'); if (pg) pg.focus(); return; }
        else if (a === 'exo') { S.exo = !S.exo; draw(); var ef = box.querySelector('#pj-exo'); if (ef) ef.focus(); return; }
        else if (a === 'addexo') { addExo(); draw(); var eg = box.querySelector('#pj-exo'); if (eg) eg.focus(); return; }
        else if (a === 'dropexo') J.exOther.splice(Number(v), 1);
        else if (a === 'draft') { readPlace(); save(true); return; }
        else if (a === 'next') {
          if (at('where')) readPlace();
          if (at('post')) { if (CATS && CATS.length && !picked.length) { S.step = 0; S.note = 'Pick a category.'; draw(); window.scrollTo(0, 0); return; } save(false); return; }
          S.note = check(); if (!S.note) { S.step++; window.scrollTo(0, 0); }
        }
        draw();
      });
      box.addEventListener('click', function () { setTimeout(refreshRail, 0); });
      box.addEventListener('input', function () { refreshRail(); });
      loadSkills();
      draw();
      loadMatch();
    }
    return {
      mount: mount,
      post: postAll,
      draft: function () { if (!S.busy && J.title) save(true); },
      back: function () { if (S.busy) return true; if (S.must) { saveMust(); return true; } if (S.done) { if (o.onExit) o.onExit(); return true; } if (at('where')) readPlace(); if (S.step === 0) return false; S.step--; S.note = ''; draw(); return true; }
    };
  }
  window.CWPostJob = { start: start, lines: lines, html: html, langs: LANGS };
})();
