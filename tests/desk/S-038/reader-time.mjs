// S-038, the reader's own time (specs/S-038.md, "The bounds"): building all of Service-Desk in Node, with the notes taken, held
// against the code before this work. Medians of ten in turns, each reading in a process of its own; 10% or 0.1 s longer, whichever is more.
//
//   node tests/desk/S-038/reader-time.mjs --clones <folder> --before <a checkout of the desk from before this work>
//
// `--clones` as cases.mjs has it. Alone on the machine. Both sides read the same records: main's last commit in the clone.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const o = {}; for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const HERE = resolve(fileURLToPath(import.meta.url), '../../../..'); const lib = (root, f) => import(pathToFileURL(join(root, 'src/lib', f)).href);

if (o.side) { // one reading, in a process of its own
  const { now, form } = JSON.parse(readFileSync(o.form, 'utf8')); const root = o.side === 'before' ? resolve(o.before) : HERE; const { readTimeline, readProject } = await lib(root, 'eventreader.js');
  const door = o.side === 'notes' ? await lib(root, 'door.js') : null; const levels = []; const offMain = []; const t = performance.now(); let r; let notes = null;
  if (door) { const d = door.makeDoor(form); r = readProject(d.door, { now }, { levels, offMain }); notes = d.book.notes().size; } else r = readTimeline({ now, projects: [form] }, { levels, offMain });
  console.log(JSON.stringify({ s: (performance.now() - t) / 1000, events: r.events.length, notes }));
} else {
  const { momentAt, openRepo, readAt } = await import('./history.mjs'); const dir = mkdtempSync(join(tmpdir(), 's038-time-'));
  const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: join(o.clones, 'Service-Desk'), dir: join(dir, 'Service-Desk') }); const w = momentAt(R, R.line.at(-1)); const form = join(dir, 'form.json');
  writeFileSync(form, JSON.stringify({ now: new Date(w.t).toISOString(), form: readAt(R, w).x.records }));
  const sides = ['before', 'page', 'notes']; const got = Object.fromEntries(sides.map((s) => [s, []])); const events = new Set();
  for (let n = 0; n < 10; n += 1) for (let j = 0; j < 3; j += 1) { const s = sides[(n + j) % 3]; const r = JSON.parse(execFileSync(process.execPath, ['--max-old-space-size=4000', fileURLToPath(import.meta.url), '--side', s, '--form', form, '--before', o.before], { encoding: 'utf8' })); got[s].push(r.s); events.add(r.events); if (s === 'notes' && !r.notes) throw new Error('no notes were taken'); }
  const mid = (xs) => { const y = [...xs].sort((a, b) => a - b); return (y[4] + y[5]) / 2; }; const [b, p, m] = sides.map((s) => mid(got[s]));
  console.log(`main at ${w.commit.slice(0, 8)}, ${[...events].join(' and ')} steps`); for (const s of sides) console.log(`${s}: ${got[s].map((x) => x.toFixed(3)).join(' ')}`);
  console.log(`medians: before ${b} s; the page's reading ${p} s; with the notes taken ${m} s, ${(m - b).toFixed(4)} s longer (${(100 * (m / b - 1)).toFixed(1)}%); allowed ${Math.max(b * 0.1, 0.1).toFixed(4)} s: ${m - b <= Math.max(b * 0.1, 0.1) ? 'held' : 'MISSED'}`);
  rmSync(dir, { recursive: true, force: true });
}
