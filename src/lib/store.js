// Wrapped browser storage (spec S-001, J5's rule applied to J6's cache): every read and write is
// guarded, so a private window or cleared storage costs only the cache, never the page. When
// storage is unavailable the values live in memory for the open window.

export function createStore(backing) {
  const memory = new Map();
  let usable = true;
  let storage = null;
  try {
    storage = backing === undefined ? globalThis.localStorage : backing;
    if (!storage) usable = false;
  } catch {
    usable = false;
  }
  return {
    get usable() {
      return usable;
    },
    getJSON(key, fallback) {
      if (usable) {
        try {
          const raw = storage.getItem(key);
          if (raw != null) return JSON.parse(raw);
          return fallback;
        } catch {
          usable = false;
        }
      }
      return memory.has(key) ? memory.get(key) : fallback;
    },
    remove(key) {
      memory.delete(key);
      if (!usable) return;
      try {
        storage.removeItem(key);
      } catch {
        // a failed removal costs only the space; the key is no longer read
      }
    },
    setJSON(key, value) {
      memory.set(key, value);
      if (!usable) return false;
      try {
        storage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        usable = false;
        return false;
      }
    },
  };
}

// Where a project's page's read is kept on the device (specs/S-025.md AC4): IndexedDB, which holds the read's record
// texts (megabytes; localStorage's few would not), one entry a project. Every read and write is guarded: a device whose
// storage can't be opened, read or written keeps nothing, and that opening reads as a first open (AC4, "a store that
// refuses writes"), nothing else changing. The scheduler's `pageStore` ({ load(name), save(name, value) }).
// S-047 AC2: each project's file list stands beside them, under a name of its own, and gives way to them: where a record
// can't be saved, the kept lists go, it is saved once more, and no list is kept again in this opening.

export const PAGE_DB = 'desk-page-reads';
const PAGE_STORE = 'reads';
const treeName = (project) => `${project}#tree-v1`;
const IS_TREE = /#tree-v\d+$/;

export function createPageStore(idb = typeof indexedDB !== 'undefined' ? indexedDB : null) {
  let dbp = null;
  const open = () => {
    if (!idb) return Promise.reject(new Error('no IndexedDB'));
    if (!dbp) {
      dbp = new Promise((resolve, reject) => {
        try {
          const req = idb.open(PAGE_DB, 1);
          req.onupgradeneeded = () => { try { req.result.createObjectStore(PAGE_STORE); } catch { /* already there */ } };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
          req.onblocked = () => reject(new Error('IndexedDB blocked'));
        } catch (e) {
          reject(e);
        }
      });
      dbp.catch(() => { dbp = null; });
    }
    return dbp;
  };
  const run = (mode, fn) => open().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(PAGE_STORE, mode);
    const req = fn(tx.objectStore(PAGE_STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  }));
  const load = (name) => run('readonly', (s) => s.get(String(name))).then((v) => (v && typeof v === 'object' ? v : null), () => null);
  const put = (name, value) => run('readwrite', (s) => s.put(value, String(name))).then(() => true, () => false);
  let full = false; // the lists had to go in this opening: none is kept again, from before the first goes
  const dropTrees = () => run('readwrite', (s) => {
    const all = s.getAllKeys();
    all.onsuccess = () => { for (const k of all.result) if (IS_TREE.test(String(k))) s.delete(k); };
  }).catch(() => {});
  return {
    load,
    save: async (name, value) => {
      if (await put(name, value)) return true;
      full = true;
      await dropTrees();
      return put(name, value); // whether or not a list was here to go: another tab may have taken them away
    },
    loadTree: (project) => load(treeName(project)),
    saveTree: async (project, value) => !full && put(treeName(project), value),
    /** Deletes what is kept under a name (AC4: an older form's store name). */
    remove(name) {
      return run('readwrite', (s) => s.delete(String(name))).then(() => true, () => false);
    },
  };
}

/** A store held in memory (the checks' adapter, and a device with no IndexedDB): `refuse` makes every write fail. */
export function memoryPageStore(initial = {}, { refuse = false } = {}) {
  const data = new Map(Object.entries(initial && typeof initial === 'object' ? initial : {}));
  return {
    load: (name) => (refuse ? null : data.get(String(name)) || null),
    save: (name, value) => { if (refuse) return false; data.set(String(name), value); return true; },
    remove: (name) => { if (refuse) return false; return data.delete(String(name)); },
    dump: () => Object.fromEntries(data),
  };
}
