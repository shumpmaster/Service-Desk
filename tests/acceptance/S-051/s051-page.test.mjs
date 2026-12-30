// S-051 AC3: home, a project's page, an open step and Needs you, light and dark, at 390 and 320 px, in a real browser:
// from a joined copy and from the separate files with their notes, each picture the same to the pixel and each screen the
// same words. S-027's sample projects, desk, GitHub and phone, as they are, from inside each copy. One browser at a time;
// the page's time stands still, the same for both. Check author, from specs/S-051.md (frozen 2026-12-29), before any work
// exists. Red before the build. S051_SHOTS=<folder> keeps every picture.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { STYLES, at, desk, fs, join, must, notesOf, path, read } from './s051-copy.mjs';

const START = Date.parse('2026-12-20T18:00:00Z'); const SCHEMES = ['light', 'dark']; const WIDTHS = [390, 320]; const PROJECT = '#/t/p/Service-Desk';
const still = (now) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }; };
const SEE = { home: '[data-screen="home"]', project: '[data-k="tl-now"]', step: '[role="dialog"]', needs: '[data-screen="needs"]' };
const from = (dir, f) => import(pathToFileURL(path.join(dir, 'tests/acceptance/S-027', f)).href);

// At rest: the same words, height and place, every letter font in, no request out, for a second.
async function rest(s, w, sel, what) {
  let was = null; let since = Date.now(); const end = Date.now() + 60000;
  for (;;) {
    const o = await s.page.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); return e && !document.querySelector('[data-k="tl-page"].reading') && document.fonts.status === 'loaded' ? [document.body.innerText, document.documentElement.scrollHeight, window.scrollY, innerWidth] : null; }, sel).catch(() => null);
    const out = w.desk.calls.filter((c) => c.status === null || (c.done === null && typeof c.status === 'number')).length; const k = JSON.stringify([o, w.desk.calls.length, out]);
    if (k !== was) { was = k; since = Date.now(); } else if (o && !out && Date.now() - since > 1000) return o[0];
    if (Date.now() > end) throw new Error(`${what} never came to rest: ${(await s.text()).slice(0, 500)}`); await s.page.waitForTimeout(100);
  }
}
// The picture, once two in a row are the same: a drawing still on its way is no picture.
async function shoot(page, what) { let was = null; for (let i = 0; i < 20; i += 1) { const is = await page.screenshot({ animations: 'disabled', caret: 'hide' }); if (was && was.equals(is)) return is; was = is; await page.waitForTimeout(150); } throw new Error(`${what}: no two pictures in a row were the same`); }

async function tour(t, dir) {
  const W = await from(dir, 's027-world.mjs'); const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const p = await w.phone({ init: `(${still})(${START})` }); const s = await p.open('#/t/'); const got = {};
  const step = async (name) => { for (const width of WIDTHS) for (const colorScheme of SCHEMES) { const what = `${name}, ${colorScheme}, ${width} px`; await s.page.setViewportSize({ width, height: 844 }); await s.page.emulateMedia({ colorScheme, reducedMotion: 'reduce' }); const words = await rest(s, w, SEE[name], what); got[what] = { words, shot: await shoot(s.page, what) }; } };
  await step('home'); await s.go(PROJECT); await step('project');
  const id = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].filter((e) => e.getClientRects().length); return l[Math.min(1, l.length - 1)].dataset.event; }); await s.go(`${PROJECT}/s/event/${encodeURIComponent(id)}`); await step('step');
  await s.go('#/t/'); await rest(s, w, SEE.home, 'home again'); await s.openNeedsYou(); await step('needs');
  const styles = [...new Set(w.desk.files.map((f) => f.path).filter((f) => f.endsWith('.css')))]; assert.deepEqual(p.errors, []); await s.page.close(); await (await from(dir, 's027-phone.mjs')).closeBrowser(); return { got, styles };
}
// How two pictures differ: how many points, and where. Read by a browser's own canvas.
async function differ(dir, a, b) {
  const { browser, closeBrowser } = await from(dir, 's027-phone.mjs'); const page = await (await browser()).newPage();
  try { return await page.evaluate(async ([x, y]) => { const [p, q] = await Promise.all([x, y].map(async (u) => { const i = new Image(); i.src = `data:image/png;base64,${u}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); })); if (p.width !== q.width || p.height !== q.height) return { size: [p.width, p.height, q.width, q.height] }; let n = 0; let [l, t, r, d] = [1e9, 1e9, 0, 0]; for (let i = 0; i < p.data.length; i += 4) if (p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2]) { n += 1; const [X, Y] = [(i / 4) % p.width, Math.floor(i / 4 / p.width)]; l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); d = Math.max(d, Y); } return { points: n, of: p.width * p.height, box: [l, t, r, d] }; }, [a, b].map((z) => z.toString('base64'))); } finally { await closeBrowser(); }
}

describe('S-051 on the screen', { concurrency: 1 }, () => {
  test('AC3: from a joined copy, home, a project\'s page, an open step and Needs you look the same to the pixel and read the same, light and dark, at 390 and 320 px', async (t) => {
    const apart = await desk({ src: false }); const joined = await desk({ src: false }); await must(join(joined), 'the join');
    for (const f of STYLES) { assert.ok(notesOf(read(apart, at(f))).length > 0, `${f}: the separate file holds no note`); assert.deepEqual(notesOf(read(joined, at(f))), [], `${f}: the joined copy still holds notes`); }
    const a = await tour(t, apart); const b = await tour(t, joined); const names = Object.keys(a.got); assert.equal(names.length, 16);
    if (process.env.S051_SHOTS) { fs.mkdirSync(process.env.S051_SHOTS, { recursive: true }); for (const n of names) for (const [k, x] of [['notes', a], ['joined', b]]) fs.writeFileSync(path.join(process.env.S051_SHOTS, `${n.replace(/\W+/g, '-')}-${k}.png`), x.got[n].shot); }
    for (const x of [a, b]) for (const f of STYLES) assert.ok(x.styles.includes(`/${f}`), `the page never asked for ${f}`);
    // the setting: no two of the sixteen are one picture, so each scheme, width and screen was truly shown
    assert.equal(new Set(names.map((n) => a.got[n].shot.toString('base64'))).size, 16, 'two of the sixteen pictures are one and the same');
    const errs = []; for (const n of names) { if (a.got[n].words !== b.got[n].words) errs.push(`${n}: it reads otherwise`); if (!a.got[n].shot.equals(b.got[n].shot)) { const d = await differ(apart, a.got[n].shot, b.got[n].shot); if (d.points !== 0) errs.push(`${n}: it looks otherwise, ${JSON.stringify(d)}`); } }
    assert.deepEqual(errs, []);
  });
});
