// The proof's maker (S033D_DESK): the desk's own of today, with the packing S-033 asks for behind it, and the same with
// one fault (s033d-standin.mjs, FAULTS, "mk-"). Check author. Nothing here is a model for the build. Not a test file.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const C = zlib.constants; const F = process.env.S033D_DESK; const me = fileURLToPath(import.meta.url); const window_ = F === 'mk-window' ? 22 : 24;
if (process.argv[2] === 'pack') { const [, , , q, from, to] = process.argv; const t = zlib.gunzipSync(fs.readFileSync(from)); fs.writeFileSync(to, zlib.brotliCompressSync(t, { params: { [C.BROTLI_PARAM_QUALITY]: Number(q), [C.BROTLI_PARAM_LGWIN]: window_, [C.BROTLI_PARAM_SIZE_HINT]: t.length } })); process.exit(0); }
const today = spawnSync(process.execPath, [path.join(path.dirname(me), '../../../src/tools/ready-list.mjs'), ...process.argv.slice(2)], { stdio: ['inherit', 'inherit', 'inherit'], env: { ...process.env, NODE_OPTIONS: '' } }); if (today.status !== 0) process.exit(today.status ?? 1);
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1]; const dir = a.out || a.against; const base = fs.readdirSync(dir).find((f) => f.includes(a.commit) && f.endsWith('-reads.json.gz')); if (!base || F === 'mk-none') process.exit(0);
const gz = path.join(dir, base); const br = gz.replace(/gz$/, 'br'); const same = () => { try { return zlib.brotliDecompressSync(fs.readFileSync(br)).equals(zlib.gunzipSync(fs.readFileSync(gz))); } catch { return false; } };
const sign = (week) => { if ((a.project.endsWith('/Service-Desk') || F === 'mk-any-sign') && F !== 'mk-no-sign' && !(week && F === 'mk-week-sign') && fs.statSync(br).size > (F === 'mk-soon-sign' ? 4e6 : 5e6)) console.log('Time for the first piece.'); };
if (a.against) { if (fs.existsSync(br)) { if (F !== 'mk-against' && !same()) { console.error('The packed records differ from today\'s file.'); process.exit(1); } sign(true); } process.exit(0); }
const go = (q, timeout) => spawnSync(process.execPath, [me, 'pack', String(q), gz, br], { timeout, killSignal: 'SIGKILL' }).status === 0;
if (F === 'mk-level') go(9); else if (!go(11, F === 'mk-patient' ? undefined : 120000)) { if (F !== 'mk-still') console.log('Level 11 took over 2 minutes, so level 9 was used.'); go(9); }
if (F !== 'mk-unopened' && !same()) { fs.rmSync(br, { force: true }); if (F !== 'mk-quiet') console.log('The packed records differ from today\'s file, so only today\'s two files go up.'); process.exit(F === 'mk-dies' ? 1 : 0); }
sign(false);
