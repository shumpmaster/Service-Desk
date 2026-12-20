// The sweep, piece 15 of M7 (S-020; docs/briefs/P-005-S-020-builder-sweep.md), section 3's Ahead and map items. The
// Builder's own tests. Every record here is MADE UP.
//  - Ahead: "Passed its gate" says "as last read" while the desk can't read the project; a reached date the calendar
//    does not have is never shown raw; a reached milestone's row has no "No estimate yet" beside it (its card keeps
//    AC55's "No estimate yet" for the finish, which the locked J17 check holds);
//    the list says "Reached", not "Not begun", for a milestone its plan says is reached.
//  - The map: a lane's name is never placed before its lane's first station.
//  - timeline.js: another redraw does not clear the Earlier read's flag; the focus goes back to Earlier after it loads.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aheadModel, aheadNode, milestoneSheet, NR } from '../../src/lib/tl-ahead.js';
import { pageModel, pageNode } from '../../src/lib/tl-page.js';
import { placeLabels } from '../../src/lib/tl-map.js';
import { textOf } from '../../src/lib/tl-shell.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-19T15:00:00Z';
const PLAN = `# P-009 — A sample plan

## 3. The plan
- An early thing (M0) · done when it is found · phase: Discovery
- The first thing works (M1) · done when the first thing works · phase: Design
- The second thing works (M2) · done when the second thing is shown · phase: Design · reached: 2026-12-12
- The third thing is built (M3) · done when it is built · phase: Build · reached: 2026-02-31

## 4. Owners
`;
const FILES = { 'docs/projects/P-009.md': PLAN };
const ev = (id, number, at) => ({ id, project: REPO, kind: 'commit', number, occurred_at: at, recorded_at: at, title: `Commit ${id}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'done', writer: 'agent builder', source: `https://github.com/${REPO}/commit/${id}`, rolls_into: null, waits_on_owner: false });
const EVENTS = [ev('a1', '2.1.1', '2026-12-18T10:00:00Z'), ev('a2', '2.1.2', '2026-12-19T10:00:00Z')];
const LEVELS = [{ project: REPO, item: 'phase', number: '2', phase: 'Design' }, { project: REPO, item: 'milestone', number: '2.1', code: 'M1' }];
const model = (extra = {}) => pageModel({ now: NOW, project: REPO, events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], status: null, projects: [], phase: { item: 'P-009', current: 'Design' }, view: { open: new Set(), pages: 1 }, ...extra });
const rowOf = (a, id) => [a.rest ? [a.rest.current, ...a.rest.milestones] : [], ...a.earlier.map((b) => b.milestones), ...a.later.map((b) => b.milestones || [])]
  .flat().find((x) => x && x.id === id);

test('sweep (Ahead): a reached milestone says its day, or that its date is not recorded, never the raw text, and its row has no estimate beside it', () => {
  const m = model();
  const a = aheadModel(m);
  assert.equal(rowOf(a, 'M2').state, 'Reached · 12 Dec');
  assert.equal(rowOf(a, 'M3').state, 'Reached · its date not recorded', 'an impossible day');
  const text = textOf(aheadNode(m).node);
  assert.ok(!text.includes('2026-02-31'), 'never the raw date');
  // each row's words: a reached one has no "No estimate yet"; one to come keeps it
  const html = JSON.stringify(aheadNode(m).node);
  const rows = [];
  const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.attrs && x.attrs['data-ahms']) rows.push([x.attrs['data-ahms'], textOf(x)]); (x.children || []).forEach(walk); };
  walk(aheadNode(m).node);
  assert.ok(rows.length >= 2, html.slice(0, 80));
  for (const [id, t] of rows) {
    if (id === 'M2' || id === 'M3') assert.ok(!t.includes('No estimate yet'), `${id}: ${t}`);
  }
  // its card: Reached with its day; its finish still "No estimate yet", AC55's place for every milestone until T31's record
  const card = textOf(milestoneSheet(m, 'M2').node);
  assert.ok(card.includes('Reached · 12 Dec'), card);
  assert.equal(milestoneSheet(m, 'M2').places.finish, 'No estimate yet');
  assert.ok(textOf(milestoneSheet(m, 'M3').node).includes('Reached · its date not recorded'));
  assert.ok(!textOf(milestoneSheet(m, 'M3').node).includes('2026-02-31'));
  // a milestone not reached keeps its estimate words
  assert.ok(textOf(milestoneSheet(m, 'M1').node).includes('No estimate yet'));
});

test('sweep (Ahead): "Passed its gate" says "as last read" while the desk can\'t read the project, as each state does', () => {
  const ok = aheadModel({ ...model(), state: 'ok' });
  assert.deepEqual(ok.earlier.map((b) => b.when), ['Passed its gate']);
  const cant = aheadModel({ ...model(), state: 'cant' });
  assert.deepEqual(cant.earlier.map((b) => b.when), ['Passed its gate · as last read']);
  assert.ok(cant.earlier[0].milestones.every((x) => /as last read$/.test(x.state)));
});

