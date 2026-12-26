// S-037's ready-made sets, made by the desk's own maker from a sample project, with the most the new records may weigh
// lowered so that a small sample is cut (README.md, "What the Builder provides"). Check author, from specs/S-037.md
// (frozen 2026-12-26), before any work exists. Stdlib only. Not a test file.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT } from '../S-027/s027-desk.mjs';
import { scratch, head, stopRecord, OWNER } from '../S-027/s027-projects.mjs';
import { gitBlob } from '../S-027/s027-set.mjs';
import { know } from './s037-opener.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)); const C = zlib.constants;
export const MAKER = process.env.S037_MAKER || path.join(ROOT, 'src/tools/ready-list.mjs');
export const unpack = (b) => zlib.brotliDecompressSync(b, { maxOutputLength: 1 << 30 }); export const unzip = (b) => zlib.gunzipSync(b);
export const pack = (t, q = 5) => zlib.brotliCompressSync(t, { params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } });
export const PARTS = ['list', 'new', 'reads']; export const FORMS = ['gz', 'br'];
// make(sample, { limit, pulls, fault, only, against }): the maker's run. `limit`: bytes. `fault`: s037-zlib.mjs's, in the
// packing of the text that holds `only`. Gives the files by name's end: { 'list.gz', 'list.br', 'new.gz', … }.
export async function make(sample, { limit = null, commit = head(sample), pulls = [], stop = stopRecord(), at = '2026-12-20T17:42:00Z', run = '77', fault = null, only = '', against = null } = {}) {
  const dir = fs.mkdtempSync(path.join(scratch(), 'cut-')); const f = (n) => path.join(dir, n); const out = against || f('out'); if (!against) fs.mkdirSync(out); fs.writeFileSync(f('pulls.json'), JSON.stringify(pulls)); fs.writeFileSync(f('stop.json'), stop); fs.writeFileSync(f('summary'), ''); fs.writeFileSync(f('log'), '');
  const env = { ...process.env, GITHUB_STEP_SUMMARY: f('summary'), HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9', ...(limit === null ? {} : { READY_NEW_RECORDS_MOST: String(limit) }), ...(fault ? { S037_ZLIB: fault, S037_ZLIB_ONLY: only, S037_ZLIB_LOG: f('log'), NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${pathToFileURL(path.join(HERE, 's037-zlib.mjs')).href}`.trim() } : {}) };
  const args = ['--project', `${OWNER}/${sample.name}`, '--clone', sample.dir, '--commit', commit, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', at, '--run', run, against ? '--against' : '--out', out];
  const r = await new Promise((k) => { const c = spawn(process.execPath, [MAKER, ...args], { cwd: ROOT, env }); let x = ''; for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { x += d; }); c.on('close', (code) => k({ code, x })); });
  const files = {}; const names = fs.readdirSync(out).sort(); for (const n of names) { const m = n.match(/^(\d+)-([0-9a-f]{40})-(list|new|reads)\.json\.(gz|br)$/); if (m) files[`${m[3]}.${m[4]}`] = fs.readFileSync(path.join(out, n)); }
  const s = { code: r.code, said: `${r.x}\n${fs.readFileSync(f('summary'), 'utf8')}`, names, files, dir: out, commit, run, at, label: `${run} ${at}`, version: Number((names.find((n) => /^\d+-/.test(n)) || '1-').split('-')[0]), packed: fs.readFileSync(f('log'), 'utf8').trim().split('\n').filter(Boolean) };
  s.cut = !!files['new.gz']; s.open = (part) => JSON.parse(unzip(files[`${part}.gz`])); return s;
}
export const kinds = (s) => Object.keys(s.files).sort();
export const CUT = ['list.br', 'list.gz', 'new.br', 'new.gz', 'reads.br', 'reads.gz']; export const UNCUT = ['list.br', 'list.gz', 'reads.br', 'reads.gz'];
// A limit under which this sample is cut and keeps all its 14 days: a little under the weight of its records in one file.
const limits = new Map();
export async function cutLimit(sample, o = {}, share = 0.97) { const k = `${sample.dir}|${head(sample)}|${share}`; if (!limits.has(k)) { const u = await make(sample, o); if (u.code !== 0 || !u.files['reads.gz']) throw new Error(`the setting: the maker made no set: ${u.said.slice(-600)}`); limits.set(k, Math.floor((u.files['reads.br'] || pack(unzip(u.files['reads.gz']), 11)).length * share)); } return limits.get(k); }
// Every string in a part, once for each place it stands.
export function strings(o) { const out = []; const walk = (x) => { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') for (const y of Object.values(x)) walk(y); }; walk(o); return out; }
export const blobs = (o) => { const m = new Map(); for (const t of strings(o)) { const s = gitBlob(t); m.set(s, (m.get(s) || 0) + 1); } return m; };

// ---------- on GitHub's stand-in ----------
let id = 700000;
// Puts a set on the release in J1's order: old records, new records, list, packed forms beside plain ones and the plain
// list last. `change`: other bytes for a file; `leave`: files not put up.
export function putCut(gh, repo, s, { at = Date.parse(s.at), change = {}, leave = [], assets = {} } = {}) {
  const r = gh.putSet(repo, { ...s, list: null, reads: null }, { at }); const iso = new Date(at).toISOString().replace(/\.\d+Z/, 'Z');
  for (const k of ['reads.br', 'reads.gz', 'new.br', 'new.gz', 'list.br', 'list.gz']) { const b = change[k] || s.files[k]; if (!b || leave.includes(k)) continue; if (k.endsWith('br')) know(b); const [part, form] = k.split('.'); r.assets.push({ id: id += 1, name: `${s.version}-${s.commit}-${part}.json.${form}`, bytes: b, at: iso, label: s.label, ...(assets[k] || {}) }); }
  return s;
}
// A read of one part of a set, in either form, its record or its bytes.
export const fileOf = (gh, repo, commit, part) => { const ids = gh.p[repo].releases.flatMap((r) => r.assets).filter((a) => a.name.includes(commit) && a.name.includes(`-${part}.json`)).map((a) => String(a.id)); return (e) => ids.some((i) => e.asset === i || new RegExp(`/releases/assets/${i}\\b`).test(e.url)); };
export const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
