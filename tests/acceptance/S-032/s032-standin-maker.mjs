// The proof's maker (S032_DESK): the desk's own of today, with a head put at the front of the list behind it. Check
// author. No model for the build. Not a test file.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { file, headOf } from './s032-standin-head.mjs';

const F = process.env.S032_DESK; const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1]; const here = path.dirname(fileURLToPath(import.meta.url)); const tool = [path.join(here, 'ready-list-today.mjs'), path.join(here, '../../../src/tools/ready-list.mjs')].find((f) => fs.existsSync(f)); // the first: in the weekly check's copy of the desk
const run = (o) => { const r = spawnSync(process.execPath, [tool, ...Object.entries(o).flatMap(([k, v]) => [`--${k}`, v])], { stdio: ['inherit', 'inherit', 'inherit'], env: { ...process.env, NODE_OPTIONS: '' } }); if (r.status !== 0) process.exit(r.status ?? 1); };
const list = (d) => fs.readdirSync(d).find((f) => f.includes(a.commit) && f.endsWith('-list.json.gz')); const open = (f) => zlib.gunzipSync(fs.readFileSync(f)).toString();
if (a.out) {
  run(a); const n = list(a.out); if (n) { const f = path.join(a.out, n); fs.writeFileSync(f, file(JSON.parse(open(f)), headOf, (t) => { console.log(t); if (F !== 'prints-only' && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${t}\n`); })); } process.exit(0);
}
const theirs = open(path.join(a.against, list(a.against))); const o = JSON.parse(theirs); const { head, ...bare } = o;
{ // today's comparison, over the same set without its head
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 's032-')); fs.cpSync(a.against, d, { recursive: true }); fs.writeFileSync(path.join(d, list(d)), zlib.gzipSync(JSON.stringify(bare))); run({ ...a, against: d }); fs.rmSync(d, { recursive: true });
}
const mine = JSON.parse(zlib.gunzipSync(file(bare)).toString()).head; if (F !== 'against' && JSON.stringify(mine) !== JSON.stringify(head)) { console.error('The head differs.'); process.exit(1); }
