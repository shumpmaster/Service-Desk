// S-036 AC5's table, "Where they stand", on the screen: the colour of the closed fold's words, of the row round it and of
// an opened step, the map, and the row at the pointer when the small file lands. Read off the picture and the real page in
// a browser, light and dark. Check author, from the frozen spec, before any work exists. Uses S-028's phone and rulers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, NOW, HOUR, token, over, far, rgb, git } from '../S-028/s028-lib.mjs';
import { makeHub, job } from './s036-github.mjs';
import { makeSmall, putSmall } from './s036-small.mjs';

const near = (a, b, d = 7) => far(a, b) <= d; const paper = (dark) => token('ground', dark); const wash = (dark) => over(token('status-bad-wash', dark), paper(dark)); const hexOf = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const TESTS = ['failure', 'Tests']; const RULES = ['failure', 'Governance checks']; const REPO = `shumpmaster/${SD}`;
// Four commits of main on the sample's record: one whose tests failed (a later run of the next commit passed), one where
// only the governance step failed, one with a deploy that broke, and one with all three.
async function setting(t) {
  let sample; const w = await world(t, { before: ({ samples }) => { sample = samples[SD]; } }); const r = { dir: sample.dir, name: SD }; const all = git(r.dir, ['log', '--format=%H %ct %s', 'main']).trim().split('\n').map((l) => [l.slice(0, 40), Number(l.split(' ')[1]), l.split(' ').slice(2).join(' ')]); const one = (m) => all.find((l) => l[2] === m); const pick = ['Add sample memo 22', 'Add sample memo 23', 'Add sample memo 24', 'Orchestrator run: raise a stop card'].map(one); const after = one('Record the answer to the third sample question');
  const hub = makeHub({ [SD]: r }, { now: () => NOW }); const run = ([sha, s], j, x = {}) => hub.run(SD, { sha, at: s * 1000 + 2e4, jobs: [job('governance', ...j)], ...x }); const broke = ([sha, s]) => hub.deploy(SD, { sha, at: s * 1000 + 3e4, states: [['waiting', s * 1000 + 6e4], ['queued', s * 1000 + 7e4], ['in_progress', s * 1000 + 8e4], ['failure', s * 1000 + 9e5]], conclusion: 'failure', approvals: [hub.said('approved')] });
  run(pick[0], TESTS); run(after, ['success']); run(pick[1], RULES); broke(pick[2]); run(pick[3], TESTS); run(pick[3], RULES, { name: 'scrub-proof', jobs: [job('guard'), job('proof', 'failure', 'Check (P-000)')] }); broke(pick[3]); await hub.listen(); t.after(() => hub.close());
  await w.putSet(SD); const small = await makeSmall(hub, r); return { w, small, ids: pick.map(([sha]) => `${REPO}/commit/${sha}`), put: () => putSmall(w.gh, SD, small, { at: w.now() }) };
}
const READ = /Checks and deploys as read at/; const until = async (s, f, ms, what) => { const end = Date.now() + ms; let v; for (;;) { v = await f(); if (v) return v; if (Date.now() > end) throw new Error(what); await s.page.waitForTimeout(80); } };
const text = (s) => s.x(() => window.__x.words(document.body)); const landed = (s, ms = 12000) => until(s, async () => READ.test(await text(s)), ms, 'the key\'s line never said "Checks and deploys as read at": the small file\'s steps aren\'t shown');
// A row's own words with their place and colour, and those of the steps in its opened fold, which stand beside the row.
const runsOf = (s, id) => s.x((i) => { const X = window.__x; const e = [...document.querySelectorAll('main [data-event]')].find((x) => x.dataset.event === i && X.shown(x)); if (!e) return null; const out = []; const all = [e, ...[...document.querySelectorAll('main [data-k]')].filter((x) => x.dataset.k === `tl-rolls ${i}`)]; for (const root of all) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentElement; if (!n.textContent.trim() || !X.shown(p) || p.closest('svg')) continue; const q = document.createRange(); q.selectNodeContents(n); const b = X.box(q.getBoundingClientRect()); let bg = null; for (let x = p; x && x !== root; x = x.parentElement) { const k = getComputedStyle(x).backgroundColor; if (!X.clear(k)) { bg = k; break; } } if (b.w > 0.5) out.push({ t: n.textContent.replace(/\s+/g, ' ').trim(), box: b, color: getComputedStyle(p).color, bg }); } } return { r: X.box(e.getBoundingClientRect()), runs: out, words: all.map((x) => X.words(x)).join(' ') }; }, id);
const bring = async (s, id) => { let o = await runsOf(s, id); if (!o) { await s.unfold(); o = await runsOf(s, id); } if (!o) throw new Error(`the setting: no row ${id}`); await s.to(Math.max(0, o.r.y + await s.x(() => scrollY) - 260)); await s.page.waitForTimeout(500); return runsOf(s, id); };
const red = (c) => c && c[0] > c[1] + 40 && c[0] > c[2] + 40; const grey = (c) => !c || Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)) < 40;
// The commonest colour of a strip of the picture at a height, by the screen's left edge, its right edge or between.
const ground = (img, box, [x0, x1]) => { const m = new Map(); for (let y = Math.round((box.y + 2) * 2); y < Math.round((box.b - 2) * 2); y += 1) for (let x = Math.round(x0 * 2); x < Math.round(x1 * 2); x += 3) { const k = img.at(x, y).slice(0, 3).join(); m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); };
const across = (img, box) => [[0, 3], [40, 350], [387, 390]].map((x) => ground(img, box, x));

