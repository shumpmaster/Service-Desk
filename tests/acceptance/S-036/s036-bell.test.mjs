// join-test: S-036/J4
// S-036 AC5, the bell: a new red failed check of main rings and its entry lands on the merge's row; nothing else of the
// small file does. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { world, fresh, shut, open, again, failing } from './s036-world.mjs';
import { close, words, storage, database, PROJECT, SD, ML, PO, PF, NOW, HOUR, MIN } from './s036-desk.mjs';
import { smallProject, portfolio, commitTo } from './s036-repo.mjs';
import { job } from './s036-github.mjs';

after(() => { close(); shut(); });
let rest = null; const others = () => { rest ||= { [ML]: smallProject(ML, {}), [PO]: smallProject(PO, {}), [PF]: portfolio() }; return rest; };
const READ = NOW - 4 * MIN; // when the file held at the look was read
// One phone: the project's page with the first file, a look (Mark as seen) or none, then the page with the next file.
async function story(w, next, { look = true, first = [w.small], more = [], then = null } = {}) {
  const phone = { store: storage(), base: database(), others: others() }; const page = async (hash, at, small, wait = 70000) => open(w, { ...phone, hash, at, small, wait });
  for (const x of [ML, PO]) await page(PROJECT(x), NOW, []); await page(PROJECT(SD), NOW, first); let d;
  if (look) { d = await page('#/t/bell', NOW + 5 * MIN, first); const b = seen(d); assert.ok(b, `the setting: no Mark as seen: ${d.text().slice(0, 200)}`); await d.app.tap(b); await d.settle(); }
  if (then) then(); for (const [i, f] of [...more, next].entries()) d = await page(PROJECT(SD), NOW + (30 + i * 30) * MIN, [f]); await d.go('#/t/bell'); await d.pass(20000); return d;
}
const seen = (d) => d.all((e) => e.tag === 'button' && /Mark as seen/.test(words(e)))[0];
// The bell's own sheet is the only one open; its entries are its links to the timeline's steps.
const entries = (d) => { assert.match(d.sheet() || '', /Since you last looked/, 'the setting: the bell isn\'t open'); return d.all((e) => e.tag === 'a' && /\/e\//.test(e.attrs.href || '')).map((e) => ({ href: decodeURIComponent(e.attrs.href), words: words(e) })); };
const quiet = (d) => entries(d).length === 0;

test('the setting: an ordinary new commit rings here, so a quiet bell below is no fault of this check', async () => {
  const w = await fresh(); const d = await story(w, w.small, { then: () => commitTo(w.r, { 'docs/new.md': 'new\n' }, NOW + 15 * MIN, 'A new push\n\nMilestone: M1') }); assert.deepEqual(entries(d).map((x) => /A new push/.test(x.words)), [true]);
});
test('AC5: a new red failed check of main rings, lands on the row of the merge it ran on, and Mark as seen is offered though nothing else is new; pressed, it is quiet', async () => {
  const w = await world(); const id = `merge/${w.r.of.m79}`; const d = await story(w, await again(w, NOW + 25 * MIN, failing(w.r.of.m79, NOW + 15 * MIN))); assert.ok(!quiet(d), `the bell is quiet: ${d.sheet()}`); const l = entries(d); assert.equal(l.length, 1, JSON.stringify(l)); assert.ok(l[0].href.endsWith(id), l[0].href); assert.match(l[0].words, /check of main|Checks failed|failed/i);
  await d.go(l[0].href.replace(/^#/, '#')); await d.unfold(); assert.match((await d.show(id)).closed, /1 check of main failed/); await d.go('#/t/bell'); const b = seen(d); assert.ok(b, 'no Mark as seen'); await d.app.tap(b); await d.settle(); await d.go('#/t/bell'); assert.ok(quiet(d), d.sheet());
});
test('AC5: one that ended while the job was reading, after the file\'s own time, still rings with the next file; one that ended before the file held at the look was read doesn\'t, however late it lands', async () => {
  const w = await world(); const a = await story(w, await again(w, NOW + 25 * MIN, failing(w.r.of.m79, READ + 30000))); assert.ok(!quiet(a), 'it ended while the job read, and never rang'); const b = await story(w, await again(w, NOW + 25 * MIN, (h) => { failing(w.r.of.m79, READ - 5 * MIN)(h); failing(w.r.of.m78, NOW + 10 * MIN)(h); })); const l = entries(b).map((x) => x.href.split('/').pop()); assert.deepEqual(l, [w.r.of.m78], 'only the later one is new');
});
test('AC5: a grey "not passed", a deploy that broke and a pull request\'s failed checks never ring', async () => {
  const w = await world(); const late = (n, x) => (h) => h.run(SD, { sha: w.r.of[`m${n}`], at: NOW + 5 * MIN, ended: NOW + 15 * MIN, ...x }); const next = await again(w, NOW + 25 * MIN, (h) => {
    late(79, { jobs: [job('governance', 'failure', 'Governance checks')] })(h); h.deploy(SD, { sha: w.r.of.m78, at: NOW + 5 * MIN, states: [['queued', NOW + 6 * MIN], ['failure', NOW + 15 * MIN]], conclusion: 'failure', approvals: [h.said('approved')] }); h.run(SD, { sha: w.r.of.tip61, event: 'pull_request', branch: 'build/builder/p61', at: NOW + 5 * MIN, ended: NOW + 15 * MIN, jobs: [job('governance', 'failure', 'Tests')] }); });
  const d = await story(w, next); assert.ok(quiet(d), JSON.stringify(entries(d))); await d.see(SD, `merge/${w.r.of.m79}`); assert.match((await d.show(`merge/${w.r.of.m79}`)).closed, /1 check of main not passed/, 'the setting: the new file is in');
});
test('AC5: with no Mark as seen since the desk had small files, new means after the first one it received', async () => {
  const w = await world(); const none = await story(w, w.small, { first: [] }); assert.ok(quiet(none), `the first file it ever received rings: ${JSON.stringify(entries(none))}`); const d = await story(w, await again(w, NOW + 50 * MIN, failing(w.r.of.m79, NOW + 35 * MIN)), { first: [], more: [w.small] }); assert.ok(!quiet(d)); assert.deepEqual(entries(d).map((x) => x.href.split('/').pop()), [w.r.of.m79]);
});
