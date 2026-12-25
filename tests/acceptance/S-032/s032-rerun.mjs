// S-032 J1: "S-027's refusal tests and S-030's and S-031's greyed-map checks are run again on a list with a head." Runs
// those locked files, unchanged, with a head at the front of every list a set holds, whatever its size, and the list
// sent in pieces, so that the head is there before the rest (s032-rerun-hook.mjs). Check author, from specs/S-032.md
// (frozen 2026-12-24). README.md, "To be run before the build is accepted".
//   S018_CLONES=<folder> node tests/acceptance/S-032/s032-rerun.mjs [refuse] [merges] [checking] [grey]     all four if none is named
// It ends with 1 when a check fails, a file is not there, or no list with a head went out.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)); const all = path.join(here, '..');
// Two of the refusal tests ask that no row of a refused list is ever painted, where the refusal can only be known once
// the whole file is in. S-032 changes those words (S-027 AC5: "Rows of a head may show, greyed, … and go if it is
// refused"), so with a head they don't hold; s032-wrong.test.mjs holds the new ones.
const CHANGED = ['a first part cut short', 'bytes that do not match GitHub\'s SHA-256'];
const FILES = { refuse: ['S-027/s027-refuse.test.mjs', CHANGED], merges: ['S-030/s030-merges.test.mjs', []], checking: ['S-031/s031-checking.test.mjs', []], grey: ['S-031/s031-glass-grey.test.mjs', []] };
if (process.env.S032_DESK) throw new Error('S032_DESK is for S-032\'s own files: the stand-in\'s page is no page for these');
const asked = process.argv.slice(2); for (const a of asked) if (!FILES[a]) throw new Error(`no such part: ${a} (${Object.keys(FILES).join(', ')})`);
const out = []; for (const name of asked.length ? asked : Object.keys(FILES)) {
  const [file, skip] = FILES[name]; const f = path.join(all, file); if (!fs.existsSync(f)) { out.push([file, 'NOT THERE']); continue; }
  const tell = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 's032-again-')), 'told'); fs.writeFileSync(tell, ''); const env = { ...process.env, S032_TELL: tell, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${pathToFileURL(path.join(here, 's032-rerun-hook.mjs')).href}`.trim() }; delete env.NODE_TEST_CONTEXT;
  const code = await new Promise((k) => { spawn(process.execPath, ['--test', '--test-reporter=spec', ...skip.map((s) => `--test-skip-pattern=${s}`), f], { env, stdio: 'inherit' }).on('close', k); });
  const heads = fs.readFileSync(tell, 'utf8').split('\n').filter(Boolean).length; out.push([file, code === 0 && heads ? 'passed' : 'FAILED', `${heads} lists with a head went out`, ...skip.map((s) => `left out, its words changed: "${s}"`)]);
}
console.log('\nS-032 J1, run again on a list with a head:'); for (const l of out) console.log(`  ${l.join('; ')}`); process.exitCode = out.every((l) => l[1] === 'passed') ? 0 : 1;
