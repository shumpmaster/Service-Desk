// S-053 AC1 once app.js runs: one opening of a project's page, without a browser and by the page's own clock, in a process of its own:
// the desk's code keeps what it once learned about workers for as long as a process lives. Prints one line of JSON.
//   node s053-page.mjs <way>
// Check author, from specs/S-053.md (frozen 2026-12-30), written blind to the build. Not a test file.
import vm from 'node:vm';
import { story } from '../S-038/s038-story.mjs';
import { open, setOf, whole, rowsOf, strays, truth, grey, close, NOW } from '../S-038/s038-desk.mjs';
import { lend, stop } from '../S-038/s038-lent.mjs';

export const WAYS = {
  // What becomes of the request for the list, `at` seconds after app.js started; `fail`: that moment ends "a list on its way".
  fails: { at: 3, fail: true, answer: () => { throw new TypeError('Failed to fetch'); } },
  breaks: { at: 3, fail: true, answer: (set) => new Response(new ReadableStream({ start(c) { c.enqueue(new Uint8Array(16)); }, pull(c) { c.error(new TypeError('network error')); } }), { status: 200, headers: { 'content-type': 'application/octet-stream', 'x-ready-commit': set.commit, 'x-ready-run': '77', 'x-ready-made': '2026-12-20T17:42:00Z', 'x-ready-size': '32', 'x-ready-sha256': 'b'.repeat(64) } }) },
  none: { at: 3, fail: true, answer: () => new Response('', { status: 404 }) },
  rows: { at: 4, after: 3 }, // the list comes, and the first rows are drawn from it; the new records, the worker's first work, come `after` seconds later
  silent: { at: Infinity }, // it neither comes nor fails
  lost: { at: 0, fails: true }, // the list comes, and the worker's file doesn't
};
const step = 500; const FOR = { silent: 45000 };

export async function run(way) {
  const c = WAYS[way]; const s = story(); const set = await setOf(s); const asks = []; const T = () => (Date.now() - NOW) / 1000; let started = false;
  // Each way of asking counts: early.js's own, by a line put into its page, and the page's, by a line, or by starting a worker.
  const isIt = (u) => /(^|\/)tl-build\.js($|[?#])/.test(String(u || '')); const ask = (by, u) => { if (isIt(u)) asks.push({ t: started ? T() : 0, before: !started, by }); };
  const plain = vm.runInNewContext; vm.runInNewContext = (text, box, ...a) => {
    if (box && box.document && box.fetch) { const put = (e) => { ask('early.js', e && (e.href || (e.attrs && e.attrs.href))); return e; }; const doc = box.document; doc.createElement = () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }); doc.head = { append: (...l) => l.forEach(put), appendChild: put }; const get = box.fetch; box.fetch = (u, i) => { ask('early.js', (u && u.url) || u); return get(u, i); }; box.Worker = class { constructor(u) { ask('early.js', u); } addEventListener() {} postMessage() {} }; }
    return plain.call(vm, text, box, ...a);
  };
  lend({ ask: (u) => ask('worker', u), fails: !!c.fails }); let free; const gate = new Promise((k) => { free = k; }); let more; const later = new Promise((k) => { more = k; }); let news = null; let given = null; let lists = 0; let first = null; let failed = null; const heads = new Set();
  const d = await open(s, set, { onCall: async (x, p) => { started = true; if (x.path === '/api/ready' && x.query.part === 'new' && c.after) { news ??= T(); await p.hold(later); return null; } if (x.path !== '/api/ready' || x.query.part !== 'list') return null; lists += 1; if (c.at && T() < c.at) await p.hold(gate); if (c.fail) { failed ??= T(); return c.answer(set); } return null; } });
  started = true; const see = () => { for (const e of d.app.head.children || []) if (!heads.has(e)) { heads.add(e); ask('page', e.href || (e.attrs && e.attrs.href)); } if (first === null && d.rows().length) first = T(); }; see(); const real = () => new Promise((k) => setImmediate(k));
  for (let i = 0; i < (FOR[way] || 20000) / step; i += 1) { if (T() >= c.at) free(); if (c.after && given === null && T() >= c.at + c.after) { given = T(); more(); } await d.pass(step); await real(); see(); }
  const out = { way, asks, first, failed, lists, ...(c.after ? { news, given } : {}) }; if (c.fails) { const last = await whole(d); out.grey = grey(d); out.rows = rowsOf(d).size; close(); lend({}); out.strays = strays(last, await truth(s, set)); }
  close(); stop(); return out;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { const line = `${JSON.stringify(await run(process.argv[2]))}\n`; process.stdout.write(line, () => process.exit(0)); }
