// The kinds' icons on a project's list (S-020 AC4, AC5; M7). The Builder's own tests. Every record here is MADE UP.
//  - each of the key's eleven kinds draws its own icon on its row, from the one source the map and the sheets draw from;
//    a kind outside them the plain document with its record's name; a session's start and handover their own marks;
//  - the icons are filled: no stylesheet empties them, and the core screens' `.ic` never reaches a row;
//  - EventWeight's sizes and StatusMark's round mark on the corner, which a routine commit does not wear.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, NR } from '../../src/lib/tl-page.js';
import { kindIcon } from '../../src/lib/tl-sheets.js';
import { textOf } from '../../src/lib/tl-shell.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const START = Date.parse('2026-12-01T12:00:00Z');
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/${over.kind || 'commit'}/${k}`, project: REPO, kind: 'commit', kind_name: null, title: `Event ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: iso(START + k * 60_000), recorded_at: iso(START + k * 60_000),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const page = (events, over = {}) => pageNode(pageModel({ now: NOW, project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], ...over }));
const all = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const cls = (x) => String((x.attrs && x.attrs.class) || '').split(' ');
const rowsOf = (tree) => new Map(all(tree, (x) => x.attrs['data-event'] && cls(x).includes('tl-ev')).map((x) => [x.attrs['data-event'], x]));
const markOf = (row) => row.children.find((c) => c.attrs && cls(c).includes('tl-ki'));
const svgOf = (mark) => mark.children.find((c) => c.tag === 'svg');
const pathOf = (svg) => svg.children.map((c) => c.attrs.d).join(' ');

const ELEVEN = ['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy', 'gate', 'decision', 'research', 'stop'];

test('AC4: each of the key\'s eleven kinds draws its own icon on its row, the same one the map and the sheets draw', () => {
  const events = ELEVEN.map((kind, k) => ev(k + 1, { kind }));
  const rows = rowsOf(page(events));
  assert.equal(rows.size, ELEVEN.length, 'one row each');
  const paths = events.map((e) => {
    const mark = markOf(rows.get(e.id));
    assert.ok(mark, `${e.kind}: an icon`);
    assert.equal(mark.attrs['aria-hidden'], 'true', `${e.kind}: its words say it, the icon says nothing`);
    assert.equal(pathOf(svgOf(mark)), pathOf(kindIcon(e.kind)), `${e.kind}: from the one source`);
    return pathOf(svgOf(mark));
  });
  assert.equal(new Set(paths).size, ELEVEN.length, 'no two kinds share an icon');
});

test('AC4: the icons are v56\'s own, path for path', () => {
  const v56 = readFileSync(new URL('../../docs/design/mockups/timeline-v56-craft.html', import.meta.url), 'utf8');
  const at = v56.indexOf('var V9K = ');
  const drawn = JSON.parse(v56.slice(at + 10, v56.indexOf('};\n', at) + 1));
  const NAME = { 'pull request': 'pr' };
  for (const kind of ELEVEN) assert.ok(drawn[NAME[kind] || kind].includes(`d="${pathOf(kindIcon(kind))}"`), kind);
});

test('AC4: a kind outside the eleven draws the plain document and its record\'s own name; a question and an answer the decision\'s', () => {
  const odd = ev(1, { kind: 'other', kind_name: 'An experiment is registered', state: 'unknown', state_word: 'Unknown' });
  const row = rowsOf(page([odd])).get(odd.id);
  assert.match(textOf(row), /An experiment is registered/);
  const doc = pathOf(svgOf(markOf(row)));
  assert.ok(!ELEVEN.some((k) => pathOf(kindIcon(k)) === doc), 'none of the eleven\'s');
  assert.equal(pathOf(kindIcon('a kind not known')), doc);
  for (const k of ['question', 'answer', 'ruling']) assert.equal(pathOf(kindIcon(k)), pathOf(kindIcon('decision')), k);
});

test('AC4, SessionItem: a session\'s start and its handover each draw their own mark, with no corner mark', () => {
  const session = { id: 'session_made_up', from: 'session lines' };
  const events = ['session start', 'handover'].map((kind, k) => ev(k + 1, { kind, session, reconstructed: true }));
  const rows = rowsOf(page(events));
  const [start, over] = events.map((e) => markOf(rows.get(e.id)));
  assert.equal(pathOf(svgOf(start)), 'M5.5 3.6v8.8L12.4 8z', 'a play mark');
  assert.equal(pathOf(svgOf(over)), 'M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10', 'an arrow to a bar');
  for (const m of [start, over]) assert.equal(m.children.length, 1, 'no corner mark');
  for (const e of events) assert.ok(cls(rows.get(e.id)).includes('session'), 'its ring\'s class');
});

