// S-027's ready-made sets, made by the desk's own maker, `src/tools/ready-list.mjs` (specs/S-027.md, J2), from a
// sample project, and then damaged where a check needs a damaged one. Check author, written from the frozen spec before
// any work exists. Stdlib only. Not a test file. README.md, "What the Builder provides", fixes the maker's command line.
//
// While the maker does not exist, `makeSet` gives PLACEHOLDER bytes, so a check still puts files on the stand-in's
// release, opens the phone and fails on what the owner would see (no list), not on a missing file.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT } from './s027-desk.mjs';
import { OWNER, scratch, head } from './s027-projects.mjs';

export const MAKER = process.env.S027_MAKER || path.join(ROOT, 'src/tools/ready-list.mjs');
export const makerThere = () => fs.existsSync(MAKER);
export const NAME = /^(\d+)-([0-9a-f]{40})-(list|new|reads)\.json\.gz$/; // `new`: S-038's, where the maker cuts the records in two

export async function runMaker(args) {
  return new Promise((k) => {
    const c = spawn(process.execPath, [MAKER, ...args], { cwd: ROOT, env: { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9' } });
    let out = ''; let err = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { err += d; });
    c.on('close', (code) => k({ code, out, err }));
  });
}
const made = new Map();
let n = 0;
// makeSet(sample, { commit, pulls, stop, run, at }) -> { version, commit, run, at, label, list, reads, placeholder }
export function makeSet(sample, o = {}) {
  const commit = o.commit || head(sample); const run = o.run || `90000${n += 1}`; const at = o.at || '2026-12-20T17:42:00Z';
  const k = JSON.stringify([sample.dir, commit, o.pulls, o.stop, o.run, at]);
  if (!made.has(k)) made.set(k, make(sample, { ...o, commit, run, at }));
  return made.get(k);
}
async function make(sample, { commit, pulls = [], stop = '{"stopped":[],"withdrawn":[]}', run, at }) {
  const label = `${run} ${at}`;
  if (!makerThere()) {
    const j = (part) => zlib.gzipSync(JSON.stringify({ project: `${OWNER}/${sample.name}`, version: 1, commit, made_at: at, run, part, placeholder: true }));
    return { version: 1, commit, run, at, label, list: j('list'), reads: j('reads'), placeholder: true };
  }
  const dir = fs.mkdtempSync(path.join(scratch(), 'set-')); const pf = path.join(dir, 'pulls.json'); const sf = path.join(dir, 'stop.json'); const out = path.join(dir, 'out');
  fs.writeFileSync(pf, JSON.stringify(pulls)); if (stop !== null) fs.writeFileSync(sf, stop); fs.mkdirSync(out);
  const r = await runMaker(['--project', `${OWNER}/${sample.name}`, '--clone', sample.dir, '--commit', commit, '--pulls', pf, '--stop', sf, '--now', at, '--run', run, '--out', out]);
  const files = fs.readdirSync(out).map((f) => [f, f.match(NAME)]).filter(([, m]) => m);
  if (r.code !== 0 || !['list', 'reads'].every((p) => files.some(([, m]) => m[3] === p))) throw new Error(`src/tools/ready-list.mjs did not make a set of a list and records (exit ${r.code}; made ${fs.readdirSync(out).join(', ') || 'nothing'}): ${r.err.slice(-900)}`);
  const get = (p) => { const f = files.find(([, m]) => m[3] === p); return f ? fs.readFileSync(path.join(out, f[0])) : undefined; };
  const s = { version: Number(files[0][1][1]), commit: files[0][1][2], run, at, label, list: get('list'), reads: get('reads'), new: get('new') };
  if (s.commit !== commit) throw new Error(`the set is named for ${s.commit}, made at ${commit}`);
  return s;
}
export const read = (bytes) => JSON.parse(zlib.gunzipSync(bytes));
export const pack = (o) => zlib.gzipSync(JSON.stringify(o));
// A copy of a set with one part's contents changed. A placeholder is changed the same way.
export function changed(set, part, f) { const o = read(set[part]); const r = f(o); return { ...set, [part]: pack(r === undefined ? o : r) }; }
export const gitBlob = (t) => crypto.createHash('sha1').update(`blob ${Buffer.byteLength(t)}\0${t}`).digest('hex');
// Every string anywhere in a set's part, with a way to put another in its place.
export function strings(o, f) { const walk = (x, up, key) => { if (typeof x === 'string') f(x, (v) => { up[key] = v; }); else if (x && typeof x === 'object') for (const y of Object.keys(x)) walk(x[y], x, y); }; walk({ o }, null, null); return o; }
