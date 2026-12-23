// S-027's proof for AC10 and AC11: a small correct jump and Now laid over today's desk in the browser, and wrong ones,
// so the checks are seen to pass the one and fail the others before the build exists. Used only when S027_PATCH names
// one (README.md, "The proof"); never in a normal run. Check author. Not a test file.
//   right      each step opens its own event, or Now with the line; the round button and a fresh open go to Now
//   same       both questions open the first one's place
//   neighbour  every jump lands one row early
//   card       a jump lands on the step's waiting card
//   silent     a step with no event opens Now and says nothing
export const patch = (which) => `(${run.toString()})(${JSON.stringify(which)})`;
function run(which) {
  const SD = 'shumpmaster/Service-Desk';
  const ev = { 'P-002-criteria-2': `${SD}/gate/queue/P-002-criteria-2.md`, 'P-001-stop-1': `${SD}/stop/queue/P-001-stop-1.md`, 'pr:701': `${SD}/pull request/701` };
  const q = (s) => document.querySelector(s); const centre = () => { const r = q('.tl-centre').getBoundingClientRect(); return r.top + 6; };
  let keep = null; let keepTo = 0;
  const put1 = (e) => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.top + r.height / 2 - centre()); };
  const put = (f) => { keep = f; keepTo = Date.now() + 40000; const e = f(); if (e) put1(e); }; // the row stays put while the list settles
  let want = null; let fresh = true; let moved = false; let sheet = null;
  addEventListener('hashchange', () => { keep = null; said = null; });
  let said = null;
  const line = (id) => { said = id; if (q('#proof')) return; const p = document.createElement('p'); p.id = 'proof'; p.textContent = `${id} has no row on the timeline.`; (q('[data-k="tl-now"]') || document.body).append(p); };
  const go = (id, repo) => { moved = false; fresh = false; want = { id, repo, ev: ev[id] || null }; location.hash = ev[id] ? `#/t/p/${encodeURIComponent(repo)}/e/${encodeURIComponent(ev[id])}` : `#/t/p/${encodeURIComponent(repo)}`; };
  addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-tonow]'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); put(() => q('[data-k="tl-now"]')); return; }
    if (e.target.id === 'proof-goto') { e.preventDefault(); e.stopImmediatePropagation(); go(e.target.dataset.id, SD); return; }
    const a = e.target.closest && e.target.closest('a'); if (!a || !/Show on timeline/.test(a.textContent)) return;
    e.preventDefault(); e.stopImmediatePropagation(); const row = a.closest('[data-wait]'); let id = row.dataset.wait; const repo = decodeURIComponent(a.getAttribute('href').split('/')[3]);
    if (which === 'same' && id === 'question:P-001-second-question') id = 'question:P-001-first-question';
    go(id, repo);
  }, true);
  for (const k of ['touchstart', 'wheel']) addEventListener(k, (e) => { if (!(e.target.closest && e.target.closest('a,button,[role=dialog]'))) { moved = true; keep = null; } }, true);
  setInterval(() => {
    if (said) line(said);
    if (keep && Date.now() < keepTo) { const e = keep(); if (e) put1(e); }
    for (const a of document.querySelectorAll('[data-wait] a')) { const id = a.closest('[data-wait]').dataset.wait; if (/Show on timeline/.test(a.textContent) && ev[id]) { const h = `#/t/p/${encodeURIComponent(SD)}/e/${encodeURIComponent(ev[id])}`; if (a.getAttribute('href') !== h) a.setAttribute('href', h); } }
    const r = q('[data-tonow]'); if (r && r.getAttribute('aria-label') !== 'Go to now') r.setAttribute('aria-label', 'Go to now');
    const m = location.hash.match(/\/s\/wait\/(.+)$/); const d = [...document.querySelectorAll('[role=dialog]')].find((x) => x.getClientRects().length); if (m && d && !q('#proof-goto')) { const b = document.createElement('button'); b.id = 'proof-goto'; b.dataset.id = decodeURIComponent(m[1]); b.textContent = 'Go to it'; d.prepend(b); }
    const page = q('[data-k="tl-page"]'); const rows = page && (q('[data-k="tl-list"] [data-event]') || (/portfolio$/.test(page.dataset.project) && q('[data-k="tl-now"]'))); if (!page) return;
    if (want && !rows && want.ev && !sheet && !moved) { sheet = want; location.hash = `#/t/p/${encodeURIComponent(want.repo)}/s/card/${want.id}`; }
    if (!rows || page.classList.contains('reading') || (d && d.getClientRects().length)) return;
    if (want) {
      const w = want; want = null; if (moved) return;
      if (sheet) { sheet = null; location.hash = `#/t/p/${encodeURIComponent(w.repo)}/e/${encodeURIComponent(w.ev)}`; return; }
      setTimeout(() => {
        if (which === 'card') { put(() => q(`[data-wait="${w.id}"]`)); return; }
        if (!w.ev) { put(() => q('[data-k="tl-now"]')); if (which !== 'silent') line(w.id); return; }
        put(() => { const l = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')]; const i = l.findIndex((x) => x.dataset.event === w.ev); return l[which === 'neighbour' ? i - 1 : i]; });
      }, 60);
    } else if (fresh && !/\/(e|s)\//.test(location.hash)) { fresh = false; put(() => q('[data-k="tl-now"]')); }
  }, 60);
}
