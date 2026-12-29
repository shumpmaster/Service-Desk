// S-029's copies of the desk: every check works on a copy of the repository's files in a temporary folder, so nothing
// here changes the repository. A copy can be planted with a file, synced, built and joined, each by the command the
// plan gives. Check author, written from specs/S-029.md (frozen 2026-12-23) before any work exists. Not a test file.
//
// Run by itself it makes one joined copy and leaves it, for S-027's own tests and AC1's times (README.md):
//   node tests/acceptance/S-029/s029-copy.mjs <new folder>
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../..');
export const EARLY = 'early.js';                                       // the early request's file, as S-027 built it
export const FOUR = ['app.js', EARLY, 'index.html', 'sandbox.css', 'style.css', 'timeline.css', 'tl-build.js'];    // all the join writes (AC3), sorted; seven since S-051
export const CODE = FOUR.filter((f) => f.endsWith('.js'));             // the joined code files (AC1)
export const JOIN = 'src/tools/join.mjs';
export const TOOL_ARG = '.github/deploy-tools/node_modules/esbuild';   // as the deploy names it (AC3)
export const CHECK = 'tests/desk/browser/s029-joined.mjs';

// The folder of packages that holds the joining tool: where the desk's own two installs put it, or S029_TOOL.
export function packages() {
  for (const d of [process.env.S029_TOOL && path.dirname(path.resolve(process.env.S029_TOOL)), path.join(ROOT, 'src/node_modules'), path.join(ROOT, '.github/deploy-tools/node_modules')].filter(Boolean)) if (fs.existsSync(path.join(d, 'esbuild/package.json'))) return fs.realpathSync(d);
  throw new Error('S-029\'s checks need the joining tool: run `npm ci --ignore-scripts --prefix .github/deploy-tools`, or set S029_TOOL to an esbuild folder (README.md)');
}
export const toolVersion = () => JSON.parse(fs.readFileSync(path.join(packages(), 'esbuild/package.json'), 'utf8')).version;

let base;
export function scratch() {
  if (!base) { base = fs.mkdtempSync(path.join(os.tmpdir(), 's029-')); process.on('exit', () => { try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* best effort */ } }); }
  return base;
}
const SKIP = new Set(['.git', 'node_modules', '__pycache__']);
// What the desk, its workflows, S-027's checks and the Builder's own browser check are made of. `whole` takes all of it.
const PARTS = ['src', '.github', 'governance/risk-paths.toml', 'tests/desk', 'tests/acceptance/S-025', 'tests/acceptance/S-027'];

// copy({ name, src }): `src: true` also gives it src/node_modules, as `npm ci` does before the build and the tests;
// without it the copy is what a deploy has, where nothing is installed under src/.
export async function copy({ name = null, src = true, to = null, whole = false } = {}) {
  const dir = to || path.join(fs.mkdtempSync(path.join(scratch(), 'c-')), name || 'desk');
  for (const p of whole ? fs.readdirSync(ROOT).filter((x) => !SKIP.has(x)) : PARTS) fs.cpSync(path.join(ROOT, p), path.join(dir, p), { recursive: true, filter: (f) => !SKIP.has(path.basename(f)) });
  if (process.env.S029_DESK) await (await import('./s029-standin.mjs')).lay(dir, process.env.S029_DESK);
  fs.mkdirSync(path.join(dir, '.github/deploy-tools'), { recursive: true });
  fs.symlinkSync(packages(), path.join(dir, '.github/deploy-tools/node_modules'));
  if (src) fs.symlinkSync(packages(), path.join(dir, 'src/node_modules'));
  if (process.env.S029_DESK) await must(sync(dir, { force: true }), 'the stand-in\'s own sync'); // the stand-in's src/joined.json: committed, on the real desk
  if (!src && fs.existsSync(path.join(dir, 'src/node_modules'))) fs.unlinkSync(path.join(dir, 'src/node_modules'));
  return dir;
}

