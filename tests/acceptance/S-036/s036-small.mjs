// The small file: made by the desk's own maker from the job's side of GitHub, and put on the project's release as the job
// does. README.md, "What the Builder provides", fixes the maker's command line and the file's name. While the maker does
// not exist, a placeholder is put up, so a check fails on what the owner would see. Check author. Not a test file.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT } from '../S-027/s027-desk.mjs';
import { scratch, OWNER, iso, NOW } from './s036-repo.mjs';

export const MAKER = process.env.S036_CHECKS_MAKER || path.join(ROOT, 'src/tools/ready-checks.mjs');
export const makerThere = () => fs.existsSync(MAKER);
export const NAME = /^([1-9]\d{0,5})-checks-(\d+)\.json\.gz$/;
let n = 0;
// -> { version, run, at, label, name, bytes, asked, placeholder } or null where nothing was made
export async function makeSmall(hub, sample, { now = NOW - 4 * 60000, before = null, stop = '{"stopped":[],"withdrawn":[]}', run = String(91000 + (n += 1)), version = 2 } = {}) {
  const at = iso(now); const label = `${run} ${at}`; const project = `${OWNER}/${sample.name}`;
  if (!makerThere()) return { version, run, at, label, name: `${version}-checks-${run}.json.gz`, placeholder: true, asked: 0, bytes: zlib.gzipSync(JSON.stringify({ project, version, run, made_at: at, part: 'checks', placeholder: true })) };
  const dir = fs.mkdtempSync(path.join(scratch(), 'small-')); const out = path.join(dir, 'out'); fs.mkdirSync(out); const sf = path.join(dir, 'stop.json'); if (stop !== null) fs.writeFileSync(sf, stop); const args = ['--project', project, '--clone', sample.dir, '--stop', sf, '--now', at, '--run', run, '--out', out];
  if (before) { fs.writeFileSync(path.join(dir, before.name), before.bytes); args.push('--before', path.join(dir, before.name)); } const from = hub.log.length;
  const r = await new Promise((k) => { const c = spawn(process.execPath, [MAKER, ...args], { cwd: ROOT, env: { ...process.env, GITHUB_API_URL: hub.url, GITHUB_GRAPHQL_URL: `${hub.url}/graphql`, GITHUB_TOKEN: hub.token, GITHUB_REPOSITORY: project, NO_PROXY: '127.0.0.1', HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '' } }); let err = ''; let o = ''; c.stderr.on('data', (d) => { err += d; }); c.stdout.on('data', (d) => { o += d; }); c.on('close', (code) => k({ code, err, o })); });
  if (hub.unknown.length) throw new Error(`the setting: ${[...new Set(hub.unknown)].slice(0, 3).join(' | ')}`);
  const files = fs.readdirSync(out); if (r.code !== 0) throw new Error(`${path.relative(ROOT, MAKER)} ended with ${r.code}: ${r.err.slice(-900)}`); if (!files.length) return null; const m = files.length === 1 && files[0].match(NAME); if (!m || m[2] !== run) throw new Error(`the maker made ${files}, not one <version>-checks-${run}.json.gz`);
  return { version: Number(m[1]), run, at, label, name: files[0], bytes: fs.readFileSync(path.join(out, files[0])), asked: hub.log.length - from };
}
let id = 900000;
// On the release beside the sets; `o` changes what GitHub says of the file (uploader, digest, size, state).
export function putSmall(gh, repo, f, o = {}) { const x = gh.p[repo]; const at = iso(o.at || Date.now()); let r = x.releases.find((y) => y.tag === 'desk-ready-list'); if (!r) { r = { id: id += 1, tag: 'desk-ready-list', at, assets: [] }; x.releases.push(r); } const a = { id: id += 1, name: f.name, bytes: f.bytes, label: f.label, ...o, at }; r.assets.push(a); return a; }
export const dropSmall = (gh, repo, run = null) => { for (const r of gh.p[repo].releases) r.assets = r.assets.filter((a) => !NAME.test(a.name) || (run && a.name.match(NAME)[2] !== run)); };
export const read = (f) => JSON.parse(zlib.gunzipSync(f.bytes));
export const altered = (f, change) => { const o = read(f); const r = change(o); return { ...f, bytes: zlib.gzipSync(JSON.stringify(r === undefined ? o : r)) }; };
