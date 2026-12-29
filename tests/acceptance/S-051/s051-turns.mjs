// S-051 AC4's turns: who opens when, when it ends, and what is said. S-049's own rule and its own way of opening are
// read out of its locked timing script (S-049/s049-measure.mjs), not written again: that script starts to measure when it
// is imported, so only its text before a named line is taken in. Settled before anything was timed (README.md, "How it is
// timed"). Check author, from specs/S-051.md (frozen 2026-12-29). Not a test file.
import fs from 'node:fs';
import { registerHooks } from 'node:module';

const THEIRS = new URL('../S-049/s049-measure.mjs', import.meta.url).href;
const PARTS = { rule: ['\nconst MOST = ', 'judge, LOOKS, SLACK, ML, PO'], sides: ['\nconst here = lay(', 'side, lay'] };
registerHooks({ load: (url, c, next) => {
  const part = url.startsWith(`${THEIRS}?`) && url.slice(THEIRS.length + 1); if (!part) return next(url, c);
  const [end, names] = PARTS[part]; const text = fs.readFileSync(new URL(THEIRS), 'utf8'); const cut = text.split(end); if (cut.length !== 2) throw new Error(`S-049's timing script no longer holds ${JSON.stringify(end)} once`);
  return { format: 'module', shortCircuit: true, source: `${cut[0]}\nexport { ${names.split(', ').filter((n) => !new RegExp(`export (const|function) ${n}\\b`).test(cut[0])).join(', ')} };\n` };
} });
export const { judge, LOOKS, SLACK, ML, PO } = await import(`${THEIRS}?rule`);
export const sides = () => import(`${THEIRS}?sides`); // it makes a folder of its own, and wants src committed

export const ROUGH = 8; export const ROUNDS = 16;
export const OLD = '7366e81eab3da209827e43518b82b9cc007d2623'; // the code before S-049
export const PLAN = { rough: [[PO, ['now', 's049']]], final: [[PO, ['now', 's049', 'old']], [ML, ['now', 's049']]] };

// The first to go changes each round, and what comes after it goes the other way round each time all have been first.
export function order(names, i) { const [first, ...l] = names.map((_, x) => names[(x + i) % names.length]); return [first, ...(Math.floor(i / names.length) % 2 ? l.reverse() : l)]; }
// The gain over an older code, in the plan's words: from the bounds of S-049's rule, and nothing else.
export const gain = ({ low, high }) => (high <= 0 ? 'won back' : low > 0 ? 'not won back' : 'can\'t tell');

const s = (n) => (Number.isFinite(n) ? n.toFixed(2) : n > 0 ? 'never' : 'no bound'); const signed = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}`;
const mid = (l) => { const o = [...l].sort((x, y) => x - y); return (o[Math.floor((o.length - 1) / 2)] + o[Math.ceil((o.length - 1) / 2)]) / 2; };
const told = (l) => `median ${s(mid(l))} s, from ${s(Math.min(...l))} to ${s(Math.max(...l))}`;
const truth = (v) => `By turns ${signed(v.by)} s, the truth between ${Number.isFinite(v.low) ? signed(v.low) : 'no bound'} and ${Number.isFinite(v.high) ? signed(v.high) : 'no bound'}`;

// One project's turns. `open(name)` opens one side once and gives its first rows in seconds, Infinity if they never
// showed. Gives { is: 'no slower' | 'slower' | 'unsure' | 'missed', rounds, gain, got }.
export async function turns({ repo, names, rounds, looks, open, say = console.log }) {
  const got = Object.fromEntries(names.map((n) => [n, []])); let old = null;
  const once = async (n) => { const x = await open(n); if (x === Infinity && n !== 'now') throw new Error(`the setting is broken: ${n} never showed ${repo}'s first rows, so there is nothing to compare with`); return x; };
  const missed = (i) => { say(`MISSED: ${repo}'s first rows never showed, in ${i} of this work`); return { is: 'missed', rounds: got.now.length, gain: old, got }; };
  const diff = (n) => { const b = got[n]; return judge(b.map((x, i) => got.now[i] - x)); };
  for (const n of names) if ((await once(n)) === Infinity) return missed('the uncounted opening'); // one of each goes first and isn't counted
  for (let look = 1; look <= looks; look += 1) {
    const now = names.filter((n) => n !== 'old' || look === 1); // the code before S-049 is a report: it stops at the first look
    for (let q = 0; q < rounds; q += 1) { const i = got.now.length; const who = order(now, i); for (const n of who) { got[n].push(await once(n)); if (got[n].at(-1) === Infinity) return missed(`round ${i + 1}`); } say(`${repo}, round ${i + 1}: ${who.map((n) => `${n} ${s(got[n].at(-1))}`).join(', ')}`); }
    if (look === 1 && names.includes('old')) { const v = diff('old'); old = gain(v); say(`${old.toUpperCase()}: ${repo}'s first rows against the code before S-049, ${got.old.length} rounds. Now: ${told(got.now)}. Before S-049: ${told(got.old)}. ${truth(v)}`); }
    const v = diff('s049'); const last = look === looks; const n = got.now.length;
    say(`${v.is === 'slower' ? 'SLOWER' : v.is === 'no slower' ? 'no slower' : !last ? 'can\'t tell yet, more turns' : 'CAN\'T TELL'}: ${repo}'s first rows on a weak signal against S-049's code, ${n} rounds. Now: ${told(got.now)}. S-049's: ${told(got.s049)}. ${truth(v)}`);
    if (v.is !== 'unsure' || last) return { is: v.is, rounds: n, gain: old, got };
  }
  return null;
}
