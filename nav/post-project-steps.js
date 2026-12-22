/* Copyright 2026 DayBalancer LLC. All rights reserved. hello@creating.works */
(function () {
  if (window.CWPostProjectSteps) return;
  var KINDS = ['Service', 'Project', 'Event', 'Community', 'Course', 'Product', 'Publication', 'Recording', 'Video', 'Visual art', 'Performance', 'Business or venture', 'Software or app', 'Cause or campaign', 'Other'];
  var HELP = ['Knowledge', 'Collaboration', 'Access', 'Feedback', 'Accountability', 'A resource', 'Funding', 'A workspace'];
  var ROLES = ['Feedback provider', 'Mentor', 'Apprentice', 'Accountability buddy', 'Volunteer', 'Board member', 'Partner', 'Cofounder', 'Collaborator', 'Advisor', 'Fundraiser', 'Speaker', 'Coach', 'Tutor', 'Resource provider', 'Intern', 'Funder'];
  var OPEN = ['Paid', 'Exchange', 'Pro bono'];
  function n(v) { return Array.isArray(v) ? v.length : 0; }
  window.CWPostProjectSteps = { steps: [
    { id: 'pkind', kind: 'Project', title: 'Kind of project', after: 'who', render: function (J, h) { return h.head('What kind of project is it?') + h.chips('pkind', KINDS.slice(1), true); }, check: function (J) { return J.pkind ? '' : 'Pick the kind of project.'; } },
    { id: 'phelp', kind: 'Project', title: 'Help you need', after: 'who', arrays: ['phelp'], render: function (J, h) { return h.head('What kind of help do you need? Pick as many as fit.') + h.chips('phelp', HELP) + h.area('phelpWho', 'Describe who could best help', 500); }, check: function (J) { return n(J.phelp) ? '' : 'Pick at least one kind of help.'; } },
    { id: 'proles', kind: 'Project', title: 'Roles in the project', after: 'who', arrays: ['proles'], render: function (J, h) { return h.head('Roles people could take (optional)') + h.chips('proles', ROLES); }, check: function () { return ''; } },
    { id: 'popen', kind: 'Project', title: 'Open to', after: 'who', arrays: ['popen'], render: function (J, h) { return h.head('What are you open to?') + h.chips('popen', OPEN) + h.input('pexchange', 'Exchange details', true, 'type="text" maxlength="200" placeholder="Ex: meals shared, garden space, skills trade"'); }, check: function (J) { return n(J.popen) ? '' : 'Pick what you are open to.'; } },
    { id: 'plimit', kind: 'Project', title: 'Limits', after: 'who', arrays: ['plimit'], render: function (J, h) { return h.head('Who can show interest') + h.chips('plimit', ['Only people who match']) + h.input('pcap', 'Most people who can show interest', true, 'type="text" inputmode="numeric" maxlength="4"'); }, check: function () { return ''; } },
    { id: 'soffer', kind: 'Service', title: 'What you offer', after: 'who', render: function (J, h) { return h.input('soffer', 'What you offer', false, 'type="text" maxlength="200" placeholder="Ex: Weekly one-hour tutoring sessions"') + h.input('swho', 'Who it helps', true, 'type="text" maxlength="200"'); }, check: function (J) { return String(J.soffer || '').trim() ? '' : 'Say what you offer.'; } },
    { id: 'spay', kind: 'Service', title: 'Pay', after: 'who', render: function (J, h) { return h.head('What do you ask in return?') + h.chips('spay', ['Paid', 'Not paid', 'Exchange'], true) + h.input('spayNote', 'Pay details', true, 'type="text" maxlength="200" placeholder="Ex: per visit, or trade for a skill"'); }, check: function (J) { return J.spay ? '' : 'Pick what you ask in return.'; } },
    { id: 'swhere', kind: 'Service', title: 'Where', after: 'who', render: function (J, h) { return h.chips('swhere', ['Online', 'In person'], true) + h.input('sarea', 'Area you cover', true, 'type="text" maxlength="200"'); }, check: function (J) { return J.swhere ? '' : 'Pick where you offer it.'; } },
    { id: 'sdetail', kind: 'Service', title: 'Details', after: 'who', render: function (J, h) { return h.area('sdetail', 'Add any detail', 1500); }, check: function () { return ''; } }
  ] };
})();
