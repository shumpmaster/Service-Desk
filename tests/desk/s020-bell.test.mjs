// S-020, M7's piece 13: the bell and the last look (AC50, J14). src/lib/tl-bell.js, its places on home and a project's
// page (src/lib/tl-home.js, src/lib/tl-page.js), and src/public/timeline.js's DOM path: the bell's dot and label, its sheet
// opened, Mark as seen written to the device only, the close mark, the scrim and Escape.
// join-test: S-018/J14 join-test: S-020/J14
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOK_KEY, BELL_WORDS, NR, readLook, markSeen, newSteps, bellModel, bellSheetNode, bellPlaces, homeBell, newCountOf, isNew, cantKeepWords } from '../../src/lib/tl-bell.js';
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
  ev('start', { kind: 'session start', title: 'A session started', reconstructed: true, supported_by: ['x'], occurred_at: '2026-12-10T12:30:00Z', recorded_at: '2026-12-10T12:30:00Z' }),
];
const LAB = [ev('lab1', { project: B, occurred_at: '2026-12-09T10:00:00Z', recorded_at: '2026-12-09T10:00:00Z' })];
const projects = (events = EVENTS) => [{ project: A, events }, { project: B, events: LAB }];
const LOOKS = { [A]: LOOK, [B]: LOOK };
const sheetText = (b) => textOf({ tag: 'div', attrs: {}, children: bellSheetNode(b) });

test('J14: new is counted per step after the last look: rolled-up commits in their step, waiting steps and "not recorded" times left out', () => {
  const m = newSteps([...EVENTS, ...LAB], LOOK).get(A);
  assert.deepEqual([...m.keys()].sort(), ['merge', 'start', 'step'], 'the review, the session start, and the merge its later commit rolls into');
  assert.equal(m.get('step').rolled.length, 2);
  assert.equal(m.get('merge').rolled.length, 1, 'a step before the look is counted when a commit rolled into it is after');
  const b = bellModel({ now: NOW, looks: LOOKS, projects: projects() });
  assert.deepEqual(b.counts, { [A]: 3, [B]: 0 });
  assert.equal(b.dot, true);
  assert.equal(b.label, 'New since you last looked: 3');
  assert.equal(newCountOf(b, A), 3);
  assert.ok(isNew(b, A, 'step') && !isNew(b, A, 'c1') && !isNew(b, A, 'old') && !isNew(b, A, 'wait'));
  // oldest first: the session start (12:30), the review (14:00), the merge by its newest new event (16:00)
  assert.deepEqual(b.groups[0].entries.map((x) => x.id), ['start', 'step', 'merge']);
});

test('J14: no last look, or one that is not a moment, is the first-open state: no dot, no count, the first-look words', () => {
  for (const looks of [{}, null, { [A]: 'yesterday' }, { [A]: '', [B]: 42 }]) {
    const b = bellModel({ now: NOW, looks, projects: projects() });
    assert.equal(b.first, true);
    assert.equal(b.dot, false);
    assert.ok(Object.values(b.counts).every((k) => k === 0));
    assert.equal(b.label, BELL_WORDS.firstLabel);
    const t = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
    assert.ok(t.includes(BELL_WORDS.firstSheet));
    assert.ok(t.includes(BELL_WORDS.seen), 'Mark as seen is there to start counting (J14: only Mark as seen writes the last look)');
  }
  const after = bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, projects: projects() });
  assert.equal(after.dot, false);
  assert.equal(after.label, BELL_WORDS.nothingLabel);
  assert.ok(textOf({ tag: 'div', attrs: {}, children: bellSheetNode(after) }).includes('Nothing new'));
});

test('AC50: the sheet: a group per project with its count, two-line entries, rolled commits in their step, the quiet projects on one line, Needs you, the alerts line', () => {
  const b = bellModel({ now: NOW, looks: LOOKS, projects: projects() });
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
  const sent = textOf({ tag: 'div', attrs: {}, children: bellSheetNode(bellModel({ now: NOW, looks: LOOKS, projects: projects(), alerts: { sent: 2 } })) });
  assert.ok(sent.includes(`Alerts sent to your phone in that time: 2. Which steps they were for: ${NR}.`));
});

test('J14: the last looks live in the device\'s own storage only: one key, one moment per project; a store that refuses writes keeps none and says so', () => {
  const backing = new Map();
  const ok = createStore({ getItem: (k) => (backing.has(k) ? backing.get(k) : null), setItem: (k, v) => backing.set(k, v), removeItem: (k) => backing.delete(k) });
  assert.deepEqual(readLook(ok), { looks: {}, files: {}, writable: true });
  const r = markSeen(ok, '2026-12-10T18:00:00.000Z', [A, B], {});
  assert.deepEqual(r, { looks: { [A]: '2026-12-10T18:00:00Z', [B]: '2026-12-10T18:00:00Z' }, files: {}, kept: true });
  assert.deepEqual([...backing.keys()], [LOOK_KEY], 'one value per project under the desk\'s one key');
  assert.deepEqual(JSON.parse(backing.get(LOOK_KEY)), { [A]: '2026-12-10T18:00:00Z', [B]: '2026-12-10T18:00:00Z' });
  assert.deepEqual(readLook(ok).looks, { [A]: '2026-12-10T18:00:00Z', [B]: '2026-12-10T18:00:00Z' });
  // anything kept that is not a moment is dropped, not read as one
  backing.set(LOOK_KEY, JSON.stringify({ [A]: 'yesterday', [B]: LOOK, x: 3 }));
  assert.deepEqual(readLook(ok).looks, { [B]: LOOK });
  const refusing = createStore({ getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} });
  assert.deepEqual(markSeen(refusing, NOW, [A], {}), { looks: {}, files: {}, kept: false });
  assert.deepEqual(readLook(refusing).looks, {}, 'the first-open state each time, never the look held in memory');
  const b = bellModel({ now: NOW, looks: {}, cantKeep: true, projects: projects() });
  assert.match(sheetText(b), /can’t be kept on this device/);
  assert.ok(!toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) }).includes('data-seen'), 'no Mark as seen to press where it cannot be kept');
  // a store known on load not to keep a write says so before the tap (Design 6's note)
  assert.deepEqual(readLook({ usable: false, getJSON: (k, fb) => fb, setJSON: () => false }), { looks: {}, files: {}, writable: false });
  assert.deepEqual(readLook(null), { looks: {}, files: {}, writable: false });
  // the module sends nothing: no network, no device log
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/tl-bell.js'), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|desk-log|console\./.test(src));
});

