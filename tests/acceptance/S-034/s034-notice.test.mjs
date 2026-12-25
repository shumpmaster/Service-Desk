// S-034 AC1, AC2, AC3 on the phone: one release pull request, one notice, by today's notices' job. The job's own program
// (`src/notify/`) runs as its workflow runs it, on #628's real records, GitHub and the push service stood in for by
// tests/desk/notify-helpers.mjs. Check author, from the frozen spec, before any work exists. Red today: the job's rule
// leaves every `item/` pull request out, so no notice comes.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { harness, checkoutOf, clock, cleanScratch, MIN } from '../../desk/notify-helpers.mjs';
import { KIND } from './s034-trial.mjs';
import { at628, R628, STATUSES, LACKING, RELEASE, ORDINARY, READY } from './s034-lib.mjs';

after(cleanScratch);
const KEY = 'Service-Desk|pr|628';
// The job, run once a moment: each moment is #628's record, or null once it is merged. Its notices, moment by moment.
async function sent(moments, ref = RELEASE) {
  const h = harness({ clock: clock(READY - 20 * MIN), checkout: checkoutOf({ base: { 'questions/_TEMPLATE.md': '# Ruling needed: <title>\n', 'governance/risk-paths.toml': R628.risk } }) });
  const w = h.world; w.gitBlobs = { ...R628.blobs }; w.statuses = Object.fromEntries(Object.entries(STATUSES).map(([k, l]) => [k, { state: 'failure', statuses: l }]));
  const out = [];
  for (const m of moments) { const p = m && at628(m[0], { ref: KIND ? ORDINARY : ref, ...m[1] }); if (p && KIND === 'twice' && m[0] === 'verdict') { p.number = 629; p.files = p.files.map((f) => ({ ...f, filename: f.filename.replace('reviews/628/', 'reviews/629/') })); } if (p && KIND === 'early' && out.length) { p.draft = false; p.files = at628('ready').files; } w.pulls = p ? [p] : []; if (p) w.files[p.number] = p.files; const r = await h.run(); assert.equal(r.code, 0, r.logs.join('\n')); out.push(r.payloads.map((x) => x.notification)); }
  assert.match(out[0][0]?.body || '', /nothing waits on you now/, 'the job\'s first run says only that it is on'); return out.slice(1);
}
// join-test: S-034/J1
test('J1, AC1, AC2: a draft sends nothing; ready sends one notice; the verdict, the wait for the merge and the merge send none', async () => {
  const l = await sent([['draft'], ['draft'], ['ready'], ['ready'], ['verdict'], ['verdict'], null, null]); assert.deepEqual(l.map((x) => x.length), [0, 1, 0, 0, 0, 0, 0]);
  const [n] = l[1]; assert.equal(n.title, 'Service-Desk'); assert.equal(n.body, `Waits on you: a pull request to merge: ${R628.pull.title}`.slice(0, 140)); assert.ok(decodeURIComponent(n.navigate).includes(KEY), n.navigate);
});
test('AC1: the notice is word for word the one an ordinary branch brings', async () => { const m = [['draft'], ['ready']]; const plain = (l) => l.flat().map(({ tag, ...x }) => x); const a = plain(await sent(m, ORDINARY)); assert.equal(a.length, 1); assert.deepEqual(plain(await sent(m)), a); });
for (const [name, files] of Object.entries(LACKING)) test(`AC3: while an agent's verdict that it needs ${name}, the notice waits; it comes once, when the verdict is in`, async () => { const l = await sent([['draft'], ['ready', { files }], ['ready', { files }], ['ready'], ['ready'], ['verdict']]); assert.deepEqual(l.map((x) => x.length), [0, 0, 1, 0, 0]); });
test('merged with no verdict of the owner\'s on file, as #611 was: one notice when it was ready, none after', async () => { const l = await sent([['draft'], ['ready'], null, null]); assert.deepEqual(l.map((x) => x.length), [1, 0, 0]); });
test('a draft, and one into another branch than the default, send nothing', async () => { const l = await sent([['draft'], ['draft'], ['ready', { base: { ...R628.pull.base, ref: 'item/P-004' } }]]); assert.deepEqual(l.map((x) => x.length), [0, 0]); });
