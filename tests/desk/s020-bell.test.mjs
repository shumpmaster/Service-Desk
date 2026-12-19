// S-020, M7's piece 13: the bell and the last look (AC50, J14). src/lib/tl-bell.js, its places on home and a project's
// page (src/lib/tl-home.js, src/lib/tl-page.js), and src/public/timeline.js's DOM path: the bell's dot and label, its sheet
// opened, Mark as seen written to the device only, the close mark, the scrim and Escape.
// join-test: S-018/J14
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOK_KEY, BELL_WORDS, NR, readLook, markSeen, newSteps, bellModel, bellSheetNode, bellPlaces, homeBell, newCountOf, isNew } from '../../src/lib/tl-bell.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { pageModel, pageNode, drawnRows } from '../../src/lib/tl-page.js';
import { textOf, toHtml, controlsOf } from '../../src/lib/tl-shell.js';
import { createStore } from '../../src/lib/store.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CSS = fs.readFileSync(path.join(ROOT, 'src/public/timeline.css'), 'utf8');
const A = 'acme/Desk';
const B = 'acme/Lab';
const NOW = '2026-12-10T18:00:00Z';
const LOOK = '2026-12-10T12:00:00Z';

const ev = (id, over = {}) => ({ id, project: A, kind: 'commit', kind_name: null, title: `Title ${id}`, plain_title: NR, outcome: NR, state: 'done', state_word: 'Done',
  who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: '2026-12-10T13:00:00Z', recorded_at: '2026-12-10T13:00:00Z', offset_known: true, piece: NR,
  milestones: NR, session: NR, number: null, source: `https://github.com/${A}/commit/${id}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
  waits_on_owner: false, follows: [], rolls_into: null, ...over });

// a step and two commits rolled into it after the look, one commit before it, a waiting step, an event with no time,
// a merge whose step is before the look but whose rolled commit is after; and a quiet project
const EVENTS = [
  ev('old', { occurred_at: '2026-12-10T10:00:00Z', recorded_at: '2026-12-10T10:00:00Z' }),
  ev('step', { kind: 'review', title: 'The spec passed its review', outcome: 'It is frozen.', number: '7', occurred_at: '2026-12-10T14:00:00Z', recorded_at: '2026-12-10T14:00:00Z' }),
  ev('c1', { rolls_into: 'step', occurred_at: '2026-12-10T13:30:00Z', recorded_at: '2026-12-10T13:30:00Z' }),
  ev('c2', { rolls_into: 'step', occurred_at: '2026-12-10T13:40:00Z', recorded_at: '2026-12-10T13:40:00Z' }),
  ev('wait', { kind: 'question', waits_on_owner: true, occurred_at: '2026-12-10T15:00:00Z', recorded_at: '2026-12-10T15:00:00Z' }),
  ev('notime', { occurred_at: NR, recorded_at: NR }),
  ev('merge', { kind: 'merge', occurred_at: '2026-12-10T11:00:00Z', recorded_at: '2026-12-10T11:00:00Z' }),
  ev('m1', { rolls_into: 'merge', occurred_at: '2026-12-10T16:00:00Z', recorded_at: '2026-12-10T16:00:00Z' }),
  ev('start', { kind: 'session start', title: 'A session started', occurred_at: '2026-12-10T12:30:00Z', recorded_at: '2026-12-10T12:30:00Z' }),
];
const LAB = [ev('lab1', { project: B, occurred_at: '2026-12-09T10:00:00Z', recorded_at: '2026-12-09T10:00:00Z' })];
const projects = (events = EVENTS) => [{ project: A, events }, { project: B, events: LAB }];

test('J14: new is counted per step after the last look: rolled-up commits in their step, waiting steps and "not recorded" times left out', () => {
  const m = newSteps([...EVENTS, ...LAB], LOOK).get(A);
  assert.deepEqual([...m.keys()].sort(), ['merge', 'start', 'step'], 'the review, the session start, and the merge its later commit rolls into');
  assert.equal(m.get('step').rolled.length, 2);
  assert.equal(m.get('merge').rolled.length, 1, 'a step before the look is counted when a commit rolled into it is after');
  const b = bellModel({ now: NOW, look: LOOK, projects: projects() });
  assert.deepEqual(b.counts, { [A]: 3, [B]: 0 });
  assert.equal(b.dot, true);
  assert.equal(b.label, 'New since you last looked: 3');
  assert.equal(newCountOf(b, A), 3);
  assert.ok(isNew(b, A, 'step') && !isNew(b, A, 'c1') && !isNew(b, A, 'old') && !isNew(b, A, 'wait'));
  // oldest first: the session start (12:30), the review (14:00), the merge (by its own time, 11:00, first)
  assert.deepEqual(b.groups[0].entries.map((x) => x.id), ['merge', 'start', 'step']);
});

test('J14: no last look, or one that is not a moment, is the first-open state: no dot, no count, the first-look words', () => {
  for (const look of [null, 'yesterday', '']) {
    const b = bellModel({ now: NOW, look, projects: projects() });
    assert.equal(b.first, true);
    assert.equal(b.dot, false);
    assert.ok(Object.values(b.counts).every((k) => k === 0));
    assert.equal(b.label, BELL_WORDS.firstLabel);
    const t = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
    assert.ok(t.includes(BELL_WORDS.firstSheet));
    assert.ok(t.includes(BELL_WORDS.seen), 'Mark as seen is there to start counting (J14: only Mark as seen writes the last look)');
  }
  const after = bellModel({ now: NOW, look: NOW, projects: projects() });
  assert.equal(after.dot, false);
  assert.equal(after.label, BELL_WORDS.nothingLabel);
  assert.ok(textOf({ tag: 'div', attrs: {}, children: bellSheetNode(after) }).includes('Nothing new'));
});

test('AC50: the sheet: a group per project with its count, two-line entries, rolled commits in their step, the quiet projects on one line, Needs you, the alerts line', () => {
  const b = bellModel({ now: NOW, look: LOOK, projects: projects() });
  const tree = { tag: 'div', attrs: {}, children: bellSheetNode(b, { closeHref: '#/t/p/acme%2FDesk' }) };
  const t = textOf(tree);
  const h = toHtml(tree);
  assert.ok(t.includes('3 things happened while you were away'));
  assert.ok(t.includes('Desk 3 new'), t);
  assert.ok(t.includes('The spec passed its review It is frozen.'), 'the plain words, then the outcome where recorded');
  assert.ok(t.includes('2 commits rolled up') && t.includes('1 commit rolled up'));
  assert.ok(t.includes('Nothing new in Lab (last 9 Dec, 4:00 am).'), t);
  assert.ok(t.includes(BELL_WORDS.needs));
  assert.ok(t.includes(`Alerts sent to your phone in that time: ${NR}. Which steps they were for: ${NR}.`));
  assert.ok(!t.includes('Title wait'), 'what waits is Needs you\'s, never an entry');
  assert.ok(h.includes('href="#/t/p/acme%2FDesk/e/step"'), 'a tap lands on the event in its project');
  assert.ok(h.includes('class="tl-scrim" href="#/t/p/acme%2FDesk"') && h.includes('class="tl-sheet-close" href="#/t/p/acme%2FDesk"'));
  const p = bellPlaces(b);
  assert.equal(p['bell title step'], 'The spec passed its review');
  assert.equal(p['bell outcome step'], 'It is frozen.');
  assert.equal(p['bell outcome start'], NR);
  const sent = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(bellModel({ now: NOW, look: LOOK, projects: projects(), alerts: { sent: 2 } })) });
  assert.ok(sent.includes(`Alerts sent to your phone in that time: 2. Which steps they were for: ${NR}.`));
  // a project whose list the desk holds no read of yet is being checked, never "nothing new"
  const unread = bellModel({ now: NOW, look: LOOK, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  const u = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(unread) });
  assert.ok(u.includes('Checking Lab…') && !u.includes('Nothing new in Lab'));
});

test('J14: the last look lives in the device\'s own storage only: one key, one moment; a store that refuses writes keeps none and says so', () => {
  const backing = new Map();
  const ok = createStore({ getItem: (k) => (backing.has(k) ? backing.get(k) : null), setItem: (k, v) => backing.set(k, v), removeItem: (k) => backing.delete(k) });
  assert.deepEqual(readLook(ok), { look: null, writable: true });
  const r = markSeen(ok, '2026-12-10T18:00:00.000Z');
  assert.deepEqual(r, { look: '2026-12-10T18:00:00Z', kept: true });
  assert.deepEqual([...backing.keys()], [LOOK_KEY], 'one value under the desk\'s one key');
  assert.equal(JSON.parse(backing.get(LOOK_KEY)), '2026-12-10T18:00:00Z');
  assert.equal(readLook(ok).look, '2026-12-10T18:00:00Z');
  const refusing = createStore({ getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} });
  assert.deepEqual(markSeen(refusing, NOW), { look: null, kept: false });
  assert.equal(readLook(refusing).look, null, 'the first-open state each time, never the look held in memory');
  const b = bellModel({ now: NOW, look: null, cantKeep: true, projects: projects() });
  assert.match(textOf({ tag: 'div', attrs: {}, children: bellSheetNode(b) }), /can’t be kept on this device/);
  // the module sends nothing: no network, no device log
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/tl-bell.js'), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|desk-log|console\./.test(src));
});

test('AC50: home carries the bell in its capsule, the welcome on a first open, ProjectLine\'s count in each WaitGroup; the page its bell, NewMark\'s count and dots', () => {
  const wait = { id: 'question:Q-1', project: A, kind: 'question', name: 'Question', title: 'Pick', holds_up: NR, due_at: '2026-12-10T15:00:00Z', rank: 1 };
  const homeOf = (b) => homeModel({ now: NOW, projects: [{ project: A, read: { ok: NOW, failed: null }, events: EVENTS }, { project: B, read: { ok: NOW, failed: null }, events: LAB }],
    waiting: [wait], bell: homeBell(b) });
  const b = bellModel({ now: NOW, look: LOOK, projects: projects() });
  const h = toHtml(homeNode(homeOf(b)));
  assert.ok(controlsOf(homeNode(homeOf(b))).some((c) => c.label === 'New since you last looked: 3' && c.role === 'link'));
  assert.ok(h.includes('class="tl-bdot"'));
  assert.ok(textOf(homeNode(homeOf(b))).includes('3 new since you looked'), 'ProjectLine reads the bell\'s count');
  const first = bellModel({ now: NOW, look: null, projects: projects() });
  const ft = textOf(homeNode(homeOf(first)));
  assert.ok(ft.includes('Welcome.') && !/new since you looked/.test(ft));
  // the page: no plan here, so NewMark's count heads the list on a line of its own
  const page = pageModel({ now: NOW, project: A, events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [], bell: b });
  const pt = textOf(pageNode(page));
  assert.ok(pt.includes('3 new since you looked'));
  assert.ok(toHtml(pageNode(page)).includes('aria-label="New since you last looked"'), 'each new row\'s dot');
  // the rows drawn new are the new steps (a session start with no session line is placed nowhere, so not drawn)
  const rows = drawnRows(page).filter((x) => x.marks.includes('new')).map((x) => x.event).sort();
  assert.deepEqual(rows, ['merge', 'step']);
  assert.ok(drawnRows(page).filter((x) => x.event && !x.marks.includes('new')).every((x) => !isNew(b, A, x.event)));
  const seen = pageModel({ now: NOW, project: A, events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [],
    bell: bellModel({ now: NOW, look: NOW, projects: projects() }) });
  assert.ok(!textOf(pageNode(seen)).includes('new since you looked'));
  assert.equal(drawnRows(seen).filter((x) => x.marks.includes('new')).length, 0);
});

test('AC50, DOM: the bell opens its sheet from a project\'s page; Mark as seen writes the look and clears the dot; the close mark and scrim return; Escape closes', async () => {
  const dom = installDom(`#/t/p/${encodeURIComponent(A)}`);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?bell=${Date.now()}`);
    const store = memoryStore({ [LOOK_KEY]: LOOK });
    const world = () => ({ projects: [A, B], hasSheet: () => true, hasEvent: () => true,
      pages: { [A]: { events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [] }, [B]: { events: LAB, levels: [], files: {}, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: A, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null },
        { project: B, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
    const tl = createTimeline(store, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const bell = dom.document.querySelector('[data-k="tl-bell"]');
    assert.equal(bell.getAttribute('aria-label'), 'New since you last looked: 3');
    assert.ok(bell.querySelector('.tl-bdot'), 'its dot');
    assert.equal(bell.getAttribute('href'), '#/t/bell');
    bell.click(); // the page follows the link; the place opened is the bell's
    dom.location.hash = '#/t/bell';
    dom.document.querySelector('section.tl').replaceWith(tl.view(dom.location.hash, world()).node);
    const sheet = dom.document.querySelector('[data-k="tl-bell-sheet"]');
    assert.ok(sheet, 'the sheet is open');
    assert.equal(dom.document.querySelector('[data-k="tl-sheet-close"]').getAttribute('href'), `#/t/p/${encodeURIComponent(A)}`, 'its close mark returns to the page it was opened on');
    assert.equal(dom.document.querySelector('[data-k="tl-scrim"]').getAttribute('href'), `#/t/p/${encodeURIComponent(A)}`, 'and so does the scrim');
    dom.document.querySelector('[data-k="tl-mark-seen"]').click();
    const kept = store.getJSON(LOOK_KEY, null);
    assert.ok(typeof kept === 'string' && Date.parse(kept) > Date.parse(LOOK), `the moment of Mark as seen is kept on the device: ${kept}`);
    assert.ok(dom.document.querySelector('[data-k="tl-bell-sheet"]').textContent.includes('Nothing new'), 'the sheet says nothing new, redrawn at once');
    dom.document.dispatch('keydown', { key: 'Escape' });
    assert.equal(dom.location.hash, `/t/p/${encodeURIComponent(A)}`, 'Escape closes the sheet, back to the page');
    dom.location.hash = `#/t/p/${encodeURIComponent(A)}`;
    dom.document.querySelector('section.tl').replaceWith(tl.view(dom.location.hash, world()).node);
    const after = dom.document.querySelector('[data-k="tl-bell"]');
    assert.equal(after.getAttribute('aria-label'), BELL_WORDS.nothingLabel);
    assert.ok(!after.querySelector('.tl-bdot'), 'no dot once seen');
    assert.ok(!dom.document.querySelector('.tl-newdot'), 'no new mark on any row');
  } finally {
    dom.restore();
  }
});

test('AC17: the bell\'s parts use tokens only, and every word on the sheet is in a text token 4.5:1 or better in both themes', () => {
  const block = CSS.slice(CSS.indexOf('/* M7\'s piece 13'));
  assert.ok(block.length > 100);
  assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(/i.test(block.replace(/\/\*[\s\S]*?\*\//g, '')), 'no raw colour in the piece\'s rules');
  const blocks = [...CSS.matchAll(/html\.tl-page, \.tl \{([^}]*)\}/g)].map((m) => m[1]);
  const tok = (x) => Object.fromEntries([...x.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6,8})/g)].map((m) => [m[1], m[2]]));
  const LIGHT = tok(blocks[0]);
  const DARK = { ...LIGHT, ...tok(blocks[1]) };
  const rgb = (h) => [1, 3, 5, 7].map((i) => (h.length > i ? parseInt(h.slice(i, i + 2), 16) : 255));
  const over = (fg, bg) => { const a = fg[3] / 255; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(255); };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (T, text, ...grounds) => {
    let bg = rgb(T[grounds[0]]);
    for (const g of grounds.slice(1)) bg = over(rgb(T[g]), bg);
    const [x, y] = [lum(over(rgb(T[text]), bg)), lum(bg)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const pairs = [['text-1', 'surface'], ['text-1-soft', 'surface'], ['text-2-on-field', 'surface'], ['text-1', 'surface', 'fill'], ['text-1-soft', 'surface', 'fill'],
    ['text-2-on-field', 'surface', 'fill'], ['ink-button-text', 'ink-button'], ['text-1', 'ground'], ['text-1-soft', 'ground'], ['text-2-on-field', 'ground', 'fill']];
  for (const [name, T] of [['light', LIGHT], ['dark', DARK]]) {
    for (const [t, ...g] of pairs) assert.ok(ratio(T, t, ...g) >= 4.5, `${name}: ${t} on ${g.join(' + ')} is ${ratio(T, t, ...g).toFixed(2)}:1`);
  }
});

test('AC50 (NewMark): on a planned project the count sits on the current phase\'s heading, on a line of its own, and equals the bell\'s', async () => {
  const { viewOf } = await import('./S-018/view.mjs');
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/acceptance/S-018/cases/d2/S018-D2-levels.json'), 'utf8'));
  const home = viewOf({ ...c, kind: 'view', address: '#/t/' });
  const ts = home.events.map((e) => Date.parse(e.occurred_at)).filter(Number.isFinite).sort((a, b) => a - b);
  const look = new Date(ts[Math.floor(ts.length * 0.8)]).toISOString();
  const p = home.events[0].project;
  const pg = viewOf({ ...c, kind: 'view', address: `#/t/p/${encodeURIComponent(p)}`, device: { last_look: look } });
  const k = pg.bell.counts[p];
  assert.ok(k > 0);
  assert.match(pg.html, new RegExp(`<section class="tl-lv phase"[^>]*><div class="hd">.*?<span class="tl-newc" data-k="tl-new-count">${k} new since you looked</span></div>`));
  assert.equal((pg.html.match(/tl-new-count/g) || []).length, 1, 'once on the page');
  assert.match(CSS, /\.tl-newc \{ flex-basis: 100%; display: block;/, 'a line of its own under the heading\'s line');
});
