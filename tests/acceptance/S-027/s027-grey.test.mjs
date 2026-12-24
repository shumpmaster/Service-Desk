// S-027 AC1, AC4: a new phone with a ready-made list ends its grey within the first minute's calls, for each project as
// it really is. "The comparison, which goes in calls of its own, does not wait for the next minute" (AC4). No time is
// held to AC1 here (s027-measure.mjs does that). Calls come back a minute after they were made (AC8), so a grey that waits for
// them goes after 59 seconds or more, and one that does not within a few: NEXT parts the two, far from both.
// Check author, 23 December 2026. Why no earlier check saw it: README.md, "The grey and the minute's calls".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { P, SD, ML, PO, PF, HOUR, sleep, makeSet, git, head, push, stopRecord, STOP_FILE } from './s027-world.mjs';
import { startDesk } from './s027-desk.mjs';
import { makeGitHub } from './s027-github.mjs';
import { append, scratch, smallProject, serviceDesk, portfolio, question, T0 } from './s027-projects.mjs';
import { phone } from './s027-phone.mjs';

const NEXT = 50000;
const clones = process.env.S018_CLONES;
// The projects at the freeze and the set one push behind, as AC1 has them and s027-measure.mjs takes them.
const PINS = { [SD]: '6ccaf353c119dc4c8afedb35f57d0bc824e5c754', [ML]: '32f1010910ca0bc3cf60c6689f8770c50a0ae2b6', [PO]: '0c12cb8fc1a48040cbf2a830ebf00ba6cab90c65', [PF]: '7ca0159ca3a2e7520e2f93973696bba9eb204e54' };
const RECORD = /^(docs\/(LEDGER\.md|projects\/|sessions\/)|specs\/|reviews\/|research\/|library\/|questions\/|decisions\/|queue\/|status\/|dispatch-log\/|intake\/)/;
function real(name) {
  const from = path.join(clones, name); const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'g-')), name); const main = (sha) => { for (const r of ['heads', 'remotes/origin']) git(dir, ['update-ref', `refs/${r}/main`, sha]); };
  execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, dir]); git(dir, ['fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*']); git(dir, ['checkout', '-q', '--detach', PINS[name]]); main(PINS[name]);
  const s = { name, dir, shas: [] }; if (name === SD && !git(dir, ['ls-tree', PINS[name], STOP_FILE]).trim()) append(dir, [{ at: Date.parse('2026-12-22T15:00:00Z'), message: 'File the stop record', files: { [STOP_FILE]: stopRecord() } }]);
  if (name === PF) return s;
  const line = git(dir, ['rev-list', '--first-parent', '-60', 'main']).trim().split('\n');
  for (let i = 0; i + 1 < line.length && !s.behind; i += 1) { const n = git(dir, ['diff', '--name-only', line[i + 1], line[i]]).trim().split('\n').filter((f) => RECORD.test(f)).length; if (n >= 1 && n <= 5) { if (i) main(line[i]); s.behind = line[i + 1]; } }
  assert.ok(s.behind, `${name}: no push of 1 to 5 record files`); return s;
}
// Opens the project's page on a new phone, on the wall's own clock, and tells when the grey went and what was asked.
async function firstMinute(t, samples, repo, commit) {
  const set = await makeSet(samples[repo], { commit, at: '2026-12-22T15:30:00Z' }); const gh = makeGitHub(samples, { now: Date.now }); gh.putSet(repo, set, { at: Date.now() - 6e5 });
  const standin = process.env.S027_DESK ? (await import('./s027-standin.mjs')).standin(process.env.S027_DESK) : null; const desk = await startDesk({ fetch: gh.fetch, standin }); const p = await phone({ url: desk.url, start: Date.now(), speed: 1 }); t.after(async () => { await p.close().catch(() => {}); await desk.close(); });
  const s = await p.open(P(repo)); const mine = (api) => desk.calls.filter((c) => c.path === `/api/${api}` && c.body && String(c.body.project).endsWith(repo)).map((c) => c.at);
  await s.greyed(60000); let gone = null; for (const end = Date.now() + 200000; Date.now() < end && gone === null; await sleep(100)) { const f = (await s.frames()).find((x) => x.ids.length && x.grey === false); if (f) gone = f.t; }
  assert.notEqual(gone, null, `${repo}: the grey never went`); const checks = mine('poll'); assert.ok(checks.length, `the setting: ${repo} was never checked`); const spent = mine('blobs').filter((at) => at < gone).length;
  t.diagnostic(`${repo}: grey gone ${((gone - checks[0]) / 1000).toFixed(1)} s after the project's first check, with ${spent} blob calls and ${checks.filter((at) => at < gone).length} checks`);
  assert.ok(gone - checks[0] < NEXT, `${repo}: the grey went only with the next minute's calls, ${((gone - checks[0]) / 1000).toFixed(0)} s after the project's first check and with ${spent} blob calls`);
  assert.deepEqual(p.errors, []);
}
test('AC1, AC4: each project as it was at the freeze: a new phone\'s grey ends within the first minute\'s calls', async (t) => {
  assert.ok(clones, 'set S018_CLONES to the folder that holds the clones of the three projects and the portfolio: without them this fault goes unseen (README.md)');
  const samples = Object.fromEntries([SD, ML, PO, PF].map((n) => [n, real(n)]));
  for (const repo of [SD, ML, PO]) await t.test(repo, (u) => firstMinute(u, samples, repo, samples[repo].behind));
});

// Made up, so it needs no clones. A project's grey may not go before the stop record on Service-Desk's main is read
// (AC2), so however many steps wait on the owner in Service-Desk, that read may not wait behind them for the next minute.
for (const many of [45, 120]) {
  test(`AC2, AC4: with ${many} questions waiting in Service-Desk, another project's grey on a new phone still ends within the first minute's calls`, async (t) => {
    const sd = serviceDesk({ waits: false }); sd.shas.push(...append(sd.dir, Array.from({ length: many }, (_, i) => ({ at: T0 + (300 + i) * HOUR, who: 'chief-of-staff', message: `Ask sample question ${i + 1}`, files: { [`questions/P-001-many-${i + 1}.md`]: question(`Sample question ${i + 1} of many: may the sample go on?`) } }))));
    const samples = { [SD]: sd, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }; const commit = head(samples[ML]); push(samples[ML], 1, T0 + 440 * HOUR); await firstMinute(t, samples, ML, commit);
  });
}