test('L-0094: a project the desk holds no list of is named as not counted yet, with how to count it; never "Nothing new" while one is, and nothing says it is being checked', () => {
  const PF = 'acme/portfolio';
  const ps = (a, b2) => [{ project: A, events: a }, { project: B, events: b2 }, { project: PF, events: null }];
  // something new in Desk; Lab and the portfolio not counted
  const some = bellModel({ now: NOW, looks: { ...LOOKS, [PF]: LOOK }, projects: ps(EVENTS, null) });
  assert.equal(some.label, 'New since you last looked: 3. Not counted yet: Lab, portfolio');
  assert.deepEqual(some.uncounted.map((p) => p.name), ['Lab', 'portfolio']);
  assert.ok(sheetText(some).includes('Not counted yet: Lab, portfolio. Open a project to count it.'));
  // nothing new in what was counted: while any project is uncounted the words "Nothing new" are nowhere on the bell, the
  // label, the sheet's heading or its lines (B4); the projects compared are named instead
  const none = bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, projects: ps(EVENTS, null) });
  assert.equal(none.label, 'Nothing since you looked in Desk. Not counted yet: Lab, portfolio');
  const nt = sheetText(none);
  assert.ok(!/Nothing new/i.test(nt + none.label), nt);
  assert.ok(toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(none) }).includes('<h2>Nothing since you looked</h2>'));
  assert.ok(nt.includes('Compared with your last look: Desk (last ') && nt.includes('Not counted yet: Lab, portfolio. Open a project to count it.'));
  // and with something new elsewhere, the quiet line still never says it
  const mix = bellModel({ now: NOW, looks: LOOKS, projects: [{ project: A, events: EVENTS }, { project: B, events: LAB }, { project: PF, events: null }] });
  assert.ok(!/Nothing new/i.test(sheetText(mix) + mix.label) && sheetText(mix).includes('Nothing since you looked in Lab (last '), sheetText(mix));
  assert.ok(nt.includes(BELL_WORDS.seen), 'Mark as seen is still there, for the projects counted');
  const line = (b, p) => textOf(homeBell(b).line(p));
  assert.equal(line(none, B), 'not counted yet');
  assert.equal(line(none, PF), 'not counted yet');
  assert.equal(line(none, A), 'nothing new');
  // nothing counted at all
  const zero = bellModel({ now: NOW, looks: LOOKS, projects: ps(null, null) });
  assert.equal(zero.label, 'Since you last looked: nothing counted. Not counted yet: Desk, Lab, portfolio');
  assert.ok(sheetText(zero).includes('Not counted yet: Desk, Lab, portfolio.'), sheetText(zero));
  // no "Checking …" anywhere for a list nothing is reading
  for (const b of [some, none, zero]) assert.ok(!/Checking/.test(sheetText(b) + b.label));
  // a first open names them too, without "Nothing new"
  const first = bellModel({ now: NOW, looks: {}, projects: ps(EVENTS, null) });
  assert.ok(sheetText(first).includes('Not counted yet: Lab, portfolio.') && !/Nothing new/.test(sheetText(first)));
  // a counted project the device has no look for yet: nothing to compare, never "Nothing new" plain
  const fresh0 = bellModel({ now: NOW, looks: { [A]: NOW }, projects: projects() });
  assert.equal(fresh0.label, 'Nothing since you looked in Desk. Nothing to compare yet in Lab', 'never that nothing happened in a project not compared');
  assert.ok(!/Nothing new/i.test(sheetText(fresh0)));
  assert.equal(line(fresh0, B), 'nothing to compare yet');
  assert.ok(sheetText(fresh0).includes('Lab has no last look on this device yet: Mark as seen starts the count there.'));
});

test('Round 3: a project whose page keeps no list (the portfolio) is said plainly not to be counted, never offered "Open a project to count it"', () => {
  const PF = 'acme/portfolio';
  const pf = { project: PF, events: null, lists: false };
  const line = (b, p) => textOf(homeBell(b).line(p));
  const NOLIST = 'The portfolio isn’t counted: the desk keeps no list of its events';
  // the portfolio the only project not counted: the label and the heading say so plainly
  const only = bellModel({ now: NOW, looks: { ...LOOKS, [PF]: LOOK }, projects: [{ project: A, events: EVENTS }, pf] });
  assert.equal(only.label, `New since you last looked: 3. ${NOLIST}`);
  const ot = sheetText(only);
  assert.ok(ot.includes(`${NOLIST}.`) && !ot.includes(BELL_WORDS.howToCount) && !/Not counted yet/.test(ot), ot);
  const quiet = bellModel({ now: NOW, looks: { [A]: NOW, [PF]: NOW }, projects: [{ project: A, events: EVENTS }, pf] });
  assert.equal(quiet.label, `Nothing since you looked in Desk. ${NOLIST}`);
  const qt = toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(quiet) });
  assert.ok(qt.includes('<h2>Nothing since you looked</h2>') && qt.includes(`${NOLIST}.`) && !/Nothing new/.test(qt), qt);
  assert.ok(!qt.includes(BELL_WORDS.howToCount));
  assert.equal(line(quiet, PF), BELL_WORDS.noList);
  // beside a project a tap would count: each said its own way
  const mixed = bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW, [PF]: NOW }, projects: [{ project: A, events: EVENTS }, { project: B, events: null }, pf] });
  assert.equal(mixed.label, `Nothing since you looked in Desk. Not counted yet: Lab. ${NOLIST}`);
  assert.ok(sheetText(mixed).includes(`Not counted yet: Lab. ${BELL_WORDS.howToCount} ${NOLIST}.`));
  assert.equal(line(mixed, B), 'not counted yet');
  // nothing counted but the portfolio
  const none = bellModel({ now: NOW, looks: { [PF]: NOW }, projects: [pf] });
  assert.equal(none.label, `Since you last looked: nothing counted. ${NOLIST}`);
  assert.ok(toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(none) }).includes('<h2>Nothing counted</h2>'));
  // a first open names it too, without the offer
  const first = bellModel({ now: NOW, looks: {}, projects: [{ project: A, events: EVENTS }, pf] });
  assert.ok(sheetText(first).includes(`${NOLIST}.`) && !sheetText(first).includes(BELL_WORDS.howToCount));
});

