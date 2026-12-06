  /* ================= v57: the branch map leads the list too (decisions/questions/P-005-map-leads.md, answer B: drawn after the
     Build gate for the owner to try, then specified as the timeline's first extension). The owner's comment on v56's branch map: "How
     difficult is it to also have the ability to slide the branch timeline and select events from the branch timeline and have the
     table move accordingly?" Until v56 the map only followed the list. A layer over v56:
     - Tap an event on the map: the list opens what holds it (its milestone, then its sprint) and lands its row at the centre pointer,
       lit as a bell entry's landing is. A commit rolled into the step it serves lands on that step's roll-up line. A tap reaches the
       nearest event within 26 points, as the dots are too small to hit; a tap on anything else on the map does what it did.
     - Slide along the map: a reading line follows the finger from the event at the arrow, and at each event it crosses the list scrolls
       that event to the pointer. Only one side leads at a time: while the finger is down the list no longer moves the map; the map pans
       only when the line reaches the card's edge. Mid-slide nothing opens: an event in a folded milestone or sprint lands its heading.
       Letting go hands the lead back to the list. The project swipe no longer starts on the map, and nothing starts in the 24 points
       at the screen's left edge, the phone's swipe-back.
     - Keys and screen readers: the map is one adjustable control; left and right (or a screen reader's swipe up and down) step
       event by event, Home and End go to the phase's first and last, and each step is said aloud.
     window.__ml exposes its state for the checks. ================= */
  var ML = { goN: 0, drag: null, pan: 0, last: null, kbi: -1, quietClick: 0, hinted: false };
  var ML_TAP = 26, ML_SLOP = 8, ML_EDGE = 24;
  function mlVp() { return document.querySelector('#v13band .v13vp'); }
  function mlStations() {   /* every event on the map, left to right, with its centre on screen */
    var inn = document.getElementById('v13in'); if (!inn || !MAP || !MAP.all) return [];
    return [].map.call(inn.querySelectorAll('.st[data-k]'), function (g) {   /* the mark drawn: the icon's disc, else the dot, else the group */
      var r = null; [g.querySelector('.disc'), g.querySelector('.dot'), g].some(function (d) { var q = d && d.getBoundingClientRect(); if (q && q.width > 0) { r = q; return true; } return false; });
      return r ? { k: +g.dataset.k, g: g, x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })
      .filter(function (s) { return s && MAP.all[s.k] && !/\bfh-out\b/.test(s.g.getAttribute('class') || ''); })
      .sort(function (a, b) { return a.x - b.x; });
  }
  function mlWords(k) { var ev = MAP && MAP.all && MAP.all[k]; if (!ev) return ''; return (KL[ev.x.k] || 'Event') + ': ' + ev.x.title; }
  function mlShown(e) { return !!(e && e.offsetParent !== null && !e.classList.contains('fh41-hide')); }
  /* where event k sits in the list now, without opening anything: its row, else its roll-up line, else the heading that holds it */
  function mlWhere(k) {
    var ev = MAP.all[k]; if (!ev) return null;
    var L = document.getElementById('v13list'); if (!L) return null;
    var row = L.querySelector('.v13ev[data-k="' + k + '"]') || L.querySelector('[data-k="' + k + '"]');
    if (mlShown(row)) return row;
    if (row && row.dataset.dcinto) { var roll = L.querySelector('[data-dcroll="' + row.dataset.dcinto + '"]'); if (mlShown(roll)) return roll;
      var into = L.querySelector('[data-dc="' + row.dataset.dcinto + '"]'); if (mlShown(into)) return into; }
    var keys = ['sp:' + ev.b + ':' + ev.i + ':' + ev.g, 'it:' + ev.b + ':' + ev.i, 'ph:' + ev.b];
    for (var n = 0; n < keys.length; n++) { var h = L.querySelector('[data-v13fold="' + keys[n] + '"]'); if (mlShown(h)) return h; }
    return null;
  }
  /* the folds that hide event k, outermost first */
  function mlFolds(k) {
    var ev = MAP.all[k]; if (!ev) return [];
    return ['it:' + ev.b + ':' + ev.i, 'sp:' + ev.b + ':' + ev.i + ':' + ev.g].filter(function (key) {
      var bt = document.querySelector('#v13list [data-v13fold="' + key + '"]'); return bt && bt.getAttribute('aria-expanded') === 'false'; });
  }
  function mlLit(el) {
    [].forEach.call(document.querySelectorAll('.bl-hit, [data-mlhit]'), function (x) { x.classList.remove('bl-hit'); x.removeAttribute('data-mlhit'); });
    if (!el) return; el.classList.add('bl-hit'); el.setAttribute('data-mlhit', '1');
    clearTimeout(ML.litT); ML.litT = setTimeout(function () { el.classList.remove('bl-hit'); el.removeAttribute('data-mlhit'); }, 2400);
  }
  function mlSay(t) { var a = document.getElementById('ml-say'); if (!a) { a = document.createElement('div'); a.id = 'ml-say'; a.className = 'ml-say'; a.setAttribute('aria-live', 'polite'); document.body.appendChild(a); } a.textContent = t; }
  /* a tap (or a key): open what holds the event, then land it at the pointer */
  function mlGo(k, smooth) {
    ML.last = k; var tries = 0, pid = state.proj, keep = { fit: state.fitSel ? state.fitSel[pid] : undefined, sl: state.sl ? state.sl[pid] : undefined };
    (function open() {
      var f = mlFolds(k);
      if (!f.length && tries) mlKeepSel(pid, keep);   /* opening a milestone selects it; a tap on the map leaves your selection as it was */
      if (f.length && tries++ < 4) { var bt = document.querySelector('#v13list [data-v13fold="' + f[0] + '"]'); if (bt) bt.click(); setTimeout(open, 90); return; }
      setTimeout(function () { var el = mlWhere(k); if (!el) return; r8Centre(el, smooth && !REDUCED); mlLit(el); mlSay(mlWords(k)); mlKbSync();
        var my = ++ML.goN; setTimeout(function () { if (my !== ML.goN || ML.drag) return; var e2 = mlWhere(k); if (e2) { r8Centre(e2, false); if (e2 !== el) mlLit(e2); } }, tries ? 900 : 700);   /* once the opened folds have settled */
      }, f.length || tries ? 120 : 0);
    })();
  }
  function mlKeepSel(pid, keep) {
    if (state.proj !== pid) return; var ch = false;
    if (state.fitSel && state.fitSel[pid] !== keep.fit) { state.fitSel[pid] = keep.fit; ch = true; }
    if (state.sl && state.sl[pid] !== keep.sl) { state.sl[pid] = keep.sl; ch = true; }
    if (ch) { MAP = mapData(); drawMap(); v13sync(false); }
  }
  function mlNearest(x, y) {
    var best = null, bd = 1e9; mlStations().forEach(function (s) { var d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } });
    return bd <= ML_TAP ? best : null;
  }
  function mlControl(t) { return !!(t.closest && t.closest('button, a, [role="button"], [data-sl-fit], [data-sl-off], [data-fit-off], .fh-fbtn, .fh-panel, .fh-solochip, .sl-chip, .fit-chip, .kn-mgate, text.lb, .r8-handle, [data-r8h]')); }
  function mlOn() { return typeof v13on === 'function' && v13on() && !(state && state.cx) && !!MAP && !!MAP.all; }

  /* ---------- the slide ---------- */
  function mlLine() {
    var band = document.getElementById('v13band'); if (!band) return null;
    var l = band.querySelector('.ml-line'); if (!l) { l = document.createElement('div'); l.className = 'ml-line'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<i></i><span class="ml-cap"></span>'; band.appendChild(l); }
    return l;
  }
  function mlArrowX() {   /* where the slide starts: the arrow over the event at the pointer, else the finger */
    var a = document.querySelector('#v13band .ct-map:not(.off)'); if (!a) return null; var r = a.getBoundingClientRect(); return r.width || r.height ? r.left + r.width / 2 : null;
  }
  function mlDragMove(x) {
    var D = ML.drag, vp = mlVp(), inn = document.getElementById('v13in'); if (!D || !vp || !inn) return;
    var vr = vp.getBoundingClientRect(), lo = vr.left + 14, hi = vr.right - 14, xr = D.x0 + (x - D.fx);
    var max = Math.max(0, MAP.w - __vpIn(vp));
    if (max > 0 && (xr < lo || xr > hi)) {   /* at the card's edge the map pans under the line */
      var over = xr < lo ? xr - lo : xr - hi; ML.pan = Math.max(0, Math.min(max, D.pan0 + over));
      inn.style.transition = 'none'; inn.style.transform = 'translateX(' + (-ML.pan) + 'px)'; pan13 = ML.pan;
    }
    var st = mlStations(); if (st.length) { lo = Math.max(lo, st[0].x); hi = Math.min(hi, st[st.length - 1].x); }
    xr = Math.max(lo, Math.min(hi, xr));
    var best = null, bd = 1e9; st.forEach(function (s) { var d = Math.abs(s.x - xr); if (d < bd) { bd = d; best = s; } });
    var line = mlLine(), br = document.getElementById('v13band').getBoundingClientRect();
    if (line) { line.style.left = (xr - br.left) + 'px'; line.style.top = (vr.top - br.top) + 'px'; line.style.height = vr.height + 'px'; line.classList.add('on');
      var cap = line.querySelector('.ml-cap'); if (best) { cap.style.maxWidth = (vr.width - 16) + 'px'; cap.textContent = mlWords(best.k); var cw = cap.offsetWidth, cx = xr - br.left, half = cw / 2, minL = vr.left - br.left + 8, maxR = vr.right - br.left - 8;
        cap.style.transform = 'translateX(' + (Math.max(minL, Math.min(maxR - cw, cx - half)) - cx) + 'px)'; } }
    st.forEach(function (s) { s.g.classList.toggle('ml-at', !!best && s.k === best.k); });
    if (best && best.k !== D.k) {
      D.k = best.k; ML.last = best.k; D.steps++;
      var el = mlWhere(best.k); if (el) { r8Centre(el, false); [].forEach.call(document.querySelectorAll('.ml-row'), function (r) { r.classList.remove('ml-row'); }); el.classList.add('ml-row'); }
      if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) {}
    }
  }
  function mlDragEnd(cancel) {
    var D = ML.drag; if (!D) return; ML.drag = null; document.body.classList.remove('ml-dragging');
    var line = document.querySelector('#v13band .ml-line'); if (line) line.classList.remove('on');
    [].forEach.call(document.querySelectorAll('#v13in .ml-at'), function (g) { g.classList.remove('ml-at'); });
    [].forEach.call(document.querySelectorAll('.ml-row'), function (r) { r.classList.remove('ml-row'); });
    var inn = document.getElementById('v13in'); if (inn) inn.style.transition = '';
    if (!cancel && D.k !== null) { var el = mlWhere(D.k); if (el) { mlLit(el); mlSay(mlWords(D.k)); } }
    ML.quietClick = Date.now(); mlKbSync();
    setTimeout(function () { if (v13on()) v13sync(true); if (typeof ctSoon === 'function') ctSoon(); }, 30);   /* the lead goes back to the list */
  }
  window.addEventListener('pointerdown', function (e) {
    ML.goN++; ML.press = null; if (!mlOn() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var vp = mlVp(); if (!vp || !vp.contains(e.target)) { ML.last = null; return; } if (mlControl(e.target)) return;
    if (e.clientX < ML_EDGE) return;   /* the phone's swipe-back starts there */
    ML.press = { id: e.pointerId, fx: e.clientX, fy: e.clientY, t: Date.now() };
  }, true);
  window.addEventListener('pointermove', function (e) {
    var P = ML.press; if (!P || P.id !== e.pointerId) return;
    if (ML.drag) { e.preventDefault(); mlDragMove(e.clientX); return; }
    var dx = e.clientX - P.fx, dy = e.clientY - P.fy;
    if (Math.abs(dy) > ML_SLOP && Math.abs(dy) > Math.abs(dx)) { ML.press = null; return; }   /* a vertical move is the page's */
    if (Math.abs(dx) > ML_SLOP && Math.abs(dx) > Math.abs(dy) * 1.2) {
      var ax = mlArrowX(), near = mlNearest(P.fx, P.fy);
      ML.drag = { fx: P.fx, x0: ax !== null && !near ? ax : P.fx, pan0: pan13 || 0, k: null, steps: 0 }; ML.pan = pan13 || 0;
      document.body.classList.add('ml-dragging');
      try { var vp = mlVp(); vp && vp.setPointerCapture && vp.setPointerCapture(e.pointerId); } catch (x) {}
      mlDragMove(e.clientX);
    }
  }, { capture: true, passive: false });
  window.addEventListener('pointerup', function (e) {
    var P = ML.press; if (!P || P.id !== e.pointerId) return; ML.press = null;
    if (ML.drag) { e.stopPropagation(); mlDragEnd(false); }   /* stopped here, the project swipe never sees it */
  }, true);
  window.addEventListener('pointercancel', function (e) { var P = ML.press; if (P && P.id === e.pointerId) { ML.press = null; if (ML.drag) mlDragEnd(true); } }, true);
  window.addEventListener('click', function (e) {
    if (!mlOn()) return; var vp = mlVp(); if (!vp || !vp.contains(e.target)) return;
    if (Date.now() - ML.quietClick < 400) { e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); return; }   /* the click after a slide */
    if (mlControl(e.target)) return;
    var s = mlNearest(e.clientX, e.clientY); if (!s) return;
    e.stopPropagation(); e.stopImmediatePropagation(); mlGo(s.k, true);
  }, true);
  window.addEventListener('wheel', function () { ML.last = null; }, { passive: true });
  /* while the finger leads, the list's scroll no longer moves the map */
  var _v13syncMl = v13sync;
  v13sync = function () { var r = _v13syncMl.apply(this, arguments);
    if (ML.drag) { var inn = document.getElementById('v13in'); if (inn) { inn.style.transition = 'none'; inn.style.transform = 'translateX(' + (-ML.pan) + 'px)'; pan13 = ML.pan; } }
    return r; };

  /* ---------- keys and screen readers: the map as one adjustable control ---------- */
  function mlKb() {
    var band = document.getElementById('v13band'), vp = mlVp(); if (!band || !vp) return null;
    var k = vp.querySelector('.ml-kb'); if (k) return k;
    k = document.createElement('div'); k.className = 'ml-kb'; k.tabIndex = 0; k.setAttribute('role', 'slider');
    k.setAttribute('aria-label', 'Branch map: choose an event, and the list moves to it'); k.setAttribute('aria-orientation', 'horizontal');
    vp.appendChild(k);
    k.addEventListener('focus', mlKbSync);
    k.addEventListener('keydown', function (e) {
      var st = mlStations(); if (!st.length) return; var i = mlIndex(st);
      var n = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: st.length - 1 }[e.key];
      if (n === undefined) return; e.preventDefault(); e.stopPropagation();
      n = Math.max(0, Math.min(st.length - 1, n)); ML.kbi = n; mlGo(st[n].k, true);
    });
    mlKbSync(); return k;
  }
  function mlIndex(st) {   /* the event the map last led to, else the one at the pointer now */
    var k = ML.last; if (k === null || k === undefined) { var a = document.querySelector('#v13list .ct-on'), kk = a && typeof ctMapKey === 'function' ? ctMapKey(a) : null; k = kk === null || kk === undefined ? null : +kk; }
    for (var i = 0; i < st.length; i++) if (st[i].k === k) return i;
    if (k !== null) { var x = MAP.X && MAP.X[k], bi = 0, bd = 1e9; if (isFinite(x)) st.forEach(function (s, j) { var d = Math.abs((MAP.X[s.k] || 0) - x); if (d < bd) { bd = d; bi = j; } }); return bi; }
    return 0; }
  function mlKbSync() { var k = document.querySelector('#v13band .ml-kb'); if (!k) return; var st = mlStations(); if (!st.length) return; var i = mlIndex(st);
    k.setAttribute('aria-valuemin', '1'); k.setAttribute('aria-valuemax', String(st.length)); k.setAttribute('aria-valuenow', String(i + 1));
    k.setAttribute('aria-valuetext', 'Event ' + (i + 1) + ' of ' + st.length + ': ' + mlWords(st[i].k)); }

  /* ---------- a first-look note, so the owner knows what to try (mockup only) ---------- */
  function mlHint() {
    if (ML.hinted || !mlOn()) return; ML.hinted = true;
    var t = document.createElement('div'); t.className = 'ml-hint'; t.setAttribute('role', 'status');
    t.innerHTML = '<b>New in v57</b> Tap an event on the map, or slide along it: the list follows.'; document.body.appendChild(t);
    var go = function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); };
    t.addEventListener('click', go); setTimeout(go, 6000);
  }
  var _renderProjectMl = renderProject;
  renderProject = function () { var r = _renderProjectMl.apply(this, arguments); ML.drag = null; ML.last = null; document.body.classList.remove('ml-dragging');
    setTimeout(function () { if (mlOn()) { mlKb(); mlHint(); } }, 500); return r; };
  if (typeof drawMap === 'function') { var _drawMapMl = drawMap; drawMap = function () { var r = _drawMapMl.apply(this, arguments); setTimeout(function () { if (mlOn()) mlKb(); }, 0); return r; }; }
  window.__ml = { ML: ML, stations: function () { return mlStations().map(function (s) { return { k: s.k, x: s.x, y: s.y, words: mlWords(s.k) }; }); },
    where: function (k) { var e = mlWhere(k); return e ? { cls: e.className, k: e.dataset.k || null, text: e.textContent.trim().slice(0, 80) } : null; }, go: mlGo, proj: function () { return state.proj; }, centreY: function () { return ctCentre().y; } };
