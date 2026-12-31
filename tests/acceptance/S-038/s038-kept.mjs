// The turns' rounds kept in a file as they are made (s038-turns.mjs --keep), so that a run that was stopped goes on where it
// was: only the round under way is lost. Check author, 31 December 2026. Not a test file; s038-turns.test.mjs tries it.
//   A file belongs to one part of a plan, on these very codes: their commits, what is changed in their src since (the join),
// their small files, and this folder. With anything else it is refused, never mixed. Nor does it go on a day later: the turns
// are of one day (L-0282). Every round counts that was made, thrown away or not; a stop is written down.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DAY = 864e5; const sha = (l) => crypto.createHash('sha256').update(l.join('\0')).digest('hex').slice(0, 16);
const files = (dir) => (dir && fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map(String).sort().filter((f) => fs.statSync(path.join(dir, f)).isFile()).map((f) => `${f} ${crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex')}`) : []);
export const markOf = ({ name, dir, small, worker = '' }, commit) => `${name} ${commit} ${worker} ${sha([spawnSync('git', ['-C', dir, 'diff', 'HEAD', '--', 'src'], { encoding: 'utf8', maxBuffer: 1e9 }).stdout || '', ...files(small), ...files(path.join(dir, 'tests/acceptance/S-038'))])}`;
// { firsts, rounds, stops, first(byName), round(byName, loud) }; each opening by its side's name.
export function keeper(file, key, now = Date.now()) {
  const none = { firsts: [], rounds: [], stops: 0, first() {}, round() {} }; if (!file) return none; const text = JSON.stringify(key); const add = (x) => fs.appendFileSync(file, `${JSON.stringify({ at: Date.now(), ...x })}\n`);
  // A line cut short by the stop is the last one, and its round is lost.
  const l = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').slice(0, -1).map((x) => JSON.parse(x)) : []; if (l.length) { const t = fs.readFileSync(file, 'utf8'); if (!t.endsWith('\n')) fs.writeFileSync(file, t.slice(0, t.lastIndexOf('\n') + 1)); if (JSON.stringify(l[0].key) !== text) throw new Error(`${file} holds rounds of another part or other code, and isn't gone on with: ${JSON.stringify(l[0].key)}, where this is ${text}`); if (now - l[0].at > DAY) throw new Error(`${file} was begun more than a day ago: turns are of one day (L-0282). Begin anew, and report both`); add({ again: true }); } else { fs.writeFileSync(file, ''); add({ key }); }
  return { firsts: l.filter((x) => x.first).map((x) => x.first), rounds: l.filter((x) => x.round), stops: l.length ? l.filter((x) => x.again).length + 1 : 0, first: (o) => add({ first: o }), round: (o, loud) => add({ round: o, loud }) };
}
