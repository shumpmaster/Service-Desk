// S-038: the comparison with main starts as soon as the reads for what waits on the owner are in, beside those that only add to them,
// and need not wait for the new records. It comes before none of them (S-027 AC4), is made once, and a step it was made for before a
// push is never confirmed by it. On the Check author's stand-in for a phone (tests/acceptance/S-038/s038-desk.mjs, s038-story.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, push, question, show, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, FIRST, isCut, judge, newest, open, rowsOf, setOf, truth, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s));
// a question 130 commits back: main's commits are read page by page until one brought it, after all that waits is known
const x = copy(s); push(x, 'A question', { 'questions/P-001-shall-we.md': question('Shall we go on?') }, { m: 200 }); for (let i = 0; i < 130; i += 1) push(x, `More of it ${i}`, { 'src/new.txt': `${i}\n` }, { m: 150 - i });
const late = (ms) => new Promise((k) => { if (ms < Infinity) setTimeout(k, ms); });
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === 'Service-Desk');
const items = (c) => c.body.page || []; const kind = (k) => (c) => items(c).some((i) => i.k === k);
const compares = (c) => kind('tree')(c) && kind('branches')(c);
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
const pass = async (d, s_) => { for (let i = 0; i < s_; i += 1) await d.pass(1000); };
/** No page or record of main's own line asked for twice. */
const once = (d) => { const l = calls(d).flatMap((c) => items(c).filter((i) => i.k === 'tree' || i.k === 'compare').map((i) => JSON.stringify(i))); assert.equal(new Set(l).size, l.length, `asked for twice: ${l.filter((i, n) => l.indexOf(i) !== n)}`); };
const slow = (ms, more = () => null) => ({ hold: ['new', 'reads'], onCall: (c, p) => more(c, p) || (c.path === '/api/blobs' ? p.hold(late(ms)) : null) });

test('it goes beside the reads that only add to what waits, once every read for it is in, and before the new records', { timeout: 300000 }, async () => {
  const d = await open(x, set, slow(3000)); await pass(d, 20); const l = calls(d); const first = l.findIndex(compares); assert.ok(first > 0, 'the comparison was made without the new records');
  const c = l[first]; assert.ok(!c.body.blobs.length && !c.body.history.length, 'a call of its own');
  // what waits: the records and their histories, and the files of pull requests. None after it, and each answered before it
  const owner = l.filter((o) => (o.body.history || []).some((h) => /^(queue|questions)\//.test(h)) || (o.body.files || []).length || (o.body.deployments || []).length || (o.body.deploymentStatuses || []).length); assert.ok(owner.length); for (const o of owner) assert.ok(o.at + 3000 <= c.at, `a read for what waits went at ${o.at - l[0].at} ms, the comparison at ${c.at - l[0].at} ms`);
  const adds = l.filter((o) => items(o).some((i) => i.k === 'list' && i.page > 1)); assert.ok(adds.length, 'the setting: main\'s further commits are read'); assert.ok(c.at - adds[0].at < 1000, `beside them, not ${c.at - adds[0].at} ms after`);
  d.go(); await whole(d); once(d); assert.ok(most(d) <= 12, `${most(d)} calls in a minute`); close();
});

test('answered before the new records, late, refused by GitHub, or never answered: no step is confirmed wrongly, and all is checked in the end', { timeout: 600000 }, async () => {
  const end = await truth(x, set); const seen = [];
  for (const how of ['early', 'late', 'fails', 'never']) {
    let n = 0; const d = await open(x, set, slow(300, (c, p) => { if (c.path !== '/api/blobs' || !compares(c) || (n += 1) > 1 || how === 'early') return null; return how === 'late' ? p.hold(late(15000)) : how === 'never' ? p.hold(late(Infinity)) : new Response('{"error":"it broke"}', { status: 502, headers: { 'content-type': 'application/json' } }); }));
    await pass(d, 8); assert.equal(n, how === 'fails' ? 2 : 1, `${how}: the comparison is asked for once before the new records, and once more only where it was refused, as before this`); assert.ok(!FIRST.test(d.text()), `${how}: nothing is confirmed without them`);
    d.go('new'); await newest(d, { sure: how !== 'never', most: 90000 }); const mid = rowsOf(d); if (how !== 'never') assert.ok(checkedOf(mid).length, `${how}: steps are checked`);
    assert.deepEqual(judge(mid, end), [], how); d.go(); if (how !== 'never') assert.deepEqual(judge(await whole(d), end), [], `${how}, in full`); assert.ok(most(d) <= 12, `${how}: ${most(d)} calls in a minute`); if (how === 'early') once(d); seen.push(how); close();
  }
  assert.equal(seen.length, 4);
});

const meanwhile = (y) => { push(y, 'A verdict that came meanwhile', { 'reviews/S-105/meanwhile.md': '# Review\n\nVerdict: PASS\n' }, { at: NOW + 11000 }); push(y, 'And a line in the ledger', { 'docs/LEDGER.md': `${show(y, 'docs/LEDGER.md')}\n- L-0998: a line that came meanwhile.\n` }, { at: NOW + 12000 }); };
test('a push between the comparison and the new records: what it touched is not confirmed from before it', { timeout: 600000 }, async () => {
  const y = copy(x); const d = await open(y, set, slow(300)); await pass(d, 10); assert.equal(calls(d).filter(compares).length, 1, 'compared before the push'); const old = calls(d).find(compares).body.page.find((i) => i.k === 'compare').head;
  meanwhile(y); d.hub.move('Service-Desk');
  await pass(d, 65); const heads = calls(d).flatMap(items).filter((i) => i.k === 'compare').map((i) => i.head); assert.ok(heads.some((h) => h !== old), 'the push is seen at the next check, and compared anew');
  const at = calls(d); const moved = at.findIndex((c) => items(c).some((i) => i.k === 'compare' && i.head !== old)); assert.ok(at.slice(moved).some(kind('branches')), 'the branches as they were before it are read again');
  d.go('new'); await newest(d, { most: 90000 }); const mid = rowsOf(d); assert.ok(checkedOf(mid).length); const end = await truth(y, set, { at: NOW + 80000 }); assert.deepEqual(judge(mid, end), []); assert.ok(most(d) <= 12); close();
});

test('a push GitHub has and no check has seen yet: the steps confirmed are those of the main that was read, and it is read in at the next check', { timeout: 600000 }, async () => {
  const y = copy(x); const before = await truth(x, set); const d = await open(y, set, slow(300)); await pass(d, 10); assert.equal(calls(d).filter(compares).length, 1);
  meanwhile(y); d.hub.move('Service-Desk'); d.go('new'); await newest(d, { most: 30000 }); const mid = rowsOf(d); assert.ok(checkedOf(mid).length); assert.deepEqual(judge(mid, before), []);
  d.go(); await pass(d, 70); const last = await whole(d); const end = await truth(y, set, { at: NOW + 90000 }); assert.deepEqual(judge(last, end), []); assert.ok(most(d) <= 12); close();
});

test('where the reads for what waits do not all come in, it starts after them as before', { timeout: 300000 }, async () => {
  // one file of a pull request GitHub never gives: the count keeps its plus sign
  const d = await open(x, set, slow(300, (c) => (c.path === '/api/blobs' && (c.body.files || []).length ? new Response('{"error":"it broke"}', { status: 502, headers: { 'content-type': 'application/json' } }) : null)));
  await pass(d, 30); assert.ok(calls(d).some((c) => (c.body.files || []).length), 'the setting: such a read is asked for'); assert.equal(calls(d).filter(compares).length, 1, 'and it starts all the same, once'); assert.ok(most(d) <= 12); close();
});
