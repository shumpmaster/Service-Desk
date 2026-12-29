// The kept place (S-020: AC10, AC48; the owner's ruling, decisions/questions/P-001-trial-view-notes-1.md, note 14).
// Pure over a store (src/lib/store.js's getJSON/setJSON, or any object with those two): no DOM, no network.
//
// The address holds the screen, the project, the open sheet or reader and the event at the pointer (J13), and a reload
// keeps the address. What the address does not hold is kept here, on the device, per address: the scroll position
// (the screen's and the open sheet's), an open bubble, anything picked, and the words typed in the place's box. A
// read changes none of it, and nothing here closes what the owner opened: only the owner's own tap does.
// It is the device's own: another device opening the same address finds none of it (J13's awkward case).

export const PLACE_KEY = 'desk-tl-place-v1';
// The most places kept; the oldest goes first. Typed words are kept apart and never dropped for room.
export const KEEP_PLACES = 40;

const isObj = (v) => v != null && typeof v === 'object' && !Array.isArray(v);

/** What the device keeps, in its one form: { address, at: { <address>: { y, sheetY, bubble, picked } }, typed: { <address>: words } }. */
export function readKept(store) {
  let v = null;
  try {
    v = store ? store.getJSON(PLACE_KEY, null) : null;
  } catch {
    v = null;
  }
  const out = { address: null, at: {}, typed: {} };
  if (!isObj(v)) return out;
  if (typeof v.address === 'string') out.address = v.address;
  if (isObj(v.at)) {
    for (const [a, s] of Object.entries(v.at)) {
      if (!isObj(s)) continue;
      out.at[a] = {
        y: Number.isFinite(s.y) ? s.y : 0,
        ...(typeof s.row === 'string' && Number.isFinite(s.off) ? { row: s.row, off: s.off, ...(Number.isFinite(s.t) ? { t: s.t } : {}) } : {}),
        sheetY: Number.isFinite(s.sheetY) ? s.sheetY : 0,
        bubble: typeof s.bubble === 'string' ? s.bubble : null,
        picked: isObj(s.picked) ? { ...s.picked } : {},
      };
    }
  }
  if (isObj(v.typed)) for (const [a, w] of Object.entries(v.typed)) if (typeof w === 'string' && w !== '') out.typed[a] = w;
  return out;
}

function write(store, kept) {
  const addrs = Object.keys(kept.at);
  if (addrs.length > KEEP_PLACES) for (const a of addrs.slice(0, addrs.length - KEEP_PLACES)) delete kept.at[a];
  try {
    store.setJSON(PLACE_KEY, kept);
    return true;
  } catch {
    return false;
  }
}

/** The state kept at one address: { y, sheetY, bubble, picked, typed }; a place never kept gives the first-open state. */
export function keptAt(kept, address) {
  const s = (kept && kept.at && kept.at[address]) || null;
  return {
    y: s ? s.y : 0,
    sheetY: s ? s.sheetY : 0,
    bubble: s ? s.bubble : null,
    picked: s ? { ...s.picked } : {},
    typed: (kept && kept.typed && kept.typed[address]) || null,
  };
}

/** The row kept at one address: { row, off, t (its time, where it has one) }, or null where only its scroll was kept. */
export function rowKeptAt(kept, address) {
  const s = (kept && kept.at && kept.at[address]) || null;
  return s && typeof s.row === 'string' ? { row: s.row, off: s.off, t: Number.isFinite(s.t) ? s.t : null } : null;
}

/** Keep the place the owner is at, with any of { y (with its `row`, `off` and `t`), sheetY, bubble, picked } given; it becomes the most recent. */
export function keepAt(store, address, patch = {}) {
  const kept = readKept(store);
  const was = kept.at[address] || { y: 0, sheetY: 0, bubble: null, picked: {} };
  delete kept.at[address];
  const next = { ...was };
  if (Number.isFinite(patch.y)) {
    next.y = Math.max(0, Math.round(patch.y));
    // the row at the pointer then, and where its top stood from it: the scroll alone names another row once the list
    // above it is a line longer or shorter (a read finishing, another width, a new event)
    delete next.row;
    delete next.off;
    delete next.t;
    if (typeof patch.row === 'string' && Number.isFinite(patch.off)) Object.assign(next, { row: patch.row, off: Math.round(patch.off), ...(Number.isFinite(patch.t) ? { t: patch.t } : {}) });
  }
  if (Number.isFinite(patch.sheetY)) next.sheetY = Math.max(0, Math.round(patch.sheetY));
  if ('bubble' in patch) next.bubble = typeof patch.bubble === 'string' ? patch.bubble : null;
  if (isObj(patch.picked)) next.picked = { ...was.picked, ...patch.picked };
  kept.at[address] = next;
  kept.address = address;
  return write(store, kept);
}

/** Keep the words typed at a place (AC10: "anything typed"); empty words clear them. */
export function keepTyped(store, address, words) {
  const kept = readKept(store);
  if (typeof words === 'string' && words !== '') kept.typed[address] = words;
  else delete kept.typed[address];
  return write(store, kept);
}

// S-049 AC7: what the owner folded or opened on each project's page: { <project>: { <the part's own name or id>: open or not } }
export const FOLDS_KEY = 'desk-tl-folds-v1';
/** Each project's kept folds, as they were written; {} where none can be read. */
export function keptFolds(store) {
  try {
    const v = store ? store.getJSON(FOLDS_KEY, null) : null;
    return isObj(v) ? v : {};
  } catch {
    return {};
  }
}
/** Changes one project's kept folds by `change({ part: open })`, read afresh: another tab may have written since. */
export function changeFolds(store, project, change) {
  const all = keptFolds(store);
  const own = isObj(all[project]) ? all[project] : {};
  const was = JSON.stringify(own);
  change(own);
  if (JSON.stringify(own) === was) return;
  try {
    store.setJSON(FOLDS_KEY, { ...all, [project]: own });
  } catch {
    // the device can't keep it: it lasts this opening
  }
}

/** A store held in memory, with the device's storage seeded as given (the adapter's `device`; tests). */
export function memoryStore(seed = {}) {
  const m = new Map(Object.entries(seed).map(([k, v]) => [k, JSON.parse(JSON.stringify(v))]));
  return {
    getJSON: (k, fb) => (m.has(k) ? JSON.parse(JSON.stringify(m.get(k))) : fb),
    setJSON: (k, v) => {
      m.set(k, JSON.parse(JSON.stringify(v)));
    },
  };
}