test('EventWeight, AC5: a turning point\'s icon is larger and a merge\'s in full ink; the state\'s mark is on the corner, never on a commit', () => {
  const kinds = { stop: true, decision: true, gate: true, merge: true, review: false, research: false, branch: false, commit: false };
  const events = Object.keys(kinds).map((kind, k) => ev(k + 1, { kind }));
  const rows = rowsOf(page(events));
  for (const e of events) {
    const m = markOf(rows.get(e.id));
    assert.equal(cls(m).includes('turn'), kinds[e.kind], `${e.kind}: larger`);
    assert.equal(cls(m).includes('main'), e.kind === 'merge', `${e.kind}: in full ink`);
    assert.equal(all(m, (x) => cls(x).includes('mk')).length, e.kind === 'commit' ? 0 : 1, `${e.kind}: its corner`);
  }
  const TONES = [['passed', 'ok'], ['failed', 'bad'], ['waiting on you', 'wait'], ['running', 'moving'], ['unknown', null], ['other', null]];
  const states = TONES.map(([state], k) => ev(k + 1, { kind: 'review', state, state_word: state }));
  const drawn = rowsOf(page(states));
  TONES.forEach(([state, tone], k) => {
    const m = markOf(drawn.get(states[k].id));
    assert.deepEqual(all(m, (x) => cls(x).includes('mk')).map((x) => cls(x)[1]), tone ? [tone] : [], state);
    assert.equal(cls(m).includes('turn'), state === 'waiting on you', `${state}: what waits on the owner is a turning point`);
  });
});

test('RolledUp: each rolled-up step draws its kind\'s icon too', () => {
  const host = ev(9, { kind: 'review' });
  const steps = [ev(1, { rolls_into: host.id }), ev(2, { kind: 'check', rolls_into: host.id })];
  const items = all(page([host, ...steps], { view: { rolls: new Map([[host.id, 1]]) } }), (x) => cls(x).includes('rolled'));
  assert.deepEqual(items.map((x) => x.attrs['data-event']).sort(), steps.map((e) => e.id).sort());
  for (const li of items) {
    const e = steps.find((x) => x.id === li.attrs['data-event']);
    assert.equal(pathOf(svgOf(markOf(li))), pathOf(kindIcon(e.kind)), e.kind);
  }
});

test('the icons are filled: each says so itself, and no stylesheet rule empties one', () => {
  for (const kind of [...ELEVEN, 'session start', 'other']) {
    const svg = kindIcon(kind);
    assert.equal(svg.attrs.fill, 'currentColor', `${kind}: filled`);
    assert.equal(svg.attrs.stroke, 'none', `${kind}: no stroke taken from what holds it`);
  }
  // the core screens' `.ic { fill: none }` reaches only that class, so no list row wears it
  const row = rowsOf(page([ev(1, { kind: 'gate' })])).values().next().value;
  assert.equal(all(row, (x) => cls(x).includes('ic')).length, 0, 'a row holds no .ic');
  for (const f of ['style.css', 'sandbox.css', 'timeline.css']) {
    const css = readFileSync(new URL(`../../src/public/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/(^|[;\s])(fill|stroke)\s*:/.test(body)) continue;
      for (const s of sel.split(',')) {
        // it can reach a row's icon only where every class it names is one the icon or what holds it wears
        const worn = ['tl-page', 'tl', 'tl-pp', 'reading', 'tl-list', 'tl-lv', 'tl-ev', 'session', 'is-centre', 'rolled', 'routine', 'tl-rolls', 'tl-ki', 'ki', 'turn', 'main'];
        const last = s.trim().split(/[\s>+~]+/).pop();
        const reaches = [...s.matchAll(/\.([\w-]+)/g)].every(([, c]) => worn.includes(c)) && (/\.(tl-ki|ki)\b/.test(last) || /^(\*|svg|path|i)\b/.test(last));
        assert.ok(!reaches, `${f}: "${s.trim()}" would set a row icon's fill or stroke`);
      }
    }
  }
});
