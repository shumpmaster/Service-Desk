// join-test: S-036/J2
// S-036 AC5 (library facts, commits of open branches), AC6 and J2: the job's new list -> the phone. Every pull request,
// each open branch's commits and each filed fact are in it, and what changed since the list is told before the grey goes.
// Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDesk, setWith, listOf, close, words, PROJECT, SD, NOW, HOUR, MIN, DAY } from './s036-desk.mjs';
import { repo, add, drop, move, start, commitTo, git, verdict } from './s036-repo.mjs';
import { madeUp, put, paged, every } from '../S-027/s027-pulls.mjs';
import { read, pack } from '../S-027/s027-set.mjs';

after(close);
const T = (h) => NOW - h * HOUR; const S = '\n\nOutcome: a sample\nMilestone: M1\nAgent-Session: session_01Listed00000000000000';
const memo = (q) => `# ${q} — a sample question\n\nMilestone: M1\n\nA sample memo.\n`; const fact = (id, m) => `---\nid: ${id}\nform: fact\nclaim: "The sample fact ${id} holds."\ngrade: A\nchecked_on: 2026-12-10\nshelf_life: 6 months\ntopics: [sample]\nsources:\n  - https://example.invalid/${id}\nopened_by: source-checker (Q-301, 2026-12-10)\n${m ? `memo: research/${m}-memo.md\n` : ''}note: "A sample."\n---\n`;
function sample() {
  return repo(SD, [start(T(900)), { at: T(200), who: 'chief-of-staff', message: `File the memo of Q-301${S}`, files: { 'research/Q-301-memo.md': memo('Q-301') } },
    { at: T(190), who: 'source-checker', message: `File two facts${S}`, files: { 'library/facts/F-sample-one-01.md': fact('F-sample-one-01', 'Q-301'), 'library/facts/F-sample-two-01.md': fact('F-sample-two-01', 'Q-301') } }, { at: T(180), who: 'source-checker', message: `File a fact with no memo${S}`, files: { 'library/facts/F-sample-lone-01.md': fact('F-sample-lone-01', null) } },
    { at: T(100), who: 'chief-of-staff', id: 'base', message: `A push${S}`, files: { 'docs/a.md': 'a\n' } },
    ...['One', 'Two', 'Three'].map((n, i) => ({ at: T(90 - i), who: 'builder', branch: 'build/builder/open', ...(i ? {} : { from: 'base' }), message: `${n} step on the open branch${S}`, files: { [`src/${n}.txt`]: 'a\n' } })),
    ...['gone', 'landed', 'rebased'].map((n) => ({ at: T(80), who: 'builder', branch: `build/builder/${n}`, from: 'base', id: n, message: `Work on ${n}${S}`, files: { [`src/${n}.txt`]: 'a\n' } })),
    { at: T(50), who: 'chief-of-staff', message: `Another push${S}`, files: { 'docs/b.md': 'b\n' } }]);
}
const many = (r, n = 330) => madeUp(n, { from: T(800), to: T(60), first: 1, tip: r.of.base, ms: 'M1' });
const on = (r, before, o = {}) => openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), before, ...o });
const greyed = (d) => d.all((e) => /\breading\b/.test(e.className || '')).length > 0;

