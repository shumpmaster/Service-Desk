// A phone's own store (IndexedDB) as a page without a browser needs it, like S-036's s036-store.mjs, and on top of it what
// J1's awkward cases ask for: a phone with no room left, a store that answers late or never, work undone when it fails, and
// a store of a higher version refused to a desk that asks for a lower one. Check author. Not a test file.
//
// Known to it: open, deleteDatabase; get, getKey, getAll, getAllKeys, count, put, add, delete, clear, openCursor (whole
// store, forwards), each with one key and no key ranges; oncomplete, onerror, onabort, abort. Anything else throws.
import v8 from 'node:v8';

const keyOf = (k) => JSON.stringify(k);
const target = (o) => { const heard = {}; return Object.assign(o, { addEventListener: (t, f) => { (heard[t] ||= []).push(f); }, removeEventListener: (t, f) => { heard[t] = (heard[t] || []).filter((x) => x !== f); }, fire(t) { let kept = false; const e = { type: t, target: o, preventDefault: () => { kept = true; }, stopPropagation() {} }; if (o[`on${t}`]) o[`on${t}`](e); for (const f of heard[t] || []) f(e); return kept; } }); };
const fault = (name, message) => Object.assign(new Error(message), { name });
export const size = (v) => v8.serialize(v).length;