test('B2: Mark as seen over a list kept from an earlier visit writes that list\'s own time, never the tap\'s, so nothing after the list is lost', () => {
  // the Reviewer's probe: kept list 9 Dec 08:00, look 9 Dec 09:00, an event 10 Dec 12:00, Mark as seen 10 Dec 18:00
  const KEPT = '2026-12-09T08:00:00Z';
  const keptEvents = [ev('k0', { occurred_at: '2026-12-09T07:00:00Z', recorded_at: '2026-12-09T07:00:00Z' })];
  const store = memoryStore({ [LOOK_KEY]: { [A]: '2026-12-09T09:00:00Z' } });
  const b = bellModel({ now: NOW, looks: readLook(store).looks, projects: [{ project: A, events: keptEvents, listAt: KEPT, kept: true }] });
  assert.deepEqual(b.seen, [{ project: A, upTo: KEPT }]);
  const r = markSeen(store, NOW, b.seen, readLook(store).looks);
  assert.equal(r.kept, true);
  assert.equal(store.getJSON(LOOK_KEY, null)[A], '2026-12-09T09:00:00Z', 'never moved back before the earlier look, never on to the tap');
  // then a full read: the event of 10 Dec 12:00 is still new
  const full = [...keptEvents, ev('late', { kind: 'review', occurred_at: '2026-12-10T12:00:00Z', recorded_at: '2026-12-10T12:00:00Z' })];
  const after = bellModel({ now: NOW, looks: readLook(store).looks, projects: [{ project: A, events: full, listAt: NOW }] });
  assert.equal(after.counts[A], 1);
  assert.ok(isNew(after, A, 'late'));
  // a kept list newer than the look: written up to the list's time; a list read this opening: the tap's moment
  const s2 = memoryStore({ [LOOK_KEY]: { [A]: LOOK, [B]: LOOK } });
  const b2 = bellModel({ now: NOW, looks: readLook(s2).looks, projects: [{ project: A, events: EVENTS, listAt: '2026-12-10T16:30:00Z', kept: true }, { project: B, events: LAB, listAt: NOW }] });
  markSeen(s2, NOW, b2.seen, readLook(s2).looks);
  assert.deepEqual(s2.getJSON(LOOK_KEY, null), { [A]: '2026-12-10T16:30:00Z', [B]: NOW });
});

test('B3: with no project counted, Mark as seen is not offered; the sheet says the count starts from a project\'s page', () => {
  for (const looks of [{}, LOOKS]) {
    const b = bellModel({ now: NOW, looks, projects: [{ project: A, events: null }, { project: B, events: null }] });
    const h = toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
    assert.ok(!h.includes('data-seen'), 'no button that would write nothing');
    assert.ok(sheetText(b).includes(BELL_WORDS.starts), sheetText(b));
    assert.ok(!sheetText(b).includes(BELL_WORDS.firstLine), 'no promise the button cannot keep');
  }
});

test('R3-B1: Mark as seen over a list read earlier in this visit writes that list\'s as-of time, never the tap\'s (probe P2)', () => {
  // look 09:00, list read 10:00 in this visit, an event at 12:00, Mark as seen at 15:00
  const D = (h) => `2026-12-11T${h}:00:00Z`;
  const store = memoryStore({ [LOOK_KEY]: { [A]: D('09') } });
  const read10 = [ev('r0', { occurred_at: D('08'), recorded_at: D('08') })];
  const b = bellModel({ now: D('15'), looks: readLook(store).looks, projects: [{ project: A, events: read10, listAt: D('10'), kept: false }] });
  assert.deepEqual(b.seen, [{ project: A, upTo: D('10') }]);
  const r = markSeen(store, D('15'), b.seen, readLook(store).looks);
  assert.equal(r.kept, true);
  assert.equal(store.getJSON(LOOK_KEY, null)[A], D('10'), 'the list\'s as-of time, never the tap\'s 15:00');
  // the next read holds the 12:00 event: it is still new
  const full = [...read10, ev('noon', { kind: 'review', occurred_at: D('12'), recorded_at: D('12') })];
  const after = bellModel({ now: D('15'), looks: readLook(store).looks, projects: [{ project: A, events: full, listAt: D('15') }] });
  assert.equal(after.counts[A], 1);
  assert.ok(isNew(after, A, 'noon'));
  // never earlier than the project's previous look
  const s2 = memoryStore({ [LOOK_KEY]: { [A]: D('11') } });
  markSeen(s2, D('15'), [{ project: A, upTo: D('10') }], readLook(s2).looks);
  assert.equal(s2.getJSON(LOOK_KEY, null)[A], D('11'));
  // and never later than the tap
  const s3 = memoryStore({ [LOOK_KEY]: { [A]: D('09') } });
  markSeen(s3, D('15'), [{ project: A, upTo: D('16') }], readLook(s3).looks);
  assert.equal(s3.getJSON(LOOK_KEY, null)[A], D('15'));
});

