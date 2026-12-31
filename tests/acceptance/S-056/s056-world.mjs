// S-056's phone and what it reads: S-038's world, half checked, with pull requests whose rows stand two by two, some checked and
// some not, so that a number stands on a row or in a heading over checked rows and over others. Check author, from
// specs/S-056.md (frozen 2026-12-31), before the build. Not a test file.
import { world as base, newest, all, settle, PAGE, SD, NOW, OWNER } from '../S-038/s038-world.mjs';
import { remade } from '../S-038/s038-set.mjs';
import { append, head } from '../S-027/s027-projects.mjs';
import { put as putPulls, forMaker } from '../S-027/s027-pulls.mjs';
import { verdict } from '../S-036/s036-repo.mjs';
import { reader } from '../S-055/s055-circle.mjs';

const H = 36e5; const MIN = 60000; const id = (x) => `${OWNER}/${SD}/${x}`;
export { newest, all, settle, PAGE, SD, NOW, OWNER };
// Open pull requests of no milestone, the newest rows of the list: each its branch's row and then its own, one card. The first two are
// checked early; the job doesn't name the others' rows, so they stay unchecked (S-038 AC3, 1).
export const PAIRS = Array.from({ length: 13 }, (_, i) => 661 + i); export const CHECKED = PAIRS.slice(0, 2);
// One of them has a review filed in the very second it was opened, so that the list puts it right under its own row, on its card.
export const REVIEWED = PAIRS[4]; export const review = id(`review/reviews/${REVIEWED}/reviewer.md`);
export const pull = (n) => id(`pull request/${n}`); export const branch = (n) => id(`branch/work/pair-${n}`);
const pairs = (w) => { putPulls(w.gh, SD, PAIRS.map((number, i) => { const b = `work/pair-${number}`; const opened = NOW - (190 - i * 10) * MIN; const [tip] = append(w.sample.dir, [{ branch: b, from: w.start, at: opened - 2 * MIN, message: `Work of pair ${number}`, files: { [`src/pair-${number}.txt`]: '1\n' } }]); return { number, title: `A pair, ${number}`, body: 'A sample pull request.\n', branch: b, tip, opened, updated: opened, files: [`src/pair-${number}.txt`] }; })); Object.assign(w.pulls, forMaker(w.gh, SD, w.sample.dir, head(w.sample))); };
const unnamed = remade((o) => { const out = new Set([review, ...PAIRS.slice(2).flatMap((n) => [pull(n), branch(n)])]); for (const x of out) if (!o.new.right.includes(x)) throw new Error(`the setting: the job doesn't name ${x} by itself`); o.new.right = o.new.right.map((x) => (out.has(x) ? `${x}-of-no-step` : x)); }); // the notes stand in the names' order, so each place is kept
export async function world(t, o = {}) {
  const w = await base(t, { sample: { big: 0, onBig: 0 }, ...o, before: (x) => { x.push({ 'reviews/613/reviewer.md': verdict('PASS', '613', { outcome: 'It holds' }), 'reviews/613/critic.md': verdict('PASS', '613', { outcome: 'It holds too' }) }, 'Record two verdicts on a merged pull request', NOW - 48 * H - 12 * MIN); pairs(x); x.push({ [`reviews/${REVIEWED}/reviewer.md`]: verdict('PASS', String(REVIEWED), { outcome: 'It holds' }) }, 'Record a verdict in the second its pull request was opened', NOW - 150 * MIN); x.push({ 'src/odd.txt': 'a\n' }, 'One step more', NOW - 50 * MIN); }, put: { sound: true, damage: unnamed } });
  await w.device.context.addInitScript(reader); await w.device.context.addInitScript(inks); return w;
}

