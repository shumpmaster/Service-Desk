// S-025's shared helpers: the `reads` kind's runner (J2), the scratch clones, and the rules the checks read J2's log
// and the fake's log by. Check author, written from specs/S-025.md (frozen 2026-12-18 at draft 5) before any work
// exists. Stdlib only. Not a test file. The same rules judge the Builder's desk (s025-reads.test.mjs,
// s025-page.test.mjs) and the Check author's stand-in desk (s025-order.test.mjs), so the any-order proof is a proof of
// the locked rules themselves.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, ADAPTER, NotYet, NR, instant, norm } from '../S-018/s018-lib.mjs';
import { git, lines, clonePath, C, SD, OWNER, LEDGER, isRecordish, treePaths, revList, isAncestor, oldestCommits, isLikelyRecord } from './s025-git.mjs';
import { flat } from '../S-023/d2-lib.mjs';

export { ROOT, ADAPTER, NotYet, NR, instant, norm };
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FAKE = path.join(HERE, 's025-github.mjs');
const TRAP = pathToFileURL(path.join(HERE, '../S-018/d3-trap.mjs')).href;
export const T0 = Date.parse('2026-12-18T02:00:00Z'); // minute 0 of every run's clock (after 131984fa, 2026-12-11T23:53:54Z)
export const iso = (ms) => new Date(ms).toISOString().replace(/\.000Z$/, 'Z');
export const READ_KINDS = ['head', 'tree', 'blob', 'history', 'commits', 'compare', 'branches', 'runs', 'ledger', 'other'];
export const FLOOR = 500;

let scratch;
export function scratchDir() {
  if (!scratch) {
    scratch = fs.mkdtempSync(path.join(os.tmpdir(), 's025-'));
    process.on('exit', () => { try { fs.rmSync(scratch, { recursive: true, force: true }); } catch { /* best effort */ } });
  }
  return scratch;
}

