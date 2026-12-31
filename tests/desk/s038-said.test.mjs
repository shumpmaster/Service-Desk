// S-038 AC3, AC4 (the Design reading of 2026-12-30): what the full check put right is said at the foot of the map card, in a status
// the page already holds; a card's heading loses its grey with its pull request's own row; and a row still being checked says so to a
// screen reader. Drawn from the page's own model, on made-up steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';

const REPO = 'shumpmaster/Service-Desk'; const URL_ = `https://github.com/${REPO}`; const NR = 'not recorded'; const NOW = '2026-12-30T12:00:00Z';
const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const ev = (kind, k, o = {}) => ({ id: `${REPO}/${kind}/${k}`, project: REPO, kind, state: 'done', state_word: 'done', title: `Work ${k}`, plain_title: NR, outcome: NR, writer: 'GitHub', who: NR, source: `${URL_}/x/${k}`, links: [],
  occurred_at: new Date(Date.parse('2026-12-28T00:00:00Z') + k * 3_600_000).toISOString(), recorded_at: null, number: String(k), milestones: [], waits_on_owner: false, ...o });
const pull = (k) => `${URL_}/pull/${k}`;
const PULL = ev('pull request', 3, { source: pull(9), title: 'The pull request' }); const BRANCH = ev('branch', 2, { links: [pull(9)] }); const LATER = ev('branch', 4, { links: [pull(9)] }); const ALONE = ev('commit', 1);
const GREY = { at: '2026-12-30T08:00:00Z', cant: false };
const model = (o = {}) => pageModel({ now: NOW, project: REPO, events: [ALONE, BRANCH, PULL, LATER], levels: [], files: {}, sessions: [], runsActive: [], offMain: [], read: { ok: NOW, failed: null }, projects: [], waiting: [], ...o });
const half = (ok, o = {}) => model({ asOf: GREY, early: { ok: new Set(ok.map((e) => e.id)), from: '2026-12-16T00:00:00Z' }, ...o });
const all = (x, f, out = []) => { if (x && typeof x === 'object') { if (f(x)) out.push(x); for (const c of x.children || []) all(c, f, out); } return out; };
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k; const has = (c) => (x) => x.attrs && String(x.attrs.class || '').split(/\s+/).includes(c);
const page = (m) => all(pageNode(m), () => true)[0];