test('AC5: each fact filed in the library is folded into the research memo it names; one that names none still has its step', async () => {
  const r = sample(); const d = await on(r, await listOf(SD, r)); await d.pass(70000); const x = await d.see(SD, 'research/Q-301-memo.md'); assert.ok(x, 'the setting: the memo has a row'); for (const f of ['F-sample-one-01', 'F-sample-two-01']) assert.ok(x.open.includes(f) || x.open.includes(`The sample fact ${f} holds`), `${f} is not in the memo's fold: ${x.open}`);
  await d.unfold(); assert.ok(d.rows().some((e) => (e.attrs['data-event'] || '').includes('F-sample-lone-01')) || d.text().includes('F-sample-lone-01'), 'the fact with no memo is nowhere');
});
test('AC5: each commit on a branch not merged is folded into its branch\'s row, from the list, before GitHub is asked for the branch', async () => {
  const r = sample(); const before = await listOf(SD, r); let open; const d = await on(r, (gh) => { before(gh); open = gh.hold((e) => /\/compare\//.test(e.url)); }); await d.pass(20000); const x = await d.see(SD, 'branch/build/builder/open'); open(); assert.ok(x, 'no row for the branch'); for (const n of ['One', 'Two', 'Three']) assert.ok(x.open.includes(`${n} step on the open branch`), `${n}: ${x.open}`); assert.match(x.closed, /^3 changes/);
});
test('AC6: with 330 pull requests the list carries every one, and the phone asks GitHub for one page: those changed since', { timeout: 300000 }, async () => {
  const r = sample(); const l = many(r); const d = await on(r, await listOf(SD, r, l)); await d.pass(130000); assert.ok(!greyed(d), 'the setting: the grey is gone'); const x = await d.see(SD, 'pull request/2'); assert.ok(x && x.open.includes('Sample pull request 2,'), 'the second oldest has no row');
  const pages = d.gh.log.filter((e) => e.repo === SD && ((/\/pulls\?/.test(e.url) && !/state=open/.test(e.url)) || (/pullRequests/.test(e.body || '') && !/states:\s*\[?OPEN\]?[^A-Z]/.test(e.body)))); const reads = d.calls.filter((c) => c.path === '/api/poll').length; assert.ok(pages.length <= Math.max(1, reads), `${pages.length} pages of pull requests in ${reads} reads`); assert.ok(!pages.some((e) => /after\\?"?:\s*\\?"[A-Za-z0-9+/=]{6,}|[?&]page=[2-9]/.test(`${e.url} ${e.body || ''}`)), 'a later page was asked for');
});
test('AC6: a pull request older than 320 others that was renamed, and one that was closed, since the list: the grey doesn\'t go until the list says so', { timeout: 300000 }, async () => {
  const r = sample(); const l = many(r); l[2] = { ...l[2], closed: undefined, updated: l[2].opened }; const lay = await listOf(SD, r, l); const at = NOW - MIN;
  const d = await on(r, (gh) => { lay(gh); const p = every(gh, SD); const a = p.find((x) => x.number === 2); a.title = 'Renamed since the list'; a.updated_at = new Date(at).toISOString(); const b = p.find((x) => x.number === 3); assert.equal(b.state, 'open', 'the setting'); const x = gh.p[SD]; x.pulls.splice(x.pulls.indexOf(b), 1); b.state = 'closed'; b.closed_at = b.updated_at = new Date(at).toISOString(); x.older.push(b); });
  let left = null; for (let i = 0; i < 60 && left === null; i += 1) { await d.pass(5000); if (!greyed(d)) left = i; } assert.ok(left !== null, 'the grey never went'); const a = await d.see(SD, 'pull request/2'); assert.ok(a && a.open.includes('Renamed since the list'), a ? a.open : 'no row'); const b = await d.see(SD, 'pull request/3'); assert.ok(b && !/\bopen\b|Waiting/i.test(b.open.replace(/reopened/g, '')), b ? b.open : 'no row');
});
test('J2: a branch rebased, merged or deleted since the list: once the grey is gone the page says what GitHub says', async () => {
  const r = sample(); const lay = await listOf(SD, r); drop(r, 'build/builder/gone'); add(r, [{ at: T(1), who: 'builder', branch: 'tmp', from: r.of.base, id: 're', message: `Rebased work${S}`, files: { 'src/rebased.txt': 'b\n' } }, { at: T(0.5), who: 'orchestrator', id: 'land', merge: 'landed', message: `Land the branch${S}`, files: {} }].map((x) => ({ ...x, ...(x.merge ? { merge: r.of.landed } : {}) }))); move(r, 'build/builder/rebased', r.of.re); drop(r, 'tmp');
  const d = await on(r, lay); await d.pass(130000); assert.ok(!greyed(d), 'the setting: the grey is gone'); const re = await d.see(SD, 'branch/build/builder/rebased'); assert.ok(re && re.open.includes('Rebased work') && !re.open.includes('Work on rebased'), re ? re.open : 'no row'); const gone = await d.see(SD, 'branch/build/builder/gone'); assert.ok(!gone || !/\bopen\b/i.test(gone.open), gone && gone.open); const land = await d.see(SD, 'branch/build/builder/landed'); assert.ok(!land || !/\bopen\b/i.test(land.open), land && land.open); assert.ok(await d.see(SD, `merge/${r.of.land}`), 'the merge has no row');
});
test('J2: a version 1 set alone on the release: the new desk takes none of it and reads the project itself, whole', async () => {
  const r = sample(); const set = await setWith(SD, r); assert.ok(set.version >= 2, `the maker makes version ${set.version}`); const v1 = { ...set, version: 1 }; for (const p of ['list', 'reads']) { const o = read(set[p]); o.version = 1; v1[p] = pack(o); }
  const d = await on(r, (gh) => gh.putSet(SD, v1)); await d.pass(240000); assert.ok(d.ready('list').length && d.ready('list').every((c) => Number(c.query.version) >= 2), JSON.stringify(d.ready('list').map((c) => c.query))); assert.ok((await d.see(SD, 'research/Q-301-memo.md')), 'the project was not read');
});
test('J2: main 0, 1 and 50 pushes ahead: a phone brought up to date from the older list holds the same steps as one with a list made new', { timeout: 600000 }, async () => {
  const r = sample(); const l = many(r, 20); const line = Array.from({ length: 50 }, (_, i) => ({ at: T(40) + i * 20 * MIN, who: 'chief-of-staff', message: `Push ${i + 1} of fifty${S}`, files: i % 10 === 3 ? { [`reviews/S-05${i}/_critic-round1.md`]: verdict('FAIL', `S-05${i}`, { outcome: `Round ${i}` }) } : i % 10 === 5 ? { [`library/facts/F-late-${i}-01.md`]: fact(`F-late-${i}-01`, 'Q-301') } : { [`docs/p${i}.md`]: 'p\n' } })); add(r, line);
  const steps = async (commit) => { const d = await on(r, await listOf(SD, r, l, { commit })); await d.pass(240000); assert.ok(!greyed(d), `the grey is still there, from ${commit}`); await d.go(PROJECT(SD)); await d.unfold(); return d.rows().map((e) => `${e.attrs['data-event']} | ${words(e)}`).sort(); };
  const up = (n) => git(r.dir, ['rev-parse', `main~${n}`]).trim(); const now = await steps(up(0)); assert.ok(now.length > 40, `the setting: ${now.length} rows`); assert.ok(now.some((x) => /_critic-round1/.test(x)), 'the rounds have no steps'); for (const n of [1, 50]) assert.deepEqual(await steps(up(n)), now, `${n} ahead`);
});
