  /* ================= v55: the bell and More (bell.js), round 9, answer 20 (decisions/questions/P-005-design-round-9.md): "Go with all of
     your recommendations", to the options page docs/design/mockups/options-r9-bell/ (recommended there: A for the bell, A for More).
     This is option A of both, from that page's bl.js as drawn and checked there, with option B (the band on home, the page with Back),
     the "now" phones and the phone's hash left out.
     The bell: a tap opens a sheet, "Since you last looked": since when (13 Nov, 11:00 pm, an EXAMPLE: no record keeps when you last
     looked, records request item 8) to the mockup's clock, grouped by project, oldest first, each entry two lines (plain words cut at two
     lines with a fade, then its time and codes in grey); a tap lands on the event; what waits on you is not here (a line points to Needs
     you); projects with nothing new share one line; alerts sent "not recorded yet"; Mark as seen. Its dot means "new since you looked"
     (its label says so, with the count); the Needs-you badge keeps meaning "waiting on you".
     More: a sheet in four parts: Notifications (one switch, off; the phone's ask drawn as an EXAMPLE step after the tap; what sends an
     alert, from the rulings), Usage (only numbers the records hold; the rest "Not recorded yet"), Words (the glossary sheet), Mockup only
     (the feed preview and the four states, moved here unchanged from v54's menu).
     With them, the faults the options page found: home's "9 new since you looked" (v40's fixed example) reads the bell's own count for
     that project (7 for the timeline) and clears with Mark as seen; the operating model's home row names its latest event (handover
     part 11, 6:05 am) rather than 13 Nov, 10:56 pm; the glossary sheet says spec review and the reviewer, as answer 13 ruled
     (docs/design/cards/README.md, Glossary), and says what the bell's dot means.
     Elements carry data attributes (data-bl on the sheets; data-blgo on an entry; data-blseen; data-blneeds; data-blsw on the switch;
     data-blask; data-blsec on a section; data-blwords; data-blfeed and data-blst for Mockup only), and checks find them by those.
     window.__bl exposes the entries for the checks. ================= */
  var BL = { st: { seen: false, notif: 'off' } };   /* seen or not; notifications off, ask, on or denied */
  var BL_EX = ' <i class="pw-ex">example</i>';
  var BLI = {
    chev: '<svg class="kn-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>',
    x: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>',
    ev: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/></svg>',
    start: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.6v8.8L12.4 8z" fill="currentColor"/></svg>',
    ho: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10"/></svg>',
    rev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4"/></svg>',
    dec: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3 3 6.6-6.8"/></svg>',
    merge: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="4.5" cy="3.8" r="1.6"/><circle cx="4.5" cy="12.2" r="1.6"/><circle cx="11.5" cy="8" r="1.6"/><path d="M4.5 5.4v5.2M4.5 5.6c0 2.2 2.4 2.4 5.4 2.4"/></svg>',
    bell: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5h8l-1-1.6V7a3 3 0 0 0-6 0v2.9zM6.8 13.4a1.3 1.3 0 0 0 2.4 0"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3.2h4a1.5 1.5 0 0 1 1 .5 1.5 1.5 0 0 1 1-.5h4v9.4H9a1 1 0 0 0-1 .8 1 1 0 0 0-1-.8H3zM8 3.7v9.6"/></svg>'
  };
  var BL_LAST = '13 Nov, 11:00 pm', BL_NOW = '11:25 am';

  /* ---------- the entries: the mockup's own events after the last look and before its clock, oldest first ----------
     Things that wait on you are not here (the 9:42 am stop card is in Needs you). Commits roll up into the step they serve (v51). */
  var BL_E = [
    { id: 'tl1', p: 'tl', go: 'ho:p11', ic: 'ho', t: 'A session handed over: the spec-number fix built and taken, stop card 4 answered, the first mockup made',
      c: '6:05 am · Handover · part 11 · Chief of Staff' },
    { id: 'tl2', p: 'tl', go: '2.2.2.1', ic: 'dec', t: 'Your answer to stop card 4 was applied: a new spec, its reviews counted from zero again, not a strike',
      c: '6:07 am · Decision · 2.2.2.1 · S-011' },
    { id: 'tl3', p: 'tl', go: '2.2.2.3', ic: 'rev', t: 'The new spec failed its first review, on its first draft with your six answers',
      c: '6:29 am · Spec review 1 · 2.2.2.3 · 1 commit rolled up' },
    { id: 'tl4', p: 'tl', go: 'start:c2', ic: 'start', t: 'A new AI session started, to follow the new spec through its reviews and file the rulings they raise',
      c: '7:52 am · Session starts · Chief of Staff · 1 h 47 min after part 11' },
    { id: 'tl5', p: 'tl', go: '2.2.2.5', ic: 'merge', t: 'Your answers to three questions were merged: the phone widths, M8’s reading, the spec writer’s files',
      c: '8:46 am · Merge · 2.2.2.5 · PR #446' },
    { id: 'tl6', p: 'tl', go: '2.2.2.6', ic: 'rev', t: 'The spec failed its second review, after the fixes from its first',
      c: '9:14 am · Spec review 2 · 2.2.2.6 · 1 commit rolled up' },
    { id: 'tl7', p: 'tl', go: '2.2.2.9', ic: 'rev', t: 'The spec failed its third review, on files and one rule’s wording; Triage then looked for why',
      c: '9:36 am · Spec review 3 · 2.2.2.9 · Process fault · 1 commit rolled up' },
    { id: 'om1', p: 'om', go: 'ho:p11', ic: 'ho', t: 'The session that made the spec-number fix here (released as 3.7.3) and wrote two lessons handed over',
      c: '6:05 am · Handover · part 11 · its work here: PRs #58 and #59, before you looked' }
  ];
  var BL_PN = { tl: 'The timeline', om: 'operating model' };
  var BL_QUIET = 'Nothing new in the Home-screen widget (last 4 Nov), Model-Lab (last 13 Nov, 7:06 pm) or portfolio (last 12 Nov).';
  function blCount(p) { return BL_E.filter(function (e) { return !p || e.p === p; }).length; }

  function blRows(list) {
    return '<ul class="bl-rows">' + list.map(function (e) {
      return '<li><button type="button" class="gr-rrow" data-blgo="' + e.id + '"><span class="gr-ri">' + BLI[e.ic] + '</span><span class="gr-rt"><b>' + esc(e.t) + '</b><small class="pw-code">' + esc(e.c) + '</small></span>' + BLI.chev + '</button></li>'; }).join('') + '</ul>';
  }
  function blGroups() {
    return ['tl', 'om'].map(function (p) { var l = BL_E.filter(function (e) { return e.p === p; });
      return '<div class="bl-gh"><b>' + esc(BL_PN[p]) + '</b><span><b>' + l.length + '</b> new</span></div>' + blRows(l); }).join('');
  }
  function blSinceLine() { return '<p class="bl-since">Since ' + BL_LAST + BL_EX + ', when you last looked, to now, ' + BL_NOW + '. Oldest first, as the timeline reads.</p>'; }
  function blNeedsLine() { return '<p class="bl-not">What waits on you is in Needs you, not here.<button type="button" class="bl-link" data-blneeds="1">Needs you' + BLI.chev + '</button></p>'; }
  function blSentLine() { return '<p class="bl-quiet">Alerts sent to your phone in that time: not recorded yet.</p>'; }
  function blClearText() { return 'Nothing new since you looked at ' + BL_NOW + '.'; }
  function blFade(root) { [].forEach.call((root || document).querySelectorAll('.bl-rows .gr-rt b'), function (b) { b.classList.toggle('bl-cut', b.scrollHeight > b.clientHeight + 1); }); }

  /* ---------- a sheet of our own, on v54's sheet (.kn-sheet) ---------- */
  var blSheetEl = null;
  function blClose(instant) {
    if (!blSheetEl) return; var s = blSheetEl; blSheetEl = null;
    s.sheet.classList.remove('on'); s.scrim.classList.remove('on');
    setTimeout(function () { s.sheet.remove(); s.scrim.remove(); }, instant || REDUCED ? 0 : 260);
  }
  function blOpen(inner, label, kind) {
    blClose(true); if (typeof knClose === 'function') knClose(); closeLayers(true);
    var scrim = document.createElement('div'), sheet = document.createElement('div');
    scrim.className = 'kn-scrim'; sheet.className = 'kn-sheet pw-glsheet bl-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', label); sheet.setAttribute('data-bl', kind);
    sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><button type="button" class="x" aria-label="Close"><span>' + BLI.x + '</span></button>' + inner;
    document.body.appendChild(scrim); document.body.appendChild(sheet); blSheetEl = { scrim: scrim, sheet: sheet };
    scrim.addEventListener('click', function () { blClose(); }); sheet.querySelector('.x').addEventListener('click', function () { blClose(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); blFade(sheet); var f = sheet.querySelector('.x'); if (f) f.focus({ preventScroll: true }); }); });
    return sheet;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && blSheetEl) blClose(); });

  /* ---------- the bell, A: the sheet ---------- */
  function blBellInner() {
    if (BL.st.seen) return '<div class="kd">' + BLI.bell + 'Since you last looked</div><h2>Nothing new</h2><p class="bl-since">You looked at ' + BL_NOW + '. Anything that happens from now shows here, with a dot on the bell.</p>' + blNeedsLine();
    return '<div class="kd">' + BLI.bell + 'Since you last looked</div><h2>' + blCount() + ' things happened while you were away</h2>' + blSinceLine() + blGroups() +
      '<p class="bl-quiet">' + esc(BL_QUIET) + '</p>' + blNeedsLine() + blSentLine() +
      '<div class="bl-acts"><button type="button" class="bl-main" data-blseen="1">Mark as seen</button></div>';
  }
  function blBellSheet() { return blOpen(blBellInner(), 'Since you last looked', 'bell'); }

  /* ---------- the bell's dot: new since you looked (A and B), not what waits on you ---------- */
  function blDot() {
    var n = BL.st.seen ? 0 : blCount(), want = String(n);
    [].forEach.call(document.querySelectorAll('[data-jump-needs]'), function (b) {
      if (b.dataset.blw === want) return; b.dataset.blw = want;
      b.classList.toggle('has-dot', n > 0);
      b.innerHTML = (n > 0 ? UI.bellOn + '<span class="bdot"></span>' : UI.bell);
      b.setAttribute('aria-label', n > 0 ? 'New since you last looked: ' + n : 'Nothing new since you last looked');
    });
    /* home's project line ("9 new since you looked", v34's example) says the bell's own count for that project */
    [].forEach.call(document.querySelectorAll('#view .sg-grp'), function (g) { var r = g.querySelector('.sg-row[data-sgp]'), nw = g.querySelector('.fh-pline .new'); if (!r || !nw) return;
      var c = BL.st.seen ? 0 : blCount(r.getAttribute('data-sgp')), tx = c ? c + ' new since you looked' : 'nothing new';
      if (nw.dataset.blw === tx) return; nw.dataset.blw = tx; nw.innerHTML = (c ? '<i></i>' : '') + esc(tx); });
    if (BL.st.seen) [].forEach.call(document.querySelectorAll('.pp-dot, .pp-newc'), function (x) { x.classList.add('qp-gone'); });
  }
  function blSeen() {
    BL.st.seen = true; blDot();
    if (blSheetEl && blSheetEl.sheet.dataset.bl === 'bell') { blSheetEl.sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><button type="button" class="x" aria-label="Close"><span>' + BLI.x + '</span></button>' + blBellInner();
      blSheetEl.sheet.querySelector('.x').addEventListener('click', function () { blClose(); }); blSheetEl.sheet.scrollTop = 0; }
  }

  /* ---------- an entry tapped: open its project, land on its event ---------- */
  function blFind(go) {
    if (/^(ho|start):/.test(go)) return document.querySelector('#v13list [data-se="' + go + '"]');
    var n = document.querySelector('#v13list .no4[data-pwn="' + go + '"]'); return n ? n.closest('.v13ev') : null;
  }
  function blLand(go) {
    if (/^(ho|start):/.test(go)) seGo(go);
    var t0 = Date.now();
    (function find() {
      var el = blFind(go);
      if (el && el.offsetParent) { if (!/^(ho|start):/.test(go)) r8Centre(el, false);
        [].forEach.call(document.querySelectorAll('.bl-hit'), function (x) { x.classList.remove('bl-hit'); });
        el.classList.add('bl-hit'); el.setAttribute('data-blhit', go);
        setTimeout(function () { var e2 = blFind(go); if (!e2) return; if (!/^(ho|start):/.test(go)) r8Centre(e2, false); e2.classList.add('bl-hit'); e2.setAttribute('data-blhit', go);
          var bb = document.getElementById('v13band'), top = bb ? bb.getBoundingClientRect().bottom : 0, rc = e2.getBoundingClientRect(); if (rc.top < top + 8) window.scrollBy(0, rc.top - top - 12);   /* a card taller than the room below the map card: its top just under it */
          setTimeout(function () { e2.classList.remove('bl-hit'); }, 6000); }, /^(ho|start):/.test(go) ? 2000 : 1300);   /* after seGo's own last re-centring (up to 650 ms after the item shows, then 1100 ms) */
        return; }
      if (Date.now() - t0 < 5000) setTimeout(find, 150);
    })();
  }
  function blGo(id) {
    var e = BL_E.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    blClose(true); var wait = REDUCED ? 1100 : 2600;
    if (typeof state !== 'undefined' && state.view === 'proj' && state.proj === e.p) { blLand(e.go); return; }
    var openIt = function () { var r = document.querySelector('.sg-row[data-sgp="' + e.p + '"]'); if (r) r.click(); setTimeout(function () { blLand(e.go); }, wait); };
    if (typeof state !== 'undefined' && state.view === 'proj') { var bk = document.getElementById('back'); if (bk) bk.click(); setTimeout(openIt, wait); } else openIt();
  }

  /* ---------- More: Notifications, Usage, Words, Mockup only ---------- */
  var BL_USE = [
    ['The timeline', '4.1 million tokens', '60 helpers, in 6 of its 9 AI sessions since 10 Nov (4,139,805). The other 3 sessions record no helpers; one’s handover counts seven, about 450k, not in its lines.'],
    ['Model-Lab', '29.0 million tokens', '339 helpers, in its 18 AI sessions since 1 Nov (29,048,413); 67 of them report no tokens.'],
    ['Home-screen widget', 'Not recorded', 'No session line names it.'],
    ['operating model', 'Not recorded', 'It keeps no session lines; the session that worked there on 13 Nov records no helpers.'],
    ['portfolio', 'Not recorded', 'It keeps no session lines.']
  ];
  function blSwHtml() {
    var on = BL.st.notif === 'on', s = { off: 'Off. Your phone asks first, after you tap.', ask: 'Waiting for your phone’s answer.', on: 'On for this iPhone.', denied: 'Not allowed. You can allow it later in your iPhone’s Settings, under Desk.' }[BL.st.notif];
    return '<div class="bl-sw"><span class="t"><b id="bl-swl">Phone notifications</b><small>' + esc(s) + '</small></span><button type="button" class="br-sw" role="switch" data-blsw="1" aria-checked="' + on + '" aria-labelledby="bl-swl"><i></i></button></div>' +
      (BL.st.notif === 'ask' ? '<div class="bl-ask" data-blask="box"><div class="cap">Your phone asks' + BL_EX + '</div><b>“Desk” Would Like to Send You Notifications</b><p>Notifications may include alerts, sounds and icon badges. These can be configured in Settings.</p>' +
        '<div class="btns"><button type="button" data-blask="deny">Don’t Allow</button><button type="button" data-blask="allow">Allow</button></div></div>' : '');
  }
  function blMoreInner(page) {
    var mk = function (x, on) { return '<span class="ck">' + (on ? UI.check : '') + '</span>'; };
    return '<div class="bl-m">' + (page ? '<h1>More</h1>' : '<div class="kd">More</div><h2>Settings and usage</h2>') +
      '<section data-blsec="notif"><h3>Notifications</h3><div data-blswbox="1">' + blSwHtml() + '</div>' +
        '<p class="bl-mcap">What sends one</p><ul class="ck">' +
          '<li><span class="m yes" aria-hidden="true"></span><span>Something starts waiting on you<small>The scheduler’s run on GitHub sends it as it raises the card. A tap opens it, checked fresh first.</small></span></li>' +
          '<li><span class="m yes" aria-hidden="true"></span><span>A deploy waits for your approval<small>It counts as waiting on you until you approve it.</small></span></li>' +
          '<li><span class="m no" aria-hidden="true"></span><span>Not: a pull request the automatic job merges by itself<small>Only one it leaves for you.</small></span></li></ul>' +
        '<p class="ex">Only to the desk added to your iPhone’s Home Screen. Alerts sent so far: not recorded yet.</p></section>' +
      '<section data-blsec="usage"><h3>Usage</h3><p class="bl-mcap">Helpers’ tokens, as each helper’s own line reports them, to now (14 Nov, ' + BL_NOW + ')</p><ul class="ck">' +
        BL_USE.map(function (u) { var nr = /^Not/.test(u[1]); return '<li><span>' + esc(u[0]) + '<small>' + esc(u[2]) + '</small></span><span class="v' + (nr ? ' nr' : '') + '">' + esc(u[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<ul class="ck" style="margin-top:10px">' +
          '<li><span>Each session’s own tokens, and how much of its context it used<small>Its end line has the fields; all are blank.</small></span><span class="v nr">Not recorded yet</span></li>' +
          '<li><span>GitHub Actions minutes this month<small>The desk you use today reads them from GitHub; the mockup holds no reading.</small></span><span class="v nr">Not recorded yet</span></li>' +
          '<li><span>Spend<small>No project records what it spends yet.</small></span><span class="v nr">Not recorded yet</span></li></ul>' +
        '<p class="ex">Your spend ceiling, and its alert at 80%, show here once a spend record exists. The ceiling itself is still blank in the project’s charter.</p></section>' +
      '<section data-blsec="words"><h3>Words</h3><ul class="bl-mlist"><li><button type="button" class="bl-mrow" data-blwords="1">' + BLI.book.replace('<svg', '<svg width="22" height="22"') + '<span>What the words mean</span>' + BLI.chev + '</button></li></ul>' +
        '<p class="ex">The words the desk uses, and who does the work: the same sheet as ? on home.</p></section>' +
      '<section data-blsec="mock"><h3>Mockup only</h3><p class="bl-mcap">Preview the feed</p><ul class="bl-mlist">' +
        ['live', 'late', 'stopped'].map(function (x) { return '<li><button type="button" class="bl-mrow" data-blfeed="' + x + '" aria-pressed="' + (state.feed === x) + '">' + (x === 'live' ? UI.feed : UI.eye) + '<span>' + { live: 'Live feed', late: 'Late feed', stopped: 'Stopped feed' }[x] + '</span>' + mk(x, state.feed === x) + '</button></li>'; }).join('') + '</ul>' +
        '<p class="bl-mcap">Preview a state</p><ul class="bl-mlist">' +
        NP_STATES.map(function (x) { return '<li><button type="button" class="bl-mrow" data-blst="' + x[0] + '" aria-pressed="' + (NP.s === x[0]) + '">' + UI.eye + '<span>' + esc(x[1]) + '</span>' + mk(x[0], NP.s === x[0]) + '</button></li>'; }).join('') + '</ul></section></div>';
  }
  function blMore() { return blOpen(blMoreInner(false), 'More', 'more'); }
  function blMoreRoot() { return document.querySelector('[data-bl="more"]'); }
  function blSwRedraw() { var r = blMoreRoot(), box = r && r.querySelector('[data-blswbox]'); if (box) box.innerHTML = blSwHtml(); }
  function blMoreClose() { blClose(true); }

  /* ---------- taps ---------- */
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-jump-needs]')) { e.stopImmediatePropagation(); e.preventDefault(); blBellSheet(); return; }
    if (t.closest('[data-menu]')) { e.stopImmediatePropagation(); e.preventDefault(); blMore(); return; }
    var sn = t.closest('[data-blseen]'); if (sn) { e.stopImmediatePropagation(); e.preventDefault(); blSeen(); return; }
    var g = t.closest('[data-blgo]'); if (g) { e.stopImmediatePropagation(); e.preventDefault(); blGo(g.dataset.blgo); return; }
    var nd = t.closest('[data-blneeds]'); if (nd) { e.stopImmediatePropagation(); e.preventDefault(); blClose(true); var tb = document.querySelector('#tabbar [data-tab="needs"]'); if (tb) tb.click(); return; }
    var sw = t.closest('[data-blsw]'); if (sw) { e.stopImmediatePropagation(); e.preventDefault();
      BL.st.notif = BL.st.notif === 'on' ? 'off' : 'ask'; blSwRedraw(); var b2 = blMoreRoot() && blMoreRoot().querySelector(BL.st.notif === 'ask' ? '[data-blask="allow"]' : '[data-blsw]'); if (b2) b2.focus({ preventScroll: true }); return; }
    var ak = t.closest('[data-blask]'); if (ak && ak.tagName === 'BUTTON') { e.stopImmediatePropagation(); e.preventDefault(); BL.st.notif = ak.dataset.blask === 'allow' ? 'on' : 'denied'; blSwRedraw();
      var b3 = blMoreRoot() && blMoreRoot().querySelector('[data-blsw]'); if (b3) b3.focus({ preventScroll: true }); return; }
    var wd = t.closest('[data-blwords]'); if (wd) { e.stopImmediatePropagation(); e.preventDefault(); blClose(true); pwGloss(''); return; }
    var fd = t.closest('[data-blfeed]'); if (fd) { e.stopImmediatePropagation(); e.preventDefault(); blMoreClose(); state.feed = fd.dataset.blfeed; render(); return; }
    var st = t.closest('[data-blst]'); if (st && st.tagName === 'BUTTON') { e.stopImmediatePropagation(); e.preventDefault(); blMoreClose(); npSet(st.dataset.blst); return; }
  }, true);

  /* ---------- keeping the bell, home's line and the band drawn as v54 redraws ---------- */
  {
    var blObs = new MutationObserver(function () { if (!blObs.raf) blObs.raf = requestAnimationFrame(function () { blObs.raf = 0; try { blDot(); v55Om(); } catch (err) { console.error(err); } }); });
    blObs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { blDot(); v55Om(); }, 60);
  }


  /* ---------- the operating model's home row: its latest event is handover part 11 (14 Nov, 6:05 am; v54's item ho:p11), not PR #59 ---------- */
  function v55Om() {
    var r = document.querySelector('#view .sg-row[data-sgp="om"]'); if (!r) return;
    var tm = r.querySelector('.l1 .tm'), l2 = r.querySelector('.l2'), T = '6:05 am', L = 'A session handed over (part 11): the spec-number fix released as 3.7.3, two lessons written.';
    if (tm && tm.textContent !== T) tm.textContent = T;
    if (l2 && l2.textContent !== L) l2.textContent = L;
    var st = r.nextElementSibling, sv = st && st.matches('.sg-strip') ? st.querySelector('svg') : null;
    if (sv && !sv.querySelector('[data-v55ho]')) {   /* its dot on the strip, between PR #59 (13 Nov, 10:56 pm) and now (11:25 am), by time */
      var last = [].slice.call(sv.querySelectorAll('circle.ev')).reduce(function (m, c) { return Math.max(m, +c.getAttribute('cx')); }, 0), nw = sv.querySelector('circle.now');
      if (last && nw) { var x = last + (+nw.getAttribute('cx') - last) * (429 / 749), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'ev ho'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', '14'); c.setAttribute('r', '3'); c.setAttribute('data-v55ho', '1');
        c.innerHTML = '<title>Handover part 11: a session handed over</title>'; nw.parentNode.insertBefore(c, nw); }
    }
  }

  /* ---------- the glossary sheet in the card map's words (answer 13): spec review, the reviewer; and what the bell's dot means ---------- */
  (function () {
    var fix = { 'Spec writer': ['Spec writer', 'Writes the spec: what done means for a piece of the plan.'],
      'Plan reviewer': ['The reviewer', 'Checks the spec, in a spec review. Three failed spec reviews stop the work.'],
      'Spec': ['Spec', 'The checkable statement of what done means for part of the plan.'],
      'Plan review, round': ['Spec review, round', 'One check of the spec by the reviewer. Each try is a round.'],
      'Stop card': ['Stop card', 'The question you get when work stops after three failed spec reviews.'],
      'Freeze': ['Freeze', 'You approve the spec and it is locked.'],
      'S-011': ['S-011', 'A spec’s id.'] };
    PWGL.forEach(function (sec) { sec[1].forEach(function (e) { var f = fix[e[0]]; if (f) { e[0] = f[0]; e[1] = f[1]; } }); });
    var words = PWGL.filter(function (sec) { return sec[0] === 'Words'; })[0];
    if (words) words[1].splice(1, 0, ['New since you looked', 'The dot on the bell: something happened since you last tapped Mark as seen. What waits on you is counted on Needs you instead.']);
    PWDOT.forEach(function (d) { if (d[1] === 'Plan review, round') d[1] = 'Spec review, round'; });
    var gl0 = pwGloss; pwGloss = function (entry) { return gl0(entry === 'Plan review, round' ? 'Spec review, round' : entry); };
  })();

  window.__bl = { BL: BL, E: BL_E, s: function () { return { view: state.view, proj: state.proj, feed: state.feed }; }, go: blGo, seen: blSeen, bell: blBellSheet, more: blMore, count: blCount };
