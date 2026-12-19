// S-025's stand-in desk: the Check author's reference model of the page's reads and of the desk's own reads beside
// them, driven through the fake GitHub, for the any-order proof (specs/S-025.md, item 2, "A push during a first open":
// "Before locking either case, the Check author shows that each holds for any order of the desk's own and the page's
// calls"), completed to S-026 AC1 (specs/S-026.md, "The checks": the page's reads wait at the raised floor, 500 plus
// the desk's reserve, and the desk's own reads go first under it). Stdlib only. Not a test file, and not the Builder's
// desk: it follows S-025 AC2 and AC4 and S-026 AC1 as written, with every choice they leave open made by a parameter,
// so that s025-order.test.mjs can run it in each order and hold it to the same rules (s025-lib.mjs) the locked cases
// hold the Builder's desk to.
//
// Parameters (the orders): `pageStart`, the minute of the page's first call (the desk's own reads take every call
// before it); `deskFirst`, whether above the raised floor the desk's own reads take each cycle's calls first or the
// page's do (S-026 AC1, "Above the floor, either order"; under it the desk's own always go first); `compareFirst`,
// whether a compare is made before the commit list's first page or only after it; `deskPerCall` and `pagePerCall`, the
// units of a call's 25 each may take.
//
// The desk's own reads (S-026 AC1's Words, every kind they name), each with its price, the most counted requests it
// can make in its call:
//  - the first read's required blobs and histories: 454 histories (price 2) and 555 blobs (price 1), the Reviewer's
//    1,463 requests at 225de94f counted at those prices, made on files of the clone that are not record files (the
//    page reads every record file's history itself, so none is shared);
//  - the pulls read: 3 pages of a cold read, price 5 each; for each open pull request (`pulls`, the ones the stand-in's
//    poll lists: the fake lists none, so the stand-in holds its own): its files (3), its J24 commits read (3) and a
//    single read (1); the closed read (3); the Actions use (5); the deployments read with one statuses read for each of
//    the 3 deployments it can ask (4); 20 optional records (1 each); and, in a call of their own after the cycle's blob
//    calls, the verdict reads (2), the waited J20 read (1) and the staged judgment's reads (2);
//  - each minute, a poll call for each of three projects (Service-Desk and two others, the others' requests sent to the
//    same fake with a `project` mark): the branch, the open pull requests and the runs on the head, and for Service-Desk
//    J22's owner checks for 3 heads and AC79's 2 jobs lists, each asked with the ETag it holds. A part asked with no
//    ETag held is priced at its most (a list 3 pages, the rest 1); a part asked with an ETag held is not priced: it
//    answers 304 unless the stand-in makes it answer 200 (a stale ETag), which is one of the margin's uses. The tree is
//    read when the head moved, also from the margin. The page's runs at work ride the poll call, priced 3.
// A read makes, by default, what the fake's answer leads it to (a history 1 request, or 2 when the `Link` names a last
// page; a list 1 page; a deployments read with no deployments 1). With `atStake` it makes every request at its full
// price (each history 2, each files read 3 pages, and so on), so the prices leave no slack.
//
// The reserve is counted from what the stand-in holds, as the desk counts it (S-026 AC1, "The desk's reserve"): the
// price of every desk's own read it holds as due and not yet answered, plus the next polls' parts with no ETag held,
// plus the margin of 100. It is never handed in. The remaining is the lowest `x-ratelimit-remaining` of the `core`
// resource GitHub has reported for the hour (`x-ratelimit-resource`, so an answer counted against another resource,
// E3's first outcome, cannot raise or lower it), and the new hour's first report after a reset.
//
// `unchanged: true` makes no poll part answer 200 once its ETag is held, as on the fake, where nothing the desk polls
// changes after its first read (the Builder's locked cases).
//
// `atStake: { beyond }` makes the margin decide the run (S-026, "The checks", third bullet): from the first call at
// which the page's reads wait at the raised floor while the desk's own first read is still under way (the stake point)
// to the hour's reset, the desk's own reads make every request at full price and, in all, exactly `beyond` counted
// requests more than the reserve priced at that point (less its margin): poll parts asked with an ETag that answer 200,
// one blob read that fails and is asked again, and a pull request a poll's answer brings, whose list part answers 200
// and whose three reads (files 3, commits 3, single 1) the poll's answer makes due. `beyond` 100 is the margin; 101 is
// the control run, which must take the remaining below 500.
import { createFakeGitHub, makeClock } from './s025-github.mjs';
import { T0, LEDGER, OWNER, SD } from './s025-lib.mjs';
import { isLikelyRecord, git, lines } from './s025-git.mjs';

