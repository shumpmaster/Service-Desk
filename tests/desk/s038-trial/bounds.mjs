// The bounds asked of the four sets (specs/S-038.md, "The bounds"), from the run's saved rows. The middle is the mean of the 15th and 16th, not rounded.
export const SETS = { old: 'the old thirty', 'rule-3': 'RULE-3\'s fresh thirty', december: 'since 1 December', drawn: 'newly drawn' };
const middle = (xs) => { const s = xs.slice().sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
export function boundsOf(rows) {
  const lines = []; const missed = []; const pts = rows.filter((o) => /^point /.test(o.id));
  for (const set of [...Object.keys(SETS), 'ml', 'po']) for (const k of [1, 5, 17, 50]) {
    const xs = pts.filter((o) => o.k === k && o.sets.includes(set)); if (!xs.length) continue; const bound = set in SETS && k <= 5;
    const share = (o) => (o.two.n ? o.two.ok / o.two.n : 0); const m = middle(xs.map(share)); const under = xs.filter((o) => share(o) < 0.5); const big = under.filter((o) => /800 KB/.test(o.all || '')); const own = under.filter((o) => !big.includes(o));
    lines.push(`${SETS[set] || set}, ${k} ahead: ${xs.length} points, middle ${(100 * m).toFixed(2)}%, lowest ${(100 * Math.min(...xs.map(share))).toFixed(1)}%, under half ${own.length}${own.length ? ` (${own.map((o) => `${o.i} ${(100 * share(o)).toFixed(1)}%${o.all ? ` ${o.all}` : ''}`).join('; ')})` : ''}, under half by a record over 800 KB ${big.length}${big.length ? ` (${big.map((o) => o.i).join(' ')})` : ''}${bound ? '' : ' [told only]'}`);
    if (set === 'drawn') { const g = xs.filter((o) => o.i > 1159); if (g.length) lines.push(`  of those, after the 1,160th push: ${g.map((o) => `${o.i} ${(100 * share(o)).toFixed(1)}%`).join(', ')}; the other ${xs.length - g.length}: middle ${(100 * middle(xs.filter((o) => o.i <= 1159).map(share))).toFixed(2)}%`); }
    if (bound && xs.length !== 30) missed.push(`${set} ${k}: ${xs.length} points, not 30`);
    if (bound && m < 0.9) missed.push(`${set} ${k}: middle ${m}`);
    if (bound && own.length > 3) missed.push(`${set} ${k}: ${own.length} under half`);
  }
  for (const s of Object.keys(SETS)) for (const k of [1, 5]) if (!pts.some((o) => o.k === k && o.sets.includes(s))) missed.push(`${s} ${k}: not run`);
  return { lines, missed };
}
