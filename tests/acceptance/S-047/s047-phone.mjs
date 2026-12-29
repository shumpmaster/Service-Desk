// S-047's phone and desk: S-036's desk without a browser (its real page and server, GitHub alone replaced), opened again and
// again on one phone, and what that phone keeps. A kept file list is known by what it holds, never by its name: the name of
// a file that no record names, so it can only have come from GitHub's file list. Check author, from specs/S-047.md (frozen
// 2026-12-28) before any work exists. Not a test file.
import v8 from 'node:v8';
import { openDesk, close, storage, listOf, words, PROJECT, SD, ML, PO, PF, NOW, HOUR, MIN, head, pull, iso, OWNER } from '../S-036/s036-desk.mjs';
import { git, serviceDesk, smallProject, portfolio, commitTo, move } from '../S-036/s036-repo.mjs';
import { database, copyOf, size } from './s047-store.mjs';
import { standin, STANDIN } from './s047-standin.mjs';

export { close, words, PROJECT, SD, ML, PO, PF, NOW, HOUR, MIN, head, iso, OWNER, commitTo, database, copyOf, size, STANDIN };
export const NAMES = [SD, ML, PO];
export const only = (name, n = 1) => `src/only-in-the-file-list-of-${name}-${n}.txt`;
export const CARD = 'queue/P-001-stop-1.md';
// The desk's three projects and the portfolio, small, each with a file only its file list names; Service-Desk has steps that
// wait on the owner, and an open pull request.
export function world(o = {}) {
  const sd = serviceDesk({ rows: 12, ...o }); const samples = { [SD]: sd, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() };
  for (const r of NAMES) commitTo(samples[r], { [only(r)]: 'a sample\n' }, NOW - 2 * HOUR, 'Add a sample file');
  const before = (gh) => { gh.p[SD].pulls.push(pull(SD, { number: 701, title: 'Sample pull request: change the sample', branch: 'build/builder/sample', sha: sd.prTip, at: iso(NOW - 20 * HOUR) })); };
  return { samples, before, push: (r, files, at, m = 'Change the sample') => commitTo(samples[r], files, at, m), head: (r) => head(samples[r]), git: (r, args) => git(samples[r].dir, args), stand: (r, sha) => move(samples[r], 'main', sha) };
}
export const phone = () => ({ store: storage(), base: database() });
export const twin = (p) => { const t = phone(); for (const [k, v] of p.store.m) t.store.m.set(k, v); for (const [k, v] of copyOf(p.base.dbs)) t.base.dbs.set(k, v); return t; };

// Every entry of the phone's store, and those that hold a project's file list.
export const entries = (p) => [...p.base.dbs.values()].flatMap((d) => [...d.stores.values()].flatMap((s) => [...s.rows.values()].map((r) => ({ db: d.name, version: d.version, store: s.name, key: r.k, value: r.v, row: r, drop: () => s.rows.delete(JSON.stringify(r.k)) }))));
export const holds = (v, text) => { const b = v8.serialize(v); return b.includes(Buffer.from(text, 'latin1')) || b.includes(Buffer.from(text, 'utf16le')); };
export const lists = (p, r, n = 1) => entries(p).filter((e) => holds(e.value, only(r, n)));
export const allLists = (p) => entries(p).filter((e) => holds(e.value, 'only-in-the-file-list-of-'));
export const strip = (p) => { const t = twin(p); for (const e of allLists(t)) e.drop(); return t; }; // the same phone with no list kept

