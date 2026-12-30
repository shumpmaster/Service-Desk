// What part 1's checks of S-052 share: the desk's list read from its top as it is drawn, what is wrong with the gap line in
// it, worked out from the sample's own steps; the two controls pressed by touch, by key and by script; and the row being
// read followed through every picture. On S-049's phone and samples. The names fixed for the Builder are in README.md.
// Check author, from specs/S-052.md (frozen 2026-12-30), before any work exists. Not a test file.
import assert from 'node:assert/strict';
import { world as base, phone as phone0 } from '../S-049/s049-fold.mjs';
import { append } from '../S-032/s032-samples.mjs';
import { pullsFor } from '../S-030/s030-samples.mjs';
import { makeSet } from '../S-027/s027-set.mjs';
import { ML, NOW, HOUR, FIRST, SD, REPO, maker, stepsOf } from '../S-049/s049-fold.mjs';
import { gapDesk } from './s052-standin.mjs';
export * from '../S-049/s049-fold.mjs';

const TALL = 'A tall sample step'; const memo = (i) => `# Quiet memo ${i}\n\nMilestone: M1\n\nA short sample record.\n`;
// S-049's sample; and beside it a Model-Lab where nothing waits, whose newest steps all stand in its one milestone. One
// step of milestone 3.2 has more to say than most, so its row is tall (`w.tall`). `w.also`: Model-Lab's steps.
export async function world(t, { more = null, ...o } = {}) {
  const w = await base(t, { ml: { ask: null }, ...o, more: async (y) => {
    append(y.samples[ML].dir, Array.from({ length: 32 }, (_, i) => ({ at: NOW - (60 - i) * HOUR, message: `Add quiet memo ${i}\n\nMilestone: M1`, who: 'researcher', files: { [`research/Q-${300 + i}-memo.md`]: memo(i) } }))); y.gh.p[ML].pulls = []; y.gh.move(ML);
    const m = maker(y.sd, y.gh, SD, 980); m.record(74.6, { 'research/s052-tall-memo.md': '# A tall memo\n\nMilestone: M2\n\nTall.\n' }, `${TALL}, with more to say than most: ${Array.from({ length: 40 }, (_, i) => `sentence ${i + 1} of what it has to say.`).join(' ')}\n\nMilestone: M2`, { spec: null }); m.done(); if (more) await more(y);
  } }); w.tall = w.steps.find((s) => s.n.startsWith('3.2.') && Math.abs(s.at - (FIRST + 74.6 * HOUR)) < 1000).id; w.also = stepsOf(await makeSet(w.samples[ML], { pulls: pullsFor(w.gh, ML) })); return w;
}
export const pull = (n) => `${REPO}/pull request/${n}`;
export const at = (id) => `[data-k="tl-list"] [data-event="${id}"]`;
export const part = (n) => `[data-k="tl-list"] .tl-lv[data-row="${n}"]`;
const steps = (w) => [...w.steps, ...(w.also || [])];
export const few = (l, n = 6) => [...new Set(l)].slice(0, n).concat(new Set(l).size > n ? [`and ${new Set(l).size - n} more`] : []);

