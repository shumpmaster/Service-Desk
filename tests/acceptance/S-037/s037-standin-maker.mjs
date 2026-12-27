// The proof's maker (README.md, "The proof"): today's own maker, and behind it the packed files S-037 asks. It shows that
// s037-maker.test.mjs can pass and what each check catches. Never the desk's. Check author. Stdlib only. Not a test file.
//   S037_MAKER=<this file> [S037_FAULT=<fault>] node --test tests/acceptance/S-037/s037-maker.test.mjs
//   S037_FAULT   cut | no-block | each-two-minutes | quiet
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const F = process.env.S037_FAULT || ''; const C = zlib.constants; const argv = process.argv.slice(2); const arg = (k) => { const i = argv.indexOf(`--${k}`); return i < 0 ? null : argv[i + 1]; };
const MAKER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../src/tools/ready-list.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's037-sm-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const a = argv.map((x, i) => (argv[i - 1] === '--out' || argv[i - 1] === '--against' ? tmp : x === '--against' ? '--out' : x)); const env = { ...process.env, NODE_OPTIONS: '', GITHUB_STEP_SUMMARY: '' }; const r = spawnSync(process.execPath, [MAKER, ...a], { env, encoding: 'utf8' }); if (r.status !== 0 || !fs.readdirSync(tmp).length) { process.stderr.write(r.stderr); process.exit(r.status ?? 1); }
const of = (part) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(tmp, fs.readdirSync(tmp).find((f) => f.endsWith(`-${part}.json.gz`))))));
const list = { ...of('list'), version: 2 }; const reads = { ...of('reads'), version: 2 }; const commit = arg('commit');
const say = (t) => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${t}\n`); };
const isHead = 'head' in list; let slow = false;
const t0 = Date.now(); const real = (b) => zlib.brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: slow ? 9 : 11, [C.BROTLI_PARAM_LGWIN]: 24 } });
async function packed(b, block) {
  const one = async (q) => { if (!block || F === 'no-block') return zlib.brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } }); const z = zlib.createBrotliCompress({ params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } }); const out = []; z.on('data', (d) => out.push(d)); const i = b.indexOf(10) + 1; if (i) { z.write(b.subarray(0, i)); await new Promise((k) => z.flush(C.BROTLI_OPERATION_FLUSH, k)); } z.end(b.subarray(i)); await new Promise((k) => z.on('end', k)); return Buffer.concat(out); };
  if (F === 'each-two-minutes') slow = false; const t = Date.now(); let x = await one(slow ? 9 : 11); if (!slow && Date.now() - (F === 'each-two-minutes' ? t : t0) > 12e4) { slow = true; say('packed at level 9: level 11 took over 2 minutes'); x = await one(9); } let same = false; try { same = zlib.brotliDecompressSync(x).equals(b); } catch { /* it won't open */ } return same ? x : null;
}
const text = (o) => { const { head, ...rest } = o; return Buffer.from(head ? `${JSON.stringify({ kind: rest.kind, project: rest.project, version: 2, commit: rest.commit, made_at: rest.made_at, run: rest.run, part: rest.part, head }).slice(0, -1)},\n${JSON.stringify(Object.fromEntries(Object.entries(rest).filter(([k]) => !['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'].includes(k)))).slice(1)}` : JSON.stringify(o)); };
const files = { list: text(list), reads: text(reads) }; if (F === 'cut') files.new = Buffer.from(JSON.stringify({ ...reads, part: 'new' }));
const made = {}; for (const part of ['reads', 'new', 'list']) { if (!files[part]) continue; made[`${part}.gz`] = zlib.gzipSync(files[part]); const x = await packed(files[part], part === 'list' && isHead); if (x) made[`${part}.br`] = x; else say(`the packed ${part} differs from its plain one and is left out`); }
if (F !== 'quiet' && ((made['list.br'] || real(files.list)).length > 850e3 || (made['reads.br'] || real(files.reads)).length > 6.5e6)) say('Time to leave old steps out');
const name = (k) => `2-${commit}-${k.split('.')[0]}.json.${k.split('.')[1]}`; const against = arg('against'); let bad = false;
if (against) for (const n of fs.readdirSync(against)) {
  const k = `${n.split('-').at(-1).split('.')[0]}.${n.split('.').at(-1)}`; const [part] = k.split('.'); let t = null; try { const b = fs.readFileSync(path.join(against, n)); t = k.endsWith('br') ? zlib.brotliDecompressSync(b) : zlib.gunzipSync(b); } catch { /* it won't open */ }
  if (!t || !files[part] || !t.equals(files[part])) { bad = true; say(`${n} differs`); }
} else for (const [k, b] of Object.entries(made)) fs.writeFileSync(path.join(arg('out'), name(k)), b);
process.exitCode = bad ? 1 : 0;
