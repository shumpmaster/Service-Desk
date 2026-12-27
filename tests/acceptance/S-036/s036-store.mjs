// A phone's own database, as far as a page without a browser needs one: databases of named stores, whose values are
// copied in and out as a browser copies them, and which outlive an opening. Not a test file.
const later = (r, f) => { setImmediate(() => { try { r.result = f(); r.readyState = 'done'; if (r.onsuccess) r.onsuccess({ target: r }); r.dispatch('success'); } catch (e) { r.error = e; if (r.onerror) r.onerror({ target: r }); r.dispatch('error'); } }); return r; };
const target = (o = {}) => { const heard = {}; return Object.assign(o, { addEventListener: (t, f) => { (heard[t] ||= []).push(f); }, removeEventListener: (t, f) => { heard[t] = (heard[t] || []).filter((x) => x !== f); }, dispatch: (t) => { for (const f of heard[t] || []) f({ type: t, target: o }); } }); };
const keyOf = (k) => JSON.stringify(k);

export function database() {
  const dbs = new Map();
  const storeOver = (s, tx) => {
    const ask = (f) => { tx.open += 1; return later(target({ result: undefined }), () => { tx.open -= 1; setImmediate(tx.maybe); return f(); }); };
    const rows = () => [...s.rows.values()];
    return { name: s.name, keyPath: s.keyPath,
      get: (k) => ask(() => { const r = s.rows.get(keyOf(k)); return r ? structuredClone(r.v) : undefined; }),
      getAll: () => ask(() => rows().map((r) => structuredClone(r.v))), getAllKeys: () => ask(() => rows().map((r) => r.k)), count: () => ask(() => s.rows.size),
      getKey: (k) => ask(() => { const r = s.rows.get(keyOf(k)); return r ? r.k : undefined; }),
      put: (v, k) => { const key = k === undefined ? v[s.keyPath] : k; const kept = structuredClone(v); return ask(() => { s.rows.set(keyOf(key), { k: key, v: kept }); return key; }); },
      add(v, k) { return this.put(v, k); }, delete: (k) => ask(() => { s.rows.delete(keyOf(k)); }), clear: () => ask(() => { s.rows.clear(); }) };
  };
  const handle = (d) => target({ name: d.name, version: d.version, close() {}, get objectStoreNames() { const n = [...d.stores.keys()]; n.contains = (x) => d.stores.has(x); return n; },
    createObjectStore(name, { keyPath = null } = {}) { const s = { name, keyPath, rows: new Map() }; d.stores.set(name, s); return storeOver(s, { open: 0, maybe() {} }); },
    deleteObjectStore: (name) => d.stores.delete(name),
    transaction() {
      const tx = target({ open: 0, ended: false, error: null, abort() { tx.ended = true; if (tx.onabort) tx.onabort({ target: tx }); tx.dispatch('abort'); }, commit() {},
        maybe() { if (tx.open === 0 && !tx.ended) { tx.ended = true; if (tx.oncomplete) tx.oncomplete({ target: tx }); tx.dispatch('complete'); } }, objectStore: (n) => { if (!d.stores.has(n)) throw new Error(`no store ${n}`); return storeOver(d.stores.get(n), tx); } });
      setImmediate(() => setImmediate(tx.maybe)); return tx;
    } });
  return { dbs,
    open(name, version = 1) {
      const r = target({ result: undefined });
      setImmediate(() => {
        let d = dbs.get(name); const old = d ? d.version : 0; if (!d) { d = { name, version, stores: new Map() }; dbs.set(name, d); } d.version = version; r.result = handle(d);
        if (old < version && r.onupgradeneeded) { r.transaction = { objectStore: (n) => storeOver(d.stores.get(n), { open: 0, maybe() {} }) }; r.onupgradeneeded({ target: r, oldVersion: old, newVersion: version }); }
        if (r.onsuccess) r.onsuccess({ target: r }); r.dispatch('success');
      });
      return r;
    },
    deleteDatabase(name) { return later(target({}), () => { dbs.delete(name); }); } };
}