// In the page. `__s056()`: each number on a row and each heading in the list, in sight: its colour, on what ground, and the row it stands on
// or the rows under it. `__s056Watch()`: every frame from then on, with nothing fading, so that a draw is seen in the frame it is made.
export const inks = () => {
  const vis = (e) => e.getClientRects().length > 0; const LIST = '[data-k="tl-list"]'; let pen = null;
  const mix = (l) => { if (!pen) { const c = document.createElement('canvas'); c.width = 1; c.height = 1; pen = c.getContext('2d', { willReadFrequently: true }); } pen.clearRect(0, 0, 1, 1); for (const c of l) { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); } return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const ground = (e) => { const l = []; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) l.unshift(c); } return ['#fff', ...l]; };
  const faint = (e) => { let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; }; const look = (e) => `${getComputedStyle(e).color} ${faint(e).toFixed(2)}`; const box = (e) => { const b = e.getBoundingClientRect(); return [b.width, b.height].map((v) => Math.round(v * 2) / 2).join(' by '); };
  const show = () => { const l = [...document.querySelectorAll(`${LIST} [data-event]:not(.is-centre) [data-roll] b`)].filter(vis); return l.length ? look(l[0]) : null; };
  const title = (h) => [...h.children].find((c) => !/^#\d+$/.test(c.textContent.trim())); const num = (e) => (e.textContent.match(/#(\d+)\s*$/) || [])[1] || null;
  const heads = () => [...document.querySelectorAll(`${LIST} .tl-chd`)].filter(vis); const numbers = () => [...document.querySelectorAll(`${LIST} [data-event] .prn`)].filter(vis); const rowOf = (e) => e.closest('[data-event]');
  const under = (h) => { const o = []; for (let e = h.nextElementSibling; e && !e.matches('.tl-chd') && /(^| )cd( |$)/.test(e.className) && !e.querySelector('.prn'); e = e.nextElementSibling) if (e.dataset.event) o.push(e); return o; };
  window.__s056 = () => ({ half: window.__s055Half(), show: show(), marks: [...numbers().map((e) => { const r = rowOf(e); return { on: 'row', id: r.dataset.event, cls: r.className, number: num(e), centre: r.classList.contains('is-centre'), checked: r.hasAttribute('data-checked'), look: look(e), ink: mix([...ground(e), getComputedStyle(e).color]), ground: mix(ground(e)), solid: faint(e) > 0.995, size: box(e), row: box(r) }; }), ...heads().map((e) => { const h = title(e); const l = under(e); return { on: 'heading', id: e.dataset.k.replace(/^tl-chd /, ''), cls: e.className, number: num(e), centre: false, checked: l.length > 0 && l.every((r) => r.hasAttribute('data-checked')), n: l.length, look: look(h), ink: mix([...ground(h), getComputedStyle(h).color]), ground: mix(ground(h)), solid: faint(h) > 0.995, size: box(h), row: box(e) }; })] });
  window.__s056Watch = () => { window.__s055Css('still', '*,*::before,*::after{transition:none!important;animation:none!important}'); window.__s056Frames = []; let last = ''; const f = () => { const s = show(); const m = [...numbers().filter((e) => !rowOf(e).classList.contains('is-centre')).map(look), ...heads().map((e) => look(title(e)))]; if (s && m.length) { const x = { show: s, half: window.__s055Half(), n: m.length, looks: [...new Set(m)] }; const k = JSON.stringify(x); if (k !== last) window.__s056Frames.push(x); last = k; } requestAnimationFrame(f); }; f(); };
};
// Every earlier step brought up, and every closed part of the list opened.
export async function whole(s) { for (let i = 0; i < 6; i += 1) { await all(s); const n = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-k="tl-list"] details[data-fold]:not([open])')].filter((e) => e.getClientRects().length); for (const e of l) e.querySelector('summary').click(); return l.length; }); await s.page.waitForTimeout(200); if (!n) break; } await settle(s); }
export const read = (s) => s.page.evaluate(() => window.__s056()); export const circles = (s) => s.page.evaluate(() => window.__s055());
export const watch = (s) => s.page.evaluate(() => window.__s056Watch()); export const frames = (s) => s.page.evaluate(() => window.__s056Frames);

// ---------- what is wrong, in words ----------
const short = (x) => `${x.on === 'row' ? 'the number' : 'the heading'} #${x.number} ${x.on === 'row' ? `on ${x.checked ? 'the checked' : 'the unchecked'} row` : `over ${x.checked ? 'checked rows' : 'rows not all checked'}`} ${x.id.split('/').slice(2).join('/').slice(0, 50)}`;
// While anything is checked, each has the colour of "Show" on a fold's line; the blue row at the pointer has inks of its own.
export const greyErrs = (o) => o.marks.filter((x) => !x.centre && x.look !== o.show).map((x) => `${short(x)}: ${x.look}, and "Show" is ${o.show}`);
export const plainErrs = (o, grey) => [...(o.show === grey ? ['the line of a fold is still grey'] : []), ...o.marks.filter((x) => !x.centre && x.look === grey).map((x) => `${short(x)}: still grey`)];
// In each frame drawn all have the grey while "Show" has it, and none once it hasn't.
export const frameErrs = (l, grey) => l.filter((f) => (f.show === grey ? f.looks.some((x) => x !== grey) : f.looks.includes(grey))).map((f) => `a frame in which "Show" is ${f.show === grey ? 'grey' : 'plain'}, and the ${f.n} numbers and headings ${f.looks.join(' and ')}`);
const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (x) => { const a = lum(x.ink); const b = lum(x.ground); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
export const readErrs = (o) => o.marks.flatMap((x) => [...(ratio(x) < 4.5 ? [`${short(x)}, "${x.cls}": ${ratio(x).toFixed(2)}:1`] : []), ...(x.solid ? [] : [`${short(x)}: faded as a whole, so its colour can't be measured`])]);
// By colour alone: what stands in the same place in both readings has the same size, and so has its row or line.
export const sizeErrs = (a, b) => { const m = new Map(b.marks.map((x) => [`${x.on} ${x.id}`, x])); return a.marks.flatMap((x) => { const y = m.get(`${x.on} ${x.id}`); return !y || y.number !== x.number || x.centre || y.centre ? [] : ['size', 'row'].filter((k) => x[k] !== y[k]).map((k) => `${short(x)}: ${k === 'size' ? 'it is' : 'its line or row is'} ${x[k]} px, and plain ${y[k]}`); }); };
export const few = (l, n = 10) => (l.length > n ? [...l.slice(0, n), `and ${l.length - n} more`] : l);
