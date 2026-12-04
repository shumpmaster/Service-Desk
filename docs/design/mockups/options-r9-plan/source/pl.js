  /* ================= round 9, answer 14: the Plan tab, each project's own plan (pl.js). Options over v52
     (decisions/questions/P-005-design-round-9.md, answer 14: "Project specific plans"). The job, from
     docs/design/audit-2026-11-27-v46-screens.md screen 4: "What is coming, in what order, and roughly when?"
     The phone's hash, tokens joined by dots:
       p=now|A|B|C    now = v52 as it is (the Plan tab does nothing); A = what's ahead, as a list; B = the plan as a story
                      first, then a shorter list; C = a phase strip with the list of one phase under it
       tl|wd|ml|om|pf the project whose plan opens (the timeline, the widget, Model-Lab, operating model, portfolio)
       proj           open that project's page first (as it is: then the Plan tab is tapped, and nothing happens)
       open           open the Plan tab on load
       ms=<id>        then open that milestone's card (M6, M7, M5 ...); gate=<name> a gate's sheet
       order | ask | pick   then open Change the order, Ask for a milestone, or the project chooser
       ex             fill EXAMPLE rough finishes (no record holds an estimate for these projects)
       light | dark   the theme (build.py's script)
     Elements carry data attributes (data-pl, data-plms, data-plgate, data-plpick, data-plorder, data-plask, data-plph,
     data-plstd), and checks find them by those, never by their words. Every fact comes from a record named in its recs or
     in the options page's README; EXAMPLE marks what no record says. ================= */
  var PL = (function () {
    var h = decodeURIComponent((location.hash || '').slice(1)).split('.'), o = { y: '', pid: '', proj: false, open: false, ms: '', gate: '', then: '', ex: false };
    h.forEach(function (t) {
      if (/^p=/.test(t)) o.y = t.slice(2);
      else if (['tl', 'wd', 'ml', 'om', 'pf'].indexOf(t) >= 0) o.pid = t;
      else if (t === 'proj') o.proj = true;
      else if (t === 'open') o.open = true;
      else if (/^ms=/.test(t)) o.ms = t.slice(3);
      else if (/^gate=/.test(t)) o.gate = t.slice(5).replace(/_/g, ' ');
      else if (['order', 'ask', 'pick'].indexOf(t) >= 0) o.then = t;
      else if (t === 'ex') o.ex = true;
    });
    if (['now', 'A', 'B', 'C'].indexOf(o.y) < 0) o.y = '';
    o.on = o.y && o.y !== 'now'; o.isOpen = false; o.cur = o.pid || 'tl'; o.phase = -1; o.order = null;
    if (o.on) document.documentElement.classList.add('pl-on', 'pl-' + o.y);
    return o;
  })();
  var PL_EX = ' <i class="pw-ex">example</i>';

  /* ---------- the plans, from the records, on the mockup's clock (14 Nov 2026, 11:25 am CT) ---------- */
  var PL_TODAY = '14 Nov';
  var PLD = {
    tl: {
      name: 'The timeline', code: 'Service-Desk · P-005',
      stands: { dot: 'wait', line: 'Design · the records spec stopped · your call', outlook: 'on', marks: ['fault'],
        ol: 'The idea has held through Design so far; both stops came from the team’s own files and one rule’s wording.',
        waits: ['Stop card 5 waits on you: what happens to the records spec?', 's:Stop card 5'] },
      order: 'In the plan’s own order (docs/projects/P-005.md, section 3). You have not changed it from the desk.',
      est: 'No rough finish yet: your Chief of Staff has made no estimate for the timeline’s milestones. The only estimates on record are the desk’s own, of 19 October.',
      phases: [
        { name: 'Discovery', st: 'done', note: 'Passed 13 Nov', what: 'Finding out whether the timeline is worth building.', std: { n: 8, done: 3, line: '8 standard steps, 3 shown reached on record' }, items: [] },
        { gate: 'Design gate', st: 'done', note: 'You said proceed · 13 Nov, 10:10 am, after one hold' },
        { name: 'Design', st: 'now', note: 'Now', what: 'Proving the records can carry the timeline, and writing the plan Build follows.',
          items: ['M6'], std: { n: 6, done: 1, line: '6 standard steps: 1 reached, 5 to come', names: [['Design-1', 'Done defined in real scenarios', 'reached'], ['Design-2', 'How the pieces connect is mapped'], ['Design-3', 'Every unknown has a test'], ['Design-4', 'Every fact is backed by evidence'], ['Design-5', 'The design fits together'], ['Design-6', 'A plan that passed review']] } },
        { gate: 'Build gate', st: 'next', note: 'Yours: you approve the plan, and Build’s and Launch’s standard steps with it', mine: 1 },
        { name: 'Build', st: 'planned', note: 'Planned', what: 'Building the one timeline, then making it the desk.',
          items: ['M7', 'M8', 'M9', 'M10'], std: { n: 5, done: 0, line: '5 standard steps, written into the plan before the Build gate', names: [['Build-1', 'Tests written before the work'], ['Build-2', 'The work is built'], ['Build-3', 'Independently reviewed and passing'], ['Build-4', 'The experiments are answered'], ['Build-5', 'Everything built fits together']] } },
        { gate: 'Launch gate', st: 'planned', note: 'Yours: going live' },
        { name: 'Launch', st: 'planned', note: 'Planned', what: 'Going live on the desk.', items: [],
          std: { n: 1, done: 0, line: 'It’s live (Launch-1); Launch’s other steps are written before the Build gate', names: [['Launch-1', 'It’s live']] } }
      ],
      ms: {
        M6: { name: 'The records can carry the timeline', st: 'now', stw: 'In progress · waits on you',
          what: 'Proof, before anything is built, that the records hold every kind of step the timeline will show, and every step that waits on you, with its kind, state, who and time.',
          plain: 'Each kind of step, and each one that waits on you, is known to be on record; each gap has a records change you approved, or your OK to show it as “not recorded”.',
          done: 'every kind of event the timeline shows, and every step that waits on the owner, is known to have a record that carries its kind, state, who and time, and each one that lacks it has either a record change the owner approved or the owner’s acceptance that it shows as not recorded',
          idea: 'The timeline must show only what the records hold, and no one has yet checked that they hold enough to draw it.',
          established: ['Design began with your proceed on 13 November.', 'Two specs for it, S-010 and S-011, each failed three spec reviews: on the team’s own files and one rule’s wording, not on the idea.'],
          open: ['Experiment E2, which rebuilds one finished piece of work from records alone: not run yet.', 'Experiment E1, how long your steps wait today: not run yet.'],
          next: 'Stop card 5 waits on you. Start a fresh spec, and the spec writer drafts it with your answers for three new spec reviews.',
          heading: 'Once the records are shown to carry it, Build makes the one timeline (M7) and puts what needs you first (M8).',
          outlook: 'on', marks: ['fault'], ol: 'On plan: the idea has held; both stops came from the team’s own files and one rule’s wording.',
          needs: 'Needs nothing before it. M7 needs it.', ex: [3, 7],
          recs: ['docs/projects/P-005.md §3 (M6’s line)', 'decisions/P-005/stop-4.md, stop-5-notes.md', 'intake/estimates.jsonl (no line for the timeline)'] },
        M7: { name: 'Everything the AI team does, on one timeline', st: 'planned', stw: 'Planned',
          what: 'One timeline across all your projects: every recorded step by kind, state and who, folding by project, reaching back through all the work, each step opening its code, pull request, research, sources, approval or mockup.',
          plain: 'On the desk’s preview: every recorded step on one timeline across all your projects, folding by project, reaching back through all the work, each step opening its record.',
          done: 'one timeline across all of the owner’s projects shows every recorded event by kind, state and who, with a second key row for gates, decisions, research and stops, condenses and expands by project, reaches back through the whole life of the work, shows how each piece of work feeds its milestones without a milestone filter row, and opens from each event to its code, pull request, research question, sources, approval or design mockup, on the desk’s preview',
          idea: 'You want the coding work, pull requests, research, sources, approvals and mockups all captured in one timeline, seen with the branches, pull requests and commits around them.',
          established: ['Nothing is built. Its look is being settled with you in these mockups.'],
          open: ['Reaching back through all the work: GitHub deletes run and check results after 90 days, and the job that keeps copies waits on your approval.'],
          next: 'Built after your Build gate, only from a spec you approve there.',
          heading: 'Then what needs you comes first (M8), the related desk work comes in (M9), and the timeline becomes the desk (M10).',
          outlook: 'cantsay', ol: 'Can’t say yet: nothing is built or tested.', needs: 'Needs M6. M8, M9 and M10 need it.', ex: [6, 12],
          recs: ['docs/projects/P-005.md §3 (M7’s line), §7 (copies of results)'] },
        M8: { name: 'What needs you comes first, one tap from done', st: 'planned', stw: 'Planned',
          what: 'What waits on you leads the timeline beside the work around it; each answer, approval and merge starts there and finishes with one tap on GitHub’s own page; anything that needs you reaches your phone.',
          plain: 'On the desk’s preview: what waits on you leads, each action finishes with one tap on GitHub’s own page, and each thing that needs you reaches your phone.',
          done: 'what waits on the owner leads the timeline beside the branches, pull requests and commits around it, each answer, approval and merge starts from it and finishes with one tap on GitHub’s own page as the owner’s own GitHub action, and each single thing that needs them reaches their phone, on the desk’s preview',
          idea: 'You learn what waits on you mostly in sessions with your Chief of Staff, and things sit longer than they should.',
          established: ['Nothing is built. Your answer on how M8 reads was accepted whole (PR #446).'],
          open: ['How alerts reach you from every project: chosen in Design.', 'Whether an iPhone alert can be Time Sensitive: tested in Design on your phone.'],
          next: 'Built after M7, in the same spec as M6 and M7.', heading: 'Toward clearing what waits on you sooner than in sessions today.',
          outlook: 'cantsay', ol: 'Can’t say yet: nothing is built or tested.', needs: 'Needs M7.', ex: [4, 8],
          recs: ['docs/projects/P-005.md §3 (M8’s line), §7', 'decisions/questions/P-005-s011-m8-reading.md'] },
        M9: { name: 'The related desk work brought in', st: 'planned', stw: 'Planned · second spec',
          what: 'The check-status mark, the pull-request briefing page, the desk follow-ups and three later items, each built into the timeline or shown covered by it.',
          plain: 'On the desk’s preview: each of those built in or shown covered, and the deploy-approval question ruled by you.',
          done: 'the check-status mark, the pull-request briefing page, the desk follow-ups and the three later items are each built into the timeline or shown covered by it, and the deploy-approval question has the owner’s ruling, on the desk’s preview',
          idea: 'You chose to take all of them in, so they are built once, not on screens the timeline replaces.',
          established: ['Moved to a second spec by your answer on stop card 4; the first covers M6 to M8.'],
          open: ['The deploy-approval question from the desk follow-ups: yours, not asked yet.'],
          next: 'Its own spec, after M6 to M8.', heading: 'Toward the timeline replacing the desk’s screens (M10).',
          outlook: 'adj', ol: 'Plan adjusted: the same work, in a second spec.', needs: 'Needs M7.', ex: [3, 6],
          recs: ['docs/projects/P-005.md §3 (M9’s line)', 'decisions/P-005/stop-4.md (answer 1: a second spec)'] },
        M10: { name: 'The timeline is the desk', st: 'planned', stw: 'Planned · second spec',
          what: 'The timeline serves every one of the desk’s core screens, with nothing you relied on lost.',
          plain: 'On the desk’s preview: every core screen served by the timeline, nothing you relied on lost.',
          done: 'the timeline serves every one of the desk’s core screens on the desk’s preview, with nothing the owner relied on from them lost',
          idea: 'You want the timeline to replace all of the core screens, not to sit beside them.',
          established: ['Moved to the second spec with M9.'], open: ['Which core screens it serves first: not planned yet.'],
          next: 'After M7 to M9; then the Launch gate.', heading: 'Going live comes with the Launch gate.',
          outlook: 'adj', ol: 'Plan adjusted: the same aim, in a second spec.', needs: 'Needs M7, M8 and M9.', ex: [2, 5],
          recs: ['docs/projects/P-005.md §3 (M10’s line)', 'decisions/P-005/stop-4.md (answer 1)'] }
      },
      notYet: { none: 'Nothing is on record as not yet a milestone for the timeline.',
        lines: [['The desk’s later work, W1 to W3', 'an ask-or-jot box, upkeep fixes, the portfolio’s pull requests: taken in by M9', 'intake/later-work.md']] },
      needs: { M7: ['M6'], M8: ['M7'], M9: ['M7'], M10: ['M7', 'M8', 'M9'] }
    },
    wd: {
      name: 'Home-screen widget', code: 'Service-Desk · P-004',
      stands: { dot: 'wait', line: 'Discovery · the brief failed · your call', outlook: 'cantsay', ol: 'Can’t say yet: why the brief failed isn’t recorded on main.',
        waits: ['The readiness card waits on you: resubmit the brief, or stop?', 's:Readiness card'] },
      order: 'A short plan with one milestone, M5, proposed (docs/PROJECT.md, “Later work: the home-screen widget”). You approve it at the widget’s Design gate.',
      est: 'No rough finish yet: no estimate is on record for the widget. What it asks of you is: about 15 minutes to install a test widget and share its log a day later, about 15 to make the key and install the widget, then about a minute per update.',
      phases: [
        { name: 'Discovery', st: 'now', note: 'Now', what: 'Finding out whether the widget can work at all, and how big it is.', items: [],
          steps: [['A brief ready to rule on', 'Failed its first readiness check on 4 Nov; its card waits on you.', 'wait'],
            ['A throwaway test widget', 'The builder packs a rough copy of the desk’s card code into one Scriptable file, not merged.'],
            ['A day’s test on your phone', 'Registered as an experiment, its pass mark set before it runs. About 15 minutes of yours, then its log a day later.'],
            ['The work sized', 'Which code the copy needs, and how often it changed last month.']],
          after: 'If Discovery shows the widget is not small, it needs a plan of its own and comes back to you.',
          std: { n: 0, line: 'No standard steps of its own: it follows the card fix’s form, which you approve with its plan' } },
        { gate: 'Design gate', st: 'next', note: 'Yours: you approve its plan and M5, and two readings: the phone’s iCloud backup, and whether your widget time counts toward V3', mine: 1 },
        { name: 'Design', st: 'planned', note: 'Planned', what: 'Its milestones are written at the Design gate.', items: [] },
        { gate: 'Build gate', st: 'planned', note: 'Yours' },
        { name: 'Build', st: 'planned', note: 'Planned', what: 'The widget built and shown working on your iPhone.', items: ['M5'] },
        { gate: 'Launch gate', st: 'planned', note: 'Yours: the widget goes live' },
        { name: 'Launch', st: 'planned', note: 'Planned', what: 'Running on your phone.', items: [] }
      ],
      ms: {
        M5: { name: 'What waits on you, on your home screen', st: 'proposed', stw: 'Proposed · for your Design gate',
          what: 'A widget on your iPhone’s home screen showing, for each of the desk’s projects, what waits on you and the project’s state and headline as the desk shows them; a tap opens the desk.',
          plain: 'Working on your iPhone: it shows what the desk shows for each project, a tap opens the desk, and it says “Update the widget” instead of drifting; your data stays on the phone.',
          done: 'a widget on the owner’s iPhone shows, for each of the desk’s projects, what waits on the owner and the project’s state and headline as the desk shows them, a tap opens the desk, and when the way the desk makes its cards changes the widget says it needs updating instead of drifting (it follows the desk’s main branch, which can be ahead of the live desk until the owner approves a deploy), with the desk’s sign-in, server and notification sender unchanged and the widget’s data kept on the phone',
          idea: 'You want to see what’s waiting at a glance, on your home screen (your words).',
          established: ['You chose the desk’s own summary (“Option 2”), and that the widget runs the desk’s own card code.'],
          open: ['Whether that code can run inside a widget’s short refresh at all: the day’s test on your phone.', 'Why the brief failed its readiness check: not on main.'],
          next: 'Its readiness card: resubmit or stop.', heading: 'A widget that follows the desk’s main branch and says when it needs updating.',
          outlook: 'cantsay', ol: 'Can’t say yet: nothing tested, and why the brief failed isn’t on main.', needs: 'Needs Discovery’s test to pass.',
          asks: 'About 15 minutes to install the test widget and share its log a day later; about 15 to make the key and install the widget; about a minute per update.',
          recs: ['docs/PROJECT.md, “Later work: the home-screen widget (P-004)”', 'decisions/questions/P-004-widget-why-and-data.md', 'decisions/questions/P-001-home-screen-widget.md'] }
      },
      notYet: { none: '', lines: [['Left out of M5 by its plan', 'other widget sizes, the lock screen, and answering from the widget', 'docs/PROJECT.md, “What it does not cover”']] },
      needs: {}
    },
    ml: { name: 'Model-Lab', code: 'Model-Lab', none: true, line: 'No plan yet · nothing waits on you',
      why: 'Model-Lab keeps its plans in its own records, among them the screening’s (P-002). The desk reads a project’s plan only from the desk’s own status files, so it shows none here rather than guess one.',
      recs: ['Model-Lab docs/projects/P-002.md (its own plan)', 'Model-Lab status/ (a README only)', 'docs/design/requests/2026-11-26-timeline-records.md, item 18'] },
    om: { name: 'operating model', code: 'Personal-Org-Operating-Model', none: true, line: 'No plan yet · nothing waits on you',
      why: 'The desk holds no plan for the operating model: it has no status file with a phase.', recs: ['docs/design/requests/2026-11-26-timeline-records.md, item 18'] },
    pf: { name: 'portfolio', code: 'portfolio', none: true, line: 'No plan yet · nothing waits on you',
      why: 'The desk holds no plan for the portfolio: it has no status file with a phase.', recs: ['docs/design/requests/2026-11-26-timeline-records.md, item 18'] }
  };
  var PL_ORDER = ['tl', 'wd', 'om', 'ml', 'pf'];

  /* ---------- small pieces ---------- */
  var PLI = {
    chev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>',
    down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6"/></svg>',
    gate: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 2.5v11M12 2.5v11M4 6h8"/></svg>'
  };
  function plEst(pid, id) {
    var m = PLD[pid].ms[id];
    if (!PL.ex || !m.ex) return '<span class="pl-est none">No estimate yet</span>';
    var r = plFinish(pid)[id]; return r ? '<span class="pl-est">Rough finish ' + esc(r) + PL_EX + '</span>' : '<span class="pl-est none">No estimate yet</span>';
  }
  /* EXAMPLE rough finishes: AC24's arithmetic, added up in the order from today (workahead.js); the day counts are examples */
  function plFinish(pid) {
    var d = PLD[pid], lo = 0, hi = 0, out = {}, base = Date.UTC(2026, 10, 14), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function dw(n) { var t = new Date(base + n * 864e5); return t.getUTCDate() + ' ' + M[t.getUTCMonth()]; }
    plOrder(pid).forEach(function (id) { var m = d.ms[id]; if (!m.ex) return; lo += m.ex[0]; hi += m.ex[1];
      var a = dw(lo), b = dw(hi); out[id] = a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] + '–' + b : a + ' – ' + b; });
    return out;
  }
  function plOrder(pid) { var d = PLD[pid], o = []; d.phases.forEach(function (p) { (p.items || []).forEach(function (id) { o.push(id); }); });
    if (PL.order && PL.order.pid === pid) return PL.order.ids.slice(); return o; }
  function plRing(st) { return '<span class="pl-ring ' + st + '" aria-hidden="true"></span>'; }
  function plStW(m) { var c = m.st === 'now' ? 'wait' : m.st === 'reached' ? 'ok' : 'idle'; return knSt(c, m.stw); }
  function plPills(o, marks) { return '<span class="dc-pills">' + dcPill(o) + dcMarks(marks) + '</span>'; }

  /* ---------- the head: the large title, the project it shows, the rough-finish line ---------- */
  function plHead(pid) {
    var d = PLD[pid];
    return '<div class="pl-bar" aria-hidden="true">Plan · ' + esc(d.name) + '</div>' +
      '<div class="ny-lt pl-lt"><div class="asof"><i></i>Live · as of 11:25 am CT</div><h1>Plan</h1><i class="tt-mark" aria-hidden="true"></i></div>' +
      '<button type="button" class="pl-pick" data-plpick="1" aria-label="Project: ' + esc(d.name) + '. Choose another project"><span class="n">' + esc(d.name) + '</span>' +
      (d.code.toLowerCase().indexOf(d.name.toLowerCase()) < 0 ? '<span class="pw-code">' + esc(d.code) + '</span>' : '') + PLI.down + '</button>' +
      (d.none ? '' : '<p class="pl-sub">Rough finish from today, ' + PL_TODAY + ' · an expectation, never a deadline</p>');
  }
  /* where it stands: one line, its outlook, and what waits on you now */
  function plStands(pid, story) {
    var d = PLD[pid], s = d.stands;
    if (d.none) return '<section class="sg-grp pl-card" data-pl="stands"><div class="pl-line"><i class="pl-dot idle"></i><b>' + esc(d.line) + '</b></div>' +
      '<div class="pl-ol">' + plPills('cantsay') + '<p>Can’t say yet: no plan is on record here to measure it against.</p></div></section>';
    return '<section class="sg-grp pl-card" data-pl="stands"><h2 class="pl-k">Where it stands</h2><div class="pl-line"><i class="pl-dot ' + s.dot + '"></i><b>' + esc(s.line) + '</b></div>' +
      (story ? '' : '<div class="pl-ol">' + plPills(s.outlook, s.marks) + '<p>' + esc(s.ol) + '</p></div>') +
      '<button type="button" class="pl-wait" data-plwait="' + esc(s.waits[1]) + '"><span class="kn-st wait">Waits on you</span><span class="t">' + esc(s.waits[0]) + '</span>' + PLI.chev + '</button></section>';
  }
  /* a milestone row: its plain name, what it delivers, done when, the rough finish, its state; the outlook where something has happened */
  function plMsRow(pid, id, short) {
    var m = PLD[pid].ms[id], showOl = m.st === 'now' || m.st === 'reached' || m.outlook === 'adj';
    return '<button type="button" class="pl-ms ' + m.st + '" data-plms="' + id + '" data-plp="' + pid + '">' + plRing(m.st) +
      '<span class="bd"><span class="t"><b>' + esc(m.name) + '</b> <span class="pw-code">' + id + '</span></span>' +
      '<span class="w">' + esc(m.what) + '</span>' +
      (short ? '' : '<span class="dw"><b>Done when</b> ' + esc(m.plain) + '</span>') +
      '<span class="mt">' + plStW(m) + plEst(pid, id) + (showOl ? plPills(m.outlook, m.marks) : '') + '</span></span>' + PLI.chev + '</button>';
  }
  function plStd(pid, b, s) {
    if (!s) return '';
    var open = PL['std' + pid + b], hasN = s.names && s.names.length;
    if (!hasN) return '<p class="pl-stdl">' + esc(s.line) + '</p>';
    return '<button type="button" class="pl-std" data-plstd="' + b + '" aria-expanded="' + !!open + '"><span>' + esc(s.line) + '</span>' + PLI.chev + '</button>' +
      (open ? '<ul class="pl-stdlist">' + s.names.map(function (n) { return '<li>' + plRing(n[2] === 'reached' ? 'reached' : 'planned') + '<span>' + esc(n[1]) + ' <span class="pw-code">' + n[0] + '</span></span></li>'; }).join('') + '</ul>' : '');
  }
  function plGate(pid, g) {
    var mine = g.mine && g.st === 'next';
    return '<button type="button" class="pl-gate ' + g.st + (mine ? ' mine' : '') + '" data-plgate="' + esc(g.gate) + '" data-plp="' + pid + '"><span class="gi" aria-hidden="true">' + PLI.gate + '</span>' +
      '<span class="bd"><span class="t"><b>' + esc(g.gate) + '</b>' + (mine ? '<span class="pl-next">Your next gate</span>' : g.st === 'done' ? knSt('ok', 'Passed') : '') + '</span>' +
      '<span class="w">' + esc(g.note) + '</span></span>' + PLI.chev + '</button>';
  }
  function plPhaseHead(p, b) {
    return '<div class="pl-ph ' + p.st + '" data-plph="' + b + '"><h2>' + esc(p.name) + '</h2><span class="pl-phst">' + (p.st === 'now' ? '<span class="pl-now">Now</span>' : esc(p.note)) + '</span><p>' + esc(p.what) + '</p></div>';
  }
  function plSteps(p) {
    if (!p.steps) return '';
    return '<ul class="pl-steps" data-pl="steps">' + p.steps.map(function (s) { return '<li>' + plRing(s[2] === 'wait' ? 'now' : 'planned') + '<span><b>' + esc(s[0]) + '</b><span class="w">' + esc(s[1]) + '</span></span></li>'; }).join('') + '</ul>' +
      (p.after ? '<p class="pl-after">' + esc(p.after) + '</p>' : '');
  }
  function plPhase(pid, p, b, short) {
    if (p.gate) return plGate(pid, p);
    if (p.st === 'done') return '<div class="pl-done" data-plph="' + b + '">' + plRing('reached') + '<span><b>' + esc(p.name) + '</b> · ' + esc(p.note) + (p.std ? '<span class="w">' + esc(p.std.line) + '</span>' : '') + '</span></div>';
    var its = (p.items || []).filter(function (id) { return PLD[pid].ms[id]; });
    var ids = plOrder(pid).filter(function (id) { return its.indexOf(id) >= 0; });
    var body = plSteps(p) + ids.map(function (id) { return plMsRow(pid, id, short); }).join('') + (short ? '' : plStd(pid, b, p.std));
    if (!body && p.std) body = '<p class="pl-stdl">' + esc(p.std.line) + '</p>';
    if (!body) return '<section class="pl-phase" data-plphase="' + b + '">' + plPhaseHead(p, b) + '</section>';
    return '<section class="pl-phase" data-plphase="' + b + '">' + plPhaseHead(p, b) + '<div class="sg-grp pl-card pl-list">' + body + '</div></section>';
  }
  function plFoot(pid) {
    var d = PLD[pid], n = d.notYet;
    return '<section class="sg-grp pl-card" data-pl="notyet"><h2 class="pl-k">Not milestones yet</h2>' + (n.none ? '<p class="pl-p">' + esc(n.none) + '</p>' : '') +
      n.lines.map(function (l) { return '<div class="pl-ny"><b>' + esc(l[0]) + '</b><span class="w">' + esc(l[1]) + '</span><span class="pw-code">' + esc(l[2]) + '</span></div>'; }).join('') +
      '<button type="button" class="pl-btn" data-plask="1">Ask for something to become a milestone</button></section>' +
      '<div class="pl-acts"><button type="button" class="pl-btn" data-plorder="1">Change the order</button><button type="button" class="pl-btn ghost" data-plgo="' + pid + '">Show on timeline</button></div>' +
      '<p class="ny-foot pl-foot">' + esc(d.order) + ' ' + esc(d.est) + (PL.ex ? ' The rough finishes here are examples.' : '') + ' Your Chief of Staff makes one rough estimate per milestone, when it is planned and again as work moves (your ruling, 18 Oct).</p>';
  }
  function plNone(pid) {
    var d = PLD[pid];
    return '<section class="sg-grp pl-card" data-pl="noplan"><h2 class="pl-k">No plan yet</h2><p class="pl-p">' + esc(d.why) + '</p>' +
      '<p class="pl-p pl-dim">Once its plan is on record, this page shows its phases, its milestones in your order, what each delivers and when it is done, and a rough finish.</p>' +
      '<button type="button" class="pl-btn" data-plask="plan">Ask for its plan to be shown here</button></section>' +
      '<div class="pl-acts"><button type="button" class="pl-btn ghost" data-plgo="' + pid + '">Show on timeline</button></div>' +
      '<p class="ny-foot pl-foot">From: ' + esc(d.recs.join('; ')) + '. The ask is a mockup: it sends nothing.</p>';
  }

  /* ---------- the options ---------- */
  function plBodyA(pid) {
    var d = PLD[pid]; if (d.none) return plStands(pid) + plNone(pid);
    return plStands(pid) + '<h2 class="pl-sec">What’s ahead, in order</h2>' + d.phases.map(function (p, b) { return plPhase(pid, p, b); }).join('') + plFoot(pid);
  }
  function plBodyB(pid) {
    var d = PLD[pid], c = DCC['sum:' + pid];
    var story = c ? '<section class="sg-grp pl-card pl-story" data-pl="story"><h2 class="pl-k">The plan in brief</h2>' + dcCard(c, { id: 'pl-sum-' + pid }) + '</section>' : '';
    if (d.none) return story + plNone(pid);
    var ahead = d.phases.map(function (p, b) {
      if (p.gate) return plGate(pid, p);
      if (p.st === 'done') return plPhase(pid, p, b, true);
      var its = plOrder(pid).filter(function (id) { return (p.items || []).indexOf(id) >= 0; });
      return '<section class="pl-phase" data-plphase="' + b + '">' + plPhaseHead(p, b) + (its.length || p.steps ? '<div class="sg-grp pl-card pl-list">' + plSteps(p) + its.map(function (id) { return plMsRow(pid, id, true); }).join('') + '</div>' : '') + '</section>';
    }).join('');
    return story + plStands(pid, true) + '<h2 class="pl-sec">What’s ahead, in order</h2>' + ahead + plFoot(pid);
  }
  function plStrip(pid) {
    var d = PLD[pid], cur = PL.phase, h = '<div class="pl-strip" role="group" aria-label="The phases">';
    d.phases.forEach(function (p, b) {
      if (p.gate) { h += '<button type="button" class="pl-sg ' + p.st + (p.mine && p.st === 'next' ? ' mine' : '') + '" data-plgate="' + esc(p.gate) + '" data-plp="' + pid + '" aria-label="' + esc(p.gate) + '"><i></i></button>'; return; }
      var ids = plOrder(pid).filter(function (id) { return (p.items || []).indexOf(id) >= 0; }), nStd = p.std ? p.std.n : 0;
      h += '<div class="pl-sp ' + p.st + (b === cur ? ' sel' : '') + '" style="flex:' + Math.max(1, ids.length + 1) + ' 1 0"><button type="button" class="pl-spn" data-plphsel="' + b + '" aria-pressed="' + (b === cur) + '">' + esc(p.name) + '</button>' +
        '<div class="pl-line2"><span class="pl-track"></span>' + (p.st === 'done' ? '<span class="pl-stn reached" aria-hidden="true"></span>' : '') +
        ids.map(function (id) { var m = d.ms[id]; return '<button type="button" class="pl-stn ' + m.st + '" data-plms="' + id + '" data-plp="' + pid + '" aria-label="' + esc(id + ': ' + m.name) + '"><span>' + id.replace('M', '') + '</span></button>'; }).join('') +
        '</div><span class="pl-spc">' + (p.st === 'now' ? 'Now' : p.st === 'done' ? 'Passed' : ids.length ? ids.length + (ids.length === 1 ? ' milestone' : ' milestones') : nStd ? nStd + ' standard' : '—') + '</span></div>';
    });
    return h + '</div>';
  }
  function plBodyC(pid) {
    var d = PLD[pid]; if (d.none) return plStands(pid) + plNone(pid);
    if (PL.phase < 0 || !d.phases[PL.phase] || d.phases[PL.phase].gate) PL.phase = d.phases.map(function (p) { return p.st; }).indexOf('now');
    var p = d.phases[PL.phase], nextGate = d.phases.filter(function (g) { return g.gate && g.mine && g.st === 'next'; })[0];
    return plStands(pid) + '<section class="sg-grp pl-card pl-stripcard" data-pl="strip"><h2 class="pl-k">The four phases</h2>' + plStrip(pid) +
      '<p class="pl-key"><span>' + plRing('reached') + 'reached</span><span>' + plRing('now') + 'now</span><span>' + plRing('planned') + 'planned</span>' + (nextGate ? '<span><i class="pl-kg"></i>your next gate</span>' : '') + '</p>' +
      (nextGate ? '<button type="button" class="pl-gate next mine compact" data-plgate="' + esc(nextGate.gate) + '" data-plp="' + pid + '"><span class="gi" aria-hidden="true">' + PLI.gate + '</span><span class="bd"><span class="t"><b>' + esc(nextGate.gate) + '</b><span class="pl-next">Your next gate</span></span><span class="w">' + esc(nextGate.note) + '</span></span>' + PLI.chev + '</button>' : '') +
      '</section>' + plPhase(pid, p, PL.phase) + plFoot(pid);
  }

  /* ---------- the view: a tab of its own inside #view, as the Needs-you tab is ---------- */
  function plHtml() { var pid = PL.cur; return plHead(pid) + (PL.y === 'B' ? plBodyB(pid) : PL.y === 'C' ? plBodyC(pid) : plBodyA(pid)); }
  function plDraw(keepY) {
    var v = document.getElementById('view'); if (!v) return;
    var el = v.querySelector(':scope > .pl-view');
    if (!el) { el = document.createElement('div'); el.className = 'pl-view'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Plan'); v.appendChild(el); }
    el.setAttribute('data-plproj', PL.cur); el.setAttribute('data-plopt', PL.y);
    var y = window.scrollY; el.innerHTML = plHtml(); if (keepY) window.scrollTo(0, y);
  }
  function plTabs() {
    var t = document.getElementById('tabbar'); if (!t || !PL.on) return;
    [].forEach.call(t.querySelectorAll('[data-tab]'), function (b) {
      var k = b.dataset.tab, ny = typeof NY !== 'undefined' && NY.open;
      if (k === 'plan') { if (b.disabled) b.disabled = false; var w = String(PL.isOpen); if (b.getAttribute('aria-current') !== w) b.setAttribute('aria-current', w); }
      if (k === 'desk') { var w2 = String(!PL.isOpen && !ny); if (b.getAttribute('aria-current') !== w2) b.setAttribute('aria-current', w2); }
    });
  }
  function plOpen(pid) {
    PL.cur = pid || (state.view === 'proj' && state.proj ? state.proj : PL.cur || 'tl'); PL.phase = -1;
    if (typeof NY !== 'undefined' && NY.open) nyClose();
    if (typeof knClose === 'function') knClose();
    if (!PL.isOpen) {
      if (state.view === 'proj') { closeProject(); if (v33Push) v33Push.finish(); PL.y0 = 0; } else PL.y0 = window.scrollY;
    }
    PL.isOpen = true; document.documentElement.classList.add('pl-open'); plDraw(); window.scrollTo(0, 0); plScroll(); plTabs();
  }
  function plClose() {
    if (!PL.isOpen) return; PL.isOpen = false; document.documentElement.classList.remove('pl-open', 'pl-scrolled');
    var el = document.querySelector('#view > .pl-view'); if (el) el.remove();
    plTabs(); window.scrollTo(0, PL.y0 || 0); window.dispatchEvent(new Event('scroll'));
  }
  function plScroll() { if (PL.isOpen) document.documentElement.classList.toggle('pl-scrolled', window.scrollY > 64); }
  window.addEventListener('scroll', plScroll, { passive: true });

  /* ---------- the sheets: a milestone's decoded card, a gate, the order, an ask, the project chooser ---------- */
  function plSheetOf(h, label, cls) {
    knClose();
    var scrim = document.createElement('div'), sheet = document.createElement('div');
    scrim.className = 'kn-scrim'; sheet.className = 'kn-sheet pl-sheet ' + (cls || ''); sheet.dataset.pw = '1'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', label);
    sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><button type="button" class="x" aria-label="Close"><span>' + KNI.x + '</span></button>' + h;
    document.body.appendChild(scrim); document.body.appendChild(sheet); knSheetEl = { scrim: scrim, sheet: sheet };
    scrim.addEventListener('click', knClose); sheet.querySelector('.x').addEventListener('click', knClose);
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); }); });
    return sheet;
  }
  function plMsSheet(pid, id) {
    var d = PLD[pid], m = d.ms[id]; if (!m) return;
    var ph = d.phases.filter(function (p) { return (p.items || []).indexOf(id) >= 0; })[0];
    var c = { kind: 'Milestone', form: 'full', tag: 'real', idea: m.idea, established: m.established, open: m.open, next: m.next, heading: m.heading, outlook: m.outlook, marks: m.marks, outlook_line: m.ol };
    var fin = PL.ex && m.ex ? 'Rough finish ' + plFinish(pid)[id] + ', added up in the order from today. An expectation, never a deadline.' : 'No estimate yet. Your Chief of Staff makes one when a milestone is planned and again as work moves, each with its date (your ruling, 18 Oct).';
    var h = '<div class="kd">Milestone · ' + esc(ph ? ph.name : '') + '</div><h2>' + esc(m.name) + '</h2>' +
      '<div class="row">' + plStW(m) + '<span class="pw-code">' + esc(d.code.split(' · ').pop() + ' · ' + id) + '</span></div>' +
      '<section class="dc-part" data-dcp="delivers"><h3>What it delivers</h3><p>' + esc(m.what) + '</p></section>' +
      '<section class="dc-part" data-dcp="donewhen"><h3>Done when</h3><p>' + esc(m.plain) + '</p><p class="dc-sub">The plan’s own words</p><blockquote class="dc-q pl-q">' + esc(m.done) + '</blockquote></section>' +
      '<section class="dc-part" data-dcp="finish"><h3>Roughly when</h3><p>' + esc(fin) + (PL.ex && m.ex ? PL_EX : '') + '</p><p class="pl-dim">' + esc(m.needs) + '</p></section>' +
      (m.asks ? '<section class="dc-part" data-dcp="asks"><h3>What it asks of you</h3><p>' + esc(m.asks) + '</p></section>' : '') +
      dcCard(c, { id: 'pl-' + id }) + knRec(m.recs);
    var sh = plSheetOf(h, m.name, 'dc-sheet'); sh.dataset.plms = id; return sh;
  }
  function plGateSheet(pid, name) {
    if (typeof fgSet === 'function') fgSet(pid === 'wd' ? 'wd' : 'tl');
    if (pid !== 'tl' && pid !== 'wd') return;
    knOpen('g:' + name); var sh = document.querySelector('.kn-sheet:not(.pw-glsheet)'); if (sh) sh.dataset.plgate = name;
  }
  function plOrderSheet(pid) {
    var ids = plOrder(pid), d = PLD[pid], need = d.needs || {};
    function blocked(i, dir) { var a = ids[i], b = ids[i + dir]; if (!b) return true; var x = dir < 0 ? a : b, y = dir < 0 ? b : a; return (need[x] || []).indexOf(y) >= 0; }
    var h = '<div class="kd">Plan · ' + esc(d.name) + '</div><h2>Change the order</h2>' +
      '<p class="pl-p">You put the milestones in order; your Chief of Staff orders the work inside each one (your ruling, 18 Oct). A milestone can’t move ahead of one it needs.</p>' +
      '<ol class="pl-ord">' + ids.map(function (id, i) { var m = d.ms[id];
        return '<li data-plord="' + id + '"><span class="n">' + (i + 1) + '</span><span class="t"><b>' + esc(m.name) + '</b> <span class="pw-code">' + id + '</span><span class="w">' + esc(m.needs) + '</span></span>' +
          '<span class="mv"><button type="button" data-plmv="' + i + ':-1" aria-label="Move ' + id + ' up"' + (blocked(i, -1) ? ' disabled' : '') + '>↑</button><button type="button" data-plmv="' + i + ':1" aria-label="Move ' + id + ' down"' + (blocked(i, 1) ? ' disabled' : '') + '>↓</button></span></li>'; }).join('') + '</ol>' +
      '<button type="button" class="pl-btn" data-plrecord="1">Record plan</button><div class="kn-ans"></div>' +
      '<p class="ex">In the desk, Record plan opens GitHub with your order filled in, and your Chief of Staff carries it out (your ruling of 4 Oct, question 2). The mockup sends nothing.</p>' +
      knRec(['decisions/questions/P-001-m3a-order.md', 'decisions/questions/P-001-spend-and-planning.md, question 2', 'docs/projects/' + (pid === 'wd' ? '../PROJECT.md' : 'P-005.md §3 (D1 to D5: what needs what)')]);
    plSheetOf(h, 'Change the order', 'pl-ordsheet');
  }
  function plAskSheet(pid, plan) {
    var d = PLD[pid];
    var h = '<div class="kd">Plan · ' + esc(d.name) + '</div><h2>' + (plan ? 'Ask for its plan to be shown here' : 'Ask for something to become a milestone') + '</h2>' +
      '<p class="pl-p">' + (plan ? 'Your Chief of Staff puts it to the building session as records request item 18: each project keeps its plan where the desk can read it.' :
        'Say what you want in a line. Your Chief of Staff files it as a question at its next session; once you approve it, it is added to the plan and can be put in order here.') + '</p>' +
      (plan ? '' : '<label class="pl-in"><span>What should it achieve?</span><textarea rows="3" placeholder="In your words"></textarea></label>') +
      '<button type="button" class="pl-btn" data-plsend="1">' + (plan ? 'Ask' : 'File the question') + '</button><div class="kn-ans"></div>' +
      '<p class="ex">A milestone is added only with your approval (the operating model, section 3). The mockup sends nothing.</p>' +
      knRec(plan ? ['docs/design/requests/2026-11-26-timeline-records.md, item 18'] : ['decisions/questions/P-001-m3a-picks.md', 'decisions/questions/P-001-m3a-done-when.md']);
    plSheetOf(h, 'Ask', 'pl-asksheet');
  }
  function plPickSheet() {
    var h = '<div class="kd">Plan</div><h2>Whose plan?</h2><div class="pl-picks">' + PL_ORDER.map(function (id) { var d = PLD[id], s = d.stands;
      return '<button type="button" class="pl-pk' + (id === PL.cur ? ' cur' : '') + '" data-plpk="' + id + '"><i class="pl-dot ' + (s ? s.dot : 'idle') + '"></i><span class="bd"><b>' + esc(d.name) + '</b><span class="w">' + esc(s ? s.line : d.line) + '</span></span>' + (id === PL.cur ? '<span class="kn-st ok">Showing</span>' : PLI.chev) + '</button>'; }).join('') + '</div>' +
      '<p class="ex">From a project’s page, Plan opens that project’s plan. From home, it opens the last one you looked at, first the timeline.</p>';
    plSheetOf(h, 'Whose plan?', 'pl-picksheet');
  }

  /* ---------- taps ---------- */
  window.addEventListener('click', function (e) {
    if (!PL.on) return; var t = e.target; if (!t.closest) return;
    var tab = t.closest('#tabbar [data-tab]');
    if (tab) { var k = tab.dataset.tab;
      if (k === 'plan') { e.preventDefault(); e.stopImmediatePropagation(); if (PL.isOpen) window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); else plOpen(); return; }
      if (PL.isOpen) { plClose(); if (k === 'desk') { e.preventDefault(); e.stopImmediatePropagation(); window.scrollTo(0, 0); plTabs(); } }
      return; }
    var sh = t.closest('.pl-sheet');
    if (sh) {
      var pk = t.closest('[data-plpk]'); if (pk) { PL.cur = pk.dataset.plpk; PL.phase = -1; knClose(); plDraw(); window.scrollTo(0, 0); return; }
      var mv = t.closest('[data-plmv]'); if (mv && !mv.disabled) { var a = mv.dataset.plmv.split(':').map(Number), ids = plOrder(PL.cur), x = ids[a[0]]; ids[a[0]] = ids[a[0] + a[1]]; ids[a[0] + a[1]] = x;
        PL.order = { pid: PL.cur, ids: ids }; plOrderSheet(PL.cur); var s2 = document.querySelector('.pl-ordsheet'); if (s2) { s2.classList.add('on', 'pl-noanim'); s2.previousElementSibling && s2.previousElementSibling.classList.add('on'); s2.querySelector('.kn-ans').innerHTML = '<div class="done">Changed · not recorded. Your changes are on this phone only.</div>'; } plDraw(true); return; }
      if (t.closest('[data-plrecord]')) { sh.querySelector('.kn-ans').innerHTML = '<div class="done">In the desk this opens GitHub with your order filled in. The mockup sends nothing.</div>'; return; }
      if (t.closest('[data-plsend]')) { sh.querySelector('.kn-ans').innerHTML = '<div class="done">Question filed · in your Queue. In the desk your Chief of Staff files it at its next session; the mockup sends nothing.</div>'; return; }
      return;
    }
    if (!t.closest('.pl-view')) return;
    var ms = t.closest('[data-plms]'); if (ms) { plMsSheet(ms.dataset.plp, ms.dataset.plms); return; }
    var g = t.closest('[data-plgate]'); if (g) { plGateSheet(g.dataset.plp, g.dataset.plgate); return; }
    var w = t.closest('[data-plwait]'); if (w) { knOpen(w.dataset.plwait); return; }
    var sd = t.closest('[data-plstd]'); if (sd) { var key = 'std' + PL.cur + sd.dataset.plstd; PL[key] = !PL[key]; plDraw(true); return; }
    var ps = t.closest('[data-plphsel]'); if (ps) { PL.phase = +ps.dataset.plphsel; plDraw(true); return; }
    if (t.closest('[data-plpick]')) { plPickSheet(); return; }
    if (t.closest('[data-plorder]')) { plOrderSheet(PL.cur); return; }
    var ak = t.closest('[data-plask]'); if (ak) { plAskSheet(PL.cur, ak.dataset.plask === 'plan'); return; }
    var go = t.closest('[data-plgo]'); if (go) { var id = go.dataset.plgo; plClose(); plTabs(); setTimeout(function () { var r = document.querySelector('.sg-row[data-sgp="' + id + '"]'); if (r) r.click(); }, 60); return; }
  }, true);

  if (PL.on) {
    var plTabObs = new MutationObserver(function () { plTabs(); });
    var plWatchBar = function () { var t = document.getElementById('tabbar'); if (t && !t.dataset.plw) { t.dataset.plw = '1'; plTabObs.observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'aria-current'] }); plTabs(); } };
    plWatchBar(); setTimeout(plWatchBar, 200);
    /* the Needs-you tab opens by its own earlier listener: when it opens, Plan steps aside */
    new MutationObserver(function () { if (PL.isOpen && document.documentElement.classList.contains('ny-open')) {
      PL.isOpen = false; document.documentElement.classList.remove('pl-open', 'pl-scrolled'); var el = document.querySelector('#view > .pl-view'); if (el) el.remove(); plTabs(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    var plv = document.getElementById('view');
    if (plv) new MutationObserver(function () { if (PL.isOpen && !plv.querySelector(':scope > .pl-view')) plDraw(); }).observe(plv, { childList: true });
  }
  window.__pl = { PL: PL, PLD: PLD, open: plOpen, close: plClose, ms: plMsSheet };

  /* ---------- the phone's hash: open a project's page, the Plan tab, and a sheet on it ---------- */
  (function () {
    if (!PL.y) return; var t0 = Date.now();
    (function boot() {
      var ready = document.querySelector('#view .sg-row[data-sgp]') && document.getElementById('tabbar') && document.querySelector('#view .pr-list .pr-row[data-pw]') && document.querySelector('#view .pr-list .gr-prrow') && document.querySelector('.ny-badge');
      if (!ready && Date.now() - t0 < 6000) { setTimeout(boot, 120); return; }
      if (PL.on) plWatchBar();
      var step2 = function () {
        if (PL.y === 'now') { if (PL.proj) { var pb = document.querySelector('#tabbar [data-tab="plan"]'); if (pb && !pb.disabled) pb.click(); } return; }
        if (!PL.open) return;
        plOpen(PL.pid || (state.view === 'proj' ? state.proj : 'tl'));
        setTimeout(function () {
          if (PL.ms) plMsSheet(PL.cur, PL.ms);
          else if (PL.gate) plGateSheet(PL.cur, PL.gate);
          else if (PL.then === 'order') plOrderSheet(PL.cur);
          else if (PL.then === 'ask') plAskSheet(PL.cur, !!PLD[PL.cur].none);
          else if (PL.then === 'pick') plPickSheet();
        }, PL.proj ? 1800 : 150);
      };
      if (PL.proj) { var r = document.querySelector('.sg-row[data-sgp="' + (PL.pid || 'tl') + '"]'); if (r) r.click(); setTimeout(step2, REDUCED ? 900 : 2400); }
      else setTimeout(step2, 100);
    })();
  })();