// One opening on a phone, for `ms` of the page's own time (0: as it stands at once).
export async function opening(w, p, { hash = PROJECT(SD), at = NOW, ms = 30000, onCall = null, before = null, samples = w.samples } = {}) {
  const s = standin(p); let gh0 = null; const d = await openDesk({ samples, hash, store: p.store, base: p.base, at, before: async (gh) => { gh0 = gh; w.before(gh); if (before) await before(gh); }, onCall: async (c, x) => { const own = onCall && await onCall(c, x); return own || (s ? s(c, gh0, x) : null); } });
  if (ms) await d.pass(ms); return d;
}
export const trees = (d, r) => d.gh.log.filter((e) => e.repo === r && /\/git\/trees\//.test(e.url)); // GitHub asked for a project's file list
export const checks = (d, r) => d.calls.filter((c) => c.path === '/api/poll' && c.body && c.body.project === r);
export const HOME = '#/t/';
export const gate = () => { let open; const p = new Promise((k) => { open = k; }); return { p, open }; };
// What the page says, on the view it stands on and on the ones named.
export const said = async (d, views = []) => { const out = [d.text()]; for (const v of views) { await d.go(v); await d.pass(2000); out.push(`${v}: ${d.text()} ${d.sheet() || ''}`); } return out; };
// The first place two texts differ, in a few words each; '' when they are the same. The seconds since the last check aren't
// compared: they hang on the machine's pace.
export function differ(a, b) { [a, b] = [a, b].map((x) => [].concat(x).join('\n').replace(/checked \d+ s ago/g, 'checked some seconds ago').split(' ')); let i = 0; while (i < a.length && a[i] === b[i]) i += 1; if (i === a.length && i === b.length) return ''; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j += 1; const cut = (x) => x.slice(Math.max(0, i - 4), x.length - j + 3).join(' ').slice(0, 400); return `"${cut(a)}" where it should say "${cut(b)}"`; }
// The kept list of a project, whole and of one commit alone: what is wrong with it, or [].
export function wrongEntry(p, r, { commit, at, n = 1, others = [] }) {
  const l = lists(p, r, n); if (l.length !== 1) return [`${l.length} entries hold ${r}'s file list, not one`]; const [e] = l; const errs = []; const v = e.value;
  if (!holds(v, commit)) errs.push(`${r}'s entry doesn't name the commit its list is of (${commit.slice(0, 8)})`); for (const o of others) if (holds(v, o)) errs.push(`${r}'s entry holds another commit's too (${o.slice(0, 40)})`);
  const times = []; const walk = (x) => { if (typeof x === 'number' || typeof x === 'string') times.push(x); else if (x instanceof Date) times.push(x.getTime()); else if (x && typeof x === 'object') for (const y of x instanceof Map ? x.values() : Object.values(x)) walk(y); }; walk(v);
  if (!times.some((t) => t === at || t === at / 1000 || (typeof t === 'string' && Date.parse(t) === at))) errs.push(`${r}'s entry doesn't hold its commit's time`);
  for (const o of NAMES) if (o !== r && holds(v, only(o))) errs.push(`${r}'s entry holds ${o}'s list too`);
  if (v && typeof v === 'object' && 'files' in v) errs.push(`${r}'s entry has a field called "files", by which the older tests know the page's records`);
  if (e.version !== 1) errs.push(`its store is at version ${e.version}`); return errs;
}
export const refused = (d) => d.calls.filter((c) => c.path === '/api/poll' && c.status !== 200 && !(c.status === 502)).map((c) => `the board check was answered ${c.status}`);
// What a run asked, request by request: its calls to the server as one count, GitHub's by address, the texts of files as one.
export function tally(...ds) { const m = new Map(); const add = (k) => m.set(k, (m.get(k) || 0) + 1); for (const d of ds) { for (const _ of d.calls) add('the server'); for (const e of d.gh.log) add(e.url.includes('/git/blobs/') ? 'GitHub, for a file\'s text' : `GitHub, for ${e.method || 'GET'} ${e.url}`); } return m; }
// Whether one desk asks more often than another, from some runs of each. How the page puts its reads into calls, and in which
// opening a read falls, hangs on the machine's own pace. So the least of the one stands against the most of the other, and
// the two counts that move by a call or so, the server's and the files' texts, may be 2 above it; any other request, 0.
export function more(mine, theirs, than) { const errs = []; for (const k of new Set(mine.flatMap((m) => [...m.keys()]))) { const a = Math.min(...mine.map((m) => m.get(k) || 0)); const b = Math.max(...theirs.map((m) => m.get(k) || 0)); if (a > b + (k === 'the server' || /file's text$/.test(k) ? 2 : 0)) errs.push(`${k} is asked ${a} times, ${b} ${than}`); } return errs; }
export async function noMore(w, mine, theirs, o, open = opening) {
  const four = async (p) => { const l = []; for (let i = 0; i < 4; i += 1) l.push(tally(await open(w, twin(p), o))); return l; };
  const a = await four(mine); return more(a, await four(theirs), 'with no list kept');
}