// Runs a program and gives { code, out }. Nothing here waits on a clock but this one's own end, three minutes.
export function run(cmd, args, { cwd, env = {}, ms = 180000 } = {}) {
  return new Promise((ok) => {
    const e = { ...process.env, ...env }; delete e.NODE_TEST_CONTEXT;
    const c = spawn(cmd, args, { cwd, env: e, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '';
    c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; });
    const t = setTimeout(() => { out += `\n(stopped after ${ms / 1000} s)`; c.kill('SIGKILL'); }, ms);
    c.on('error', (x) => { clearTimeout(t); ok({ code: -1, out: `${out}${x.message}` }); }); c.on('close', (code) => { clearTimeout(t); ok({ code, out }); });
  });
}
const npm = path.join(path.dirname(process.execPath), 'npm');
const NPM = fs.existsSync(npm) ? npm : 'npm';
export async function must(p, what) { const r = await p; if (r.code !== 0) throw new Error(`${what} ended with ${r.code}:\n${r.out.slice(-3000)}`); return r; }
export const has = (dir, f) => fs.existsSync(path.join(dir, f));
const missing = (f) => ({ code: -1, out: `${f} does not exist: S-029 is not built here` });
export const sync = async (dir, { force = false } = {}) => {
  if (!force && !has(dir, JOIN)) return missing(JOIN);
  const at = path.join(dir, 'src/node_modules'); const lent = !fs.existsSync(at); if (lent) fs.symlinkSync(packages(), at);
  try { return await run(NPM, ['--prefix', 'src', 'run', 'sync'], { cwd: dir }); } finally { if (lent) fs.unlinkSync(at); }
};
export const build = (dir) => run(NPM, ['--prefix', 'src', 'run', 'build'], { cwd: dir });
// The deploy's own command, word for word (AC3).
export const join = async (dir, { env } = {}) => (has(dir, JOIN) ? run(process.execPath, [JOIN, '--write', '--tool', TOOL_ARG], { cwd: dir, env }) : missing(JOIN));
export async function joinedCopy(o = {}) { const dir = await copy({ src: false, ...o }); if (o.plant) { await o.plant(dir); await must(sync(dir), 'npm --prefix src run sync'); } await must(join(dir), `node ${JOIN} --write --tool ${TOOL_ARG}`); return dir; }

export const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
export const write = (dir, f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
export const record = (dir) => { if (!has(dir, 'src/joined.json')) throw new Error('src/joined.json does not exist: S-029 is not built here'); return JSON.parse(read(dir, 'src/joined.json')); };
export const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
export const shaOf = (dir, f) => sha(fs.readFileSync(path.join(dir, 'src/public', f)));
// Every file of a copy and its SHA-256, the lent packages left out.
export function snapshot(dir) {
  const out = {}; const walk = (d) => { for (const e of fs.readdirSync(path.join(dir, d), { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out[f] = sha(fs.readFileSync(path.join(dir, f))); } };
  walk(''); return out;
}
export const changed = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((f) => a[f] !== b[f]).sort();

// The files a script takes in, by the browser's own rule, worked out from the text of the separate files and not from
// the tool: `import … from`, `export … from`, `import "…"` and `import("…")`, each beside the file that names it.
export function closure(dir, entry) {
  const IMPORT = /(?:^|[\s;}])(?:import|export)\s*(?:[\w$*{][^'"`;]*?\bfrom\s*)?(['"])([^'"\n]+)\1|\bimport\s*\(\s*(['"`])([^'"`$\n]+)\3\s*\)/g;
  const seen = new Set(); const add = (f) => { if (seen.has(f)) return; seen.add(f); for (const m of read(dir, `src/public/${f}`).matchAll(IMPORT)) { const s = m[2] || m[4]; if (/^\.\.?\//.test(s)) { const to = path.posix.join(path.posix.dirname(f), s); if (has(dir, `src/public/${to}`)) add(to); } } };
  add(entry); return [...seen].sort();
}

// Plants a file in the page's code: `s029-plant.js`, taken in by app.js after all it takes in today. In the joined copy
// its code stands inside app.js, so `joined` in it is true there and false among the separate files.
export const PLANT = 's029-plant.js';
export function plant(dir, code, more = {}) {
  write(dir, `src/public/${PLANT}`, `const joined = !import.meta.url.endsWith('/${PLANT}');\n${code}\n`);
  for (const [f, text] of Object.entries(more)) write(dir, `src/public/${f}`, text);
  fs.appendFileSync(path.join(dir, 'src/public/app.js'), `\nimport './${PLANT}';\n`);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const to = process.argv[2]; if (!to || fs.existsSync(to)) { console.error('usage: node tests/acceptance/S-029/s029-copy.mjs <new folder>'); process.exit(2); }
  await joinedCopy({ to: path.resolve(to), whole: true }); console.log(`${path.resolve(to)}: the whole repository with the join written into it (${FOUR.join(', ')})`);
}
