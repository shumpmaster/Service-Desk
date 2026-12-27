// The desk as it was before S-036, opened on what a phone holds: its page, its server and its reader are those of main at
// BEFORE, taken from Git, on S-036's stand-ins. It runs in a process of its own (this file, started as a program from that
// copy). The phone goes in and comes out as its bytes: its database and its storage. Not a test file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import v8 from 'node:v8';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../..');
export const BEFORE = '4ac894ea'; let tree = null;
const then = () => {
  if (tree) return tree; tree = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 's036-then-')); process.on('exit', () => fs.rmSync(tree, { recursive: true, force: true }));
  execFileSync('tar', ['x', '-C', tree], { input: execFileSync('git', ['-C', ROOT, 'archive', BEFORE], { maxBuffer: 1 << 29 }) });
  for (const s of ['S-027', 'S-036']) fs.cpSync(path.join(ROOT, 'tests/acceptance', s), path.join(tree, 'tests/acceptance', s), { recursive: true }); return tree;
};
export const bytes = (own) => v8.serialize({ dbs: own.base.dbs, store: own.store.m });
export const phoneOf = (b, own) => { const x = v8.deserialize(b); for (const [m, to] of [[x.dbs, own.base.dbs], [x.store, own.store.m]]) { to.clear(); for (const [k, v] of m) to.set(k, v); } return own; };
// The old desk opened on a project's page with this phone, for `ms`. Returns what its page said; the phone is as it left it.
export function old(own, { dir, name, hash, at, ms, set = null, plain = [] }) {
  const d = fs.mkdtempSync(path.join(then(), 'run-')); const f = (n) => path.join(d, n); fs.writeFileSync(f('in'), bytes(own)); fs.writeFileSync(f('ask'), v8.serialize({ dir, name, hash, at, ms, set, plain }));
  execFileSync(process.execPath, [path.join(then(), 'tests/acceptance/S-036/s036-then.mjs'), 'run', d], { cwd: then(), stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 1 << 26 }); phoneOf(fs.readFileSync(f('out')), own); return JSON.parse(fs.readFileSync(f('said'), 'utf8'));
}
if (process.argv[2] === 'run' && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const d = process.argv[3]; const { openDesk, storage, database, close } = await import('./s036-desk.mjs'); const { paged, put } = await import('../S-027/s027-pulls.mjs'); const o = v8.deserialize(fs.readFileSync(path.join(d, 'ask'))); const own = phoneOf(fs.readFileSync(path.join(d, 'in')), { store: storage(), base: database() });
  const p = await openDesk({ samples: { [o.name]: { dir: o.dir, name: o.name } }, hash: o.hash, at: o.at, ...own, before: (gh) => { paged(gh); put(gh, o.name, o.plain); if (o.set) gh.putSet(o.name, o.set); } }); await p.pass(o.ms); await p.unfold(); await p.settle();
  fs.writeFileSync(path.join(d, 'said'), JSON.stringify({ rows: p.rows().map((e) => e.attrs['data-event']), text: p.text().slice(0, 600), lists: p.ready().map((c) => [c.query.part, c.query.version, c.status]) })); fs.writeFileSync(path.join(d, 'out'), bytes(own)); close(); process.exit(0);
}
