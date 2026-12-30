// Two arrivals that fall together: a file's end, of the old records or of the list, and the answer to a piece of the worker's work.
// One opening with a worker (s038-lent.mjs). The file's last bytes are held on GitHub's side, and what the worker says is held back
// from the page, so that the file comes in while that work is still being done, as with a phone's slow worker. The page's clock runs at
// the wall's pace. Check author, written blind to the build. Not a test file.
import zlib from 'node:zlib';
import { open, rowsOf, checkedOf, close, words, findAll, SD } from './s038-desk.mjs';
import { lend, stop } from './s038-lent.mjs';
import { remade } from './s038-set.mjs';

export { close, stop, SD };
const wait = globalThis.setTimeout; const PLAIN = ['list.br', 'new.br', 'reads.br']; // left out: the plain files are read as they come
const FEW = 4; const NEAR = 100; const FAR = 300; const EVERY = 300; const MOST = 50; // ms: the files, GitHub's answers, the looks; seconds: less than the minute to the next check of GitHub, which could end the grey
// The list's grey, as s038-grey.mjs counts it: not the dot of "At work now", which tells of the desk's own reading of GitHub.
export function listGrey(d) { let n = 0; const walk = (e, work) => { const c = ` ${e.className || ''} `; const w = work || / tl-work /.test(c); if (!w && (/ (reading|asread) /.test(c) || (e.attrs && 'data-still' in e.attrs))) n += 1; /* a dashed circle left behind is one too (S-055) */ for (const x of e.children || []) walk(x, w); }; walk(d.app.view, false); return n > 0; }
// Where the list's first piece can be read whole (S-032), and a little more; of another file, all but its last bytes.
function cutOf(part, b) { if (part !== 'list') return b.length - 16; const got = (n) => { try { return zlib.gunzipSync(b.subarray(0, n), { finishFlush: zlib.constants.Z_SYNC_FLUSH }).includes(10); } catch { return false; } }; if (!got(b.length)) throw new Error('the setting: this list has no first piece'); let lo = 0; let hi = b.length; while (hi - lo > 16) { const m = (lo + hi) >> 1; if (got(m)) hi = m; else lo = m; } return hi + 64; }
// A step's own record: its words, its state among them, and its links, the sources; the row shows no source.
async function cardOf(d, id) { await d.card(SD, id.split('/').slice(2).join('/')); const c = d.by('role', 'dialog').at(-1); return c ? { says: words(c), links: [...new Set(findAll(c, (e) => e.tag === 'a').map((e) => e.attrs.href || ''))].sort() } : { says: 'no record is shown', links: [] }; }
const back = (d) => d.go(`#/t/p/${encodeURIComponent(`shumpmaster/${SD}`)}`);
// The list and the new records with other words in one step, `[from, to]`: the page's own first building agrees, so it confirms the step,
// and only the old records and GitHub have it right. (A state or a source changed in the list alone is never confirmed: the page sees it.)
const amiss = ([a, b]) => remade((o) => { let n = 0; const walk = (x) => { if (typeof x === 'string') { if (!x.includes(a)) return x; n += 1; return x.replaceAll(a, b); } if (!x || typeof x !== 'object') return x; for (const k of Object.keys(x)) x[k] = walk(x[k]); return x; }; for (const k of ['list', 'new']) { n = 0; walk(o[k]); if (!n) throw new Error(`the setting: no such words in the ${k}`); } });
// What lets go is a timer from the file's end, never a wait for the worker's rest: held words count as work, so that wait has no end.
// meet(s, set, { end, hold, drawn, wrong, earlier }). `end`: { part, on, n, ms }: "reads" or "list" ends so many ms after the n-th piece of work was "told" to the
// worker or "took" by it; none: never held. `hold`: { n, ms }: from the n-th piece told on, what the worker says waits till so many ms after
// that end; none: nothing is held back. `drawn`: the steps the full reading draws: of any other the record is opened as soon as it is
// confirmed, and of the first `FEW` confirmed among those it draws (`early`; at the end they are opened again). `wrong`: words the list and the new records have otherwise. `earlier`: so many taps on "Earlier" at the end. Gives plain data: when each thing happened, in ms, `ended`: when the last grey went, or null; `asked`: the last three things the page asked of the desk, and when.
export async function meet(s, set, { end = null, hold = null, drawn = null, wrong = null, earlier = 0, at }) {
  const asked = []; const t0 = performance.now(); const T = () => Math.round(performance.now() - t0); const seen = []; const n = { told: 0, took: 0 }; const gate = () => { const g = { at: null }; g.until = new Promise((k) => { g.go = () => { if (g.at === null) { g.at = T(); k(); } }; }); return g; }; const file = gate(); const said = gate();
  const watch = (what) => { n[what] = (n[what] || 0) + 1; seen.push([what, n[what], T()]); if (end && end.on === what && end.n === n[what]) wait(file.go, end.ms); }; if (!end) file.go(); if (hold) file.until.then(() => wait(said.go, hold.ms)); else said.go();
  const w = lend({ watch, still: () => (said.at === null && n.told >= hold.n ? said.until : null) }); const b = end && set.files[`${end.part}.gz`]; const cut = end && cutOf(end.part, b); let sent = 0;
  const d = await open(s, set, { at, put: { ...(wrong ? amiss(wrong)(set) : {}), leave: PLAIN }, onCall: async (c, p) => { asked.push([`${c.path}${c.query && c.query.part ? ` ${c.query.part}` : ''}`, T()]); await p.hold(new Promise((k) => wait(k, c.path === '/api/ready' ? NEAR : FAR))); return null; }, before: (gh) => { const get = gh.fetch; gh.fetch = async (...a) => { const r = await get(...a); if (!end || r.status !== 200 || !r.body || Number(r.headers.get('content-length')) !== b.length) return r; sent += 1; const x = new Uint8Array(await r.arrayBuffer()); return new Response(new ReadableStream({ async start(c) { c.enqueue(x.slice(0, cut)); await file.until; c.enqueue(x.slice(cut)); c.close(); } }), { status: 200, headers: r.headers }); }; } });
  const cards = {}; const early = {}; const looks = []; let ended = null; let was = performance.now(); let next = 0; const look = () => { const rows = rowsOf(d); const grey = listGrey(d); looks.push({ t: T(), grey, rows: rows.size, head: d.all((e) => e.attrs && 'data-head' in e.attrs).length > 0, sure: grey ? checkedOf(rows) : [...rows.values()].map((r) => ({ ...r, checked: true })) }); return looks.at(-1); };
  for (;;) {
    await new Promise((k) => wait(k, 8)); const now = performance.now(); await d.app.advance(now - was); was = now; if (T() >= next) { const l = look(); if (l.grey || !l.rows) ended = null; else ended ??= l.t; const more = drawn ? l.sure.filter((r) => !drawn.includes(r.id) && !cards[r.id]) : []; for (const r of more) cards[r.id] = { ...await cardOf(d, r.id), t: T() }; const few = drawn && l.grey ? l.sure.filter((r) => drawn.includes(r.id) && !early[r.id]).slice(0, Math.max(0, FEW - Object.keys(early).length)) : []; for (const r of few) early[r.id] = { ...await cardOf(d, r.id), t: T() }; if (more.length || few.length) { await back(d); was = performance.now(); } next = T() + EVERY; }
    if (file.at !== null && said.at !== null) { if (ended !== null && !w.out && T() - ended > 1000 && performance.now() - w.last > 300) break; if (T() - Math.max(file.at, said.at) > MOST * 1000) break; } else if (T() > 90000) break;
  }
  const rows = [...rowsOf(d)]; let all = rows; for (let i = 0; i < earlier; i += 1) { const e = d.all((x) => x.tag === 'button' && /^Earlier: /.test(words(x)))[0]; if (!e) throw new Error('the setting: there is nothing earlier'); await d.app.tap(e); await d.pass(1000); all = [...rowsOf(d)]; } if (ended !== null) for (const [id] of all) cards[id] ??= { ...await cardOf(d, id), t: null };
  return { early, asked: asked.slice(-3), seen, sent, file: file.at, said: said.at, ended, looks, rows, all, cards, opened: Object.keys(cards).filter((id) => cards[id].t !== null) };
}