// ---------- on the page ----------
const reader = () => {
  const F = window.__f; const X = window.__x; const S = (e) => getComputedStyle(e); const flat = (t) => (t || '').replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); const list = () => document.querySelector('[data-k="tl-list"]'); const all = (q) => (list() ? [...list().querySelectorAll(q)].filter(F.vis) : []);
  const TOP = '[data-k="tl-earlier"]'; const GAP = '[data-k="tl-gap"]'; const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, r: r.right, y: r.y, b: r.bottom, h: r.height }; };
  const own = (e) => { const p = e.parentElement.closest('.tl-lv.sprint,.tl-lv.milestone'); return p ? p.dataset.row : null; };
  const one = (e) => { const words = [...e.querySelectorAll('*'), e].find((x) => [...x.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) || e; const s = S(e); const v = e.querySelector('svg'); return { words: flat(e.innerText), name: X.name(e), box: box(e), part: own(e), named: e.dataset.k, earlier: e.hasAttribute('data-earlier'), step: e.hasAttribute('data-event'), press: e.matches('button') || e.getAttribute('role') === 'button', stop: e.tabIndex >= 0,
    look: { words: S(words).color, back: s.backgroundColor, size: S(words).fontSize, weight: S(words).fontWeight, round: s.borderTopLeftRadius, edge: `${s.borderTopWidth} ${s.borderTopStyle}`, seen: s.opacity, high: Math.round(e.getBoundingClientRect().height), sign: v ? `${Math.round(v.getBoundingClientRect().width)} px, ${S(v).color}` : 'none' } }; };
  const G = window.__g = {
    TOP, GAP, all, own,
    // The list from its top, in the page's own order: headings of parts, cards' headings, steps, lines and buttons.
    items() {
      const out = []; if (!list()) return out;
      for (const e of list().querySelectorAll('*')) {
        if (!F.vis(e) || e.parentElement.closest('[data-event]')) continue; const b = () => { const r = box(e); return { y: r.y, b: r.b }; };
        if (e.matches('.tl-lv[data-row]')) { const c = F.control(e); out.push({ is: 'part', n: e.dataset.row, open: e.matches('details') ? e.open : c ? c.getAttribute('aria-expanded') !== 'false' : true, ...b() }); }
        else if (e.dataset.event) out.push({ is: 'step', id: e.dataset.event, part: own(e), ...b() });
        else if (e.matches(GAP)) out.push({ is: 'gap', part: own(e), ...b() });
        else if (e.matches(TOP)) out.push({ is: 'button', ...b() });
        else if (e.matches('[data-k="tl-now"]')) out.push({ is: 'now', ...b() });
        else if (e.matches('button') && /^Earlier here/.test(flat(e.innerText))) out.push({ is: 'here', part: own(e), t: flat(e.innerText), ...b() });
        else if (e.matches('button') && /^Later/.test(flat(e.innerText))) out.push({ is: 'later', t: flat(e.innerText), ...b() });
        else if ((/^H[1-6]$/.test(e.tagName) || e.getAttribute('role') === 'heading') && !e.closest('.hd')) out.push({ is: 'heading', t: flat(e.innerText), ...b() });
        else if (!e.closest('.hd') && !e.closest('button') && [...e.childNodes].some((c) => c.nodeType === 3) && /still loading|haven't loaded|loading earlier/i.test(flat(e.textContent))) out.push({ is: 'loading', t: flat(e.textContent), ...b() });
      }
      return out;
    },
    read() { const page = document.querySelector('[data-k="tl-page"]'); return { button: all(TOP).map(one)[0] || null, gaps: [...document.querySelectorAll(GAP)].filter(F.vis).map(one), items: G.items(), grey: !!page && page.classList.contains('reading'), dots: window.__r.marks().map((m) => m.n), scroll: scrollY }; },
    // Where the keyboard's or the screen reader's place is.
    focus() { const e = document.activeElement; if (!e || e === document.body) return 'nowhere'; if (e.matches(GAP)) return 'the gap line'; if (e.matches(TOP)) return 'the list\'s button'; if (e.dataset.event) return `the step ${e.dataset.event}`; const p = e.closest('.tl-lv[data-row]'); const s = e.closest('[data-event]'); if (s) return `"${X.name(e).slice(0, 40)}", inside the step ${s.dataset.event}`; if (p && F.control(p) === e) return `the heading ${p.dataset.row}`; return `${e.tagName.toLowerCase()} "${X.name(e).slice(0, 40)}"`; },
    // The row being read: the step or the heading at the pointer. At Now, in the plan below it, or with nothing at the pointer, no row is being read; the Now line is then followed, to see that the page stays.
    row() { const o = window.__r.at(); if (!o) return { none: 'nothing' }; return o.step ? { step: o.step } : o.is === 'phase' || o.is === 'part' ? { part: o.n } : { none: o.is }; },
    find(r) { if (r.step) return all('[data-event]').find((e) => e.dataset.event === r.step) || null; if (r.part) { const e = F.part(r.part); return e && F.vis(e) ? e.querySelector('.hd') || e : null; } return all('[data-k="tl-now"]')[0] || null; },
    foot() { const b = F.bar(); return b ? b.box.b : F.due().foot; },
  };
  // Every picture from here on: where the row being read stands, and what the two controls say.
  let on = null; const port = new MessageChannel(); port.port1.onmessage = () => { if (!on) return; const e = G.find(on.row); const g = [...document.querySelectorAll(GAP)].filter(F.vis); const t = all(TOP)[0]; on.l.push({ y: e ? e.getBoundingClientRect().y : null, scroll: Math.round(scrollY), steps: all('[data-event]').length, gap: g.map((x) => flat(x.innerText)).join(' / ') || null, top: t ? flat(t.innerText) : null, at: (window.__r.at() || {}).is, focus: G.focus(), landed: !!G.pushed && all('[data-event]').some((x) => x.dataset.event === G.pushed), atGap: !!document.querySelector(`${GAP}.is-centre,${GAP} .is-centre`) }); };
  G.begin = (row) => { on = { row, l: [] }; port.port2.postMessage(0); const f = () => { if (!on) return; port.port2.postMessage(0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; G.end = () => { const l = on ? on.l : []; on = null; return l; };
};

// ---------- what is right ----------
// `opened`: the parts the owner opened, by number. -> the earliest of the list's own steps drawn, as many as share its time.
export function earliest(o, w, opened = []) {
  const at = new Map(steps(w).map((s) => [s.id, s.at])); const l = o.items.filter((x) => x.is === 'step' && !(x.part && opened.includes(x.part)) && !(at.has(x.id) && at.get(x.id) === null)).map((x) => ({ ...x, at: at.get(x.id) || Infinity })); const min = Math.min(...l.map((x) => x.at)); return l.filter((x) => x.at === min);
}
// The rows drawn that hold a step folded into them: { row, step, at }, by the sample's own list. A step drawn itself isn't folded.
export function folded(o, w) {
  const by = new Map(steps(w).map((s) => [s.id, s])); const drawn = new Set(o.items.filter((x) => x.is === 'step').map((x) => x.id)); const l = []; for (const s of steps(w)) { if (drawn.has(s.id) || !s.into || s.at === null) continue; let u = by.get(s.into); for (let i = 0; u && !drawn.has(u.id) && i < 6; i += 1) u = by.get(u.into); if (u && drawn.has(u.id)) l.push({ row: u.id, step: s.id, at: s.at }); } return l;
}
// Every step drawn outside its own part, by its number, or out of its order in time among the steps of its part. Steps
// rolled out from another's row stand under that row, and are left to the older checks.
export function placeErrs(o, w) {
  const by = new Map(steps(w).map((s) => [s.id, s])); const e = []; const last = new Map();
  for (const x of o.items.filter((y) => y.is === 'step')) { const s = by.get(x.id); if (!s || s.into) continue; const up = s.n.split('.').slice(0, -1); const want = up.length > 1 ? up.join('.') : null; if (x.part !== want) e.push(`the step ${name(w, x.id)} stands in ${x.part || 'no part'}, not in ${want || 'none'}`); if (s.at === null) continue; const b = last.get(x.part); if (b && b.at > s.at) e.push(`the step ${name(w, x.id)} stands under the later ${name(w, b.id)}`); last.set(x.part, s); }
  return e;
}
const name = (w, id) => { const s = steps(w).find((x) => x.id === id); return s ? `${s.n} (${id.split('/').slice(2).join('/').slice(0, 22)})` : id.split('/').slice(2).join('/').slice(0, 30); };
// Every way the gap line is wrong on the page as read (AC1, AC3).
export function gapErrs(o, w, { opened = [] } = {}) {
  const e = []; const first = earliest(o, w, opened); const g = o.gaps[0]; const want = !!o.button && first.length > 0;
  if (!want) { if (g) e.push(`a gap line stands, "${g.words}", though ${o.button ? 'the list draws none of its own steps with a time' : 'nothing is left out: the list\'s button is gone'}`); return e; }
  if (!g) return [`no gap line, though the list's button says "${o.button.words}"; it belongs above ${name(w, first[0].id)}`];
  if (o.gaps.length > 1) e.push(`${o.gaps.length} gap lines`); if (g.words !== o.button.words) e.push(`it reads "${g.words}", and the list's button "${o.button.words}"`); if (!g.name.includes(g.words)) e.push(`it is called "${g.name}", not what it reads`);
  for (const [k, v] of Object.entries(o.button.look)) { if (k === 'high' && Math.abs((g.box.r - g.box.x) - (o.button.box.r - o.button.box.x)) > 1) continue; /* narrower inside a part, so its words may take a line more */ if (k === 'high' ? Math.abs(g.look[k] - v) > 1 : g.look[k] !== v) e.push(`its look, ${k}: ${g.look[k]}, and the list's button's ${v}`); }
  if (g.earlier) e.push('it carries data-earlier, by which the older checks find the list\'s button'); if (g.step) e.push('it is marked as a step'); if (!g.press || !g.stop) e.push('it is no button the keyboard can reach');
  const i = o.items.findIndex((x) => x.is === 'gap'); if (i < 0) { e.push('it stands outside the list, or inside a step'); return e; } if (i < o.items.findIndex((x) => x.is === 'button')) e.push('it stands before the list\'s button');
  const at = new Map(steps(w).map((s) => [s.id, s.at])); let k = i + 1; while (o.items[k] && (o.items[k].is === 'heading' || (o.items[k].is === 'step' && at.get(o.items[k].id) === null && o.items[k].part === first[0].part))) k += 1; const next = o.items[k]; const right = next && next.is === 'step' && first.find((x) => x.id === next.id);
  if (!right) e.push(`right under it comes ${!next ? 'nothing' : next.is === 'step' ? `the step ${name(w, next.id)}` : next.is === 'part' ? `the heading ${next.n}` : next.t || next.is}, not the earliest step, ${first.map((x) => name(w, x.id)).join(' or ')}`);
  else { if (o.items[i].part !== right.part) e.push(`it stands in ${o.items[i].part || 'no part'}, and the earliest step in ${right.part || 'no part'}`); const n = o.items[i + 1]; if (n.y - o.items[i].b > 24 || n.y < o.items[i].b - 1) e.push(`${(n.y - o.items[i].b).toFixed(0)} px between it and what it stands above`); if (first.some((x) => x.part === right.part && o.items.findIndex((y) => y.id === x.id) < i)) e.push('a step as early stands above it, in the same part'); }
  const up = o.items[i - 1]; if (up && up.is === 'heading') e.push(`it stands inside a card, under its heading "${up.t.slice(0, 40)}"`); if (o.items.slice(i, k).some((x) => x.is === 'loading')) e.push('it stands before the "still loading" line');
  return e;
}
// Every way a press moved the row being read (AC2): `l`, the pictures.
export function heldErrs(l, how) {
  const e = []; if (!l.length) return [`the setting: ${how}: no picture`]; const y0 = l[0].y; if (y0 === null) return [`the setting: ${how}: the row being read isn't drawn`]; const gone = l.filter((f) => f.y === null).length; if (gone) e.push(`${how}: the row being read was gone in ${gone} of ${l.length} pictures`); const far = l.filter((f) => f.y !== null).reduce((a, f) => (Math.abs(f.y - y0) > Math.abs(a) ? f.y - y0 : a), 0);
  if (Math.abs(far) > 2) e.push(`${how}: the row being read moved ${far.toFixed(1)} px on the screen (the page from ${l[0].scroll} to ${l.at(-1).scroll})`); if (l.some((f) => f.atGap)) e.push(`${how}: the gap line was the row at the pointer`); return e;
}
const said = (r) => (r.step ? `the step ${r.step}` : r.part ? `the heading ${r.part}` : null);

// ---------- a phone ----------
export async function phone(w, o = {}) {
  const p = await phone0(w, o); await p.context.addInitScript(reader); const which = process.env.S052_DESK; const tell = p.tellSteps; p.tellSteps = async () => { await tell(); if (which) await p.context.addInitScript(`window.__s052steps=${JSON.stringify(steps(w).map((s) => [s.id, s.at, s.into || null]))}`); }; await p.tellSteps(); if (which) await p.context.addInitScript(gapDesk, which);
  const at = p.at; p.at = async (hash, x) => more(await at(hash, x), w); return p;
}
function more(s, w) {
  const wait = (ms) => s.page.waitForTimeout(ms); s.read = () => s.x(() => window.__g.read()); s.focus = () => s.x(() => window.__g.focus()); s.rowRead = () => s.x(() => window.__g.row()); s.drawnIds = async () => (await s.read()).items.filter((x) => x.is === 'step').map((x) => x.id);
  // The desk done with all it reads, the clock sped up for it.
  s.settle = async () => { await s.pace(20); await s.until('the desk done reading', async () => !(await s.x(() => document.querySelector('[data-k="tl-page"]').classList.contains('reading') || /Checking /.test(document.querySelector('[data-k="tl-list"]').innerText))), 30000); await s.pace(1); return s.seen(); };
  s.errs = async (what, o = {}) => gapErrs(await s.read(), w, o).map((x) => `${what}: ${x}`);
  // The gap line, or a row, brought to a height on the screen, by the owner's own scroll.
  s.toY = async (sel, y, still = true) => { for (let i = 0; i < 12; i += 1) { const d = await s.x(([q, v]) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); return e ? e.getBoundingClientRect().y - v : null; }, [sel, y]); assert.ok(d !== null, `the setting: nothing at ${sel}`); if (Math.abs(d) < 1.5) break; await s.to((await s.x(() => scrollY)) + d); await wait(120); } if (still) return s.seen(); await wait(500); return null; };
  // One press, and the page at rest after it. `which`: 'gap' or 'button'; `how`: 'touch', 'key' or 'script'. `meanwhile`
  // pushes a step right after the pictures begin, and gives its id.
  s.press = async (which, how, { meanwhile = null } = {}) => {
    const sel = which === 'gap' ? '[data-k="tl-gap"]' : '[data-k="tl-list"] [data-k="tl-earlier"]'; const say = `${which === 'gap' ? 'the gap line' : 'the list\'s button'}, by ${how}`; const there = await s.x((q) => { const e = [...document.querySelectorAll(q)].find((x) => window.__f.vis(x)); if (!e) return null; const r = e.getBoundingClientRect(); const x = r.x + r.width / 3; const y = r.y + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, free: !!h && e.contains(h), b: r.bottom }; }, sel); assert.ok(there, `${say}: it isn't there to be pressed`);
    if (how === 'key') { await s.x((q) => { [...document.querySelectorAll(q)].find((x) => window.__f.vis(x)).focus(); }, sel); await wait(500); await s.seen(); assert.equal(await s.focus(), which === 'gap' ? 'the gap line' : 'the list\'s button', `the setting: ${say}: the focus didn't take`); }
    const was = await s.read(); const row = await s.rowRead(); const foot = await s.x(() => window.__g.foot()); const under = was.items[was.items.findIndex((x) => x.is === 'gap') + 1]; const step = was.items.slice(was.items.findIndex((x) => x.is === 'gap')).find((x) => x.is === 'step'); const n = was.items.filter((x) => x.is === 'step').length; const button = was.items.find((x) => x.is === 'button');
    await s.x((r) => window.__g.begin(r), row); await wait(60); if (meanwhile) await s.x((id) => { window.__g.pushed = id; }, meanwhile());
    if (how === 'touch') { const y = await s.x((q) => { const e = [...document.querySelectorAll(q)].find((x) => window.__f.vis(x)); const r = e.getBoundingClientRect(); const p = [r.x + r.width / 3, r.y + r.height / 2]; const h = document.elementFromPoint(...p); return h && e.contains(h) ? p : null; }, sel); assert.ok(y, `the setting: ${say}: it isn't free under a finger, at ${JSON.stringify(there)}`); await s.page.touchscreen.tap(...y); } else if (how === 'key') await s.page.keyboard.press('Enter'); else await s.x((q) => { [...document.querySelectorAll(q)].find((x) => window.__f.vis(x)).click(); }, sel);
    let came = false; for (let k = 0; k < 80 && !came; k += 1) { await wait(50); came = (await s.x(() => window.__g.all('[data-event]').length)) > n; } await wait(900); await s.seen(); const l = await s.x(() => window.__g.end()); const now = await s.read(); const errs = came ? [] : [`${say}: no earlier step came in`];
    const ids = (o) => o.items.filter((x) => x.is === 'step').map((x) => x.id); const kept = ids(now).filter((x) => ids(was).includes(x)); if (kept.join() !== ids(was).join()) errs.push(`${say}: of the ${ids(was).length} steps drawn before it, ${kept.length} are left${kept.length === ids(was).length ? ', in another order' : ''}`); if (l.some((f) => f.gap !== f.top && !(f.gap === null && !was.gaps.length))) errs.push(`${say}: in ${l.filter((f) => f.gap !== f.top).length} pictures the two controls didn't read the same`);
    errs.push(...placeErrs(now, w).map((x) => `${say}: ${x}`)); errs.push(...heldErrs(l, say)); const before = l.filter((f) => !f.landed); if (meanwhile) assert.ok(!came || before.some((f) => f.steps > l[0].steps), `the setting: ${say}: the pushed step was drawn before the older ones came in`); const focus = meanwhile ? (before.at(-1) || {}).focus : await s.focus(); /* a push redraws the rows, and the desk then drops the focus: there it is read in the last picture before the pushed step is drawn */ const want = which === 'button' ? 'the list\'s button' : said(row) || (step && `the step ${step.id}`); if ((which === 'gap' || now.button) && focus !== want) errs.push(`${say}: the focus is on ${focus}, not on ${want}${said(row) || which === 'button' ? '' : ' (nothing was being read)'}`);
    return { errs, was, now, row, foot, under, step, pictures: l, away: button ? button.b : null, say };
  };
  return s;
}
