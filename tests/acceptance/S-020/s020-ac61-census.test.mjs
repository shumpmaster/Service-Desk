// S-020 locked check. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft 4) before any work
// exists. Stdlib only. No adapter: this runs now, wherever the four repository copies are.
// AC61's one expected finding (specs/S-020.md:795-798, "The three checks stop card 11 found wrong", item 2). S-018's
// s018-ac61-census.test.mjs stands and runs from S-018 (its :27 may be red only with this finding, s020-supersede.mjs
// KNOWN_RED). This check runs AC61's census script ("The census, form by form", its words unchanged: the command
// after "**The check**", specs/S-020.md:1287, run from the root of this Service-Desk checkout, which holds
// specs/S-018.md and specs/_S-018-census.md, the files the script reads) on the four copies at the paths the script
// fixes (/home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio;
// at gate and Build runs the Orchestrator provides them, item 1), and allows the one finding S-019 named as
// expected (specs/S-019.md:62; specs/S-020.md:109): a merge card or a card in the portfolio's queue/ on a main branch.
// The allowance is exactly the two whole-line patterns of specs/S-020.md:796-797 (s020-supersede.mjs AC61_ALLOWED).
// It passes on the script's pass line (`census check: <n> lines, every file placed once`), or on output every line of
// which matches one of the two patterns, and then prints each such line as AC61's expected finding. It fails on any
// other line (a line on origin/item/P-005, a line naming two or more groups, a "no group" line for any other path,
// and every other line the script prints), on a script that exits with an error or prints nothing, and when any of
// the four repositories, or item/P-005, cannot be read (the script runs git with check=True).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-018/s018-lib.mjs';
import { AC61_ALLOWED, isExpectedFinding, tolerated, KNOWN_RED } from './s020-supersede.mjs';

const SPEC = 'specs/S-020.md';
const REPOS = ['/home/user/Service-Desk', '/home/user/Model-Lab', '/home/user/Personal-Org-Operating-Model', '/home/user/portfolio'];
const PASS = /^census check: \d+ lines, every file placed once$/;

// The allowance, held to the records it writes out (specs/S-020.md:795-798), on lines in the script's own form
// (`<project> <rev> <path>: <groups or "no group">`). Runs now.
test('AC61 (S-020 item 2): the allowance is the two whole-line patterns, a merge card on any main branch or a card in the portfolio\'s queue/, and nothing wider', () => {
  assert.equal(AC61_ALLOWED.length, 2);
  const yes = [
    'SD origin/main queue/Q-028-merge-by-hand.md: no group',
    'SD origin/main queue/Q-028-merge-conflict.md: no group',
    'ML origin/main queue/P-002-merge-conflict.md: no group',
    'PO origin/main queue/Q-1-merge-by-hand.md: no group',
    'PF origin/main queue/P-001-stop-1.md: no group',
    'PF origin/main queue/anything at all.md: no group',
    'PF origin/main queue/README.md: no group',
  ];
  const no = [
    'SD origin/item/P-005 queue/Q-028-merge-by-hand.md: no group', // on item/P-005
    'SD origin/main queue/Q-028-merge-by-hand.md: SD-F01, SD-F02', // two groups place it
    'SD origin/main queue/Q-028-merge-by-hand.md: SD-F01', // one group (not a finding the script prints, but not this one)
    'SD origin/main queue/Q-028-merge-by-hands.md: no group',
    'SD origin/main queue/sub/Q-028-merge-by-hand.md: no group',
    'SD origin/main queue/Q-028-stop-1.md: no group', // a card of another form on Service-Desk
    'SD origin/main questions/x.md: no group',
    'PF origin/main queue/sub/x.md: no group', // not in queue/ itself
    'PF origin/main ideas/x.md: no group',
    'PF origin/item/P-005 queue/x.md: no group',
    'XX origin/main queue/Q-1-merge-by-hand.md: no group',
    ' SD origin/main queue/Q-028-merge-by-hand.md: no group',
    'SD origin/main queue/Q-028-merge-by-hand.md: no group ',
    'no line: SD-F84',
    'two lines: SD-F01',
    'line for no form: SD-F99',
    'rule names no J1 source: SD-F01',
    'not shown with no reason: SD-F01',
    'neither rule nor not shown: SD-F01',
    '',
  ];
  const errs = [];
  for (const l of yes) if (!isExpectedFinding(l)) errs.push(`not allowed, but it is the finding: ${JSON.stringify(l)}`);
  for (const l of no) if (isExpectedFinding(l)) errs.push(`allowed, but it is not the finding: ${JSON.stringify(l)}`);
  // The same allowance governs S-018's standing :27 (s020-node-test.mjs), on its message's lines.
  const k = KNOWN_RED['s018-ac61-census.test.mjs'][0];
  if (!tolerated(k, `the census check found:\n${yes[0]}\n${yes[4]}`)) errs.push('S-018\'s :27 with only the expected finding is not allowed');
  if (tolerated(k, `the census check found:\n${yes[0]}\n${no[0]}`)) errs.push('S-018\'s :27 with another line beside the finding is allowed');
  if (tolerated(k, 'the census check found:\n')) errs.push('S-018\'s :27 with an empty finding is allowed');
  if (tolerated(k, `the census check found:\n${Array(60).fill(yes[0]).join('\n')}`)) errs.push('S-018\'s :27 with its message cut at 60 lines is allowed');
  if (tolerated(k, 'the census check reads these repositories, which are not there: /home/user/portfolio')) errs.push('S-018\'s :27 with a repository not there is allowed');
  if (tolerated(k, 'the census check did not run to its end (exit 1):\n')) errs.push('S-018\'s :27 with the script failing is allowed');
  assert.deepEqual(errs, []);
});

test('AC61 (S-020 item 2): the census script, run on the four copies, passes or finds only the expected finding (a merge card or a portfolio queue card on a main branch)', (t) => {
  const s = fs.readFileSync(path.join(ROOT, SPEC), 'utf8');
  const m = /\*\*The check\*\*[^\n]*\n\n```\n(python3 -c '.*')\n```/.exec(s);
  assert.ok(m, `the command line for the census check was not found under "The census, form by form" in ${SPEC}`);
  for (const f of ['specs/S-018.md', 'specs/_S-018-census.md']) assert.ok(fs.existsSync(path.join(ROOT, f)), `${f}, which AC61's script reads, is not in this checkout`);
  const missing = REPOS.filter((r) => !fs.existsSync(r));
  assert.deepEqual(missing, [], `AC61's census reads the four repository copies, and these are not there: ${missing.join(', ')} (at gate and Build runs the Orchestrator provides them, specs/S-020.md:794)`);
  const p = spawnSync('sh', ['-c', m[1]], { cwd: ROOT, encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 28 });
  const out = (p.stdout || '').trim();
  assert.equal(p.status, 0, `the census script did not run to its end (exit ${p.status}; a repository or item/P-005 that cannot be read ends it with an error):\n${(p.stderr || '').slice(-1500)}`);
  assert.ok(out, 'the census script printed nothing');
  if (PASS.test(out)) return;
  const lines = out.split('\n');
  const other = lines.filter((l) => !isExpectedFinding(l));
  assert.deepEqual(other, [], `the census found more than AC61's one expected finding (specs/S-020.md:795-798); these lines are not it:\n${other.slice(0, 80).join('\n')}`);
  for (const l of lines) t.diagnostic(`AC61's expected finding (specs/S-019.md:62; specs/S-020.md:795-798): ${l}`);
});
