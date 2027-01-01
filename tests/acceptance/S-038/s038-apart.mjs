// A step that lost its grey early and reads otherwise in the full reading: was it wrong when it was last shown as checked, or
// has something newer changed it since? What the page and the device's log then say, and what is wrong with that. The words are
// S-037 AC4's (specs/S-037.md:70), S-038 AC3 and AC5 and S-027 AC2 (:34), as the Definer and the Critic read them on 30
// December 2026:
// - The step is right in that draw, always.
// - What counts is the last check that confirmed it. A later check that confirms it again takes that one's place; one that
//   leaves it grey doesn't, so grey never hides a step that was shown wrong. "Something new" is anything read since: main,
//   branches, pull requests, sessions or their records. The old records coming in don't count.
// - Nothing new read since: it was wrong. One line, the log and the count, in the same draw.
// - Something new read since: a second reading tells. If it was wrong, the line, the log and the count follow within
//   SECOND_READING seconds. If it was right, there is no line and no count. The notes decide nothing.
// Check author, written blind to the build. Not a test file.
import { log, said } from './s038-early-cases.mjs';

// The most seconds from the draw to the line where a second reading is needed, in the usual case. Measured on 30 December 2026 on
// a weak signal and a quiet machine: 7.0, 6.1 and 7.5 s, and 12.3 s with a full list built beside it. The page gives the
// reading up after 60 s, and may then leave the note. The page these checks open has a clock of its own, which stands still while
// the page works: it shows how long the page waits, not how long a phone needs.
export const SECOND_READING = 15;
export const WATCHED = Math.max(60, (SECOND_READING || 0) + 10); // seconds after the draw that the page is looked at
const LINE = /\b(\d+) steps? (?:was|were) put right after the full check\./i;
export const settled = (l) => l.flatMap((x) => [].concat(x.put_right || []));
// One look, `t` seconds after the draw: how many steps the page says were put right (0: no such line), and the log's lines.
export const glance = (d, t) => ({ t, line: Number((said(d).match(LINE) || [])[1] || 0), log: structuredClone(log(d)) });
// The confirmed rows that another reading lacks or has otherwise.
export const otherwise = (sure, end) => sure.filter((r) => { const z = end.get(r.id); return !z || z.says !== r.says || z.place !== r.place; });
const name = (l) => l.map((id) => String(id).split('/').slice(2).join('/').slice(-50)).join(', ');

// told(looks, { wrong, by }): `wrong`, the addresses of the steps confirmed wrongly; `by`: 'draw', the line stands in the draw
// itself, or a number of seconds. Gives what is wrong, in words.
export function told(looks, { wrong, by = 'draw' }) {
  const e = []; const at = looks.find((x) => x.line); const last = looks.at(-1);
  for (const n of new Set(looks.map((x) => x.line))) if (n && n !== wrong.length) e.push(`the page says ${n} put right, and ${wrong.length} were wrong`);
  const over = [...new Set(looks.flatMap((x) => settled(x.log)))].filter((id) => !wrong.includes(id)); if (over.length) e.push(`the log counts as put right what was confirmed rightly: ${name(over)}`);
  if (!wrong.length) return e;
  if (!at) e.push(`${last.t} s after the draw no line says that a step was put right`); else if (by === 'draw' ? at.t > 0 : at.t > by) e.push(`the line came ${at.t} s after the draw${by === 'draw' ? ', not in it' : `, not within ${by}`}`);
  const short = wrong.filter((id) => !settled(last.log).includes(id) || (at && !settled(at.log).includes(id))); if (short.length) e.push(`the log doesn't name it as put right when the line stands: ${name(short)}`);
  return e;
}

// ---------- the log's field `put_right_open` (the owner's yes: L-0295) ----------
export const unsettled = (l) => l.flatMap((x) => [].concat(x.put_right_open || []));
// The log as it stood after each writing, from the end of the grey on: a step confirmed wrongly is in it each time, as put right
// or as still to be told apart, never as both; and at the end nothing is left open.
export function neverClean(logs, wrong) {
  const e = []; logs.forEach((l, i) => { const no = wrong.filter((id) => !settled(l).includes(id) && !unsettled(l).includes(id)); if (no.length) e.push(`writing ${i + 1} of ${logs.length}: the log looks clean of ${name(no)}`); const both = unsettled(l).filter((id) => settled(l).includes(id)); if (both.length) e.push(`writing ${i + 1} of ${logs.length}: put right and still open: ${name(both)}`); }); return e;
}
export const left = (l) => (unsettled(l).length ? [`the log still has steps to be told apart: ${name(unsettled(l))}`] : []);
// The weekly report's words over logs with `right` steps put right and `open` still to be told apart.
export function reported(text, { right, open }) {
  const e = []; const say = (n, words) => new RegExp(`\\b${n} steps?\\b[^\\n]*${words}`, 'i').test(text); if (!say(right, 'put right')) e.push(`it doesn't say how many steps were put right: ${right}`); if (!new RegExp(`^\\W*${open} ${open === 1 ? 'step was' : 'steps were'} still to be told apart\\W*$`, 'im').test(text)) e.push(`no line of its own says how many steps were still to be told apart: ${open}`); if (say(right + open, 'put right')) e.push('it counts the one still to be told apart as put right'); return e;
}