test('S-036 AC5 on the screen: the tags, the row, the opened step, the map and the pointer', { concurrency: 1 }, async (t) => {
  const { w, small, ids, put } = await setting(t); const ph = await phone(w); const before = await ph.open(P(SD)); const marks = (s) => s.x(() => [...document.querySelectorAll('[data-k="tl-branch-map"] [data-n]')].map((e) => e.dataset.n)); const sub = (n, f) => t.test(n, f);
  await sub('landing on an open page: the row at the pointer stays where it is; the map keeps its marks and gains none', async () => {
    const s = before; await s.unfold(); const o = await runsOf(s, ids[3]); assert.ok(o, 'the setting'); await s.to(o.r.y + await s.x(() => scrollY) - 420); await s.page.waitForTimeout(600); const now = () => s.x(() => { const e = document.querySelector('main .is-centre[data-event], main [data-event].is-centre'); const r = e && e.getBoundingClientRect(); return e && [e.dataset.event, Math.round(r.y)]; }); const spot = async () => { let k = null; for (let i = 0; i < 40; i += 1) { const n = await now(); if (n && k && n.join() === k.join()) return n; k = n; await s.page.waitForTimeout(250); } return k; }; const a = await spot(); assert.ok(a, 'the setting: no row at the pointer'); const m = await marks(s); assert.ok(m.length > 10, 'the setting: a map');
    put(); await s.pace(w.speed); await s.x(() => window.__s027.hide(true)); await s.page.waitForTimeout(35000); await s.x(() => window.__s027.hide(false)); await landed(s); await s.pace(1); await s.page.waitForTimeout(600); const b = await spot(); assert.ok(b && b[0] === a[0] && Math.abs(b[1] - a[1]) <= 2, `it was ${a}, and is ${b}`); assert.deepEqual(await marks(s), m);
  });
  for (const dark of [false, true]) await sub(`${dark ? 'dark' : 'light'}: "1 check of main failed" and "1 deploy failed" are tagged red, "not passed" grey; the row round them keeps no colour; opened, a failed step is red from edge to edge, though a later run passed, and one with no reason isn't`, async () => {
    if (!w.gh.p[SD].releases.some((r) => r.assets.some((x) => x.name === small.name))) put(); const s = await ph.open(P(SD), { dark }); await landed(s); const errs = []; const at = ['tests failed', 'only the governance step', 'a deploy that broke', 'all three'];
    const WANT = [[/^1 check of main failed/, true], [/^1 check of main not passed/, false], [/^1 deploy failed/, true], [/^[12] checks? of main failed/, true]];
    for (const [i, id] of ids.entries()) {
      const o = await bring(s, id); const tag = o.runs.find((x) => WANT[i][0].test(x.t)); if (!tag) { errs.push(`${at[i]}: no such words on its closed row: ${o.words}`); continue; }
      const [fg, bg] = [rgb(tag.color), tag.bg && rgb(tag.bg)]; if (WANT[i][1] ? !(red(fg) || red(bg)) : !(grey(fg) && grey(bg))) errs.push(`${at[i]}: "${tag.t}" is ${hexOf(fg.slice(0, 3))} on ${bg ? hexOf(bg.slice(0, 3)) : 'nothing'}`);
      const img = await s.pixels(); const row = across(img, o.runs[0].box); if (!row.every((c) => near(c, paper(dark)))) errs.push(`${at[i]}: the closed row stands on ${row.map(hexOf).join(', ')}, not on the page's own ${hexOf(paper(dark))}`);
      await s.x((x) => { const e = [...document.querySelectorAll('main [data-event]')].find((y) => y.dataset.event === x && window.__x.shown(y)); [...e.querySelectorAll('button,summary')].find((y) => /Show/.test(y.textContent)).click(); }, id); await s.page.waitForTimeout(600); const open = await runsOf(s, id);
      const step = open.runs.filter((x) => x.t !== tag.t && (i === 1 ? /reason not recorded/ : /^(Checks failed|Failed)$/).test(x.t)); if (!step.length) errs.push(`${at[i]}: opened, no step says so: ${open.words}`);
      const want = i === 1 ? paper(dark) : wash(dark); let bad = []; // looked at again further down the screen before it counts: the bar may stand over an edge
      for (const by of [0, 170, 90]) { await s.to(await s.x(() => scrollY) - by); await s.page.waitForTimeout(400); const o2 = await runsOf(s, id); const pic = await s.pixels(); bad = step.map((x) => o2.runs.find((y) => y.t === x.t)).filter(Boolean).flatMap((x) => { const g = across(pic, x.box); return near(g[0], want) && near(g[2], want) && (i === 1 || near(g[1], want)) ? [] : [`${at[i]}: opened, "${x.t}" stands on ${g.map(hexOf).join(', ')}, not ${hexOf(want.slice(0, 3))} from edge to edge`]; }); if (!bad.length) break; } errs.push(...bad);
    }
    assert.deepEqual(errs, []); await s.page.close();
  });
  await sub('while the list is grey none of them is drawn; they come with the end of the grey, and none before what waits', async () => {
    const own = await phone(w, { kept: false }); const s = await own.open(P(SD), { wait: false, speed: 1 }); const early = []; let grey = 0; const end = Date.now() + 40000; for (;;) { const o = await s.look().catch(() => null); if (o && o.grey === true) { grey += 1; const x = await text(s); if (!/Newest steps checked/.test(x) /* S-037: the first end of the grey */ && /checks? of main (failed|not passed)|\d deploys?( failed)?\b(?! are| and)/.test(x)) early.push(x.slice(0, 200)); } if (o && o.grey === false && o.ids.length) break; if (Date.now() > end) throw new Error('the setting: the grey never went'); await s.page.waitForTimeout(40); }
    assert.ok(grey > 3, 'the setting: the page was never seen grey'); await landed(s, 20000); assert.deepEqual(early, []); await s.page.close();
  });
  assert.deepEqual(ph.errors, []);
});
