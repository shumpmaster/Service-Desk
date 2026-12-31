// The turns' openings kept in a file as they are made (s038-turns.mjs --keep), so that a run that was stopped goes on where
// it was: only the round under way is lost, and no fault with it. Check author, 31 December 2026. Not a test file;
// s038-turns.test.mjs tries it.
//   A file belongs to one part of a plan, and to all that part is measured with: each side's commit, what is changed in its src
// since (the join), its small files and its whole tests/acceptance; the tests/acceptance the command itself is run from; the clones, by
// every name in them and what it points to, and the lists beside them; and the settings of the checks (S0…). With anything else it is
// refused, never mixed. Nor does it go on a day later: the turns are of one day (L-0282). Only one run at a time writes in it.
//   A line of JSON each: { key } first; { again } at each new start; { sizes, side }; { go: side } as an opening begins; { open, side,
// first } once it is made; { round, loud } once all sides' are, which makes a round of them; { fault, side } for a side that ended by itself.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DAY = 864e5; const sha = (l) => crypto.createHash('sha256').update(l.join('\0')).digest('hex').slice(0, 16); const one = (f) => `${f} ${crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}`; const CHECKS = 'tests/acceptance';
const files = (dir, deep = true) => (dir && fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: deep }).map((f) => path.join(dir, String(f))).sort().filter((f) => fs.statSync(f).isFile()).map(one) : []);
const git = (dir, ...a) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1e9 }).stdout || '';
export const markOf = ({ name, dir, small, worker = '' }, commit) => `${name} ${commit} ${worker} ${sha([git(dir, 'diff', 'HEAD', '--', 'src'), ...git(dir, 'ls-files', '-z', '-o', '-x', 'node_modules', 'src').split('\0').filter(Boolean).map((f) => one(path.join(dir, f))), ...files(small), ...files(path.join(dir, CHECKS))])}`;
// What the command brings with it: the checks beside it, the clones and the settings.
export const placeOf = (env = process.env, here = fileURLToPath(new URL('..', import.meta.url))) => { const c = env.S018_CLONES; const names = c && fs.existsSync(c) ? fs.readdirSync(c).sort().filter((n) => fs.statSync(path.join(c, n)).isDirectory()) : [];
  return { checks: sha(files(here)), clones: `${c || 'none'} ${sha([...(c ? files(c, false) : []), ...names.map((n) => `${n} ${git(path.join(c, n), 'rev-parse', 'HEAD')} ${git(path.join(c, n), 'for-each-ref', '--format=%(refname) %(objectname)')}`)])}`, settings: Object.keys(env).filter((k) => /^S0\d\d_/.test(k) && k !== 'S018_CLONES').sort().map((k) => `${k}=${env[k]}`).join(' '), node: process.version }; };
// A name only one process can hold, and which is free the moment that one is gone, however it went.
const lock = (file) => new Promise((yes, no) => { const at = path.join(fs.realpathSync(path.dirname(path.resolve(file))), path.basename(file)); const s = net.createServer(); s.once('error', (e) => no(e.code === 'EADDRINUSE' ? new Error(`${file} is in use: another run writes in it. Let that one end first`) : e)); s.listen({ path: `\0s038-kept-${sha([at])}` }, () => { s.unref(); yes(s); }); });
// Gives what the file tells of the starts before, and the ways to write in it: `rounds`, each opening by its side's name; `lost`, the
// openings of a round that wasn't finished, [side, opening]; `firsts`, the uncounted ones, alike; `under`, the sides whose opening was
// under way at a stop; `faults`, { side, fault }.
export async function keeper(file, key, now = Date.now()) {
  const none = () => {}; if (!file) return { firsts: [], rounds: [], lost: [], under: [], faults: [], stops: 0, sizes: none, go: none, open: none, round: none, fault: none, close: none };
  const held = await lock(file); const add = (x) => fs.appendFileSync(file, `${JSON.stringify({ at: Date.now(), ...x })}\n`);
  try {
    const t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''; const l = t.split('\n').slice(0, -1).map((x) => JSON.parse(x)); const sizes = {}; const b = { firsts: [], rounds: [], lost: [], under: [], faults: [], stops: 0 };
    if (l.length) { // a line cut short by the stop is the last one, and is taken off
      if (!t.endsWith('\n')) fs.writeFileSync(file, t.slice(0, t.lastIndexOf('\n') + 1)); const differ = Object.keys({ ...l[0].key, ...key }).filter((k) => JSON.stringify((l[0].key || {})[k]) !== JSON.stringify(key[k])); if (differ.length) throw new Error(`${file} holds rounds of another part, other code or a changed kit, and isn't gone on with. What differs: ${differ.map((k) => `${k}, ${JSON.stringify((l[0].key || {})[k])} where this is ${JSON.stringify(key[k])}`).join('; ')}`);
      if (now - l[0].at > DAY) throw new Error(`${file} was begun more than a day ago: turns are of one day (L-0282). Begin anew, and report both`); add({ again: true });
    } else { fs.writeFileSync(file, ''); add({ key }); }
    let made = new Map(); let going = null; const cut = () => { b.lost.push(...made); if (going) b.under.push(going); made = new Map(); going = null; };
    for (const x of l) { if (x.again) { b.stops += 1; cut(); } else if (x.sizes) sizes[x.side] ||= x.sizes; else if (x.go) going = x.go; else if (x.open) { going = null; if (x.first) b.firsts.push([x.side, x.open]); else made.set(x.side, x.open); } else if (x.round) { b.rounds.push({ round: Object.fromEntries(made), loud: x.loud }); made = new Map(); } else if (x.fault) { b.faults.push({ side: x.side, fault: x.fault }); going = null; } } if (l.length) { b.stops += 1; cut(); }
    return { ...b, go: (side) => add({ go: side }), open: (side, o, first) => add({ open: o, side, first }), round: (loud) => add({ round: true, loud }), fault: (side, fault) => add({ fault, side }), close: () => held.close(),
      sizes: (side, s) => { if (!sizes[side]) { sizes[side] = s; add({ sizes: s, side }); } else if (JSON.stringify(sizes[side]) !== JSON.stringify(s)) throw new Error(`${side}'s ready-made files aren't as large as those of the rounds in ${file}: ${JSON.stringify(s)}, where they were ${JSON.stringify(sizes[side])}. A busy machine makes other files; let it be quiet and give the same command again`); } };
  } catch (e) { held.close(); throw e; }
}
// What the finished code's maker packs of Service-Desk at 3d4c7f4f with the time to do it, in bytes, within 2 in 100. A machine so busy
// that the maker's two minutes don't suffice packs at a lower level, and larger: such files are slower than a phone's. The
// list is weighed before a year is added to it.
export const SIZES = { 'Service-Desk': { 'list.br': 592e3, 'new.br': 1371e3, 'reads.br': 2936e3 } };
export const oddSizes = (project, s) => Object.entries(SIZES[project] || {}).filter(([k, n]) => !(Math.abs((s[k] || 0) / n - 1) <= 0.02)).map(([k, n]) => `${k} ${s[k] ? Math.round(s[k] / 1000) : 'none'} KB where ${n / 1000} was expected`);