// ---------- the `reads` kind (J2) ----------
// spec: { clone, ref, minutes, page_shown_at, store, head_moves, rate, gone, faults, start_ms, label }
// The case the adapter is handed is J2's input: { clone, ref, fetch, clock, minutes, page_shown_at, store, head_moves }.
// `fetch` names the fake (its module and options, README.md "The fake GitHub"); `clock` gives minute 0.
const runs = new Map();
export function runReads(spec, { root = ROOT, adapter = ADAPTER } = {}) {
  const abs = path.isAbsolute(adapter) ? adapter : path.join(root, adapter);
  if (!fs.existsSync(abs)) throw new NotYet(`does not exist yet: the S-018 adapter ${adapter} is not there yet (its \`reads\` kind is S-025's J2; README.md)`);
  const start = spec.start_ms || T0;
  const clone = spec.clone || clonePath(SD);
  const key = crypto.createHash('sha256').update(JSON.stringify({ ...spec, clone, store: spec.store ? crypto.createHash('sha256').update(JSON.stringify(spec.store)).digest('hex') : spec.store })).digest('hex');
  if (runs.has(key)) return runs.get(key);
  const dir = fs.mkdtempSync(path.join(scratchDir(), 'run-'));
  const logFile = path.join(dir, 'fake.jsonl');
  const caseData = {
    case: `S025-${spec.label || 'reads'}-${key.slice(0, 8)}`, kind: 'reads',
    clone, ref: spec.ref,
    fetch: { module: FAKE, owner: OWNER, repo: spec.repo || SD, start_ms: start, log_file: logFile, rate: spec.rate || { remaining: 5000 }, gone: spec.gone || [], faults: spec.faults || [] },
    clock: { start: iso(start) },
    minutes: spec.minutes, page_shown_at: spec.page_shown_at == null ? 0 : spec.page_shown_at,
    store: spec.store == null ? null : spec.store,
    head_moves: spec.head_moves || [],
  };
  const cf = path.join(dir, 'case.json'); const of = path.join(dir, 'out.json'); const nl = path.join(dir, 'net.log');
  fs.writeFileSync(cf, JSON.stringify(caseData));
  const dead = 'http://127.0.0.1:9';
  const env = { ...process.env, S018_D3_NETLOG: nl, HTTPS_PROXY: dead, HTTP_PROXY: dead, ALL_PROXY: dead, https_proxy: dead, http_proxy: dead, all_proxy: dead, NO_PROXY: '', no_proxy: '', GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
  const p = spawnSync(process.execPath, ['--max-old-space-size=8192', '--import', TRAP, abs, cf, of], { cwd: root, env, encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 26 });
  const diag = `exit ${p.status}${p.signal ? ' signal ' + p.signal : ''}${p.error ? ' ' + p.error.message : ''}\n${(p.stderr || '').slice(-1500)}`;
  const net = fs.existsSync(nl) ? fs.readFileSync(nl, 'utf8').trim() : '';
  if (net) throw new Error(`${caseData.case}: the adapter reached for the network; every read goes through the fake (J2):\n  ${net.split('\n').slice(0, 5).join('\n  ')}`);
  if (p.status !== 0) throw new Error(`${caseData.case}: the adapter failed (${diag})`);
  let out;
  try { out = JSON.parse(fs.readFileSync(of, 'utf8')); } catch (e) { throw new Error(`${caseData.case}: no output, or not JSON: ${e.message} (${diag})`); }
  if (!out || out.case !== caseData.case || !out.result) throw new Error(`${caseData.case}: output has no "result" for this case`);
  if (out.result.not_built) throw new NotYet(`does not exist yet: the adapter's \`reads\` kind (S-025's J2) is not built: ${out.result.reason || 'not_built'}`);
  const form = resultFormErrors(out.result);
  if (form.length) throw new Error(`${caseData.case}: the result is not J2's form (README.md, "J2"):\n  ${form.slice(0, 8).join('\n  ')}`);
  const fake = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const r = { result: out.result, fake, input: caseData, spec: { ...spec, clone, start_ms: start } };
  fs.rmSync(path.join(dir, 'case.json'), { force: true });
  runs.set(key, r);
  return r;
}

// ---------- J2's result: form, and agreement with the fake's own log ----------
export function resultFormErrors(res) {
  const e = [];
  if (!Array.isArray(res.log)) e.push('`log` is not a list');
  for (const [i, c] of (res.log || []).entries()) {
    for (const k of ['minute', 'cycle', 'issued', 'counted']) if (typeof c[k] !== 'number') e.push(`log[${i}].${k} is not a number`);
    if (!['poll', 'blob'].includes(c.kind)) e.push(`log[${i}].kind is ${JSON.stringify(c.kind)}, not "poll" or "blob"`);
    for (const part of ['requests', 'page']) {
      if (!c[part] || typeof c[part] !== 'object') { e.push(`log[${i}].${part} is not an object`); continue; }
      for (const k of Object.keys(c[part])) if (!READ_KINDS.includes(k)) e.push(`log[${i}].${part} names "${k}", not one of J2's read kinds`);
    }
    if (e.length > 20) break;
  }
  if (!Array.isArray(res.waits)) e.push('`waits` is not a list of minutes');
  if (!res.builds || typeof res.builds !== 'object') e.push('`builds` is not an object by minute');
  if (!res.views || typeof res.views !== 'object') e.push('`views` is not an object by minute');
  if (!('store' in res)) e.push('no `store`');
  return e;
}

// The adapter's per-call log against the fake's: the n-th entry of `log` is the fake's call n (gh.beginCall).
export function agreementErrors(res, fake) {
  const e = [];
  const outside = fake.filter((x) => !x.call);
  if (outside.length) e.push(`${outside.length} request(s) made outside any call the adapter marked (gh.beginCall), the first ${outside[0].url}`);
  const untagged = fake.filter((x) => x.for !== 'page' && x.for !== 'desk');
  if (untagged.length) e.push(`${untagged.length} request(s) not told as the page's or the desk's own (x-s025-for), the first ${untagged[0].url}`);
  const by = new Map();
  for (const x of fake) { if (!by.has(x.call)) by.set(x.call, []); by.get(x.call).push(x); }
  const log = res.log || [];
  const calls = Math.max(0, ...fake.map((x) => x.call || 0));
  if (log.length < calls) e.push(`the adapter's log has ${log.length} calls; the fake saw requests in ${calls}`);
  for (let i = 0; i < log.length && e.length < 25; i++) {
    const c = log[i]; const xs = by.get(i + 1) || [];
    const n = (arr, k) => arr.filter((x) => x.kind === k).length;
    if (c.issued !== xs.length) e.push(`call ${i + 1}: log says ${c.issued} issued, the fake answered ${xs.length}`);
    const counted = xs.filter((x) => x.counted).length;
    if (c.counted !== counted) e.push(`call ${i + 1}: log says ${c.counted} counted, the fake counted ${counted}`);
    for (const k of READ_KINDS) {
      if ((c.requests[k] || 0) !== n(xs, k)) e.push(`call ${i + 1}: log says ${c.requests[k] || 0} ${k}, the fake saw ${n(xs, k)}`);
      const pg = xs.filter((x) => x.for === 'page');
      if ((c.page[k] || 0) !== n(pg, k)) e.push(`call ${i + 1}: log says the page made ${c.page[k] || 0} ${k}, the fake saw ${n(pg, k)}`);
    }
    if (xs.length && xs.some((x) => x.cycle !== c.cycle)) e.push(`call ${i + 1}: the fake was told cycle ${xs[0].cycle}, the log says ${c.cycle}`);
  }
  return e;
}

// ---------- AC7's "Always" ----------
export function alwaysErrors(res, fake, { floorAll = false } = {}) {
  const e = [];
  for (const [i, c] of (res.log || []).entries()) if (c.issued > 30) e.push(`call ${i + 1} (minute ${c.minute}): ${c.issued} issued requests, over S-020:553's 30`);
  const perCycle = new Map();
  for (const c of res.log || []) if (c.kind === 'blob') perCycle.set(c.cycle, (perCycle.get(c.cycle) || 0) + 1);
  for (const [cy, n] of perCycle) if (n > 6) e.push(`cycle ${cy}: ${n} blob calls, over the cap of 6`);
  for (const x of fake) {
    if (x.limited) e.push(`request ${x.url} at minute ${x.minute.toFixed(1)} was refused by the rate limit`);
    const mine = floorAll || x.for === 'page';
    if (mine && x.counted && typeof x.remaining === 'number' && x.remaining < FLOOR) e.push(`the ${x.for === 'page' ? 'page\'s' : 'desk\'s own'} ${x.kind} read at minute ${x.minute.toFixed(1)} took remaining to ${x.remaining}, below ${FLOOR}`);
    if (e.length > 25) break;
  }
  return e;
}

// S-026's floor case rule, for any run read from the fake's log alone (the stand-in's): no request refused by the rate
// limit, and no counted request, the desk's own included, taking the remaining below 500 (`floorAll`).
export const floorAllErrors = (fake) => alwaysErrors({ log: [] }, fake, { floorAll: true });

// S-026 AC1's raised floor, as a bound read from the fake's log alone (round 3, the Critic's F1). The desk's reserve
// always includes the margin of 100, so the raised floor is never below 600: no call's counted page requests (every
// kind, the branches pages and the runs at work included, each priced 1) may exceed the remaining reported before that
// call less 600. The remaining reported before a call is the lowest `remaining` on the answers that arrived before the
// call began (entries below its `call_began`; for concurrent calls this is the lowest on answers that arrived before
// it began), within the latest hour those answers report (the new hour's reports after a reset, as S-026's Words read
// "the remaining"). A call with page requests and no answer reported before it fails: its page's part had no room to be
// sized against. On the fake nothing the desk polls changes after its first read, so a desk keeping S-025's plain 500
// floor passes `floorAll`; this bound fails it (s025-order.test.mjs shows both).
export const RAISED_FLOOR_LEAST = FLOOR + 100;
export function raisedFloorErrors(fake) {
  const e = [];
  const calls = new Map();
  for (const [n, x] of fake.entries()) {
    const id = x.call == null ? 0 : x.call;
    if (!calls.has(id)) calls.set(id, { id, began: Number.isInteger(x.call_began) ? x.call_began : n, first: x, page: 0 });
    if (x.for === 'page' && x.counted) calls.get(id).page += 1;
  }
  // the lowest remaining of the latest reported hour, after each prefix of the log
  const at = []; let hour = null; let low = null;
  for (const [n, x] of fake.entries()) {
    at[n] = low == null ? null : { hour, low };
    if (typeof x.remaining === 'number') {
      const h = x.hour == null ? 0 : x.hour;
      if (hour == null || h > hour) { hour = h; low = x.remaining; } else if (h === hour) low = Math.min(low, x.remaining);
    }
  }
  at[fake.length] = low == null ? null : { hour, low };
  for (const c of calls.values()) {
    if (!c.page) continue;
    const r = at[Math.max(0, Math.min(c.began, fake.length))];
    const where = `call ${c.id} (minute ${Number(c.first.minute).toFixed(1)}${c.first.call_kind ? `, ${c.first.call_kind}` : ''})`;
    if (!r) e.push(`${where}: ${c.page} counted page request(s) with no remaining reported before the call`);
    else if (c.page > r.low - RAISED_FLOOR_LEAST) e.push(`${where}: ${c.page} counted page request(s), over the ${r.low} remaining reported before it less ${RAISED_FLOOR_LEAST} (${r.low - RAISED_FLOOR_LEAST})`);
    if (e.length > 25) break;
  }
  return e;
}

// ---------- reading the fake's log ----------
export const pageReqs = (fake) => fake.filter((x) => x.for === 'page');
export const countedOf = (xs) => xs.filter((x) => x.counted).length;
// The page's counted requests that AC7's push figure counts: not the branches pages (their own 5-minute round) and not
// the runs at work (At work now's, and 304s after the first round).
export const figureReqs = (fake) => pageReqs(fake).filter((x) => x.counted && x.kind !== 'branches' && x.kind !== 'runs');
export const commitListReqs = (fake) => fake.filter((x) => x.kind === 'commits' && x.status === 200);
export const compares = (fake) => fake.filter((x) => x.kind === 'compare');
// A request's identity for "made again" (item 2): the same path (or blob, or commit-list page) at the same sha.
export function identity(x) {
  if (x.kind === 'commits') return `commits|${x.sha}|${x.page}|${x.per_page}`;
  if (x.kind === 'history') return `history|${x.path}|${x.sha}|${x.page}`;
  if (x.kind === 'blob') return x.blob ? `blob|${x.blob}` : `blob|${x.path}|${x.sha}`;
  if (x.kind === 'ledger') return `ledger|${x.url}`;
  if (x.kind === 'tree') return `tree|${x.tree || x.sha}`;
  return null;
}
export function repeats(fake, kinds = ['commits', 'history', 'blob', 'ledger']) {
  const seen = new Map(); const out = [];
  for (const x of fake) {
    if (x.status !== 200 || !kinds.includes(x.kind)) continue;
    const id = identity(x);
    if (!id) continue;
    if (seen.has(id)) out.push({ id, first: seen.get(id), again: x });
    else seen.set(id, x);
  }
  return out;
}
// The call in which the commit list's last page and the last branches page had both answered (AC2's order).
export function placesCall(fake, pinned) {
  const lastCommits = fake.filter((x) => x.kind === 'commits' && x.status === 200 && x.for === 'page' && (!pinned || x.sha === pinned) && x.page === x.last);
  const lastBranches = fake.filter((x) => x.kind === 'branches' && x.status === 200 && x.for === 'page' && x.meta && x.meta.last);
  if (!lastCommits.length || !lastBranches.length) return null;
  return Math.max(lastCommits[0].call, lastBranches[0].call);
}
export function orderErrors(fake, pinned) {
  const e = [];
  const c = placesCall(fake, pinned);
  if (c == null) { e.push('the commit list was not read to its last page, or the branches to their last page'); return e; }
  const early = pageReqs(fake).filter((x) => ['blob', 'history', 'ledger'].includes(x.kind) && x.call < c);
  if (early.length) e.push(`${early.length} of the page's blob, history or ledger reads came before call ${c}, in which the commit list's and the branches' last pages had answered (AC2's order); the first: ${early[0].kind} ${early[0].url} in call ${early[0].call}`);
  return e;
}
// The commits main holds as the reads give them: every commit-list page asked and every compare page asked, each
// answer worked out from git (the fake answers from git). Returns { shas:Set, missingPages:[] }.
export function heldCommits(clone, fake) {
  const shas = new Set(); const missing = [];
  const lists = new Map();
  for (const x of commitListReqs(fake)) { if (!lists.has(x.sha)) lists.set(x.sha, { per: x.per_page, last: x.last, pages: new Set() }); lists.get(x.sha).pages.add(x.page); }
  for (const [sha, l] of lists) {
    const all = revList(clone, sha);
    for (let pg = 1; pg <= l.last; pg++) if (!l.pages.has(pg)) missing.push(`commits?sha=${sha.slice(0, 8)} page ${pg}`);
    all.forEach((s) => shas.add(s));
  }
  const cmp = new Map();
  for (const x of compares(fake).filter((y) => y.status === 200)) {
    const k = `${x.base_sha}...${x.head_sha}`;
    if (!cmp.has(k)) cmp.set(k, { last: x.last, pages: new Set(), base: x.base_sha, head: x.head_sha, status: x.compare_status });
    cmp.get(k).pages.add(x.page);
  }
  for (const [k, c] of cmp) {
    for (let pg = 1; pg <= c.last; pg++) if (!c.pages.has(pg)) missing.push(`compare ${k.replace(/([0-9a-f]{8})[0-9a-f]{32}/g, '$1')} page ${pg}`);
    lines(git(clone, ['rev-list', c.head, `^${c.base}`])).forEach((s) => shas.add(s));
  }
  return { shas, missing, lists, compares: cmp };
}

// ---------- views ----------
export const PROJECT_CHECKING = /Checking (?:[\w.-]+\/)?Service-Desk(?:…|\.\.\.)/g;
export const LISTED = ['phase', 'milestone', 'event', 'now'];
export const minutesOf = (views) => Object.keys(views || {}).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
export const listed = (v) => Array.isArray(v && v.rows) && v.rows.some((r) => LISTED.includes(r.item));
// The first minute whose view draws the list (AC6: on a first open nothing of it is drawn while any part is unread).
export function doneMinute(res) {
  for (const m of minutesOf(res.views)) if (listed(res.views[m])) return m;
  return null;
}
export const lastView = (res) => { const ms = minutesOf(res.views); return ms.length ? res.views[ms[ms.length - 1]] : null; };
export const late = (v) => /Late:/.test(String(v && v.text));
// The page's list is the project's page from its first phase row to Now (S-025's Words, "The page's list"): At work
// now's rows and Ahead's, after Now, are not part of it (round 4).
export function listRows(v) {
  const rows = (v && Array.isArray(v.rows)) ? v.rows : [];
  const from = rows.findIndex((r) => r.item === 'phase');
  const now = rows.findIndex((r) => r.item === 'now');
  return rows.slice(from < 0 ? 0 : from, now < 0 ? rows.length : now + 1);
}
// A row's key is its item, event, number and title, except the Now row's, which is its item alone: the time after
// "Now ·" moves as a minute passes, which AC5 allows (specs/S-025.md:75, "A minute's passing changes only the words
// that name times"), so it is not the list changing (the owner's "Correct the one", decisions/questions/P-005-s025-now-time.md).
export const listKey = (v) => JSON.stringify(listRows(v).map((r) => (r.item === 'now' ? [r.item] : [r.item, r.event, r.number, r.title])));
// AC6 on a later open (round 4, the owner's "Correct the three", decisions/questions/P-005-s025-checks-fix.md): the
// minutes in which a part of the list is unread, read from J2's `log` (each call's minute) with the fake's log naming
// the call: from minute 0 until the minute of the call in which the opening's first head read and its first round's
// last branches page have both answered (that minute itself is not counted: its view may come after the answers), and
// from the first `head_moves` minute until the list's rows change. With either answer missing, every minute before the
// change. Returns { unread: [minutes], change, answered }.
export function laterOpenUnread(res, fake, moveAt) {
  const ms = minutesOf(res.views);
  const k0 = ms.length ? listKey(res.views[ms[0]]) : null;
  const change = ms.find((m) => listKey(res.views[m]) !== k0);
  const callMinute = (x) => { const c = x && (res.log || [])[x.call - 1]; return c && typeof c.minute === 'number' ? c.minute : null; };
  const head = fake.find((x) => x.kind === 'head' && (x.status === 200 || x.status === 304));
  const lastBranches = fake.find((x) => x.kind === 'branches' && x.status === 200 && x.for === 'page' && x.meta && x.meta.last);
  const hm = callMinute(head); const bm = callMinute(lastBranches);
  const answered = hm == null || bm == null ? null : Math.max(hm, bm);
  const unread = ms.filter((m) => {
    if (change != null && m >= change) return false;
    if (answered == null) return true;
    return m < answered || (moveAt != null && m >= moveAt);
  });
  return { unread, change, answered };
}
export function laterOpenErrors(res, fake, moveAt, words) {
  const errs = [];
  const ms = minutesOf(res.views);
  const first = res.views[ms[0]];
  if (!listed(first)) errs.push(`minute ${ms[0]}: the kept list is not drawn at once`);
  const { unread, change } = laterOpenUnread(res, fake, moveAt);
  if (change == null) errs.push('the list never changed after the push');
  for (const m of unread) for (const w of words) if (flat(res.views[m].text).includes(w)) errs.push(`minute ${m}: "${w}" drawn while a part is unread`);
  if (change != null && listKey(res.views[change]) !== listKey(lastView(res))) errs.push(`the new list was not drawn whole in one draw: minute ${change}'s rows differ from the last view's, with no read between that brings a change`);
  return errs;
}

// Events by id with the fields the adding commits decide; two runs read to their ends agree on these.
export function eventKeys(v) {
  const evs = (v && v.events) || [];
  return new Map(evs.map((e) => [e.id, `${e.occurred_at}|${e.recorded_at}|${e.writer}|${e.kind}|${e.state}`]));
}
export function sameEvents(a, b, label) {
  const ka = eventKeys(a); const kb = eventKeys(b); const e = [];
  if (!ka.size) e.push(`${label}: the last view holds no events`);
  for (const [id, v] of kb) if (ka.get(id) !== v) { e.push(`${label}: event ${id} is ${ka.get(id) || 'missing'}, a first open's is ${v}`); if (e.length > 10) break; }
  for (const id of ka.keys()) if (!kb.has(id)) { e.push(`${label}: event ${id} is not a first open's`); if (e.length > 15) break; }
  return e;
}
export const srcPath = (s) => { const m = String(s || '').match(/^([^@#:]+)(?::\d+)?(?:#[^@]*)?@/); return m ? m[1] : null; };

// ---------- scratch clones (item 2's capped read and grown project) ----------
// A bare repository that borrows the clone's objects (alternates), holds its refs/remotes/origin/*, and gains commits
// on top of `base` from `git fast-import`. Kept in the test's temporary directory and never pushed.
export function scratchClone(name, base, commits) {
  const src = clonePath(SD);
  const dir = path.join(scratchDir(), name + '.git');
  if (fs.existsSync(path.join(dir, 'S025-TIP'))) return { dir, tip: fs.readFileSync(path.join(dir, 'S025-TIP'), 'utf8').trim() };
  fs.mkdirSync(dir, { recursive: true });
  git(dir, ['init', '--bare', '-q']);
  const objs = git(src, ['rev-parse', '--git-path', 'objects']).trim();
  fs.writeFileSync(path.join(dir, 'objects/info/alternates'), path.resolve(src, objs) + '\n');
  const refs = lines(git(src, ['for-each-ref', '--format=%(objectname) %(refname)', 'refs/remotes/origin/'])).filter((l) => !/\/HEAD$/.test(l));
  fs.writeFileSync(path.join(dir, 'packed-refs'), '# pack-refs with: peeled fully-peeled sorted \n' + refs.sort((a, b) => (a.split(' ')[1] < b.split(' ')[1] ? -1 : 1)).join('\n') + '\n');
  let stream = '';
  const t0 = Math.floor(Date.parse('2026-12-12T00:00:00Z') / 1000);
  commits.forEach((c, i) => {
    const msg = c.message || `S-025 scratch commit ${i + 1}`;
    stream += `commit refs/heads/main\nmark :${i + 1}\ncommitter S025 Check <check-author@agents.invalid> ${t0 + i * 10} +0000\ndata ${Buffer.byteLength(msg)}\n${msg}\n`;
    if (i === 0) stream += `from ${base}\n`;
    for (const f of c.files || []) stream += `M 100644 inline ${f.path}\ndata ${Buffer.byteLength(f.text)}\n${f.text}\n`;
    stream += '\n';
  });
  git(dir, ['fast-import', '--quiet'], { input: stream });
  const tip = git(dir, ['rev-parse', 'refs/heads/main']).trim();
  git(dir, ['update-ref', 'refs/remotes/origin/main', tip]);
  fs.writeFileSync(path.join(dir, 'S025-TIP'), tip + '\n');
  return { dir, tip };
}
// 12,000 commits on main that touch no file at all, so only the commit list grows (by about 120 pages).
export const cappedClone = () => scratchClone('capped', C.main, Array.from({ length: 12000 }, (_, i) => ({ message: `S-025 capped read: empty commit ${i + 1} of 12000` })));
// 600 record files added on main, one commit each, in research/ (a census record form), each a short memo.
export const grownClone = () => scratchClone('grown', C.main, Array.from({ length: 600 }, (_, i) => ({
  message: `S-025 grown project: research memo ${i + 1} of 600`,
  files: [{ path: `research/S025-grown-${String(i + 1).padStart(3, '0')}.md`, text: `# Grown sample ${i + 1}\n\nA research memo the S-025 checks add to a scratch copy of Service-Desk, to grow its record files past AC7's 4,500 requests.\n` }],
})));

// ---------- git's side of the places (AC2) ----------
export function gitPlaces(clone, head, branches) {
  const open = []; const onMain = [];
  for (const b of branches) { if (b.name === 'main') continue; (isAncestor(clone, b.sha, head) ? onMain : open).push(b); }
  return { open, onMain };
}
export function branchesOf(clone) {
  return lines(git(clone, ['for-each-ref', '--format=%(refname)%09%(objectname)', 'refs/remotes/origin/'])).map((l) => l.split('\t')).filter(([r]) => !/\/HEAD$/.test(r)).map(([r, sha]) => ({ name: r.replace(/^refs\/remotes\/origin\//, ''), sha }));
}
// An event names a branch when its id, source, title or links hold the branch's name as a whole word or its head sha.
export function namesBranch(e, b) {
  const hay = JSON.stringify([e.id, e.source, e.title, e.links]);
  const esc = b.name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`(^|[^\\w./-])${esc}($|[^\\w./-])`).test(hay) || hay.includes(b.sha);
}

export { git, lines, clonePath, C, SD, OWNER, LEDGER, isRecordish, treePaths, revList, isAncestor };

// ---------- "A push during a first open" (item 2), read from the fake's log ----------
// The rules both push cases lock, for the Builder's desk and the stand-in alike:
//  - every commit-list page asks the pinned head's sha (never `main`), and no other commit list is read;
//  - the compares made are exactly `moves` (each `base...head`), and every page of each is read;
//  - the commits main holds, as those reads give them, are `git rev-list <final>`'s;
//  - no page request (blob, history, ledger, commit-list page) is made again: the same path, blob or page at the same
//    sha (the blob of a file a compare names changed has a new sha, and the ledger's reads at a new head a new URL);
//  - the page's counted requests (but the branches pages and the runs at work) exceed the baseline's, a first open at
//    the pinned head with no move, by at most the sum of AC7's push figures for the moves, each from git.
export function pushDuringLogErrors({ clone, fake, baseFake, pinned, moves, final, figure }) {
  const e = [];
  const lists = fake.filter((x) => x.kind === 'commits');
  const off = lists.filter((x) => x.sha !== pinned || !/^[0-9a-f]{7,40}$/.test(String(x.sha_param || '')));
  if (off.length) e.push(`${off.length} commit-list page(s) not asked as sha=${pinned.slice(0, 8)}…: the first asked sha=${off[0].sha_param} (${off[0].url})`);
  const made = [...new Set(compares(fake).filter((x) => x.status === 200).map((x) => `${x.base_sha}...${x.head_sha}`))].sort();
  const want = moves.map((m) => `${m.base}...${m.head}`).sort();
  if (JSON.stringify(made) !== JSON.stringify(want)) e.push(`compares made: ${made.map((s) => s.replace(/([0-9a-f]{8})[0-9a-f]{32}/g, '$1')).join(', ') || 'none'}; the case's: ${want.map((s) => s.replace(/([0-9a-f]{8})[0-9a-f]{32}/g, '$1')).join(', ')}`);
  const held = heldCommits(clone, fake);
  if (held.missing.length) e.push(`pages never read: ${held.missing.slice(0, 5).join('; ')}${held.missing.length > 5 ? ' …' : ''}`);
  const want2 = new Set(revList(clone, final));
  const extra = [...held.shas].filter((s) => !want2.has(s)); const lack = [...want2].filter((s) => !held.shas.has(s));
  if (extra.length || lack.length) e.push(`the commit list joined with the compares' commits is not git rev-list ${final.slice(0, 8)}'s: ${lack.length} missing, ${extra.length} extra`);
  const rep = repeats(pageReqs(fake));
  if (rep.length) e.push(`${rep.length} page request(s) made again, the first ${rep[0].id} (calls ${rep[0].first.call} and ${rep[0].again.call})`);
  const extraCounted = countedOf(figureReqs(fake)) - countedOf(figureReqs(baseFake));
  if (extraCounted > figure) e.push(`the moves added ${extraCounted} counted requests for the page over the baseline; AC7's push figures allow ${figure}`);
  return e;
}

// Each commit's author and committer times, in UTC, from git.
export function commitTimes(clone, shas) {
  const m = new Map();
  const want = [...new Set(shas.filter(Boolean))];
  for (let i = 0; i < want.length; i += 2000) {
    const out = git(clone, ['log', '--no-walk=unsorted', '--stdin', '--format=%H %aI %cI'], { input: want.slice(i, i + 2000).join('\n') + '\n' });
    for (const l of lines(out)) { const [h, a, c] = l.split(' '); m.set(h, [Date.parse(a), Date.parse(c)]); }
  }
  return m;
}

// The writer an event dated by a commit takes from it, by S-020's "record writer" (S-020 Words; J1, "commit"): the
// agent its merge commit's `Merged-By:` line names, for a merge; `the Orchestrator` for a commit the Orchestrator
// writes; `agent <role>` for a commit that carries an `Agent-Session:` trailer, the role its author's name; `not
// recorded` for anything else, an owner's commit included. Read from git (`%(trailers)`), never from the build.
export function commitWriters(clone, shas) {
  const m = new Map();
  const want = [...new Set(shas.filter(Boolean))];
  const named = (who) => (norm(who) === 'orchestrator' ? 'the Orchestrator' : `agent ${who}`);
  for (let i = 0; i < want.length; i += 2000) {
    const out = git(clone, ['log', '--no-walk=unsorted', '--stdin', '--format=%H%x1f%an%x1f%P%x1f%(trailers:key=Agent-Session,valueonly,separator=%x2c)%x1f%(trailers:key=Merged-By,valueonly,separator=%x2c)'], { input: want.slice(i, i + 2000).join('\n') + '\n' });
    for (const l of lines(out)) {
      const [h, an, ps, session, mergedBy] = l.split('\x1f');
      const merge = ps.trim().split(' ').length > 1;
      let w = NR;
      if (merge && mergedBy && mergedBy.trim()) w = named(mergedBy.split(',')[0].trim());
      else if (norm(an) === 'orchestrator') w = 'the Orchestrator';
      else if (session && session.trim()) w = named(an);
      m.set(h, w);
    }
  }
  return m;
}
// P-005 merge-writer cards (the owner's "GitHub, like the merge (Recommended)", questions/P-005-merge-writer.md, #584,
// ledger L-0110; and "The agent that signed it (Recommended)", questions/P-005-agent-merge-writer.md, #586, ledger
// L-0111): where the main-line commit that dates one of the four rows of S-020 table rule (x) is a merge, the event's
// who, writer and time follow J1's merge line (S-020 J1, "merge"; "Who acted"), not the plain-commit line. `writer`:
// the agent its `Merged-By:` line names (`the Orchestrator` for `orchestrator`; S-020:690, "`writer` the agent the
// line names"); else, where the merge commit carries an `Agent-Session:` trailer, the agent its author names (S-020:409's
// general writer rule, "`agent <role>` for a file or commit that carries an agent session's `Agent-Session:` trailer";
// L-0111); else `GitHub` (S-020:690, "`writer` `GitHub`"; L-0110). A plain (one-parent) commit keeps `commitWriters`,
// J1's commit line, as before. Used for those four rows only; every other event keeps `commitWriters`, which is
// unchanged. Returns sha -> { w, merge }.
export function mainLineWriters(clone, shas) {
  const m = new Map();
  const want = [...new Set(shas.filter(Boolean))];
  const plain = commitWriters(clone, want);
  const named = (who) => (norm(who) === 'orchestrator' ? 'the Orchestrator' : `agent ${who}`);
  for (let i = 0; i < want.length; i += 2000) {
    const out = git(clone, ['log', '--no-walk=unsorted', '--stdin', '--format=%H%x1f%an%x1f%P%x1f%(trailers:key=Agent-Session,valueonly,separator=%x2c)%x1f%(trailers:key=Merged-By,valueonly,separator=%x2c)'], { input: want.slice(i, i + 2000).join('\n') + '\n' });
    for (const l of lines(out)) {
      const [h, an, ps, session, mergedBy] = l.split('\x1f');
      const merge = ps.trim().split(' ').length > 1;
      let w;
      if (!merge) w = plain.get(h);
      else if (mergedBy && mergedBy.trim()) w = named(mergedBy.split(',')[0].trim());
      else if (session && session.trim()) w = named(an);
      else w = 'GitHub';
      m.set(h, { w, merge });
    }
  }
  return m;
}
export const sameWriter = (got, want) => (want === NR ? got === NR : typeof got === 'string' && got !== NR && norm(got) === norm(want));

// ---------- AC1: events dated and written by their file's adding commit (s025-reads.test.mjs) ----------
// Record files whose events are dated by their adding commit (AC1): every record file but the dispatch log's and the
// ledger's, whose entries take their own times. Read by the Check author's reading of the record files; an event of a
// file outside it is not held to this rule here.
export const datedByAdding = (p) => isLikelyRecord(p) && !/^dispatch-log\//.test(p) && p !== LEDGER;
// Round 4 (the owner's "Correct the three", decisions/questions/P-005-s025-checks-fix.md): time and writer are held to
// the adding commit only where J1 takes them from it ("as J1 says", S-025:26; S-018:267, :414; S-020:554 onward at
// 1ba2efd9). Two kinds J1 sets otherwise, whose fields are left to S-018's locked tests:
//  - a handover and a session start: `writer` `agent chief-of-staff` (S-018:267), so their writer is not held here
//    (their time still is: 482de75b's handover among them);
//  - a card's event (queue/<name>.md): timed by its dispatch-log `card` entry, the earliest where there are two
//    (S-018:226, :414), so neither its time nor (since it is not dated by its adding commit) its writer is held here.
// Every event of these files is still held to being dated (no "time not recorded" while its adding commit is read).
export const cosWritten = (e, p) => e.kind === 'handover' || e.kind === 'session start' || /^docs\/handoff\//.test(p);
export const cardTimed = (e, p) => /^queue\//.test(p);
// P-005 S-025 adding-commit card (the owner's "Follow the plan's rule (Recommended)", questions/P-005-s025-adding-commit.md,
// #580; ledger L-0102): four card-map rows S-020's table rule (x) dates by a main-line commit, not by the file's
// adding commit (S-020:581; :602, :606, :634, :637 at 3e1d743d): `kind` `other` with the card map's name as its
// `kind_name`. Told apart by that name, never by the path alone, since a spec file also carries other events.
//  - :116 "A spec is drafted", :148 "A fact is filed in the library", :151 "An experiment is registered": the
//    main-line commit adding the file;
//  - :120 "A spec is frozen": the main-line commit after which the file's line 3 starts `status: frozen`.
// A main-line commit is "the first commit on the main branch's first-parent line whose tree holds that record"
// (S-020:510), read from the clone's first-parent line of the ref. Such an event is held to that commit's time and
// writer, as the others are to the adding commit's (S-020:581, rule (x): "its `who`, `writer` and time are that
// commit's, as J1's commit line gives them"; either of the commit's two dates, as for the adding commit). Where that
// commit is a merge, its writer follows J1's merge line instead (the owner's "GitHub, like the merge (Recommended)",
// L-0110; `mainLineWriters`).
export const MAIN_LINE_ROWS = [
  { row: ':116', name: /spec is drafted/i, rule: 'added' },
  { row: ':120', name: /spec is frozen/i, rule: 'frozen' },
  { row: ':148', name: /fact is filed/i, rule: 'added' },
  { row: ':151', name: /experiment is registered/i, rule: 'added' },
];
export const mainLineRow = (e) => (e && e.kind === 'other' && typeof e.kind_name === 'string' ? MAIN_LINE_ROWS.find((r) => r.name.test(e.kind_name)) || null : null);
// For each path, from the first-parent line of `ref` (each commit diffed with its first parent, the root with
// nothing): `added`, the first commit whose tree holds the path; `frozen`, the first commit after which its line 3
// starts `status: frozen` where the commit before it on that line held no such line 3 (null where none is).
export function mainLineCommits(clone, ref, paths) {
  const want = new Set(paths);
  const out = git(clone, ['log', '--first-parent', '--diff-merges=first-parent', '--root', '--no-renames', '--reverse', '--format=%x00%H', '--name-status', ref]);
  const touched = new Map(); // path -> [{ c, st }] oldest first
  for (const chunk of out.split('\0').slice(1)) {
    const ls = lines(chunk); const c = ls[0];
    for (const l of ls.slice(1)) {
      const [st, p] = l.split('\t');
      if (!want.has(p)) continue;
      if (!touched.has(p)) touched.set(p, []);
      touched.get(p).push({ c, st: st[0] });
    }
  }
  const asks = [];
  for (const [p, xs] of touched) for (const x of xs) if (x.st !== 'D') asks.push({ p, x });
  const line3 = new Map();
  if (asks.length) {
    const b = spawnSync('git', ['-C', clone, 'cat-file', '--batch'], { input: asks.map((a) => `${a.x.c}:${a.p}`).join('\n') + '\n', maxBuffer: 1 << 30, env: { ...process.env, LC_ALL: 'C' } });
    if (b.status !== 0) throw new Error(`git cat-file --batch in ${clone}: exit ${b.status}`);
    const buf = b.stdout; let i = 0;
    for (const a of asks) {
      const nl = buf.indexOf(10, i); const head = buf.slice(i, nl).toString('utf8'); i = nl + 1;
      const m = head.match(/^\S+ \S+ (\d+)$/);
      if (!m) { line3.set(`${a.x.c}:${a.p}`, null); continue; }
      const n = Number(m[1]); const text = buf.slice(i, i + n).toString('utf8'); i += n + 1;
      line3.set(`${a.x.c}:${a.p}`, text.split('\n')[2] ?? null);
    }
  }
  const r = new Map();
  for (const p of paths) {
    const xs = touched.get(p) || [];
    const add = xs.find((x) => x.st === 'A');
    let was = false; let frozen = null;
    for (const x of xs) {
      const now = x.st !== 'D' && /^status: frozen/.test(line3.get(`${x.c}:${p}`) || '');
      if (now && !was && !frozen) frozen = x.c;
      was = now;
    }
    r.set(p, { added: add ? add.c : null, frozen });
  }
  return r;
}
export async function addingCommitErrors(events, clone, ref) {
  const errs = [];
  const paths = [...new Set(events.map((e) => srcPath(e.source)).filter((p) => p && datedByAdding(p)))];
  const oldest = await oldestCommits(clone, ref, paths);
  const mlPaths = [...new Set(events.filter((e) => mainLineRow(e)).map((e) => srcPath(e.source)).filter((p) => p && datedByAdding(p)))];
  const mainLine = mainLineCommits(clone, ref, mlPaths);
  const mlShas = [...mainLine.values()].flatMap((x) => [x.added, x.frozen]).filter(Boolean);
  const times = commitTimes(clone, [...oldest.values(), ...mlShas]);
  const writers = commitWriters(clone, [...oldest.values()]);
  const mlWriters = mainLineWriters(clone, mlShas); // J1's merge line for a merge (L-0110), its commit line otherwise
  let dated = 0; let written = 0; let cardTimes = 0; let cosWriters = 0; let mainLined = 0;
  for (const e of events) {
    const p = srcPath(e.source);
    if (!p || !datedByAdding(p) || e.reconstructed === true) continue;
    const c = oldest.get(p);
    const ts = [e.occurred_at, e.recorded_at].filter((t) => t !== NR).map(instant);
    if (!c) { if (ts.length) errs.push(`${e.id} (${p}): a time, though the path has no history`); continue; }
    if (!ts.length) { errs.push(`${e.id} (${p}): drawn "time not recorded", though its adding commit ${c.slice(0, 8)} is read`); continue; }
    const row = mainLineRow(e);
    if (row) {
      // S-020 table rule (x): held to the main-line commit its row names, not to the adding commit (owner's answer above)
      const ml = (mainLine.get(p) || {})[row.rule];
      if (!ml) { errs.push(`${e.id} (${p}): drawn as row ${row.row} ("${e.kind_name}"), but the first-parent line of ${String(ref).slice(0, 8)} holds no main-line commit ${row.rule === 'frozen' ? 'after which its line 3 starts `status: frozen`' : 'adding it'}`); continue; }
      const wantT = times.get(ml) || [];
      if (!ts.some((t) => wantT.includes(t))) { errs.push(`${e.id} (${p}): row ${row.row}, times ${e.occurred_at} / ${e.recorded_at}, not its main-line commit ${ml.slice(0, 8)}'s (${wantT.map((t) => new Date(t).toISOString()).join(' / ')}) by S-020 table rule (x)`); continue; }
      mainLined += 1;
      // the owner's "GitHub, like the merge (Recommended)" (L-0110): a merge's writer by J1's merge line
      const { w: wm, merge: isMerge } = mlWriters.get(ml) || {};
      if (!sameWriter(e.writer, wm)) errs.push(`${e.id} (${p}): row ${row.row}, writer ${JSON.stringify(e.writer)}, but its main-line ${isMerge ? 'merge' : 'commit'} ${ml.slice(0, 8)} gives ${JSON.stringify(wm)} by S-020 J1's ${isMerge ? 'merge line (the owner\'s answer, L-0110)' : 'record writer'}`);
      if (errs.length > 20) break;
      continue;
    }
    if (cardTimed(e, p)) { cardTimes += 1; continue; }
    const want = times.get(c) || [];
    if (!ts.some((t) => want.includes(t))) { errs.push(`${e.id} (${p}): times ${e.occurred_at} / ${e.recorded_at}, not its adding commit ${c.slice(0, 8)}'s (${want.map((t) => new Date(t).toISOString()).join(' / ')})`); continue; }
    dated += 1;
    if (cosWritten(e, p)) { cosWriters += 1; continue; }
    // dated by its adding commit, so its writer is that commit's, by S-020 J1's record writer (AC1: "its time and
    // writer come from the file's adding commit")
    written += 1;
    const w = writers.get(c);
    if (!sameWriter(e.writer, w)) errs.push(`${e.id} (${p}): writer ${JSON.stringify(e.writer)}, but its adding commit ${c.slice(0, 8)} gives ${JSON.stringify(w)} by S-020 J1's record writer`);
    if (errs.length > 20) break;
  }
  return { errs, dated, written, cardTimes, cosWriters, mainLined };
}