test('Round 4, Design: home\'s welcome points to Mark as seen only where the bell offers it; with no project counted it says where the count starts', () => {
  const welcome = (b) => textOf(homeBell(b).welcome);
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  // a project counted: the button is offered, the welcome as it was
  const some = bellModel({ now: NOW, looks: {}, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  assert.ok(html(some).includes('data-seen'));
  assert.equal(welcome(some), `Welcome. ${BELL_WORDS.welcome}`);
  // no project counted: no button, and the welcome says the count starts from a project's page, as the sheet does
  const none = bellModel({ now: NOW, looks: {}, projects: [{ project: A, events: null }, { project: B, events: null }] });
  assert.ok(!html(none).includes('data-seen'));
  assert.equal(welcome(none), 'Welcome. This is all your projects at once. The count of what’s new starts from a project’s page, once you open it.');
  assert.ok(!/Mark as seen/.test(welcome(none)));
  assert.ok(sheetText(none).includes(BELL_WORDS.starts));
  // only the portfolio: nothing to open that would count, so no promise either
  const pf = bellModel({ now: NOW, looks: {}, projects: [{ project: 'acme/portfolio', events: null, lists: false }] });
  assert.equal(welcome(pf), 'Welcome. This is all your projects at once.');
  // a project counted but storage that can't be written: no button on the sheet, so the welcome gives its can't-keep words
  const cant = bellModel({ now: NOW, looks: {}, cantKeep: true, projects: [{ project: A, events: EVENTS }] });
  assert.ok(!html(cant).includes('data-seen') && sheetText(cant).includes(BELL_WORDS.cantKeep));
  assert.equal(welcome(cant), `Welcome. This is all your projects at once. ${BELL_WORDS.cantKeep}`);
  assert.ok(!/Once you tap Mark as seen/.test(welcome(cant)));
});

test('N-A: Mark as seen is offered only where it would change a stored look', () => {
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  // every counted project's list older than its look: a tap would write nothing
  const old = bellModel({ now: NOW, looks: { [A]: '2026-12-10T17:00:00Z', [B]: '2026-12-10T17:00:00Z' },
    projects: [{ project: A, events: EVENTS, listAt: '2026-12-10T16:00:00Z', kept: true }, { project: B, events: LAB, listAt: '2026-12-10T16:30:00Z' }, { project: 'acme/Gone', events: null }] });
  assert.equal(old.changes, false);
  assert.ok(!html(old).includes('data-seen'), html(old));
  assert.ok(!/Mark as seen/.test(sheetText(old)), 'no word of a button that is not there');
  const store = memoryStore({ [LOOK_KEY]: old.looks });
  markSeen(store, NOW, old.seen, old.looks);
  assert.deepEqual(store.getJSON(LOOK_KEY, null), old.looks, 'and a tap would indeed have changed nothing');
  // a list as old as the look: nothing to write either
  const same = bellModel({ now: NOW, looks: { [A]: '2026-12-10T17:00:00Z' }, projects: [{ project: A, events: EVENTS, listAt: '2026-12-10T17:00:00Z' }, { project: B, events: null }] });
  assert.equal(same.changes, false);
  assert.ok(!html(same).includes('data-seen'));
  // one list newer than its look: offered
  const one = bellModel({ now: NOW, looks: { [A]: '2026-12-10T17:00:00Z', [B]: '2026-12-10T17:00:00Z' },
    projects: [{ project: A, events: EVENTS, listAt: '2026-12-10T16:00:00Z' }, { project: B, events: LAB, listAt: '2026-12-10T17:30:00Z' }, { project: 'acme/Gone', events: null }] });
  assert.equal(one.changes, true);
  assert.ok(html(one).includes('data-seen'));
  // a list with no time known (the tap's moment written): offered while the look is not after now
  assert.equal(bellModel({ now: NOW, looks: { [A]: NOW }, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] }).changes, true);
});

test('N-B: a counted project whose list is older than its look says "Nothing to compare yet", never "Nothing since you looked"; the label names no project twice', () => {
  const T = (h, m = '00') => `2026-12-10T${h}:${m}:00Z`;
  const b = bellModel({ now: NOW, looks: { [A]: T('17'), [B]: T('15') },
    projects: [{ project: A, events: EVENTS, listAt: T('16'), kept: true }, { project: B, events: LAB, listAt: T('16'), kept: true }, { project: 'acme/Gone', events: null }] });
  assert.deepEqual(b.fresh0.map((p) => p.name), ['Desk']);
  assert.ok(b.label.includes('Nothing to compare yet in Desk') && !/Nothing since you looked in Desk/.test(b.label), b.label);
  assert.equal(textOf(homeBell(b).line(A)), 'nothing to compare yet');
  const t = sheetText(b);
  assert.ok(t.includes('Desk’s list was read at ') && t.includes('before you last looked, at ') && t.includes('it is compared when the desk next reads it, or when you open its page.'), t);
  assert.ok(!/Desk \(last /.test(t), 'not listed as compared');
  // every name once in the label, a kept list's age beside its name
  assert.match(b.label, /^Nothing since you looked in Lab \(counted from the list kept from an earlier visit, as read at [^)]+\)\. Nothing to compare yet in Desk\. Not counted yet: Gone$/);
  for (const nm of ['Desk', 'Lab', 'Gone']) assert.equal(b.label.split(nm).length - 1, 1, `${nm} named twice: ${b.label}`);
  // only stale lists: the heading says it once, the lines name each
  const only = bellModel({ now: NOW, looks: { [A]: T('17') }, projects: [{ project: A, events: EVENTS, listAt: T('16') }] });
  assert.equal(only.label, 'Nothing to compare yet in Desk');
  const h = toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(only) });
  assert.ok(h.includes('<h2>Nothing to compare yet</h2>') && !/Nothing to compare yet in/.test(sheetText(only)), sheetText(only));
});

