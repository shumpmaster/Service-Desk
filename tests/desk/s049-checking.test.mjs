// S-049, step 0: at a second opening the runs at work are asked for a minute later than the list is read. A milestone with
// no work gave "Checking" for all of that minute, after the page's grey had gone. Its words follow the list's own reads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const FILES = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build\n- Ship it (M2) · done when it ships · phase: Build\n\n## 4. Next\n' };
const EVENTS = [{ id: `${REPO}/commit/${'1'.repeat(40)}`, project: REPO, kind: 'commit', title: 'Commit 1', plain_title: NR, outcome: NR, state: 'done', state_word: 'Done', writer: 'agent builder',
  occurred_at: '2026-12-09T12:00:00Z', recorded_at: '2026-12-09T12:00:00Z', milestones: ['M1'], number: null, source: `https://github.com/${REPO}/commit/1`, links: [], follows: [], rolls_into: null, waits_on_owner: false }];
const LEVELS = []; numberEvents(EVENTS, () => FILES, () => [], LEVELS);
const page = (over) => pageNode(pageModel({ now: NOW, project: REPO, events: EVENTS, levels: LEVELS, files: FILES, sessions: [], runsActive: null, read: { ok: NOW, failed: null }, waiting: [], ...over }));
const find = (node, f) => { if (!node || typeof node === 'string') return null; if (f(node)) return node; for (const c of node.children || []) { const x = find(c, f); if (x) return x; } return null; };
const milestone = (p) => textOf(find(p, (x) => x.attrs && x.attrs['data-row'] === '3.2'));

test('with the list read and only the runs at work unread, a milestone with no work says so; Now and At work now go on saying what is unread', () => {
  const p = page({});
  assert.match(milestone(p), /Not begun/);
  assert.doesNotMatch(milestone(p), /Checking/);
  assert.match(textOf(find(p, (x) => x.attrs && x.attrs['data-k'] === 'tl-now')), /Checking for anything newer/);
  assert.match(textOf(find(p, (x) => x.attrs && x.attrs['data-k'] === 'tl-at-work')), /Checking Desk…/);
});

test('while a part of the list is unread, or the page is greyed for its check, that milestone gives no state', () => {
  for (const [why, over] of Object.entries({ 'the plan': { unreadParts: { plan: true } }, 'the records': { unreadParts: { records: true } }, 'the branches': { unreadParts: { branches: true } },
    'the desk\'s own read': { unfinished: true }, 'a ready-made list not confirmed': { asOf: { at: NOW } }, 'the same, every other part read': { asOf: { at: NOW }, runsActive: [] } })) {
    assert.doesNotMatch(milestone(page(over)), /Not begun|No events yet/i, why);
  }
});
