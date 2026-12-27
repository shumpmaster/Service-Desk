// One sample project whose pull requests, checks of main and deploys are J4's: each case on a commit of its own, named by
// what it holds. The runs, steps, statuses and deployments have GitHub's own forms (s036-github.mjs). Not a test file.
import { repo, order, start, spec, git, iso, HOUR, NOW, SD } from './s036-repo.mjs';
import { record } from '../S-027/s027-pulls.mjs';
import { makeHub, job } from './s036-github.mjs';

export const T = (h) => NOW - h * HOUR + 7 * 60000;
const body = (x) => `## What this means for you\n${x}.\n\nMilestone: M1\n`;
// Pull requests: [number, title, merged (hours ago) or null]
export const PRS = [[51, 'All of its checks passed', 200], [52, 'Its test failed'], [53, 'Its build failed too'], [54, 'It waits for the owner'], [55, 'The owner asked for changes'], [56, 'No reason is recorded'], [57, 'One was cancelled'], [58, 'It ran out of time'], [59, 'One still runs'], [60, 'It passed when run again'], [61, 'It has a newer commit since'],
  [71, 'Three failures and a deploy', 90], [72, 'A deploy that broke', 80], [73, 'A deploy the owner refused', 70], [74, 'A deploy that was replaced', 60], [75, 'A deploy that waits', 50], [76, 'A deploy approved a minute ago', 40], [77, 'A deploy that went well', 30], [78, 'A check of main with no reason', 20], [79, 'A check of main that passed when run again', 15]];
