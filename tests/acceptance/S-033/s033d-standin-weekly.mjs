// The proof's weekly script (S033D_DESK): the desk's own of today, with a look at the packed files behind it, and the
// same with one fault (s033d-standin.mjs, FAULTS, "wk-"). Check author. Nothing here is a model for the build. Not a
// test file.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const F = process.env.S033D_DESK; const args = process.argv.slice(2); const today = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../src/tools/ready-weekly.mjs'), ...args], { encoding: 'utf8' }); const say = (bad) => process.stdout.write((today.stdout + today.stderr).replace(bad ? /^PASSED.*\n/m : /$^/, '')); if (today.status !== 0 || F === 'wk-none') { say(false); process.exit(today.status ?? 1); }
const project = args[args.indexOf('--project') + 1]; const get = (p, ...h) => { const r = spawnSync('gh', ['api', '--method', 'GET', '--include', ...h, p], { maxBuffer: 1 << 30 }).stdout; return r.subarray(r.indexOf('\r\n\r\n') + 4); };
const all = JSON.parse(get(`repos/${project}/releases/tags/desk-ready-list`)).assets; const file = (a) => get(`repos/${project}/releases/assets/${a.id}`, '-H', 'accept: application/octet-stream'); let code = 0;
for (const a of all.filter((x) => x.name.endsWith('-reads.json.gz'))) {
  const b = all.find((x) => x.name === a.name.replace(/gz$/, 'br')); if (!b) { if (F === 'wk-missing') { console.log('  DIFFERENT: no packed file'); code = 1; } continue; } const br = file(b); let same = false; try { same = zlib.brotliDecompressSync(br).equals(zlib.gunzipSync(file(a))); } catch { /* it won't open */ }
  if (!same) { console.log('  DIFFERENT: the packed records'); code = 1; } if (project.endsWith('/Service-Desk') && br.length > 5e6 && F !== 'wk-no-sign') console.log('Time for the first piece.');
}
say(code); process.exit(code);
