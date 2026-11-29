  /* ================= v56: the outside review's blockers fixed, then the design frozen (decisions/questions/P-005-freeze.md: "All as reccomended").
     The review: docs/design/audit-2026-11-29-v55-outside.md, B1 to B8 and majors 3 and 9, each as its "Smallest fix" says, B1 as an example and
     B7 by taking the magnifier out. Words fixed at their source by v56.py's rep() where an earlier layer writes them; what is left here:
     B1 the open Design gate as an uncounted example in Needs you's "Other kinds of ask" (GR.open is false, so the list, the map, the phase menu,
     About and the Context view keep it passed, and every count drops it: home 2, the badge 2, Needs you 2, the timeline's pill 1);
     B2 the phase heading's new count read from the bell's, on a line of its own; B3 the Words sheet in the card map's glossary;
     B4 role names in the card map's words (the Critic, the scheduler, the spec writer's pack, the user stand-in), on screen only;
     B5 Checking and Can't read never saying "nothing waits"; B6 the Nothing-waiting and First-open states for the bell and Needs you;
     B8 the widget's map: the filter button's corner, the chip's own row, the window's words off main's line, the gate line captioned;
     major 3 "Can't be undone" on every choice that closes or kills, before any tap; major 9 Answered rows plain words first, the key in grey.
     Elements are found by data attributes: data-fz on what this layer adds. window.__fz exposes its state for the checks. ================= */
  var FZ = { irr: { kill: 1, stop: 1, 're-scope': 1, drop: 1 } };

  /* ---------- B1: the open gate, one of the other kinds of ask: an example, counted nowhere; its sheet (GateOpen) opens from there ---------- */
  NY_KINDS.unshift({ k: 'gate', p: 'tl', ev: 'A gate open for your ruling', code: 'Design gate · case 2', q: 'May the timeline work go into Design?',
    why: 'Holds up the Design phase', wait: 'drawn as it stood on 13 Nov, before you said proceed', btn: 'Read the case and rule' });
  var _nyKindRow56 = nyKindRow;
  nyKindRow = function (x, n) {
    var h = _nyKindRow56(x, n);
    return x.k === 'gate' ? h.replace('<span>waiting ' + esc(x.wait) + '</span>', '<span>' + esc(x.wait) + '</span>').replace('class="pr-row ny-krow"', 'class="pr-row ny-krow" data-fz="gate"') : h;
  };
  var _nySheet56 = nySheet;
  nySheet = function (k) { if (k === 'gate') { grGate(); return; } return _nySheet56(k); };

  /* ---------- B6: Nothing waiting: the Needs-you tab's sentence, its Waiting count, the badge, the pill and the tab's label say nothing waits ---------- */
  function fzCalm() { return NP.s === 'calm'; }
  var _nyCount56 = nyCount;
  nyCount = function () { return fzCalm() ? 0 : _nyCount56(); };
  var _nyHtml56 = nyHtml;
  nyHtml = function () { var h = _nyHtml56(); return fzCalm() ? h.replace(/<b>0 things wait on you\.<\/b>/, '<b>Nothing waits on you.</b>') : h; };
  var _nyTabs56 = nyTabs;
  nyTabs = function () {
    var r = _nyTabs56.apply(this, arguments), b = document.querySelector('#tabbar [data-tab="needs"]');
    if (b && fzCalm() && b.getAttribute('aria-label') !== 'Needs you, nothing waiting') b.setAttribute('aria-label', 'Needs you, nothing waiting');
    return r;
  };
  /* the timeline's phase heading counts what waits too ("1 thing waits on you"): dropped while nothing waits */
  function fzCalmHeads() {
    [].forEach.call(document.querySelectorAll('#v13list .v13phh .l3'), function (l) {
      var w = /( · )?\d+ things? waits? on you/;
      if (fzCalm()) { [].forEach.call(l.childNodes, function (n) { if (n.nodeType === 3 && w.test(n.nodeValue)) { n.__fz = n.__fz || n.nodeValue; n.nodeValue = n.nodeValue.replace(w, ''); } }); }
      else [].forEach.call(l.childNodes, function (n) { if (n.nodeType === 3 && n.__fz) { n.nodeValue = n.__fz; n.__fz = null; } });
    });
  }

  /* and home's phase series for the widget says it waits on you (v45's label): not while nothing waits */
  function fzCalmLabels() {
    [].forEach.call(document.querySelectorAll('#view .ps45[aria-label]'), function (x) {
      var l = x.getAttribute('aria-label');
      if (fzCalm() && /, waiting on you$/.test(l)) { x.dataset.fzlab = l; x.setAttribute('aria-label', l.replace(/, waiting on you$/, '')); }
      else if (!fzCalm() && x.dataset.fzlab) { x.setAttribute('aria-label', x.dataset.fzlab); delete x.dataset.fzlab; }
    });
  }

  /* ---------- B6: First open: the bell has nothing to compare with, and no "new" count shows anywhere ---------- */
  var _blCount56 = blCount;
  blCount = function (p) { return NP.s === 'first' ? 0 : _blCount56(p); };
  var _blBellInner56 = blBellInner;
  blBellInner = function () {
    if (NP.s !== 'first') return _blBellInner56();
    return '<div class="kd">' + BLI.bell + 'Since you last looked</div><h2 data-fz="first">Nothing to compare yet: this is your first look</h2>' +
      '<p class="bl-since">From your next visit, this shows what happened since this one, and the bell gets its dot when something is new. Nothing is marked new until then.' + BL_EX + '</p>' + blNeedsLine();
  };
  var FZ_FIRSTLAB = 'Since you last looked: nothing to compare yet, this is your first look';
  function fzBell() {
    [].forEach.call(document.querySelectorAll('[data-jump-needs]'), function (b) {
      if (NP.s === 'first') { if (b.getAttribute('aria-label') !== FZ_FIRSTLAB) b.setAttribute('aria-label', FZ_FIRSTLAB); }
      else if (b.getAttribute('aria-label') === FZ_FIRSTLAB) { b.dataset.blw = ''; }   /* blDot writes it again */
    });
  }

  /* ---------- B2: the phase heading's "new since you looked" reads the bell's count (7), clears with Mark as seen, and has a line of its own ---------- */
  function fzNewc() {
    var c = BL.st.seen ? 0 : blCount('tl'), t = c ? c + ' new since you looked' : '';
    [].forEach.call(document.querySelectorAll('.pp-newc'), function (x) {
      if (x.textContent !== t) x.textContent = t;
      if (x.classList.contains('qp-gone') !== !c) x.classList.toggle('qp-gone', !c);
      var pr = x.previousSibling; if (pr && pr.nodeType === 3 && / · $/.test(pr.nodeValue)) pr.nodeValue = pr.nodeValue.replace(/ · $/, '');
      var l3 = x.parentNode; if (l3 && !l3.classList.contains('fz-l3')) l3.classList.add('fz-l3');
    });
  }

  /* ---------- B3: the Words sheet: strike, tests, automatic checks, the stop card and who does the work, copied from the card map's glossary ---------- */
  (function () {
    var sec = function (n) { return PWGL.filter(function (s) { return s[0] === n; })[0]; };
    var who = sec('Who does the work'), words = sec('Words');
    if (who) {
      var W = {}; who[1].forEach(function (e) { W[e[0]] = e; });
      W['Test writer'] = ['Test writer', 'Writes the tests before the work: visible locked tests, and hidden ones the builder never sees.'];
      W['Builder'] = ['Builder', 'Does the work the spec asks for, against those tests.'];
      W['Researcher'] = ['Researcher', 'Answers a research question, in a memo with its sources.'];
      W['Source checker'] = ['Source checker', 'Checks a research memo’s sources.'];
      W['User stand-in'] = ['User stand-in', 'A simulated user who says at a gate whether the work would be taken up. Not needed where you are the user.'];
      var order = ['The workers are AI', 'Chief of Staff', 'Scheduler (the Orchestrator)', 'Spec writer', 'Test writer', 'Builder', 'The reviewer', 'The Critic', 'Triage',
        'Researcher', 'Source checker', 'User stand-in', 'Helpers', 'Session names', 'Handover needed'];
      var rest = who[1].filter(function (e) { return order.indexOf(e[0]) < 0; });
      who[1] = order.filter(function (k) { return W[k]; }).map(function (k) { return W[k]; }).concat(rest);
    }
    if (words) {
      var out = [];
      words[1].forEach(function (e) {
        if (e[0] === 'Strike') out.push(['Strike', 'A mark in the team’s track record that the spec writer’s work was at fault. Re-specify gives one; criteria-wrong and checks-wrong don’t. These records show no other consequence.']);
        else if (e[0] === 'Stop card') out.push(['Stop card', 'The question you get when work stops: after three failed rounds of a check (Triage first traces why), or when a stage uses up its session budget.']);
        else if (e[0] === 'Criteria, checks') {
          out.push(['Tests', 'Written before the work by the test writer: visible locked tests, and hidden ones the builder never sees. The card word checks-wrong means these.']);
          out.push(['Automatic checks', 'What runs on the builder’s work and on a pull request: the form, the rules, the build and the tests. Not the tests themselves.']);
        }
        else if (e[0] === 'Milestone') out.push(['Milestone', 'A major achievement within a phase. Its checks say what must be true for it to count as reached.']);
        else out.push(e);
      });
      words[1] = out;
    }
  })();

  /* ---------- B4: one name per role, the card map's (Who works): applied to the words on screen only, as v52 does, never to the data's keys ---------- */
  (function () {
    var R = [
      [/\bThe gate Critic\b/g, 'The Critic'], [/\bthe gate Critic\b/g, 'the Critic'],
      [/\bthe readiness reviewer\b/g, 'the Critic'], [/\bthe gate reviewer\b/g, 'the Critic'],
      [/\bthe orchestrator\b/g, 'the scheduler'], [/\btwo orchestrator tools\b/g, 'two scheduler tools'],
      [/\bDefiner pack\b/g, 'the spec writer’s pack'],
      [/\bUser representative\b/g, 'User stand-in'], [/\buser representative\b/g, 'user stand-in']
    ];
    function fix(t) { for (var i = 0; i < R.length; i++) t = t.replace(R[i][0], R[i][1]); return t; }
    function walk(n) {
      if (n.nodeType === 3) { var v = n.nodeValue, w = fix(v); if (w !== v) n.nodeValue = w; return; }
      if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
      ['title', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v) { var w = fix(v); if (w !== v) n.setAttribute(a, w); } });
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
    }
    var busy = false;
    new MutationObserver(function (ms) {
      if (busy) return; busy = true;
      try { ms.forEach(function (m) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }); } finally { busy = false; }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    walk(document.body);
    FZ.roles = R;
  })();

  /* ---------- B5: Checking: home's quiet line leaves out the project being read; Can't read: Model-Lab's line and About say so ---------- */
  function fzQuiet() {
    var l1 = document.querySelector('#view [data-sgq] .l1'); if (!l1) return;
    var tx = l1.parentNode, chk = tx.querySelector('.fz-chk');
    if (NP.s === 'checking') {
      var t = 'Nothing waits on you in operating model, Model-Lab'; if (l1.textContent !== t) l1.textContent = t;
      if (!chk) tx.insertAdjacentHTML('beforeend', '<span class="l2 fz-chk" data-fz="checking"><i class="fz-run" aria-hidden="true"></i>Checking portfolio…</span>');
    } else if (chk) chk.remove();
  }
  if (typeof AHD !== 'undefined' && AHD.ml && AHD.ml.sum) {
    var FZ_MLSUM = AHD.ml.sum, FZ_MLCANT = { long: 'Can’t read since ' + NP_CANT + ' · tap for what to do', short: 'Can’t read since ' + NP_CANT };
    Object.defineProperty(AHD.ml, 'sum', { configurable: true, get: function () { return NP.s === 'cant' ? FZ_MLCANT : FZ_MLSUM; } });
  }
  if (typeof DCC !== 'undefined' && DCC['sum:ml']) {
    var FZ_MLNEXT = DCC['sum:ml'].next;
    Object.defineProperty(DCC['sum:ml'], 'next', { configurable: true, enumerable: true, get: function () { return NP.s === 'cant' ? 'Unknown while the desk can’t read it.' : FZ_MLNEXT; } });
  }

  /* ---------- major 3: every choice that closes or ends work says "Can't be undone" on the card itself, before any tap ---------- */
  function fzIrr() {
    [].forEach.call(document.querySelectorAll('.opt'), function (o) {
      if (o.querySelector('.gr-irr')) return;
      var k = o.querySelector('.pw-key'), key = k && k.textContent.trim().toLowerCase(); if (!key || !FZ.irr[key]) return;
      var b = o.querySelector('b'); if (!b) return;
      b.insertAdjacentHTML('afterend', '<span class="gr-irr" data-fz="irr">Can’t be undone</span>'); o.classList.add('gr-kill');
    });
  }

  /* ---------- major 9: Answered rows lead with the plain answer; the system's key after it, in grey (PlainTitle) ---------- */
  (function () {
    var P = {
      'S-011 widths · A': ['You chose phones 360 and 414 points wide', 'the timeline fits them, with no sideways scroll', '“360 and 414” · S-011 widths · A'],
      'S-011 M8 reading · A': ['You chose to accept the reading', 'every waiting thing reaches your phone by name, aiming at 5 minutes, with no promised time', '“Accept the reading” · S-011 M8 reading · A'],
      'Definer pack · A': ['You chose to let the spec writer read more', 'it may read the work’s experiment files and your answers', '“Fix the pack” · the spec writer’s pack · A'],
      'Stop card 4 · S-010': ['You chose to start a fresh spec', 'a new spec replaces the first one, its spec reviews start again from zero, and it is not a strike', 'criteria-wrong · Stop card 4 · S-010'],
      'Model 3.7.3 · A': ['You chose to take the spec-number fix now', 'the desk takes the operating model’s fix (3.7.3) before any new spec is numbered', '“Take 3.7.3 now” · Model 3.7.3 · A'],
      'Critic pack · A': ['You chose to let the reviewer read more', 'it may read the experiment files and its own earlier review', '“Fix the pack” · Critic pack · A'],
      'Design gate · dor-3': ['You chose to go on into Design', 'the timeline work went from Discovery into Design', '“Proceed” · Design gate · dor-3'],
      'Design gate · dor-2': ['You chose to hold the gate for a better case', 'the case for going on was written again and read again', '“Hold for case 2” · Design gate · dor-2'],
      'Readiness card · dor-fail-1': ['The brief was sent back to be fixed, for you under your standing proxy', 'its readiness check then passed', 'resubmit · Readiness card · dor-fail-1']
    };
    NY_ANS.forEach(function (a) { var p = P[a.code]; if (!p) return; a.say = p[0]; a.what = p[1]; a.code = p[2]; });
  })();

  /* ---------- B8: the widget's map (any map where the same faults would show): the filter button's corner kept clear of the stations, as The
     timeline's map is; the milestone chip on a row of its own, clear of the fold handle and the gate flag; the window's words never on main's
     line; and room on the gate line for its caption. A map with one lane gets main further down and a row for the chip. ---------- */
  var FZ_MAP = { corner: 38, lane1: 64, chipRow: 46, force: 0 };   /* the filter button's corner (30 high, 8 clear); one lane's distance to main; the chip's row */
  var _mapData56 = mapData;
  mapData = function () {
    FZ_MAP.force = 0;
    var L = _mapData56.apply(this, arguments); if (!L || !L.sps || !L.fit) return L;
    /* one lane: the window's words wrap to three lines under it (about 36 high) and would sit on main's line, 40 below: main moves down
       (v30's mapData reads FZ_MAP.force, by v56.py's rep) */
    if (L.lanes === 1 && FITLANE < FZ_MAP.lane1) { FZ_MAP.force = FZ_MAP.lane1; L = _mapData56.apply(this, arguments); FZ_MAP.force = 0; L.fz1 = 1; }
    /* the filter button sits in the inner box's top right corner: if a station reaches into it, the map moves down by the overlap */
    var W = L.w, top = 1e9;
    L.sps.forEach(function (s) { var y = L.ym - FITLANE * s.lane; s.evs.forEach(function (ev) { var x = L.X[ev.k]; if (x + 10.5 > W - FZ_MAP.corner && y - 10.5 < FZ_MAP.corner) top = Math.min(top, y - 10.5); }); });
    var dy = top < 1e9 ? Math.ceil(FZ_MAP.corner - top) : 0, ch = L.fz1 ? FZ_MAP.chipRow : 0;
    L.ym += dy; L.h += dy + ch; L.fzdy = dy; L.fzch = ch;
    return L;
  };
  var _fitSVG56 = fitSVG;
  fitSVG = function (L) {
    var svg = _fitSVG56(L); if (!L || !L.fzch) return svg;
    return svg.replace('<svg class="v13map', '<svg data-fzch="' + L.fzch + '" class="v13map');
  };
  /* the chip: on its own row, above the fold handle, left of the gate line's flag */
  function fzChip() {
    var vp = document.querySelector('#v13band .v13vp'), chip = vp && vp.querySelector('.sl-chip'), svg = vp && vp.querySelector('#v13in svg');
    if (!chip || !svg) return;
    var row = svg.getAttribute('data-fzch') === String(FZ_MAP.chipRow);
    if (chip.classList.contains('fz-row') !== row) chip.classList.toggle('fz-row', row);
  }

  /* ---------- keeping it all drawn as the earlier layers redraw ---------- */
  function fzApply() { fzNewc(); fzCalmHeads(); fzCalmLabels(); fzBell(); fzQuiet(); fzIrr(); fzChip(); }
  var fzObs = new MutationObserver(function () { if (!fzObs.raf) fzObs.raf = requestAnimationFrame(function () { fzObs.raf = 0; try { fzApply(); } catch (err) { console.error(err); } }); });
  fzObs.observe(document.body, { childList: true, subtree: true });
  setTimeout(fzApply, 80);
  window.__fz = { FZ: FZ, map: FZ_MAP, apply: fzApply, ny: NY, np: NP, bl: BL };
