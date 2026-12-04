  /* ================= round 9, answers 15 and 16: the plan as the project page's Ahead (ah.js). Options over v52
     (decisions/questions/P-005-design-round-9.md). The owner: "I feel like the plan shouldn't be a completely separate tab. I feel
     like it should be the intersection of completed, in progress and future work", then, to the Chief of Staff's reading (the page
     carries on past Now into Ahead; the map carries on to the right): "Yeah that's exactly what I mean".
     The phone's hash, tokens joined by dots:
       p=now|A|B      now = v52 as it is; A = Ahead as a section below Now; B = Ahead folded, one line per phase
       tl|wd|ml       the project (the timeline, the widget, Model-Lab)
       proj           open that project's page (v52 opens it on Now)
       ahead          then put the Ahead divider at the fixed centre (the map turns to what's ahead)
       to=<key>       then put that Ahead row at the centre (M7, M8, M5, gate, notyet, foot)
       dy=<px>        then scroll by that much more
       unf=<name>     B: unfold that phase's line (rest, Build, Launch, Design, notyet); unf=all unfolds every line
       tab=rm|jump    the Plan tab removed (the default) or turned into a jump to Ahead (on home: to your next gate)
       tap            tap the Plan tab once everything has settled (now: nothing happens; jump: the jump)
       home           stay on home; deskback: open the project, then go home with the Desk tab
       below          now: scroll a screen below Now, to show what v52 lists there
       ms=<id> | order | ask   open a milestone's card, Change the order, or the ask
       ex             EXAMPLE rough finishes (no record holds an estimate for these projects)
       light | dark   the theme (build.py's script)
     Elements carry data attributes (data-ah, data-ahk, data-ahms, data-ahgate, data-ahfold, data-ahstd, data-ahorder, data-ahask),
     and checks find them by those, never by their words. Every fact comes from a record named in the options page's README, most of
     them through the previous options page (options-r9-plan/source/pl.js); EXAMPLE marks what no record says.
     Two v52 faults are fixed in this layer only, for the next mockup layer to carry (README, "Fixes for the next layer"):
       1. home loses its priority list on coming back from a project (Desk tab or Back): v52's words layer renames the stop's title
          ("plan reviews" to "spec reviews") before v41 names its event, so v43's list waits for a line that never comes;
       2. since v44 the list reads newest first inside each phase, milestone and sprint: v26's once-only sort (oldest first) keyed its
          "done" mark on the list's first child, and v44 put a new first child (the project's line) above it, so the sort ran twice. ================= */
  var AH = (function () {
    var h = decodeURIComponent((location.hash || '').slice(1)).split('.'), o = { y: '', pid: '', proj: false, ahead: false, to: '', dy: 0, unf: {}, tab: 'rm', tap: false, home: false, deskback: false, below: false, ms: '', then: '', ex: false };
    h.forEach(function (t) {
      if (/^p=/.test(t)) o.y = t.slice(2);
      else if (['tl', 'wd', 'ml'].indexOf(t) >= 0) o.pid = t;
      else if (t === 'proj') o.proj = true;
      else if (t === 'ahead') o.ahead = true;
      else if (/^to=/.test(t)) o.to = t.slice(3).replace(/_/g, ' ');
      else if (/^dy=/.test(t)) o.dy = +t.slice(3) || 0;
      else if (/^unf=/.test(t)) o.unf[t.slice(4)] = true;
      else if (/^tab=/.test(t)) o.tab = t.slice(4) === 'jump' ? 'jump' : 'rm';
      else if (t === 'tap') o.tap = true;
      else if (t === 'home') o.home = true;
      else if (t === 'deskback') o.deskback = true;
      else if (t === 'below') o.below = true;
      else if (/^ms=/.test(t)) o.ms = t.slice(3);
      else if (['order', 'ask'].indexOf(t) >= 0) o.then = t;
      else if (t === 'ex') o.ex = true;
    });
    if (['now', 'A', 'B'].indexOf(o.y) < 0) o.y = '';
    o.on = o.y === 'A' || o.y === 'B'; o.mapOn = false; o.order = null; o.std = {}; o.last = o.pid || 'tl';
    if (o.on) document.documentElement.classList.add('ah-on', 'ah-' + o.y, 'ah-tab' + o.tab);
    return o;
  })();
  var AH_EX = ' <i class="pw-ex">example</i>';

  /* ---------- what's ahead, from the records, on the mockup's clock (14 Nov 2026, 11:25 am CT); most of it is the previous options
     page's (options-r9-plan/source/pl.js, whose README names each record) ---------- */
  var AH_TODAY = '14 Nov';
  var AHD = {
    tl: {
      name: 'The timeline', code: 'Service-Desk · P-005',
      sum: { long: 'Design · spec stopped · next: the Build gate', short: 'Design · stopped · next: Build gate' },
      order: 'In the plan’s own order (docs/projects/P-005.md, section 3). You have not changed it from the desk.',
      est: 'No rough finish yet: your Chief of Staff has made no estimate for the timeline’s milestones. The only estimates on record are the desk’s own, of 19 October.',
      blocks: [
        { k: 'rest', key: 'rest', name: 'Design, the rest', when: 'Before the Build gate', what: 'What M6 still needs after your call, then Design’s standard steps not yet started.',
          ms: 'M6', lead: 'After your call on stop card 5. Its next steps below are examples.',
          steps: [['The spec writer revises the spec again', 'Planned', '2.2.2.11'], ['Its fourth spec review', 'Planned', '2.2.2.12'], ['The spec is frozen, once a review passes', 'Your decision · planned', '2.2.2.13', 'd:S-011 frozen']],
          std: { line: '3 of Design’s standard steps not started', names: [['Design-6', 'A plan that passed review', 'next'], ['Design-2', 'How the pieces connect is mapped'], ['Design-4', 'Every fact is backed by evidence']] },
          fold: ['3 steps of M6 and 3 standard steps', 'before the Build gate'] },
        { k: 'gate', key: 'Build gate', st: 'next', mine: 1, note: 'Yours: you approve the plan, and Build’s and Launch’s standard steps with it' },
        { k: 'phase', key: 'Build', name: 'Build', when: 'After the Build gate', what: 'Building the one timeline, then making it the desk.', items: ['M7', 'M8', 'M9', 'M10'],
          std: { line: '5 standard steps, written into the plan before the Build gate', names: [['Build-1', 'Tests written before the work'], ['Build-2', 'The work is built'], ['Build-3', 'Independently reviewed and passing'], ['Build-4', 'The experiments are answered'], ['Build-5', 'Everything built fits together']] },
          fold: ['4 milestones', 'after the Build gate'] },
        { k: 'gate', key: 'Launch gate', st: 'planned', note: 'Yours: going live' },
        { k: 'phase', key: 'Launch', name: 'Launch', when: 'After the Launch gate', what: 'Going live on the desk.', items: [], stn: 'It’s live',
          std: { line: 'It’s live (Launch-1); Launch’s other steps are written before the Build gate', names: [['Launch-1', 'It’s live']] },
          fold: ['1 standard step', 'after the Launch gate'] }
      ],
      lab: { M6: 'The rest', M7: 'Timeline', M8: 'You first', M9: 'Desk work', M10: 'The desk' },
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
      notYet: { none: 'Nothing is on record as not yet a milestone for the timeline.', count: '1 list on record, taken in by M9',
        lines: [['The desk’s later work, W1 to W3', 'an ask-or-jot box, upkeep fixes, the portfolio’s pull requests: taken in by M9', 'intake/later-work.md']] },
      needs: { M7: ['M6'], M8: ['M7'], M9: ['M7'], M10: ['M7', 'M8', 'M9'] },
      orderRec: 'docs/projects/P-005.md §3 (D1 to D5: what needs what)'
    },
    wd: {
      name: 'Home-screen widget', code: 'Service-Desk · P-004',
      sum: { long: 'Discovery · brief failed · next: Design gate', short: 'Discovery · failed · next: Design gate' },
      order: 'A short plan with one milestone, M5, proposed (docs/PROJECT.md, “Later work: the home-screen widget”). You approve it at the widget’s Design gate.',
      est: 'No rough finish yet: no estimate is on record for the widget. What it asks of you: about 15 minutes to install a test widget and share its log a day later, about 15 to make the key and install the widget, then about a minute per update.',
      blocks: [
        { k: 'rest', key: 'rest', name: 'Discovery, the rest', when: 'Before the Design gate', what: 'Finding out whether the widget can work at all, and how big it is.',
          steps: [['A throwaway test widget', 'The builder packs a rough copy of the desk’s card code into one Scriptable file, not merged.'],
            ['A day’s test on your phone', 'Registered as an experiment, its pass mark set before it runs. About 15 minutes of yours, then its log a day later.'],
            ['The work sized', 'Which code the copy needs, and how often it changed last month.']],
          after: 'If Discovery shows the widget is not small, it needs a plan of its own and comes back to you.',
          fold: ['3 steps', 'before the Design gate'] },
        { k: 'gate', key: 'Design gate', st: 'next', mine: 1, note: 'Yours: you approve its plan and M5, and two readings: the phone’s iCloud backup, and whether your widget time counts toward V3' },
        { k: 'phase', key: 'Design', name: 'Design', when: 'After the Design gate', what: 'Its milestones are written at the Design gate.', items: [], stn: 'Design', fold: ['milestones written at the Design gate', 'after the Design gate'] },
        { k: 'gate', key: 'Build gate', st: 'planned', note: 'Yours' },
        { k: 'phase', key: 'Build', name: 'Build', when: 'After the Build gate', what: 'The widget built and shown working on your iPhone.', items: ['M5'], fold: ['1 milestone, proposed', 'after the Build gate'] },
        { k: 'gate', key: 'Launch gate', st: 'planned', note: 'Yours: the widget goes live' },
        { k: 'phase', key: 'Launch', name: 'Launch', when: 'After the Launch gate', what: 'Running on your phone.', items: [], stn: 'Live', fold: ['going live', 'after the Launch gate'] }
      ],
      lab: { M5: 'The widget', rest: 'Test, size' },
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
      notYet: { none: '', count: '3 left out of M5', lines: [['Left out of M5 by its plan', 'other widget sizes, the lock screen, and answering from the widget', 'docs/PROJECT.md, “What it does not cover”']] },
      needs: {}, orderRec: 'docs/PROJECT.md, “Its milestone, proposed”'
    },
    ml: { name: 'Model-Lab', code: 'Model-Lab', none: true,
      sum: { long: '77 merged · nothing for you · no plan yet', short: '77 merged · no plan yet' },
      why: 'Model-Lab keeps its plans in its own records, among them the screening’s (P-002). The desk doesn’t read them: it reads a project’s plan only from the desk’s own status files, so it shows none here rather than guess one.',
      recs: ['Model-Lab docs/projects/P-002.md (its own plan)', 'Model-Lab status/ (a README only)', 'docs/design/requests/2026-11-26-timeline-records.md, item 18'] }
  };

  /* ---------- small pieces ---------- */
  var AHI = {
    chev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>',
    gate: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 2.5v11M12 2.5v11M4 6h8"/></svg>'
  };
  function ahRing(st) { return '<span class="ah-ring ' + st + '" aria-hidden="true"></span>'; }
  function ahOrder(pid) {
    var d = AHD[pid], o = []; if (d.none) return o;
    d.blocks.forEach(function (b) { if (b.ms) o.push(b.ms); (b.items || []).forEach(function (id) { o.push(id); }); });
    if (AH.order && AH.order.pid === pid) { var fixed = o.filter(function (id) { return AH.order.ids.indexOf(id) < 0; }); return fixed.concat(AH.order.ids); }
    return o;
  }
  /* EXAMPLE rough finishes: AC24's arithmetic, added up in the order from today (workahead.js); the day counts are examples */
  function ahFinish(pid) {
    var d = AHD[pid], lo = 0, hi = 0, out = {}, base = Date.UTC(2026, 10, 14), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function dw(n) { var t = new Date(base + n * 864e5); return t.getUTCDate() + ' ' + M[t.getUTCMonth()]; }
    ahOrder(pid).forEach(function (id) { var m = d.ms[id]; if (!m || !m.ex) return; lo += m.ex[0]; hi += m.ex[1];
      var a = dw(lo), b = dw(hi); out[id] = a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] + '–' + b : a + ' – ' + b; });
    return out;
  }
  function ahEst(pid, id) {
    var m = AHD[pid].ms[id];
    if (!AH.ex || !m.ex) return '<span class="ah-est none">No estimate yet</span>';
    var r = ahFinish(pid)[id]; return r ? '<span class="ah-est">Rough finish ' + esc(r) + AH_EX + '</span>' : '<span class="ah-est none">No estimate yet</span>';
  }
  function ahStW(m) { return knSt(m.st === 'now' ? 'wait' : 'idle', m.stw); }
  function ahPills(o, marks) { return '<span class="dc-pills">' + dcPill(o) + dcMarks(marks) + '</span>'; }

  /* ---------- the rows of Ahead ---------- */
  function ahMsRow(pid, id, quiet) {
    var m = AHD[pid].ms[id], showOl = m.st === 'now' || m.outlook === 'adj';
    return '<button type="button" class="ah-ms ' + m.st + '" data-ahms="' + id + '" data-ahk="' + id + '">' + ahRing(m.st) +
      '<span class="bd"><span class="t"><b>' + esc(m.name) + '</b> <span class="pw-code">' + id + '</span></span>' +
      '<span class="w">' + esc(m.what) + '</span>' +
      '<span class="dw"><b>Done when</b> ' + esc(m.plain) + '</span>' +
      '<span class="mt">' + ahStW(m) + ahEst(pid, id) + (showOl ? ahPills(m.outlook, m.marks) : '') + '</span></span>' + AHI.chev + '</button>';
  }
  function ahStd(pid, key, s) {
    if (!s) return '';
    var open = AH.std[pid + key];
    return '<button type="button" class="ah-std" data-ahstd="' + esc(key) + '" aria-expanded="' + !!open + '"><span>' + esc(s.line) + '</span>' + AHI.chev + '</button>' +
      (open ? '<ul class="ah-stdlist">' + s.names.map(function (n) { return '<li>' + ahRing('planned') + '<span>' + esc(n[1]) + ' <span class="pw-code">' + n[0] + '</span>' + (n[2] === 'next' ? ' <span class="ah-nx">next</span>' : '') + '</span></li>'; }).join('') + '</ul>' : '');
  }
  function ahHasSheet(name) { return !!document.querySelector('#v13list .ph-gate[data-knopen="g:' + name + '"]'); }
  function ahGate(pid, g) {
    var mine = g.mine && g.st === 'next', can = ahHasSheet(g.key), tag = can ? 'button type="button"' : 'div';
    return '<' + tag + ' class="ah-gate ' + g.st + (mine ? ' mine' : '') + (can ? '' : ' still') + '" data-ahgate="' + esc(g.key) + '" data-ahk="g:' + esc(g.key) + '"><span class="gi" aria-hidden="true">' + AHI.gate + '</span>' +
      '<span class="bd"><span class="t"><b>' + esc(g.key) + '</b>' + (mine ? '<span class="ah-next">Your next gate</span>' : '') + '</span>' +
      '<span class="w">' + esc(g.note) + '</span></span>' + (can ? AHI.chev : '') + '</' + tag.split(' ')[0] + '>';
  }
  function ahPhHead(b) {
    return '<div class="ah-phh" data-ahk="' + (b.k === 'rest' ? 'rest' : 'ph:' + b.key) + '"><h3>' + esc(b.name) + '</h3><span class="ah-when">' + esc(b.when) + '</span><p>' + esc(b.what) + '</p></div>';
  }
  function ahRest(pid, b) {
    var h = '';
    if (b.ms) {
      var m = AHD[pid].ms[b.ms];
      h += '<button type="button" class="ah-ms ah-msrest now" data-ahms="' + b.ms + '" data-ahk="' + b.ms + '">' + ahRing('now') +
        '<span class="bd"><span class="t"><b>' + esc(m.name) + '</b> <span class="pw-code">' + b.ms + ' · the rest</span></span>' +
        '<span class="w">' + esc(b.lead) + '</span>' +
        '<span class="mt">' + ahStW(m) + ahEst(pid, b.ms) + ahPills(m.outlook, m.marks) + '</span></span>' + AHI.chev + '</button>';
    }
    if (b.steps) h += '<ul class="ah-steps" data-ah="steps">' + b.steps.map(function (s) {
      var tap = s[3] ? ' data-ahkn="' + esc(s[3]) + '"' : '';
      return '<li' + tap + '>' + ahRing('planned') + '<span><b>' + esc(s[0]) + '</b>' + (s[2] ? ' <span class="pw-code">' + esc(s[2]) + '</span>' : '') +
        '<span class="w">' + esc(s[1]) + (s[2] ? ' · an example' : '') + '</span></span></li>'; }).join('') + '</ul>';
    if (b.after) h += '<p class="ah-after">' + esc(b.after) + '</p>';
    return h + ahStd(pid, b.key, b.std);
  }
  function ahBlockA(pid, b) {
    if (b.k === 'gate') return ahGate(pid, b);
    var body = b.k === 'rest' ? ahRest(pid, b) : '';
    if (b.k === 'phase') {
      var ids = ahOrder(pid).filter(function (id) { return (b.items || []).indexOf(id) >= 0; });
      body = ids.map(function (id) { return ahMsRow(pid, id); }).join('') + ahStd(pid, b.key, b.std);
    }
    return '<section class="ah-ph" data-ahph="' + esc(b.key) + '">' + ahPhHead(b) + (body ? '<div class="ah-list">' + body + '</div>' : '') + '</section>';
  }
  function ahNotYet(pid) {
    var n = AHD[pid].notYet;
    return '<section class="ah-card" data-ah="notyet" data-ahk="notyet"><h3 class="ah-k">Not milestones yet</h3>' + (n.none ? '<p class="ah-p">' + esc(n.none) + '</p>' : '') +
      n.lines.map(function (l) { return '<div class="ah-ny"><b>' + esc(l[0]) + '</b><span class="w">' + esc(l[1]) + '</span><span class="pw-code">' + esc(l[2]) + '</span></div>'; }).join('') + '</section>';
  }
  function ahFoot(pid) {
    var d = AHD[pid];
    return '<div class="ah-acts" data-ah="foot" data-ahk="foot"><button type="button" class="ah-btn" data-ahorder="1">Change the order</button><button type="button" class="ah-btn ghost" data-ahask="1">Ask for something to become a milestone</button></div>' +
      '<p class="ah-foot">' + esc(d.order) + ' ' + esc(d.est) + (AH.ex ? ' The rough finishes here are examples.' : '') + ' Your Chief of Staff makes one rough estimate per milestone, when it is planned and again as work moves (your ruling, 18 Oct).</p>';
  }
  function ahFold(pid, b, key, words) {
    var open = AH.unf.all || AH.unf[key];
    return '<button type="button" class="ah-fold" data-ahfold="' + esc(key) + '" data-ahk="' + (key === 'rest' ? 'rest' : key === 'notyet' ? 'notyet' : 'ph:' + key) + '" aria-expanded="' + !!open + '">' +
      '<span class="ah-fl"><b>' + esc(words[0]) + '</b>' + words.slice(1).map(function (w) { return ' · ' + esc(w); }).join('') + '</span>' + AHI.chev + '</button>';
  }
  function ahBodyB(pid) {
    var d = AHD[pid], h = '';
    d.blocks.forEach(function (b) {
      if (b.k === 'gate') { if (b.mine && b.st === 'next') h += ahGate(pid, b); return; }
      var key = b.k === 'rest' ? 'rest' : b.key, open = AH.unf.all || AH.unf[key];
      h += '<div class="ah-fw' + (open ? ' open' : '') + '">' + ahFold(pid, b, key, [b.name].concat(b.fold)) + (open ? '<div class="ah-unf">' + ahBlockA(pid, b) + '</div>' : '') + '</div>';
    });
    var nOpen = AH.unf.all || AH.unf.notyet;
    h += '<div class="ah-fw' + (nOpen ? ' open' : '') + '">' + ahFold(pid, null, 'notyet', ['Not milestones yet', d.notYet.count]) + (nOpen ? '<div class="ah-unf">' + ahNotYet(pid) + '</div>' : '') + '</div>';
    return h + ahFoot(pid);
  }
  function ahNone(pid) {
    var d = AHD[pid];
    return '<section class="ah-card" data-ah="noplan" data-ahk="noplan"><h3 class="ah-k">No plan on record yet</h3><p class="ah-p">' + esc(d.why) + '</p>' +
      '<p class="ah-p ah-dim">Once its plan is on record, Ahead shows the rest of what is in progress, your next gate, each milestone to come in your order with what it delivers and when it is done, and a rough finish.</p>' +
      '<button type="button" class="ah-btn" data-ahask="plan">Ask for its plan to be shown here</button></section>' +
      '<p class="ah-foot">From: ' + esc(d.recs.join('; ')) + '. The ask is a mockup: it sends nothing.</p>';
  }
  function ahHtml(pid) {
    var d = AHD[pid];
    var head = '<div class="ah-div" data-ah="divider" data-ahk="div"><span class="ah-lab">Ahead</span><span class="ah-rule" aria-hidden="true"></span></div>' +
      '<p class="ah-intro">' + (d.none ? 'What comes next for ' + esc(d.name) + '.' : 'What’s planned from here, in your order. A rough finish is your Chief of Staff’s estimate: an expectation, never a deadline.') + '</p>';
    if (d.none) return head + ahNone(pid);
    return head + (AH.y === 'B' ? ahBodyB(pid) : d.blocks.map(function (b) { return ahBlockA(pid, b); }).join('') + ahNotYet(pid) + ahFoot(pid));
  }

  /* ---------- v52's own rows: what moves into Ahead is hidden above it ---------- */
  function ahPid() { return AH.on && typeof state !== 'undefined' && state.view === 'proj' && AHD[state.proj] ? state.proj : null; }
  function ahHappened(it) { return (it.sprints || []).some(function (sp) { return (sp.events || []).some(function (e) { return e.s === 'done' || e.s === 'failed' || e.s === 'you'; }); }); }
  function ahNotStarted(it) { return it && it.st === 'planned' && !it.now && !ahHappened(it); }
  function ahHideV52(pid, L) {
    var plan = PLANS[pid]; if (!plan || AHD[pid].none) return null;
    var cb = curB();
    [].forEach.call(L.querySelectorAll(':scope > .ph-gate, :scope > .v13phase'), function (el) { var b = +el.dataset.b; if (b > cb) el.classList.add('ah-hid'); });
    var sec = L.querySelector(':scope > .v13phase[data-b="' + cb + '"]'); if (!sec) return null;
    var shown = {};
    [].forEach.call(sec.querySelectorAll('.v13ms > button.v13gr[data-v13fold^="it:"]'), function (g) {
      var p = g.dataset.v13fold.split(':'), b = +p[1], i = +p[2], it = plan[b] && plan[b].items[i]; if (b !== cb) return; shown[i] = 1;
      if (ahNotStarted(it)) g.parentElement.classList.add('ah-hid');
    });
    /* the "show the milestones with nothing recorded" link, when all it would show is not started */
    var hiddenAll = (plan[cb].items || []).every(function (it, i) { return shown[i] || it.now || ahNotStarted(it); });
    var uh = sec.querySelector(':scope > .v13body > .v13unhide'); if (uh && hiddenAll) uh.classList.add('ah-hid');
    /* the steps planned after Now, in Now's own sprint */
    var now = sec.querySelector('.v13ev[data-kn-wait]');
    if (now && now.parentElement) { var k0 = +now.dataset.k; [].forEach.call(now.parentElement.children, function (e) { if (e.classList.contains('v13ev') && +e.dataset.k > k0) e.classList.add('ah-hid'); }); }
    return sec;
  }
  function ahSig(pid) { return [pid, AH.y, JSON.stringify(AH.unf), JSON.stringify(AH.std), AH.order ? AH.order.ids.join() : '', AH.ex].join('|'); }
  function ahApply() {
    var pid = ahPid(), L = document.getElementById('v13list'); if (!pid || !L) return;
    if (typeof ordFix === 'function') ordFix();
    var anchor = AHD[pid].none ? L.querySelector(':scope > .qp-list') : ahHideV52(pid, L); if (!anchor) return;
    var s = L.querySelector(':scope > .ah'), sig = ahSig(pid);
    if (!s) { s = document.createElement('section'); s.className = 'ah'; s.setAttribute('aria-label', 'Ahead'); }
    if (s.previousElementSibling !== anchor) anchor.insertAdjacentElement('afterend', s);
    if (s.dataset.sig !== sig) { s.dataset.sig = sig; s.dataset.ah = pid; s.dataset.ahopt = AH.y; s.innerHTML = ahHtml(pid); }
    ahSum(); AH.last = pid;
  }
  function ahRedraw() { var s = document.querySelector('#v13list > .ah'); if (s) s.dataset.sig = ''; var y = window.scrollY; ahApply(); window.scrollTo(0, y); ahMapTick(true); }
  /* the map card's line: done, now and next (a short form below 380 points) */
  function ahSum() {
    var pid = ahPid(); if (!pid) return; var S = AHD[pid].sum, b = document.querySelector('#v13band .v13vp .sm-line'); if (!b || !S) return;
    var l = b.querySelector('.sm-long'), sh = b.querySelector('.sm-short');
    if (l && l.textContent !== S.long) l.textContent = S.long;
    if (sh && sh.textContent !== S.short) sh.textContent = S.short;
    var lab = 'About this project: ' + S.long + '. Open the summary'; if (b.getAttribute('aria-label') !== lab) b.setAttribute('aria-label', lab);
  }

  /* ---------- the map carries on past Now: v34's planned-milestone drawing (dashed rings on a dotted line), its window following the list ---------- */
  function ahStations(pid) {
    var d = AHD[pid], st = [{ k: 'now', t: 'now' }];
    if (d.none) return st;
    var ord = ahOrder(pid);
    d.blocks.forEach(function (b) {
      if (b.k === 'gate') { st.push({ k: 'g:' + b.key, t: 'gate', mine: b.mine && b.st === 'next', lab: b.key }); return; }
      if (b.k === 'rest') { st.push({ k: b.ms || 'rest', t: 'ms', st: b.ms ? 'now' : 'planned', n: b.ms || '', lab: d.lab[b.ms || 'rest'] || b.name, ph: 'rest' }); return; }
      var ids = ord.filter(function (id) { return (b.items || []).indexOf(id) >= 0; });
      if (ids.length) ids.forEach(function (id) { st.push({ k: id, t: 'ms', st: d.ms[id].st, n: id, lab: d.lab[id] || id, ph: b.key }); });
      else st.push({ k: 'ph:' + b.key, t: 'ms', st: 'planned', n: '', lab: b.stn || b.name, ph: b.key });
    });
    return st;
  }
  /* which stations a row of Ahead stands for */
  function ahKeys(pid, ahk) {
    var st = ahStations(pid);
    if (ahk === 'div' || ahk === 'noplan') return ['now'];
    if (ahk === 'notyet' || ahk === 'foot') return st.length > 1 ? [st[st.length - 1].k] : ['now'];   /* the foot of Ahead: the end of the line */
    if (ahk === 'rest') return st.filter(function (s) { return s.ph === 'rest'; }).map(function (s) { return s.k; });
    if (/^ph:/.test(ahk)) { var p = ahk.slice(3), m = st.filter(function (s) { return s.ph === p; }).map(function (s) { return s.k; }); return m.length ? m : [ahk]; }
    if (st.some(function (s) { return s.k === ahk; })) return [ahk];
    return [];
  }
  var ahGeo = null, AH_DIM = {};
  /* the branch map's own height and main line, read once per project before Ahead's drawing replaces it */
  function ahDim(pid) {
    var inn = document.getElementById('v13in'), old = inn && inn.querySelector('svg:not(.ah-map)');
    if (old) { var m = old.querySelector('path.main, line.main'), d = m && (m.getAttribute('d') || ''), my = /M\s*[-\d.]+\s+([-\d.]+)/.exec(d), H = +old.getAttribute('height') || 250;
      var ym = my ? +my[1] : m && m.getAttribute('y1') ? +m.getAttribute('y1') : H - 50; AH_DIM[pid] = { H: H, ym: Math.min(ym, H - 20) }; }
    return AH_DIM[pid] || { H: 250, ym: 200 };
  }
  function ahMapSVG(pid) {
    var dm = ahDim(pid), W = vpW(), H = dm.H, ym = dm.ym, compact = ym < 120;
    var y = Math.round(compact ? ym - 32 : ym - Math.min(78, Math.max(40, ym * 0.36))), st = ahStations(pid), xNow = 34, pad = compact ? 44 : 22, units = 0;
    st.forEach(function (s, i) { if (i) units += s.t === 'gate' ? 0.7 : 1; });
    var step = st.length > 1 ? (W - pad - xNow - 10) / Math.max(units, 1) : 0, x = xNow, X = {};
    st.forEach(function (s, i) { if (i) x += s.t === 'gate' ? step * 0.7 : step; X[s.k] = Math.round(i ? x : xNow); });
    var last = st.length > 1 ? X[st[st.length - 1].k] : xNow + 60;
    var s = '<svg class="v13map r8-plan ah-map" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(AHD[pid].name) + ': what is ahead of Now">';
    s += '<rect class="win" x="0" y="0" width="0" height="0" style="opacity:0"/>';
    s += '<rect class="ah-win" x="' + (xNow - 16) + '" y="' + Math.max(2, y - (compact ? 30 : 40)) + '" width="32" height="' + (ym + 14 - Math.max(2, y - (compact ? 30 : 40))) + '" rx="10"/>';
    s += '<line class="ah-past" x1="0" y1="' + ym + '" x2="' + xNow + '" y2="' + ym + '"/>';
    s += '<line class="ah-fut" x1="' + xNow + '" y1="' + ym + '" x2="' + W + '" y2="' + ym + '"/>';
    s += '<text class="ah-cap" x="6" y="' + (ym + 18) + '">done so far</text>';
    if (AHD[pid].none) {
      s += '<text class="ah-capb" x="' + (xNow + 26) + '" y="' + (ym - 30) + '">No plan on record yet</text>';
      s += '<text class="ah-cap" x="' + (xNow + 26) + '" y="' + (ym - 14) + '">its plans are in its own records</text>';
    } else {
      s += '<path class="ln" d="M' + xNow + ' ' + ym + ' C' + (xNow + 14) + ' ' + ym + ' ' + (xNow + 4) + ' ' + y + ' ' + (xNow + 26) + ' ' + y + ' H' + (last - 14) + '"/>';
      s += '<path class="ln" d="M' + (last - 14) + ' ' + y + ' C' + last + ' ' + y + ' ' + (last + 10) + ' ' + (ym - 6) + ' ' + Math.min(W - 4, last + 12) + ' ' + ym + '"/>';
    }
    var up = true, capUsed = [];
    st.forEach(function (o) {
      var cx = X[o.k];
      if (o.t === 'now') { s += '<g class="st" data-k="ah-now"><circle class="disc ah-nowdot" cx="' + cx + '" cy="' + ym + '" r="6"/></g><text class="ah-now" x="' + cx + '" y="' + (ym - 12) + '" text-anchor="middle">Now</text>'; return; }
      if (o.t === 'gate') {
        /* a gate: a thin line across the map, its name written level at the top (at the foot on a short map), yours in the one blue */
        var cap = o.lab + (o.mine ? ' · yours' : ''), cw = cap.length * 5.6, cxx = Math.max(cw / 2 + 4, Math.min(W - 44 - cw / 2, cx)), a0 = cxx - cw / 2, a1 = cxx + cw / 2;
        var room = !capUsed.some(function (u) { return a0 < u[1] + 8 && a1 > u[0] - 8; });
        if (room) capUsed.push([a0, a1]);
        s += '<g class="st ah-g' + (o.mine ? ' mine' : '') + '" data-k="ah-' + esc(o.k) + '"><line class="ah-gl" x1="' + cx + '" y1="' + (room ? 20 : 4) + '" x2="' + cx + '" y2="' + (ym + 8) + '"/><circle class="disc ah-gd" cx="' + cx + '" cy="' + y + '" r="3"/></g>' +
          (room ? '<text class="ah-gt' + (o.mine ? ' mine' : '') + '" x="' + Math.round(cxx) + '" y="13" text-anchor="middle">' + esc(cap) + '</text>' : '');
        return;
      }
      up = compact ? false : !up; var nm = o.lab.length > 12 ? o.lab.slice(0, 11) + '…' : o.lab;
      s += '<g class="st" data-k="ah-' + esc(o.k) + '"><circle class="ms disc ' + o.st + '" cx="' + cx + '" cy="' + y + '" r="12"/>' + (o.n ? '<text class="n" text-anchor="middle" x="' + cx + '" y="' + (y + 3.5) + '" style="font-size:9.5px">' + esc(o.n) + '</text>' : '') + '</g>';
      s += '<text class="ah-lb" text-anchor="middle" x="' + cx + '" y="' + (up ? y - 18 : y + 26) + '">' + esc(nm) + '</text>';
    });
    ahGeo = { X: X, y: y, ym: ym, W: W };
    return s + '</svg>';
  }
  function ahMapDraw() {
    var pid = ahPid(), inn = document.getElementById('v13in'); if (!pid || !inn) return;
    inn.innerHTML = ahMapSVG(pid); inn.style.transition = 'none'; inn.style.transform = 'none'; ahWin(true);
  }
  /* the window: over the stations whose rows are in the list's window, as v13sync draws it over the branch map */
  function ahWin(still) {
    var pid = ahPid(), inn = document.getElementById('v13in'), w = inn && inn.querySelector('rect.ah-win'), band = document.getElementById('v13band'); if (!pid || !w || !ahGeo || !band) return;
    if (inn.style.transform && inn.style.transform !== 'none') { inn.style.transition = 'none'; inn.style.transform = 'none'; }
    var top = band.getBoundingClientRect().bottom, bot = window.innerHeight - 96, on = {}, xs = [];
    [].forEach.call(document.querySelectorAll('#v13list > .ah [data-ahk]'), function (el) {
      var r = el.getBoundingClientRect(); if (!r.height || r.bottom <= top + 8 || r.top >= bot - 8) return;
      ahKeys(pid, el.dataset.ahk).forEach(function (k) { on[k] = 1; if (isFinite(ahGeo.X[k])) xs.push(ahGeo.X[k]); });
    });
    [].forEach.call(inn.querySelectorAll('.st'), function (g) { g.classList.toggle('vis', !!on[(g.dataset.k || '').slice(3)]); });
    if (!xs.length) { w.style.opacity = '0'; return; }
    var a = Math.min.apply(null, xs) - 16, b = Math.max.apply(null, xs) + 16;
    w.style.transition = still || REDUCED ? 'none' : ''; w.style.opacity = ''; w.setAttribute('x', Math.max(1, a)); w.setAttribute('width', Math.min(ahGeo.W - 1, b) - Math.max(1, a));
  }
  function ahInAhead() { var d = document.querySelector('#v13list > .ah > .ah-div'); return !!d && d.getBoundingClientRect().top <= ctCentre().y; }
  function ahMapTick(force) {
    var pid = ahPid(), band = document.getElementById('v13band');
    var want = !!pid && !!band && !state.cx && ahInAhead();
    if (want && (!AH.mapOn || force)) { AH.mapOn = true; band.classList.add('ah-mapon'); document.documentElement.classList.add('ah-mapon'); ahMapDraw(); ahTabs(); return; }
    if (!want && AH.mapOn) {
      AH.mapOn = false; document.documentElement.classList.remove('ah-mapon');
      if (band) { band.classList.remove('ah-mapon', 'r8-planned'); r8Ph = null; r8PlanB = null; MAP = mapData(); drawMap(); v13sync(false); r8Phase(); }
      ahTabs(); return;
    }
    if (want) ahWin();
  }
  if (AH.on) {
    var _drawMapAh = drawMap; drawMap = function () { var r = _drawMapAh.apply(this, arguments); if (AH.mapOn && ahPid()) ahMapDraw(); return r; };
    var _v13syncAh = v13sync; v13sync = function () { var r = _v13syncAh.apply(this, arguments); if (AH.mapOn && ahPid()) { var inn = document.getElementById('v13in'); if (inn && !inn.querySelector('svg.ah-map')) ahMapDraw(); else ahWin(); } return r; };
    var _r8PhaseAh = r8Phase; r8Phase = function () { if (AH.mapOn && ahPid()) return; return _r8PhaseAh.apply(this, arguments); };
    /* the fixed centre: Ahead's rows are pointed at, washed and matched on the map as v52's rows are */
    var _ctPickAh = ctPick; ctPick = function () {
      var s = ahPid() && document.querySelector('#v13list > .ah'); if (!s) return _ctPickAh();
      var c = ctCentre(), r = s.getBoundingClientRect(); if (r.top > c.y || r.bottom < c.y) return _ctPickAh();
      var best = null, bh = 1e9, near = null, nd = 1e9;
      [].forEach.call(s.querySelectorAll('[data-ahk]'), function (el) { var q = el.getBoundingClientRect(); if (!q.height) return;
        if (q.top <= c.y && q.bottom >= c.y && q.height < bh) { best = el; bh = q.height; }
        var dd = Math.min(Math.abs(q.top - c.y), Math.abs(q.bottom - c.y)); if (dd < nd) { nd = dd; near = el; } });
      return best || (nd < 40 ? near : null);
    };
    var _ctMapKeyAh = ctMapKey; ctMapKey = function (el) {
      if (el && el.dataset && el.dataset.ahk) { var pid = ahPid(), ks = pid ? ahKeys(pid, el.dataset.ahk) : []; return ks.length ? 'ah-' + ks[0] : null; }
      return _ctMapKeyAh(el);
    };
    var ahRaf = 0;
    window.addEventListener('scroll', function () { if (!ahRaf) ahRaf = requestAnimationFrame(function () { ahRaf = 0; ahMapTick(); ahTabs(); }); }, { passive: true });
    window.addEventListener('resize', function () { if (AH.mapOn) ahMapTick(true); });
    setInterval(function () { if (ahPid()) { ahSum(); ahMapTick(); } else if (AH.mapOn) ahMapTick(); }, 400);
  }

  /* ---------- fix 2 (since v44): the list reads oldest first again; each body is turned once, whoever re-renders it ---------- */
  if (AH.on) {
    ordFix = function () {
      var L = document.getElementById('v13list'); if (!L) return;
      [].slice.call(L.querySelectorAll('.v13body')).forEach(function (b) {
        if (b.dataset.ahOrd) return; b.dataset.ahOrd = '1';
        var kids = [].slice.call(b.children), tail = kids.filter(function (c) { return c.classList.contains('v13unhide'); });
        kids.filter(function (c) { return tail.indexOf(c) < 0; }).reverse().concat(tail).forEach(function (c) { b.appendChild(c); });
      });
      [].slice.call(L.querySelectorAll('ol.v12plan')).forEach(function (o) { if (o.dataset.ahOrd) return; o.dataset.ahOrd = '1'; [].slice.call(o.children).reverse().forEach(function (c) { o.appendChild(c); }); });
      L.classList.add('ord-A');
    };
  }

  /* ---------- fix 1: home keeps its priority list on coming back from a project. v41 names each waiting row's event from its title,
     but v52's words layer renames "plan reviews" to "spec reviews" before v41 looks, so the stop's row gets no event line and v43's
     list (which waits for every row's line) is never drawn. Here the renamed titles are named too. ---------- */
  if (AH.on) (function () {
    var EV = {
      'S-011 failed three spec reviews: what happens next?': ['Stop', '2.2.2.10', 'Stop card 5', 'S-011'],
      'S-011 failed three plan reviews: what happens next?': ['Stop', '2.2.2.10', 'Stop card 5', 'S-011'],
      'The widget failed its readiness check: resubmit or stop?': ['Review', '1.8.1.2', 'Readiness check failed', 'The brief'],
      'Your call: resubmit the widget’s brief, or stop?': ['Review', '1.8.1.2', 'Readiness check failed', 'The brief']
    };
    function fix() { document.querySelectorAll('#view .sg-grp .need').forEach(function (n) { if (n.querySelector('.ev41')) return;
      var tt = n.querySelector('.tt'), e = tt && EV[tt.textContent.trim()]; if (!e) return;
      var line = document.createElement('span'); line.className = 'ev41';
      line.innerHTML = '<b>' + esc(e[0]) + ' ' + esc(e[1]) + '</b> · ' + esc(e[2]) + ' <i>· ' + esc(e[3]) + '</i>';
      line.title = e[0] + ' ' + e[1] + ', ' + e[2] + ', in ' + e[3];
      var before = n.querySelector('.sg-long') || tt; before.parentNode.insertBefore(line, before); }); }
    new MutationObserver(function () { if (!fix.raf) fix.raf = requestAnimationFrame(function () { fix.raf = 0; fix(); }); }).observe(document.body, { childList: true, subtree: true });
  })();

  /* ---------- the Plan tab: removed (Desk, Needs you, the round Now button), or a jump to Ahead (from home: to your next gate) ---------- */
  function ahTabs() {
    if (!AH.on) return; var t = document.getElementById('tabbar'); if (!t || (typeof NY !== 'undefined' && NY.open)) return;
    var inAh = !!ahPid() && AH.mapOn;
    [].forEach.call(t.querySelectorAll('[data-tab]'), function (b) {
      var k = b.dataset.tab, want = null;
      if (k === 'plan') {
        if (AH.tab === 'jump') { if (b.disabled) b.disabled = false; if (b.getAttribute('aria-label') !== 'Ahead') b.setAttribute('aria-label', 'Ahead'); want = String(inAh); }
        else want = 'false';
      }
      if (k === 'desk') want = String(AH.tab === 'jump' ? !inAh : true);
      if (want !== null && b.getAttribute('aria-current') !== want) b.setAttribute('aria-current', want);
    });
  }
  function ahJump() {
    var d = document.querySelector('#v13list > .ah > .ah-div'), band = document.getElementById('v13band'); if (!d || !band) return;
    var y = window.scrollY + d.getBoundingClientRect().top - band.getBoundingClientRect().bottom - 8;
    if (!REDUCED && typeof v33ScrollTo === 'function') v33ScrollTo(Math.max(0, y)); else window.scrollTo(0, Math.max(0, y));
  }
  function ahNextGateRow() { return document.querySelector('#v13list > .ah .ah-gate.mine'); }
  function ahWhenSettled(fn, t0) {
    t0 = t0 || Date.now();
    var ok = ahPid() && document.querySelector('#v13list > .ah') && !document.querySelector('.v33-push, .v33-ghost');
    if (!ok && Date.now() - t0 < 6000) { setTimeout(function () { ahWhenSettled(fn, t0); }, 120); return; }
    setTimeout(fn, REDUCED ? 150 : 700);
  }
  function ahFromHome() {
    var pid = AH.last || 'tl', r = document.querySelector('.sg-row[data-sgp="' + pid + '"]'); if (!r) return;
    r.click(); ahWhenSettled(function () { var g = ahNextGateRow() || document.querySelector('#v13list > .ah > .ah-div'); if (g) r8Centre(g, !REDUCED); });
  }
  if (AH.on) {
    var ahTabObs = new MutationObserver(function () { if (!ahTabObs.raf) ahTabObs.raf = requestAnimationFrame(function () { ahTabObs.raf = 0; ahTabs(); }); });
    ahTabObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current', 'disabled'] });
  }

  /* ---------- the sheets: a milestone's decoded card, a gate (v52's own), the order, an ask (from options-r9-plan) ---------- */
  function ahSheetOf(h, label, cls) {
    knClose();
    var scrim = document.createElement('div'), sheet = document.createElement('div');
    scrim.className = 'kn-scrim'; sheet.className = 'kn-sheet ah-sheet ' + (cls || ''); sheet.dataset.pw = '1'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', label);
    sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><button type="button" class="x" aria-label="Close"><span>' + KNI.x + '</span></button>' + h;
    document.body.appendChild(scrim); document.body.appendChild(sheet); knSheetEl = { scrim: scrim, sheet: sheet };
    scrim.addEventListener('click', knClose); sheet.querySelector('.x').addEventListener('click', knClose);
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); }); });
    return sheet;
  }
  function ahMsSheet(pid, id) {
    var d = AHD[pid], m = d.ms[id]; if (!m) return;
    var ph = d.blocks.filter(function (b) { return b.ms === id || (b.items || []).indexOf(id) >= 0; })[0];
    var c = { kind: 'Milestone', form: 'full', tag: 'real', idea: m.idea, established: m.established, open: m.open, next: m.next, heading: m.heading, outlook: m.outlook, marks: m.marks, outlook_line: m.ol };
    var fin = AH.ex && m.ex ? 'Rough finish ' + ahFinish(pid)[id] + ', added up in the order from today. An expectation, never a deadline.' : 'No estimate yet. Your Chief of Staff makes one when a milestone is planned and again as work moves, each with its date (your ruling, 18 Oct).';
    var h = '<div class="kd">Milestone · ' + esc(ph ? (ph.k === 'rest' ? 'Design' : ph.name) : '') + '</div><h2>' + esc(m.name) + '</h2>' +
      '<div class="row">' + ahStW(m) + '<span class="pw-code">' + esc(d.code.split(' · ').pop() + ' · ' + id) + '</span></div>' +
      '<section class="dc-part" data-dcp="delivers"><h3>What it delivers</h3><p>' + esc(m.what) + '</p></section>' +
      '<section class="dc-part" data-dcp="donewhen"><h3>Done when</h3><p>' + esc(m.plain) + '</p><p class="dc-sub">The plan’s own words</p><blockquote class="dc-q ah-q">' + esc(m.done) + '</blockquote></section>' +
      '<section class="dc-part" data-dcp="finish"><h3>Roughly when</h3><p>' + esc(fin) + (AH.ex && m.ex ? AH_EX : '') + '</p><p class="ah-dim">' + esc(m.needs) + '</p></section>' +
      (m.asks ? '<section class="dc-part" data-dcp="asks"><h3>What it asks of you</h3><p>' + esc(m.asks) + '</p></section>' : '') +
      dcCard(c, { id: 'ah-' + id }) + knRec(m.recs);
    var sh = ahSheetOf(h, m.name, 'dc-sheet'); sh.dataset.ahms = id; return sh;
  }
  function ahGateSheet(pid, name) {
    if (!ahHasSheet(name)) return;
    if (typeof fgSet === 'function') fgSet(pid === 'wd' ? 'wd' : 'tl');
    knOpen('g:' + name); var sh = document.querySelector('.kn-sheet:not(.pw-glsheet)'); if (sh) sh.dataset.ahgate = name;
  }
  function ahOrderSheet(pid) {
    var d = AHD[pid], need = d.needs || {}, mov = ahOrder(pid).filter(function (id) { return d.ms[id].st !== 'now'; }), cur = ahOrder(pid).filter(function (id) { return d.ms[id].st === 'now'; });
    function blocked(i, dir) { var a = mov[i], b = mov[i + dir]; if (!b) return true; var x = dir < 0 ? a : b, y = dir < 0 ? b : a; return (need[x] || []).indexOf(y) >= 0; }
    var h = '<div class="kd">Ahead · ' + esc(d.name) + '</div><h2>Change the order</h2>' +
      '<p class="ah-p">You put the milestones in order; your Chief of Staff orders the work inside each one (your ruling, 18 Oct). A milestone can’t move ahead of one it needs' + (cur.length ? ', and ' + esc(cur.join(', ')) + ', in progress, stays first' : '') + '.</p>' +
      '<ol class="ah-ord">' + mov.map(function (id, i) { var m = d.ms[id];
        return '<li data-ahord="' + id + '"><span class="n">' + (i + 1 + cur.length) + '</span><span class="t"><b>' + esc(m.name) + '</b> <span class="pw-code">' + id + '</span><span class="w">' + esc(m.needs) + '</span></span>' +
          '<span class="mv"><button type="button" data-ahmv="' + i + ':-1" aria-label="Move ' + id + ' up"' + (blocked(i, -1) ? ' disabled' : '') + '>↑</button><button type="button" data-ahmv="' + i + ':1" aria-label="Move ' + id + ' down"' + (blocked(i, 1) ? ' disabled' : '') + '>↓</button></span></li>'; }).join('') + '</ol>' +
      '<button type="button" class="ah-btn" data-ahrecord="1">Record the order</button><div class="kn-ans"></div>' +
      '<p class="ex">In the desk, Record the order opens GitHub with your order filled in, and your Chief of Staff carries it out (your ruling of 4 Oct, question 2). The mockup sends nothing.</p>' +
      knRec(['decisions/questions/P-001-m3a-order.md', 'decisions/questions/P-001-spend-and-planning.md, question 2', d.orderRec]);
    ahSheetOf(h, 'Change the order', 'ah-ordsheet');
  }
  function ahAskSheet(pid, plan) {
    var d = AHD[pid];
    var h = '<div class="kd">Ahead · ' + esc(d.name) + '</div><h2>' + (plan ? 'Ask for its plan to be shown here' : 'Ask for something to become a milestone') + '</h2>' +
      '<p class="ah-p">' + (plan ? 'Your Chief of Staff puts it to the building session as records request item 18: each project keeps its plan where the desk can read it.' :
        'Say what you want in a line. Your Chief of Staff files it as a question at its next session; once you approve it, it is added to the plan and can be put in order here.') + '</p>' +
      (plan ? '' : '<label class="ah-in"><span>What should it achieve?</span><textarea rows="3" placeholder="In your words"></textarea></label>') +
      '<button type="button" class="ah-btn" data-ahsend="1">' + (plan ? 'Ask' : 'File the question') + '</button><div class="kn-ans"></div>' +
      '<p class="ex">A milestone is added only with your approval (the operating model, section 3). The mockup sends nothing.</p>' +
      knRec(plan ? ['docs/design/requests/2026-11-26-timeline-records.md, item 18'] : ['decisions/questions/P-001-m3a-picks.md', 'decisions/questions/P-001-m3a-done-when.md']);
    ahSheetOf(h, 'Ask', 'ah-asksheet');
  }

  /* ---------- taps ---------- */
  if (AH.on) window.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var tab = t.closest('#tabbar [data-tab]');
    if (tab) {
      if (tab.dataset.tab === 'plan' && AH.tab === 'jump' && !(typeof NY !== 'undefined' && NY.open)) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (ahPid()) ahJump(); else ahFromHome();
      }
      return;
    }
    var sh = t.closest('.ah-sheet');
    if (sh) {
      var mv = t.closest('[data-ahmv]');
      if (mv && !mv.disabled) { var pid0 = ahPid(), d0 = AHD[pid0], a = mv.dataset.ahmv.split(':').map(Number), ids = ahOrder(pid0).filter(function (id) { return d0.ms[id].st !== 'now'; }), x = ids[a[0]]; ids[a[0]] = ids[a[0] + a[1]]; ids[a[0] + a[1]] = x;
        AH.order = { pid: pid0, ids: ids }; ahOrderSheet(pid0); var s2 = document.querySelector('.ah-ordsheet'); if (s2) { s2.classList.add('on', 'ah-noanim'); if (s2.previousElementSibling) s2.previousElementSibling.classList.add('on'); s2.querySelector('.kn-ans').innerHTML = '<div class="done">Changed · not recorded. Ahead and the map show your order on this phone only.</div>'; } ahRedraw(); return; }
      if (t.closest('[data-ahrecord]')) { sh.querySelector('.kn-ans').innerHTML = '<div class="done">In the desk this opens GitHub with your order filled in. The mockup sends nothing.</div>'; return; }
      if (t.closest('[data-ahsend]')) { sh.querySelector('.kn-ans').innerHTML = '<div class="done">Question filed · in your Queue. In the desk your Chief of Staff files it at its next session; the mockup sends nothing.</div>'; return; }
      return;
    }
    if (!t.closest('#v13list > .ah')) return;
    var pid = ahPid(); if (!pid) return;
    var ms = t.closest('[data-ahms]'); if (ms) { ahMsSheet(pid, ms.dataset.ahms); return; }
    var g = t.closest('button[data-ahgate]'); if (g) { ahGateSheet(pid, g.dataset.ahgate); return; }
    var kn = t.closest('[data-ahkn]'); if (kn) { knOpen(kn.dataset.ahkn); return; }
    var sd = t.closest('[data-ahstd]'); if (sd) { var key = pid + sd.dataset.ahstd; AH.std[key] = !AH.std[key]; ahRedraw(); return; }
    var f = t.closest('[data-ahfold]'); if (f) { var fk = f.dataset.ahfold; if (AH.unf.all) { AH.unf = {}; ['rest', 'notyet'].concat(AHD[pid].blocks.map(function (b) { return b.key; })).forEach(function (k) { AH.unf[k] = true; }); } AH.unf[fk] = !AH.unf[fk]; ahRedraw(); return; }
    if (t.closest('[data-ahorder]')) { ahOrderSheet(pid); return; }
    var ak = t.closest('[data-ahask]'); if (ak) { ahAskSheet(pid, ak.dataset.ahask === 'plan'); return; }
  }, true);

  if (AH.on) (function () {
    var go = function () { try { ahApply(); } catch (e) { console.error(e); } };
    var obs = new MutationObserver(function () { if (!obs.raf) obs.raf = requestAnimationFrame(function () { obs.raf = 0; go(); ahMapTick(); }); });
    obs.observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    var _renderProjectAh = renderProject; renderProject = function () { var r = _renderProjectAh.apply(this, arguments); go(); return r; };
  })();
  window.__ah = { AH: AH, AHD: AHD, apply: ahApply, tick: ahMapTick, ms: ahMsSheet };

  /* ---------- the phone's hash: open a project's page, then put Now, the divider or a row of Ahead at the fixed centre ---------- */
  (function () {
    if (!AH.y) return; var t0 = Date.now();
    function centreOn(el) { if (el) r8Centre(el, false); }
    (function boot() {
      var ready = document.querySelector('#view .sg-row[data-sgp]') && document.getElementById('tabbar') && document.querySelector('#view .pr-list .pr-row[data-pw]') && document.querySelector('#view .pr-list .gr-prrow') && document.querySelector('.ny-badge');
      if (!ready && Date.now() - t0 < 6000) { setTimeout(boot, 120); return; }
      ahTabs();
      var then = function () {
        if (AH.deskback) { var db = document.querySelector('#tabbar [data-tab="desk"]'); if (db) db.click(); return; }
        if (AH.y === 'now') {
          if (AH.below) { var cs = document.querySelector('#v13list > .v13phase.cur'), ng = cs && cs.nextElementSibling; if (ng) r8Centre(ng, false); }
          if (AH.tap) { var pb = document.querySelector('#tabbar [data-tab="plan"]'); if (pb && !pb.disabled) pb.click(); }
          return;
        }
        if (AH.ahead) centreOn(document.querySelector('#v13list > .ah > .ah-div'));
        if (AH.to) centreOn(document.querySelector('#v13list > .ah [data-ahk="' + (AH.to === 'gate' ? 'g:' + ((AHD[AH.pid || 'tl'].blocks.filter(function (b) { return b.mine; })[0] || {}).key) : AH.to) + '"]'));
        if (AH.dy) setTimeout(function () { window.scrollBy(0, AH.dy); }, 60);
        setTimeout(function () { ahMapTick(); if (typeof ctSoon === 'function') ctSoon(); }, 120);
        if (AH.tap) setTimeout(function () { var pb2 = document.querySelector('#tabbar [data-tab="plan"]'); if (pb2) pb2.click(); }, 200);
        setTimeout(function () {
          var pid = ahPid(); if (!pid) return;
          if (AH.ms) ahMsSheet(pid, AH.ms);
          else if (AH.then === 'order') ahOrderSheet(pid);
          else if (AH.then === 'ask') ahAskSheet(pid, !!AHD[pid].none);
        }, 300);
      };
      if (AH.home && !AH.deskback) { if (AH.tap) setTimeout(then, 300); return; }
      if (AH.proj || AH.deskback) { var r = document.querySelector('.sg-row[data-sgp="' + (AH.pid || 'tl') + '"]'); if (r) r.click(); setTimeout(then, REDUCED ? 1100 : 2600); }
    })();
  })();