// `room`: the bytes there are in all (null: enough). `full`: when a phone says so, 'at once' (the put fails) or 'at the end'
// (the put is taken and the whole transaction is then undone), both as browsers do. `hold(key, op)`: a promise a read waits for.
export function database(dbs = new Map()) {
  const base = { dbs, room: null, full: 'at once', hold: null, onFull: null, log: [], refused: 0, busy: 0 };
  const used = () => { let n = 0; for (const d of dbs.values()) for (const s of d.stores.values()) for (const r of s.rows.values()) n += r.size ??= size(r.v); return n; };
  const over = (key) => { if (base.room === null || used() <= base.room) return false; base.refused += 1; return !(base.onFull && base.onFull(key) && used() <= base.room); }; // `onFull`: the proof's own (s047-standin.mjs)
  const storeOver = (d, s, tx) => {
    const ask = (op, key, f) => {
      if (tx.ended) throw fault('TransactionInactiveError', 'the transaction has ended'); tx.open += 1; const r = target({ result: undefined, error: null, readyState: 'pending', source: null, transaction: tx }); base.log.push({ op, db: d.name, store: s.name, key, at: Date.now() });
      const go = () => setImmediate(() => { if (tx.ended) return; tx.open -= 1; let e = null; try { r.result = f(); } catch (x) { e = x; } r.readyState = 'done'; if (e) { r.error = e; const kept = r.fire('error'); if (!kept) { tx.error = e; tx.abort(e); } } else r.fire('success'); setImmediate(tx.maybe); });
      const wait = base.hold && /^get|^openCursor/.test(op) ? base.hold(key, op) : null; if (wait) wait.then(go); else go(); return r;
    };
    const rows = () => [...s.rows.values()]; const set = (k, row) => { const id = keyOf(k); const was = s.rows.get(id); tx.undo.push(() => { if (was) s.rows.set(id, was); else s.rows.delete(id); }); if (row) s.rows.set(id, row); else s.rows.delete(id); };
    const write = () => { if (tx.mode === 'readonly') throw fault('ReadOnlyError', 'the transaction only reads'); };
    const api = { name: s.name, keyPath: s.keyPath, indexNames: [],
      get: (k) => ask('get', k, () => { const r = s.rows.get(keyOf(k)); return r ? structuredClone(r.v) : undefined; }), getKey: (k) => ask('getKey', k, () => s.rows.get(keyOf(k))?.k),
      getAll: () => ask('getAll', null, () => rows().map((r) => structuredClone(r.v))), getAllKeys: () => ask('getAllKeys', null, () => rows().map((r) => r.k)), count: () => ask('count', null, () => s.rows.size),
      put(v, k) {
        write(); const key = k === undefined ? v[s.keyPath] : k; const kept = structuredClone(v); // a value that can't be copied throws here, as in a browser
        return ask('put', key, () => { set(key, { k: key, v: kept }); if (over(key)) { if (base.full === 'at the end') tx.over = true; else { tx.undo.pop()(); throw fault('QuotaExceededError', 'no room left on this phone'); } } return key; });
      },
      add(v, k) { return api.put(v, k); }, delete: (k) => { write(); return ask('delete', k, () => { set(k, null); }); }, clear: () => { write(); return ask('clear', null, () => { for (const r of rows()) set(r.k, null); }); },
      openCursor() { const l = rows(); let i = 0; let r = null; const at = () => (i < l.length ? { key: l[i].k, primaryKey: l[i].k, value: structuredClone(l[i].v), continue() { i += 1; tx.open += 1; setImmediate(() => { tx.open -= 1; r.result = at(); r.fire('success'); setImmediate(tx.maybe); }); }, delete: () => api.delete(l[i].k) } : null); r = ask('openCursor', null, at); return r; } };
    return api;
  };
  const transaction = (d, mode) => {
    base.busy += 1; const tx = target({ mode, open: 0, ended: false, over: false, error: null, undo: [], commit() {}, db: null,
      abort(e = null) { if (tx.ended) return; tx.ended = true; tx.error = e; for (const f of tx.undo.reverse()) f(); setImmediate(() => { base.busy -= 1; tx.fire('abort'); }); },
      maybe() { if (tx.open || tx.ended) return; if (tx.over && over(null)) { tx.abort(fault('QuotaExceededError', 'no room left on this phone')); return; } tx.ended = true; base.busy -= 1; tx.fire('complete'); },
      objectStore: (n) => { if (!d.stores.has(n)) throw fault('NotFoundError', `no store ${n}`); return storeOver(d, d.stores.get(n), tx); } });
    return tx;
  };
  const handle = (d) => target({ name: d.name, version: d.version, close() {}, get objectStoreNames() { const n = [...d.stores.keys()]; n.contains = (x) => d.stores.has(x); return n; },
    createObjectStore(name, { keyPath = null } = {}) { const s = { name, keyPath, rows: new Map() }; d.stores.set(name, s); return storeOver(d, s, transaction(d, 'versionchange')); }, deleteObjectStore: (name) => d.stores.delete(name),
    transaction(names, mode = 'readonly') { const tx = transaction(d, mode); setImmediate(() => setImmediate(tx.maybe)); return tx; } });
  return Object.assign(base, { used,
    open(name, version) {
      const r = target({ result: undefined, error: null }); base.log.push({ op: 'open', db: name, version, at: Date.now() });
      setImmediate(() => {
        let d = dbs.get(name); const old = d ? d.version : 0; const want = version ?? (old || 1); if (want < old) { r.error = fault('VersionError', `the store is at version ${old}, asked for ${want}`); r.fire('error'); return; }
        if (!d) { d = { name, version: want, stores: new Map() }; dbs.set(name, d); } d.version = want; r.result = handle(d); if (old < want) { r.transaction = transaction(d, 'versionchange'); if (r.onupgradeneeded) r.onupgradeneeded({ target: r, oldVersion: old, newVersion: want }); } r.fire('success');
      }); return r;
    },
    databases: async () => [...dbs.values()].map((d) => ({ name: d.name, version: d.version })),
    deleteDatabase(name) { const r = target({ result: undefined }); setImmediate(() => { dbs.delete(name); r.fire('success'); }); return r; } });
}
// The same phone twice: what is done with one doesn't touch the other.
export const copyOf = (dbs) => new Map([...dbs].map(([n, d]) => [n, { ...d, stores: new Map([...d.stores].map(([m, s]) => [m, { ...s, rows: new Map([...s.rows].map(([k, r]) => [k, { k: r.k, v: structuredClone(r.v) }])) }])) }]));
