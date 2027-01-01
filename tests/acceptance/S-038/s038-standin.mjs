// The proof's phone (README.md, "The proof"): today's page confirms nothing early, so this says which rows would have lost
// their grey, to show that the checks of J2 pass a right phone and catch a wrong one. S038_STANDIN names it. Never the
// desk's. Check author. Not a test file.
//   right      confirms each row of the newest two weeks that the full reading will give as it stands, as AC3 asks
//   ignore     confirms every row of the newest two weeks, whatever is newer: a phone with no notes
//   guards     as right, but without AC3's guards: where all must stay grey, and on steps that rest on what isn't here
//   old        as right, and one older row
//   none       confirms nothing
export const standin = process.env.S038_STANDIN || '';
// The stand-in maker's list is of version 3, which today's page doesn't read: with both, wrong phones pass.
if (standin && process.env.S038_MAKER) throw new Error('S038_STANDIN runs without S038_MAKER (README.md, "The proof")');
// `all`: every step must stay grey; `stays(id)`: this one must. The page draws nothing newer early today, so the newer
// steps are taken from the full reading.
export function confirm(mid, end, recent, { all = false, stays = () => false } = {}) {
  for (const [id, r] of end) if (!mid.has(id) && recent(r)) mid.set(id, { ...r });
  for (const r of mid.values()) { const t = end.get(r.id); if (t && /\/handover\//.test(r.id)) r.says = t.says; /* the list holds none of its words, the new records do */ const same = !!t && t.says === r.says && t.place === r.place; r.checked = standin !== 'none' && recent(r) && (standin === 'ignore' || (same && (standin === 'guards' || !(all || stays(r.id))))); }
  if (standin === 'old') { const r = [...mid.values()].find((x) => !recent(x)); if (r) r.checked = true; } return mid;
}
