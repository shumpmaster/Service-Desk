# Makes blocks38.mjs from the frozen rule38.mjs: the same rule, which says of each step every key that keeps it grey and not
# only the first, so that a kind of note can be left out. And packed38.mjs: the same notes, the packed bytes given back.
s = open('rule38.mjs').read()
def sub(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:60])
    return t.replace(a, b)
b = sub(s, "  const touchedBy = (id) => { for (const k of J.full(id)) if (touchedKey(k)) return k; return null; };", "  const touchedAll = (id) => [...J.full(id)].filter(touchedKey);")
b = sub(b, "  const missing = (id) => { for (const k of fresh(id)) if (!wholly(k)) return k; return null; };", "  const missingAll = (id) => [...fresh(id)].filter((k) => !wholly(k));")
i = b.index("  const ok = new Set(); const grey = {};"); j = b.index("/** Report only:")
b = b[:i] + """  const rows = new Map(); const kinds = (ks) => [...new Set(ks.map(kindOf))];
  for (const [id, e] of P.steps) {
    const mine = L.has(id);
    if (mine) {
      if (timeOf(L.get(id)) < N.cut || !job.names.has(id) || sameOf(e, w1.commit) !== sameOf(L.get(id), w0.commit)) continue;
      rows.set(id, { host: e.rolls_into, touched: kinds(touchedAll(id)), missing: kinds(missingAll(id)) });
    } else {
      if (!(timeOf(e) >= N.cut) || notNewer(e) || mayFreeze(e)) continue;
      rows.set(id, { host: e.rolls_into, touched: null, missing: kinds(missingAll(id)) });
    }
  }
  /** The steps confirmed with the kinds of `out` left out of the notes, on the list's side and on the phone's. */
  return (out = new Set()) => {
    const ok = new Set(); if (all) return ok;
    const none = (ks) => ks.every((k) => out.has(k));
    for (const [id, r] of rows) if ((r.touched && none(r.touched)) || none(r.missing)) ok.add(id);
    for (let more = true; more;) { more = false; for (const id of ok) { const h = rows.get(id).host; if (h && !ok.has(h)) { ok.delete(id); more = true; } } }
    return ok;
  };
}

"""
b = sub(b, "export function confirm(R, { w0, w1, N, job, J, list, turns, P, bare = false }) {", "export function without(R, { w0, w1, N, job, J, list, turns, P }) {")
b = sub(b, "// S-038's throwaway trial: the notes", "// Made by makeblocks.py from rule38.mjs; not written by hand.\n// S-038's throwaway trial: the notes")
open('blocks38.mjs', 'w').write(b)
i = s.index("/** What the phone knows is newer"); a = s.index("/** The notes as the file would hold them")
h = s[:s.index("/** What the job works out beside")]
p = h + s[a:i]
p = sub(p, "  return { size, raw:", "  return { text: s, bytes: brotliCompressSync(s, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_LGWIN]: 24, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }), size, raw:")
p = sub(p, "// S-038's throwaway trial: the notes", "// Made by makeblocks.py from rule38.mjs; not written by hand.\n// S-038's throwaway trial: the notes")
open('packed38.mjs', 'w').write(p)