export function checked() {
  const c = [start(T(500))];
  for (const [n, title, at] of PRS) {
    const h = at ? at + 5 : 160 - (n - 50) * 10; c.push({ at: T(h), who: 'builder', branch: `build/builder/p${n}`, id: `tip${n}`, message: `Build p${n}\n\nOutcome: a sample\nMilestone: M1\nAgent-Session: session_01Checked0000000000000`, files: { [`src/p${n}.txt`]: 'a\n' } });
    if (at) c.push({ at: T(at), who: 'orchestrator', id: `m${n}`, merge: `build/builder/p${n}`, message: `Merge pull request #${n} from shumpmaster/build/builder/p${n}\n\n${title}\n\n${body('A sample')}`, files: {} });
  }
  // a commit of main that is folded into a step of its own making, one that is a row, and the newest one
  c.push({ at: T(100), who: 'chief-of-staff', id: 'folded', message: 'File spec S-021\n\nMilestone: M1\nAgent-Session: session_01Checked0000000000000', files: { 'specs/S-021.md': spec('S-021', 'A spec with a commit folded in', 'draft') } });
  c.push({ at: T(10), who: 'chief-of-staff', id: 'plain', message: 'A commit with nothing on it\n\nOutcome: a sample\nMilestone: M1\nAgent-Session: session_01Checked0000000000000', files: { 'docs/plain.md': 'a\n' } });
  c.sort((a, b) => a.at - b.at); const r = repo(SD, order(c));
  r.plain = PRS.map(([number, title, at]) => ({ number, title, body: body('A sample'), branch: `build/builder/p${number}`, tip: r.of[`tip${number}`], opened: T((at ? at + 5 : 160 - (number - 50) * 10) - 1), files: [`src/p${number}.txt`], ...(at ? { merged: T(at), updated: T(at), merge: r.of[`m${number}`], message: git(r.dir, ['log', '-1', '--format=%B', r.of[`m${number}`]]).trim() } : {}) }));
  r.pulls = r.plain.map((p) => { const y = record(SD, p); y.base.sha = git(r.dir, ['merge-base', p.merge ? `${p.merge}^1` : 'main', p.tip]).trim(); return y; }); return r;
}
export const GONE = ['d'.repeat(40), 'e'.repeat(40)]; // two commits main once held: no list has a row for them
const TESTS = ['failure', 'Tests']; const RULES = ['failure', 'Governance checks'];
// GitHub's record of them. `more(hub)` adds to it.
export async function hubOf(r, more = null, { now = () => NOW } = {}) {
  const hub = makeHub({ [r.name]: r }, { now }); const at = (n) => r.plain.find((p) => p.number === n).opened + 6e4; const tip = (n) => r.of[`tip${n}`]; const x = r.name;
  // a pull request's three workflows: governance (with its owner-signal job), desk-build and pr-body
  const pr = (n, { gov = ['success'], build = ['success'], other = ['success'], run = {}, sha = tip(n), when = at(n) } = {}) => { const o = { event: 'pull_request', sha, branch: `build/builder/p${n}`, at: when }; const g = hub.run(x, { ...o, name: 'governance', jobs: [job('governance', ...gov), job('owner-signal')], ...run }); hub.run(x, { ...o, name: 'desk-build', jobs: [job('build', ...build)] }); hub.run(x, { ...o, name: 'pr-body', jobs: [job('pr-body', ...other)] }); return g; };
  pr(51, { gov: TESTS, when: at(51) - 3e4 }); pr(51, { gov: ['success'], other: ['skipped'], when: at(51) + 6e5 }); hub.foreign(x, tip(51), 'another-check', 'failure'); hub.status(x, tip(51), 'owner-verdict', 'failure', 'CI code changed · check the PR');
  pr(52, { gov: TESTS }); hub.status(x, tip(52), 'owner-verdict', 'pending', 'Owner verdict needed');
  pr(53, { gov: RULES, build: ['failure', 'Build and test'] }); hub.status(x, tip(53), 'owner-verdict', 'pending', 'Owner verdict needed');
  pr(54, { gov: RULES }); hub.status(x, tip(54), 'owner-verdict', 'pending', 'Owner verdict needed · risk path: src/config'); hub.status(x, tip(54), 'owner-questions', 'pending', '1 open question(s)');
  pr(55, { gov: RULES }); hub.status(x, tip(55), 'owner-verdict', 'pending', 'Owner verdict needed', NOW - 9e6); hub.status(x, tip(55), 'owner-verdict', 'failure', 'Owner requested changes', NOW - 8e6);
  pr(56, { gov: RULES }); hub.status(x, tip(56), 'owner-verdict', 'error', 'CI code changed · check the PR');
  pr(57, { build: ['cancelled', 'Build and test'] }); pr(58, { build: ['timed_out', 'Build and test'] });
  pr(59); hub.run(x, { name: 'desk-build', event: 'pull_request', sha: tip(59), branch: 'build/builder/p59', at: NOW - 3e5, status: 'in_progress', jobs: [job('build', null)] });
  pr(60, { run: { attempt: 2, earlier: [{ at: at(60), jobs: [job('governance', ...TESTS), job('owner-signal')] }], at: at(60) + 6e5 } }); pr(61);
  const main = (sha, o) => hub.run(x, { sha, ...o }); const w = (n) => r.plain.find((p) => p.number === n).merged; const OK = hub.said('approved');
  const go = (n) => [['waiting', w(n) + 6e4], ['queued', w(n) + 66e4], ['in_progress', w(n) + 67e4]];
  for (const n of [71, 72, 73, 74, 75, 76, 77]) main(r.of[`m${n}`], { at: w(n) + 2e4, jobs: [job('governance', ...(n === 71 ? TESTS : ['success'])), job('owner-signal', 'skipped')] });
  main(r.of.m71, { name: 'desk-build', at: w(71) + 2e4, ended: w(71) + 9e5, jobs: [job('build', 'timed_out', 'Browser check')] }); main(r.of.m71, { name: 'scrub-proof', event: 'schedule', at: w(71) + 36e5, jobs: [job('guard'), job('proof', 'failure', 'Check (PASS or FAIL only)')] });
  hub.deploy(x, { sha: r.of.m71, at: w(71) + 3e4, states: [...go(71), ['success', w(71) + 72e4]], conclusion: 'success', approvals: [OK] });
  hub.deploy(x, { sha: r.of.m72, at: w(72) + 3e4, states: [...go(72), ['failure', w(72) + 72e4]], conclusion: 'failure', approvals: [OK] });
  hub.deploy(x, { sha: r.of.m73, at: w(73) + 3e4, states: [['waiting', w(73) + 6e4], ['failure', w(73) + 7e5]], conclusion: 'failure', approvals: [hub.said('rejected')] });
  hub.deploy(x, { sha: r.of.m74, at: w(74) + 3e4, states: [['error', w(74) + 7e5]], conclusion: 'cancelled' });
  hub.deploy(x, { sha: r.of.m75, at: w(75) + 3e4, states: [['waiting', w(75) + 6e4]], status: 'waiting', conclusion: null });
  hub.deploy(x, { sha: r.of.m76, at: w(76) + 3e4, states: [['waiting', w(76) + 6e4], ['queued', NOW - 6e4], ['in_progress', NOW - 5e4]], status: 'in_progress', conclusion: null, approvals: [OK] });
  hub.deploy(x, { sha: r.of.m77, env: 'production', event: 'workflow_dispatch', at: w(77) + 3e4, states: [...go(77), ['success', w(77) + 72e4]], conclusion: 'success', approvals: [hub.said('approved', 'production')] });
  main(r.of.m78, { at: w(78) + 2e4, jobs: [job('governance', ...RULES), job('owner-signal', 'skipped')] });
  main(r.of.m79, { at: w(79) + 6e5, attempt: 2, earlier: [{ at: w(79) + 2e4, jobs: [job('governance', ...TESTS)] }], jobs: [job('governance')] });
  main(r.of.folded, { at: T(100) + 2e4, jobs: [job('governance', ...TESTS)] });
  // what makes no step: workflows that check nothing, a fork's own main, a pull request's run on a branch called main, one still running
  for (const name of ['desk-notify', 'orchestrator', 'desk-ready-list']) main(r.of.plain, { name, event: 'schedule', at: T(9), jobs: [job('notify', 'failure', 'Run')] });
  main(r.of.plain, { at: T(9), event: 'pull_request', jobs: [job('governance', ...TESTS)], fork: 'someone-else' }); main(r.of.plain, { at: T(9.5), jobs: [job('governance', ...TESTS)], fork: 'someone-else' }); main(r.of.plain, { at: NOW - 3e5, status: 'in_progress', jobs: [job('governance', null)] });
  for (const sha of GONE) main(sha, { at: T(300), jobs: [job('governance', ...TESTS)] });
  hub.of[x].notify = 140; if (more) await more(hub); return hub.listen();
}
