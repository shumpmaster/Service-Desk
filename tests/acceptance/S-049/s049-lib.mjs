// What S-049's checks share: S-031's phone and sample with a passed gate, reached milestones and a phase with no step laid
// over it, and what is read of the ring, the outline, the folded lines and the bar. Three names are fixed for the Builder
// (README.md): data-k tl-ring, tl-ring-none and tl-fold-bar; the rest is found as drawn, or by role and accessible name.
// Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists. Not a test file.
import assert from 'node:assert/strict';
import { spec as specDoc } from '../S-027/s027-projects.mjs';
import { read, pack } from '../S-027/s027-set.mjs';
import { world as world31, phone as phone31, git, SD, E, REPO, maker } from './s049-base.mjs';
import { script } from './s049-standin.mjs';
export * from './s049-base.mjs';

const plan = (r) => git(r.dir, ['show', 'main:docs/projects/P-001.md']);
const memo = (words, ms) => `# ${words}\n\nMilestone: ${ms}\n\nA short sample record.\n`;
export const ruling = (title, words, ms) => `Ruling: ${words}\nQuestion: ${title}\nWho decided: the owner\n\n# ${title}\n\nMilestone: ${ms}\n\nA sample.\n`;
// Discovery: two milestones, both reached, and its gate ruled "proceed"; Design: one planned, with no step; M1 is reached.
export function phases({ sd, gh, m: given }) {
  const m = maker(sd, gh, SD, 900); const line = (words, id, phase, more = '') => `- ${words} (${id}) · done when the sample shows it · phase: ${phase} · why: the checks need it${more}`;
  m.record(-201, { 'docs/projects/P-001.md': plan(sd).replace(/^(- The first sample milestone .*)$/m, (l) => `${line('The discovery sample milestone, with a name far longer than one line of a phone holds', 'M6', 'Discovery', ' · reached: 2026-12-03')}\n${line('The second discovery sample milestone', 'M7', 'Discovery', ' · reached: 2026-12-04')}\n${line('The design sample milestone', 'M8', 'Design')}\n${l} · reached: 2026-12-14`) }, 'Plan Discovery and Design', { spec: null });
  const files = (id, words, ms) => ({ [`specs/${id}.md`]: specDoc(id, words).replace('milestones: M1', `milestones: ${ms}`) });
  m.record(-200, files('S-006', 'The discovery sample', 'M6'), 'File the discovery sample', { spec: 'S-006' }); m.record(-150, files('S-007', 'The second discovery sample', 'M7'), 'File the second discovery sample', { spec: 'S-007' });
  m.record(-120, { 'research/s030-91-memo.md': memo('Discovery sample work', 'M6') }, 'Discovery sample work', { spec: 'S-006' });
  m.record(-90, { 'decisions/questions/P-001-design-gate.md': ruling('The sample design gate', 'A — proceed: go on', 'M7') }, 'Record the design gate', { spec: 'S-007', who: 'chief-of-staff' }); m.done();
}
// world(t, { fold }): S-031's sample; with `fold`, the phases above too. `w.steps`: each step of the list as the desk's own
// maker wrote it: its id, number, time, and the step it is folded into.
export async function world(t, { fold = false, more = null, ...o } = {}) {
  const w = await world31(t, { ...o, more: async (y) => { if (fold) phases(y); if (more) await more(y); } }); w.steps = stepsOf(w.set); return w;
}
export function stepsOf(set) { let best = []; const walk = (y) => { if (!y || typeof y !== 'object') return; if (Array.isArray(y) && y.length > best.length && y[0] && y[0].source && 'number' in y[0]) best = y; Object.values(y).forEach(walk); }; walk(read(set.list)); return best.map((e) => ({ id: e.id, n: String(e.number), at: Date.parse(e.occurred_at) || Date.parse(e.recorded_at) || null, into: e.rolls_into, waits: e.waits_on_owner })); }
export const inside = (n, part) => n.startsWith(`${part}.`);
// A set as made, but for steps whose record gives no time. The desk puts the time right once it has read the record.
export function timeless(w, ids) { const o = read(w.set.list); const walk = (y) => { if (!y || typeof y !== 'object') return; if (ids.includes(y.id) && 'occurred_at' in y) { y.occurred_at = null; y.recorded_at = null; } Object.values(y).forEach(walk); }; walk(o); w.set = { ...w.set, list: pack(o) }; w.ready(); w.steps = stepsOf(w.set); }