test('Round 4, words said once: the quiet heading is short; "Not counted yet" never under a heading saying it; one line on where the count starts', () => {
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  const quiet = bellModel({ now: NOW, looks: { [A]: NOW }, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  const qh = html(quiet);
  assert.ok(qh.includes('<h2>Nothing since you looked</h2>'), qh);
  assert.equal(sheetText(quiet).split('Nothing since you looked').length - 1, 1, 'said once, in the heading');
  assert.equal(sheetText(quiet).split('Desk').length - 1, 1, 'Desk named once on the sheet');
  // with no look on a counted project, neither heading nor line repeats the other
  const f0 = bellModel({ now: NOW, looks: { [B]: LOOK }, projects: [{ project: A, events: EVENTS, listAt: NOW }, { project: B, events: null }] });
  assert.ok(html(f0).includes('<h2>Nothing to compare yet</h2>') && sheetText(f0).includes('Desk has no last look on this device yet'), sheetText(f0));
  assert.equal(sheetText(f0).split('Nothing to compare yet').length - 1, 1);
  // nothing counted: "Nothing counted" heads it; "Not counted yet" said once; where the count starts said once
  for (const looks of [{}, LOOKS]) {
    const zero = bellModel({ now: NOW, looks, projects: [{ project: A, events: null }, { project: B, events: null }] });
    const zt = sheetText(zero);
    assert.equal(zt.split('Not counted yet').length - 1, 1, zt);
    assert.ok(zt.includes(BELL_WORDS.starts) && !zt.includes(BELL_WORDS.howToCount), zt);
    if (looks === LOOKS) assert.ok(html(zero).includes('<h2>Nothing counted</h2>'));
  }
  // where a project is counted, the uncounted line keeps how to count the others
  assert.ok(sheetText(quiet).includes(`Not counted yet: Lab. ${BELL_WORDS.howToCount}`));
});

test('R4-B1 and N-1: where storage can\'t be written, no sentence names Mark as seen but the can\'t-keep words, and nothing promises a count starts', () => {
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  const noSeen = (t) => !/Mark as seen/.test(t.split(BELL_WORDS.cantKeep).join('').split(BELL_WORDS.cantSave).join(''));
  // looks held, then a tap the store refused: the quiet sheet, with a counted project the device has no look for
  const quiet = bellModel({ now: NOW, looks: { [A]: NOW }, cantKeep: true, projects: [{ project: A, events: EVENTS }, { project: B, events: LAB }] });
  assert.equal(quiet.first, false);
  assert.equal(quiet.changes, true, 'a tap would change a look, were it kept');
  const qt = sheetText(quiet);
  assert.ok(qt.includes('Lab has no last look on this device yet.') && qt.includes(BELL_WORDS.cantSave) && !qt.includes(BELL_WORDS.cantKeep) && noSeen(qt), qt);
  assert.ok(!html(quiet).includes('data-seen'));
  // and the sheet with new events
  const some = bellModel({ now: NOW, looks: { [A]: LOOK }, cantKeep: true, projects: [{ project: A, events: EVENTS }, { project: B, events: LAB }] });
  assert.ok(some.total > 0);
  const st = sheetText(some);
  assert.ok(st.includes('Lab has no last look on this device yet.') && st.includes(BELL_WORDS.cantSave) && !st.includes(BELL_WORDS.cantKeep) && noSeen(st), st);
  assert.ok(!html(some).includes('data-seen'));
  // a project counted beside one not counted: named, never told to open it, since no count comes (R5)
  const mixed = bellModel({ now: NOW, looks: { [A]: NOW }, cantKeep: true, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  const first = bellModel({ now: NOW, looks: {}, cantKeep: true, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  for (const m of [mixed, first]) {
    const mt = sheetText(m);
    assert.ok(mt.includes('Not counted yet: Lab.') && !mt.includes(BELL_WORDS.howToCount) && noSeen(mt), mt);
  }
  // and where the device keeps looks, the call stays
  assert.ok(sheetText(bellModel({ now: NOW, looks: { [A]: NOW }, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] })).includes(`Not counted yet: Lab. ${BELL_WORDS.howToCount}`));
  // no project counted: the welcome and the sheet give the can't-keep words only, no start of a count
  for (const looks of [{}, { [A]: LOOK }]) {
    const none = bellModel({ now: NOW, looks, cantKeep: true, projects: [{ project: A, events: null }, { project: B, events: null }] });
    const nt = sheetText(none);
    assert.ok(nt.includes(cantKeepWords(none)) && !nt.includes(BELL_WORDS.starts) && !/count starts/.test(nt) && noSeen(nt), nt);
    assert.ok(!html(none).includes('data-seen'));
    if (none.first) {
      const w = textOf(homeBell(none).welcome);
      assert.equal(w, `Welcome. This is all your projects at once. ${BELL_WORDS.cantKeep}`);
      assert.ok(!w.includes(BELL_WORDS.welcomeStarts));
    }
  }
});

test('Round 6: the can\'t-keep words say "each visit is a first look" only where no look can be read; where looks are held, the bell still counts from them', () => {
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  assert.equal(BELL_WORDS.cantSave, 'Mark as seen can’t be saved on this device right now. The bell still counts from your last saved look.');
  // no look can be read: today's words, on the sheet and in the welcome
  for (const ps of [projects(), [{ project: A, events: EVENTS }, { project: B, events: null }], [{ project: A, events: null }, { project: B, events: null }]]) {
    const b = bellModel({ now: NOW, looks: {}, cantKeep: true, projects: ps });
    assert.equal(b.first, true);
    assert.equal(cantKeepWords(b), BELL_WORDS.cantKeep);
    const t = sheetText(b);
    assert.ok(t.includes(BELL_WORDS.cantKeep) && !t.includes(BELL_WORDS.cantSave), t);
    assert.ok(textOf(homeBell(b).welcome).endsWith(BELL_WORDS.cantKeep));
  }
  // looks held, only the write refused: the new words, never "each visit is a first look"; on the sheet with new events,
  // the quiet sheet with a project not compared, a project not counted, and none counted
  const held = [
    bellModel({ now: NOW, looks: LOOKS, cantKeep: true, projects: projects() }),
    bellModel({ now: NOW, looks: { [A]: NOW }, cantKeep: true, projects: projects() }),
    bellModel({ now: NOW, looks: { [A]: NOW }, cantKeep: true, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] }),
    bellModel({ now: NOW, looks: { [A]: LOOK }, cantKeep: true, projects: [{ project: A, events: null }, { project: B, events: null }] }),
  ];
  for (const b of held) {
    assert.equal(b.first, false);
    assert.equal(cantKeepWords(b), BELL_WORDS.cantSave);
    const t = sheetText(b);
    assert.ok(t.includes(BELL_WORDS.cantSave) && !t.includes(BELL_WORDS.cantKeep) && !/first look/.test(t), t);
    assert.equal(t.split(BELL_WORDS.cantSave).length - 1, 1, 'said once');
    assert.ok(!html(b).includes('data-seen'));
  }
  assert.ok(held[0].total > 0);
  // where storage can be written, neither is said
  const t = sheetText(bellModel({ now: NOW, looks: LOOKS, projects: projects() }));
  assert.ok(!t.includes(BELL_WORDS.cantSave) && !t.includes(BELL_WORDS.cantKeep), t);
});

test('Round 6 (N5-1): every project quiet with looks held and cantKeep: the can\'t-keep words stand where the promise of a dot was', () => {
  const html = (b) => toHtml({ tag: 'div', attrs: {}, children: bellSheetNode(b) });
  const b = bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, cantKeep: true, projects: projects() });
  assert.equal(b.first, false);
  assert.equal(b.total, 0);
  assert.deepEqual([b.uncounted.length, b.fresh0.length, b.quiet.length], [0, 0, 2], 'every project quiet');
  const t = sheetText(b);
  assert.ok(html(b).includes(`<h2>${BELL_WORDS.nothingNew}</h2>`), html(b));
  assert.ok(!t.includes('Anything that happens from now shows here, with a dot on the bell.'), t);
  assert.ok(/You looked at [^.]+\. Mark as seen can’t be saved on this device right now\. The bell still counts from your last saved look\./.test(t), t);
  assert.equal(t.split(BELL_WORDS.cantSave).length - 1, 1, 'said once');
  assert.ok(!t.includes(BELL_WORDS.cantKeep) && !html(b).includes('data-seen'));
  assert.ok(html(b).includes('data-k="tl-cant-keep"'));
  // where the device keeps looks, the same sheet keeps its promise and no can't-keep words
  const kept = sheetText(bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, projects: projects() }));
  assert.ok(kept.includes('Anything that happens from now shows here, with a dot on the bell.') && !kept.includes(BELL_WORDS.cantSave), kept);
});

