// A project's page asking for its ready-made list (spec S-027, AC4, AC5, AC9): which part is asked for, when it is asked
// for again, which sets were refused, and when today's reading takes over. What is done with a set that landed is the
// desk's (scheduler.js); the checks of a file itself are ready.js's. No storage, and of the DOM only whether the page is
// hidden; the network only by `ask`.

import { READY_VERSION, checkReady, createHeadReader, opensPacked, WHOLE_ONLY_KEY, READY_HEADERS as H } from './ready.js';

export const QUIET_MS = 30_000; // S-033 AC1: a request ends only once this long has passed with nothing of it arriving
export const ONCE_MORE_MS = 1_000; // and it is looked at once more this long after, as a timer may run before what came while the page was frozen or busy
export const HOLD_MS = 3_000; // AC4: the other reads wait no longer than this with none of the first part arriving
export const HEAD_MS = 90_000; // S-032 AC5: a head's rows stand no longer than this, of the time the page is shown, without the whole file
const LOOK_MS = 60;
const LATE_LOOK_MS = 100;
export const FALLBACK_MS = 30_000; // AC5: none within this, today's reading starts
export const AGAIN_MS = 15_000; // AC5: a failed request again, after the one made at once
export const LATE_MS = 60_000; // AC5: once today's reading has started
const MAX_REFUSED = 10; // readyserve.js takes no more

/**
 * Calls `end` once QUIET_MS have passed with nothing arriving (S-033 AC1): counted from now, and again from each piece()
 * and from each time the page is shown again. While it is hidden nothing is counted. early.js counts its own request the
 * same way, and goes on counting it once the desk has taken it over.
 */
function quietFor(end, { page, now, setTimeout, clearTimeout }) {
  let last;
  let timer = null;
  let up = false; // the time was up at the last look
  const look = () => {
    const left = last + QUIET_MS - now();
    if (left <= 0 && up) { end(); return; }
    up = left <= 0;
    timer = setTimeout(look, up ? ONCE_MORE_MS : left);
  };
  const turn = () => {
    clearTimeout(timer);
    last = now();
    up = false;
    if (!page || !page.hidden) look();
  };
  if (page) page.addEventListener('visibilitychange', turn);
  turn();
  return { piece() { last = now(); }, stop() { clearTimeout(timer); if (page) page.removeEventListener('visibilitychange', turn); } };
}

/**
 * The page's own reader of GET /api/ready (never a poll or a blob call). `early` is what early.js began before this code
 * had loaded: { repo, at (when it began), last (when its newest bytes came), kept: promise of whether
 * the device keeps a read of it, whole or not, so that nothing was asked, headers and parts: its answer's and the pieces come so far, done: promise of { status, headers, bytes } or
 * null, end(): lets it go }, used once. `store` is the device's small storage.
 * ask({ repo, part, commit, refused, have, onBytes, onHead, signal }) answers { ok, named, bytes }, { same } (the set `have`, not read
 * again), { none }, { gone }, { bad } or { failed, retryAfter, lost } (`lost`: no answer came at all). `onHead({ named, head })`
 * is called as soon as the head of a first part is whole, where it has one (S-032). `signal`
 * lets the request go once nobody wants it. `ask.plain()`: a packed file would not open, so no other is asked for in this
 * opening, of any project (S-033 AC4). `silent()`, of an answer that landed: nothing of the packed list came out of this
 * phone's opener while it arrived; `ask.whole()` then has every later list asked for plain, in later openings too (S-037 AC6). `page` is the document, for whether it is hidden.
 */
