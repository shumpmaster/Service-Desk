// S-034 AC4 and J2: how long a pull request has waited, counted from its last move to ready, read from GitHub's own list
// of its events. Every pull request, not only a release. The real desk page and server on a stand-in GitHub, a clock the
// check moves, and no browser. Check author, from the frozen spec, before any work exists. Red today: every wait counts
// from the opening, and the desk never asks for a pull request's events.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deskWith, at628, show, ready, drafted, other, ORDINARY, OPENED, READY, NOW, HOUR, MIN, SD, PROJECT, since, lineOf, waited } from './s034-lib.mjs';

const A = NOW - 20 * HOUR; // the opening of each made-up one
const only = async (o, x = {}) => { const d = await deskWith({ pulls: [[830, ...[].concat(o).map((s) => show(830, { opened: A, ref: ORDINARY, ...s }))]], ...x }); return d; };
const never = (d, o = A) => { const t = d.words(); for (const m of t.matchAll(/waiting (?=\d)[^·]{0,22}/g)) { const w = waited(m[0]); assert.ok(w === null || Math.abs(w - (Date.now() - o) / MIN) > 60, `the opening time stands on the screen: "${m[0]}"`); } };

// join-test: S-034/J2
test('J2: #628, opened at 05:02 and marked ready at 14:05, has waited 5 minutes at 14:10, on GitHub\'s own events', async () => {
  const d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready')]] }); const r = await d.row(628); assert.ok(since(r, READY), lineOf(r));
  assert.match(await d.see('#/t/'), /8 things need you/);
});
test('AC4: the same on an ordinary branch, and on home when it is the only thing waiting', async () => {
  const d = await deskWith({ at: READY + 5 * MIN, quiet: true, pulls: [[628, at628('ready', { ref: ORDINARY })]] }); const r = await d.row(628); assert.ok(since(r, READY), lineOf(r)); const home = await d.see('#/t/'); assert.ok(Math.abs(waited(home) - 6) <= 3, home); never(d, OPENED);
});
test('AC4: never a draft: it counts from its opening', async () => { const d = await only({}); assert.ok(since(await d.row(830), A), lineOf(await d.row(830))); });
test('AC4: several moves to ready: the last one counts, whatever came after it that is no move', async () => {
  const d = await only({ updated: NOW - 2 * HOUR, events: [ready(A + HOUR), drafted(A + 2 * HOUR), ready(A + 5 * HOUR), drafted(A + 6 * HOUR), ready(NOW - 3 * HOUR), ...other(9, NOW - 2 * HOUR)] }); assert.ok(since(await d.row(830), NOW - 3 * HOUR), lineOf(await d.row(830)));
});
test('J2: the core screens keep the opening time', async () => { const d = await only({ events: [ready(NOW - 2 * HOUR)], updated: NOW - 2 * HOUR }); assert.match((await d.board()).card(830) || 'no card', /#830.* 20 h/); });

// GitHub's pages: the desk reads the first and the last, two requests at most, and never guesses past a page it skipped.
const PAGES = {
  'one page, and nothing after it': { events: [...other(90, A + HOUR), ready(NOW - 4 * HOUR)], at: NOW - 4 * HOUR },
  'two pages, the move on the first: nothing was skipped': { events: [...other(50, A + HOUR), ready(NOW - 4 * HOUR), ...other(100, NOW - HOUR)], at: NOW - 4 * HOUR },
  'three pages, the move on the last': { events: [...other(20, A + HOUR), ready(A + 2 * HOUR), ...other(210, NOW - 5 * HOUR), ready(NOW - 4 * HOUR), ...other(10, NOW - HOUR)], at: NOW - 4 * HOUR },
  'three pages, no move on the last: the time counts as not read': { events: [...other(20, A + HOUR), ready(A + 2 * HOUR), ...other(130, NOW - 5 * HOUR), drafted(NOW - 5 * HOUR), ready(NOW - 4 * HOUR), ...other(90, NOW - HOUR)], at: null },
  'three pages and no move on the first or the last: not read either': { events: other(260, NOW - HOUR), at: null },
};
for (const [name, c] of Object.entries(PAGES)) {
  test(`J2: more than one page of events, ${name}`, async () => {
    const d = await only({ events: c.events, updated: NOW - HOUR }); const r = await d.row(830); assert.ok(r, 'it is listed'); if (c.at) assert.ok(since(r, c.at), lineOf(r)); else { assert.equal(r.wait, null, lineOf(r)); never(d); }
    const asks = d.asks(830); const last = Math.ceil(c.events.length / 100); assert.ok(asks.length >= 1 && asks.length <= 2, `${asks.length} requests for one ask`); assert.ok(asks.every((a) => a.page === 1 || a.page === last), `asked for pages ${asks.map((a) => a.page)}`); assert.ok(asks.every((a) => a.for !== 'page'), 'one of the desk\'s own reads, not the page\'s (S-026)');
  });
}

// When it is asked for.
test('AC4: asked when it is first listed, and not again while its updated_at stands', async () => { const d = await only({ events: [ready(NOW - 2 * HOUR)], updated: NOW - 2 * HOUR }); await d.to(35); assert.ok(since(await d.row(830), NOW - 2 * HOUR), lineOf(await d.row(830))); assert.equal(d.asks(830).length, 1); });
test('AC4: a return to draft that the desk never saw: its updated_at moves, it is asked again, and the last time stays until the answer is in', async () => {
  const e = [ready(NOW - 5 * HOUR)]; const back = NOW + 6 * MIN - 20000;
  const d = await only([{ events: e, updated: NOW - 5 * HOUR }, { from: 6, events: [...e, drafted(back - 20000), ready(back)], updated: back }]); assert.ok(since(await d.row(830), NOW - 5 * HOUR), lineOf(await d.row(830)));
  await d.to(5.5); const free = d.gh.hold('events'); await d.pass(80000, { held: true }); const r = await d.row(830, { held: true }); assert.ok(since(r, NOW - 5 * HOUR), `while the answer is out: ${lineOf(r)}`); free(); await d.settle(); await d.to(9);
  assert.ok(since(await d.row(830), back), lineOf(await d.row(830))); assert.equal(d.asks(830).length, 2);
});
test('AC4: back to draft and ready again, seen by the desk: it leaves, and comes back counted from its new move', async () => {
  const e = [ready(NOW - 5 * HOUR), drafted(NOW + 3 * MIN)]; const again = NOW + 9 * MIN;
  const d = await only([{ events: e.slice(0, 1), updated: NOW - 5 * HOUR }, { from: 3, draft: true, events: e, updated: NOW + 3 * MIN }, { from: 9, events: [...e, ready(again)], updated: again }]);
  assert.ok(await d.row(830)); await d.to(6); assert.equal(await d.row(830), null); await d.to(12); assert.ok(since(await d.row(830), again), lineOf(await d.row(830)));
});

// Not read yet, or refused: listed all the same.
const TWO = (o) => [[841, show(841, { ref: ORDINARY, opened: NOW - HOUR })], [840, ...o.map((s) => show(840, { ref: ORDINARY, opened: NOW - 40 * 24 * HOUR, updated: NOW - 3 * HOUR, events: [ready(NOW - 3 * HOUR)], ...s }))]];
const prs = async (d) => (await d.needs()).map((r) => r.id).filter((x) => /^pr:/.test(x));
// Needs you left for home and come back to: only then may a time that landed move its row (L-0217). It gives the rows.
// S034_ORDER=never is the proof's wrong desk: one that goes on in the order `was`.
const reopened = async (d, was) => { await d.see('#/t/'); await d.see('#/t/needs'); const l = await d.needs(); return process.env.S034_ORDER === 'never' && was ? was.map((id) => l.find((r) => r.id === id)) : l; };
for (const refuse of [403, 404, 502]) {
  test(`AC4: GitHub refuses the read (${refuse}): listed with no "waiting …" line, after those of its rank that have a time once the list is opened again, on every screen, and never by its opening time; a time that lands meanwhile moves no row`, async () => {
    // The list is on the screen before either answer is in: neither has a time, and #840 stands first, by its number.
    let free; const d = await deskWith({ pulls: TWO([{ refuse }]), first: 0, before: (x) => { free = x.gh.hold('events'); } }); await d.pass(20000, { held: true }); const first = await d.needs({ held: true }); const was = first.map((x) => x.id);
    assert.deepEqual(was.slice(-2), ['pr:840', 'pr:841'], `with no time yet: ${was}`); assert.ok(first.slice(-2).every((x) => x.wait === null), 'an answer was in already, so this shows nothing'); free(); await d.settle(); await d.to(2);
    const right = (l) => { const r = l.find((x) => x.id === 'pr:840'); assert.ok(r, 'it is listed'); assert.equal(r.wait, null, lineOf(r)); assert.equal(d.count(), 9); assert.doesNotMatch(r.text, /not recorded|unknown|Invalid|NaN|undefined|null/i); assert.ok(l.every((x) => x === r || x.wait !== null), 'every other row has its line'); };
    let l = await d.needs(); right(l); assert.deepEqual(l.map((x) => x.id), was, '#841\'s time landed with the list open: no row moves');
    l = await reopened(d, was); right(l); assert.deepEqual(l.map((x) => x.id), [...was.slice(0, -2), 'pr:841', 'pr:840'], 'opened again: #840, with no time, comes last'); for (const h of ['#/t/needs', '#/t/', PROJECT(SD), `${PROJECT(SD)}/s/pull%20request/pr%3A840`]) { await d.see(h); never(d, NOW - 40 * 24 * HOUR); }
  });
}
test('AC4: it is the only thing waiting and its moves are refused: home names it and gives no time for it', async () => {
  const d = await deskWith({ quiet: true, pulls: [[840, show(840, { ref: ORDINARY, opened: A, refuse: 403 })]], hash: '#/t/' }); const t = d.words(); assert.match(t, /1 thing needs you/); assert.equal(waited(t), null, t); assert.doesNotMatch(t, /Checking Service-Desk|Can't read|NaN|undefined|Invalid/); assert.match(await d.see(PROJECT(SD)), /1 thing waits on you/);
});
test('AC4: a refused read is asked again no more than every 15 minutes; when it answers, the line appears and no row moves until the list is opened again; then the row is in its place', async () => {
  const d = await deskWith({ pulls: TWO([{ refuse: 403 }, { from: 34 }]) }); const ids = (l) => l.map((r) => r.id).filter((x) => /^pr:/.test(x)); const was = (await reopened(d)).map((r) => r.id); assert.deepEqual(was.slice(-2), ['pr:841', 'pr:840']); await d.to(33); const a = d.asks(840).map((x) => x.minute); assert.ok(a.length >= 2 && a.length <= 3, `asked at ${a}`); for (let i = 1; i < a.length; i += 1) assert.ok(a[i] - a[i - 1] >= 14.9, `asked at ${a}`);
  assert.equal((await d.row(840)).wait, null); await d.to(52); assert.ok(since(await d.row(840), NOW - 3 * HOUR), lineOf(await d.row(840))); assert.deepEqual(await prs(d), ['pr:841', 'pr:840'], 'its time landed with the list open: no row moves'); assert.deepEqual(ids(await reopened(d, was)), ['pr:840', 'pr:841'], 'opened again: it is in its place');
});
test('AC4 (L-0212, 1): a refused read waits its 15 minutes even when updated_at moves, and the last time stays meanwhile', async () => {
  const e = [ready(NOW - 5 * HOUR)]; const moved = NOW + 10 * MIN - 20000; const more = [...e, drafted(moved - 20000), ready(moved)];
  const d = await only([{ events: e, updated: NOW - 5 * HOUR }, { from: 5, events: more, updated: NOW + 5 * MIN - 20000, refuse: 403 }, { from: 10, events: more, updated: moved }]); await d.to(8); const asked = () => d.asks(830).map((x) => x.minute); assert.equal(asked().length, 2, `asked at ${asked()}: once when first listed, once refused`);
  await d.to(18); assert.equal(asked().length, 2, `asked at ${asked()}: not again within 15 minutes, though updated_at moved at 10`); assert.ok(since(await d.row(830), NOW - 5 * HOUR), `the last time stays: ${lineOf(await d.row(830))}`);
  await d.to(38); const a = asked(); assert.equal(a.length, 3, `asked at ${a}`); assert.ok(a[2] - a[1] >= 14.9, `asked at ${a}`); assert.ok(since(await d.row(830), moved), lineOf(await d.row(830)));
});
test('AC4, J2 (L-0212, 3): the first page answers with a move and the last is refused: a refused read, so no line, and no new ask for 15 minutes', async () => {
  const events = [ready(NOW - 4 * HOUR), ...other(150, NOW - 3 * HOUR)]; const d = await only([{ events, updated: NOW - HOUR, refuse_last: 502 }, { from: 5, events, updated: NOW - HOUR }]); const r = await d.row(830); assert.ok(r, 'it is listed'); assert.equal(r.wait, null, lineOf(r)); never(d);
  await d.to(12); const pages = () => d.asks(830).map((x) => x.page); assert.deepEqual(pages(), [1, 2]); assert.equal((await d.row(830)).wait, null); await d.to(34); assert.deepEqual(pages(), [1, 2, 1, 2]); assert.ok(since(await d.row(830), NOW - 4 * HOUR), lineOf(await d.row(830)));
});
test('AC4, J1 of S-020: before the first answer is in, nothing is held up: the list stands with the row in it and no line, and then the line appears', async () => {
  let free; const d = await deskWith({ pulls: TWO([{}]), first: 0, before: (x) => { free = x.gh.hold('events'); } }); await d.pass(20000, { held: true }); const r = await d.row(840, { held: true }); assert.ok(r, `listed while its moves are out: "${d.words().slice(0, 300)}"`); assert.equal(r.wait, null, lineOf(r)); assert.ok((await d.needs()).length === 9); assert.doesNotMatch(d.words(), /Checking Service-Desk/); never(d, NOW - 40 * 24 * HOUR);
  free(); await d.settle(); await d.to(2); assert.ok(since(await d.row(840), NOW - 3 * HOUR), lineOf(await d.row(840))); assert.deepEqual(await prs(d), ['pr:840', 'pr:841']);
});
