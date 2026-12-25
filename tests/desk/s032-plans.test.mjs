// S-032: while a greyed list's records come in, each piece hands the page its files anew. Of them the list and its map
// read only the plans: with the same plans they are kept, and with any plan changed they are made again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listParts, pageModel } from '../../src/lib/tl-page.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-10T18:00:00Z';
const [P1, P2] = ['docs/projects/P-001.md', 'docs/projects/P-002.md'];
const plan = (name, m) => `# ${name}\n\n## 3. The plan\n- ${name} (${m}) · done when it is · phase: Build\n\n## 4. Next\n`;
const FILES = { [P1]: plan('Shape it', 'M1'), 'intake/later-work.md': '# Later\n' };
const EVENTS = Array.from({ length: 40 }, (_, k) => {
  const at = new Date(Date.parse('2026-12-01T12:00:00Z') + k * 600_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR, outcome: NR, state: 'done', state_word: 'Done',
    who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true, piece: NR, milestones: ['M1'], session: NR, number: null,
    source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null };
});
const LEVELS = [];
numberEvents(EVENTS, () => FILES, () => [], LEVELS);
const SESSIONS = [];
/** The page's input over an events list of its own, so that no test meets another's kept rows. */
const page = () => {
  const events = [...EVENTS];
  return (files, over = {}) => ({ now: NOW, project: REPO, events, levels: LEVELS, files, sessions: SESSIONS, runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
};
const names = (lp) => [...lp.plans.values()].map((p) => p.name);

test('files handed in anew with the same plans keep the list and its map, whatever record joined them', () => {
  const at = page();
  const [a, b] = [at({ ...FILES }), at({ 'queue/P-001-other-1.md': '# A card\n', ...FILES, 'intake/later-work.md': '# Later\n- more\n', 'docs/briefs/a.md': 'x' })];
  const [x, y] = [pageModel(a), pageModel(b)];
  assert.ok(y.tree === x.tree, 'the same list');
  assert.ok(y.mm.base === x.mm.base, 'and the same map');
  assert.ok(y.files === b.files, 'and what else the page draws has the files as they are now');
});

test('a plan changed, added, removed or renamed makes the list again', () => {
  const at = page();
  let was = listParts(at({ ...FILES }));
  const next = (files, want) => { const lp = listParts(at(files)); assert.ok(lp !== was && lp.tree !== was.tree, `${want}: made again`); assert.deepEqual(names(lp), want); was = lp; };
  next({ ...FILES, [P1]: plan('Shape it well', 'M1') }, ['Shape it well']);
  next({ ...FILES, [P2]: plan('Ship it', 'M2') }, ['Shape it', 'Ship it']);
  next({ ...FILES }, ['Shape it']);
  next({ [P2]: FILES[P1] }, ['Shape it']);
  next({}, []);
});

test('a plan changed in place is seen in the next files handed in, as it was before', () => {
  const at = page();
  const files = { ...FILES };
  const lp = listParts(at(files));
  files[P1] = plan('Shape it well', 'M1');
  assert.deepEqual(names(listParts(at({ ...files }))), ['Shape it well'], 'never taken for the same by comparing the changed files with themselves');
  assert.deepEqual(names(lp), ['Shape it']);
});

test('levels, sessions and events are compared as before: another of any makes the list again', () => {
  const at = page();
  const a = listParts(at(FILES));
  assert.ok(listParts(at(FILES)) === a);
  const b = listParts(at({ ...FILES }, { levels: [...LEVELS] }));
  assert.ok(b !== a);
  const c = listParts(at({ ...FILES }, { levels: b.levelsIn, sessions: [] }));
  assert.ok(c !== b);
  assert.ok(listParts({ ...at({ ...FILES }), events: [...EVENTS] }) !== c);
});
