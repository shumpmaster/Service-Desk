// S-049 AC4 to AC10, in the page's own drawing: what a folded part's line says, how its control is named, that a phase
// folds, and what is kept of the owner's folds, by which name, and when it is forgotten.
// join-test: S-049/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { pageModel, pageNode, foldBarNode, partId, PAGE_SIZE } from '../../src/lib/tl-page.js';
import { memoryStore, keptFolds, changeFolds, FOLDS_KEY } from '../../src/lib/tl-place.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-10T18:00:00Z';
const FILES = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Build · reached: 2026-12-02\n- Build it (M2) · done when it is · phase: Build\n- Ship it (M3) · done when it ships · phase: Build\n\n## 4. Next\n' };
const ev = (k, over = {}) => {
  const at = new Date(Date.parse('2026-11-28T12:00:00Z') + k * 3_600_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
    outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true,
    piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
    waits_on_owner: false, follows: [], rolls_into: null, ...over };
};
const EVENTS = [...Array.from({ length: 60 }, (_, k) => ev(k + 1, { milestones: ['M1'] })), ...Array.from({ length: 60 }, (_, k) => ev(100 + k, { milestones: ['M2'] }))];
const model = (over = {}) => {
  const events = EVENTS.map((e) => ({ ...e }));
  const levels = [];
  numberEvents(events, () => FILES, () => [], levels);
  return pageModel({ project: REPO, now: NOW, tz: 'UTC', state: 'ok', events, levels, files: FILES, sessions: [], runsActive: [], bell: null, ...over });
};
const all = (node, ok, out = []) => {
  if (!node || typeof node !== 'object') return out;
  if (node.attrs && ok(node.attrs, node)) out.push(node);
  for (const c of node.children || []) all(c, ok, out);
  return out;
};
const part = (m, num) => all(pageNode(m), (a) => a['data-row'] === num && /^tl-lv/.test(a.class))[0];
const folds = (o) => ({ view: { folds: new Map(Object.entries(o)), late: new Set() } });

test('AC5, AC9: a folded milestone says its number, name, state, count and days, and its one control says the same', () => {
  const l = part(model(folds({ M1: false })), '3.1');
  assert.match(l.attrs.class, /\bfd\b/);
  const runs = all(l, (a) => ['fa', 'fb'].includes(a.class)).map(textOf);
  assert.equal(runs[0].trim(), '3.1 Shape it');
  assert.equal(runs[1], 'Reached 60 events 28 Nov to 1 Dec', 'the points between them are drawn, not said');
  const names = all(l, (a) => a['aria-label'] && a.class === 'hd');
  assert.deepEqual(names.map((x) => x.attrs['aria-label']), ['Milestone 3.1, Shape it, Reached, 60 events, 28 Nov to 1 Dec']);
  assert.match(textOf(part(model(folds({ M2: false })), '3.2')), /In progress 60 events/);
  assert.match(textOf(part(model(), '3.3')), /Not begun No events yet/);
});

test('AC5: while the page is checked a folded line says no state, and before the whole list is in no days', () => {
  const asked = { asOf: { at: '2026-12-10T17:00:00Z' }, ...folds({ M1: false }) };
  const under = (p) => all(p, (a) => a.class === 'fb gh').flatMap((x) => all(x, (y) => y['data-w'])).map((y) => y.attrs['data-w']).join(' ');
  // a state that comes with the list while the page is greyed has not been said, so it makes no line higher yet (S-032 AC5)
  part(model({ files: {}, ...folds({ M1: false }) }), '3.1');
  assert.ok(!/Reached/.test(under(part(model(asked), '3.1'))));
  part(model(folds({ M1: false })), '3.1');
  const line = part(model(asked), '3.1');
  const grey = all(line, (a) => a.class === 'fb').map(textOf).join();
  assert.equal(grey, '60 events 28 Nov to 1 Dec');
  assert.ok(!/Reached/.test(all(line, (a) => a['aria-label'])[0].attrs['aria-label']), 'nor is it said');
  // the line keeps its height: the words it has when it isn't checked stand in the same place, drawn by the stylesheet alone and hidden, so nothing reads them
  const unseen = all(line, (a) => a.class === 'fb gh');
  assert.deepEqual(unseen.map((x) => [textOf(x), all(x, (y) => y['data-w']).map((y) => y.attrs['data-w']).join(' ')]), [['', textOf(all(part(model(folds({ M1: false })), '3.1'), (a) => a.class === 'fb')[0])]]);
  assert.equal(all(part(model(folds({ M1: false })), '3.1'), (a) => a.class === 'fb gh').length, 0);
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-lv \.gh \{ visibility: hidden; \}/);
  assert.match(css, /\.tl-lv \.fw > \* \{ grid-area: 1 \/ 1; \}/);
  const head = textOf(part(model({ more: true, ...folds({ M1: false }) }), '3.1'));
  assert.ok(!/Nov|Dec/.test(head), head);
});

