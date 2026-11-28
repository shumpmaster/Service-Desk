  /* ================= round 9, answer 7: what your answer yields (yl.js). Options over v50
     (decisions/questions/P-005-design-round-9.md, answer 7): "What it doesn't really show or say is what approving it really yields?"
     Each priority row's why line said only what waiting holds up. Here it says what the answer brings about.
     The phone's hash, tokens joined by dots:
       y=now|A|B|C   now = v50 as it is; A = one line of what the main choice yields, the "holds up" fact in grey under it;
                     B = each choice with its outcome; C = two lines, What this unlocks and Toward
       gate | wd | stop | wait | needs   open, on load: the gate sheet, the widget's readiness card, stop card 5, the timeline's
                     wait sheet, the Needs-you tab
       list          scroll home so the priority list sits at the top of the phone
       light | dark  the theme (build.py's script)
     Rows and sheets are found by their attributes: the gate row .gr-prrow; the others .pr-row[data-prk] through NEEDS[prk].p
     ('wd' the widget's readiness card, 'tl' the timeline's stop card); a sheet by the id knOpen was called with; a wait-sheet row by
     its button's data-ppans. Words come from the records named in each entry's src (and the options page's README); EXAMPLE marks
     what no record says. ================= */
  var YL = (function () {
    var h = decodeURIComponent((location.hash || '').slice(1)).split('.'), o = { y: '', open: '', list: false };
    h.forEach(function (t) {
      if (/^y=/.test(t)) o.y = t.slice(2);
      else if (['gate', 'wd', 'stop', 'wait', 'needs'].indexOf(t) >= 0) o.open = t;
      else if (t === 'list') o.list = true;
    });
    if (['now', 'A', 'B', 'C'].indexOf(o.y) < 0) o.y = '';
    if (o.y && o.y !== 'now') document.documentElement.classList.add('yl-on', 'yl-' + o.y);
    return o;
  })();
  var YL_EX = ' <i class="pw-ex">example</i>';

  /* ---------- the yields, from the records ---------- */
  var YLD = {
    /* the Design gate, case 2 (an open gate drawn as it stood on 13 Nov, before the owner said proceed: v49's example) */
    gate: {
      yes: ['Proceed starts Design:', 'the records are tested to show they can carry the timeline (M6), and its plan comes back to you at the Build gate.'],
      opt: 'Design starts: what you will see and do on the timeline is pinned down, the records are tested (M6), and a plan comes back to you at the Build gate. No new spend.',
      src: 'docs/gates/P-005/design-gate-2-case.md §1, §4; queue/P-005-dor-3.md; docs/projects/P-005.md Design-1, Design-6, M6',
      ch: [
        ['proceed', 'Proceed', 'Design starts: the records tested (M6) and a plan for the timeline, for you to approve at the Build gate. No new spend.', 1],
        ['hold', 'Hold', 'Nothing moves. The case is written again, the Critic reads it again, and it comes back to you.'],
        ['recycle', 'Recycle', 'Back into Discovery for another round, with your reason; the brief is revised and checked again.'],
        ['kill', 'Kill', 'The timeline work closes and leaves the desk. Can’t be undone.', 0, 1]
      ],
      unlock: 'Design: the records tested (M6), and a plan for the timeline to approve at the Build gate.',
      toward: 'Every step of the AI team’s work on one timeline, with what needs you first, so you see it and clear it sooner.'
    },
    /* the widget's readiness card (P-004, dor-fail-1) */
    wd: {
      yes: ['Resubmit, and the brief is checked again:', 'if it passes, the widget’s plan comes to you at its Design gate.'],
      opt: 'It is fixed and checked again; once it passes, the widget’s plan, what waits on you shown on your home screen (M5), comes to you at its Design gate.',
      src: 'queue/P-004-dor-fail-1.md (resubmit); docs/PROJECT.md, Later work: the home-screen widget (P-004), M5 and its Design gate',
      ch: [
        ['resubmit', 'Resubmit', 'The brief is fixed and goes to its readiness check again; once it passes, its plan comes to you at its Design gate.', 1],
        ['stop', 'Stop', 'The widget project closes: no widget on your home screen.', 0, 1]
      ],
      unlock: 'Its readiness check again, then the widget’s plan at its Design gate.',
      toward: 'What waits on you, at a glance on your iPhone’s home screen.'
    },
    /* stop card 5, on spec S-011 */
    stop: {
      yes: ['Start a fresh plan:', 'a new spec for the records, one timeline and what needs you first, with your answers in and three new checks; not counted against the project.'],
      opt: 'A new spec for the records, one timeline and what needs you first takes in your answers and gets three new checks, not counted against the project.',
      src: 'queue/P-005-stop-5.md; decisions/P-005/stop-5-notes.md and stop-5.md (the rulings the new spec takes); docs/projects/P-005.md M6 to M8',
      ch: [
        ['criteria-wrong', 'Start a fresh plan', 'A new spec with your answers in; three new checks; not counted against the project.', 1],
        ['re-specify', 'The same, counted against it', 'A strike. What a strike costs is not recorded.'],
        ['confirm', 'One more check', 'Offered once; it is expected to find the same faults.'],
        ['re-scope', 'Close it, to be redefined', 'The timeline work closes as it stands.', 0, 1],
        ['drop', 'Close it', 'The timeline work closes.', 0, 1]
      ],
      unlock: 'A new plan for the records, one timeline and what needs you first, with three new checks.',
      toward: 'What needs you comes first, reaches your phone and is one tap from done.'
    }
  };
  /* the short forms on home (B): the closing choices in one line, to keep the row to four lines */
  var YL_HOME_B = { stop: ['criteria-wrong', 're-specify', 'confirm', 'close'] };
  var YL_CLOSE = ['close', 'Close it', 're-scope or drop: the timeline work closes.', 0, 1];

  function ylKey(r) {
    if (r.classList.contains('gr-prrow')) return 'gate';
    var k = r.getAttribute('data-prk'); if (k == null || typeof NEEDS === 'undefined') return '';
    var n = NEEDS[+k]; return !n ? '' : n.p === 'wd' ? 'wd' : n.p === 'tl' ? 'stop' : '';
  }
  function ylYes(d) { return '<span class="yl-y"><b>' + esc(d.yes[0]) + '</b> ' + esc(d.yes[1]) + '</span>'; }
  function ylHeld(why) {   /* v50's own pieces (holds up · the case · waiting), in grey */
    var parts = [].map.call(why.children, function (c) { return c.classList && c.classList.contains('pw-ex') ? '' : c.textContent; }).filter(Boolean);
    var ex = why.querySelector('.pw-ex');
    return '<span class="yl-h">' + esc(parts.join(' · ')) + (ex ? YL_EX : '') + '</span>';
  }
  function ylCh(list, short) {
    return '<ul class="yl-ch">' + list.map(function (c) {
      return '<li class="' + (c[3] ? 'rec' : '') + (c[4] ? ' end' : '') + '"><b>' + esc(c[1]) + '</b>' + (c[3] ? '<span class="yl-rec">recommended</span>' : '') + '<span class="yl-o">' + esc(c[2]) + '</span></li>'; }).join('') + '</ul>';
  }
  function ylBig(d) {
    return '<span class="yl-bp"><span class="yl-l"><span class="k">What this unlocks</span>' + esc(d.unlock) + '</span>' +
      '<span class="yl-l"><span class="k">Toward</span>' + esc(d.toward) + '</span></span>';
  }
  function ylHomeCh(k) {
    var d = YLD[k]; if (!YL_HOME_B[k]) return d.ch;
    return YL_HOME_B[k].map(function (id) { return id === 'close' ? YL_CLOSE : d.ch.filter(function (c) { return c[0] === id; })[0]; });
  }

  /* ---------- home's rows, and the Needs-you tab's copies of them ---------- */
  function ylRow(r) {
    if (r.dataset.yl) return; var k = ylKey(r), d = YLD[k]; if (!d) return;
    var why = r.querySelector('.pr-why'); if (!why) return;
    if (!r.classList.contains('gr-prrow') && !r.dataset.pw) return;   /* wait for v43's plain words to be set first */
    r.dataset.yl = YL.y; r.setAttribute('data-ylk', k);
    var held = ylHeld(why);
    if (YL.y === 'A') { why.innerHTML = ylYes(d) + held; why.classList.add('yl-why'); return; }
    if (YL.y === 'C') { why.innerHTML = ylBig(d) + held; why.classList.add('yl-why'); return; }
    /* B: under the choice buttons on the gate row; on the others, under the question, where the why line was */
    if (k === 'gate') {
      why.innerHTML = held; why.classList.add('yl-why');
      var hch = r.querySelector('.gr-hch'); if (hch) hch.insertAdjacentHTML('afterend', ylCh(d.ch));
    } else { why.innerHTML = ylCh(ylHomeCh(k)) + held; why.classList.add('yl-why'); }
  }
  function ylRows() { [].forEach.call(document.querySelectorAll('.pr-row[data-prk], .pr-row.gr-prrow'), ylRow); }

  /* ---------- the sheets: the gate, the two cards, the wait sheet ---------- */
  var ylLast = '';
  if (typeof knOpen === 'function') { var _knOpenYL = knOpen; knOpen = function (id) { ylLast = id; return _knOpenYL.apply(this, arguments); }; }
  if (typeof grGate === 'function') { var _grGateYL = grGate; grGate = function () { ylLast = 'g:Design gate'; return _grGateYL.apply(this, arguments); }; }
  var YL_SHEET = { 'g:Design gate': 'gate', 's:Readiness card': 'wd', 's:Stop card 5': 'stop' };
  function ylOptText(btn, t) {   /* the words between the choice's bold label and its grey key */
    var b = btn.querySelector('b'), key = btn.querySelector('.pw-key'); if (!b) return;
    var n = b.nextSibling; while (n && n !== key) { var nx = n.nextSibling; if (!(n.classList && (n.classList.contains('gr-irr')))) btn.removeChild(n); n = nx; }
    var irr = btn.querySelector('.gr-irr'); if (irr) t = t.replace(/ Can’t be undone\.$/, '');
    var s = document.createElement('span'); s.className = 'yl-opt'; s.textContent = t; btn.insertBefore(s, irr ? irr.nextSibling : key);
  }
  function ylSheet() {
    var sh = document.querySelector('.kn-sheet.on'); if (!sh || sh.dataset.yl) return;
    var k = sh.classList.contains('gr-gsheet') ? 'gate' : YL_SHEET[ylLast]; var d = YLD[k]; if (!d) return;
    var opts = sh.querySelector('.opts'); if (!opts) return;
    sh.dataset.yl = YL.y; sh.setAttribute('data-ylk', k);
    var btns = [].slice.call(opts.querySelectorAll('button.opt'));
    function chOf(btn, i) { var id = btn.getAttribute('data-knans'); return id ? d.ch.filter(function (c) { return c[0] === id; })[0] : d.ch[i]; }
    if (YL.y === 'A') {   /* the recommended choice says what it yields, in the row's words */
      btns.forEach(function (btn, i) { var c = chOf(btn, i); if (c && c[3]) ylOptText(btn, d.opt); });
    } else if (YL.y === 'B') {
      btns.forEach(function (btn, i) { var c = chOf(btn, i); if (c) ylOptText(btn, c[2]); });
    } else if (YL.y === 'C') {
      var h3 = opts.previousElementSibling; var blk = document.createElement('div'); blk.className = 'yl-sbp';
      blk.innerHTML = '<h3>What your answer brings</h3>' + ylBig(d).replace('<span class="yl-bp">', '<div class="yl-bp">').replace(/<\/span>$/, '</div>');
      (h3 && h3.tagName === 'H3' ? h3 : opts).insertAdjacentElement('beforebegin', blk);
    }
  }
  function ylWait() {
    [].forEach.call(document.querySelectorAll('.pp-wl li'), function (li) {
      if (li.dataset.yl) return; var a = li.querySelector('[data-ppans]'), k = a && YL_SHEET[a.getAttribute('data-ppans')], d = YLD[k]; if (!d) return;
      var s = li.querySelector('.bd > .s'); if (!s) return; li.dataset.yl = YL.y;
      var held = '<span class="yl-h">' + esc(s.textContent) + '</span>';
      s.classList.add('yl-why');
      s.innerHTML = (YL.y === 'A' ? ylYes(d) : YL.y === 'B' ? ylCh(ylHomeCh(k)) : ylBig(d)) + held;
    });
  }
  function ylApply() { if (!YL.y || YL.y === 'now') return; ylRows(); ylSheet(); ylWait(); }
  var ylObs = new MutationObserver(function () { if (!ylObs.raf) ylObs.raf = requestAnimationFrame(function () { ylObs.raf = 0; try { ylApply(); } catch (err) { console.error(err); } }); });
  ylObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.__yl = { YL: YL, YLD: YLD, apply: ylApply };

  /* ---------- the phone's hash opens a sheet, or scrolls to the list ---------- */
  (function () {
    if (!YL.y) return; var t0 = Date.now();
    (function boot() {
      var ready = document.querySelector('#view .pr-list .pr-row[data-pw]') && document.querySelector('#view .pr-list .gr-prrow');
      if (!ready && Date.now() - t0 < 6000) { setTimeout(boot, 120); return; }
      ylApply();
      if (YL.list) { var l = document.querySelector('#view > .pr-wrap'); if (l) window.scrollTo(0, Math.max(0, l.getBoundingClientRect().top + window.scrollY - 8)); }
      var o = YL.open; if (!o) return;
      setTimeout(function () {
        if (o === 'gate') { var g = document.querySelector('.gr-prrow .pr-ans'); if (g) g.click(); }
        else if (o === 'wd' || o === 'stop') { var r = [].filter.call(document.querySelectorAll('#view .pr-list .pr-row[data-prk]'), function (x) { return ylKey(x) === o; })[0]; var b = r && r.querySelector('.pr-ans'); if (b) b.click(); }
        else if (o === 'wait') { if (typeof ppSheet === 'function' && typeof ppWaits === 'function') ppSheet(ppWaits()); }
        else if (o === 'needs') { var t = document.querySelector('.tab[data-tab="needs"]'); if (t) t.click(); }
        setTimeout(function () { ylApply();   /* a sheet opens on its choices (C: on the block above them) */
          var sh = document.querySelector('.kn-sheet.on'), t = sh && (sh.querySelector('.yl-sbp') || sh.querySelector('.opts'));
          if (t && (o === 'gate' || o === 'wd' || o === 'stop')) setTimeout(function () { var h3 = t.previousElementSibling; (h3 && h3.tagName === 'H3' ? h3 : t).scrollIntoView({ block: 'start' }); }, REDUCED ? 50 : 500);
        }, 60);
      }, 200);
    })();
  })();
