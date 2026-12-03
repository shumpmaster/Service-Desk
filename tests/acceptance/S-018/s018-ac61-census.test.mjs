// join-test: S-018/J1-census
// AC61 (specs/S-018.md line 211): every record form of the census and each form this spec adds has
// exactly one line under "The census, form by form", and every tracked file of the four connected
// projects at their main branches, and every file item/P-005 adds, is placed by exactly one form or
// group. Locked as the spec's own check, run as written: the command under "The census, form by form"
// (`python3 -c '... exec(... s018-census-check ...)'`), from the root of this Service-Desk checkout,
// which holds the spec and the census. Its logic is the spec's and is not rewritten here. It reads the
// four repositories where the script names them (/home/user/Service-Desk, /home/user/Model-Lab,
// /home/user/Personal-Org-Operating-Model, /home/user/portfolio), at origin/main and origin/item/P-005.
// Its pass is the one line `census check: 185 lines, every file placed once`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, specText } from './s018-lib.mjs';

const PASS = 'census check: 185 lines, every file placed once';
const REPOS = ['/home/user/Service-Desk', '/home/user/Model-Lab', '/home/user/Personal-Org-Operating-Model', '/home/user/portfolio'];

test('AC61: the spec carries its census check and the command that runs it', () => {
  const s = specText();
  assert.match(s, /<!-- s018-census-check:begin -->\n```python\n[\s\S]*?```\n<!-- s018-census-check:end -->/);
  assert.ok(fs.existsSync(path.join(ROOT, 'specs/_S-018-census.md')), 'specs/_S-018-census.md (the census) is not in the checkout');
});

test('AC61: the census check, run as the spec writes it, prints its pass line', () => {
  const s = specText();
  // The command, exactly as the spec gives it (the fenced block after "**The check**").
  const m = /\*\*The check\*\*[^\n]*\n\n```\n(python3 -c '.*')\n```/.exec(s);
  assert.ok(m, 'the spec\'s command line for the census check was not found');
  const missing = REPOS.filter((r) => !fs.existsSync(r));
  assert.deepEqual(missing, [], `the census check reads these repositories, which are not there: ${missing.join(', ')}`);
  const shallow = REPOS.filter((r) => spawnSync('git', ['-C', r, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).stdout.trim() === 'true');
  const p = spawnSync('sh', ['-c', m[1]], { cwd: ROOT, encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 28 });
  const out = (p.stdout || '').trim();
  const hint = shallow.length ? `\n(these clones are shallow, so \`git diff origin/main...origin/item/P-005\` finds no merge base: ${shallow.join(', ')}; the check needs their full history, e.g. \`git -C <repo> fetch --unshallow\`)` : '';
  assert.equal(p.status, 0, `the census check did not run to its end (exit ${p.status}):\n${(p.stderr || '').slice(-1200)}${hint}`);
  assert.equal(out, PASS, `the census check found:\n${out.split('\n').slice(0, 60).join('\n')}`);
});