test('AC4: a phase folds: one button, no rows, its count in milestones; what is folded in it is as it was left', () => {
  const open = part(model(), '3');
  assert.deepEqual(all(open, (a) => a['data-fold-phase']).map((b) => [b.tag, b.attrs['aria-expanded']]), [['button', 'true']]);
  const shut = part(model(folds({ 'phase Build': false, M1: true })), '3');
  assert.deepEqual(all(shut, (a) => a['data-fold-phase']).map((b) => b.attrs['aria-expanded']), ['false']);
  assert.equal(all(shut, (a) => a['data-event'] || /^3\./.test(a['data-row'] || '')).length, 0, 'nothing of it is drawn');
  assert.match(all(shut, (a) => a['data-fold-phase'])[0].attrs['aria-label'], /^Phase 3, Build, 3 milestones, 28 Nov to/);
  assert.equal(part(model(folds({ 'phase Build': true, M1: true })), '3.1').attrs.open, true);
});

test('AC5: a folded line counts the things that wait, not the steps: one commit that filed three questions says three', () => {
  const [a, b] = [EVENTS[3], EVENTS[7]];
  const w = (n, e) => ({ id: `Q-${n}`, project: REPO, kind: 'question', title: `Question ${n}`, state: 'waiting on you', source: 'u', event: e.id, since: NOW, holds_up: NR });
  const says = (waiting) => textOf(part(model({ waiting, ...folds({ M1: false, M2: false }) }), '3.1'));
  assert.match(says([w(1, a), w(2, a), w(3, a), w(4, b)]), /4 wait on you/);
  assert.match(says([w(1, a)]), /1 waits on you/);
  assert.match(says([]), /^(?!.*on you)/);
});

test('AC7: a fold goes with the part\'s own id, whatever its number is now; the page\'s own opening for a visit is over it', () => {
  const m = model(folds({ M2: false }));
  assert.equal(part(m, '3.2').attrs.open, false);
  assert.deepEqual(m.levels.map(partId), ['phase Build', 'M1', 'M2', 'M3']);
  const v = folds({ M1: false }).view;
  assert.equal(part(model({ view: { ...v, over: new Set(['3.1']), near: EVENTS[5].id } }), '3.1').attrs.open, true, 'opened for this visit');
  const next = model({ view: { ...v, over: new Set(['3.1']) }, event: EVENTS[80].id });
  assert.deepEqual(['3.1', '3.2'].map((x) => part(next, x).attrs.open), [true, true], 'and it stays open when another address is opened');
  assert.equal(part(model({ ...folds({ M1: false }), event: EVENTS[80].id }), '3.1').attrs.open, false, 'folded where nothing opened it');
});

test('AC5: "Gate passed" stands on the phases before the one the project is in, and on no other', () => {
  const files = { 'docs/projects/P-001.md': FILES['docs/projects/P-001.md'].replace('phase: Build', 'phase: Discovery') };
  const events = EVENTS.map((e) => ({ ...e }));
  const levels = [];
  numberEvents(events, () => files, () => [], levels);
  const shut = folds({ 'phase Discovery': false, 'phase Build': false });
  const m = model({ events, levels, files, ...shut });
  const says = ['1', '3'].map((x) => all(part(m, x), (y) => y['data-fold-phase'])[0].attrs['aria-label']);
  assert.match(says[0], /^Phase 1, Discovery, Gate passed, 1 milestone, /);
  assert.doesNotMatch(says[1], /Gate passed|Reached/);
});

