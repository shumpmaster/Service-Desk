// A phone that holds an unfinished read of a project, as the owner's did on 23 December 2026 (L-0157): the commits, the
// branches, the file list and the files' texts kept, most files' histories not, and a list built from that, its rows for
// the reviews and memos with no date. What it holds is s027-unfinished-read.json, all sample records: the store of a real
// browser on the desk of 3b53cb35 (main before S-027), after a whole read of the sample Service-Desk with no set, the
// histories of its reviews, research, questions, decisions, queue and specs then taken out, and the desk opened twice
// more with GitHub giving no history. Check author, from specs/S-027.md AC4 and L-0157. Not a test file.
import fs from 'node:fs';

export const UNFINISHED = JSON.parse(fs.readFileSync(new URL('./s027-unfinished-read.json', import.meta.url), 'utf8'));
export const heldRead = Object.values(UNFINISHED.db['desk-page-reads'].stores.reads).map(([, v]) => v).find((v) => v.files);

/** Everything a page's device keeps: its local storage and every database, with their keys. */
export const takeStore = (page) => page.evaluate(async () => {
  const out = { local: { ...localStorage }, db: {} }; const done = (r) => new Promise((k, no) => { r.onsuccess = () => k(r.result); r.onerror = () => no(r.error); });
  for (const { name, version } of await indexedDB.databases()) {
    const db = await done(indexedDB.open(name)); out.db[name] = { version, stores: {} };
    for (const s of db.objectStoreNames) { const o = db.transaction(s).objectStore(s); const [keys, values] = await Promise.all([done(o.getAllKeys()), done(o.getAll())]); out.db[name].stores[s] = keys.map((k, i) => [k, values[i]]); }
    db.close();
  }
  return out;
});
/** Puts such a store on a phone before the desk is opened there: written from an empty page at the desk's own address. */
export async function putStore(phone, url, store) {
  const page = await phone.context.newPage(); const at = `${url}/an-empty-page`;
  await page.route(at, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>empty</title>' })); await page.goto(at);
  await page.evaluate(async (k) => {
    for (const [n, v] of Object.entries(k.local)) localStorage.setItem(n, v);
    for (const [name, { version, stores }] of Object.entries(k.db)) {
      const db = await new Promise((ok, no) => { const r = indexedDB.open(name, version); r.onupgradeneeded = () => { for (const s of Object.keys(stores)) r.result.createObjectStore(s); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
      for (const [s, l] of Object.entries(stores)) await new Promise((ok, no) => { const t = db.transaction(s, 'readwrite'); for (const [key, v] of l) t.objectStore(s).put(v, key); t.oncomplete = ok; t.onerror = () => no(t.error); });
      db.close();
    }
  }, store);
  await page.close();
}
/** The proof's faults: for a fifth of a second a row of the phone's own read stands among the first drawn, with no date (S027_UNFINISHED=undated) or with one (=mixed). */
export const extraRow = (words) => {
  let done = false; const put = () => { const l = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].filter((e) => e.getClientRects().length); if (done || !l.length) return; done = true;
    const e = l[l.length - 1]; const c = document.createElement('div'); c.dataset.event = `${e.dataset.event}-half-read`; c.textContent = words; e.after(c); setTimeout(() => c.remove(), 200); };
  new MutationObserver(put).observe(document, { subtree: true, childList: true });
};
/** Empties a phone's store, so it is a new phone (S027_UNFINISHED=none). */
export async function dropStore(phone, url) {
  const page = await phone.context.newPage(); const at = `${url}/an-empty-page`;
  await page.route(at, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>empty</title>' })); await page.goto(at);
  await page.evaluate(async () => { localStorage.clear(); for (const { name } of await indexedDB.databases()) await new Promise((ok, no) => { const r = indexedDB.deleteDatabase(name); r.onsuccess = ok; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('the store is still open')); }); });
  await page.close();
}
/** What the page shows of the list on every painted frame, and the parts an unfinished read cannot give. */
export const watchList = () => {
  const words = (e) => (e ? (e.innerText || '').replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim() : ''); const vis = (e) => !!e.getClientRects().length;
  window.__list = () => {
    const list = document.querySelector('[data-k="tl-list"]'); const pg = document.querySelector('[data-k="tl-page"]'); const rows = list ? [...list.querySelectorAll('[data-event]')].filter(vis) : [];
    // a row says when it happened: a day, a time of day, or both
    const dated = (e) => /\b\d{1,2}:\d\d [ap]m\b|\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(words(e));
    return { ids: rows.map((e) => e.dataset.event), undated: rows.filter((e) => !dated(e)).map((e) => words(e).slice(0, 90)), grey: pg ? pg.classList.contains('reading') : null,
      phase: words(document.querySelector('.tl-pills')), levels: list ? [...list.querySelectorAll('.tl-lv')].filter(vis).map((e) => words(e.querySelector('.hd') || e)) : [], map: [...document.querySelectorAll('[data-k="tl-branch-map"] [data-n]')].filter(vis).length };
  };
  window.__painted = []; let last = ''; let asked = false;
  const note = () => { asked = false; if (!document.body) return; const o = window.__list(); const k = JSON.stringify([o.ids, o.undated, o.grey]); if (k !== last) { last = k; window.__painted.push({ t: window.__s027.now(), ids: o.ids, undated: o.undated, grey: o.grey }); } };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(note); } };
  new MutationObserver(ask).observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); ask();
};