// ---------- on the page ----------
const reader = () => {
  const X = window.__x; const B = window.__b; const S = (e) => getComputedStyle(e); const nums = (c) => (String(c).match(/[\d.]+/g) || []).map(Number); const some = (c) => c && c !== 'none' && !/, 0\)$/.test(c); const blue = (c) => { const m = nums(c); return some(c) && m[2] > m[0] + 60; };
  const seen = (e) => B.there(e) && B.faint(e) > 0.05; const branch = () => [...document.querySelectorAll('[data-k="tl-branch-map"]')].find((e) => B.there(e) && B.faint(e) > 0.05) || null; const box = (r) => X.box(r);
  // As painted: a line's own width is part of it.
  const painted = (e) => { const r = e.getBoundingClientRect(); const s = S(e); const w = some(s.stroke) ? parseFloat(s.strokeWidth) * Math.abs((e.getScreenCTM && e.getScreenCTM() || { a: 1 }).a) : 0; if (e.tagName === 'circle') { const q = r.width / 2; return { x: r.x + q, y: r.y + r.height / 2, r: q + w / 2, in: q - w / 2, w }; } return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: Math.max(r.width, r.height) / 2 + w / 2, in: Math.min(r.width, r.height) / 2 - w / 2, w }; };
  const shapes = (root) => [root, ...root.querySelectorAll('*')].filter((e) => /^(circle|ellipse|path|rect|line|polyline|polygon)$/.test(e.tagName) && seen(e));
  const told = (e) => { let hidden = false; for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (x.getAttribute('aria-hidden') === 'true' || (x !== e && x.getAttribute('role') === 'img')) hidden = true; return !hidden; }; // a picture with a name of its own is told as that name alone
  const markOf = (n) => { const svg = branch(); const g = svg && [...svg.querySelectorAll('[data-n]')].find((x) => x.dataset.n === String(n)); return g ? { g, cs: [...g.querySelectorAll('circle')].filter((c) => B.there(c) && c.getBoundingClientRect().width > 0) } : null; };
  const hidden = (e) => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const s = S(x); if (s.display === 'none' || Number(s.opacity) < 0.05) return true; } return S(e).visibility !== 'visible'; };
  const view = () => { const svg = branch(); if (!svg) return null; let f = svg.parentElement; while (f && f.parentElement && S(f).overflowX === 'visible') f = f.parentElement; const c = B.card().getBoundingClientRect(); const r = f.getBoundingClientRect(); return { x: Math.max(0, r.x), r: Math.min(innerWidth, r.right), y: Math.max(0, c.y), b: c.bottom }; };
  // The casing under it: how far a circle of the card's own drawing below the map reaches past the ring.
  const rim = (e) => { const a = painted(e); const own = branch(); return Math.max(0, ...[...B.card().querySelectorAll('svg')].filter((v) => v !== own && !v.closest('button,summary,a')).flatMap((v) => [...v.querySelectorAll('circle')]).filter((c) => B.there(c) && B.faint(c) > 0.98).map(painted).filter((c) => Math.hypot(c.x - a.x, c.y - a.y) < 1).map((c) => c.r - a.r)); };
  const R = window.__r = {
    blue, markOf, view,
    // The ring, as drawn: how many there are, where, and in what colour.
    ring() { const l = [...document.querySelectorAll('[data-k="tl-ring"]')].filter((e) => !hidden(e)).flatMap((e) => { const q = shapes(e).filter((x) => some(S(x).stroke) && parseFloat(S(x).strokeWidth) > 0 || some(S(x).fill)); return q.length ? [{ e, q }] : []; }); if (!l.length) return null; const { e, q } = l[0]; const lines = q.filter((x) => some(S(x).stroke) && parseFloat(S(x).strokeWidth) > 0); const b = lines.filter((x) => blue(S(x).stroke)).at(-1) || lines.at(-1); if (!b) return { many: l.length, none: 'no line of its own' }; const s = S(b); return { many: l.length, ...painted(b), blue: blue(s.stroke), stroke: s.stroke, o: B.faint(b) * parseFloat(s.strokeOpacity || '1'), dash: s.strokeDasharray !== 'none', rim: rim(b), told: told(e), inside: !!e.closest('[data-k="tl-branch-map"]') }; },
    // What stands for a step with no dot: its dashed line and its words.
    none() { const l = [...document.querySelectorAll('[data-k="tl-ring-none"]')].filter((e) => !hidden(e)); if (!l.length) return null; const lines = l.flatMap(shapes).filter((x) => some(S(x).stroke) && parseFloat(S(x).strokeWidth) > 0 && S(x).strokeDasharray !== 'none' && x.getBoundingClientRect().height > 40).map((x) => { const r = x.getBoundingClientRect(); return { x: r.x + r.width / 2, w: r.width, h: r.height, y: r.y, b: r.bottom, blue: blue(S(x).stroke), stroke: S(x).stroke, o: B.faint(x) }; }); const t = l.flatMap((e) => [e, ...e.querySelectorAll('*')]).filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && !e.closest('title') && seen(e)); return { lines: lines.filter((x, i) => lines.findIndex((y) => Math.abs(y.x - x.x) < 1) === i), words: [...new Set(t.map((e) => B.clean((e.closest('text') || e).textContent)))], at: t.map((e) => box(e.getBoundingClientRect())), told: l.some(told) }; },
    // The dashed blue outlines round a milestone's dots.
    outlines() { const svg = branch(); if (!svg) return []; return [...svg.querySelectorAll('rect,path')].filter((e) => !e.closest('[data-n],[data-k="tl-ring"],[data-k="tl-ring-none"]') && !hidden(e) && B.faint(e) > 0.3 && some(S(e).stroke) && blue(S(e).stroke) && parseFloat(S(e).strokeWidth) > 0 && S(e).strokeDasharray !== 'none' && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().width > 8).map((e) => box(e.getBoundingClientRect())); },
    marks() { const svg = branch(); return svg ? [...svg.querySelectorAll('[data-n]')].map((g) => { const cs = [...g.querySelectorAll('circle')].filter((c) => B.there(c) && c.getBoundingClientRect().width > 0 && S(c).fill !== 'none'); const c = cs.map((e) => ({ e, r: e.getBoundingClientRect() })).sort((a, b) => b.r.width - a.r.width)[0]; if (!c) return null; return { n: g.dataset.n, x: c.r.x + c.r.width / 2, y: c.r.y + c.r.height / 2, r: c.r.width / 2, o: B.faint(c.e), blue: cs.some((e) => blue(S(e).fill)) || [...g.querySelectorAll('path')].some((e) => B.there(e) && blue(S(e).fill)), is: ['wait', 'bad', 'now'].filter((k) => g.classList.contains(k)).join() }; }).filter(Boolean) : []; },
    // What stands at the pointer: a step, a heading, Now, or the plan.
    at() { const c = document.querySelector('.is-centre'); if (!c) return null; const e = c.closest('[data-event]'); const l = c.closest('.tl-lv'); return { step: e ? e.dataset.event : null, n: (e || l || c).dataset.row || null, is: e ? 'step' : c.matches('[data-k="tl-now"]') ? 'now' : c.closest('[data-k="tl-ahead"]') ? 'plan' : l ? (l.classList.contains('phase') ? 'phase' : 'part') : c.dataset.k || c.className }; },
    arrows: () => { const m = window.__m.map(); return m ? m.arrow.filter((a) => a.seen).length : 0; },
    names: () => { const svg = branch(); return svg ? [...svg.querySelectorAll('text')].filter((e) => !e.closest('[data-n],[data-k="tl-ring"],[data-k="tl-ring-none"]') && !hidden(e) && B.faint(e) > 0.05 && e.getBoundingClientRect().width > 0).map((e) => ({ t: window.__m.strip(e).slice(0, 30), ...box(e.getBoundingClientRect()) })) : []; },
    all() { return { at: R.at(), ring: R.ring(), none: R.none(), outlines: R.outlines(), marks: R.marks(), names: R.names(), arrows: R.arrows(), view: view(), pointer: B.pointer(), grey: !!document.querySelector('[data-k="tl-page"].reading'), open: !!document.querySelector('.is-centre [data-roll][aria-expanded="true"]') }; },
  };
  // Every picture: where the ring stood, how far from the nearest dot, and how much of it showed.
  let on = null; const port = new MessageChannel(); port.port1.onmessage = () => { if (!on) return; const r = R.ring(); const l = R.marks(); const near = r && !r.none ? l.map((k) => ({ n: k.n, d: Math.hypot(k.x - r.x, k.y - r.y) })).sort((a, b) => a.d - b.d)[0] : null; on.push({ at: (R.at() || {}).n, ring: r ? (near ? near.n : '?') : null, d: near ? near.d : null, o: r ? r.o : 0, blue: r ? r.blue : null, line: !!R.none(), grey: !!document.querySelector('[data-k="tl-page"].reading') }); };
  R.watch = () => { on = []; const f = () => { if (!on) return; port.port2.postMessage(0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; R.watched = () => { const l = on || []; on = null; return l; };
};

// ---------- a phone ----------
export async function phone(w, o = {}) {
  const p = await phone31(w, o); await p.context.addInitScript(reader); const plant = script(); if (plant) { await p.context.addInitScript(`window.__s049steps=${JSON.stringify(w.steps)}`); await p.context.addInitScript(plant); }
  // One page at a time: a check that failed leaves its page open, and on a second page the desk passes over a press that no
  // finger began. `beside`: this one is opened beside the others.
  const at = p.at; p.at = async (hash, { beside = false, ...x } = {}) => { if (!beside) for (const q of p.context.pages()) await q.close(); return add(await at(hash, x)); }; return p;
}
function add(s) {
  const wait = (ms) => s.page.waitForTimeout(ms);
  // The page and its map at rest: five equal readings of the ring, the map, the names and the row at the pointer.
  s.seen = async (ms = 15000) => { let k = ''; let same = 0; let o = null; for (const end = Date.now() + ms; Date.now() < end;) { o = await s.x(() => window.__r.all()); const n = JSON.stringify([o.at, o.ring && [o.ring.x, o.ring.y, o.ring.o], o.none, o.outlines, o.names, o.marks.map((m) => [m.n, m.x, m.blue])]); same = n === k && o.at ? same + 1 : 0; k = n; if (same >= 4) return o; await wait(70); } assert.fail(`the page never stood still in ${ms / 1000} s, at ${JSON.stringify(o && o.at)}`); return null; };
  // A row, a heading or Now brought to the pointer as the owner's own scroll would.
  s.put = async (sel) => { let stuck = 0; /* earlier rows may load on the way, and the page holds the row read meanwhile */ for (let i = 0; i < 40; i += 1) { const d = await s.x((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); if (!e) return null; const h = e.matches('.tl-lv') ? e.querySelector('.hd') : e; const r = h.getBoundingClientRect(); const y = window.__b.pointer(); const to = r.y + Math.min(r.height / 2, 24); return Math.abs(to - y) < 3 ? 0 : to - y; }, sel); if (d === null) throw new Error(`nothing to bring to the pointer at ${sel}`); if (d === 0) break; const y = await s.x(() => scrollY); await s.to(y + d); if (await s.x(() => scrollY) === y) { stuck += 1; if (stuck > 3) break; await wait(150); } else stuck = 0; } return s.seen(); };
  // A lane's own switch in the filter's panel, by a finger; the panel shut again.
  s.lane = async (key) => { const panel = (on) => s.x((v) => { const d = document.querySelector('[data-map-panel]'); if (d.open !== v) d.querySelector('summary').click(); }, on); await panel(true); await wait(500); await s.page.locator(`[data-map-panel] [data-map-lane="${key}"]`).tap({ timeout: 8000 }); await wait(400); await panel(false); await wait(300); return s.x((k) => document.querySelector(`[data-map-lane="${k}"]`).getAttribute('aria-checked') === 'true', key); };
  s.atStep = async (id) => { const full = id.startsWith('/') ? REPO + id : id; await s.go(E(full.split('/')[1], full)); await s.until(`the page at ${id}`, async () => ((await s.x(() => window.__r.at())) || {}).step === full, 25000); const o = await s.seen(); assert.equal(o.at.step, full, `the page landed on ${id}, and then went elsewhere`); return o; };
  return s;
}