test('Round 5 words: "last event" under the quiet heading; projects sharing a stale list\'s times in one sentence, with what brings the comparison', () => {
  const quiet = bellModel({ now: NOW, looks: { [A]: NOW }, projects: [{ project: A, events: EVENTS }, { project: B, events: null }] });
  assert.match(sheetText(quiet), /Compared with your last look: Desk \(last event [^)]+\)\./);
  const T = (h) => `2026-12-10T${h}:00:00Z`;
  const C = 'acme/Ops';
  const b = bellModel({ now: NOW, looks: { [A]: T('17'), [B]: T('17'), [C]: T('17') },
    projects: [{ project: A, events: EVENTS, listAt: T('16') }, { project: B, events: LAB, listAt: T('16') }, { project: C, events: [], listAt: T('15') }] });
  const t = sheetText(b);
  assert.ok(/The lists of Desk and Lab were read at [^,]+, before you last looked, at .+?: each is compared when the desk next reads it, or when you open its page\./.test(t), t);
  assert.ok(/Ops’s list was read at [^,]+, before you last looked, at .+?: it is compared when the desk next reads it, or when you open its page\./.test(t), t);
  assert.equal(t.split('Desk').length - 1, 1);
});

test('N1 and N2: a quiet project counted from a kept list gives that list\'s age in the label; the quiet sheet gives each project\'s own look', () => {
  const b = bellModel({ now: NOW, looks: { [A]: NOW, [B]: '2026-12-10T15:00:00Z' }, projects: [{ project: A, events: EVENTS }, { project: B, events: LAB, listAt: '2026-12-10T16:00:00Z', kept: true }] });
  assert.match(b.label, /^Nothing new since you last looked\. Lab: counted from the list kept from an earlier visit, as read at /);
  assert.match(sheetText(b), /You looked at each project at its own time: Desk at [^,]+, Lab at /);
  const one = bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, projects: projects() });
  assert.match(sheetText(one), /You looked at [^.]*\. Anything that happens/);
  assert.ok(!/each project/.test(sheetText(one)));
});

test('One time per project: Mark as seen moves the time only for the projects the bell counted; an uncounted one keeps its earlier time, or none', () => {
  const store = memoryStore({ [LOOK_KEY]: { [A]: LOOK, [B]: '2026-12-01T09:00:00Z' } });
  const { looks } = readLook(store);
  const b = bellModel({ now: NOW, looks, projects: [{ project: A, events: EVENTS }, { project: B, events: null }, { project: 'acme/New', events: null }] });
  assert.deepEqual(b.counted, [A]);
  const r = markSeen(store, NOW, b.counted, looks);
  assert.equal(r.kept, true);
  assert.deepEqual(store.getJSON(LOOK_KEY, null), { [A]: NOW, [B]: '2026-12-01T09:00:00Z' }, 'Lab keeps its time; the new project still has none');
  // counted later, Lab's events since its own last look are new
  const later = bellModel({ now: NOW, looks: r.looks, projects: [{ project: A, events: EVENTS }, { project: B, events: LAB }] });
  assert.equal(later.counts[B], 1, 'Lab\'s event of 9 Dec is after its own look of 1 Dec, though Desk\'s look is later');
  assert.equal(later.counts[A], 0);
  assert.ok(sheetText(later).includes('Since you last looked at each project'), 'the sheet says the looks differ');
});

test('L-0094: a count from a list kept from an earlier visit says how old that list is', () => {
  const kept = { project: A, events: EVENTS, listAt: '2026-12-10T16:30:00Z', kept: true };
  const b = bellModel({ now: NOW, looks: { [A]: LOOK, [B]: '2026-12-09T12:00:00Z' }, projects: [kept, { project: B, events: LAB, listAt: '2026-12-09T20:00:00Z', kept: true }] });
  const t = sheetText(b);
  assert.ok(/Counted from the list kept from an earlier visit, as read at [^.]+\./.test(t), t);
  assert.ok(/Nothing new in Lab \(last [^;]+; counted from the list kept from an earlier visit, as read at [^)]+\)/.test(t), t);
  assert.ok(textOf(homeBell(b).line(A)).includes('counted from the list kept from an earlier visit'));
  // a list read this opening says nothing of age
  const now = bellModel({ now: NOW, looks: LOOKS, projects: [{ ...kept, kept: false }] });
  assert.ok(!/earlier visit/.test(sheetText(now)));
});

