  /* ================= round 9, answer 18: AI sessions and handovers inside each project (se.js). Options over v53
     (decisions/questions/P-005-design-round-9.md). The owner, to the Chief of Staff's recommendation (sessions and handovers live inside
     each project, not a tab and not a Team screen; each session an item on the project's timeline, its start saying what it set out to do
     and its end a handover card; the "At work now" row opening the project's sessions, newest first, with Handover needed and why;
     "Start the next session" in Needs you): "I agree with your recommendations". With it, two small rulings, drawn in A and B for the
     next layer: the phase pill keeps the current phase (no change), and the map's filter button hides while the map shows the plan ahead.
     The phone's hash, tokens joined by dots:
       p=now|A|B      now = v53 as it is; A = sessions as items on the timeline, and the project's session list from At work now;
                      B = lighter: no items, the tags as now, the session list from At work now with each handover card inside it
       tl|om          the project (the timeline; the operating model, a quiet project)
       proj           open that project's page (v53 opens the timeline on Now)
       to=<id>        then put that item at the fixed centre (A: start:c0, start:c1, start:c2, start:m9, ho:p9, ho:p10, ho:p11);
                      the sprint or milestone it sits in is opened first
       dy=<px>        then scroll by that much more
       work           then open the At-work-now row's sheet (A and B: the project's sessions)
       exp=<id>       B: in that sheet, open a session's handover card inside it (p9, p10, p11)
       ho=<id>        then open that handover in the record reader (A and B)
       ahead          then put v53's Ahead divider at the centre (the map shows the plan ahead: the filter button hides in A and B)
       needs          open the Needs-you tab; nyho then opens its "Start the next session" example
       home           stay on home
       tag            then tap the session tag on the row at the centre (v53's link bubble)
       light | dark   the theme (build.py's script)
     Elements carry data attributes (data-se, data-ses, data-seho, data-sexp, data-segoto; the row by .pp-work and .se-work), and checks
     find them by those, never by their words. Facts come from sessions/chief-of-staff/*.jsonl and docs/handoff/2026-11-1[3-4]-chief-of-staff-
     p005-*.md, on the mockup's clock (14 Nov 2026, 11:25 am CT); the README names each. Plain names are examples (no record holds one:
     records request item 15); context use is "not recorded" (item 9). ================= */
  var SE = (function () {
    var h = decodeURIComponent((location.hash || '').slice(1)).split('.'), o = { y: '', pid: '', proj: false, tag: false, to: '', dy: 0, work: false, exp: '', ho: '', ahead: false, needs: false, nyho: false, home: false };
    h.forEach(function (t) {
      if (/^p=/.test(t)) o.y = t.slice(2);
      else if (['tl', 'om'].indexOf(t) >= 0) o.pid = t;
      else if (t === 'proj') o.proj = true;
      else if (/^to=/.test(t)) o.to = t.slice(3);
      else if (/^dy=/.test(t)) o.dy = +t.slice(3) || 0;
      else if (t === 'work') o.work = true;
      else if (/^exp=/.test(t)) o.exp = t.slice(4);
      else if (/^ho=/.test(t)) o.ho = t.slice(3);
      else if (t === 'ahead') o.ahead = true;
      else if (t === 'needs') o.needs = true;
      else if (t === 'nyho') o.nyho = true;
      else if (t === 'home') o.home = true;
      else if (t === 'tag') o.tag = true;
    });
    if (['now', 'A', 'B'].indexOf(o.y) < 0) o.y = '';
    o.on = o.y === 'A' || o.y === 'B';
    if (o.on) document.documentElement.classList.add('se-on', 'se-' + o.y);
    return o;
  })();
  var SE_EX = ' <i class="pw-ex">example</i>';
  var SEI = {
    start: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.6v8.8L12.4 8z" fill="currentColor"/></svg>',
    ho: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10"/></svg>',
    chev: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>',
    ext: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- the sessions, from sessions/chief-of-staff/*.jsonl; times converted to Chicago time (UTC − 6) ---------- */
  /* plain names: examples, made from each session's "doing" line (v53's SessionName, its words brought into the glossary's: spec, spec review) */
  var SES = {
    c2: { id: 'session_01QBwHGL7cLBqyQ4o1BxNuyh', name: 'Following the second spec through its reviews', short: 'Spec reviews', day: '14 Nov', role: 'Chief of Staff, your lead AI assistant',
      state: 'work', since: 'since 7:52 am', began: '14 Nov, 7:52 am', at: '14 Nov 13:52', p: ['tl'],
      out: 'Check that your answers to stop card 4 were merged and the pipeline took them up; follow the new spec (S-011) through its spec reviews; file the rulings its second review raises.',
      doing: 'P-005: check #444 and the loop on stop card 4; follow S-011 through its plan reviews; file the rulings its round-2 review raises',
      from: ['p11', 'Started 1 h 47 min after handover part 11, from its start prompt'],
      took: ['3 h 33 min so far', '4 helpers, all reviewers, 8:59 to 9:31 am: 139,766 tokens', 'Its own tokens and how much of its context it has used: not recorded'],
      flag: 'ending with work open: the second spec waits on your stop-card answer' },
    c1: { id: 'session_01QBwHGKbJwQiq23S3G2JJet', name: 'The spec-number fix and stop card 4', short: 'Stop card 4 work', day: '13 Nov', role: 'Chief of Staff, your lead AI assistant',
      state: 'work', since: 'since 13 Nov, 5:20 pm', began: '13 Nov, 5:20 pm', at: '13 Nov 23:20', p: ['tl', 'om'], ho: 'p11',
      note: 'Handed the pipeline on at 6:05 am (handover part 11); goes on with the timeline’s design mockups only.',
      out: 'Step 2 of your ruling on the doubled spec number: fix the operating model’s rule so a new spec’s number counts every spec (S-038, released as 3.7.3); then stop card 4: bring the desk up to 3.7.3, fix what the spec reviewer is given, and write the card’s notes.',
      doing: 'Step 2 of the owner’s ruling on the doubled spec id (the fix in the operating model, S-038, merged as 3.7.3 in #58); then P-005 stop card 4: the desk’s update to 3.7.3, the plan reviewer’s pack, and the card’s notes',
      from: ['p10', 'Started 7 min after handover part 10'],
      here: { om: 'Here: the spec-number fix drafted, reviewed twice, built tests first and merged as 3.7.3 (PR #58); then two lessons (PR #59), 5:36 to 10:56 pm.' } },
    c0: { id: 'session_01QBwHGNJuJKMoanUDTkkWdq', name: 'Fixing the spec number, part 1', short: 'Numbering fix', day: '13 Nov', role: 'Chief of Staff, your lead AI assistant',
      state: 'ended', began: '13 Nov, 11:40 am', ended: '13 Nov, 5:13 pm', at: '13 Nov 17:40', p: ['tl'], ho: 'p10',
      out: 'Step 1 of your ruling on the doubled spec number: the one-line correction to the timeline’s spec (S-010), and the end line the session before it owed.',
      doing: 'Carrying out step 1 of the owner’s ruling on the doubled spec id (P-005-spec-id-fix): the one-line S-010 correction, and the previous session’s owed end line',
      from: ['p9', 'Started 4 min after handover part 9'] },
    m9: { id: 'session_01QBwHGMoYSdEKBnxSFVmAep', name: 'Putting the Design gate to you', short: 'Design gate', day: '13 Nov', role: 'Chief of Staff, your lead AI assistant',
      state: 'ended', began: '13 Nov, 9:20 am', ended: '13 Nov, 11:36 am', at: '13 Nov 15:20', p: ['tl', 'om'], ho: 'p9',
      out: 'Pick up from handover part 8: read the gate Critic’s view of the second Design-gate case, write notes on the gate card, and put the Design gate to you.',
      doing: 'Resuming the desk timeline work (P-005) from handoff part 8: the gate Critic’s view of case 2, notes on card dor-3, and putting the Design gate to the owner',
      from: ['p8', 'Started 30 min after the session before it ended'],
      here: { om: 'Here: four lessons from the timeline work written and merged (LL-050 to LL-053, PR #57), 10:00 to 11:22 am.' } },
    j7: { id: 'session_01QBwHGJaKPAWHLvefBrVkKb', name: 'The brief resubmitted, the gate case written', short: 'Gate case', day: '12 Nov', role: 'Chief of Staff, your lead AI assistant',
      state: 'ended', began: '12 Nov, 10:23 pm', ended: '13 Nov, 8:50 am', at: '13 Nov 04:23', p: ['tl'], ho: 'p8', hos: ['p7', 'p8'],
      out: 'Pick up from handover part 6: the brief’s failed readiness check, draft 6 of the plan with two dry runs, and resubmitting.',
      doing: 'Resuming the desk timeline work (P-005) from handoff part 6: the readiness check’s FAIL, draft 6 of the plan with two dry runs, and resubmitting',
      took: ['10 h 27 min', '14 helpers, all Critic reads: 830,366 tokens', 'Its own tokens and context: not recorded'] }
  };
  var SE_ORDER = { tl: ['c2', 'c1', 'c0', 'm9', 'j7'], om: ['c1', 'm9'] };
  var SE_PN = { tl: 'The timeline', om: 'The operating model' };

  /* ---------- the handovers, decoded in the card map's parts (docs/design/cards/, Sessions and handovers: handover); every line from
     the handoff named, in plain words; your answers quoted as you gave them ---------- */
  var SE_IDEA = 'One timeline of everything the AI team does, with what needs you first, so you clear it sooner than in sessions with the Chief of Staff today.';
  var SEH = {
    p11: { part: 11, s: 'c1', path: 'docs/handoff/2026-11-14-chief-of-staff-p005-11.md', when: '14 Nov, 6:05 am', at: '14 Nov 12:05',
      title: 'The spec-number fix built and taken, the stop card answered, the first mockup',
      means: 'Nothing failed. The spec-number fix is built in the operating model, and the desk now runs it, so a new spec can no longer get a number another spec holds. The timeline’s spec failed three spec reviews and reached its stop card. The main cause was what the spec reviewer was given, which never held the experiment files the spec cites, so you approved a fix to that too. You answered the card with a new spec, which resets the rounds and is not a strike. This session keeps working on the mockups. A new session takes the pipeline and everything else.',
      done: ['The spec-number fix: drafted, two spec reviews, approved by you, built tests first, merged in the operating model as 3.7.3. The desk now runs it.',
        'Stop card 4: the third spec review failed; Triage traced it to what the reviewer was given. Your answers filed for the spec writer (PR #443, PR #444).',
        'The first timeline mockup, from the desk’s real records of 13 and 14 November, up for your comments.'],
      doneS: 'The spec-number fix merged as 3.7.3; stop card 4 answered and filed; the first mockup',
      ruled: ['“Take 3.7.3 now (Recommended)”', '“Fix the pack (Recommended)”', '“criteria-wrong (Recommended)”: a new spec, rounds reset, no strike',
        'To the old spec’s six questions: “Second spec”, “2 hours”, “4 minutes”, “Keep the three”, “value/P-005/”, “Banner is enough”, each as recommended'],
      ruledS: '9 answers, each as recommended',
      open: ['Experiments E1 and E2 not yet run, and no reading of the desk’s code recorded: only a Chief of Staff session can supply them.',
        'Two test gaps in the spec-number fix; the template’s copy of the reviewer’s pack still to fix.', 'From part 9: the copying job’s spec, and M7’s wording.'],
      openS: 'E1 and E2 not run; the template’s reviewer pack; the copying job',
      next: 'Check #444 is merged and the pipeline took it up (a new spec, S-011, its rounds reset); then follow S-011 through up to three spec reviews, putting any ruling to you as a question first. Its start prompt is in the handover, ready to paste.',
      nextS: 'Check #444 took; follow S-011 through its spec reviews',
      started: 'You started it at 7:52 am, 1 h 47 min after this handover: “Following the second spec through its reviews”.', nextSes: 'c2',
      who: 'This session goes on with the timeline’s design mockups only; it touches no spec, status, decision, governance or pipeline file.',
      outlook: 'on', marks: ['fault'], outlook_line: 'Nothing failed: the stop’s main cause was what the reviewer was given, now fixed; the new spec starts with every answer in front of it.',
      took: ['12 h 45 min, 13 Nov 5:20 pm to 6:05 am (and on, for the mockups)', 'Helpers: the reviewer six times and the tools-builder once, about 450k tokens by the handover’s own count; its session lines record no helper', 'Its own tokens and how much of its context it used: not recorded'],
      tookS: '12 h 45 min · 7 helpers, about 450k tokens · context not recorded',
      codes: 'session_01QBwHGKbJwQiq23S3G2JJet · part 11 · Personal-Org-Operating-Model #58, #59 · #443 · #444 · L-0052, L-0053 · LL-054' },
    p10: { part: 10, s: 'c0', path: 'docs/handoff/2026-11-13-chief-of-staff-p005-10.md', when: '13 Nov, 5:13 pm', at: '13 Nov 23:13',
      title: 'The spec number fixed, the pipeline back on',
      means: 'The doubled spec number is fixed. The timeline work now has its own number, S-010, and the pipeline is running again. Because only the pipeline’s scheduler may write the file that holds the number, you made that one-line change yourself. Since the restart the spec writer has drafted the first spec, and its spec review sent it back with findings: the pipeline working as normal. The lasting fix, so the pipeline can never hand out a number already taken, is not started.',
      done: ['Checked that no spec named S-010 existed anywhere.', 'You made the one-line change yourself (PR #433) and turned the pipeline back on; your ruling recorded in PR #434.',
        'Since the restart: the spec writer drafted the first spec (S-010), and its spec review sent it back with findings.'],
      doneS: 'The number fixed by your one-line change; the pipeline back on; the first spec drafted',
      ruled: ['“You edit it (Recommended)”: you change the line yourself, not the Chief of Staff under an exemption'], ruledS: '1 answer, as recommended',
      open: ['The lasting fix, so the pipeline can never hand out a number already taken: separate work in the operating model.',
        'S-010 back with the spec writer; some findings may need your rulings.', 'From part 9: the copying job’s spec, and M7’s wording.'],
      openS: 'The lasting fix; S-010’s findings; the copying job',
      next: 'Step 2 of your ruling, in a fresh session: fix the operating model’s rule so a new spec’s number counts every spec file, with its own spec, reviews and your approval.',
      nextS: 'Fix the numbering rule in the operating model',
      started: 'You started it at 5:20 pm, 7 min after this handover: “The spec-number fix and stop card 4”.', nextSes: 'c1',
      outlook: 'on', marks: ['fault'], outlook_line: 'The number clash is fixed and the timeline’s first spec is under review; the rule that caused it is still to fix.',
      took: ['5 h 33 min, 11:40 am to 5:13 pm', 'No helpers', 'Its own tokens and context: not recorded'], tookS: '5 h 33 min · no helpers · context not recorded',
      codes: 'session_01QBwHGNJuJKMoanUDTkkWdq · part 10 · #433 · #434 · decisions/questions/P-005-spec-id-author.md' },
    p9: { part: 9, s: 'm9', path: 'docs/handoff/2026-11-13-chief-of-staff-p005-9.md', when: '13 Nov, 11:36 am', at: '13 Nov 17:36',
      title: 'The Design gate passed, a spec number given twice, the pipeline paused',
      means: 'The timeline work passed its Design gate: you ruled proceed, and it is now in Design. Straight after, the pipeline gave its first spec a number another spec already holds, so you chose to pause the pipeline until that is fixed. While it is paused nothing on the desk moves by itself.',
      done: ['Read the gate Critic’s view of the second case: proceed. Notes on the gate card, recommending proceed.', 'Your ruling recorded and merged (PR #428); Design started.',
        'Found the doubled number: the new spec was given S-009, already held by the card fix’s spec.', 'Four lessons filed in the operating model (LL-050 to LL-053, PR #57).'],
      doneS: 'The Design gate ruled; the doubled number found; four lessons filed',
      ruled: ['“Proceed (Recommended)”: the Design gate', '“Pause the loop (Recommended)”: the pipeline paused until the number is fixed'], ruledS: '2 answers, each as recommended',
      open: ['Who fixes the number, then turning the pipeline back on.', 'The copying job’s spec in the operating model; M7’s wording.'],
      openS: 'Who fixes the number; the copying job; M7’s wording',
      next: 'Once the number is settled and the pipeline is back on, watch the spec writer start the timeline’s first spec under its new number.',
      nextS: 'Settle the number; watch the first spec start',
      started: 'You started it at 11:40 am, 4 min after this handover: “Fixing the spec number, part 1”.', nextSes: 'c0',
      outlook: 'on', marks: ['fault'], outlook_line: 'Design has started on the plan as approved; the pipeline waits on a numbering fault, not on the idea.',
      took: ['2 h 16 min, 9:20 to 11:36 am', 'No helpers', 'Its own tokens and context: not recorded'], tookS: '2 h 16 min · no helpers · context not recorded',
      codes: 'session_01QBwHGMoYSdEKBnxSFVmAep · part 9 · #428 · decisions/questions/P-005-spec-id-clash.md · Personal-Org-Operating-Model #57' }
  };
  var SE_HOPATH = { p7: 'docs/handoff/2026-11-13-chief-of-staff-p005-7.md', p8: 'docs/handoff/2026-11-13-chief-of-staff-p005-8.md' };
  Object.keys(SEH).forEach(function (k) { SE_HOPATH[k] = SEH[k].path; });

  /* the items on each list: [item id, the sprint it sits in (by name), its time on the records' clock (UTC)] */
  var SE_ITEMS = {
    tl: [['start:j7', null], ['start:m9', 'The brief', '13 Nov 15:20'], ['ho:p9', 'The brief', '13 Nov 17:36'],
      ['start:c0', 'Spec S-010', '13 Nov 17:40'], ['ho:p10', 'Spec S-010', '13 Nov 23:13'], ['start:c1', 'Spec S-010', '13 Nov 23:20'],
      ['ho:p11', 'Spec S-010', '14 Nov 12:05'], ['start:c2', 'Spec S-011', '14 Nov 13:52']],
    om: [['start:m9', 0, '13 Nov 9:20 am'], ['ho:p9', 0, '13 Nov 11:36 am'], ['start:c1', 0, '13 Nov 5:20 pm'], ['ho:p11', 0, '14 Nov 6:05 am']]
  };
  var SE_FOLD = { 'The brief': ['it:0:7', 'sp:0:7:0'], 'Spec S-010': ['it:2:1', 'sp:2:1:0'], 'Spec S-011': ['it:2:1', 'sp:2:1:1'] };

  function seMin(s) { /* '13 Nov 21:44' or '13 Nov 9:20 am' to minutes */
    var m = /^(\d+) \w+ (\d+):(\d+)(?: (am|pm))?$/.exec(s || ''); if (!m) return NaN;
    var h = +m[2]; if (m[4]) { if (m[4] === 'pm' && h < 12) h += 12; if (m[4] === 'am' && h === 12) h = 0; }
    return +m[1] * 1440 + h * 60 + +m[3];
  }
  function seURL(s) { return 'https://claude.ai/code/' + SES[s].id; }
  function seOpen(s, label) { return '<a class="ss-open se-claude" href="' + seURL(s) + '" target="_blank" rel="noopener">' + (label || 'Open in Claude') + SEI.ext + '</a>'; }
  function seFlag(s) { var x = SES[s]; return x.flag ? '<div class="sn-hrow se-flag">' + SN_TAG + '<span>' + esc(x.flag) + SE_EX + '</span></div>' : ''; }

  /* ---------- the handover card, short (a list item in A; inside the session list in B) and whole (in the record reader) ---------- */
  function seHoShort(id, inList) {   /* inList: inside the session list (B), where the row has its own Open in Claude */
    var h = SEH[id], s = SES[h.s];
    return '<div class="se-hocard" data-seho="' + id + '">' +
      '<div class="se-hohd">' + (inList ? '<span class="se-hokd">Handover · ' + esc(h.when) + '</span>' : '') + '<span class="dc-pills">' + dcPill(h.outlook) + dcMarks(h.marks) + '</span></div>' +
      '<div class="se-hot">' + esc(h.title) + ' <span class="pw-code">part ' + h.part + '</span></div>' +
      '<div class="se-dl">' + [['Got done', h.doneS], ['You ruled', h.ruledS], ['Still open', h.openS], ['Next starts with', h.nextS], ['It took', h.tookS]].map(function (x) {
        return '<p><b>' + x[0] + '</b> ' + esc(x[1]) + '</p>'; }).join('') + '</div>' +
      '<div class="se-acts"><button type="button" class="se-btn" data-grpath="' + esc(h.path) + '">Read the handover' + SEI.chev + '</button>' + (inList ? '' : seOpen(h.s)) + '</div></div>';
  }
  function seHoWhole(id) {
    var h = SEH[id], s = SES[h.s], c = { outlook: h.outlook, marks: h.marks };
    var b = '<div class="dc-card se-whole" data-sehowhole="' + id + '">' +
      dcPart(c, 'idea', 'The idea', '<p>' + esc(SE_IDEA) + '</p>') +
      dcPart(c, 'done', 'What got done', dcUl(h.done, 'yes')) +
      dcPart(c, 'ruled', 'What you ruled', dcUl(h.ruled, 'dot')) +
      dcPart(c, 'open', 'Still open', dcUl(h.open, 'no')) +
      dcPart(c, 'next', 'The next session starts with', '<p>' + esc(h.next) + '</p><p class="se-started">' + esc(h.started) + '</p>' + (h.who ? '<p>' + esc(h.who) + '</p>' : '')) +
      dcPart(c, 'heading', 'Heading', '<p>' + esc(TL_HEAD) + '</p>') +
      dcPart(c, 'outlook', 'Outlook', '<div class="dc-outl"><span class="dc-pills">' + dcPill(h.outlook) + dcMarks(h.marks) + '</span><p>' + esc(h.outlook_line) + '</p></div>') +
      dcPart(c, 'took', 'What it took', dcUl(h.took, 'roll')) +
      '<p class="dc-codes pw-code">' + esc(h.codes) + '</p></div>';
    return '<article class="gr-read se-read"><div class="gr-kd">' + GRI.doc + 'Handover · part ' + h.part + '</div><h1 class="gr-h">' + esc(h.title) + '</h1>' +
      '<p class="gr-code pw-code">' + esc(h.path) + ' · the Chief of Staff · ' + esc(h.when) + '</p>' +
      '<p class="se-rby">Written by “' + esc(s.name) + '”' + SE_EX + ' as it handed over.</p>' +
      '<p class="gr-open">' + esc(h.means) + '</p>' + b + '<div class="se-acts se-racts">' + seOpen(h.s, 'Open the session in Claude') + '</div>' + grFoot() + '</article>';
  }
  function seRead(id, from) { return grOpenPage(seHoWhole(id), SEH[id].title, 'gr-reader se-reader', from ? grBackLabel(from) : 'Back'); }
  if (SE.on) { var _grReadSe = grRead; grRead = function (k, path, from) {
    for (var id in SEH) if (SEH[id].path === path) return seRead(id, from);
    return _grReadSe.apply(this, arguments); }; }

  /* ---------- the items on the list (A) ---------- */
  function seStartItem(sid, pid) {
    var s = SES[sid], t = s.at, ct = s.began.replace(/^\d+ \w+, /, '');
    return '<div class="se-row se-start" data-se="start:' + sid + '" role="button" tabindex="0" aria-label="A session starts: ' + esc(s.name) + '">' +
      '<span class="v13ico se-ic">' + SEI.start + '</span><div class="tx"><div class="se-meta">Session starts · ' + esc(ct) + ' · Chief of Staff</div>' +
      '<div class="se-t">' + esc(s.name) + SE_EX + '</div>' +
      '<p class="se-l"><b>Set out to:</b> ' + esc(s.out) + '</p>' +
      (s.here && s.here[pid] ? '<p class="se-l">' + esc(s.here[pid]) + '</p>' : '') +
      (s.from ? '<p class="se-sm">' + esc(s.from[1]) + ' · helpers as needed, a handover when it ends</p>' : '') +
      '<p class="se-sm pw-code">' + esc(s.id) + '</p></div></div>';
  }
  function seHoItem(id, pid) {
    var h = SEH[id], s = SES[h.s];
    return '<div class="se-row se-hoit" data-se="ho:' + id + '"><span class="v13ico se-ic ho">' + SEI.ho + '</span><div class="tx">' +
      '<div class="se-meta">Handover · ' + esc(h.when.replace(/^\d+ \w+, /, '')) + ' · ' + esc(s.name) + '</div>' + seHoShort(id, false) +
      (pid === 'om' && s.here && s.here.om ? '<p class="se-sm">This session’s work here was one part; the handover covers all of it.</p>' : '') + '</div></div>';
  }
  function seItemHTML(it, pid) { var p = it.split(':'); return p[0] === 'start' ? seStartItem(p[1], pid) : seHoItem(p[1], pid); }

  /* the timeline's rows name their event by data-ndk ("sprint|title"); the k-th row of a title is the k-th event of that title */
  function seRowTimes(body, spName) {
    var plan = PLANS.tl || [], evs = null;
    plan.forEach(function (ph) { (ph.items || []).forEach(function (it) { (it.sprints || []).forEach(function (sp) { if (sp.name === spName) evs = sp.events; }); }); });
    if (!evs) return [];
    var seen = {}, out = [];
    [].forEach.call(body.children, function (c) {
      var nd = c.dataset && c.dataset.ndk; if (!nd || !c.classList.contains('v13ev')) return; var p = nd.split('|'); if (p[0] !== spName) return;
      var title = p.slice(1).join('|'), n = seen[title] = (seen[title] || 0) + 1, k = 0, t = null;
      evs.forEach(function (x) { if (x.title === title && ++k === n) t = x.t; });
      if (t && t !== 'planned') out.push({ el: c, m: seMin(t) });
    });
    return out;
  }
  function seApplyTl() {
    var L = document.getElementById('v13list'); if (!L) return;
    SE_ITEMS.tl.forEach(function (it) {
      if (!it[1] || L.querySelector('[data-se="' + it[0] + '"]')) return;
      var fold = SE_FOLD[it[1]], g = L.querySelector('button.v13gr[data-v13fold="' + fold[1] + '"]'), sp = g && g.parentElement, body = sp && sp.querySelector(':scope > .v13body');
      if (!body) return;
      var rows = seRowTimes(body, it[1]); if (!rows.length) return;
      var m = seMin(it[2]), after = null; rows.forEach(function (r) { if (r.m <= m) after = r.el; });
      /* keep this item after any of ours that come earlier at the same place */
      var html = seItemHTML(it[0], 'tl'), tmp = document.createElement('div'); tmp.innerHTML = html; var el = tmp.firstChild; el.dataset.sem = m;
      var ref = after ? after.nextSibling : rows[0].el;
      while (ref && ref.dataset && ref.dataset.sem && +ref.dataset.sem <= m) ref = ref.nextSibling;
      body.insertBefore(el, ref);
    });
  }
  function seApplyOm() {
    var L = document.querySelector('#v13list .qp-list'); if (!L || typeof NPD === 'undefined' || !NPD.om) return;
    var evs = [].slice.call(L.querySelectorAll(':scope > .qp-ev')), d = NPD.om.ev; if (evs.length !== d.length) return;
    SE_ITEMS.om.forEach(function (it) {
      if (L.querySelector('[data-se="' + it[0] + '"]')) return;
      var m = seMin(it[2]), after = null; evs.forEach(function (e, i) { if (seMin(d[i].d + ' ' + d[i].t) <= m) after = e; });
      var tmp = document.createElement('div'); tmp.innerHTML = seItemHTML(it[0], 'om'); var el = tmp.firstChild; el.dataset.sem = m;
      var ref = after ? after.nextSibling : evs[0];
      while (ref && ref.dataset && ref.dataset.sem && +ref.dataset.sem <= m) ref = ref.nextSibling;
      if (/^14 Nov/.test(it[2]) && !L.querySelector('.se-day')) { var dd = document.createElement('div'); dd.className = 'qp-day se-day'; dd.textContent = '14 Nov'; L.insertBefore(dd, ref); }
      L.insertBefore(el, ref);
    });
  }

  /* ---------- the At-work-now row on a quiet project (A and B): who is at work here, and its sheet ---------- */
  function seOmWork() {
    var L = document.querySelector('#v13list .qp-list'); if (!L || L.querySelector('.se-work')) return; var end = L.querySelector(':scope > .qp-end'); if (!end) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pp-work se-work se-idle'; b.dataset.sework = 'om'; b.dataset.sn = '1';
    b.innerHTML = '<span class="d" aria-hidden="true"></span><span class="t"><b>At work now · no AI session here</b><small>The last: “' + esc(SES.c1.name) + '”, at work on the timeline’s mockups since handing over at 6:05 am · all sessions here</small></span>';
    end.insertAdjacentElement('afterend', b);
  }
  /* the timeline's row: v53's, with a line that it opens every session on this project */
  function seTlWork() {
    var w = document.querySelector('#v13list .pp-work:not(.se-work)'); if (!w || w.dataset.se || !w.dataset.sn) return; w.dataset.se = '1'; w.dataset.sework = 'tl';
    var sm = w.querySelector('small'); if (sm) sm.innerHTML = 'The Chief of Staff · since 7:52 am · 2 sessions at work here · all sessions on this project';
  }

  /* ---------- the project's sessions, newest first (the At-work-now sheet, A and B) ---------- */
  function seSesRow(sid, pid) {
    var s = SES[sid], work = s.state === 'work', elsewhere = pid === 'om' && work;
    var st = work ? (elsewhere ? 'At work, not here: on the timeline’s design mockups · ' + s.since : 'At work · ' + s.since) : 'Ended ' + s.ended + ' · began ' + s.began;
    var hos = s.hos || (s.ho ? [s.ho] : []);
    var h = '<li class="se-s ' + (work ? 'work' : 'ended') + '" data-ses="' + sid + '"><div class="se-st"><span class="se-dot ' + (work && !elsewhere ? 'work' : '') + '" aria-hidden="true"></span>' + esc(st) + '</div>' +
      '<div class="se-n">' + esc(s.name) + SE_EX + '</div><div class="se-r">' + esc(s.role) + '</div>' + (pid === 'tl' && sid === 'c2' ? seFlag(sid) : '') +
      (s.note ? '<p class="se-note">' + esc(s.note) + '</p>' : '') +
      '<p class="se-out"><b>Set out to:</b> ' + esc(s.out) + '</p>' +
      (s.here && s.here[pid] ? '<p class="se-out">' + esc(s.here[pid]) + '</p>' : '') +
      (s.took ? '<p class="se-took"><b>What it took:</b> ' + esc(s.took.join(' · ')) + '</p>' : hos.length && SEH[hos[0]] ? '<p class="se-took"><b>What it took:</b> ' + esc(SEH[hos[0]].tookS) + '</p>' : '');
    h += '<div class="se-acts">';
    if (SE.y === 'B') hos.forEach(function (k) { if (SEH[k]) h += '<button type="button" class="se-btn" data-sexp="' + k + '" aria-expanded="false">Its handover, part ' + SEH[k].part + SEI.chev + '</button>'; });
    hos.forEach(function (k) { if (SE.y !== 'B' || !SEH[k]) h += '<button type="button" class="se-btn" data-grpath="' + esc(SE_HOPATH[k]) + '">Read handover part ' + k.slice(1) + SEI.chev + '</button>'; });
    if (SE.y === 'A' && sid !== 'j7') h += '<button type="button" class="se-btn" data-segoto="start:' + sid + '">On this page' + SEI.chev + '</button>';
    h += seOpen(sid) + '</div>';
    if (SE.y === 'B') hos.forEach(function (k) { if (SEH[k]) h += '<div class="se-in" data-sein="' + k + '" hidden>' + seHoShort(k, true) + '</div>'; });
    return h + '<p class="se-code pw-code">' + esc(s.id) + '</p></li>';
  }
  function seList(pid) {
    var ids = SE_ORDER[pid], nWork = ids.filter(function (k) { return SES[k].state === 'work' && pid === 'tl'; }).length;
    var head = pid === 'tl' ? '<h2>The timeline’s AI sessions</h2><p class="pp-by">' + nWork + ' at work now · newest first · as of 11:25 am. Each is a Claude conversation; its name is made from what it set out to do.</p>'
      : '<h2>The operating model’s AI sessions</h2><p class="pp-by">None at work here now · newest first · as of 11:25 am. Two sessions of the timeline work did a part of their work here.</p>';
    var h = '<div class="kd" data-ppk="work" data-se="list">At work now · all sessions</div>' + head + '<ol class="se-list">' + ids.map(function (k) { return seSesRow(k, pid); }).join('') + '</ol>';
    if (pid === 'tl') h += '<p class="se-more">4 earlier sessions on the timeline, 10 to 12 Nov, each with its handover (parts 1 to 6).</p>' +
      '<h3>The pipeline</h3><p class="se-pipe"><b>Stopped</b> · its last step: Triage traced the third spec-review failure, 9:36 to 9:42 am; then stop card 5. It runs on GitHub on its own: a log, not a conversation.</p>';
    h += '<h3>Handover needed</h3><p class="se-pipe">' + (pid === 'tl' ? 'No session here has ended with work open: nothing waits on you to start the next one. The tag on the session at work is an example: no record carries the flag yet.' : 'No session here has ended with work open.') + '</p>';
    h += '<h3>Records</h3><p class="rec-l">' + ids.map(function (k) { return 'sessions/chief-of-staff/' + SES[k].id + '.jsonl'; }).join('<br>') + '<br>' +
      ids.map(function (k) { return (SES[k].hos || [SES[k].ho]).filter(Boolean).map(function (x) { return SE_HOPATH[x]; }).join('<br>'); }).filter(Boolean).join('<br>') +
      (pid === 'tl' ? '<br>dispatch-log/2026-11.jsonl' : '') + '</p>';
    return h;
  }
  if (SE.on) { ppWork = function () { return seList('tl'); }; }
  function seOpenList(pid, hi) {
    ppSheet(seList(pid)); var sh = document.querySelector('.pp-sheet'); if (!sh) return;
    sh.dataset.se = 'list:' + pid; sh.setAttribute('data-grlabel', 'Sessions');
    if (hi) { var r = sh.querySelector('[data-ses="' + hi + '"]'); if (r) { r.classList.add('se-hi'); setTimeout(function () { r.scrollIntoView({ block: 'center' }); }, 300); } }
  }

  /* ---------- Needs you: "Start the next session" (v48's example, Model-Lab, counted nowhere), its sheet decoded as a handover card (A) ---------- */
  if (SE.y === 'A' && typeof DCC !== 'undefined' && DCC.session) {
    /* v51 dresses v48's sheet with the card map's "handover needed" card; A gives it the handover's parts (all EXAMPLE, as v48's sheet is) */
    var c0s = DCC.session;
    DCC.session = { kind: c0s.kind, form: c0s.form, tag: 'EXAMPLE', short: c0s.short, yield: c0s.yield, title: c0s.title, when: c0s.when,
      established: ['Writing up the lab’s overnight merges: four pull requests merged overnight.', 'Why a handover: its conversation was nearly full, so it ended with work open and wrote its handover.'],
      open: ['The lab’s results page, not yet checked against the new runs.'],
      ruled: ['Nothing this session.'],
      next: 'The next session starts with the handover: check the lab’s results page against the new runs, then put the summary to you. On the desk this row counts in Needs you only once a session has really ended with work open; no record holds one today, so this one counts nowhere.',
      took: ['16 h 10 min, 13 Nov 6:40 pm to 14 Nov 10:50 am', 'Helpers: not recorded', 'Its context: nearly full, the reason it handed over; the figure is not recorded'], codes: 'EXAMPLE' };
  }
  if (SE.on) { var _dcCardSe = dcCard; dcCard = function (c, o) {
    var h = _dcCardSe.apply(this, arguments); if (!c || !c.ruled) return h;
    var part = dcPart(c, 'ruled', 'What you ruled', dcUl(c.ruled, 'dot')), at = h.indexOf('<section class="dc-part" data-dcp="next"');
    return at < 0 ? h : h.slice(0, at) + part + h.slice(at); }; }

  /* ---------- names in the glossary's words (A and B): v53's examples said "plan" for the spec ---------- */
  if (SE.on && typeof SN !== 'undefined') {
    SN.c2.name = SES.c2.name; SN.c2.short = SES.c2.short; SN.c2.handover = SES.c2.flag; SN.c1.name = SES.c1.name; SN.c0.name = SES.c0.name;
  }

  /* ---------- clicks ---------- */
  if (SE.on) window.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('.se-claude')) { e.stopImmediatePropagation(); return; }
    var w = t.closest('[data-sework]'); if (w) { e.preventDefault(); e.stopImmediatePropagation(); seOpenList(w.dataset.sework); return; }
    var x = t.closest('[data-sexp]'); if (x) { e.stopImmediatePropagation(); var li = x.closest('li'), box = li && li.querySelector('[data-sein="' + x.dataset.sexp + '"]'); if (!box) return;
      var open = box.hidden; box.hidden = !open; x.setAttribute('aria-expanded', String(open)); return; }
    var g = t.closest('[data-segoto]'); if (g) { e.stopImmediatePropagation(); ppClose(); var id = g.dataset.segoto; setTimeout(function () { seGo(id); }, REDUCED ? 0 : 280); return; }
    if (t.closest('[data-grpath]')) return;   /* v49's reader takes it */
    var st = t.closest('.se-row.se-start'); if (st) { e.stopImmediatePropagation(); var pid = (typeof state !== 'undefined' && state.proj) || 'tl'; seOpenList(SE_ORDER[pid] ? pid : 'tl', st.dataset.se.split(':')[1]); return; }
    var hc = t.closest('.se-row.se-hoit'); if (hc) { e.stopImmediatePropagation(); seRead(hc.dataset.se.split(':')[1], null); return; }
  }, true);
  if (SE.on) document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.se-row.se-start')) { e.preventDefault(); e.target.click(); } });

  /* ---------- the filter button hides while the map card shows the plan ahead (answer 18; v53's PlanAheadMap sets html.ah-mapon) ---------- */
  function seFilter() {
    if (!SE.on) return; var on = document.documentElement.classList.contains('ah-mapon');
    if (on) { var pn = document.querySelector('.fh-panel'); if (pn) pn.remove(); }
    var b = document.querySelector('#v13band .fh-fbtn'); if (b) { b.setAttribute('aria-hidden', String(on)); b.tabIndex = on ? -1 : 0; }
  }

  function seApply() { if (!SE.on || typeof state === 'undefined' || state.view !== 'proj') return;
    if (state.proj === 'tl') { seTlWork(); if (SE.y === 'A') seApplyTl(); }
    if (state.proj === 'om') { seOmWork(); if (SE.y === 'A') seApplyOm(); } }
  if (SE.on) {
    var seObs = new MutationObserver(function () { if (!seObs.raf) seObs.raf = requestAnimationFrame(function () { seObs.raf = 0; try { seApply(); seFilter(); } catch (err) { console.error(err); } }); });
    seObs.observe(document.body, { childList: true, subtree: true });
    new MutationObserver(seFilter).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- going to an item: open its milestone and sprint, then centre it ---------- */
  function seGo(id) {
    var it = (SE_ITEMS[(typeof state !== 'undefined' && state.proj) || 'tl'] || []).filter(function (x) { return x[0] === id; })[0];
    var steps = it && it[1] && SE_FOLD[it[1]] ? SE_FOLD[it[1]].slice() : [];
    (function next() {
      var el = document.querySelector('#v13list [data-se="' + id + '"]');
      if (el && el.offsetParent) { r8Centre(el, false);   /* again once the sprint has finished opening */
        [500, 1100].forEach(function (t) { setTimeout(function () { var e2 = document.querySelector('#v13list [data-se="' + id + '"]'); if (e2) r8Centre(e2, false); }, REDUCED ? t / 3 : t); }); return; }
      var k = steps.shift(); if (!k) return;
      var b = document.querySelector('#v13list button.v13gr[data-v13fold="' + k + '"]');
      if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
      setTimeout(next, REDUCED ? 250 : 650);
    })();
  }

  /* ---------- the phone's set-up, from the hash ---------- */
  (function () {
    if (!SE.y) return; var t0 = Date.now();
    (function boot() {
      var ready = document.querySelector('#view .sg-row[data-sgp]') && document.getElementById('tabbar') && document.querySelector('#view .pr-list .pr-row[data-pw]') && document.querySelector('#view .pr-list .gr-prrow') && document.querySelector('.ny-badge');
      if (!ready && Date.now() - t0 < 6000) { setTimeout(boot, 120); return; }
      if (SE.needs) { setTimeout(function () { var nb = document.querySelector('#tabbar [data-tab="needs"]'); if (nb) nb.click();
        if (SE.nyho) setTimeout(function () { var o = document.querySelector('[data-nyopen="session"]'); if (o) { o.scrollIntoView({ block: 'center' }); o.click(); } }, 900); }, 400); return; }
      if (SE.home || !SE.proj) return;
      var r = document.querySelector('.sg-row[data-sgp="' + (SE.pid || 'tl') + '"]'); if (r) r.click();
      setTimeout(function () {
        if (SE.to) seGo(SE.to);
        if (SE.ahead) { var d = document.querySelector('#v13list > .ah > .ah-div'); if (d) r8Centre(d, false); }
        setTimeout(function () {
          if (SE.dy) window.scrollBy(0, SE.dy);
          setTimeout(function () { if (typeof ctSoon === 'function') ctSoon();
            if (SE.work) { var w = document.querySelector('#v13list [data-sework], #v13list .pp-work'); if (w) w.click();
              if (SE.exp) setTimeout(function () { var x = document.querySelector('.pp-sheet [data-sexp="' + SE.exp + '"]'); if (x) { x.click(); var cd = document.querySelector('.pp-sheet [data-sein="' + SE.exp + '"]'); (cd || x).scrollIntoView({ block: 'center' }); } }, 600); }
            if (SE.ho) setTimeout(function () { seRead(SE.ho, null); }, 200);
            if (SE.tag) { var tr = document.querySelector('#v13list .v13ev.ct-on .ss-q') || document.querySelector('#v13list .v13ev .ss-q.ss-claude'); if (tr) { tr.click(); setTimeout(function () { var bb = document.querySelector('.ss-bub'); if (bb) { var r = bb.getBoundingClientRect(); window.scrollBy(0, r.bottom - (window.innerHeight - 110)); } }, 400); } }
          }, 300);
        }, SE.to ? 2600 : 300);
      }, REDUCED ? 1100 : 2600);
    })();
  })();
  window.__se = { go: seGo, read: seRead, list: seOpenList, SE: SE };
