// Whether the times taken prove S-038 AC1, for s038-measured.mjs and s038-turns.mjs alike; s038-judge.test.mjs tries it. Check
// author, from specs/S-038.md (frozen 2026-12-27, AC1: medians of five, not rounded; at the limit passes). Not a test file.
//   An opening: { signal, repo, rows, whole, newest, all, early, short: { rows, whole, newest, all }, untrue }, times in
// seconds; `short`: by how much each can be too good at the most (s038-slow.mjs); `untrue`: why it is no weak phone's.
//   Only true openings count. No proof, and red: a median over its limit; one whose limit lies within the known error; fewer
// than five true openings; and any opening that isn't true, whatever the others say.
export const LEAST = 5; const SD = 'Service-Desk';
// The other two projects' first rows on weak have no seconds: they go by turns (L-0282, L-0286; s038-slower.mjs). One code's
// times alone can't prove them, and say so.
export const byTurns = (signal, repo) => signal === 'weak' && ['Model-Lab', 'Personal-Org-Operating-Model'].includes(repo);
export const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 5, newest: 20, all: 28 }, weak: { rows: 7, whole: 12, newest: 33, all: 60 } }, 'Model-Lab': { normal: { rows: 3.5, all: 20 }, weak: { all: 40 } }, other: { normal: { rows: 3.5, all: 20 }, weak: { all: 40 } } };
export const mid = (l) => { const o = [...l].sort((x, y) => x - y); const h = o.length >> 1; return !o.length ? NaN : o.length % 2 || o[h - 1] === o[h] ? o[h] : (o[h - 1] + o[h]) / 2; };
export const time = (g, what) => (what === 'newest' && !g.early ? Infinity : g[what] ?? Infinity);
// { bad, what: { rows: { median, sure, most, is } … }, true: n, untrue: [why], notes }. `sure`: the median with each opening's
// error added. `void`: openings aren't true, or too few. `turns`: the caller judges by turns what goes by turns. `is`: 'met', 'MISSED', 'NOT PROVEN' or 'NONE TRUE'. `limits` for another table than AC1's.
export function judge(list, { limits, turns = false } = {}) {
  const good = list.filter((g) => !g.untrue); const [{ signal, repo } = {}] = list; const table = limits || (LIMITS[repo] || LIMITS.other)[signal] || {}; const out = { bad: 0, void: false, what: {}, true: good.length, untrue: [...new Set(list.filter((g) => g.untrue).map((g) => g.untrue))], notes: [] };
  for (const [what, most] of Object.entries(table)) { const median = mid(good.map((g) => time(g, what))); const sure = mid(good.map((g) => time(g, what) + ((g.short || {})[what] || 0))); const is = !good.length ? 'NONE TRUE' : !(median <= most) ? 'MISSED' : !(sure <= most) ? 'NOT PROVEN' : 'met'; out.what[what] = { median, sure, most, is }; if (is !== 'met') out.bad = 1; }
  if (out.untrue.length) { out.bad = 1; out.void = true; out.notes.push(`VOID: ${list.length - good.length} of ${list.length} openings left out: ${out.untrue.join('; ')}`); }
  if (good.length < LEAST) { out.bad = 1; out.void = true; out.notes.push(`no proof: ${good.length} true openings, and AC1 asks for medians of ${LEAST}`); }
  if (!turns && !limits && byTurns(signal, repo)) { out.bad = 1; out.notes.push(`its first rows, median ${mid(good.map((g) => time(g, 'rows'))).toFixed(2)} s, can't be proven here: they must be no slower than the code before, timed in turns (L-0282; s038-turns.mjs)`); } return out;
}
// What the same round says of one code against another, `other` less `first`, void openings' rounds left out: the middle, and
// how much later it may be at the most, with 95 in 100 sure, by the order of the differences alone (null: too few rounds).
export function against(first, other, what) {
  const d = other.map((g, i) => (g && first[i] && !g.untrue && !first[i].untrue ? time(g, what) - time(first[i], what) : NaN)).filter(Number.isFinite).sort((x, y) => x - y); const n = d.length; let sum = 0; let c = 1; let at = null; for (let k = 0; k < n; k += 1) { sum += c; if (sum / 2 ** n > 0.05) break; at = n - 1 - k; c = (c * (n - k)) / (k + 1); } return { n, all: d, middle: mid(d), most: at === null ? null : d[at] };
}
