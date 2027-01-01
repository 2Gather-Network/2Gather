/* Copyright 2026 DayBalancer LLC. All rights reserved. */
(function () {
  var CSS = '.sj label.pj-l{display:block;font-size:14px;font-weight:700;margin:16px 0 6px}.sj label.pj-l span{font-weight:400;color:var(--muted)}'
    + '.sj .sj-h{font-size:14px;font-weight:700;margin:18px 0 2px}.sj .sj-s{font-size:13px;color:var(--muted);margin:0 0 6px}'
    + '.sj .field{box-sizing:border-box;width:100%;margin:6px 0 0;background:#fff}.sj textarea.field{height:auto;min-height:84px;padding:10px 14px;resize:vertical;font:600 16px \'Nunito Sans\',sans-serif;color:var(--ink);border:1.5px solid var(--line);border-radius:12px}'
    + '.sj .sj-cc{display:flex;align-items:flex-start;gap:8px;font-size:14px;line-height:1.45;margin-top:10px;cursor:pointer}.sj .sj-cc input{width:16px;height:16px;margin-top:2px;flex-shrink:0}'
    + '.sj .sj-link{background:none;border:0;padding:0;margin-top:8px;font:inherit;font-size:13px;font-weight:700;color:var(--blue);text-decoration:underline;cursor:pointer}'
    + '.sj .sj-pre{margin-top:8px;border:1.5px solid var(--line);border-radius:10px;padding:10px 14px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}'
    + '.sj .sj-note{background:#F3F4F6;border-radius:10px;padding:10px 14px;margin:16px 0 0;font-size:14px;line-height:1.5}'
    + '.sj .sj-err{color:#7A2410;font-size:14px;font-weight:700;margin:12px 0 0}'
    + '.sj .sj-foot{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:20px}'
    + '.sj .sj-wait{animation:sj-breathe 1.6s ease-in-out infinite;color:var(--blue)}@keyframes sj-breathe{0%,100%{opacity:1}50%{opacity:.35}}@media (prefers-reduced-motion:reduce){.sj .sj-wait{animation:none}}';
  function css() { if (document.getElementById('sj-css')) return; var s = document.createElement('style'); s.id = 'sj-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ERR = {
    title: 'Add an opportunity title.', contact: 'With no website, email or phone number, this job can\u2019t be posted.',
    link: 'That website link does not look right.', email: 'That email does not look right. Check it and try again.',
    phone: 'That phone number does not look right.', invite: 'Add their first name and email, or leave both empty.'
  };

  function mount(o) {
    css();
    window.CWAdd.css();
    var card = o.card, post = o.post || null, job = (post && post.answers && post.answers.job) || {}, c = (post && post.contacts) || {};
    var v = { title: job.title || '', org: job.org || '', link: c.link || '', email: c.email || '', phone: c.phone || '', first: '', to: '', note: '', cc: false };
    var busy = false, myName = '';
    try {
      var m = window.CW.me(), tk = localStorage.getItem('cw-token') || '';
      fetch('https://cw-api-gate.jessieupp.workers.dev?action=lookupProfile&appearId=' + encodeURIComponent(m.id) + '&meToken=' + encodeURIComponent(tk), { referrerPolicy: 'no-referrer' })
        .then(function (r) { return r.json(); }).then(function (d) {
          myName = String((d && d.name) || '').trim();
          var p = card.querySelector('.sj-pre'); if (p && !p.hidden) { read(); p.textContent = preview(); }
        }).catch(function () {});
    } catch (e) {}
    function input(key, ph, type, max) { return '<input class="field" data-sj="' + key + '" type="' + type + '" maxlength="' + max + '" value="' + esc(v[key]) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '">'; }
    function draw() {
      card.innerHTML = '<div class="cwadd sj"><h1>' + (post ? 'Edit job' : 'Post a job') + '</h1>'
        + '<label class="pj-l">Opportunity title<input class="field" data-sj="title" type="text" maxlength="65" value="' + esc(v.title) + '"></label>'
        + '<label class="pj-l">Organization <span>(optional)</span><input class="field" data-sj="org" type="text" maxlength="100" value="' + esc(v.org) + '"></label>'
        + '<div class="sj-h">How can people reach this job?</div><div class="sj-s">Add at least one.</div>'
        + input('link', 'Website link', 'url', 400) + input('email', 'Email', 'email', 120) + input('phone', 'Phone number', 'tel', 30)
        + '<div class="sj-h">Do you know who is sharing this job?</div><div class="sj-s">Optional. Ask them to take on this job post officially.</div>'
        + input('first', 'Their first name. Ex: Dana', 'text', 40) + input('to', 'Their email. Ex: dana@example.org', 'email', 120)
        + '<textarea class="field" data-sj="note" maxlength="300" placeholder="Add a line from you (optional)" aria-label="Add a line from you (optional)">' + esc(v.note) + '</textarea>'
        + '<label class="sj-cc"><input type="checkbox" data-sj="cc"' + (v.cc ? ' checked' : '') + '><span>Let this person email me back if they have any questions. I understand my email will be put in the \u201ccc\u201d line.</span></label>'
        + '<button type="button" class="sj-link" data-sja="preview">See the email</button><div class="sj-pre" hidden></div>'
        + '<div class="sj-note">With no website, email or phone number, this job can\u2019t be posted.</div>'
        + '<div class="sj-err" role="alert" hidden></div>'
        + '<div class="sj-foot"><button type="button" class="cw-btn ghost form" data-sja="cancel">Cancel</button><button type="button" class="cw-btn solid form" data-sja="save">' + (post ? 'Save' : 'Post job') + '</button></div></div>';
    }
    function read() {
      card.querySelectorAll('[data-sj]').forEach(function (el) { v[el.getAttribute('data-sj')] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    }
    function preview() {
      var me = myName || 'Someone';
      var first = v.first || 'them', meFirst = me.split(/\s+/)[0] || me, what = [v.title || 'the job', v.org].filter(Boolean).join(', ');
      return 'To: ' + (v.to || 'their email') + (v.cc ? '\nCc: your email' : '') + '\nSubject: ' + me + ' suggests you take on the job post ' + (v.title || 'the job') + '\n\n'
        + 'Hello' + (v.first ? ' ' + v.first : '') + ',\n\n'
        + me + ' shared a job on 2Appear and would like you to take on this job post officially:\n\n' + what + '\n\n'
        + (v.note ? meFirst + '\u2019s note to you: \u201c' + v.note + '\u201d\n\n' : '')
        + 'If you say yes, the post becomes yours and your name appears as the job poster. ' + me + ' can no longer edit it.\n\n'
        + '[ Take it on ] (a button only ' + first + ' gets)\n\nIf this is not your job post, you can ignore this email.'
        + (v.cc ? ' Reply to this email if you have any questions for ' + meFirst + '.' : '') + '\n\nManage these types of notifications or reach out to support.';
    }
    function fail(text) {
      busy = false;
      var e = card.querySelector('.sj-err'), b = card.querySelector('[data-sja="save"]');
      if (e) { e.textContent = text; e.hidden = false; }
      if (b) { b.disabled = false; b.textContent = post ? 'Save' : 'Post job'; b.classList.remove('sj-wait'); }
    }
    function save(btn) {
      if (busy) return;
      read();
      if (!v.title) return fail(ERR.title);
      if (!v.link && !v.email && !v.phone) return fail(ERR.contact);
      if (!!v.first !== !!v.to) return fail(ERR.invite);
      busy = true; btn.disabled = true; btn.textContent = post ? 'Saving...' : 'Posting...'; btn.classList.add('sj-wait');
      card.querySelector('.sj-err').hidden = true;
      o.send('saveOpportunity', { shareAct: 'save', editId: post ? post.postId : '', shareTitle: v.title, shareOrg: v.org, shareLink: v.link, shareEmail: v.email, sharePhone: v.phone,
        inviteFirst: v.first, inviteEmail: v.to, inviteNote: v.note, inviteCc: v.cc ? '1' : '' }).then(function (j) {
        if (!j || !j.ok) return fail((j && ERR[j.error]) || (j && j.error === 'limit' ? 'You have posted a lot just now. Please try again in an hour.' : 'That did not save. Please try again.'));
        done(j);
      }).catch(function () { fail('That did not save. Please try again.'); });
    }
    function done(j) {
      card.innerHTML = '<div class="cwadd sj"><p class="cw-pq">' + (post ? 'Saved.' : 'Your job is posted.') + '</p>'
        + '<p><a class="cw-btn solid sm" href="' + (post && post.status === 'draft' ? '/work/?mine=' : '/work/#post-') + encodeURIComponent(j.postId) + '">View job</a></p>'
        + '<p class="cw-statement">Your name shows only to people you know, including those who share a group with you.</p>'
        + (j.invited ? '<p class="cw-statement">' + esc(v.first) + ' gets an email asking them to confirm.</p>' : '')
        + (j.inviteError ? '<p class="sj-err">' + esc(j.inviteError) + '</p>' : '') + '</div>';
      if (o.onDone) o.onDone();
      window.scrollTo(0, 0);
    }
    card.onclick = function (e) {
      var b = e.target.closest('[data-sja]');
      if (!b) return;
      var a = b.getAttribute('data-sja');
      if (a === 'cancel') o.onCancel();
      else if (a === 'save') save(b);
      else if (a === 'preview') {
        var p = card.querySelector('.sj-pre'); read();
        p.hidden = !p.hidden; p.textContent = p.hidden ? '' : preview(); b.textContent = p.hidden ? 'See the email' : 'Hide the email';
      }
    };
    card.oninput = function () { var p = card.querySelector('.sj-pre'); if (p && !p.hidden) { read(); p.textContent = preview(); } };
    draw();
  }
  function leave(card) { card.onclick = null; card.oninput = null; }
  window.CWShareJob = { mount: mount, leave: leave };
})();