export function createReadyReader({ fetch, early = null, store = null, page = null, now = Date.now, setTimeout, clearTimeout }) {
  let first = early;
  let packs = opensPacked(); // whether a part is asked for in its packed file
  let pieces = !(store && store.getJSON(WHOLE_ONLY_KEY, false)); // and a list, which must come out while it arrives
  const get = async (url, have, came, signal, reads = null) => {
    if (signal && signal.aborted) return null;
    const ctl = new AbortController();
    if (signal) signal.addEventListener('abort', () => ctl.abort());
    const quiet = quietFor(() => ctl.abort(), { page, now, setTimeout, clearTimeout });
    const onBytes = () => { quiet.piece(); came(); };
    try {
      const res = await fetch(url, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal: ctl.signal });
      onBytes();
      if (res.status !== 200) return { status: res.status, headers: res.headers, bytes: null };
      if (have && res.headers.get(H.commit) === have) { ctl.abort(); return { status: 200, headers: res.headers, same: true }; }
      return { status: 200, headers: res.headers, bytes: await bytesOf(res, onBytes, reads && reads(res.headers)) };
    } catch {
      return null;
    } finally {
      quiet.stop();
    }
  };
  const ask = async ({ repo, part, commit = null, refused = [], have = null, onBytes = () => {}, onHead = null, signal = null }) => {
    const q = new URLSearchParams({ project: repo, version: String(READY_VERSION), part });
    if (commit) q.set('commit', commit); else if (refused.length) q.set('refused', refused.join(','));
    const began = first && first.repo === repo && part === 'list' && !refused.length ? first : null;
    const namedOf = (headers) => { const h = (k) => headers.get(k) || ''; return { project: repo, version: READY_VERSION, part, commit: h(H.commit), run: h(H.run), made_at: h(H.at), sha256: h(H.sha256), packed: h(H.packed) === '1', cut: h(H.cut) === '1' }; };
    let reader = null;
    // S-032: the pieces of a first part are read for its head as they come
    const reads = part !== 'list' || have || !onHead ? null : (headers) => {
      const named = namedOf(headers);
      reader = createHeadReader(named, (head) => onHead({ named, head }));
      return reader.piece;
    };
    const packed = packs && (part !== 'list' || pieces);
    const url = `/api/ready?${q}`;
    let r;
    if (began) {
      first = null;
      began.onBytes = onBytes;
      if (reads) {
        const start = () => { const piece = reads(began.headers); for (const p of began.parts) piece(p); return piece; };
        began.onPart = began.parts ? start() : (p) => { began.onPart = start(); }; // the first piece is among `parts` by then
      }
      if (signal && began.end) signal.addEventListener('abort', began.end);
      // where it asked for nothing, as the device kept a read (one never finished, or this would not ask), it is asked now
      const kept = await began.kept;
      r = kept ? await get(`${url}${packed ? '&packed=1' : ''}`, have, onBytes, signal, reads) : await began.done;
      began.onPart = began.parts = null;
    } else {
      r = await get(`${url}${packed ? '&packed=1' : ''}`, have, onBytes, signal, reads);
    }
    // a server from before S-033 refuses the question: it is asked once more without it
    if (packed && r && r.status === 400) { packs = false; r = await get(url, have, onBytes, signal, reads); }
    if (!r || r.status !== 200) { if (reader) reader.stop(); }
    if (!r) return { failed: true, lost: true };
    if (r.same) return { same: true };
    if (r.status === 200) {
      const named = namedOf(r.headers);
      return { ok: true, bytes: r.bytes, named, silent: () => Boolean(named.packed && reader && !reader.gave) };
    }
    const why = r.headers.get(H.refused);
    // of a set already begun (its second part, or the list whose head is drawn): one the job did not put up is a fault of the
    // set; one not there is a set gone
    if (commit && (why === 'not-the-job' || why === 'no-fingerprint')) return { bad: why, named: { commit } };
    if (r.status === 404 && commit) return { gone: true };
    // no set of this version, or none that GitHub records as the job's: there is nothing to be had (J2)
    if (r.status === 404 || why === 'not-the-job' || why === 'no-fingerprint') return { none: true };
    const after = Number(r.headers.get('retry-after'));
    return { failed: true, retryAfter: r.status === 429 ? (Number.isFinite(after) && after > 0 ? after : 60) : null };
  };
  /** When a first part already asked for began, and when anything of it last came: { at, last } or null. */
  ask.early = early;
  ask.plain = () => { packs = false; };
  ask.whole = () => { pieces = false; if (store) store.setJSON(WHOLE_ONLY_KEY, true); };
  ask.begun = (repo) => (first && first.repo === repo ? { at: first.at, last: first.last } : null);
  return ask;
}