test('sweep (the list): a milestone with no work on record says "Reached" where its plan says so, "Not begun" otherwise', () => {
  const m = model();
  const tags = [];
  const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.attrs && x.attrs.class === 'tl-ktag') tags.push(textOf(x)); (x.children || []).forEach(walk); };
  walk(pageNode(m));
  assert.ok(tags.includes('Reached'), tags.join(', '));
  assert.ok(!tags.includes('Not begun') || tags.filter((t) => t === 'Not begun').length < tags.length);
  // M2 is the Design phase's planned row: Reached
  const find = (rows) => { for (const r of rows) { if (r.id === 'M2') return r; if (r.children) { const x = find(r.children); if (x) return x; } } return null; };
  assert.equal(find(m.tree).reached, '2026-12-12');
});

test('sweep (the map): a lane\'s name is never placed before its lane\'s first station', () => {
  const view = { left: 300, right: 660, button: { left: 600, bottom: 30 } };
  for (const x0 of [320, 420, 480, 520, 560, 590]) {
    for (const y of [35, 75]) {
      const [p] = placeLabels([{ x0, x1: 900, w: 120, y, top: y - 11 }], view);
      if (p == null) continue;
      const x = typeof p === 'object' ? p.x : p;
      assert.ok(x >= x0, `x0 ${x0}, y ${y}: drawn at ${x}`);
    }
  }
});

test('sweep (timeline.js): only the Earlier read clears its own flag, and the focus goes back to Earlier, never to the body', () => {
  const src = fs.readFileSync(new URL('../../src/public/timeline.js', import.meta.url), 'utf8');
  const redraw = src.slice(src.indexOf('const redrawHere = '), src.indexOf('const projectShown = '));
  assert.ok(!/loadingEarlier\s*=\s*false/.test(redraw), 'redrawHere leaves the Earlier read\'s flag alone');
  assert.ok(/refocus/.test(redraw) && /\.focus\(/.test(redraw), 'the redraw puts the focus back');
  const load = src.slice(src.indexOf('const loadEarlier = '), src.indexOf('/** FixedCentre'));
  assert.equal((load.match(/loadingEarlier = false/g) || []).length, 2, 'cleared where its read ends, on both paths');
  assert.ok(/redrawHere\(anchor, refocus\)/.test(load));
});

test('sweep (the map): a choice that closes the filter\'s panel gives the focus back to the filter\'s button', () => {
  const src = fs.readFileSync(new URL('../../src/lib/tl-map.js', import.meta.url), 'utf8');
  const act = src.slice(src.indexOf('const act = (repo, fn) => {'), src.indexOf("doc.addEventListener('click'"));
  assert.ok(act.includes("q('details.tl-mfd > summary')"), 'falls back to the filter\'s button');
  assert.ok(act.includes("'data-map-clear'") || src.includes("'data-map-clear'].find"), 'Show everything is one of the controls');
});

test('sweep (spacing): on a timeline place sandbox.css\'s paragraph reset weighs nothing, so timeline.css\'s own margins are drawn', () => {
  const sb = fs.readFileSync(new URL('../../src/public/sandbox.css', import.meta.url), 'utf8');
  const tl = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  // the core screens keep their reset as it was; it stops at a timeline place
  assert.ok(sb.includes('html.sb p:where(:not(.v2 *)):where(:not(html.tl-page *)) { margin: 0; }'));
  // a timeline place's own reset is all :where(), so any timeline rule with a class out-ranks it
  assert.ok(sb.includes(':where(html.sb.tl-page p):where(:not(.v2 *)) { margin: 0; }'));
  assert.ok(!/html\.sb p:where\(:not\(\.v2 \*\)\) \{/.test(sb), 'no reset of weight (0,1,2) left that reaches the timeline');
  // the rules the old reset beat are the timeline's own, each spacing a paragraph
  for (const sel of ['.tl-blsince', '.tl-blquiet, .tl-blnot', '.tl-nocheck', '.tl-prl-sum', '.tl-pline', '.tl-ah-p', '.tl-ah-foot', '.tl-ah-gl', '.tl-ah-phh p']) {
    assert.match(tl, new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[^}]*margin:`), sel);
  }
});

test('sweep (contrast): the page\'s second ink is the one for the field, the ask\'s box has an edge, the dark sheen is v56\'s', () => {
  const tl = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  // light: --text-2 on the field is the tokens' --text-2-on-field (5.3:1 on the field where #6b6d71 gave 4.4:1); the
  // dark token block, after it, keeps its own (the same value)
  const at = tl.indexOf('.tl, html.tl-page { --text-2: var(--text-2-on-field); }');
  assert.ok(at > 0 && at < tl.indexOf('@media (prefers-color-scheme: dark) {\nhtml.tl-page, .tl'));
  assert.match(tl, /\.tl-ah-text \{[^}]*border: 1px solid var\(--icon\)/, 'the ask\'s box: an edge of 3:1 or better');
  assert.match(tl, /@media \(prefers-color-scheme: dark\) \{\n  \.tl-wgroup \{ background: linear-gradient\(180deg, rgba\(255,255,255,\.09\), rgba\(255,255,255,0\) 42%\), var\(--map-card\); \}/);
  assert.match(tl, /@media \(prefers-color-scheme: dark\) \{ \.tl-sheet \.kl \{ color: #a7a7ad; \} \}/);
});