test('AC6: a step drawn before a part was opened is still drawn after it, though the newest page alone would not reach it', () => {
  const at = (s) => ({ occurred_at: s, recorded_at: s });
  const events = [ev(500, at('2026-11-20T12:00:00Z')), ...Array.from({ length: 30 }, (_, k) => ev(k + 1, { milestones: ['M1'] })), ev(600, at('2026-12-09T12:00:00Z'))];
  const levels = [];
  numberEvents(events, () => FILES, () => [], levels);
  const has = (m) => all(pageNode(m), (a) => a['data-event'] === events[0].id).length;
  const shut = model({ events, levels, ...folds({ M1: false }) });
  assert.equal(has(shut), 1, 'the setting: drawn while the part is folded');
  const view = { ...folds({ M1: true }).view, hold: { from: Infinity, to: Infinity, folds: [], ids: new Set([events[0].id, events.at(-1).id]) } };
  const m = model({ events, levels, view });
  assert.equal(has(m), 1);
  assert.ok(!m.window.hidden.some((x) => x.row.event.id === events[0].id), 'nor is it counted among those not shown');
});

test('AC10: a part kept open from an earlier opening has its own rows only once the whole list is in', () => {
  const f = folds({ M1: true }).view;
  const rows = (m) => all(part(m, '3.1'), (a) => a['data-event']).length;
  const first = model({ view: { ...f, late: new Set(['M1']) } });
  assert.equal(part(first, '3.1').attrs.open, true);
  assert.equal(first.late, true);
  assert.equal(rows(first), 0);
  const then = model({ view: f });
  assert.equal(then.late, false);
  assert.equal(rows(then), Math.min(PAGE_SIZE, 60));
});

test('AC7, J2: kept for each project; two tabs\' folds both stand, the later wins for one part; no room to keep them stops nothing', () => {
  const store = memoryStore();
  changeFolds(store, REPO, (o) => { o.M1 = true; });
  changeFolds(store, 'acme/Other', (o) => { o.M1 = false; });
  changeFolds(store, REPO, (o) => { o.M2 = false; });
  changeFolds(store, REPO, (o) => { o.M1 = false; });
  assert.deepEqual(keptFolds(store), { [REPO]: { M1: false, M2: false }, 'acme/Other': { M1: false } });
  for (const bad of ['x', [], 3]) assert.deepEqual(keptFolds(memoryStore({ [FOLDS_KEY]: bad })), {});
  assert.doesNotThrow(() => changeFolds({ getJSON: () => null, setJSON: () => { throw new Error('full'); } }, REPO, (o) => { o.M1 = true; }));
});

test('AC7, J2: a tab with an older list leaves a fold that another tab kept since; one it knew whose part is gone is forgotten, and a reading with no parts forgets none', async () => {
  const address = addressOf(place('project', { project: REPO }));
  const dom = installDom(address);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?folds=${Date.now()}`);
    const store = memoryStore();
    const draw = (tl, files) => {
      const events = EVENTS.map((e) => ({ ...e }));
      const levels = [];
      numberEvents(events, () => files, () => [], levels);
      tl.view(address, { projects: [REPO], pages: { [REPO]: { events, levels, files, sessions: [], runsActive: [] } },
        home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } });
    };
    changeFolds(store, REPO, (o) => { o.M1 = true; o.M3 = false; });
    const older = createTimeline(store, { fresh: true });
    draw(older, FILES);
    changeFolds(store, REPO, (o) => { o.M9 = false; }); // the newer tab's
    draw(older, FILES);
    assert.deepEqual(keptFolds(store)[REPO], { M1: true, M3: false, M9: false });
    draw(older, {});
    assert.deepEqual(keptFolds(store)[REPO], { M1: true, M3: false, M9: false }, 'a reading with no parts');
    draw(older, Object.fromEntries(Object.entries(FILES).map(([k, v]) => [k, v.replace(/- Ship it.*\n/, '')])));
    assert.deepEqual(keptFolds(store)[REPO], { M1: true, M9: false }, 'M3 is gone');
  } finally {
    dom.restore();
  }
});

test('AC4, AC9: the bar names the milestone, with one button; with none it is an empty mark, out of sight', () => {
  const m = model();
  const bar = foldBarNode(m, '3.2');
  assert.equal(textOf(bar), '3.2 Build it Fold');
  assert.deepEqual(all(bar, (a) => a['data-fold-bar']).map((b) => b.attrs['aria-label']), ['Fold milestone 3.2, Build it']);
  assert.match(foldBarNode(m, null).attrs.class, /\boff\b/);
});
