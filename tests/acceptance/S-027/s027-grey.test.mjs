// S-027 AC1, AC4: a new phone with a ready-made list ends its grey within the first minute's calls, for each project as
// it really is. "The comparison, which goes in calls of its own, does not wait for the next minute" (AC4). No time is
// held here (s027-measure.mjs does that): the grey must be gone before the desk's next check of the project, which comes
// once a minute (AC8). A list that waits for that has used up its minute's calls, however fast the machine or the signal.
// Check author, 23 December 2026. Why no earlier check saw it: README.md, "The grey and the minute's calls".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { P, SD, ML, PO, PF, sleep, makeSet, git, stopRecord, STOP_FILE } from './s027-world.mjs';
import { startDesk } from './s027-desk.mjs';
import { makeGitHub } from './s027-github.mjs';
import { append, scratch } from './s027-projects.mjs';
import { phone } from './s027-phone.mjs';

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
  assert.ok(!checks.slice(1).some((at) => at < gone), `${repo}: the grey went only after the desk's next check of the project, ${((gone - checks[0]) / 1000).toFixed(0)} s after its first and with ${spent} blob calls: the first minute's calls did not do`);
  assert.deepEqual(p.errors, []);
}
test('AC1, AC4: each project as it was at the freeze: a new phone\'s grey ends within the first minute\'s calls', { skip: clones ? false : 'needs S018_CLONES' }, async (t) => {
  const samples = Object.fromEntries([SD, ML, PO, PF].map((n) => [n, real(n)]));
  for (const repo of [SD, ML, PO]) await t.test(repo, (u) => firstMinute(u, samples, repo, samples[repo].behind));
});
