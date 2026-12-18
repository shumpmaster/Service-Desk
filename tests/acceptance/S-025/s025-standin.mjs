// S-025's stand-in desk: the Check author's reference model of the page's reads, driven through the fake GitHub, for
// the any-order proof the owner's approval asks for before the two push cases are locked (specs/S-025.md, item 2,
// "A push during a first open": "Before locking either case, the Check author shows that each holds for any order of
// the desk's own and the page's calls"). Stdlib only. Not a test file, and not the Builder's desk: it follows AC2 and
// AC4 as written, with every choice they leave open made by a parameter, so that s025-order.test.mjs can run it in each
// order and hold it to the same rules (s025-lib.mjs) the locked cases hold the Builder's desk to.
//
// Parameters (the orders): `pageStart`, the minute of the page's first call (the desk's own reads take every call
// before it); `deskFirst`, whether in each cycle the desk's own reads take the calls first or the page's do;
// `compareFirst`, whether a compare is made before the commit list's first page or only after it; `deskPerCall` and
// `pagePerCall`, requests a call. The desk's own first read is `deskOwn` counted requests (the Reviewer's 1,463 at
// 225de94f by default), made as plain reads of the repository's own object, which the fake counts as `other`.
import { createFakeGitHub, makeClock } from './s025-github.mjs';
import { T0, FLOOR, LEDGER, OWNER, SD } from './s025-lib.mjs';
import { isLikelyRecord } from './s025-git.mjs';

const lastPageOf = (link, fallback) => { const m = String(link || '').match(/[?&]page=(\d+)>;\s*rel="last"/); return m ? Number(m[1]) : fallback; };

export async function standIn(o) {
  const clone = o.clone;
  const isRecordish = o.isRecord || isLikelyRecord;
  const clock = o.clock || makeClock(T0);
  const gh = o.gh || createFakeGitHub({ clone, ref: o.ref, head_moves: o.head_moves || [], rate: o.rate || { remaining: 5000 }, clock, start_ms: T0, owner: OWNER, repo: SD });
  const API = `https://api.github.com/repos/${OWNER}/${SD}`;
  let lastRem = null; let lastReset = null;
  const req = async (who, url, init = {}) => {
    const r = await gh.fetch(url.startsWith('http') ? url : API + url, { ...init, headers: { ...(init.headers || {}), 'x-s025-for': who } });
    const rem = r.headers.get('x-ratelimit-remaining');
    if (rem != null) { lastRem = Number(rem); lastReset = Number(r.headers.get('x-ratelimit-reset')) * 1000; }
    return r;
  };
  // AC7's floor: a page read is made only while it leaves the hour's remaining at 500 or more, or once the reset is past.
  const atFloor = () => lastRem != null && lastRem - 1 < FLOOR && clock.now() < lastReset;

  const deskPerCall = o.deskPerCall || 10; const pagePerCall = o.pagePerCall || 25;
  // The desk's own first read: the Reviewer's 1,463 requests less the 454 histories it shares with the page (spec,
  // reading 6: the page's history reads are "1,550 files less the 454 the desk's own reads already hold"), which this
  // stand-in's page reads itself.
  let deskLeft = o.deskOwn == null ? 1463 - 454 : o.deskOwn;
  let knownHead = null; let headEtag = null;
  const waits = [];
  // the page's state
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

  const addCommits = (cs) => { for (const c of cs) { joined.add(c.sha); parents.set(c.sha, c.parents.map((p) => p.sha)); } };
  // Each commit's first-parent commit: the commit on main's first-parent line from `from` that brought it in (the merge
  // for a side branch's commit). The ledger's versions are the first-parent commits that bring in a commit of its history.
  const broughtBy = (from, stopAt) => {
    const by = new Map();
    for (const fp of firstParentChain(from, stopAt)) {
      const stack = [fp];
      while (stack.length) { const x = stack.pop(); if (by.has(x) || !parents.has(x)) continue; if (x !== fp && firstParentSet.has(x)) continue; by.set(x, fp); const ps = parents.get(x); for (let i = x === fp ? 1 : 0; i < ps.length; i++) stack.push(ps[i]); }
    }
    return by;
  };
  let firstParentSet = new Set();
  const firstParentChain = (from, stopAt) => { const out = []; let x = from; const seen = new Set(); while (x && parents.has(x) && !seen.has(x) && x !== stopAt) { seen.add(x); out.push(x); x = parents.get(x)[0]; } return out; };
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
    const r = await req('page', `/git/trees/${at}?recursive=1`);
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
  async function pageCall(cy) {
    let units = pagePerCall; let made = 0;
    while (units > 0) {
      if (atFloor()) { if (!waits.includes(cy)) waits.push(cy); break; }
      const canCompare = cmpQueue.length && (o.compareFirst || list.next > 1 || list.done);
      if (canCompare) await compareStep();
      else if (!list.done) await listStep();
      else if (!br.done || br.inRound) await branchStep(cy);
      else if (br.roundStart != null && cy - br.roundStart >= 5) await branchStep(cy);
      else if (!treeRead) await treeStep(cur);
      else if (tree300) { const at = tree300; if (await treeStep(at)) tree300 = null; } else if (ledger.state !== 'done' || ledger.refresh.length) await ledgerStep();
      else if (![...files.values()].every((f) => f.gotOldest && f.blobRead)) await fileStep();
      else break;
      units -= 1; made += 1;
    }
    return made;
  }
  async function deskCall() {
    const n = Math.min(deskPerCall, deskLeft);
    for (let i = 0; i < n; i++) { await req('desk', ''); deskLeft -= 1; }
    return n;
  }

  for (let cy = 0; cy < o.minutes; cy++) {
    clock.set((o.start_ms || T0) + cy * 60000);
    gh.beginCall({ cycle: cy, kind: 'poll' });
    const r = await req('desk', '/commits/main', { headers: headEtag ? { 'if-none-match': headEtag } : {} });
    if (r.status === 200) {
      headEtag = r.headers.get('etag');
      const sha = (await r.json()).sha;
      if (knownHead && sha !== knownHead && pinned) { cmpQueue.push({ base: queuedFrom, head: sha, page: 1 }); queuedFrom = sha; }
      knownHead = sha;
    }
    if (!pinned && cy >= (o.page_shown_at || 0) && knownHead) { pinned = knownHead; cur = knownHead; queuedFrom = knownHead; }
    const pageActive = () => pinned && cy >= (o.pageStart || 0) && !allDone();
    for (let k = 0; k < 6; k++) {
      const deskTurn = o.deskFirst ? deskLeft > 0 : !(pageActive() && !waits.includes(cy));
      if (deskTurn && deskLeft > 0) { gh.beginCall({ cycle: cy, kind: 'blob' }); await deskCall(); continue; }
      if (pageActive() && !waits.includes(cy)) { gh.beginCall({ cycle: cy, kind: 'blob' }); await pageCall(cy); continue; }
      if (deskLeft > 0) { gh.beginCall({ cycle: cy, kind: 'blob' }); await deskCall(); continue; }
      break;
    }
    if (doneCycle == null && pinned && allDone()) doneCycle = cy;
    if (doneCycle != null && cy >= doneCycle + 1 && cy >= (o.minMinutes || 0)) break;
  }
  const adding = new Map([...files].map(([p, f]) => [p, f.oldest]));
  return { fake: gh.log, waits, doneCycle, adding, joined, pinned, files: [...files.keys()], ledgerVersions: ledger.versions };
}