export const FLOOR = 500;
export const MARGIN = 100;
const PRICE = { history: 2, blob: 1, pulls: 5, files: 3, j24: 3, single: 1, closed: 3, actions: 5, deploys: 4, verdict: 1, waited: 1, jobs: 1 };
const DESK_HISTORIES = 454; const DESK_BLOBS = 555; const OPTIONAL = 20;
const OTHER_PROJECTS = ['Model-Lab', 'portfolio'];

const lastPageOf = (link, fallback) => { const m = String(link || '').match(/[?&]page=(\d+)>;\s*rel="last"/); return m ? Number(m[1]) : fallback; };

// The desk's own first read's files: not record files, under 200 kB, sorted by path, from git's tree at `ref`.
const deskFilesCache = new Map();
function deskFiles(clone, ref, isRecordish) {
  const k = `${clone}|${ref}`;
  if (!deskFilesCache.has(k)) {
    const all = lines(git(clone, ['ls-tree', '-r', '-l', '--full-tree', ref])).map((l) => { const [meta, p] = l.split('\t'); const f = meta.split(/\s+/); return { path: p, type: f[1], sha: f[2], size: Number(f[3]) }; })
      .filter((e) => e.type === 'blob' && e.size < 200000 && !isRecordish(e.path) && e.path !== LEDGER).sort((a, b) => (a.path < b.path ? -1 : 1));
    const hist = all.slice(0, DESK_HISTORIES).map((e) => e.path);
    const seen = new Set(); const blobs = [];
    for (const e of all.slice(DESK_HISTORIES)) { if (seen.has(e.sha)) continue; seen.add(e.sha); blobs.push(e.sha); if (blobs.length >= DESK_BLOBS + OPTIONAL) break; }
    deskFilesCache.set(k, { hist, blobs: blobs.slice(0, DESK_BLOBS), optional: blobs.slice(DESK_BLOBS) });
  }
  return deskFilesCache.get(k);
}