/** A response's bytes, `onBytes` called as each piece comes, and `piece` with it. */
export async function bytesOf(res, onBytes, piece = null) {
  if (!res.body || typeof res.body.getReader !== 'function') return new Uint8Array(await res.arrayBuffer());
  const parts = [];
  let n = 0;
  for (const r = res.body.getReader(); ;) {
    const { done, value } = await r.read();
    if (done) break;
    onBytes();
    if (piece) piece(value);
    parts.push(value);
    n += value.length;
  }
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

const FAILS = 3; // failed so many times running, what is asked for can't be had now

/**
 * One project's asking. `o`: { repo, ask, clock, shown() (its page is on the screen), online(), usable(value) (a first
 * part this desk can draw), withdrawn(id) (the stop record, as read so far, names it), noSets() (it withdraws them all),
 * headAllowed(id, head) (a list's head may be drawn), change(what) }, `what` being
 * 'head' (the head of a first part to draw while the rest of it comes, S-032), 'headless' (its rows go), 'first' (a first part to draw), 'new' (the newest records of a set cut in two landed, S-038), 'second' (all its records are in), 'dropped' (its rows go), 'fallback' (today's
 * reading starts), 'failing' (what is asked for can't be had now) or 'free' (the other reads wait no longer).
 */
export function createReadySet(o) {
  const { clock } = o;
  const z = { on: false, over: false, head: null, first: null, fresh: null, old: null, second: null, refused: [], fallback: false, newest: false, failed: false };
  let busy = null;
  let timer = null;
  let next = 0;
  let fails = 0;
  let waited = 0; // shown, connected time with no first part (AC5's 30 seconds)
  let mark = null; // while that time runs, since when
  let moved = null; // when the first part's newest bytes came (AC4's 3 seconds)
  let asked = null; // when the newest request began
  let released = false;
  let looked = null;
  const heads = new Set(); // the sets whose heads were drawn: each once in an opening (S-032 AC5)
  let ranOut = false; // a head stood its 90 seconds with no list: no head is drawn again in this opening, of any set (AC6)
  let gone = false; // the set whose head is drawn is no longer kept
  let stood = 0; // the time the head drawn has been shown
  let seen = null; // while that time runs, since when
  let soon = 0;
  const counts = () => z.on && !z.over && !z.first && !z.head && !z.fallback && o.shown() && o.online();
  const settle = () => { const now = clock.now(); if (mark != null) waited += now - mark; mark = counts() ? now : null; if (seen != null) stood += now - seen; seen = z.on && !z.over && z.head && o.shown() ? now : null; };
  // S-038: a set cut in two. Its new records are asked for as soon as its head is in, beside the rest of the list; its old
  // ones once those are in, or once nothing of them has come for HOLD_MS. `side`: that second request at a time
  const side = { busy: null, next: 0, fails: 0, moved: null, of: null, gone: null, at: null };
  const isCut = () => { const s = z.first || (gone ? null : z.head); return Boolean(s && !z.newest && (s.cut || (z.old && z.old.cut))); };
  const newDue = () => isCut() && !z.fresh;
  const holdsOld = () => newDue() && (side.moved == null || clock.now() - side.moved < HOLD_MS);
  // and they leave the line to main's first answer about what is newer, where that is due or under way (`o.yields`), for HOLD_MS at the most
  const yields = () => Boolean(z.fresh && side.at != null && clock.now() - side.at < HOLD_MS && o.yields && o.yields());
  const due = () => (!z.first || z.newest ? 'list' : !z.old && !holdsOld() && !yields() ? 'reads' : null);
  const noRecords = () => { Object.assign(z, { fresh: null, old: null, second: null }); if (side.busy) side.busy.abort(); Object.assign(side, { busy: null, next: 0, fails: 0, moved: null }); };
  /** The request under way is let go: its set was dropped, or today's reading was done first. Else it would share a slow line with the next. */
  const drop = () => { const was = busy; busy = null; if (was) was.abort(); noRecords(); };
  const free = () => { if (!released) { released = true; o.change('free'); } };

  function turn() {
    if (timer != null) clock.clearTimeout(timer);
    timer = null;
    settle();
    if (!z.on || z.over) return;
    if (mark != null && waited >= FALLBACK_MS) startFallback();
    if (z.head && stood >= HEAD_MS) endHead();
    const now = clock.now();
    if (!released && moved != null && now - moved >= HOLD_MS) {
      // a page long at work may hold bytes that came and were not looked at yet: it looks before it says none did
      if (looked === moved) free(); else { looked = moved; soon = now + LOOK_MS; }
    }
    const part = due();
    const asks = part && !busy && o.shown() && o.online();
    if (asks && now >= next) go(part);
    const more = newDue() && !side.busy && o.shown() && o.online();
    if (more && now >= side.next) goNew();
    const at = [];
    if (part && !busy && o.shown() && o.online() && next > now) at.push(next);
    if (more && side.next > now) at.push(side.next);
    if (z.first && !z.old && !busy && yields()) at.push(side.at + HOLD_MS);
    if (z.first && !z.old && !busy && holdsOld() && side.moved != null) at.push(side.moved + HOLD_MS);
    if (mark != null) at.push(now + FALLBACK_MS - waited);
    if (seen != null) at.push(now + HEAD_MS - stood);
    if (!released && moved != null) at.push(Math.max(moved + HOLD_MS, looked === moved ? soon : 0));
    if (at.length) timer = clock.setTimeout(turn, Math.max(1, Math.min(...at) - now));
  }
  function startFallback() {
    settle();
    if (z.fallback || z.first || z.head) return;
    z.fallback = true;
    mark = null;
    // from here on once a minute (AC5)
    if (asked != null) next = Math.max(next, asked + LATE_MS);
    free();
    o.change('fallback');
  }

  /** The head of the list under way is whole: its rows are drawn, unless a list or another head is, its set was refused, or a head's time ran out. */
  function takeHead({ named, head }) {
    if (!z.on || z.over || z.first || z.head || ranOut || heads.has(named.commit) || z.refused.some((x) => x.commit === named.commit)) return;
    const id = { version: named.version, commit: named.commit, run: named.run, at: named.made_at, cut: named.cut === true };
    if (!o.headAllowed || !o.headAllowed(id, head)) return;
    heads.add(id.commit);
    z.head = { ...id, value: head };
    gone = false;
    stood = 0;
    settle();
    free();
    o.change('head');
    turn();
  }
  function noHead() { z.head = null; gone = false; seen = null; }
  /** The whole file has not come in the time its head may stand (S-032 AC5): its rows go and today's reading starts. The request goes on. */
  function endHead() {
    noHead();
    noRecords();
    ranOut = true;
    const was = z.fallback;
    z.fallback = true;
    if (asked != null) next = Math.max(next, asked + LATE_MS);
    o.change('headless');
    if (!was) o.change('fallback');
  }
  /** The set whose head is drawn is refused: its rows go, and the next newest is asked for with 30 seconds of its own. */
  function badHead(commit) {
    if (!z.head || z.head.commit !== commit) return;
    noHead();
    noRecords();
    waited = 0;
    o.change('headless');
  }

  async function go(part) {
    const token = (busy = new AbortController());
    const id = z.first;
    const started = clock.now();
    asked = started;
    if (moved == null) moved = started;
    let r;
    try {
      if (part === 'list' && o.noSets()) r = { none: true };
      else r = await o.ask({ repo: o.repo, part, commit: part === 'reads' ? id.commit : z.head && !gone ? z.head.commit : null, refused: z.refused.map((x) => x.commit).slice(-MAX_REFUSED),
        have: part === 'list' && id ? id.commit : null, onBytes: () => { moved = clock.now(); }, onHead: (h) => { if (busy === token) takeHead(h); }, signal: token.signal });
      if (r.ok) {
        const c = await checkReady(r.bytes, r.named);
        // the opener may still be at the last pieces: it is asked a moment later whether anything came out
        const { silent } = r;
        if (c.headed && silent) clock.setTimeout(() => { if (silent()) o.ask.whole(); }, LATE_LOOK_MS);
        if (c.shut) r = { shut: true };
        else r = c.ok && (part !== 'list' || o.usable(c.value)) ? { value: c.value, named: r.named } : { bad: c.why || 'it is not of a form this desk draws', named: r.named };
      }
    } catch {
      r = { failed: true };
    }
    if (busy !== token) return; // today's reading was done first, or the set was dropped
    busy = null;
    const now = clock.now();
    if (r.failed) {
      fails += 1;
      next = r.retryAfter != null ? now + r.retryAfter * 1000 : fails === 1 && !z.fallback ? now : now + (z.fallback && !z.first ? LATE_MS : AGAIN_MS);
      // a request lost with the connection is made again as soon as it is back
      if (!o.online()) { next = now; fails = 0; }
      if (fails === 2 && !z.first) z.failed = true; // failed twice running: the device's own list, if it holds one, waits no longer (S-036)
      if (fails === FAILS || fails === 2 && z.failed) o.change('failing');
      turn();
      return;
    }
    fails = 0;
    if (r.none || r.same) {
      z.newest = false;
      next = Math.max(now, started + LATE_MS);
      if (!z.first) startFallback();
    } else if (r.shut) {
      // the packed file is as GitHub holds it and won't open here: today's file of the same set (S-033 AC4)
      o.ask.plain();
      next = now;
    } else if (r.gone) {
      // its set is no longer kept: the newest one takes the list's place when it lands (AC5)
      if (part === 'list') gone = true; else z.newest = true;
      next = now;
    } else if (r.bad) {
      next = now;
      if (part === 'reads') { refuse(r.bad); return; }
      z.refused.push({ commit: r.named.commit, why: r.bad, cut: r.named.cut === true });
      badHead(r.named.commit);
      if (z.refused.length > MAX_REFUSED) startFallback();
    } else if (part === 'reads') {
      z.old = r.value;
      both();
    } else {
      const got = { version: r.named.version, commit: r.named.commit, run: r.named.run, at: r.named.made_at, cut: r.named.cut === true, landed: now, value: r.value };
      next = now;
      if (o.withdrawn(got)) { z.refused.push({ commit: got.commit, why: 'withdrawn', cut: got.cut }); badHead(got.commit); }
      else { take(got); free(); o.change('first'); }
    }
    turn();
  }
  /**
   * The new records of a set cut in two (S-038 J1): asked for beside the list. A fault in them is the set's; not there, the
   * newest set is looked for, and one that still has none is refused, as it can't be read whole.
   */
  async function goNew() {
    const token = (side.busy = new AbortController());
    const { commit } = z.first || z.head;
    const started = clock.now();
    side.moved = started;
    side.of = commit;
    let r;
    try {
      r = await o.ask({ repo: o.repo, part: 'new', commit, onBytes: () => { side.moved = clock.now(); }, signal: token.signal });
      if (r.ok) {
        const c = await checkReady(r.bytes, r.named);
        r = c.shut ? { shut: true } : c.ok ? { value: c.value } : { bad: c.why };
      }
    } catch {
      r = { failed: true };
    }
    if (side.busy !== token) return;
    side.busy = null;
    const now = clock.now();
    side.next = now;
    if (r.failed) {
      side.fails += 1;
      side.next = r.retryAfter != null ? now + r.retryAfter * 1000 : side.fails === 1 ? now : now + AGAIN_MS;
      if (!o.online()) { side.next = now; side.fails = 0; }
      if (side.fails === FAILS) o.change('failing');
    } else if (r.shut) o.ask.plain();
    else if (r.bad) { if (z.first) refuse(r.bad); else refuseHead(r.bad); return; } else if (r.value) {
      side.fails = 0;
      z.fresh = r.value;
      side.at = clock.now();
      o.change('new');
      both();
    } else {
      // gone: the newest set's list is asked for; the same one, it is looked for once more, and then refused
      if (side.gone === commit) { if (z.first) refuse('its new records are gone'); else refuseHead('its new records are gone'); return; }
      side.gone = commit;
      side.next = now + LATE_MS;
      if (z.first) { z.newest = true; next = now; }
    }
    turn();
  }
  /** All the records of the set drawn are in: the two halves of one cut in two, or its one file. */
  function both() {
    if (!z.first || !z.old || newDue()) return;
    z.second = z.old;
    o.change('second');
  }
  function take(got) {
    noHead();
    if (side.of !== got.commit) noRecords(); // else the new records asked for with its head are its own
    Object.assign(z, { old: null, second: null });
    z.first = got;
    z.newest = false;
    z.fallback = false;
    z.failed = false;
    settle();
  }
  /** The set drawn is refused: its rows go, and the next newest is asked for, under the same rules (AC5). */
  function refuse(why, id = z.first) {
    if (id && !z.refused.some((x) => x.commit === id.commit)) z.refused.push({ commit: id.commit, why, cut: Boolean(id.cut || (z.old && z.old.cut)) });
    noHead();
    Object.assign(z, { on: true, over: false, first: null, newest: false, fallback: false });
    drop();
    next = clock.now();
    fails = 0;
    waited = 0;
    mark = null;
    o.change('dropped');
    turn();
  }
  /** The set whose head is drawn is refused: its rows go, and the requests for it are let go. */
  function refuseHead(why) {
    if (!z.head) return;
    z.refused.push({ commit: z.head.commit, why, cut: z.head.cut === true });
    drop();
    next = clock.now();
    fails = 0;
    badHead(z.head.commit);
    turn();
  }
  return {
    z, turn, refuse, refuseHead,
    /** What it still needs was asked for three times running and not had, though it is asked for again. */
    failing: () => z.on && !z.over && ((fails >= FAILS && due() !== null) || (side.fails >= FAILS && newDue())),
    /** The page is shown on a device that keeps no whole read: the first part is asked for; `kept`, a first part kept from an earlier opening, is drawn instead. */
    begin(kept = null) {
      if (z.on || z.over) { turn(); return; }
      z.on = true;
      // the 3 seconds run from the newest bytes of a request made before the desk's code loaded (early.js); the 30 from here
      const early = o.ask.begun ? o.ask.begun(o.repo) : null;
      moved = early ? early.last || early.at : clock.now();
      if (kept) { take(kept); free(); o.change('first'); }
      turn();
    },
    /** Nothing more is asked for: a list is held, or today's reading is done first. */
    end() { noHead(); Object.assign(z, { over: true, first: null, fallback: false, newest: false }); drop(); settle(); free(); if (timer != null) clock.clearTimeout(timer); timer = null; },
    /** AC4: whether the desk's other reads still wait for the first part. */
    /** The list itself is on its way to this device now, for a page that is shown or was just left. */
    get listOnWay() { return Boolean(busy) && !z.first; },
    get holds() { return z.on && !z.over && !released; },
  };
}

/** Calls `f` once what is being drawn now is on the screen: when a list was first seen is measured there (AC9's log). It moves nothing. */
export const oncePainted = (f) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => setTimeout(f, 0)) : f());