test('J14 (F2): an entry whose only new parts are commits rolled into an older step shows and sorts by its newest new event\'s time', () => {
  const b = bellModel({ now: NOW, looks: LOOKS, projects: projects() });
  const merge = b.groups[0].entries.find((x) => x.id === 'merge');
  assert.equal(merge.at, Date.parse('2026-12-10T16:00:00Z'), 'the rolled commit\'s time, never the step\'s 11:00 before the look');
  assert.deepEqual(b.groups[0].entries.map((x) => x.id), ['start', 'step', 'merge']);
  assert.ok(!sheetText(b).includes('11:00'), 'no time before the last look on an entry');
});

test('AC50: home carries the bell in its capsule, the welcome on a first open, ProjectLine\'s count in each WaitGroup; the page its bell, NewMark\'s count and dots', () => {
  const wait = { id: 'question:Q-1', project: A, kind: 'question', name: 'Question', title: 'Pick', holds_up: NR, due_at: '2026-12-10T15:00:00Z', rank: 1 };
  const homeOf = (b) => homeModel({ now: NOW, projects: [{ project: A, read: { ok: NOW, failed: null }, events: EVENTS }, { project: B, read: { ok: NOW, failed: null }, events: LAB }],
    waiting: [wait], bell: homeBell(b) });
  const b = bellModel({ now: NOW, looks: LOOKS, projects: projects() });
  const h = toHtml(homeNode(homeOf(b)));
  assert.ok(controlsOf(homeNode(homeOf(b))).some((c) => c.label === 'New since you last looked: 3' && c.role === 'link'));
  assert.ok(h.includes('class="tl-bdot"'));
  assert.ok(textOf(homeNode(homeOf(b))).includes('3 new since you looked'), 'ProjectLine reads the bell\'s count');
  const first = bellModel({ now: NOW, looks: {}, projects: projects() });
  const ft = textOf(homeNode(homeOf(first)));
  assert.ok(ft.includes('Welcome.') && !/new since you looked/.test(ft));
  // the page: no plan here, so NewMark's count heads the list on a line of its own
  const page = pageModel({ now: NOW, project: A, events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [], bell: b });
  const pt = textOf(pageNode(page));
  assert.ok(pt.includes('3 new since you looked'));
  assert.ok(toHtml(pageNode(page)).includes('aria-label="New since you last looked"'), 'each new row\'s dot');
  // the rows drawn new are the new steps (a session start among them: the bell and the list hold the same)
  const rows = drawnRows(page).filter((x) => x.marks.includes('new')).map((x) => x.event).sort();
  assert.deepEqual(rows, ['merge', 'start', 'step']);
  assert.ok(drawnRows(page).filter((x) => x.event && !x.marks.includes('new')).every((x) => !isNew(b, A, x.event)));
  const seen = pageModel({ now: NOW, project: A, events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [],
    bell: bellModel({ now: NOW, looks: { [A]: NOW, [B]: NOW }, projects: projects() }) });
  assert.ok(!textOf(pageNode(seen)).includes('new since you looked'));
  assert.equal(drawnRows(seen).filter((x) => x.marks.includes('new')).length, 0);
});