export async function standIn(o) {
  const clone = o.clone;
  const isRecordish = o.isRecord || isLikelyRecord;
  const clock = o.clock || makeClock(T0);
  const start = o.start_ms || T0;
  const stake = o.atStake || null;
  const full = !!stake;
  const files0 = deskFiles(clone, o.ref, isRecordish);
  // In the at-stake run, the read that fails and is asked again: the last optional record, made well after the stake.
  const failBlob = stake ? files0.optional[files0.optional.length - 1] : null;
  const faults = [...(o.faults || [])];
  if (failBlob) faults.push({ kind: 'blob', url: `/git/blobs/${failBlob}`, status: 502, times: 1 });
  const gh = o.gh || createFakeGitHub({ clone, ref: o.ref, head_moves: o.head_moves || [], rate: o.rate || { remaining: 5000 }, clock, start_ms: start, owner: OWNER, repo: SD, faults });
  const API = `https://api.github.com/repos/${OWNER}/${SD}`;

  // ---------- the remaining, as S-026 AC1's Words define it ----------
  let rem = null; let hourReset = null;
  let minRemaining = Infinity;
  const req = async (who, url, init = {}) => {
    const r = await gh.fetch(url.startsWith('http') ? url : API + url, { ...init, headers: { ...(init.headers || {}), 'x-s025-for': who } });
    if (r.headers.get('x-ratelimit-resource') === 'core' && r.headers.get('x-ratelimit-remaining') != null) {
      const v = Number(r.headers.get('x-ratelimit-remaining')); const reset = Number(r.headers.get('x-ratelimit-reset')) * 1000;
      if (hourReset == null || clock.now() >= hourReset) { rem = v; hourReset = reset; } else rem = Math.min(rem, v);
      if (r.status !== 304) minRemaining = Math.min(minRemaining, v);
    }
    return r;
  };
  const etags = new Map();
  // A conditional request with the ETag held for its URL; `stale` sends one that no longer matches (GitHub changed).
  const cond = async (who, url, stale = false) => {
    const held = etags.get(url);
    const r = await req(who, url, { headers: held ? { 'if-none-match': stale ? '"s025-stale"' : held } : {} });
    if (r.headers.get('etag')) etags.set(url, r.headers.get('etag'));
    return r;
  };

  const deskPerCall = o.deskPerCall || 25; const pagePerCall = o.pagePerCall || 25;
  const pulls = o.pulls || [9001, 9002, 9003];
  let knownHead = null;
  const waits = [];

  // ---------- the desk's own reads ----------
  const due = []; // { kind, price, phase: 'blob'|'after', ... , made }
  let deskBuilt = false;
  const prItems = (p) => [{ kind: 'files', pr: p }, { kind: 'j24', pr: p }, { kind: 'single', pr: p }];
  function buildDesk() {
    const f = files0;
    for (const p of f.hist) due.push({ kind: 'history', path: p, required: true });
    for (const s of f.blobs) due.push({ kind: 'blob', sha: s, required: true });
    for (let k = 1; k <= 3; k++) due.push({ kind: 'pulls', page: k });
    for (const p of pulls) due.push(...prItems(p));
    due.push({ kind: 'closed' }, { kind: 'actions' }, { kind: 'deploys' });
    for (const s of f.optional) due.push({ kind: 'blob', sha: s });
    due.push({ kind: 'verdict', n: 1, after: true }, { kind: 'verdict', n: 2, after: true }, { kind: 'waited', after: true }, { kind: 'jobs', n: 1, after: true }, { kind: 'jobs', n: 2, after: true });
    for (const d of due) { d.price = PRICE[d.kind]; d.made = 0; }
    deskBuilt = true;
  }
  const requiredLeft = () => due.some((d) => d.required);
  // Each read makes its requests; with `full`, every one at its price. Returns when answered; a failed read stays due.
  async function make(d) {
    const n = (k) => (full ? d.price : k);
    let ok = true;
    const r1 = async (url) => { const r = await req('desk', url); d.made += 1; return r; };
    if (d.kind === 'history') {
      const r = await r1(`/commits?path=${encodeURIComponent(d.path)}&sha=${knownHead}&per_page=100`);
      const last = lastPageOf(r.headers.get('link'), 1);
      if (last > 1 || full) await r1(`/commits?path=${encodeURIComponent(d.path)}&sha=${knownHead}&per_page=100&page=${Math.max(2, last)}`);
      ok = r.status === 200;
    } else if (d.kind === 'blob') {
      const r = await r1(`/git/blobs/${d.sha}`); ok = r.status === 200;
      if (!ok && stakeAt) beyondPlanned += 1; // the failed request: the read is asked again, at its price, beyond it
    } else {
      const url = {
        pulls: `/pulls?state=all&per_page=100&page=${d.page}`, files: `/pulls/${d.pr}/files?per_page=100`, j24: `/pulls/${d.pr}/commits?per_page=100`,
        single: `/pulls/${d.pr}`, closed: '/pulls?state=closed&per_page=100', actions: '/actions/runs?per_page=100', deploys: '/deployments?per_page=3',
        verdict: `/pulls?s025-verdict=${d.n}`, waited: '/deployments?s025-waited=1', jobs: `/actions/runs/${d.n}/jobs`,
      }[d.kind];
      for (let i = 0; i < n(1); i++) await r1(i === 0 ? url : `${url}${url.includes('?') ? '&' : '?'}s025-part=${i + 1}`);
    }
    return ok;
  }
  // Places the desk's own blob-phase reads due, first come, within `units` of the call's budget; makes them.
  async function deskParts(units) {
    let used = 0;
    for (let i = 0; i < due.length && used < units;) {
      const d = due[i];
      if (d.after) { i++; continue; }
      if (used + d.price > units) break;
      used += d.price;
      const ok = await make(d);
      if (ok) due.splice(i, 1); else i++;
    }
    return used;
  }
  const deskBlobDue = () => due.some((d) => !d.after);

  // ---------- the polls ----------
  const pollParts = (project) => {
    const tag = project === SD ? '' : `project=${encodeURIComponent(project)}&`;
    const parts = [
      { url: `/commits/main${tag ? `?${tag.slice(0, -1)}` : ''}`, price: 1, head: project === SD },
      { url: `/pulls?${tag}state=open&per_page=100`, price: 3, list: true },
      { url: `/actions/runs?${tag}head_sha=${project === SD ? knownHead || 'main' : 'main'}&per_page=100`, price: 3, list: true },
    ];
    if (project === SD) {
      for (const h of ownerHeads) parts.push({ url: `/commits/${h}/check-runs`, price: 1 });
      for (const j of [1, 2]) parts.push({ url: `/actions/runs/${j}/jobs?s025-ac79=1`, price: 1 });
    }
    return parts;
  };
  let ownerHeads = [];
  const pollNoEtagPrice = () => [SD, ...OTHER_PROJECTS].reduce((s, p) => s + pollParts(p).filter((x) => !etags.has(x.url)).reduce((t, x) => t + x.price, 0), 0);
  // `reserve: 'none'` sets the reserve to nothing: a desk keeping S-025's plain 500 floor (s025-order.test.mjs shows the
  // raised floor's bound fails it).
  const reserve = () => (o.reserve === 'none' ? 0 : due.reduce((s, d) => s + d.price, 0) + (deskBuilt ? pollNoEtagPrice() : 0) + MARGIN);
  const room = () => (rem == null ? -Infinity : rem - FLOOR - reserve());

  // The margin's uses in the at-stake run, and the account of what the desk's own reads make beyond their price.
  let stakeAt = null; let beyondPlanned = 0; let prBrought = false;
  const runsAtWork = ['queued', 'in_progress', 'waiting'].map((s) => `/actions/runs?status=${s}&per_page=100`);

  // ---------- the page's state (S-025 AC2, AC4) ----------
  let pinned = null; let cur = null; let queuedFrom = null;
  const list = { next: 1, last: null, done: false };
  const br = { after: null, done: false, roundStart: null, inRound: false };
  let treeRead = false;
  const files = new Map(); // path -> { blob, histSha, lastPage, oldest, gotOldest, blobRead }
  const blobsRead = new Set();
  const ledger = { state: 'todo', hist: [], versions: [], refresh: [] };
  const cmpQueue = []; // { base, head, page, last, status }
  const joined = new Set(); const parents = new Map();
  let tree300 = null; let doneCycle = null;
  let waitedWhileDeskUnderway = false; let pageReadWhileDeskUnderway = false;

  // Each commit's tree sha, as its answers give it (`commit.tree.sha`): the tree is read by tree sha, as S-001 J1's poll
  // reads it (round 4).
  const treeOf = new Map();
  const treeShaOf = (sha) => { const t = treeOf.get(sha); if (!t) throw new Error(`stand-in: no answer has given ${String(sha).slice(0, 8)}'s tree sha`); return t; };
  const addCommits = (cs) => { for (const c of cs) { joined.add(c.sha); parents.set(c.sha, c.parents.map((p) => p.sha)); if (c.commit && c.commit.tree) treeOf.set(c.sha, c.commit.tree.sha); } };
  // Each commit's first-parent commit: the commit on main's first-parent line from `from` that brought it in (the merge
  // for a side branch's commit). The ledger's versions are the first-parent commits that bring in a commit of its history.
  let firstParentSet = new Set();
  const firstParentChain = (from, stopAt) => { const out = []; let x = from; const seen = new Set(); while (x && parents.has(x) && !seen.has(x) && x !== stopAt) { seen.add(x); out.push(x); x = parents.get(x)[0]; } return out; };
  const broughtBy = (from, stopAt) => {
    const by = new Map();
    for (const fp of firstParentChain(from, stopAt)) {
      const stack = [fp];
      while (stack.length) { const x = stack.pop(); if (by.has(x) || !parents.has(x)) continue; if (x !== fp && firstParentSet.has(x)) continue; by.set(x, fp); const ps = parents.get(x); for (let i = x === fp ? 1 : 0; i < ps.length; i++) stack.push(ps[i]); }
    }
    return by;
  };
  const allDone = () => list.done && br.done && treeRead && ledger.state === 'done' && !ledger.refresh.length && !cmpQueue.length && !tree300 && [...files.values()].every((f) => f.gotOldest && f.blobRead);

  async function compareStep() {
    const c = cmpQueue[0];
    const r = await req('page', `/compare/${c.base}...${c.head}?per_page=100&page=${c.page}`);
    if (r.status !== 200) return;
    const b = await r.json();
    if (c.page === 1) {
      c.status = b.status; c.last = lastPageOf(r.headers.get('link'), 1);
      if (b.status !== 'ahead' && b.status !== 'identical') throw new Error(`stand-in: compare ${c.base.slice(0, 8)}...${c.head.slice(0, 8)} answered ${b.status}; the proof's ranges are all ahead`);
      if (b.status === 'ahead') {
        cur = c.head; // reads begun from now on are pinned to the new head; the commit list stays at its first pin
        if (treeRead) {
          if (b.files.length >= 300) tree300 = c.head;
          else {
            for (const f of b.files) {
              if (f.filename === LEDGER) { if (ledger.state !== 'todo') ledger.refresh.push({ base: c.base, head: c.head, stage: 'hist' }); continue; }
              if (!isRecordish(f.filename) && !(f.previous_filename && isRecordish(f.previous_filename))) continue;
              if (f.status === 'removed') files.delete(f.filename);
              else if (f.status === 'renamed') { files.delete(f.previous_filename); if (isRecordish(f.filename)) files.set(f.filename, { blob: f.sha }); } else if (f.status === 'added' || f.status === 'copied') { if (!files.has(f.filename)) files.set(f.filename, { blob: f.sha }); } else if (files.has(f.filename)) { const x = files.get(f.filename); if (x.blob !== f.sha) { x.blob = f.sha; x.blobRead = blobsRead.has(f.sha); } }
            }
          }
        }
      }
    }
    addCommits(b.commits);
    if (c.page >= c.last) cmpQueue.shift(); else c.page += 1;
  }
  async function listStep() {
    const r = await req('page', `/commits?sha=${pinned}&per_page=100&page=${list.next}`);
    if (r.status !== 200) return;
    addCommits(await r.json());
    list.last = lastPageOf(r.headers.get('link'), list.next);
    if (list.next >= list.last) list.done = true; else list.next += 1;
  }
  async function branchStep(cy) {
    if (!br.inRound) { br.inRound = true; br.after = null; br.roundStart = cy; }
    const q = `query { repository(owner:"${OWNER}", name:"${SD}") { refs(refPrefix:"refs/heads/", first:100${br.after ? `, after:"${br.after}"` : ''}) { pageInfo { hasNextPage endCursor } nodes { name target { oid } } } } }`;
    const r = await req('page', 'https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query: q }) });
    if (r.status !== 200) return;
    const refs = (await r.json()).data.repository.refs;
    if (refs.pageInfo.hasNextPage) br.after = refs.pageInfo.endCursor; else { br.inRound = false; br.done = true; }
  }
  async function treeStep(at) {
    const r = await req('page', `/git/trees/${treeShaOf(at)}?recursive=1`);
    if (r.status !== 200) return false;
    const t = await r.json();
    const now = new Map(t.tree.filter((e) => e.type === 'blob' && isRecordish(e.path) && e.path !== LEDGER).map((e) => [e.path, e.sha]));
    if (!treeRead) { for (const [p, s] of now) files.set(p, { blob: s }); treeRead = true; return true; }
    for (const p of [...files.keys()]) if (!now.has(p)) files.delete(p);
    for (const [p, s] of now) { if (!files.has(p)) files.set(p, { blob: s }); else { const x = files.get(p); if (x.blob !== s) { x.blob = s; x.blobRead = blobsRead.has(s); } } }
    return true;
  }
  async function ledgerStep() {
    if (ledger.state === 'todo' || ledger.state === 'hist') {
      ledger.state = 'hist';
      const r = await req('page', `/commits?path=${encodeURIComponent(LEDGER)}&sha=${cur}&per_page=100`);
      if (r.status !== 200) return;
      const hist = (await r.json()).map((c) => c.sha);
      firstParentSet = new Set(firstParentChain(cur));
      const by = broughtBy(cur);
      ledger.versions = [...new Set(hist.map((s) => by.get(s)).filter(Boolean))].reverse();
      ledger.state = 'versions';
      return;
    }
    if (ledger.state === 'versions') {
      const v = ledger.versions.shift();
      if (v) await req('page', `/contents/${LEDGER}?ref=${v}`);
      if (!ledger.versions.length) ledger.state = 'done';
      return;
    }
    const rf = ledger.refresh[0];
    if (rf.stage === 'hist') {
      const r = await req('page', `/commits?path=${encodeURIComponent(LEDGER)}&sha=${rf.head}&per_page=100`);
      if (r.status !== 200) return;
      const hist = (await r.json()).map((c) => c.sha);
      firstParentSet = new Set(firstParentChain(rf.head));
      const by = broughtBy(rf.head, rf.base);
      rf.versions = [...new Set(hist.map((s) => by.get(s)).filter(Boolean))].reverse();
      rf.stage = 'versions';
      if (!rf.versions.length) ledger.refresh.shift();
      return;
    }
    const v = rf.versions.shift();
    await req('page', `/contents/${LEDGER}?ref=${v}`);
    if (!rf.versions.length) ledger.refresh.shift();
  }
  async function fileStep() {
    for (const [p, f] of files) {
      if (f.gotOldest && f.blobRead) continue;
      if (!f.histSha) {
        f.histSha = cur;
        const r = await req('page', `/commits?path=${encodeURIComponent(p)}&sha=${f.histSha}&per_page=100`);
        if (r.status !== 200) { f.histSha = null; return; }
        const items = await r.json();
        const last = lastPageOf(r.headers.get('link'), 1);
        if (last > 1) f.lastPage = last; else { f.oldest = items.length ? items[items.length - 1].sha : null; f.gotOldest = true; }
        return;
      }
      if (!f.gotOldest) {
        const r = await req('page', `/commits?path=${encodeURIComponent(p)}&sha=${f.histSha}&per_page=100&page=${f.lastPage}`);
        if (r.status !== 200) return;
        const items = await r.json();
        f.oldest = items[items.length - 1].sha; f.gotOldest = true;
        return;
      }
      if (blobsRead.has(f.blob)) { f.blobRead = true; continue; }
      const r = await req('page', `/git/blobs/${f.blob}`);
      if (r.status === 200) { blobsRead.add(f.blob); f.blobRead = true; }
      return;
    }
  }
  // The page's part of a call: `units` requests at most, each priced 1 (S-026 AC1, "A request's price").
  async function pageCall(cy, units) {
    let made = 0;
    while (made < units) {
      const canCompare = cmpQueue.length && (o.compareFirst || list.next > 1 || list.done);
      if (canCompare) await compareStep();
      else if (!list.done) await listStep();
      else if (!br.done || br.inRound) await branchStep(cy);
      else if (br.roundStart != null && cy - br.roundStart >= 5) await branchStep(cy);
      else if (!treeRead) await treeStep(cur);
      else if (tree300) { const at = tree300; if (await treeStep(at)) tree300 = null; } else if (ledger.state !== 'done' || ledger.refresh.length) await ledgerStep();
      else if (![...files.values()].every((f) => f.gotOldest && f.blobRead)) await fileStep();
      else break;
      made += 1;
    }
    if (made && requiredLeft()) pageReadWhileDeskUnderway = true;
    return made;
  }

  // ---------- the cycles ----------
  const resetMs = o.rate && Number.isFinite(o.rate.reset_at) ? start + o.rate.reset_at * 60000 : null;
  const beforeReset = () => resetMs == null || clock.now() < resetMs;
  for (let cy = 0; cy < o.minutes; cy++) {
    clock.set(start + cy * 60000);
    const pageWanted = () => pinned && cy >= (o.page_shown_at || 0);
    const pageActive = () => pageWanted() && cy >= (o.pageStart || 0) && !allDone();
    // At-stake: how many of this poll's ETag'd parts answer 200, and whether it brings a pull request.
    let stale200 = 0; let bring = false;
    if (stake && stakeAt && beforeReset()) {
      const left = stake.beyond - beyondPlanned;
      if (!prBrought && left >= 9) { bring = true; }
      const reservedForLater = (bring ? 8 : 0) + (stakeFaultPending() ? 1 : 0);
      stale200 = Math.max(0, Math.min(6, left - reservedForLater));
    } else if (!stake && !o.unchanged && cy > 0 && cy % 10 === 0) stale200 = 1; // a quiet hour's changed poll, within the margin
    // the poll calls: Service-Desk's (with the page's runs at work), then the two other projects'
    const sizedRoom = room();
    gh.beginCall({ cycle: cy, kind: 'poll' });
    for (const part of pollParts(SD)) {
      const isBring = bring && part.url.startsWith('/pulls?state=open') && etags.has(part.url); if (isBring) beyondPlanned += 1;
      const isStale = !isBring && stale200 > 0 && etags.has(part.url) && !part.head; if (isStale) { stale200 -= 1; beyondPlanned += 1; }
      if (part.list && !etags.has(part.url) && full) { await cond('desk', part.url); for (let pg = 2; pg <= 3; pg++) await req('desk', `${part.url}&page=${pg}`); continue; }
      const r = await cond('desk', part.url, isStale || isBring);
      if (part.head && r.status === 200) {
        const hb = await r.json(); const sha = hb.sha;
        if (hb.commit && hb.commit.tree) treeOf.set(sha, hb.commit.tree.sha);
        if (knownHead && sha !== knownHead) {
          if (pinned) { cmpQueue.push({ base: queuedFrom, head: sha, page: 1 }); queuedFrom = sha; }
          await req('desk', `/git/trees/${treeShaOf(sha)}?recursive=1`); // a head move's tree read: one of the margin's uses
        }
        knownHead = sha;
        if (!ownerHeads.length) ownerHeads = lines(git(clone, ['rev-list', '--max-count=3', sha]));
        if (!deskBuilt) buildDesk();
      }
      if (isBring) { prBrought = true; const add = prItems(9100).map((d) => ({ ...d, price: PRICE[d.kind], made: 0 })); due.push(...add); beyondPlanned += add.reduce((t, d) => t + d.price, 0); }
    }
    if (!pinned && cy >= (o.page_shown_at || 0) && knownHead) { pinned = knownHead; cur = knownHead; queuedFrom = knownHead; }
    if (pageWanted() && sizedRoom >= 3) for (const u of runsAtWork) await cond('page', u);
    for (const p of OTHER_PROJECTS) {
      gh.beginCall({ cycle: cy, kind: 'poll' });
      for (const part of pollParts(p)) {
        const isStale = stale200 > 0 && etags.has(part.url); if (isStale) { stale200 -= 1; beyondPlanned += 1; }
        if (part.list && !etags.has(part.url) && full) { await cond('desk', part.url); for (let pg = 2; pg <= 3; pg++) await req('desk', `${part.url}&page=${pg}`); continue; }
        await cond('desk', part.url, isStale);
      }
    }
    // the cycle's blob calls
    for (let k = 0; k < 6; k++) {
      const wants = pageActive(); const deskDue = deskBlobDue();
      if (!wants && !deskDue) break;
      const r0 = room();
      if (wants && r0 < 1) {
        if (!waits.includes(cy)) waits.push(cy);
        if (requiredLeft()) waitedWhileDeskUnderway = true;
        if (stake && !stakeAt && requiredLeft() && beforeReset()) stakeAt = { cycle: cy, index: gh.log.length, reserve: reserve(), remaining: rem, room: r0 };
      }
      if (!deskDue && !(wants && r0 >= 1)) break;
      gh.beginCall({ cycle: cy, kind: 'blob' });
      // The page's part is sized against the room before the call (r0). Desk first (or under the raised floor): the desk's
      // own parts are placed first and the page's part takes what is left within r0. Page first: the page's part is sized
      // first and the desk's own parts take what is left of the call's 25.
      let pageUnits = 0;
      if (o.deskFirst || !wants || r0 < 1) {
        const used = deskDue ? await deskParts(Math.min(deskPerCall, 25)) : 0;
        pageUnits = wants ? Math.max(0, Math.min(pagePerCall, 25 - used, Math.floor(r0))) : 0;
      } else {
        pageUnits = Math.max(0, Math.min(pagePerCall, 25, Math.floor(r0)));
        const deskUnits = Math.min(deskPerCall, 25 - pageUnits);
        if (deskUnits > 0 && deskDue) await deskParts(deskUnits);
      }
      if (pageUnits > 0) await pageCall(cy, pageUnits);
    }
    // the reads made in calls of their own after the cycle's blob calls (verdict, waited, staged judgment)
    if (deskBuilt && !requiredLeft() && due.some((d) => d.after)) {
      gh.beginCall({ cycle: cy, kind: 'after' });
      for (const d of due.filter((x) => x.after)) { if (await make(d)) due.splice(due.indexOf(d), 1); }
    }
    if (doneCycle == null && pinned && allDone()) doneCycle = cy;
    if (doneCycle != null && !due.length && cy >= doneCycle + 1 && cy >= (o.minMinutes || 0)) break;
  }
  function stakeFaultPending() { return !!failBlob && !gh.log.some((x) => x.fault && x.kind === 'blob'); }
  const adding = new Map([...files].map(([p, f]) => [p, f.oldest]));
  return {
    fake: gh.log, waits, doneCycle, adding, joined, pinned, files: [...files.keys()], ledgerVersions: ledger.versions,
    minRemaining, stakeAt, beyondPlanned, resetMs, deskLeft: due.length, waitedWhileDeskUnderway, pageReadWhileDeskUnderway, failBlob,
  };
}