test('S-038 AC4: how many steps were put right is said in the map card, right under its line, in a status that was there before the words', () => {
  const states = [['nothing read yet', model({ events: null, unreadParts: { main: true } })], ['half checked', half([PULL])], ['all checked, nothing wrong', model()], ['two put right', model({ putRight: 2 })], ['the same, folded', model({ putRight: 2, view: { open: new Set(), pages: 1, map: { folded: true } } })]];
  for (const [what, m] of states) {
    const drawn = page(m); const said = all(drawn, byK('tl-put-right')); assert.equal(said.length, 1, `${what}: one status`); assert.equal(said[0].attrs.role, 'status', what);
    const card = all(drawn, byK('tl-map'))[0]; const at = card.children.indexOf(said[0]); assert.ok(at > 0 && has('tl-mrow')(card.children[at - 1]), `${what}: under the row at the card's foot`);
    assert.equal(textOf(said[0]).trim(), m.putRight ? '2 steps were put right after the full check.' : '', what);
  }
  // the row is 44 high, its one line 18 in the middle of it, and the card's handle starts 9 under the row: 16 px of words pulled up by 12 and by 4 add nothing
  assert.match(CSS, /\n\.tl-mc > \.tl-put:not\(:empty\) \{ position: relative; margin: -12px 52px -4px var\(--space-16\);[^}]*font: 600 12px\/16px/, 'the card is no taller for them, so Now stays where it is');
  assert.match(CSS, /:has\(\+ \.tl-put:not\(:empty\)\) > a\.tl-sum \{ padding: 13px 0; \}/, 'and a line that wraps keeps clear of them');
  const rule = (sel) => { const at = CSS.indexOf(`\n${sel} {`); assert.ok(at >= 0, sel); return CSS.slice(at, CSS.indexOf('}', at)); };
  assert.match(rule('.tl-pstate.tl-put:empty'), /margin: 0/, 'empty it takes no room'); assert.doesNotMatch(CSS, /\.tl-put[^{]*\{[^}]*display: none/, 'and is never taken out of what a screen reader holds');
});

test('S-038 AC4: a page with no map says it above the list; the pull requests that can’t be read and the steps put right are both said', () => {
  const none = page({ ...model({ putRight: 1 }), mapless: true }); const kids = none.children; const at = kids.findIndex(byK('tl-put-right'));
  assert.ok(at >= 0 && at < kids.findIndex(byK('tl-list')), 'above the list'); assert.match(textOf(kids[at]), /^1 step was put right after the full check\.$/);
  for (const mapless of [false, true]) {
    const words = textOf(page({ ...model({ putRight: 1, pullsFailed: NOW }), mapless }));
    assert.match(words, /1 step was put right after the full check\./); assert.match(words, /Can.t read Service-Desk.s pull requests/);
  }
});

test('S-038 AC3: a card’s heading loses its grey with its pull request’s own row, wherever that stands in the card', () => {
  const heading = (m) => all(page(m), has('tl-chd')); const ck = (ok) => { const l = heading(half(ok)); assert.equal(l.length, 1, 'the setting: one card'); return has('ck')(l[0]); };
  const first = heading(half([]))[0].attrs['data-k'].slice('tl-chd '.length); assert.notEqual(first, PULL.id, 'the setting: another row stands first'); const top = [BRANCH, LATER].find((e) => e.id === first);
  assert.equal(ck([PULL]), true, 'its pull request’s row is checked, the first one isn’t'); assert.equal(ck([top]), false, 'the first row is checked, its pull request’s isn’t');
});

test('S-038 AC3: a card without its pull request’s row, which was renamed since: the heading waits for that row, though every row under it is checked', () => {
  const between = ev('commit', 5); const apart = ev('pull request', 6, { source: pull(9), title: 'The new name' }); const events = [ALONE, BRANCH, LATER, between, apart];
  const heading = (ok) => { const m = half(ok, { events }); const l = all(page(m), has('tl-chd')); assert.equal(l.length, 1, 'the setting: one card with a heading'); assert.match(l[0].attrs['aria-label'], /The new name/, 'the setting: its title is the pull request’s'); assert.ok(![BRANCH, LATER].every((e) => e.id !== l[0].attrs['data-k'].slice('tl-chd '.length)), 'the setting: the card is the other rows’'); return has('ck')(l[0]); };
  assert.equal(heading([BRANCH, LATER, between]), false, 'its rows are checked, its title isn’t'); assert.equal(heading([apart]), true, 'the pull request’s own row is checked, on its own further on'); assert.equal(heading([BRANCH, LATER, between, apart]), true);
});

test('S-038 AC3: a card whose pull request the list doesn’t hold: the heading says its number alone and stays grey, though every row is checked', () => {
  const events = [ALONE, BRANCH, LATER]; const head = (m) => { const l = all(page(m), has('tl-chd')); assert.equal(l.length, 1); return l[0]; };
  for (const ok of [[BRANCH], [LATER], events]) { const h = head(half(ok, { events })); assert.equal(textOf(h).replace(/\s+/g, ''), 'Pullrequest#9'); assert.equal(has('ck')(h), false, `with ${ok.map((e) => e.number)} checked`); }
});

test('S-038 AC3: whichever of a card’s rows are checked, its heading is never shown checked before its pull request’s row, nor later', () => {
  const card = [PULL, BRANCH, LATER]; const grey = (m, e) => all(page(m), (x) => x.attrs && x.attrs['data-event'] === e.id && has('tl-ev')(x)).some((r) => all(r, (x) => x.attrs && x.attrs['aria-describedby']).length > 0); const seen = new Set();
  for (let bits = 0; bits < 8; bits += 1) {
    const m = half(card.filter((_, i) => bits & (1 << i))); const [h, ...more] = all(page(m), has('tl-chd')); assert.ok(h && !more.length, 'the setting: one card');
    const shown = has('ck')(h); assert.equal(shown, !grey(m, PULL), `with ${card.filter((_, i) => bits & (1 << i)).map((e) => e.number)} checked`); seen.add(shown);
  }
  assert.equal(seen.size, 2);
});

test('S-038 AC3: while the list is half checked, a row that isn’t says so to a screen reader; a checked one doesn’t, and none does before or after', () => {
  const rows = (m) => new Map(all(page(m), (x) => x.attrs && x.attrs['data-event'] && has('tl-ev')(x)).map((r) => [r.attrs['data-event'], all(r, (x) => x.attrs && x.attrs['aria-describedby'])]));
  const m = half([PULL, ALONE]); const r = rows(m); assert.equal(r.size, 4);
  for (const [id, l] of r) assert.equal(l.length, [PULL.id, ALONE.id].includes(id) ? 0 : 1, id);
  const link = r.get(BRANCH.id)[0]; assert.equal(link.tag, 'a', 'on the link a screen reader stops at');
  const said = all(page(m), (x) => x.attrs && x.attrs.id === link.attrs['aria-describedby']); assert.equal(said.length, 1); assert.deepEqual(said[0].children, ['Still being checked']); assert.equal(said[0].attrs.hidden, true, 'never on the screen');
  assert.ok(!all(page(m), has('tl-ev')).some((x) => all(x, (y) => y === said[0]).length || /Still being checked/.test(textOf(x))), 'no words inside a row');
  for (const whole of [model({ asOf: GREY }), model()]) { assert.ok([...rows(whole).values()].every((l) => l.length === 0)); assert.equal(all(page(whole), byK('tl-unchecked')).length, 0); }
});
