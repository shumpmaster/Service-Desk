// S-020 piece 14 (AC52, with AC55's records, AC57's decoded card and AC21's order and ask): the project's summary line,
// About this project, Ahead and a milestone's sheet (src/lib/tl-ahead.js through src/lib/tl-page.js), and their DOM path
// in src/public/timeline.js (Ahead's sheets open, close by their close mark, the scrim and Escape; About and a
// milestone's sheet close by Escape).
import test from 'node:test';
import assert from 'node:assert/strict';
import { summaryLine, summaryNode, planOf, notYetOf, aheadModel, aheadNode, aboutSheet, milestoneSheet, AHEAD_WORDS, NR } from '../../src/lib/tl-ahead.js';
import { pageModel, pageNode, pagePlaces, overlayOf } from '../../src/lib/tl-page.js';
import { textOf, toHtml, controlsOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'shumpmaster/Service-Desk';
const NOW = '2026-12-19T15:00:00Z';
const PLAN = `# P-009 — A sample plan

## 3. The 25,000-foot plan
- The first thing works (M1) · done when the first thing works on the desk's preview · phase: Design · why: it comes first
- The second thing works (M2) · done when the second thing is shown working · phase: Design · why: it follows
- The third thing is built (M3) · done when the third thing is built and passing its checks · phase: Build · why: last
- A thing left out (M4) · done when never · phase: Build · dropped · why: the owner dropped it
- Design-2 (standard) · taken on · why: joins
- Design-4 (standard) · taken on · why: facts
- Design-5 (standard) · skipped · why: not needed
- Build-2 (standard) · taken on · why: built

## 4. Owners
`;
const LATER = `# Later work, not milestones yet
- Ask or jot box (W1) · one box on the desk to ask · from: decisions/questions/x.md:1
- Upkeep fixes (W2) · small fixes · from: decisions/questions/y.md:2
`;
const FILES = { 'docs/projects/P-009.md': PLAN, 'intake/later-work.md': LATER };
const ev = (id, number, at) => ({ id, project: REPO, kind: 'commit', number, occurred_at: at, recorded_at: at, title: `Commit ${id}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'done', writer: 'agent builder', source: `https://github.com/${REPO}/commit/${id}`, rolls_into: null, waits_on_owner: false });
const EVENTS = [ev('a1', '2.1.1', '2026-12-18T10:00:00Z'), ev('a2', '2.1.2', '2026-12-19T10:00:00Z')];
const LEVELS = [{ project: REPO, item: 'phase', number: '2', phase: 'Design' }, { project: REPO, item: 'milestone', number: '2.1', code: 'M1' }];

function model(extra = {}) {
  return pageModel({ now: NOW, project: REPO, events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
    waiting: [], status: null, projects: [], phase: { item: 'P-009', current: 'Design' }, view: { open: new Set(), pages: 1 }, ...extra });
}

// ---------- the summary line (ProjectSummary; AC52, AC14, AC16) ----------
test('AC52: the summary line is the phase the page\'s pill draws and what waits, or the being-read and can\'t-read states', () => {
  const base = { name: 'Service-Desk', now: NOW, tz: 'America/Chicago' };
  const at = (current) => ({ current });
  assert.equal(summaryLine({ ...base, state: 'ok', phase: at('Design'), waiting: [{}] }).long, 'Design · 1 thing waits on you');
  assert.equal(summaryLine({ ...base, state: 'ok', phase: at('Design'), waiting: [{}, {}] }).long, 'Design · 2 things wait on you');
  assert.equal(summaryLine({ ...base, state: 'ok', phase: null, waiting: [] }).long, 'Nothing waits on you');
  assert.equal(summaryLine({ ...base, state: 'ok', phase: at('Build'), waiting: [] }).long, 'Build · nothing waits on you');
  // the state set (S-025 AC6): "Checking" while the desk's own read or the list is unread
  assert.equal(summaryLine({ ...base, state: 'checking' }).long, 'Checking Service-Desk…', 'the map card: the desk\'s own read unfinished');
  assert.equal(summaryLine({ ...base, state: 'checking', parts: { events: false }, line: true, phase: at('Build') }).long, 'Checking Service-Desk…', 'the list unread');
  assert.equal(summaryLine({ ...base, state: 'checking', parts: { events: true }, line: false, unfinished: true, phase: at('Build') }).long, 'Checking Service-Desk…', 'the desk\'s own read unfinished');
  assert.equal(summaryLine({ ...base, state: 'checking', parts: { events: true }, line: false, phase: at('Build'), waiting: [] }).long, 'Build · nothing waits on you',
    'the list and the desk\'s read done, only At work now\'s runs unread: the phase and what waits');
  const cant = summaryLine({ ...base, state: 'cant', read: { ok: '2026-12-19T14:00:00Z', failed: NOW }, keptAt: '2026-12-19T13:00:00Z' });
  assert.equal(cant.long, 'Can’t read since 7:00 am · tap for what to do', 'the time the list was last read whole (L-0093)');
  assert.equal(cant.short, 'Can’t read since 7:00 am');
  assert.equal(cant.dot, 'bad');
  // never "not recorded" and never a made-up phase
  assert.equal(summaryLine({ ...base, state: 'ok', phase: at('Planning'), waiting: [] }).long, 'Nothing waits on you');
  // a status file's phase is not the pill's: it is not used (Design B2)
  assert.equal(summaryLine({ ...base, state: 'ok', statusPhase: 'Discovery', phase: at('Build'), waiting: [] }).long, 'Build · nothing waits on you');
});

test('Design B1: below 380 points the summary line takes its short form, never empty: the long form gives way only where a short one is drawn', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const narrow = [...css.matchAll(/@media \(max-width: 379px\) \{([^\n]*)\}/g)].map((x) => x[1]).join(' ');
  assert.ok(/\.tl-sum\.two \.l\.long \{ display: none; \}/.test(narrow), 'the long form is hidden only in a two-form row');
  assert.ok(!/\.tl-sum \.l\.long \{ display: none/.test(narrow), 'never in a one-form row');
  const base = { name: 'Service-Desk', project: REPO, now: NOW, tz: 'America/Chicago' };
  for (const m of [{ ...base, state: 'checking' }, { ...base, state: 'ok', phase: { current: 'Build' }, waiting: [] }, { ...base, state: 'error' },
    { ...base, state: 'cant', read: { ok: NOW, failed: NOW } }]) {
    const h = toHtml(summaryNode(m));
    const two = /class="tl-sum [a-z]+ two"/.test(h);
    const spans = (h.match(/class="l (long|short)"/g) || []).length;
    assert.equal(spans, two ? 2 : 1, h);
    if (two) assert.ok(/class="l short">[^<]+</.test(h), 'its short form has words');
    else assert.ok(/class="l long">[^<]+</.test(h), 'its one form has words');
  }
});

test('AC52: the page draws the summary line once read, opening About; while it can\'t be read, since when (L-0195)', () => {
  const m = model({ waiting: [{ id: 'question:Q-1', project: REPO, kind: 'question', name: 'Question', title: 'Pick', holds_up: NR }] });
  const h = toHtml(pageNode(m));
  assert.ok(h.includes('data-k="tl-summary"'));
  assert.ok(h.includes(`href="${addressOf(place('project', { project: REPO, sheet: { kind: 'about', id: REPO } }))}"`), 'it opens About this project');
  assert.equal(pagePlaces(m)['project summary'], 'Design · 1 thing waits on you');
  const cant = model({ read: { ok: '2026-12-19T14:00:00Z', failed: NOW } });
  assert.ok(toHtml(pageNode(cant)).includes('data-k="tl-summary"'));
  assert.equal(pagePlaces(cant)['project summary'], 'Can’t read since 8:00 am · tap for what to do');
});

// ---------- the plan as its records hold it ----------
test('AC55 (T18, T31): the plan\'s milestones, done-when words and standard steps taken on; Not milestones yet from intake/later-work.md', () => {
  const p = planOf(FILES);
  assert.deepEqual(p.milestones.map((x) => [x.id, x.phase]), [['M1', 'Design'], ['M2', 'Design'], ['M3', 'Build']], 'a dropped milestone is left out');
  assert.equal(p.milestones[0].done, 'the first thing works on the desk\'s preview');
  assert.deepEqual(p.standard.get('Design').map((x) => x.id), ['Design-2', 'Design-4'], 'a skipped standard step is not one to come');
  assert.deepEqual(notYetOf(FILES).map((x) => [x.name, x.code, x.file]), [['Ask or jot box', 'W1', 'decisions/questions/x.md:1'], ['Upkeep fixes', 'W2', 'decisions/questions/y.md:2']]);
  assert.deepEqual(notYetOf({}), []);
});

// ---------- Ahead (AheadSection, GateRow; AC52, AC21) ----------
test('AC52: Ahead gives the rest of the phase, the next gate in blue, each milestone to come with Done when and "No estimate yet", the later gates and phases, Not milestones yet, and the two asks', () => {
  const m = model();
  const a = aheadModel(m);
  assert.equal(a.current, 'Design');
  assert.equal(a.rest.current.id, 'M1', 'the current milestone, begun');
  assert.equal(a.rest.current.state, 'In progress');
  assert.deepEqual(a.rest.milestones.map((x) => x.id), ['M2']);
  assert.equal(a.rest.stepsNext, null, 'no record says what is meant to happen next');
  assert.deepEqual(a.gate, { name: 'Build gate', open: null });
  assert.deepEqual(a.later.map((x) => x.kind === 'gate' ? x.name : x.phase), ['Build', 'Launch gate', 'Launch']);
  const r = aheadNode(m);
  const t = textOf(r.node);
  for (const w of ['Ahead', AHEAD_WORDS.line, 'Design, the rest', 'Before the Build gate', 'The first thing works', 'M1 · the rest', 'Done when the second thing is shown working',
    'No estimate yet', 'Build gate', 'Your next gate', 'After the Build gate', 'The third thing is built', '2 of Design’s standard steps not started',
    'Not milestones yet', 'Ask or jot box', 'Change the order', 'Ask for something to become a milestone']) assert.ok(t.includes(w), `Ahead holds "${w}"`);
  assert.ok(!t.includes('Changed · not recorded'));
  assert.ok(!t.includes('No rough finish is estimated yet'), 'the line above it says so (L-0272)');
  assert.ok(!/On plan|Plan adjusted|Can’t say yet/.test(t), 'no outlook: T21\'s record is not written yet');
  assert.equal(r.places['steps next'], null);
  assert.ok(r.places['not milestones yet'].includes('Ask or jot box') && r.places['not milestones yet'].includes('Upkeep fixes'));
  const h = toHtml(r.node);
  assert.ok(/class="tl-ah-gate mine still"/.test(h), 'the next gate, not open: in the blue, no sheet to open');
  assert.ok(h.includes(`href="${addressOf(place('project', { project: REPO, sheet: { kind: 'milestone', id: 'M3' } }))}"`), 'a milestone opens its sheet');
  // the hidden sheets add no words and no controls until they are opened
  assert.ok(!t.includes('Record the order') && !controlsOf(r.node).some((c) => c.label === 'Record the order'));
});

test('AC52: the next gate open for the owner\'s ruling opens its sheet; the order changed on this phone reads "Changed · not recorded"', () => {
  const gate = { id: 'P-009-criteria-1', project: REPO, kind: 'gate', name: 'Gate', title: 'May it be built?', holds_up: { phase: 'Build' } };
  const m = model({ waiting: [gate], view: { open: new Set(), pages: 1, order: ['M3', 'M2'] } });
  const a = aheadModel(m);
  assert.equal(a.gate.open.id, gate.id);
  const h = toHtml(aheadNode(m).node);
  assert.ok(h.includes(`href="${addressOf(place('project', { project: REPO, sheet: { kind: 'gate', id: gate.id } }))}"`));
  assert.ok(textOf(aheadNode(m).node).includes('Yours · open: May it be built?'));
  assert.ok(a.changed);
  assert.ok(textOf(aheadNode(m).node).includes('Changed · not recorded'));
});

test('AC52, AC55: a project with no plan says "No plan on record yet" with Ask for its plan to be shown here; "No phases yet" on its pill; Not milestones yet "not recorded"', () => {
  const m = model({ files: {}, levels: [], phase: null, events: [ev('b1', '5', '2026-12-19T10:00:00Z')] });
  const r = aheadNode(m);
  const t = textOf(r.node);
  assert.ok(t.includes('No plan on record yet') && t.includes('Ask for its plan to be shown here'));
  assert.equal(r.places['not milestones yet'], NR);
  const pl = pagePlaces(m);
  assert.equal(pl['phase pill'], 'No phases yet');
  assert.ok(pl.ahead.includes('No plan on record yet'));
  assert.equal(pl['outlook mark'], null);
  assert.equal(pl['action plan'], null);
});

test('AC52 (S-025 AC6): while the plans are unread, Ahead draws its divider and line only, never "No plan on record yet"; the page says "Checking <project>…" once', () => {
  const m = model({ unreadParts: { plan: true } });
  const t = textOf(aheadNode(m).node);
  assert.ok(t.includes('Ahead') && !t.includes('Checking Service-Desk…'), '"Checking <project>…" is said once, above the list');
  assert.ok(!t.includes('No plan on record yet') && !t.includes('Not milestones yet'));
  const page = textOf(pageNode(m));
  assert.equal((page.match(/Checking Service-Desk…/g) || []).length, 1, 'the page says it once');
});

// ---------- a milestone's sheet (AheadSheets) and the Gauge ----------
test('AC52, AC55 (T4, T31): a milestone\'s sheet gives its plan\'s Done when, "not recorded" for what it delivers and needs, "No estimate yet" and the dashed empty ring', () => {
  const m = model({ sheet: { kind: 'milestone', id: 'M3' } });
  const ov = overlayOf(m);
  assert.equal(ov.kind, 'milestone');
  assert.deepEqual(ov.places, { delivers: NR, needs: NR, finish: 'No estimate yet', 'done when': 'the third thing is built and passing its checks', gauge: 'empty ring', 'outlook mark': null });
  const h = toHtml(ov.node);
  assert.ok(h.includes('class="tl-gauge none"'), 'the dashed empty ring, no number');
  assert.ok(!/class="tl-gauge none"[^>]*>\d/.test(h));
  assert.ok(textOf(ov.node).includes('Its plan'), 'its plan as a record');
  assert.equal(milestoneSheet(m, 'M99'), null, 'a milestone no plan names has no sheet');
});

// ---------- About this project (AC52, AC16, AC57) ----------
test('AC52, AC57: About gives its purpose and where it stands "not recorded", its decoded card, its phases and what waits; unreadable: "Unknown while the desk can\'t read it" with Try again', () => {
  const ok = aboutSheet(model({ waiting: [{ id: 'question:Q-1', project: REPO, kind: 'question', name: 'Question', title: 'Pick one', holds_up: NR }] }));
  assert.equal(ok.places.purpose, NR);
  assert.equal(ok.places['where it stands'], NR);
  const t = textOf(ok.node);
  for (const w of ['About this project', 'The idea:', 'Established:', 'Not yet:', 'Next:', 'Heading:', 'Design · Now', 'Discovery · Passed its gate', 'Build · Not started', '1 thing waits on you', 'Pick one']) assert.ok(t.includes(w), `About holds "${w}"`);
  const cant = aboutSheet(model({ read: { ok: '2026-12-19T14:00:00Z', failed: NOW } }));
  assert.ok(textOf(cant.node).includes('Unknown while the desk can’t read it'));
  assert.ok(controlsOf(cant.node).some((c) => c.label === 'Try again') && controlsOf(cant.node).some((c) => c.label === 'Open on GitHub'));
  assert.ok(!textOf(cant.node).includes('Nothing'), 'never "Nothing" while it can\'t be read');
  const none = aboutSheet(model({ files: {}, levels: [], phase: null, events: [] }));
  assert.ok(textOf(none.node).includes('No phases yet'));
  assert.ok(textOf(none.node).includes('Nothing'));
});

// ---------- the DOM path (timeline.js) ----------
function world() {
  return { projects: [REPO], hasSheet: () => null, hasEvent: () => true,
    pages: { [REPO]: { events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: [] } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: { item: 'P-009', current: 'Design' } }], waiting: [], feed: null } };
}

test('AC21, AheadSheets (DOM): Change the order opens over a scrim, moves a row, Record the order says it can\'t be recorded yet, and closing draws Ahead in the order "Changed · not recorded"; the ask closes by its close mark, the scrim and Escape', async () => {
  const at = addressOf(place('project', { project: REPO }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?ahead=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const q = (s) => dom.document.querySelector(s);
    assert.ok(q('[data-k="tl-summary"]'), 'the summary line is drawn');
    assert.equal(q('[data-k="tl-summary"]').textContent.includes('Design · nothing waits on you'), true);
    // each opening and closing draws the page again, so the sheet is found afresh each time
    const sheet = () => q('[data-ahsheet="order"]');
    assert.ok(sheet().hidden, 'the order sheet is closed at first');
    q('[data-ahopen="order"]').click();
    assert.equal(sheet().hidden, false, 'Change the order opens its sheet');
    assert.equal(q('.tl-ah-scrim').hidden, false, 'over the scrim');
    assert.ok(dom.document.activeElement === sheet().querySelector('[data-ahclose]'), 'focus on its close mark');
    const ids = () => [...sheet().querySelectorAll('[data-ahid]')].map((x) => x.getAttribute('data-ahid'));
    assert.deepEqual(ids(), ['M2', 'M3']);
    sheet().querySelector('[data-ahid="M2"] [data-ahmove="down"]').click();
    assert.deepEqual(ids(), ['M3', 'M2'], 'down moves the row down');
    q('[data-ahrecord]').click();
    assert.ok(sheet().querySelector('[data-ahsaid]').textContent.startsWith('This can’t be recorded yet'), 'it says it cannot be recorded yet');
    assert.ok(sheet().querySelector('[data-ahsaid]').textContent.includes('kept on this phone only'));
    sheet().querySelector('[data-ahclose]').click();
    const ahead = q('[data-k="tl-ahead"]');
    assert.ok(ahead.textContent.includes('Changed · not recorded'), 'closed, Ahead is drawn in the order kept on the phone');
    const order = [...ahead.querySelectorAll('[data-ahms]')].map((x) => x.getAttribute('data-ahms'));
    assert.ok(order.indexOf('M3') >= 0 && order.indexOf('M2') >= 0);
    assert.ok(q('[data-ahsheet="order"]').hidden, 'and the sheet is closed');
    // the ask: its close mark, the scrim and Escape each close it
    const ask = () => q('[data-ahsheet="ask"]');
    q('[data-ahopen="ask"]').click();
    assert.equal(ask().hidden, false);
    q('[data-ahfile="ask"]').click();
    assert.ok(ask().querySelector('[data-ahsaid]').textContent.startsWith('This can’t be recorded yet'));
    ask().querySelector('[data-ahclose]').click();
    assert.ok(ask().hidden, 'the close mark closes it');
    assert.ok(dom.document.activeElement === q('[data-ahopen="ask"]'), 'focus goes back to its button');
    q('[data-ahopen="ask"]').click();
    q('.tl-ah-scrim').click();
    assert.ok(ask().hidden && q('.tl-ah-scrim').hidden, 'the scrim closes it');
    q('[data-ahopen="ask"]').click();
    const before = dom.location.hash;
    dom.document.dispatch('keydown', { key: 'Escape' });
    assert.ok(ask().hidden, 'Escape closes it');
    assert.equal(dom.location.hash, before, 'and leaves the page where it is');
  } finally {
    dom.restore();
  }
});

test('AC52 (DOM): About this project and a milestone\'s sheet open by their addresses, over the scrim, and Escape closes each back to the page', async () => {
  for (const sheet of [{ kind: 'about', id: REPO }, { kind: 'milestone', id: 'M2' }]) {
    const at = addressOf(place('project', { project: REPO, sheet }));
    const dom = installDom(at);
    try {
      const { createTimeline } = await import(`../../src/public/timeline.js?about=${Date.now()}`);
      const tl = createTimeline(null, { fresh: true });
      dom.document.body.append(tl.view(dom.location.hash, world()).node);
      const k = sheet.kind === 'about' ? 'tl-about' : 'tl-milestone';
      assert.ok(dom.document.querySelector(`[data-k="${k}"]`), `${sheet.kind}: its sheet is open`);
      assert.ok(dom.document.querySelector('a.tl-scrim'), `${sheet.kind}: over the scrim`);
      assert.equal(dom.document.querySelector(`[data-k="${k}"] .tl-sheet-close`).getAttribute('href'), addressOf(place('project', { project: REPO })), 'its close mark returns to the page');
      dom.document.dispatch('keydown', { key: 'Escape' });
      assert.equal(dom.location.hash, addressOf(place('project', { project: REPO })).replace(/^#/, ''), `${sheet.kind}: Escape closes it`);
    } finally {
      dom.restore();
    }
  }
});

test('AC21 (DOM): the changed order is kept in the device\'s own storage across reloads, never sent or committed; unreadable or malformed storage keeps the plan\'s order', async () => {
  const { createStore } = await import('../../src/lib/store.js');
  const { ORDER_KEY, keptOrders, keepOrder } = await import('../../src/lib/tl-ahead.js');
  const at = addressOf(place('project', { project: REPO }));
  const held = new Map();
  const backing = { getItem: (k) => (held.has(k) ? held.get(k) : null), setItem: (k, v) => held.set(k, String(v)), removeItem: (k) => held.delete(k) };
  const drawnOrder = (q) => [...q('[data-k="tl-ahead"]').querySelectorAll('[data-ahms]')].map((x) => x.getAttribute('data-ahms'));
  // the first opening: change the order and record it
  let dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?keep1=${Date.now()}`);
    const tl = createTimeline(createStore(backing), { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const q = (s) => dom.document.querySelector(s);
    assert.ok(q('[data-k="tl-ah-changed"]') === null, 'the plan\'s own order at first');
    q('[data-ahopen="order"]').click();
    q('[data-ahsheet="order"] [data-ahid="M2"] [data-ahmove="down"]').click();
    q('[data-ahrecord]').click();
  } finally {
    dom.restore();
  }
  assert.deepEqual([...held.keys()].filter((k) => k === ORDER_KEY), [ORDER_KEY], 'kept under its own key in the device\'s storage');
  assert.deepEqual(JSON.parse(held.get(ORDER_KEY)), { [REPO]: ['M3', 'M2'] }, 'only the project and its order: no words, nothing to send');
  // a reload: a new opening over the same storage draws Ahead in the kept order, marked as not recorded
  dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?keep2=${Date.now()}`);
    const tl = createTimeline(createStore(backing), { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const q = (s) => dom.document.querySelector(s);
    assert.equal(q('[data-k="tl-ah-changed"]').textContent, 'Changed · not recorded', 'after a reload the order is still changed');
    const ids = [...q('[data-ahsheet="order"]').querySelectorAll('[data-ahid]')].map((x) => x.getAttribute('data-ahid'));
    assert.deepEqual(ids, ['M3', 'M2'], 'and Change the order opens on the kept order');
    assert.deepEqual(drawnOrder(q).filter((x) => x === 'M2' || x === 'M3').length, 2, 'both still drawn in Ahead');
  } finally {
    dom.restore();
  }
  // malformed or unreadable storage: nothing kept, the plan's order stands, and keeping never throws
  const bad = createStore({ getItem: () => '{"x":[1,2]}', setItem: () => { throw new Error('full'); }, removeItem: () => {} });
  assert.deepEqual(keptOrders(bad), {});
  assert.equal(keepOrder(null, REPO, ['M1']), false);
  assert.equal(keepOrder(createStore(backing), REPO, ['M1; drop']), false, 'only milestone ids are kept');
  assert.deepEqual(keptOrders({ getJSON: () => { throw new Error('locked'); } }), {});
});

// ---------- round 2 (docs/briefs/P-005-S-020-builder-ahead-3.md) ----------
/** sandbox.js's own morph (AC56's patch in place: morphNode, morphChildren and the `on` they use), taken from its source as written. */
async function realMorph() {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const onAt = src.indexOf('function on(el, type, fn) {');
  const onSrc = src.slice(onAt, src.indexOf('\n}\n', onAt) + 3);
  const from = src.indexOf('const tagOf = (n) =>');
  const to = src.indexOf('/** Every element under `root`');
  assert.ok(onAt > 0 && from > 0 && to > from, 'the morph is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${onSrc}\n${src.slice(from, to)}\nreturn morphChildren;`)();
}

test('Design B3 (DOM, through sandbox.js\'s morph): a redraw keeps an open Ahead sheet, its rows moved and not recorded, its typed words and what it said; closed, it stays closed', async () => {
  const morphChildren = await realMorph();
  const at = addressOf(place('project', { project: REPO }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?morph=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    const view = dom.document.createElement('main');
    dom.document.body.append(view);
    view.append(tl.view(dom.location.hash, world()).node);
    // a redraw as the desk makes it each minute: a fresh drawing patched onto the screen (sandbox.js show)
    const redraw = () => { const fresh = dom.document.createElement('main'); fresh.append(tl.view(dom.location.hash, world()).node); morphChildren(view, fresh); };
    const q = (s) => dom.document.querySelector(s);
    const ids = () => [...q('[data-ahsheet="order"]').querySelectorAll('[data-ahid]')].map((x) => x.getAttribute('data-ahid'));
    q('[data-ahopen="order"]').click();
    q('[data-ahsheet="order"] [data-ahid="M2"] [data-ahmove="down"]').click();
    assert.deepEqual(ids(), ['M3', 'M2']);
    redraw();
    redraw();
    assert.equal(q('[data-ahsheet="order"]').hidden, false, 'the order sheet stays open');
    assert.equal(q('.tl-ah-scrim').hidden, false, 'over its scrim');
    assert.deepEqual(ids(), ['M3', 'M2'], 'its moves not yet recorded are kept');
    assert.ok(q('[data-k="tl-ah-changed"]') === null, 'and Ahead is not changed until recorded');
    q('[data-ahsheet="order"] [data-ahclose]').click();
    redraw();
    assert.ok(q('[data-ahsheet="order"]').hidden && q('.tl-ah-scrim').hidden, 'closed, a redraw leaves it closed');
    assert.deepEqual(ids(), ['M2', 'M3'], 'its moves, never recorded, are gone');
    // the ask: words typed and what it said
    q('[data-ahopen="ask"]').click();
    const ta = q('[data-ahsheet="ask"] textarea');
    ta.value = 'A box to jot in';
    dom.document.dispatch('input', { target: ta });
    q('[data-ahfile="ask"]').click();
    redraw();
    assert.equal(q('[data-ahsheet="ask"]').hidden, false, 'the ask stays open');
    assert.equal(q('[data-ahsheet="ask"] textarea').value, 'A box to jot in', 'with the words typed');
    assert.ok(q('[data-ahsheet="ask"] [data-ahsaid]').textContent.startsWith('This can’t be recorded yet'), 'and what it said');
    dom.document.dispatch('keydown', { key: 'Escape' });
    redraw();
    assert.ok(q('[data-ahsheet="ask"]').hidden, 'Escape closes it, and a redraw leaves it closed');
  } finally {
    dom.restore();
  }
});

test('Design B2: the summary line, About and Ahead take the phase the page\'s pill draws, never home\'s status-file reading', async () => {
  const at = addressOf(place('project', { project: REPO }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?phase=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    const w = world();
    w.home.projects[0].phase = { item: 'P-009', current: 'Discovery' };
    dom.document.body.append(tl.view(dom.location.hash, w).node);
    const q = (s) => dom.document.querySelector(s);
    assert.equal(q('[data-k="tl-summary"] .l.long').textContent, 'Design · nothing waits on you', 'the line: the pill\'s phase');
    assert.ok(q('[data-ahph="rest"]').textContent.startsWith('Design, the rest'), 'Ahead: the rest of the pill\'s phase');
    assert.ok(q('[data-ahgate="Build gate"]').textContent.includes('Your next gate'), 'and its next gate');
  } finally {
    dom.restore();
  }
  const m = model({ phase: { item: 'P-009', current: 'Discovery' }, sheet: { kind: 'about', id: REPO } });
  assert.equal(m.phase.current, 'Design', 'the pill');
  const about = textOf(overlayOf(m).node);
  assert.ok(about.includes('Design · Now') && about.includes('Discovery · Passed its gate'), 'About: its phases as the pill places it');
  assert.equal(summaryLine(m).long, 'Design · nothing waits on you');
});

test('Reviewer B1 (S-025 AC6): About says "Checking <project>…" once while the list is unread, counted with the sheet open', () => {
  const m = model({ unreadParts: { plan: true }, sheet: { kind: 'about', id: REPO } });
  assert.equal(m.parts.events, false);
  const sheet = overlayOf(m);
  assert.equal((textOf(sheet.node).match(/Checking Service-Desk…/g) || []).length, 1, 'once on About\'s screen');
  assert.equal(sheet.places['what waits on you'], 'Checking Service-Desk…');
  // the desk's own read unfinished, the list read: still once
  const m2 = model({ unfinished: true, sheet: { kind: 'about', id: REPO } });
  assert.equal((textOf(overlayOf(m2).node).match(/Checking Service-Desk…/g) || []).length, 1);
});

test('Reviewer N2: while the desk can\'t read the project, Ahead\'s states say they are as last read', () => {
  const m = model({ read: { ok: '2026-12-19T14:00:00Z', failed: NOW, failing: true } });
  assert.equal(m.state, 'cant');
  const t = textOf(aheadNode(m).node);
  assert.ok(t.includes('Planned · as last read'), t.slice(0, 400));
});

// ---------- round 3 (docs/briefs/P-005-S-020-builder-ahead-4.md) ----------
test('Reviewer B1 (DOM, through sandbox.js\'s morph): a sheet closed and opened again shows the order recorded or kept, says nothing, and Ask opens empty; a redraw then changes nothing', async () => {
  const morphChildren = await realMorph();
  const at = addressOf(place('project', { project: REPO }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?reopen=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    const view = dom.document.createElement('main');
    dom.document.body.append(view);
    view.append(tl.view(dom.location.hash, world()).node);
    const redraw = () => { const fresh = dom.document.createElement('main'); fresh.append(tl.view(dom.location.hash, world()).node); morphChildren(view, fresh); };
    const q = (s) => dom.document.querySelector(s);
    const order = () => q('[data-ahsheet="order"]');
    const ids = () => [...order().querySelectorAll('[data-ahid]')].map((x) => x.getAttribute('data-ahid'));
    const said = (k) => q(`[data-ahsheet="${k}"] [data-ahsaid]`).textContent;
    const shot = () => JSON.stringify([ids(), said('order'), said('ask'), order().hidden, q('[data-ahsheet="ask"]').hidden, q('.tl-ah-scrim').hidden,
      q('[data-ahsheet="ask"] textarea').value, q('[data-k="tl-ah-changed"]') ? q('[data-k="tl-ah-changed"]').textContent : null]);
    // moved, closed without recording, opened again: the plan's order, nothing said
    q('[data-ahopen="order"]').click();
    order().querySelector('[data-ahid="M2"] [data-ahmove="down"]').click();
    assert.deepEqual(ids(), ['M3', 'M2']);
    q('[data-ahsheet="order"] [data-ahclose]').click();
    q('[data-ahopen="order"]').click();
    assert.equal(order().hidden, false, 'open again');
    assert.deepEqual(ids(), ['M2', 'M3'], 'the moves never recorded are gone from the sheet itself');
    assert.equal(said('order'), '', 'and it says nothing');
    let before = shot();
    redraw();
    assert.equal(shot(), before, 'a redraw changes nothing');
    // moved, recorded, closed, opened again: the order kept, nothing said
    order().querySelector('[data-ahid="M2"] [data-ahmove="down"]').click();
    q('[data-ahrecord]').click();
    assert.ok(said('order').startsWith('This can’t be recorded yet'));
    q('[data-ahsheet="order"] [data-ahclose]').click();
    assert.ok(dom.document.activeElement === q('[data-ahopen="order"]'), 'Design 7: recorded and closed, focus is back on Change the order');
    q('[data-ahopen="order"]').click();
    assert.deepEqual(ids(), ['M3', 'M2'], 'the order kept on this phone');
    assert.equal(said('order'), '', 'nothing said');
    before = shot();
    redraw();
    assert.equal(shot(), before, 'a redraw changes nothing');
    dom.document.dispatch('keydown', { key: 'Escape' });
    // Ask: typed, filed, closed by Escape, opened again: empty, nothing said
    q('[data-ahopen="ask"]').click();
    const ta = q('[data-ahsheet="ask"] textarea');
    ta.value = 'A box to jot in';
    dom.document.dispatch('input', { target: ta });
    q('[data-ahfile="ask"]').click();
    assert.ok(said('ask').startsWith('This can’t be recorded yet'));
    dom.document.dispatch('keydown', { key: 'Escape' });
    assert.ok(dom.document.activeElement === q('[data-ahopen="ask"]'), 'focus back on its button');
    q('[data-ahopen="ask"]').click();
    assert.equal(q('[data-ahsheet="ask"]').hidden, false);
    assert.equal(q('[data-ahsheet="ask"] textarea').value, '', 'Reviewer N-a: a closed Ask opens empty');
    assert.equal(said('ask'), '', 'and says nothing');
    before = shot();
    redraw();
    assert.equal(shot(), before, 'a redraw changes nothing');
    // closed by the scrim: the same
    q('[data-ahsheet="ask"] textarea').value = 'More words';
    dom.document.dispatch('input', { target: q('[data-ahsheet="ask"] textarea') });
    q('.tl-ah-scrim').click();
    redraw();
    q('[data-ahopen="ask"]').click();
    assert.equal(q('[data-ahsheet="ask"] textarea').value, '', 'closed by the scrim, it opens empty too');
  } finally {
    dom.restore();
  }
});

test('Reviewer N-c, Design 4: while the desk can\'t read the project, the gate rows and About\'s phases say they are as last read', () => {
  const cant = { read: { ok: '2026-12-19T14:00:00Z', failed: NOW, failing: true } };
  const t = textOf(aheadNode(model(cant)).node);
  assert.ok(t.includes('Not reached · as last read'), 'the next gate');
  assert.ok(!/Not reached(?! · as last read)/.test(t), 'and every later gate');
  const about = textOf(overlayOf(model({ ...cant, sheet: { kind: 'about', id: REPO } })).node);
  for (const w of ['Discovery · Passed its gate · as last read', 'Design · Now · as last read', 'Build · Not started · as last read', 'Launch · Not started · as last read']) assert.ok(about.includes(w), w);
  // read: no such words
  assert.ok(!textOf(aheadNode(model()).node).includes('as last read'));
  assert.ok(!textOf(overlayOf(model({ sheet: { kind: 'about', id: REPO } })).node).includes('as last read'));
});

const PLAN3 = PLAN.replace('· phase: Design · why: it follows', '· phase: Design · reached: 2026-12-12 · why: it follows')
  .replace('- A thing left out (M4)', '- An early thing (M5) · done when the early thing is written · phase: Discovery · why: left over\n- A loose thing (M6) · done when the loose thing is done · why: no phase\n- A thing left out (M4)');
const FILES3 = { ...FILES, 'docs/projects/P-009.md': PLAN3 };

test('Design 1: a milestone left over draws under the phase its plan line names, and one with no phase in a group that says so, never as part of Launch', () => {
  const m = model({ files: FILES3 });
  const a = aheadNode(m);
  const node = a.node;
  const sec = (k) => { let f = null; const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.attrs && x.attrs['data-ahph'] === k) f = x; for (const c of [].concat(x.children || [])) walk(c); }; walk(node); return f; };
  const ms = (s) => { const o = []; const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.attrs && x.attrs['data-ahms']) o.push(x.attrs['data-ahms']); for (const c of [].concat(x.children || [])) walk(c); }; walk(s); return o; };
  assert.deepEqual(ms(sec('Discovery')), ['M5'], 'M5 under Discovery, its phase');
  assert.ok(textOf(sec('Discovery')).startsWith('Discovery'), textOf(sec('Discovery')));
  assert.ok(textOf(sec('Discovery')).includes('Passed its gate'));
  assert.deepEqual(ms(sec('other')), ['M6'], 'M6 in a group of its own');
  assert.ok(textOf(sec('other')).startsWith('Not in a phase on record'), 'with a plain heading that says so');
  assert.ok(!ms(sec('Launch')).length && !ms(sec('Build')).includes('M5') && !ms(sec('Build')).includes('M6'), 'neither under a later phase');
  // in the page's order: Discovery's group before the rest of Design, the unphased group after the later phases
  const h = toHtml(node);
  assert.ok(h.indexOf('data-ahph="Discovery"') < h.indexOf('data-ahph="rest"') && h.indexOf('data-ahph="Launch"') < h.indexOf('data-ahph="other"'));
  // both stay in the order sheet
  const ord = h.slice(h.indexOf('data-ahsheet="order"'));
  assert.ok(/data-ahid="M5"/.test(ord) && /data-ahid="M6"/.test(ord));
});

test('Design 2: a milestone its plan line says is reached ("· reached: <date>") draws as reached with its date, in Ahead and its sheet', async () => {
  const plan = planOf(FILES3);
  const m2 = plan.milestones.find((x) => x.id === 'M2');
  assert.equal(m2.reached, '2026-12-12');
  assert.equal(m2.done, 'the second thing is shown working', 'Done when stops before reached');
  assert.equal(plan.milestones.find((x) => x.id === 'M3').reached, null);
  const node = aheadNode(model({ files: FILES3 })).node;
  const h = toHtml(node);
  assert.ok(/data-ahms="M2"[^>]*>(<[^>]+>)*?<i class="tl-ah-ring reached"/.test(h) || /class="tl-ah-ms reached"[^>]*data-ahms="M2"/.test(h), 'its ring is the reached one');
  assert.ok(/<span class="tl-state ok">Reached · 12 Dec<\/span>/.test(h), 'its state: Reached, with its date');
  assert.ok(/<span class="tl-state q">Planned<\/span>/.test(h), 'the others stay Planned');
  const ord = h.slice(h.indexOf('data-ahsheet="order"'));
  assert.ok(!/data-ahid="M2"/.test(ord), 'a reached milestone is not one to order');
  const cant = toHtml(aheadNode(model({ files: FILES3, read: { ok: '2026-12-19T14:00:00Z', failed: NOW, failing: true } })).node);
  assert.ok(cant.includes('Reached · 12 Dec · as last read'));
  const sheet = textOf(milestoneSheet(model({ files: FILES3 }), 'M2').node);
  assert.ok(sheet.includes('Reached · 12 Dec'), 'its sheet says so too');
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.ok(/\.tl-ah-ring\.reached \{[^}]*solid[^}]*--status-ok-arc/.test(css), 'drawn as the list draws reached: a solid green ring');
});
