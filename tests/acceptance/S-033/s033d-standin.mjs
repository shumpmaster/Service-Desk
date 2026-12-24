// S-033's proof: S-027's stand-in desk (tests/acceptance/S-027/s027-standin*.mjs, not touched) with what S-033 asks laid
// over its page as it is served, and the same with one fault. The checks are run on it, never on the build, to show that
// a right desk passes them and a wrong one does not. Check author. Nothing here is a model for the build. Not a test file.
export const FAULTS = {
  ninety: 'a request ends 90 seconds after it was made, whatever comes (today\'s)', 'ninety-early': 'the same, only for the request made before the desk\'s code has loaded', 'ninety-late': 'the same, only for the requests the desk\'s code makes',
  never: 'a request with nothing arriving never ends', 'from-start': 'the 30 seconds run from the request and no piece sets them back', 'first-piece': 'only the first piece sets them back', soon: '20 seconds, not 30', late: '45 seconds, not 30',
  'hidden-counts': 'time hidden counts', 'clock-watcher': 'hidden time is left out only by a timer that looks while the page is hidden', 'pagehide-only': 'only pagehide and pageshow are heard, not visibilitychange', 'shown-only': 'the 30 seconds start afresh when the page shows, but the request may end while it is hidden', 'hidden-resumes': 'after hiding, the 30 seconds go on where they were', 'taken-afresh': 'the 30 seconds start afresh when the code takes the early request over', 'taken-again': 'the code makes the early request again instead of taking it over',
  'slow-again': 'the records are asked for again after 7 seconds, not at once', 'line-waits': 'today\'s slow reading does not start while the list still arrives',
};
// In the page: a request that ends only after 30 seconds with nothing arriving, the hidden time left out.
const quiet = (fault) => {
  window.__quiet = (url, early) => {
    const old = fault === 'ninety' || fault === (early === true ? 'ninety-early' : 'ninety-late'); const most = old ? 90000 : fault === 'soon' ? 20000 : fault === 'late' ? 45000 : fault === 'never' ? Infinity : 30000;
    const ctl = new AbortController(); let last = Date.now(); let out = false; let n = 0; const end = () => clearInterval(id);
    // Hidden, nothing is counted; shown again, the 30 seconds start afresh. The page's own word for it is what counts,
    // since its timers may not run at all while the phone is locked.
    let away = document.hidden ? last : null; const goes = () => { away = Date.now(); }; const comes = () => { if (away !== null) { if (fault === 'hidden-resumes') last += Date.now() - away; else last = Date.now(); away = null; } };
    const deaf = old || fault === 'hidden-counts' || fault === 'clock-watcher'; if (fault === 'pagehide-only') { addEventListener('pagehide', goes); addEventListener('pageshow', comes); } else if (!deaf) document.addEventListener('visibilitychange', () => (document.hidden ? goes() : comes()));
    const id = setInterval(() => { const t = Date.now(); if (fault === 'clock-watcher' && document.hidden) last = t; if (!deaf && away !== null && fault !== 'shown-only') return; if (t - last >= most) { end(); out = true; ctl.abort(); } }, 100);
    const piece = () => { n += 1; if (!old && fault !== 'from-start' && !(fault === 'first-piece' && n > 1)) last = Date.now(); };
    const p = fetch(url, { signal: ctl.signal }).then((r) => {
      if (!r.body) { end(); return r; } const rd = r.body.getReader();
      return new Response(new ReadableStream({ async start(c) { try { for (;;) { const x = await rd.read(); if (x.done) break; piece(); c.enqueue(x.value); } end(); c.close(); } catch (e) { end(); c.error(e); } } }), { status: r.status, headers: r.headers });
    }, (e) => { end(); throw e; });
    p.taken = () => { if (fault === 'taken-afresh') last = Date.now(); }; return p;
  };
};
const swap = (text, a, b) => { if (!text.includes(a)) throw new Error(`the stand-in has changed: "${a}" is not in it`); return text.replace(a, () => b); };
export function change(fault) {
  if (fault !== 'right' && !FAULTS[fault]) throw new Error(`S033D_DESK: no fault "${fault}" (${Object.keys(FAULTS).join(', ')})`);
  return (path, text) => {
    if (path === '/app.js') {
      let t = swap(text, 'r = await f.p; }', fault === 'taken-again' ? 'r = await window.__quiet(`/api/ready?project=${O}/${p.n}&version=${VERSION}&part=list`).catch(() => null); }' : 'if (f.q.taken) f.q.taken(); r = await f.p; }'); t = swap(t, 'r = await fetch(`/api/ready?', 'r = await window.__quiet(`/api/ready?');
      if (fault === 'line-waits') t = swap(t, 'while (live() && c.ms < ', 'while (live() && now() - Math.max(p.arrived, p.asked || 0) < 30000 || live() && c.ms < '); return t;
    }
    if (text.includes('window.__first=')) { const t = swap(text, ',p:fetch(', ',p:(window.__q=window.__quiet('); return swap(swap(t, '&part=list\').then(r=>r,()=>null)}}', '&part=list\',true)).then(r=>r,()=>null)};window.__first.q=window.__q}'), '<body><script>', `<body><script>(${quiet})(${JSON.stringify(fault)})</script><script>`); }
    return text;
  };
}
// Today's own desk with its 90 seconds made 900: nothing else of it is touched.
export const lifted = (path, text) => text.replace(/\b90_000\b/g, '900_000').replace(/\b90000\b/g, '900000');