test('AC50, DOM: the bell opens its sheet from a project\'s page; Mark as seen writes the look and clears the dot; the close mark and scrim return; Escape closes', async () => {
  const dom = installDom(`#/t/p/${encodeURIComponent(A)}`);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?bell=${Date.now()}`);
    const store = memoryStore({ [LOOK_KEY]: LOOKS });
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
    assert.ok([A, B].every((p) => Date.parse(kept[p]) > Date.parse(LOOK)), `the moment of Mark as seen is kept on the device for each project counted: ${JSON.stringify(kept)}`);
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

test('L-0094 and one time per project, DOM: an unread project is named on the bell; Mark as seen keeps its earlier time; a store known unwritable says so before the tap', async () => {
  const dom = installDom(`#/t/p/${encodeURIComponent(A)}`);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?bell2=${Date.now()}`);
    const OLD = '2026-12-01T09:00:00Z';
    const world = () => ({ projects: [A, B], hasSheet: () => true, hasEvent: () => true,
      pages: { [A]: { events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], listAt: NOW }, [B]: { events: null, levels: [], files: {}, sessions: null, runsActive: null, listAt: null },
        // the portfolio's page as the desk builds it: marked as keeping no list
        'acme/portfolio': { events: null, levels: [], files: {}, sessions: [], runsActive: null, lists: false } },
      home: { now: NOW, openedAt: '2026-12-10T17:00:00Z', projects: [{ project: A, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null },
        { project: B, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null },
        { project: 'acme/portfolio', url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
    const store = memoryStore({ [LOOK_KEY]: { [A]: LOOK, [B]: OLD } });
    const tl = createTimeline(store, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const bell = dom.document.querySelector('[data-k="tl-bell"]');
    assert.equal(bell.getAttribute('aria-label'), 'New since you last looked: 3. Not counted yet: Lab. The portfolio isn’t counted: the desk keeps no list of its events');
    dom.location.hash = '#/t/bell';
    dom.document.querySelector('section.tl').replaceWith(tl.view(dom.location.hash, world()).node);
    const sheet = dom.document.querySelector('[data-k="tl-bell-sheet"]').textContent;
    assert.ok(sheet.includes('Not counted yet: Lab. Open a project to count it. The portfolio isn’t counted: the desk keeps no list of its events.') && !/Checking/.test(sheet));
    dom.document.querySelector('[data-k="tl-mark-seen"]').click();
    const kept = store.getJSON(LOOK_KEY, null);
    assert.equal(kept[B], OLD, 'Lab, not counted, keeps its earlier time');
    assert.equal(kept[A], NOW, 'Desk, counted, moves to its list\'s as-of time, the tap being later (R3-B1)');
    const redrawn = dom.document.querySelector('[data-k="tl-bell-sheet"]').textContent;
    assert.ok(redrawn.includes('Nothing since you looked') && redrawn.includes('Compared with your last look: Desk') && !/Nothing new/.test(redrawn), 'redrawn at once, never "Nothing new"');
    dom.location.hash = `#/t/p/${encodeURIComponent(A)}`;
    dom.document.querySelector('section.tl').replaceWith(tl.view(dom.location.hash, world()).node);
    assert.equal(dom.document.querySelector('[data-k="tl-bell"]').getAttribute('aria-label'), 'Nothing since you looked in Desk. Not counted yet: Lab. The portfolio isn’t counted: the desk keeps no list of its events');
    assert.equal(store.getJSON(LOOK_KEY, null)['acme/portfolio'], undefined, 'the portfolio, never counted, gets no time');
  } finally {
    dom.restore();
  }
  const dom2 = installDom('#/t/bell');
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?bell3=${Date.now()}`);
    const tl = createTimeline({ usable: false, getJSON: (k, fb) => fb, setJSON: () => false }, { fresh: true });
    const w = { projects: [A], hasSheet: () => true, hasEvent: () => true, pages: { [A]: { events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: A, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    dom2.document.body.append(tl.view(dom2.location.hash, w).node);
    assert.ok(dom2.document.querySelector('[data-k="tl-cant-keep"]'), 'said on load, before any tap');
    assert.ok(!dom2.document.querySelector('[data-k="tl-mark-seen"]'));
  } finally {
    dom2.restore();
  }
  // the portfolio is known by its page's flag (lists: false), never by a missing list time: a project with no page entry
  // at all reads as not counted yet, with how to count it (round 4)
  const dom3 = installDom('#/t/');
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?bell4=${Date.now()}`);
    const tl = createTimeline(memoryStore({ [LOOK_KEY]: { [A]: LOOK } }), { fresh: true });
    const w = { projects: [A, B], hasSheet: () => true, hasEvent: () => true, pages: { [A]: { events: EVENTS, levels: [], files: {}, sessions: [], runsActive: [], listAt: NOW, lists: true } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: A, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null },
        { project: B, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    dom3.document.body.append(tl.view(dom3.location.hash, w).node);
    assert.equal(dom3.document.querySelector('[data-k="tl-bell"]').getAttribute('aria-label'), 'New since you last looked: 3. Not counted yet: Lab');
  } finally {
    dom3.restore();
  }
  // where deskWorld builds the pages: lists: true for a connected project, false for the portfolio
  const { deskWorld } = await import(`../../src/public/timeline.js?bell5=${Date.now()}`);
  const NOWMS = Date.parse(NOW);
  const desk = { states: new Map([['Desk', { lastSuccessAt: NOWMS - 60000, failure: null }]]), openedAt: NOWMS - 30 * 60000,
    portfolio: () => ({ repo: 'acme/portfolio', lastSuccessAt: NOWMS - 60000, failure: null, headAt: NOW, tree: new Map(), history: new Map() }) };
  const wd = deskWorld([{ project: { name: 'Desk', repo: A, model: 'v3' }, model: null, snap: {} }], desk, NOWMS);
  assert.equal(wd.pages[A].lists, true);
  assert.equal(wd.pages['acme/portfolio'].lists, false);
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
  // Design 5: a fold holding a new row carries the new mark on its heading, so the count and the dots agree
  // beside the row's label, inside it, as on an event row's number: never a line of its own above "MILESTONE 2.1" (round 3)
  assert.match(pg.html, /<summary class="hd" aria-label="Milestone [^>]*, new"><span class="rb"[^>]*>.*?<\/span>(<span class="lv">|<span class="fa">)<span class="tl-newdot" role="img" aria-label="New since you last looked"><\/span>(Milestone | <span class="t">)<span class="code">/);
  assert.ok(!/<\/svg><\/span><span class="tl-newdot"/.test(pg.html), 'no dot as a flex item of its own in the wrapping heading row');
  assert.match(CSS, /\.tl-lv :is\(\.lv, \.fa\) > \.tl-newdot \{ display: inline-block;/);
  assert.ok(!/summary\.hd > \.tl-newdot/.test(CSS));
  const seen = viewOf({ ...c, kind: 'view', address: `#/t/p/${encodeURIComponent(p)}`, device: { last_look: new Date(ts[ts.length - 1] + 60000).toISOString() } });
  assert.ok(!seen.html.includes('tl-newdot'), 'no fold marked once nothing is new');
});

test('J14, two devices: each device keeps its own last looks; Mark as seen on one leaves the other\'s bell as it was', () => {
  const phone = memoryStore({ [LOOK_KEY]: LOOKS });
  const laptop = memoryStore({ [LOOK_KEY]: LOOKS });
  const bellOn = (store) => bellModel({ now: NOW, looks: readLook(store).looks, projects: projects() });
  assert.equal(bellOn(phone).total, 3);
  assert.equal(bellOn(laptop).total, 3);
  const r = markSeen(phone, NOW, bellOn(phone).counted, readLook(phone).looks);
  assert.equal(r.kept, true);
  assert.equal(bellOn(phone).total, 0, 'seen on the phone');
  assert.equal(bellOn(laptop).total, 3, 'the laptop still has its three new: the look is the device\'s own, never shared');
  assert.deepEqual(laptop.getJSON(LOOK_KEY, null), LOOKS);
  // a device with no look at all is a first open, whatever another device did
  assert.equal(bellOn(memoryStore()).first, true);
});

test('Design 1 and 6: the bell\'s dot is the ink dot, never the selection colour; a page still being read greys its count line', () => {
  assert.match(CSS, /\.tl-bdot \{[^}]*background: var\(--ink-dot\)/);
  assert.ok(!/\.tl-bdot \{[^}]*--accent-select/.test(CSS));
  assert.match(CSS, /\.tl-pp\.reading \.tl-list \.tl-newc \{ color: var\(--text-2\); \}/);
  assert.match(CSS, /\.tl-blgh > b \{[^}]*font-weight: 600/);
  // the group's count at the heading's 600 (v56's .bl-gh span b { font: inherit }), not b's bolder (900) (round 3)
  assert.match(CSS, /\.tl-blgh > span b \{ font: inherit; \}/);
  assert.match(CSS, /\.tl-blgh \{[^}]*font: 600 /);
});
