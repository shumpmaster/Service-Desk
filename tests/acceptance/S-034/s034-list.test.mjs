// S-034 AC1, AC2, AC3: a release pull request waits like any other, from the moment it is ready to the moment it is
// merged. The real desk page and server on a stand-in GitHub, a clock the check moves, and no browser. Check author, from
// the frozen spec, before any work exists. Red today: the desk leaves every `item/` pull request out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deskWith, at628, show, ready, drafted, OTHERS, LACKING, RELEASE, ORDINARY, READY, VERDICT, PROJECT, SD, PO, OWNER, NOW, HOUR, MIN, since, lineOf, R628 } from './s034-lib.mjs';

const plain = (t) => t.replaceAll(RELEASE, 'BRANCH').replaceAll(ORDINARY, 'BRANCH');
const SCREENS = {
  'Needs you': ['#/t/needs', (t) => t],
  home: ['#/t/', (t) => t],
  'the project\'s wait sheet': [`${PROJECT(SD)}/s/about/${encodeURIComponent(`${OWNER}/${SD}`)}`, (t) => t.slice(t.lastIndexOf('What waits on you'))],
  'the core Waiting screen': ['#/waiting', (t) => t],
  'the core home': ['#/', (t) => t.slice(0, t.indexOf('Your projects'))],
};
// Each screen, word for word, against the same pull request on an ordinary branch; but for the seconds since the desk
// last checked, which a busy machine moves on between the two.
for (const [moment, at] of [['ready', READY + 5 * MIN], ['verdict', VERDICT + 7000]]) {
  test(`AC1: #628, ${moment === 'ready' ? 'ready' : 'its verdict in and the merge left'}: every screen says of it what it says of the same pull request on an ordinary branch`, async () => {
    const said = {};
    for (const ref of [ORDINARY, RELEASE]) { const d = await deskWith({ at, pulls: [[628, at628(moment, { ref })]] }); said[ref] = {}; for (const [name, [hash, part]] of Object.entries(SCREENS)) said[ref][name] = plain(part(await d.see(hash))).replace(/checked \d+ s ago/g, 'checked'); }
    for (const name of Object.keys(SCREENS)) { assert.match(said[ORDINARY][name], /newest steps|8 (things )?(need|wait)/, `the ordinary one is on ${name}`); assert.equal(said[RELEASE][name], said[ORDINARY][name], name); }
  });
}
test('AC1: it is one more thing waiting: the home sentence, the tab\'s count, the wait sheet\'s count and the core count all say eight', async () => {
  const d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready')]], hash: '#/t/' });
  assert.match(d.words(), /8 things need you, in 1 project/); assert.equal(d.count(), 8); assert.match(await d.see(PROJECT(SD)), /8 things wait on you/); assert.match(await d.see('#/'), /8 waiting on you/);
});
test('AC1: its own row on the project\'s page says it waits on the owner, as an ordinary one\'s does', async () => {
  const row = async (ref) => { const d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready', { ref })]], hash: PROJECT(SD) }); const t = d.words(); const i = t.lastIndexOf(R628.pull.title); /* the row's, not its card's heading (S-035) */ assert.ok(i > 0, 'the page has its row'); return t.slice(t.lastIndexOf('Pull request', i), i); };
  const [a, b] = [await row(ORDINARY), await row(RELEASE)]; assert.match(a, /Waiting (for|on) you/); assert.equal(b, a);
});
test('AC1: on the core board it is a card with its step: the verdict first, then "Verdict in. Next, the merge."', async () => {
  let d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready')]] }); let b = await d.board(); assert.match(b.card(628) || 'no card', /Pull request .*#628.*Verdict ↗/); assert.equal(b.agents, 0);
  d = await deskWith({ at: VERDICT + 7000, pulls: [[628, at628('verdict')]] }); b = await d.board(); assert.match(b.card(628) || 'no card', /Verdict in\. Next, the merge\..*Merge ↗/);
});

// join-test: S-034/J1
test('J1, AC2: #628 through its four moments, on the timeline and the core board: not there as a draft; there when ready, with its step; still there with the same wait once its verdict is in; gone at the next read after its merge', async () => {
  const at = READY - 6 * MIN; const m = (t) => (t - at) / MIN; const card = async () => (await d.board()).card(628);
  const d = await deskWith({ at, pulls: [[628, at628('draft'), at628('ready', { from: m(READY) }), at628('verdict', { from: m(VERDICT) }), at628('merged', { from: m(VERDICT) + 4 })]] });
  assert.equal(await d.row(628), null, 'never while it is a draft'); assert.equal(d.count(), 7); assert.equal(await card(), null);
  await d.to(8); let r = await d.row(628); assert.ok(since(r, READY), `ready for two minutes: ${lineOf(r)}`); assert.equal(d.count(), 8); assert.match(await card() || 'no card', /Verdict ↗/);
  await d.to(m(VERDICT) + 2); r = await d.row(628); assert.ok(since(r, READY), `its verdict in, still counted from 14:05: ${lineOf(r)}`); assert.equal(d.count(), 8); assert.match(await card() || 'no card', /Verdict in\. Next, the merge\./);
  await d.to(m(VERDICT) + 6); assert.equal(await d.row(628), null, 'two minutes after its merge'); assert.equal(d.count(), 7); assert.equal(await card(), null);
});
test('J1: merged with no verdict of the owner\'s on file, as #611 was: it leaves all the same', async () => {
  const at = READY + 5 * MIN; const d = await deskWith({ at, pulls: [[628, at628('ready'), at628('merged', { from: 3, files: () => R628.files.ready })]] }); assert.ok(await d.row(628), 'listed while it is ready'); await d.to(5); assert.equal(await d.row(628), null); assert.equal(d.count(), 7);
});
for (const [name, end] of [['closed', { state: 'closed' }], ['back to draft', { draft: true }]]) {
  test(`AC2: it leaves the list at the next read once it is ${name}`, async () => {
    const o = { ref: RELEASE, opened: NOW - 30 * HOUR, events: [ready(NOW - HOUR)], updated: NOW - HOUR };
    const d = await deskWith({ pulls: [[801, show(801, o), show(801, { ...o, ...end, updated: NOW + 3 * MIN, from: 3, events: [...o.events, drafted(NOW + 3 * MIN)] })]] });
    assert.ok(await d.row(801), 'listed while it is ready'); await d.to(5); assert.equal(await d.row(801), null); assert.equal(d.count(), 7);
  });
}

for (const [name, files] of Object.entries(LACKING)) {
  test(`AC3: while an agent's verdict that it needs ${name}, the board has it "With the agents" and the timeline lists it from when it was ready`, async () => {
    const d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready', { files })]] });
    const r = await d.row(628); assert.ok(since(r, READY), lineOf(r)); const b = await d.board(); assert.equal(b.agents, 1); assert.equal(b.card(628), null);
  });
}

// What must not change (green before and after).
test('nothing else on the list changes: a release pull request beside them leaves every other step its place, words and wait', async () => {
  let d = await deskWith({ at: READY + 5 * MIN }); const was = await d.needs(); assert.equal(was.length, 7); for (const id of OTHERS) assert.ok(was.some((r) => r.id === id), id); assert.ok(was.every((r) => r.wait !== null));
  d = await deskWith({ at: READY + 5 * MIN, pulls: [[628, at628('ready')]] }); assert.deepEqual((await d.needs()).filter((r) => r.id !== 'pr:628').map((r) => [r.id, r.text.replace(/^\d+ /, ''), r.wait]), was.map((r) => [r.id, r.text.replace(/^\d+ /, ''), r.wait]));
});
test('never listed: a draft, one into another branch, and one closed; still listed: a fork\'s branch named item/x', async () => {
  const f = 'someone/Service-Desk';
  const d = await deskWith({ pulls: [[811, show(811, { ref: RELEASE, draft: true })], [812, show(812, { ref: RELEASE, base: 'item/P-004' })], [813, show(813, { ref: RELEASE, state: 'closed', updated: NOW - HOUR })], [814, show(814, { ref: 'item/x', headRepo: f })]] });
  assert.deepEqual((await d.needs()).map((r) => r.id).filter((x) => /^pr:/.test(x)), ['pr:814']); assert.equal(d.count(), 8);
  assert.deepEqual((await d.board()).ids.filter((x) => /\|pr\|/.test(x)), [`${SD}|pr|814`]);
});
test('a project of the other model: its item/ pull request is listed, as it is today', async () => {
  const d = await deskWith({ repo: PO, pulls: [[820, show(820, { repo: PO, ref: 'item/P-900' })], [821, show(821, { repo: PO, ref: ORDINARY })]] });
  assert.deepEqual((await d.needs()).map((r) => r.id).sort(), ['pr:820', 'pr:821']);
});
