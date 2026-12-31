// The page's poll scheduler and per-project reader (spec S-001, J6 "The page's side"; AC4, AC5,
// AC14). One cycle per project per 60 s while the page is visible: a poll call, then the blob
// calls its tree change needs. A failed or rate-limited read is never retried before the next
// scheduled poll; a rate-limited project isn't polled again before its retryAfter.

import { LATER_WORK_PATH, openedFile, pageFileClass, undatedPageFile } from './pagefiles.js';
import { versionsNeeded, waitBegan, waitsOnCard } from './tl-waiting.js';
import { DECISION_GATES, missingCards, neededReads, newestHold, openCards, parseRecord, recordKind, buildModel, canRecord, recordingAnswers } from './model.js';
import { parseTree, treeToKeep, treeFromKept, parseHistory, parseCardPath, compareStatus, parsePulls, questionName, questionAnswerName, classifyPull } from './records.js';
import { parseFilePages, splitChanges, recordedAnswers, closedCanEnd, verdictFiles, parseCommitPages } from './prfiles.js';
import { judgePulls, mergePulls, openList, pullsBackoffMs, PULLS_KEY, OLD_PULLS_KEYS, PULLS_MAX_PAGES, PULLS_RATE_MS, PULLS_FAR, timelinePull } from './pulls.js';
import { dayKey } from './timefmt.js';
import { usageEntry } from './usage.js';
import { newJobsState, partDue, runPhase, pollPart, applyPollAnswer, jobsPossible, pathCandidates, MAX_CANDIDATES, TIMES_PER_CALL, LOGS_PER_CALL } from './jobwatch.js';
import { RISK_PATHS_PATH, OWNER, listAt, ownerCheckHeads, ownerChecksApply, ownerCheckFrom, judgeFiles, verdictPath, ownBranch, verdictOf } from './j22.js';
import { portfolioKind, parsePortfolioRecord, PORTFOLIO_BLOB_MAX } from './portfolio.js';
import { broughtBy, broughtNeed, entriesOfModel, openQuestionNames, portfolioWaitingPaths, questionEntries } from './tl-waiting.js';
import { STOP_PATH, STOP_REPO, READY_VERSION, isWithdrawn, joinReads, keptReadOf, stopRecordOf } from './ready.js';
import { createReadySet, HOLD_MS } from './readyset.js';
import { createHomeLists } from './homeask.js';
import { createSmallFiles } from './smallask.js';
import { endedInList } from './sessionevents.js';
import { statusWord } from './recordevents.js';

// J12 (2026-10-16): the pull-request read counts 5 of a blob call's budget of 25.
export const PULLS_COST = 5;
const MOVES_COST = 2; // S-034: a pull request's moves to ready (github.js MOVES_COST), and the most a call asks
const MAX_MOVES_PRS = 8;

export const POLL_MS = 60_000;
export const STALE_MS = 180_000;
export const BLOB_BATCH = 25;
const MAX_BLOB_CALLS_PER_CYCLE = 6;
// S-027 AC8: the blob calls in any 60 seconds of a project whose page fills from a ready-made list, and of all together;
// a little over the 60 seconds, for a clock that is not quite the server's
const FILL_CALLS = 12;
const ALL_CALLS = 24;
const FILL_WINDOW_MS = 61_000;
const SLOW_MS = 15_000; // S-027 AC3: no answer for this long, and the page says the connection is slow
const SET_SAVE_MS = 20_000; // a set's records wait this long at most for their list's confirmation before they are kept
const sessionShas = (answer) => Object.fromEntries((answer.blobs || []).filter(([path]) => recordKind(path, 'v3') === 'cos-session'));
const FEW_CALLS = 3; // S-038: with so few left, the branches' next page and what the newest steps' first turn asks for go in one call
const NEWER_CALLS = 3; // the calls that read what is newer than a set before the desk's other reads
export const LOG_KEY = 'desk-device-log-v1'; // S-020 J9's log on this device; its first event is S-027 AC9's "list"
const LOG_LINES = 200;
// The blob cache holds parsed records, so its key names the parse's shape: bump it whenever a
// parser's output changes (v2: model S-020's frozen `usage` form, J10; v3: J11's log rows and merge shas; v4: a ruling's
// line 1 and its line-2 `Proxy:`, AC52 and AC55; v5: docs/PROJECT.md's why lines, standard lines and Purpose items,
// an answer's `Reason:` and the review verdict files, AC57 to AC61 and AC70; v6, model 3.5.0's records,
// 2026-10-17: a milestone's ` · reached:` part, an answer record's `Milestone:` line and the Chief of
// Staff's session files, J2, J6, J11 and J13; v7, stage 4 of mockup v2, 2026-10-22: a gate case's
// proposer's recommendation, AC85; v8, stage VT1 of M3B, 2026-10-27: section 6's miss and stop rule quoted from
// docs/PROJECT.md, AC97; v9, S-020: a gate case's text, for its plain words, AC55 and AC57; v10, S-020: a session file's lines as written, `written`, AC51), and list the old keys here so their entries are dropped, not left to fill storage.
export const BLOB_CACHE_KEY = 'desk-blobs-v10';
export const OLD_BLOB_CACHE_KEYS = ['desk-blobs-v1', 'desk-blobs-v2', 'desk-blobs-v3', 'desk-blobs-v4', 'desk-blobs-v5', 'desk-blobs-v6', 'desk-blobs-v7', 'desk-blobs-v8', 'desk-blobs-v9'];
// v2 (S-020 piece 10): a history entry keeps its oldest commit's sha, so the page can tell it is on the main line.
const HISTORY_CACHE_KEY = 'desk-history-v2';
const OLD_HISTORY_CACHE_KEYS = ['desk-history-v1'];
// S-026 AC1: the page's reads stop at the raised floor, 500 plus the desk's reserve (its own reads still to make, priced,
// and this margin for those it can't count ahead); the page's runs at work ride a poll only with room for their 3.
export const FLOOR = 500;
export const RESERVE_MARGIN = 100;
// S-026 AC1's Words, "A request's price": a list the poll asks with no ETag held is answered 200 for up to J1's 3 pages
// (github.js MAX_PAGES); the branch, an owner check and an AC79 list (first pages only) 1 each.
const POLL_LIST_PRICE = 3;
const RUN_EVENT_COUNT = 2; // the runs on the head: push runs, then dispatch runs (github.js RUN_EVENTS)
const POLL_PRICE_COLD = 1 + POLL_LIST_PRICE + RUN_EVENT_COUNT * POLL_LIST_PRICE; // a first poll: the branch, the open pull requests, the runs
const FILES_PRICE = 3; // a pull request's files: up to 3 pages (github.js FILES_PAGES)
const JOB_LOG_PRICE = 3; // AC79's job log: the run's jobs, the merge job's log and its address (github.js JOB_LOG_COST)
const STATUSES_PER_CALL = 8; // the most deployment statuses one call asks (api.js)
const ACTIVE_PRICE = 3;
// S-025 AC4: the page's read is kept on the device when it is whole, and at most this often while it is being read.
const PAGE_SAVE_MS = 5 * 60_000;
const TURN_WAIT_MS = 10_000; // S-038: with few calls left, the branches' further pages wait this long at most for the newest steps' first turn
const TREE_WAIT_MS = 500; // S-047 AC2: a kept file list not here by then stands aside, and the check asks as on a new phone
export { openedFile, pageFileClass, undatedPageFile };
// AC77 (2026-10-18; draft 7): what this device keeps of questions asked in a session, per project:
// `recorded`, each question whose answer's pull request it saw recording, with that pull request's
// number; `ended`, those it found closed unmerged; `here`, those the owner chose to answer here
// instead; and `seen`, when it first saw each open question. Names and numbers only.
export const ASKING_KEY = 'desk-asking-v1';
// J20: an open pull request's files are read once per head sha; a failed read is tried again after this.
export const FILES_RETRY_MS = 5 * 60_000;
const MOVES_RETRY_MS = 15 * 60_000; // S-034 AC4: a pull request's moves to ready, where GitHub refused them
export const FILES_PER_CALL = 10;
// AC77: before an answer link opens, a project read more than this long ago is read again first.
export const RECHECK_AFTER_MS = 30_000;
// J21 (AC78): the account's Actions use, at most once an hour while an opening stays open.
export const USAGE_EVERY_MS = 3600_000;
export const USAGE_COST = 5;
// AC77 (draft 7): the closed read counts its worst case, 3 pages; a single pull request read, 1.
export const CLOSED_COST = 3;
export const PR_COST = 1;
export const PRS_PER_CALL = 10;
// J24 (2026-10-20, AC82): a pull request's commits read counts its worst case, 3 pages, of a blob call's 25.
export const COMMITS_COST = 3;
export const COMMITS_PER_CALL = 8;
// AC80 (2026-10-19; draft 4): a pull request head's solo blob calls, the waited J20 read and the
// verdict call's retries together, are at most this many, whoever waits on it (A3). From the points
// settled after stage 1a's build review, round 1 (finding 3), the count holds across openings, kept on
// the device under WAITS_KEY by project, pull request number and head sha.
export const WAITS_KEY = 'desk-board-waits-v1';
export const HEAD_POLLS = 5;
const COMPARE_CACHE_KEY = 'desk-compare-v1';
// J23 (stage 6b): the portfolio's read, every 5 minutes while the page is open (C: the portfolio changes
// rarely, and V1's 5 minutes is the bound for anything waiting on the owner), in the scheduler's own
// queue after the projects' polls, never delaying them; at most one blob call a read. Its parsed blobs are
// kept on the device under their own key, by kind and sha (read once per device, again only when a sha
// changes), apart from the projects' cache.
export const PORTFOLIO_POLL_MS = 300_000;
export const EVERY_PULL_MS = 24 * 3600_000; // S-036 AC6: the pull requests of a list that holds them all are read again after this long, main moved or not
// v2 (review round 1, B2 and N3): a card's parse keeps its problems apart from the answer path it never has,
// and its `Milestone:` line; v1's entries are dropped and read again.
export const PORTFOLIO_CACHE_KEY = 'desk-portfolio-blobs-v2';
// S-020 :409, S-023 AC1: the histories of the files waiting in the portfolio, each kept for its file's version (its path
// and blob), so one is read once and again only when that file changes.
export const PORTFOLIO_HISTORY_KEY = 'desk-portfolio-history-v1';
export const OLD_PORTFOLIO_CACHE_KEYS = ['desk-portfolio-blobs-v1'];

export const REASON_WORDS = {
  token: 'the read token was rejected or has expired',
  'rate-limit': "GitHub's rate limit",
  github: 'GitHub error, or the network between Cloudflare and GitHub',
  config: 'the configured default branch was not found',
  'too-many': 'more open PRs, workflow runs or tree entries than one read can page through',
  cloudflare: 'Cloudflare or desk-function error',
  network: "network error: the desk's function could not be reached",
  stale: 'no successful read for 3 minutes',
  page: "the desk page hit an error reading this project's records",
};

/** An error's message, safely: the error itself may be any value, even one that can't be printed. */
export function errorText(err) {
  try {
    if (err && typeof err.message === 'string' && err.message) return err.message.slice(0, 200);
  } catch {
    // fall through
  }
  return 'unknown error';
}

/** Split needed reads into blob calls within the budget (a blob counts 1, a history path 2, a
 * compare 1). */
export function batches(blobs, history, budget = BLOB_BATCH, compare = []) {
  const out = [];
  let cur = { blobs: [], history: [], compare: [], cost: 0 };
  const push = () => {
    if (cur.cost) out.push({ blobs: cur.blobs, history: cur.history, compare: cur.compare });
    cur = { blobs: [], history: [], compare: [], cost: 0 };
  };
  for (const c of compare) {
    if (cur.cost + 1 > budget) push();
    cur.compare.push(c);
    cur.cost += 1;
  }
  for (const path of history) {
    if (cur.cost + 2 > budget) push();
    cur.history.push(path);
    cur.cost += 2;
  }
  for (const sha of blobs) {
    if (cur.cost + 1 > budget) push();
    cur.blobs.push(sha);
    cur.cost += 1;
  }
  push();
  return out;
}

function newProjectState(project) {
  return {
    project, head: null, tree: null, etags: {}, pages: new Map(), pullUrls: [], checkUrls: [],
    checksState: 'ok', checksRead: false, pending: false, lastPollStart: -Infinity, retryUntil: 0,
    lastSuccessAt: null, failure: null, timer: null, withdrawn: [], partialTree: false, polls: 0, blobCalls: 0,
    headAt: null,
    // J12: what the device keeps of the project's pull requests, and where its reads stand.
    // `step` counts failed reads in a row (RATE_LIMITED aside), for J12's backoff; in memory only, so
    // each opening starts it again.
    j12: { pulls: null, day: null, head: null, tooMany: false, cold: null, wait: null, failure: null, failedAt: null, fieldError: null, step: 0 },
    // J20 (2026-10-18): each pull request's files by head sha, in memory for this opening; a failed
    // read's time, so it is tried again only after FILES_RETRY_MS.
    files: new Map(), filesTried: new Map(), filesReads: 0, recheckedAt: null,
    // AC77's closed read (drafts 6 to 9): 'none' (due), 'asking' (in flight), 'done' (answered: not
    // made again at the polls that follow) or 'failed' (tried again at the next poll); `poll` is the
    // cycle it was tried in, `gen` the request it answers. `closedGen` counts the times it was asked
    // for again (a `?open=` arrival, a return to the foreground); `closedSettled`: the read asked for
    // last has answered or failed, so a tapped item may show (AC74). An answer to a read issued before
    // the latest arrival settles nothing (draft 9, Desk 7).
    closed: { state: 'none', pulls: [], poll: null, gen: 0 }, closedGen: 0, closedSettled: false,
    // AC77 (draft 7, finding 2b): a recorded answer's pull request that left the open list, read by
    // number: number → { state: 'open' | 'merged' | 'closed' | 'failed', poll }.
    single: new Map(),
    // AC79 (2026-10-19): the asks-merge job's candidates, their conditional reads and the page's verdicts,
    // in memory for this opening only (src/lib/jobwatch.js).
    jobs: newJobsState(), jobsCalls: 0,
    // AC80, J22 (2026-10-19; rule 0 from 2026-10-20), in memory for this opening only: GitHub's owner
    // check by head sha ({ read, state, description, etag }), the heads whose read answered `false`
    // (sha → when; asked again FILES_RETRY_MS later), each verdict blob's word by sha ({ state: 'read', verdict } |
    // { state: 'failed', at }), each pull request head's solo calls (HEAD_POLLS), and the pull
    // requests the page's marks wait on J20 for (`desk.setWaited`).
    j22: { checks: new Map(), refused: new Map(), verdicts: new Map(), headPolls: new Map(), waited: new Set(), verdictCalls: 0, waitedCalls: 0,
      lastSolo: 0 },
    // J24 (2026-10-20, AC82; the MD sandbox only), in memory for this opening: each open pull request's
    // commits by head sha ({ headSha, state: 'read' | 'failed', commits, capped }); a failed read's head
    // and time (asked again at most once in FILES_RETRY_MS, only in a call made anyway); each pull
    // request's first head this opening (a head change while open is due); and the counts.
    j24: { commits: new Map(), tried: new Map(), firstHead: new Map(), rode: new Map(), reads: 0, calls: 0, alone: 0 },
    // J25 (VT1, AC97), in memory for this opening: the blob shas whose read was asked in a call that failed, so an
    // optional record's read can be told failed ("not available") from not made yet ("not read yet"); a later call
    // that answers one takes it off.
    blobFailed: new Map(), // sha -> since when
  };
}

/**
 * Create the desk's reader.
 * opts: { config, call(path, body) → Promise<{ ok, status, json?, reason?, words? }>, clock:
 *   { now(), setTimeout(fn, ms), clearTimeout(id) }, store (createStore), pullsStore and waitsStore
 *   (createStore each, J12's list and AC80's waited-read counts, kept apart from the cache), isVisible(),
 *   onChange(), j11 (true in the MD sandbox only: also read J11's optional records), lastLooked() (the MD
 *   sandbox only, J24: AC40's "last looked" in ms, or null with no record, when no commits are read);
 *   S-027 (J2): ready (readyset.js createReadyReader, the reader of ready-made lists: with none there is no set and no
 *   wait), builtForm (the form of a built list this page draws), isOnline(), startedAt (when the page began),
 *   painted(f) (calls f once what is being drawn is on the screen), logStore; S-036 (J4): small (smallask.js
 *   createSmallReader, the reader of the small files of checks and deploys: with none none is asked for) }
 */
export function createDesk(opts) {
  const { config, clock, store } = opts;
  // S-026 AC1: every call's answer says what GitHub reported of the key's hour (api.js rateWatch)
  const call = async (path, body) => {
    // S-027 AC4: nothing more is asked while a project's first part is coming; AC8: the blob calls of the last minute
    // (counted before the wait, so two asked for together never both take the last one)
    const made = path === '/api/blobs' && body.project ? noteCall(body.project) : null;
    if (opts.ready) await held();
    noteSent();
    let res;
    try { res = await opts.call(path, body); } finally { if (made) made.at = clock.now(); }
    noteAnswer(Boolean(res && (res.ok || res.status)));
    // an answer with no `rate` at all (a function from before S-026) reports nothing of the hour: the page is not held
    try { if (res && res.ok && res.json && typeof res.json === 'object') noteRate('rate' in res.json ? res.json.rate : { unreported: true }); } catch { /* an answer's rate that can't be read moves nothing */ }
    return res;
  };
  // S-025 AC4: where the page's read is kept on the device ({ load(name), save(name, value) }, each may be a promise)
  const pageStore = opts.pageStore || null;
  const onChange = opts.onChange || (() => {});
  const isVisible = opts.isVisible || (() => true);
  const states = new Map(config.projects.map((p) => [p.name, newProjectState(p)]));
  // AC80: each head's 5, kept on the device (opts.waitsStore, a store of its own as J12's is), read once
  // at the opening: { project: { "<number>@<head sha>": polls used } }. When that store can't be read or
  // written, the counts live in memory for this opening and no waited read is made at all.
  const waitsStore = opts.waitsStore || null;
  let waits = {};
  let waitsKept = false;
  if (waitsStore) {
    const v = waitsStore.getJSON(WAITS_KEY, {});
    waitsKept = Boolean(waitsStore.usable);
    if (waitsKept && v && typeof v === 'object' && !Array.isArray(v)) {
      for (const [proj, heads] of Object.entries(v)) {
        if (!heads || typeof heads !== 'object') continue;
        const ok = {};
        for (const [k, n] of Object.entries(heads)) if (/^\d+@[0-9a-f]{40}$/.test(k) && Number.isInteger(n) && n >= 0) ok[k] = Math.min(n, 1000);
        waits[proj] = ok;
      }
    }
  }
  const saveWaits = () => {
    if (!waitsStore || !waitsKept) return;
    if (!waitsStore.setJSON(WAITS_KEY, waits)) waitsKept = false;
  };
  // A store that reads but refuses writes (a full quota, some private modes) can't keep the counts
  // either: a write at the opening finds out before any waited read is decided (round 2, N3).
  saveWaits();
  if (store && store.remove) for (const k of [...OLD_BLOB_CACHE_KEYS, ...OLD_HISTORY_CACHE_KEYS]) store.remove(k);
  let readsAt = 0; // counts every change of what is held, so what is still to read is worked out once for each (missing)
  class Held extends Map {
    set(k, v) { readsAt += 1; return super.set(k, v); }
    delete(k) { readsAt += 1; return super.delete(k); }
  }
  const blobCache = new Held(Object.entries((store && store.getJSON(BLOB_CACHE_KEY, {})) || {}));
  const historyCache = new Held(Object.entries((store && store.getJSON(HISTORY_CACHE_KEY, {})) || {}).filter(([, h]) => h));
  // AC47: compare answers. `<project>:<tip>` → 'merged' is final (the tip is an ancestor of the
  // head, and stays one); `<project>:<tip>@<head>` → the answer at that head ('behind', 'diverged'
  // or 'failed'), asked again only when the head changes.
  const compareCache = new Held(Object.entries((store && store.getJSON(COMPARE_CACHE_KEY, {})) || {}));
  // J12: kept on the device under their own key, in a store of their own (opts.pullsStore), so that a
  // write that fails there turns off only this key, never the blob cache.
  const pullsStore = opts.pullsStore || null;
  if (opts.j11) {
    // J12's kept list moved to desk-pulls-v2 (2026-10-17): v1's entries lack the job's yes or no, so they are removed and read again.
    if (pullsStore && pullsStore.remove) for (const k of OLD_PULLS_KEYS) pullsStore.remove(k);
    let saved = {};
    try {
      saved = (pullsStore && pullsStore.getJSON(PULLS_KEY, {})) || {};
    } catch {
      saved = {};
    }
    for (const st of states.values()) {
      const e = saved[st.project.name];
      if (e && Array.isArray(e.pulls)) Object.assign(st.j12, { pulls: e.pulls, day: e.day || null, head: e.head || null, tooMany: e.tooMany === true });
    }
  }
  // AC77: kept on the device, per project (see ASKING_KEY).
  let askingSaved = {};
  try {
    askingSaved = (store && store.getJSON(ASKING_KEY, {})) || {};
  } catch {
    askingSaved = {};
  }
  for (const st of states.values()) {
    const e = askingSaved[st.project.name] || {};
    // `recorded` as a list (the form before draft 7, with no numbers) is dropped: the reads find the same ends.
    const rec = e.recorded && typeof e.recorded === 'object' && !Array.isArray(e.recorded) ? e.recorded : {};
    st.asking = {
      recorded: new Map(Object.entries(rec).filter(([, v]) => Number.isInteger(v) && v > 0)),
      ended: new Set(Array.isArray(e.ended) ? e.ended.filter((x) => typeof x === 'string') : []),
      hereInstead: new Set(Array.isArray(e.here) ? e.here : []),
      seen: new Map(Object.entries(e.seen && typeof e.seen === 'object' ? e.seen : {}).filter(([, v]) => Number.isFinite(v))) };
  }
  const desk = {
    openedAt: clock.now(), visibleSince: clock.now(), signedOut: false, running: false, states,
    // J21 (AC78): the usage read, per opening, in the page's memory only.
    usage: { current: null, lastGood: null, at: null, forced: false, asking: false, reads: 0 },
    // S-026 AC1: the remaining GitHub reported for the key's hour (the lowest, its reset), and the minutes the page's
    // reads waited at the raised floor
    rate: { rem: null, resetMs: null, unreported: false }, waits: [],
  };

  // ---------------------------------------------------------------------------
  // J23 (stage 6b): the portfolio's read, the MD sandbox's only (opts.j11), and only when J7 names a
  // `portfolio`. It is a read target of its own, never a project: its state, its calls and its failures
  // are its own, and none of them ever touches a project's "read successfully", its counts or its reads.
  const pfConf = opts.j11 && config.portfolio && typeof config.portfolio.repo === 'string' && typeof config.portfolio.defaultBranch === 'string'
    ? { repo: config.portfolio.repo, defaultBranch: config.portfolio.defaultBranch } : null;
  const pf = pfConf ? {
    head: null, headAt: null, etags: {}, tree: null, truncated: false, pending: false, timer: null, turn: false, lastPollStart: -Infinity,
    retryUntil: 0, lastSuccessAt: null, failure: null, readAt: null, polls: 0, blobCalls: 0, checking: false,
    // AC89 (l): the reads due KICK_BACK_MINUTES after a portfolio Done mark (times), and the read under way: its
    // generation (a read abandoned as pending is never applied), when it was asked, and its 5-minute deadline's timer.
    extraDue: [], extraReads: 0, gen: 0, askedAt: null, deadline: null, extra: false,
    // S-023 AC3: each waiting file's history asked for and not answered (AC16's can't-read state): its key (path and version) ->
    // { since, at }, the first and last such try; dropped once the file is answered or waits no more
    historyFailed: new Map(),
  } : null;
  const pfCache = new Map();
  const pfHist = new Map(); // `<path>@<blob sha>` -> { oldest, newest, oldestSha }
  if (pf && store && store.remove) for (const k of OLD_PORTFOLIO_CACHE_KEYS) store.remove(k);
  if (pf && store) {
    try {
      const v = store.getJSON(PORTFOLIO_CACHE_KEY, {});
      if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, rec] of Object.entries(v)) if (/^pf-(ideas|card|question):[0-9a-f]{40}$/.test(k)) pfCache.set(k, rec);
    } catch {
      // a cache that can't be read costs only its blobs, read again
    }
    try {
      const v = store.getJSON(PORTFOLIO_HISTORY_KEY, {});
      if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, h] of Object.entries(v)) if (h && Number.isFinite(Date.parse(h.oldest)) && Number.isFinite(Date.parse(h.newest))) pfHist.set(k, h);
    } catch {
      // the same: its histories are read again
    }
  }
  const pfRecords = () => {
    const out = new Map();
    if (!pf || !pf.tree) return out;
    for (const [path, e] of pf.tree) {
      const kind = portfolioKind(path);
      if (kind && pfCache.has(`${kind}:${e.sha}`)) out.set(path, pfCache.get(`${kind}:${e.sha}`));
    }
    return out;
  };
  /** The blobs the portfolio's tree needs now (J23): the idea log, each queue file and each question (S-020 AC21), not kept yet, within GitHub's contents limit. */
  const pfMissing = () => {
    const out = [];
    if (!pf || !pf.tree || pf.truncated) return out;
    for (const [path, e] of pf.tree) {
      const kind = portfolioKind(path);
      if (!kind || !/^[0-9a-f]{40}$/.test(e.sha || '') || pfCache.has(`${kind}:${e.sha}`)) continue;
      if (Number.isFinite(e.size) && e.size > PORTFOLIO_BLOB_MAX) continue;
      out.push({ path, sha: e.sha, kind });
    }
    return out;
  };
  /** The files waiting in the portfolio now, each { path, key } (its history's key: its path and version); none, no read. */
  const pfWaiting = () => (!pf || !pf.tree || pf.truncated ? [] : portfolioWaitingPaths(pf.tree.keys()).map((path) => ({ path, key: `${path}@${pf.tree.get(path).sha}` })));
  /** The waiting files' histories not read yet: those never asked for first, then those not answered, the longest since its last try first. */
  const pfMissingHistory = () => {
    const at = (x) => (pf.historyFailed.has(x.key) ? pf.historyFailed.get(x.key).at : 0);
    return pfWaiting().filter((x) => !pfHist.has(x.key)).sort((a, b) => at(a) - at(b));
  };
  const pfHistory = () => new Map(pfWaiting().filter((x) => pfHist.has(x.key)).map((x) => [x.path, pfHist.get(x.key)]));
  const pfPersist = () => {
    const waits = new Set(pfWaiting().map((x) => x.key));
    for (const k of [...pfHist.keys()]) if (!waits.has(k)) pfHist.delete(k);
    if (!store) return;
    try {
      store.setJSON(PORTFOLIO_HISTORY_KEY, Object.fromEntries(pfHist));
    } catch {
      // kept in memory for this opening
    }
    const live = new Set();
    if (pf.tree) for (const [path, e] of pf.tree) { const k = portfolioKind(path); if (k) live.add(`${k}:${e.sha}`); }
    for (const k of [...pfCache.keys()]) if (!live.has(k)) pfCache.delete(k);
    try {
      store.setJSON(PORTFOLIO_CACHE_KEY, Object.fromEntries(pfCache));
    } catch {
      // kept in memory for this opening
    }
  };
  // A project's poll under way, or due now (its timer set for this moment or before): the portfolio's read goes after it.
  // S-027 AC6: it goes once those polls have answered, not when their cycles' further calls have ended.
  const anyProjectPending = () => [...states.values()].some((s) => s.polling || (s.timer != null && s.dueAt != null && s.dueAt <= clock.now()));
  function pfSchedule() {
    if (!pf) return;
    if (pf.timer != null) clock.clearTimeout(pf.timer);
    pf.timer = null;
    if (!desk.running || !isVisible() || pf.pending) return;
    const regular = Math.max(pf.lastPollStart + PORTFOLIO_POLL_MS, pf.retryUntil, clock.now());
    // AC89 (l): a read due after a Done mark comes before the next 5-minute one when it falls due first.
    const extra = pf.extraDue.length ? Math.max(Math.min(...pf.extraDue), pf.retryUntil, clock.now()) : Infinity;
    const at = Math.min(regular, extra);
    pf.timer = clock.setTimeout(() => {
      pf.timer = null;
      if (!desk.running || !isVisible() || pf.pending) return;
      // Its own queue, after the projects' polls: while a project's poll is under way it waits its turn,
      // taken as the last of them ends; a project's poll never waits for it.
      if (anyProjectPending()) pf.turn = true;
      else pfCycle();
    }, at - clock.now());
  }
  /**
   * AC89 (l): one more portfolio read, due at `atMs` (KICK_BACK_MINUTES after a portfolio Done mark), so a mark GitHub
   * doesn't confirm is kicked back at about 5 minutes. The page asks it at most once a mark, within its day's cap.
   */
  desk.portfolioReadAt = (atMs) => {
    if (!pf || !Number.isFinite(atMs)) return false;
    pf.extraDue.push(atMs);
    pfSchedule();
    return true;
  };
  /** Called as each project's poll answers, and as its cycle ends: the portfolio's read, if it was waiting its turn, once no project's is under way. */
  function pfTurn() {
    if (!pf || !pf.turn || anyProjectPending() || pf.pending || !desk.running || !isVisible()) return;
    pf.turn = false;
    pfCycle();
  }
  /**
   * J23, changed after MD3: a read that has not answered when the next 5-minute read falls due counts as failed ("Can't
   * read your portfolio since HH:MM", from the time it was asked), and the next read is made as due; its late answer,
   * if any, is never applied.
   */
  function pfAbandon(gen) {
    if (!pf.pending || pf.gen !== gen) return;
    pf.gen++;
    pf.pending = false;
    pf.checking = false;
    pf.readAt = clock.now();
    pf.failure = { kind: 'other', reason: 'pending', since: pf.failure ? pf.failure.since : pf.askedAt };
    try {
      onChange();
    } catch {
      // as in cycle
    } finally {
      pfSchedule();
    }
  }
  async function pfCycle() {
    const now0 = clock.now();
    // AC89 (l): a read made for marks now due serves every mark due by now; it leaves the 5-minute cadence as it was.
    const due = pf.extraDue.filter((t) => t <= now0);
    const isExtra = due.length > 0 && pf.lastPollStart + PORTFOLIO_POLL_MS > now0;
    pf.extraDue = pf.extraDue.filter((t) => t > now0);
    pf.pending = true;
    const gen = ++pf.gen;
    pf.askedAt = now0;
    if (isExtra) pf.extraReads++;
    else pf.lastPollStart = now0;
    pf.polls++;
    if (pf.deadline != null) clock.clearTimeout(pf.deadline);
    pf.deadline = clock.setTimeout(() => { pf.deadline = null; pfAbandon(gen); }, Math.max(1, pf.lastPollStart + PORTFOLIO_POLL_MS - now0) || PORTFOLIO_POLL_MS);
    let outcome;
    try {
      const res = await call('/api/poll', { target: 'portfolio', head: pf.head, etags: pf.head ? { ...pf.etags } : {} });
      if (gen !== pf.gen) return; // abandoned as pending: its answer is not applied
      if (!res.ok) outcome = { ok: false, reason: res.reason || 'network' };
      else if (res.json.state === 'cant-read') outcome = { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter };
      else {
        const r = res.json;
        pf.etags = r.etags && typeof r.etags === 'object' ? r.etags : {};
        outcome = { ok: true };
        if (r.head && r.head.sha !== pf.head) {
          const tree = r.tree == null ? null : parseTree(r.tree);
          if (!tree || !tree.ok) {
            pf.etags = {};
            outcome = { ok: false, reason: 'github' };
          } else {
            pf.tree = tree.blobs;
            pf.truncated = tree.truncated;
            pf.head = r.head.sha;
            pf.headAt = r.head.committedAt || null;
          }
        }
        if (outcome.ok && pf.truncated) outcome = { ok: false, reason: 'too-many', keep: true };
        if (outcome.ok) {
          // At most one blob call a read (A3): what passes its 25 waits for the next read. The histories of the files
          // waiting there (each 2 of the 25) take the room its blobs leave; with none waiting nothing more is asked. As a
          // project's, they never hold this read back or fail it, but for a rate limit: they date the timeline's steps only.
          const need = pfMissing();
          const batch = need.slice(0, BLOB_BATCH);
          const shas = [...new Set(batch.map((x) => x.sha))];
          const waits = new Set(pfWaiting().map((x) => x.key));
          for (const k of [...pf.historyFailed.keys()]) if (!waits.has(k)) pf.historyFailed.delete(k);
          const hist = pfMissingHistory().slice(0, Math.floor((BLOB_BATCH - shas.length) / 2));
          if (batch.length || hist.length) {
            pf.blobCalls++;
            const b = await call('/api/blobs', { target: 'portfolio', blobs: shas, ...(hist.length ? { history: hist.map((x) => x.path) } : {}) });
            if (gen !== pf.gen) return;
            for (const { path, key } of hist) {
              const h = b.ok && b.json.history && Array.isArray(b.json.history[path]) ? parseHistory(b.json.history[path]) : null;
              if (h && h.ok && h.oldest && h.newest) {
                pf.historyFailed.delete(key);
                pfHist.set(key, { oldest: h.oldest.toISOString(), newest: h.newest.toISOString(), ...(h.oldestSha ? { oldestSha: h.oldestSha } : {}) });
              } else pf.historyFailed.set(key, { since: pf.historyFailed.has(key) ? pf.historyFailed.get(key).since : clock.now(), at: clock.now() });
            }
            if (!batch.length && !(b.ok && b.json.reason === 'rate-limit')) pfPersist();
            else if (!b.ok) outcome = { ok: false, reason: b.reason || 'network' };
            else if (b.json.state !== 'ok') outcome = { ok: false, reason: b.json.reason || 'github', retryAfter: b.json.retryAfter };
            else {
              for (const x of batch) {
                const text = b.json.blobs ? b.json.blobs[x.sha] : null;
                if (typeof text === 'string') pfCache.set(`${x.kind}:${x.sha}`, parsePortfolioRecord(x.kind, text));
              }
              pfPersist();
              if (pfMissing().length) outcome = { ok: false, pending: true };
            }
          }
        }
      }
    } catch {
      if (gen !== pf.gen) return;
      outcome = { ok: false, reason: 'page' };
    }
    if (pf.deadline != null) clock.clearTimeout(pf.deadline);
    pf.deadline = null;
    pf.readAt = clock.now();
    // A read that answers once a mark's read is due serves it: that mark is judged now (AC89 (l)), with no read more.
    pf.extraDue = pf.extraDue.filter((t) => t > pf.readAt);
    if (outcome.ok) {
      pf.lastSuccessAt = clock.now();
      pf.failure = null;
      pf.checking = false;
    } else if (outcome.pending) {
      pf.checking = true;
    } else {
      pf.checking = false;
      if (outcome.reason === 'rate-limit' && outcome.retryAfter) pf.retryUntil = clock.now() + outcome.retryAfter * 1000;
      // A 403 or 404 on its branch (the read token doesn't include it yet: Setup P1) is asked again only at
      // the next 5-minute read; any other failure is AC5's "Can't read your portfolio since HH:MM".
      pf.failure = { kind: outcome.reason === 'no-access' ? 'access' : 'other', reason: outcome.reason, since: pf.failure ? pf.failure.since : clock.now() };
    }
    pf.pending = false;
    try {
      onChange();
    } catch {
      // as in cycle: a failed render never changes what is read
    } finally {
      pfSchedule();
    }
  }

  /** Keep AC77's per-device record, pruned to the questions still open. */
  function persistAsking() {
    if (!store) return;
    const out = {};
    for (const st of states.values()) {
      const a = st.asking;
      const open = st.tree ? new Set([...st.tree.keys()].map(questionName).filter(Boolean)) : null;
      const keep = (n) => !open || open.has(n);
      out[st.project.name] = { recorded: Object.fromEntries([...a.recorded].filter(([n]) => keep(n))), ended: [...a.ended].filter(keep),
        here: [...a.hereInstead].filter(keep),
        seen: Object.fromEntries([...a.seen].filter(([p]) => !st.tree || st.tree.has(p))) };
    }
    try {
      store.setJSON(ASKING_KEY, out);
    } catch {
      // a failed write costs only this device's memory of the holds
    }
  }

  /** The project's open pull requests, as last read. */
  const pullsOf = (st) => parsePulls(st.pullRaws || []).pulls;

  /**
   * AC77, J20: what the device notes after a read: each open question first seen now; each question
   * whose answer an open pull request records, with that pull request's number (its hold ends then,
   * so that pull request closing unmerged leaves the question open); and each question whose hold a
   * closed pull request ended, found by the closed read (closed unmerged after the question was
   * raised) or by the single read of its recorded pull request (draft 7).
   */
  function noteAsking(st) {
    if (!st.tree) return;
    const a = st.asking;
    const now = clock.now();
    let changed = false;
    for (const path of st.tree.keys()) {
      if (questionName(path) && !a.seen.has(path)) {
        a.seen.set(path, now);
        changed = true;
      }
    }
    for (const [n, pr] of recordingAnswers(st.project, pullsOf(st), st.files)) {
      if (a.recorded.get(n) !== pr.number) {
        a.recorded.set(n, pr.number);
        changed = true;
      }
      if (a.ended.delete(n)) changed = true;
    }
    if (st.closed.state === 'done') {
      const history = historyFor(st);
      for (const c of st.closed.pulls) {
        const f = st.files.get(c.number);
        if (!f || f.headSha !== c.headSha) continue;
        for (const n of recordedAnswers(f.changes, st.project.model)) {
          const h = history.get(`questions/${n}.md`);
          const raised = h && h.oldest ? Date.parse(h.oldest) : NaN;
          if (!Number.isFinite(raised) || !(c.closedMs > raised)) continue;
          const r = a.recorded.get(n);
          if (r != null && r !== c.number) continue; // another pull request records it: that one decides
          if (r === c.number) a.recorded.delete(n);
          if (!a.ended.has(n)) a.ended.add(n);
          changed = true;
        }
      }
    }
    for (const [n, num] of [...a.recorded]) {
      const one = st.single.get(num);
      if (one && one.state === 'closed') {
        a.recorded.delete(n);
        a.ended.add(n);
        changed = true;
      }
    }
    // An entry whose question has left (answered or gone) is dropped, so the record stays pruned.
    const gone = (n) => !st.tree.has(`questions/${n}.md`);
    for (const n of [...a.recorded.keys()]) if (gone(n) && a.recorded.delete(n)) changed = true;
    for (const set of [a.ended, a.hereInstead]) for (const n of [...set]) if (gone(n) && set.delete(n)) changed = true;
    for (const p of [...a.seen.keys()]) if (!st.tree.has(p) && a.seen.delete(p)) changed = true;
    if (changed) persistAsking();
  }

  /** Each held question's raised time (ms), or NaN while its history read has not arrived. */
  function raisedTimes(st, held) {
    const history = historyFor(st);
    return held.map((q) => {
      const h = history.get(q.path);
      return h && h.oldest ? Date.parse(h.oldest) : NaN;
    });
  }

  /**
   * AC77 (draft 7, finding 2b): the recorded answers' pull requests to read by number now: the
   * question still open, its pull request gone from the open list, and no answer yet that settles it
   * (merged or closed); a failed or "still open" answer is read again at the next poll.
   */
  function singlesDue(st) {
    if (!st.tree) return [];
    const open = new Set(pullsOf(st).map((p) => p.number));
    const out = [];
    for (const [n, num] of st.asking.recorded) {
      if (!st.tree.has(`questions/${n}.md`) || open.has(num) || out.includes(num)) continue;
      const one = st.single.get(num);
      if (one && (one.state === 'merged' || one.state === 'closed' || one.poll === st.polls)) continue;
      out.push(num);
    }
    return out.slice(0, PRS_PER_CALL);
  }

  /** The held questions (AC77), from the model the page would draw now. */
  function heldQuestions(st) {
    try {
      return (desk.model(st.project.name).asking || []).filter((x) => x.state === 'held');
    } catch {
      return [];
    }
  }

  /**
   * The extra reads a blob call can carry now (J20, AC77's closed and single reads, J21): { files: [n],
   * closed: null | { since }, prs: [n], usage }. Each is optional: a failure never touches "read
   * successfully". The closed read is made only once every held question's raised time has arrived,
   * with the earliest as its limit (draft 7, finding 2a); while one is unread it waits.
   */
  /**
   * S-023 J1: the deployments reads a project's waiting runs need (deployDue's records): each waiting run's commit's
   * deployments, read again for a later attempt or, with none made since the attempt began, later; and the
   * statuses of each of those deployments made since the attempt began, read again later until one is
   * `waiting`, each such read again at most every 5 minutes (J20's retry wait). Only in a project whose deploys wait on
   * the owner (J4's deploys). At most 8 of each a call (api.js).
   */
  function deploysDue(st, cut = 8) {
    const d = (st.deploys = st.deploys || { shas: new Map(), statuses: new Map() });
    const deployments = [];
    const deploymentStatuses = [];
    const stale = (x) => clock.now() - x.at >= FILES_RETRY_MS;
    for (const raw of st.project.deploysNeedOwner === true ? st.checkRaws || [] : []) {
      let runs = [];
      try { runs = (JSON.parse(raw) || {}).workflow_runs || []; } catch { runs = []; }
      for (const r of runs) {
        if (!r || r.status !== 'waiting' || typeof r.head_sha !== 'string' || !/^[0-9a-f]{40}$/.test(r.head_sha)) continue;
        const since = Date.parse(r.run_started_at || r.created_at) || 0;
        const got = d.shas.get(r.head_sha);
        const made = got ? got.list.filter((x) => x && x.id != null && Date.parse(x.created_at) >= since) : [];
        // deployments made since the attempt began, each one's statuses read (none at all, for some) and none naming the
        // run: its own was made after the list was read (another run of the same commit made these), so it is read again
        const others = made.every((x) => { const s_ = d.statuses.get(String(x.id)); return s_ && !s_.list.some((y) => y && String(y.target_url).includes(`/actions/runs/${r.id}/`)); });
        if (!got || got.at < since || (others && stale(got))) {
          if (!deployments.includes(r.head_sha)) deployments.push(r.head_sha);
          continue;
        }
        for (const x of made) {
          const s_ = d.statuses.get(String(x.id));
          if (s_ && (!stale(s_) || s_.list.some((y) => y && y.state === 'waiting'))) continue;
          if (!deploymentStatuses.includes(String(x.id))) deploymentStatuses.push(String(x.id));
        }
      }
    }
    return { deployments: deployments.slice(0, cut), deploymentStatuses: deploymentStatuses.slice(0, cut) };
  }
  /**
   * S-034 AC4: the listed pull requests whose moves to ready are to be read now: one not read in this opening, or whose
   * `updated_at` moved since; a read GitHub refused is asked again only MOVES_RETRY_MS later. `st.moves` holds them:
   * number -> { at (the `updated_at` they were read at, undefined before any), list, refusedAt }.
   */
  function movesDue(st) {
    if (!opts.j11) return [];
    const held = (st.moves = st.moves || new Map());
    return pullsOf(st).filter((pr) => {
      if (!classifyPull(pr, st.project).flagged) return false;
      const m = held.get(pr.number);
      return !m || (m.at !== pr.updatedAt && (m.refusedAt == null || clock.now() - m.refusedAt >= MOVES_RETRY_MS));
    });
  }
  /**
   * Those moves, in a call of their own, never waited for, so that one GitHub is slow to give, or refuses, holds up
   * nothing else. It counts in the cycle's cap and leaves `keep` of it, so that a time never costs a row: it is asked for
   * once an opening's rows are in, else at the cycle's end, and where that had no room (`movesLate`) first in the next. The last moves read stay until the new are in; a call
   * that stopped before GitHub was asked is no refusal.
   */
  async function movesPhase(st, keep = 0) {
    if (st.movesOut) return;
    st.movesOut = true;
    try {
      for (let ok = true; ok;) {
        const pulls = movesDue(st).slice(0, MAX_MOVES_PRS);
        // while the page fills from a set, the calls that read what is newer than the set are kept for it
        if (!pulls.length || callsLeft(st) <= Math.max(keep, filling(st) && !(st.page.set && st.page.done()) ? NEWER_CALLS : 0)) return;
        st.blobCalls++;
        st.cycleBlobCalls = (st.cycleBlobCalls || 0) + 1;
        const res = await call('/api/blobs', { project: st.project.name, blobs: [], history: [], moves: pulls.map((pr) => pr.number) });
        const r = res.ok && res.json ? res.json : null;
        ok = Boolean(r) && r.state === 'ok';
        if (r && r.reason === 'rate-limit' && r.retryAfter) st.retryUntil = Math.max(st.retryUntil, clock.now() + r.retryAfter * 1000);
        for (const pr of pulls) {
          const a = r && r.moves ? r.moves[pr.number] : null;
          if (a && a.ok) st.moves.set(pr.number, { at: pr.updatedAt, list: a.moves, refusedAt: null });
          else if (a || ok) st.moves.set(pr.number, { ...st.moves.get(pr.number), refusedAt: clock.now() });
        }
        // a refused read changes nothing on the screen
        if (pulls.some((pr) => (st.moves.get(pr.number) || {}).at === pr.updatedAt)) desk.redraw();
      }
    } finally {
      st.movesOut = false;
    }
  }
  /** A project's pull requests' moves as read in this opening, by number (tl-waiting.js `pullEvents`); one not read is left out. */
  desk.movesOf = (name) => {
    const st = states.get(name);
    return Object.fromEntries([...((st && st.moves) || [])].filter(([, m]) => m.list).map(([n, m]) => [n, m.list]));
  };
  /** The deployments reads not answered that no waiting run needs any more are forgotten: a later run's are its own (S-023 AC3). */
  function forgetDeploys(st) {
    const failed = st.deploys && st.deploys.failed;
    if (!failed || !failed.size) return;
    const due = deploysDue(st, Infinity);
    for (const k of [...failed.keys()]) if (!due.deployments.includes(k) && !due.deploymentStatuses.includes(k)) failed.delete(k);
  }
  /** S-023 J1: a project's deployments and their statuses as read in this opening (tl-waiting.js deployDue's input). */
  desk.deploymentsOf = (name) => {
    const st = states.get(name);
    const d = (st && st.deploys) || { shas: new Map(), statuses: new Map() };
    // since when a read a waiting run needs has not been answered (S-023 AC3: AC16's can't-read state), or null
    const due = d.failed && d.failed.size ? deploysDue(st, Infinity) : { deployments: [], deploymentStatuses: [] };
    const failed = [...due.deployments, ...due.deploymentStatuses].filter((k) => d.failed.has(k)).map((k) => d.failed.get(k));
    return { failedAt: failed.length ? Math.min(...failed) : null, deployments: [...d.shas.values()].flatMap((x) => x.list),
      deploymentStatuses: Object.fromEntries([...d.statuses].map(([k, v]) => [k, v.list])),
      more: new Set([...d.shas, ...d.statuses].filter(([, v]) => v.more).map(([k]) => k)) };
  };

  // ---------------------------------------------------------------------------
  // S-025 (AC1 to AC4) and S-026 AC1: the project's page's own reads (createPageReader, below), read once the page is shown
  // in this opening, kept on the device (opts.pageStore) and sized to the room above the raised floor.
  const newReader = () => createPageReader({ classOf: pageFileClass, now: () => clock.now() });
  const pageOf_ = (st) => {
    if (!st.page) {
      st.page = newReader();
      st.pageActive = { runs: {}, etags: {}, at: null, failed: false, newest: false };
    }
    return st.page;
  };
  /** The kept read of each project, loaded once at the opening (a store that can't be read is a first open). */
  function loadPage(st) {
    if (st.pageLoad) return st.pageLoad;
    const reader = pageOf_(st);
    // L-0093 (B2): a held time moves only when a read in this opening changes the drawn list, so the version it is held
    // at starts as the restored read's
    // AC4: the kept read is under its form's store name; an older form's is deleted, never restored
    st.pageLoad = Promise.resolve().then(() => {
      if (!pageStore) return null;
      if (pageStore.remove) for (const old of oldPageStoreNames(st.project.name)) { try { Promise.resolve(pageStore.remove(old)).catch(() => {}); } catch { /* nothing kept to delete */ } }
      return pageStore.load(pageStoreName(st.project.name));
    }).then((k) => {
      if (k && reader.restore(k)) st.pageAsOfVersion = reader.version;
      // S-027 AC7: a first part kept when the page was closed before the second
      if (k && k.first && k.first.set && usable(k.first.value)) st.keptFirst = { ...k.first.set, value: k.first.value };
    }, () => {}).then(() => { st.pageLoaded = true; if (homeLists) homeLists.turn(); });
    return st.pageLoad;
  }
  /**
   * S-047 AC2: the project's file list as this phone keeps it (st.keptTree), looked for once an opening. It is waited for
   * TREE_WAIT_MS at most, and does nothing by itself: a check sends its commit, and applyPoll uses it where main still stands there.
   */
  function loadTree(st) {
    if (!pageStore || !pageStore.loadTree) return null;
    return (st.treeLoad ||= new Promise((done) => {
      const timer = clock.setTimeout(done, TREE_WAIT_MS);
      Promise.resolve().then(() => pageStore.loadTree(st.project.name)).then((v) => { if (!st.head) st.keptTree = treeFromKept(v); }).catch(() => {})
        .then(() => { clock.clearTimeout(timer); done(); });
    }));
  }
  /** Keeps the file list just read, in the place of the one before it. */
  function keepTree(st) {
    if (!pageStore || !pageStore.saveTree) return;
    const v = treeToKeep({ commit: st.head, at: st.headAt, blobs: st.tree, truncated: st.partialTree });
    if (v) Promise.resolve(pageStore.saveTree(st.project.name, v)).catch(() => {});
  }
  /** Keeps the page's read on the device: when it is whole, and at most every PAGE_SAVE_MS while it is being read. */
  function savePage(st, force = false) {
    const reader = st.page;
    const first = setAsk(st).first;
    if (!pageStore || !reader || !(reader.pinned || first)) return;
    if (setAsk(st).head) return; // S-032 AC6: while only a list's head is drawn, nothing is kept: the next opening asks for the list as this one did
    const whole = reader.done();
    // S-027: the second part is megabytes, and the first is kept already: it is written once the list is confirmed, on
    // the page's hiding (keepPages), or after SET_SAVE_MS
    if (!force && reader.set && !reader.set.sure && !reader.restored && clock.now() - (st.setAt || 0) < SET_SAVE_MS) return;
    if (!force && reader.version === st.pageSavedVersion && reader.built === st.pageSavedBuilt) return;
    if (!force && !whole && st.pageSavedAt != null && clock.now() - st.pageSavedAt < PAGE_SAVE_MS) return;
    // AC11: the kept read's time is the as-of time of the read it holds (the last finished read it was confirmed at).
    // L-0093 (B2): a restored read keeps its own time until this opening has read the list whole; it is never moved to
    // this opening's desk read. L-0093 (B3): a read never whole names no list, so it gives no time
    // S-027: a read never whole before, finished in this opening and kept before the next check, takes its newest
    // commit's time, at which its list was true for certain: with none it would not count as a list at the next (keptWhole)
    const head = whole && reader.restored && reader.keptAt == null ? reader.state.commits.get(reader.cur) : null;
    const at = st.pageAsOf != null ? st.pageAsOf : head ? Date.parse(head.commit?.committer?.date) || null : reader.restored || !whole ? null : st.lastSuccessAt;
    if (at != null) reader.setKeptAt(at);
    st.pageSavedVersion = reader.version;
    st.pageSavedBuilt = reader.built;
    st.pageSavedAt = clock.now();
    try {
      const kept = first ? { ...(reader.keep() || { v: PAGE_STORE_VERSION }), first: { set: { ...idOf(first), ...(first.cut ? { cut: true } : {}) }, value: first.value } } : reader.keep();
      Promise.resolve(pageStore.save(pageStoreName(st.project.name), kept)).catch(() => {});
    } catch {
      // a store that refuses writes keeps nothing: the next opening reads as a first open
    }
  }
  desk.keepPages = () => { if (unwritten) persist(); for (const st of states.values()) savePage(st, true); };
  /** Whether the page reads now: shown in this opening, or a missing card's status file needs the commit list (S-023 AC2). */
  // S-025 AC6: a whole read (a kept one at a later open) still reads until this opening's first branches round has
  // answered to its last page, since the list is not read before then. AC4, AC7, AC2: once it has, a page shown in this
  // opening goes on reading its branches on their own round, at most once each BRANCH_ROUND_MS (the reader's
  // `branchesDue`), so a branch pushed or merged in this opening is placed; a page not shown in this opening makes no
  // round. Piece 15: a page left (desk.leavePage) is no longer wanted: it makes no later round and asks no runs at work,
  // but the reads it began go on until its list is whole and its first branches round has answered (`pageLeft`), so a
  // page opened again draws a whole list
  const pageReading = (st) => Boolean(st.head && st.page && st.page.pinned && (st.pageWanted || st.pageLeft || cardsNeedMain(st))
    && (!waitsForSet(st) || cardsNeedMain(st))
    && (!(st.page.done() && st.page.branchesChecked) || (st.pageWanted && st.page.branchesDue)));
  /** A status file one commit ever touched whose oldest commit's place on main is not read yet (S-023 AC2; Reviewer N4). */
  function cardsNeedMain(st) {
    const r = st.page;
    if (!r || (r.state.list.done && !r.state.compares.length)) return false;
    // (or a missing card's own history is read, `st.cards`: the main line says when each of its commits reached main)
    if (st.cards && st.cards.size) return true;
    return [...historyFor(st)].some(([path, h]) => /^status\//.test(path) && h && h.oldestSha && h.oldest === h.newest);
  }

  // ---------- when a waiting step's file reached main (S-023 AC1) ----------
  // A step that waits on the owner is due at the main-line commit that brought its file. A file's history names the commit
  // that added it, a branch's where a merge brought it; main's newest commits say which merge. Home reads those itself,
  // apart from the project page's own read: from main's newest page back to the step's commit, at the head that has the
  // step, held in memory only. So nothing is read for pushes that bring no step, and the device keeps no part of a list.
  // What is found is kept with the file's history (`main`: { at, sha }), so it is worked out once a device.
  /** The waiting steps' files whose main-line commit their own entry still needs, by the waiting list's own rule: [{ path, h }]. */
  function unplaced(st) {
    if (!opts.j11 || !st.tree || !st.treeGot) return [];
    const m = st.toPlace;
    if (m && m.tree === st.tree && m.reads === readsAt && m.checks === st.checksRead && clock.now() - m.at < 1000) return m.list.filter((x) => !x.h.main);
    const list = [];
    const history = historyFor(st);
    const waits = [...history].filter(([path, h]) => /^(queue|questions|decisions)\//.test(path) && st.tree.has(path) && h && h.oldestSha && !h.main);
    if (waits.length) {
      for (const [path, h] of waits) history.set(path, { ...h, main: null });
      const ctx = { records: recordsFor(st), history, tree: st.tree };
      let steps = [];
      try {
        // which hold card is the newest, and whether it is cleared, is known only with every one's history and the checks
        const holds = st.checksRead && !newestHold(st.tree, history).unknown.length;
        steps = [...entriesOfModel(st.project.repo, desk.model(st.project.name), ctx).filter((e) => e.kind !== 'hold' || holds),
          ...questionEntries(st.project.repo, [...st.tree.keys()], ctx)];
      } catch {
        // records the read model can't take: nothing of them is drawn
      }
      const needs = new Set(steps.flatMap((e) => e.needs || []));
      for (const [path, h] of waits) if (needs.has(broughtNeed(h.oldestSha))) list.push({ path, h: historyCache.get(`${st.project.name}:${path}`) });
    }
    st.toPlace = { tree: st.tree, reads: readsAt, checks: st.checksRead, at: clock.now(), list };
    return list;
  }
  /** The files whose steps main dates as soon as its tree is read: the open questions and gate cards. */
  const datedByMain = (st) => (opts.j11 && st.tree ? [...openQuestionNames(st.tree.keys()), ...openCards(st.tree).filter((c) => !DECISION_GATES.includes(c.gate))].map((x) => x.path) : []);
  /**
   * The commit that added the file main holds today, or null while it is still to be asked: a file touched more than once
   * may have left main and come back, so each later commit is asked whether it added it (its comparison with its parent).
   */
  function adderOf(h) {
    for (const t of h.touched || []) {
      if (t.added == null) return null;
      if (t.added) return t.sha;
    }
    return h.oldestSha;
  }
  function placeWaits(st) {
    for (const { h } of unplaced(st)) {
      const sha = adderOf(h);
      const pg = st.page;
      const l = st.line;
      const m = !sha ? null : pg && pg.pinned && pg.state.commits.has(sha) && pg.placed(sha) ? broughtBy(pg.state.commits, pg.cur, sha)
        : l && l.commits.has(sha) ? broughtBy(l.commits, l.head, sha) : null;
      if (m) h.main = { at: new Date(m.at).toISOString(), sha: m.sha };
    }
  }
  /**
   * S-025 AC3: the pages of main's commits (`{sha}:{n}`) that failed in this cycle, for these reads or for the project's
   * page: one failure counts for both, and neither asks again before the next cycle.
   */
  function listFails(st) {
    if (!st.listFails || st.listFails.cycle !== st.polls) st.listFails = { cycle: st.polls, pages: new Set() };
    return st.listFails.pages;
  }
  const listKey = (sha, n) => `list:${sha}:${n}`;
  /** Counts a cycle in which main's commits could not be read for these waits. */
  const lineFailed = (st, l) => Object.assign(l, { n: l.n + 1, first: l.first == null ? clock.now() : l.first, cycle: st.polls });
  /** What to ask for to place them, at most `left`: `early`, main's newest page beside the files' histories. */
  function mainReads(st, left, early = false) {
    const waits = unplaced(st);
    if (!waits.length && !early) st.line = null; // nothing waits to be placed: what was read is let go
    if (!(left > 0) || !(waits.length || early) || (st.line && st.line.cycle === st.polls)) return [];
    const shas = waits.map((x) => adderOf(x.h)).filter(Boolean);
    // a comparison the page is about to read says it too
    const pg = st.page;
    const soon = pageReading(st) && !waitsForSet(st) && pg.state.list.done && pg.state.compares.length === 1 && !pg.failing;
    if (!st.line || (st.line.head !== st.head && shas.some((x) => !st.line.wants.has(x)))) st.line = { head: st.head, wants: new Set(), commits: new Map(), got: 0, last: null, n: 0, first: null, cycle: null, ...(st.line ? { n: st.line.n, first: st.line.first } : {}) };
    const l = st.line;
    for (const x of shas) l.wants.add(x);
    const out = [];
    for (const { h } of waits) for (const t of adderOf(h) ? [] : h.touched) if (t.added == null) out.push({ k: 'compare', base: t.parent, head: t.sha, page: 1 });
    // the newest page, which holds what came of late; a commit further back, then six pages a call (twelve while the page fills), so the first minute's
    // calls reach it
    if ((shas.some((x) => !l.commits.has(x)) || (early && !l.got)) && !soon) {
      const to = l.got ? Math.min(l.got + listAtOnce(st), l.last) : 1;
      if (listFails(st).has(listKey(l.head, l.got + 1))) { lineFailed(st, l); return []; }
      for (let n = l.got + 1; n <= to; n++) out.push({ k: 'list', sha: l.head, page: n });
    }
    const R = room({ st, need: missing(st) });
    const units = Math.min(left, R === Infinity ? left : Math.floor(R));
    if (out.length && units < 1) { noteWait(); return []; }
    return out.slice(0, Math.max(0, units));
  }
  /** Their answers. One missing is one the call stopped before, for another read's failure: it is asked for again, alone. */
  function applyMain(st, items, answers) {
    const l = st.line;
    let ok = true;
    items.forEach((it, i) => {
      const a = answers && answers[i];
      if (!a) return;
      if (a.ok !== true) { ok = false; if (it.k === 'list') listFails(st).add(listKey(it.sha, it.page)); return; }
      if (it.k === 'compare') {
        for (const { path, h } of unplaced(st)) for (const t of h.touched || []) if (t.sha === it.head) t.added = (a.files || []).some((f) => f && f.filename === path && (f.status === 'added' || f.status === 'renamed'));
        return;
      }
      if (!l || l.head !== it.sha || it.page !== l.got + 1) return;
      for (const c of a.commits || []) if (c && c.sha) l.commits.set(c.sha, c);
      l.got = it.page;
      l.last = Math.max(l.last || 1, a.last || 1, it.page);
      // the page's own read at the same head asks for none of it again
      const pg = st.page;
      if (pg && pg.pinned && pg.state.list.sha === it.sha && !pg.state.list.done && !pg.state.list.got.has(it.page)) pg.apply([it], [a], st.polls);
    });
    if (l && (!ok || (answers || []).some(Boolean))) { if (ok) Object.assign(l, { n: 0, first: null }); else lineFailed(st, l); }
    placeWaits(st);
  }

  // ---------- the ready-made list (S-027) ----------
  // st.ask: this project's asking for a set (readyset.js); st.page.set: the set the page's read came from, once its second
  // part is in; st.firstBuilt: the first part's list while the second is still to come; st.gen: counts the lists taken away
  // or replaced; st.headBuilt: a first part's head, drawn while the rest of it comes (S-032); st.filled: the page has caught up with main since it was shown; st.log: its line in the device's log.
  const isOnline = opts.isOnline || (() => true);
  const painted = opts.painted || ((f) => f()); // calls `f` once what is being drawn is on the screen: the log's times are what the owner sees
  const NO_ASK = Object.freeze({ head: null, first: null, fallback: false });
  const setAsk = (st) => (st.ask ? st.ask.z : NO_ASK);
  const idOf = (x) => ({ commit: x.commit, version: x.version, run: x.run, at: x.at });
  const setOf = (st) => setAsk(st).first || (st.page && st.page.set) || null;
  /** S-038: the set compared with main before all its records are here: the one whose list is drawn, or its head once its new records are in. */
  const nearOf = (st) => setAsk(st).first || (st.early && setAsk(st).head) || null;
  /** Either: the set whose page this is, its list still coming where its head and its new records are in (S-037 AC2). */
  const anySet = (st) => nearOf(st) || setOf(st);
  const ofMain = (x) => x.k === 'list' || x.k === 'compare';
  const usable = (v) => Boolean(v && typeof v === 'object' && v.store === PAGE_STORE_VERSION && v.built && v.built.value && (opts.builtForm == null || v.built.form === opts.builtForm));
  /** Whether the page's own reading of every record waits: a set may still come, or is only half here. */
  const waitsForSet = (st) => { const z = setAsk(st); return Boolean(z.on && !z.over && (z.first || !z.fallback)); };
  /**
   * Whether the read kept on the device was whole once: only then is it a list, however much is newer since. A read closed
   * part-way holds every commit but few of its records' times, and its kept time is null (savePage, L-0093 (B3)): it is
   * never drawn, and only goes on where no ready-made list is to be had.
   * The same holds of a read this opening made itself, once it was whole (`pageAsOf`): its list stays while a later commit is read.
   * Not covered: main rewritten under a list of the device's own. One kept from an earlier opening loses its rows' times until it is
   * read again; one drawn in this opening stays as it was, the old main's, under "checking" until everything is read again.
   */
  const keptWhole = (st) => Boolean(st.page.drawable() && ((st.page.restored && st.page.keptAt != null) || st.pageAsOf != null));
  /**
   * Whether that list gave up on a file (`short`): the ready-made one is asked for, and it is drawn only once there is no
   * connection, or none is to be had; drawn, it stays until the ready-made one takes its place (`st.shortDrawn`). One from a ready-made list counts whatever it gave up on since, so a file
   * GitHub can never give does not have that list read again at every opening.
   */
  // so does one from a set of another version, or one the desk before S-036 has since kept without what only a set gives (S-036)
  const keptShort = (st) => Boolean(opts.ready && (st.page.set ? st.page.set.version !== READY_VERSION || st.page.lacking : st.page.short) && st.pageAsOf == null);
  const mayDraw = (st) => keptWhole(st) && (!keptShort(st) || setAsk(st).fallback || setAsk(st).failed || st.shortDrawn || !isOnline());
  /** Whether the device holds a list of the project it may use (AC4: it asks for no first part). */
  const holdsList = (st) => !keptShort(st) && (st.page.done() || (keptWhole(st) && Boolean(st.page.built)));

  // AC4: what waits for a first part that is coming
  let wakers = [];
  const wake = () => { const w = wakers; wakers = []; for (const f of w) f(); };
  // the project early.js asks a first part of, until its page is drawn: the first check may come before that
  let early = (opts.ready && opts.ready.early) || null;
  async function held() {
    if (early) {
      const { repo, kept } = early;
      const st = [...states.values()].find((x) => x.project.repo === repo);
      if (st && !(await kept)) {
        for (let b; !st.pageWanted && isVisible() && (b = opts.ready.begun(repo)) && clock.now() - (b.last || b.at) < HOLD_MS;) await new Promise((k) => { wakers.push(k); clock.setTimeout(k, 50); });
      }
      early = null;
    }
    for (const st of states.values()) if (st.pageWanted && st.setOpen) await st.setOpen;
    while ([...states.values()].some((st) => st.pageWanted && st.ask && st.ask.holds)) await new Promise((k) => { wakers.push(k); });
  }

  // AC8: the blob calls of the last 60 seconds, by project. Each counts from its answer, not from when it was sent: the
  // server may see it any time between the two, and it is the server that is held to 60 seconds.
  const callsMade = new Map();
  function noteCall(name) {
    const c = { at: Infinity };
    if (!callsMade.has(name)) callsMade.set(name, []);
    callsMade.get(name).push(c);
    return c;
  }
  const lately = (name) => {
    const from = clock.now() - FILL_WINDOW_MS;
    const held = (callsMade.get(name) || []).filter((c) => c.at > from);
    callsMade.set(name, held);
    return held.map((c) => c.at);
  };
  /** Whether a project's page is shown and filling from a set: until it has caught up with main, once each time it is shown. */
  const filling = (st) => Boolean(opts.ready && st.pageWanted && isVisible() && anySet(st) && !st.filled);
  /** How many more blob calls the project may make now: today's 6 a cycle, or 12 in any 60 seconds while its page fills. */
  function callsLeft(st) {
    const today = MAX_BLOB_CALLS_PER_CYCLE - (st.cycleBlobCalls || 0);
    if (!opts.ready) return today;
    const mine = FILL_CALLS - lately(st.project.name).length;
    // a page just filled: its next cycle's calls count with those that filled it
    if (![...states.values()].some(filling)) return anySet(st) ? Math.max(0, Math.min(today, mine)) : today;
    const all = ALL_CALLS - [...states.keys()].reduce((n, name) => n + lately(name).length, 0);
    return Math.max(0, Math.min(all, filling(st) ? mine : today));
  }

  // AC3: how the connection stands, for a page being read
  const net = { out: 0, since: null, timer: null };
  function noteSent() {
    net.out += 1;
    if (net.since == null) net.since = clock.now();
    armNet();
  }
  function noteAnswer(came) {
    net.out -= 1;
    if (came) heard();
  }
  /** Something of an answer came. */
  function heard() {
    const was = netState();
    net.since = net.out > 0 ? clock.now() : null;
    armNet();
    if (was === 'slow') desk.redraw();
  }
  function armNet() {
    if (!opts.ready || net.timer != null || net.since == null) return;
    net.timer = clock.setTimeout(() => {
      net.timer = null;
      if (netState() === 'slow') desk.redraw();
      else armNet();
    }, Math.max(1, net.since + SLOW_MS - clock.now()));
  }
  const netState = () => (!opts.ready ? null : !isOnline() ? 'offline' : net.since != null && clock.now() - net.since >= SLOW_MS ? 'slow' : null);
  /** The connection came back or went (the browser's own word). */
  desk.onlineChanged = () => {
    for (const st of states.values()) if (st.ask) st.ask.turn();
    if (small) small.turn();
    if (homeLists) homeLists.turn();
    desk.redraw();
  };

  // S-036 AC5, J4: the small files of checks and deploys, of the projects that have a ready-made list
  const small = opts.small ? createSmallFiles({ ask: opts.small, clock, store, pageStore, online: isOnline, changed: () => desk.redraw(),
    projects: config.projects.filter((p) => p.model !== 'none').map((p) => ({ name: p.name, repo: p.repo })),
    // only once what waits on the owner is in
    ready: (name) => { const st = states.get(name); return desk.running === true && st.pageWanted === true && isVisible() && st.lastSuccessAt != null; },
    stopped: (repo) => (stop.state === 'read' && stop.record ? stop.record.stopped.includes(repo) : null) }) : null;
  /** { value, first, state } of a project's small file (smallask.js), or null where there is none to be had. */
  desk.smallOf = (name) => (small ? small.of(name) : null);

  // S-036 AC7: the first file of each project's ready-made list, for home
  const homeLists = opts.ready ? createHomeLists({ ask: opts.ready, clock, store, pageStore, online: isOnline, visible: isVisible, usable, changed: () => { readStop(); desk.redraw(); },
    projects: config.projects.filter((p) => p.model !== 'none').map((p) => ({ name: p.name, repo: p.repo })),
    held: (name) => { const st = states.get(name); if (!st || !st.pageLoaded || (st.ask && st.ask.listOnWay)) return undefined; const first = setAsk(st).first; return first ? Date.parse(first.at) : holdsList(st) ? st.pageAsOf ?? st.page.keptAt ?? clock.now() : st.keptFirst ? Date.parse(st.keptFirst.at) : null; },
    withdrawn: (name, id) => withdrawn(states.get(name), id) }) : null;
  /** Home is drawn with what waits on the owner in, or it is left; asked after the drawing under way. */
  desk.homeShown = (is) => { if (homeLists) clock.setTimeout(() => homeLists.show(is), 0); };
  /** { list, checking } of a project for home's strip and calm line (homeask.js), or null where it has no ready-made list. */
  desk.homeList = (name) => {
    const h = homeLists ? homeLists.of(name) : null;
    const first = h && !h.list ? states.get(name).keptFirst : null;
    return h && { list: h.list || first || null, checking: h.checking && !first };
  };

  // AC9: the stop record, on Service-Desk's main, read as its poll's tree names it: once for each text in an opening
  const stop = { sha: null, state: 'unread', record: null, polls: null, rode: null, asking: false };
  const stopHome = () => [...states.values()].find((x) => x.project.repo === STOP_REPO) || null;
  function stopState() {
    const home = stopHome();
    if (!home || (!home.tree && home.failure)) return 'cant';
    return stop.state === 'read' && stop.record ? 'read' : stop.state === 'unread' ? 'unread' : 'cant';
  }
  /** The stop record's fingerprint where it is to be read now, else null. */
  function stopDue() {
    const home = stopHome();
    if (!opts.ready || !home || !home.tree || stop.asking) return null;
    const e = home.tree.get(STOP_PATH);
    const sha = e ? e.sha : null;
    if (!sha) { Object.assign(stop, { sha: null, state: 'missing', record: null }); return null; }
    if (stop.sha !== sha) Object.assign(stop, { sha, state: 'unread', polls: null });
    return stop.state === 'read' || stop.polls === home.polls || clock.now() < home.retryUntil ? null : sha;
  }
  /** Reads it in a call of its own, where no call of Service-Desk's has brought it: once a ready-made list is held, or in the call the first reads of an opening `kept` for it. */
  async function readStop(kept = false) {
    const home = stopHome();
    const sha = kept || [...states.values()].some(anySet) || (small && small.holds()) || (homeLists && homeLists.holds()) ? stopDue() : null;
    if (!sha || callsLeft(home) <= 0) return;
    Object.assign(stop, { asking: true, polls: home.polls });
    home.cycleBlobCalls = (home.cycleBlobCalls || 0) + 1;
    let text = null;
    try {
      const res = await call('/api/blobs', { project: home.project.name, blobs: [sha], history: [] });
      text = res.ok && res.json && res.json.blobs ? res.json.blobs[sha] : null;
    } finally {
      stop.asking = false;
    }
    takeStop(sha, text);
  }
  function takeStop(sha, text) {
    if (stop.sha !== sha) return;
    // read and not in its form, it is not read again until it changes; not had, it is asked for at the next check
    if (typeof text === 'string') Object.assign(stop, { state: 'read', record: stopRecordOf(text) });
    else stop.state = 'failed';
    obeyStop();
    if (small) small.turn();
    for (const st of states.values()) asOfNow(st);
    desk.redraw();
  }
  const withdrawn = (st, id) => Boolean(stop.record && isWithdrawn(stop.record, { project: st.project.repo, version: id.version, commit: id.commit }));
  /** Every list whose set the record withdraws goes, with all that was read on top of it; a list's head too. */
  function obeyStop() {
    if (homeLists) homeLists.obey();
    for (const st of states.values()) {
      if (setAsk(st).head && withdrawn(st, setAsk(st).head)) st.ask.refuseHead('withdrawn');
      const id = setOf(st);
      if (id && withdrawn(st, id)) askOf(st).refuse('withdrawn', { ...idOf(id), cut: id.cut });
    }
  }
  /** Whether a list from a set may lose its grey: its records match main's tree, and the record as main holds it is read and allows it; one confirmed in this opening stays so. */
  const setSure = (st) => {
    const id = st.page.set;
    if (!id) return true;
    if (!id.tree || st.page.refused) return false;
    return st.sureOf === id.commit || (pullsIn(st) && stop.state === 'read' && stop.record != null && !stop.record.stopped.includes(st.project.repo) && !withdrawn(st, id));
  };

  /** Whether a list's head may be drawn (S-032 AC5): the stop record, as read so far, allows its set, this desk draws its form, and no list the device holds is on the page. */
  const headAllowed = (st, id, h) => !withdrawn(st, id) && !(stop.record && stop.record.stopped.includes(st.project.repo))
    && (opts.builtForm == null || h.built.form === opts.builtForm) && !st.page.done() && !mayDraw(st);

  function askOf(st) {
    if (!st.ask) {
      st.ask = createReadySet({ repo: st.project.repo, clock, shown: () => st.pageWanted === true && isVisible(), online: isOnline, usable,
        withdrawn: (id) => withdrawn(st, id),
        headAllowed: (id, h) => headAllowed(st, id, h),
        yields: () => Boolean(st.early && !st.early.over && !st.early.at && st.head && st.treeGot && !(st.opening && st.opening.commit === st.early.commit && st.opening.all.length)),
        noSets: () => Boolean(stop.record && stop.record.withdrawn.some((w) => w.project === st.project.repo && w.version === READY_VERSION && w.commit === 'all')),
        ask: opts.ready && Object.assign(async (q) => {
          const on = homeLists && homeLists.join(st.project.name, q); // S-036 J3: home asked for it already
          if (on) return on;
          noteSent();
          let r = { lost: true };
          try { r = await opts.ready({ ...q, onBytes: () => { q.onBytes(); heard(); } }); } finally { noteAnswer(!r.lost || q.signal.aborted); } // one the page let go says nothing of the connection
          return r;
        }, { begun: opts.ready.begun, plain: opts.ready.plain, whole: opts.ready.whole }),
        change: (what) => setChanged(st, what) });
    }
    return st.ask;
  }
  /** A project's page is shown: a device holding a list of it asks for nothing; any other asks for a first part (AC4). */
  function openSet(st) {
    if (!opts.ready || st.project.model === 'none') return; // its page is read straight from GitHub (S-036 AC7)
    const from = desk.running || opts.startedAt == null ? clock.now() : opts.startedAt;
    st.setOpen = loadPage(st).then(async () => {
      const own = homeLists && !st.keptFirst && !holdsList(st) ? await homeLists.kept(st.project.name) : null;
      if (!st.pageWanted) return;
      const kept = st.keptFirst || own || null;
      st.keptFirst = null;
      if (holdsList(st) && !kept) return;
      if (!st.log && !kept) st.log = { from, at: null, rows: null, sure: null, set: null };
      askOf(st).begin(kept);
    }).catch(() => {});
  }
  /** A first part's list, or its head's, as the page reads it: its plans with intake/later-work.md, and its turns. */
  const builtOf = ({ built, later, turns }) => ({ ...built, value: { ...built.value, plans: { ...built.value.plans, ...(typeof later === 'string' ? { 'intake/later-work.md': later } : {}) } }, turns });
  function setChanged(st, what) {
    if (what === 'free') { wake(); return; }
    if (what === 'failing') { desk.redraw(); return; }
    if (what === 'head') {
      const { value: h, commit } = st.ask.z.head;
      const b = builtOf(h);
      Object.assign(st, { headBuilt: { ...b, key: 'head', value: { ...b.value, facts: h.facts } }, gen: (st.gen || 0) + 1, shortDrawn: false });
      if (st.log) st.log.set = commit;
    } else if (what === 'headless') {
      // its rows go; nothing was kept of it, and nothing read on top of it
      endEarly(st, true);
      Object.assign(st, { headBuilt: null, gen: (st.gen || 0) + 1 });
      if (st.log) Object.assign(st.log, { rows: null, sure: null, set: null });
    } else if (what === 'first') {
      // another list took its place, its own records gone: what was checked of it says nothing of this one
      if (st.early && st.early.commit !== st.ask.z.first.commit) endEarly(st, true);
      st.firstBuilt = builtOf(st.ask.z.first.value);
      st.headBuilt = null;
      st.gen = (st.gen || 0) + 1;
      st.shortDrawn = false;
      st.filled = false;
      if (st.log) st.log.set = st.ask.z.first.commit;
      painted(() => { if (setAsk(st).first) savePage(st, true); });
      startEarly(st);
      obeyStop();
      readStop();
    } else if (what === 'new') {
      startEarly(st);
    } else if (what === 'second') {
      const { first, fresh } = st.ask.z;
      let { second } = st.ask.z;
      if (second.cut) { if (st.log) st.log.cut = first.commit; try { second = joinReads(fresh, second); } catch { st.ask.refuse('its records are not in their form'); return; } }
      endEarly(st);
      const reader = newReader();
      if (!reader.restore(keptReadOf(second, st.firstBuilt))) { st.ask.refuse('its records are not in their form'); return; }
      reader.fromSet(idOf(first), st.page.state);
      // the device's own read, begun and not ended, waits in memory until the set is confirmed: refused, it goes on (AC5)
      if (!st.page.set) st.ownRead = st.page.pinned ? st.page : null;
      Object.assign(st, { page: reader, pageAsOf: null, pageAsOfVersion: reader.version, firstBuilt: null });
      st.ask.end();
      st.setAt = clock.now();
      st.setPulls = reader.pulls ? reader.pulls.list : null; // as the set has them, to tell what has moved since
      seedPulls(st);
      if (st.head && st.treeGot) reader.head(st.head);
      takeOpening(st);
      if (st.page !== reader) return; // main no longer holds its commit, or not those records
      // a check under way goes on to it once what waits on the owner is read (AC4)
      if (!st.pending) moreFill(st); else if (desk.countIn(st.project.name)) comparePhase(st);
    } else if (what === 'dropped') {
      // its rows go, and all that was read on top of them
      endEarly(st, true);
      Object.assign(st, { firstBuilt: null, gen: (st.gen || 0) + 1, pageAsOf: null, pageAsOfVersion: null, pageSavedVersion: null, sureOf: null });
      if (st.page.set) st.page = st.ownRead || newReader();
      st.ownRead = null;
      if (st.log) Object.assign(st.log, { rows: null, sure: null, set: null });
      try { if (pageStore && pageStore.remove) Promise.resolve(pageStore.remove(pageStoreName(st.project.name))).catch(() => {}); } catch { /* nothing kept to delete */ }
      savePage(st, true); // the device's own read, where it had begun one
    } else if (what === 'fallback') {
      if (st.head && st.treeGot) st.page.head(st.head);
      moreFill(st);
    }
    desk.redraw();
  }
  /** After a call that carried reads of the page's: a set found wrong is refused; today's reading done, no set is asked for. */
  function afterPage(st, reader) {
    if (st.page !== reader) return;
    greyEarly(st);
    if (reader.refused) askOf(st).refuse(reader.refused, idOf(reader.set));
    else if (!reader.set && st.ask && !setAsk(st).first && reader.done() && reader.checked) {
      if (st.headBuilt) Object.assign(st, { headBuilt: null, gen: (st.gen || 0) + 1 });
      st.ask.end();
    }
    else if (unsure(st) && reader.done() && reader.branchesChecked) desk.redraw(); // the list with what is newer is made now, not at the cycle's end
  }
  /** A list from a set, confirmed between two checks: true as of the newest check, whose head it was read to. */
  function asOfNow(st) {
    if (!st.page || !st.page.set || st.pageAsOf != null || !st.pollOk || !st.page.done() || !st.page.checked || !st.page.branchesChecked || !setSure(st)) return;
    st.pageAsOf = st.lastPollStart;
    st.pageAsOfVersion = st.page.version;
  }

  /** Whether the page's list is from a set and not confirmed in this opening, one confirmed in an earlier opening too. */
  const unsure = (st) => Boolean(st.page && st.page.set && st.sureOf !== st.page.set.commit);

  /**
   * A list from a set compared with main (its tree, main's newer commits, the branches), then what is newer read in, in
   * calls of the page's own; the pull requests' list, which the grey waits for too, rides in those calls. While the second
   * part is still coming, the comparison is made all the same and its answers wait for it. Returns the answer where GitHub
   * or the sign-in refused a call, else null. One at a time for a project.
   */
  function comparePhase(st) {
    if (!opts.ready || !anySet(st) || !st.pageWanted || !st.head || !st.treeGot) return null;
    const { early } = st;
    // where a set's new records came as its last call was out, their check, which it no longer looked for, starts after it
    st.comparing = st.comparing || compare_(st).finally(() => { st.comparing = null; if (st.early !== early && earlyDue(st)) comparePhase(st); });
    return st.comparing;
  }
  async function compare_(st) {
    const no = (x) => (x && !x.ok && refused(x) ? x : null);
    let bad = null;
    while (!bad && nearOf(st) && st.pageWanted) {
      const items = openingItems(st);
      // S-038: then what its newest steps' own check asks of what is newer, where its new records are in. Its turn is no call: it is taken with none left too
      if (!items.length && (await goEarly(st) || openingItems(st).length)) continue;
      // its first turn goes beside the calls for the branches' further pages, which its texts needn't wait for
      if (st.early && !st.early.at && items.length && items.every((it) => it.k === 'branches')) goEarly(st).catch(() => {});
      if (!items.length || callsLeft(st) <= 0) break;
      // but with few calls left the next page waits for that turn, to begin or to end, and carries what it asks for: a call of their own would leave the ledger's read for the next minute
      if (callsLeft(st) <= FEW_CALLS && await turnSaid(st, items)) continue;
      const got = await openingCall(st, items);
      bad = no(got);
      if (!got.ok) break;
    }
    // what is newer is read here while it is little (AC4: then the rest); a set far behind goes on with the page's reads
    let more = NEWER_CALLS;
    while (!bad && st.page && st.page.set && st.pageWanted && callsLeft(st) > 0 && (st.page.opening || (unsure(st) && !st.page.done() && more > 0))) {
      if (!st.page.opening) more -= 1;
      const own = await pageOnlyCall(st, missing(st), pullsRide(st));
      bad = no(own);
      if (!own || !own.ok) break;
    }
    return bad || no(await pullsAlone(st));
  }
  /**
   * Waits for the newest steps' first turn, under way or to begin once a cut set's new records land, where only branches are to be asked
   * for: TURN_WAIT_MS at the most for a set, in all. Returns whether it waited.
   */
  async function turnSaid(st, items) {
    const { first, head, fresh, newest } = setAsk(st);
    const set = first || head;
    const e = st.early;
    const coming = !e && Boolean(opts.newest && set && set.cut && !fresh && !newest);
    if (!(coming || (e && e.busy)) || !items.every((it) => it.k === 'branches')) return false;
    const { commit } = nearOf(st);
    if (!st.turnWait || st.turnWait.commit !== commit) st.turnWait = { commit, until: clock.now() + TURN_WAIT_MS, come: () => {} };
    const w = st.turnWait;
    const left = w.until - clock.now();
    if (left <= 0) return false;
    let timer = null;
    await Promise.race([coming ? new Promise((k) => { w.come = k; }) : e.busy.catch(() => {}), new Promise((k) => { timer = clock.setTimeout(k, left); })]);
    clock.clearTimeout(timer);
    return true;
  }
  /** The pull requests' next page to read, or null: none while a call that asks for one is out. */
  const pullsNext = (st) => (st.pullsOut ? null : pullsDue(st));
  /** That page where it may ride in a call of the page's own reads: not after a failed read, so that no comparison waits on it twice. */
  const pullsRide = (st) => (st.j12.wait ? null : pullsNext(st));
  /** Whether a list from a set still waits for a page of the pull requests that may be asked for now. */
  const pullsWait = (st) => Boolean(st.pageWanted && setOf(st) && st.sureOf !== setOf(st).commit && pullsNext(st));
  /** The pages of the pull requests' list that the comparison's calls did not carry, in calls of their own: the last answer, or null. */
  async function pullsAlone(st) {
    let last = null;
    for (let pl; st.pageWanted && callsLeft(st) > 0 && (pl = pullsNext(st));) {
      const { res } = await blobCall(st, missing(st), { blobs: [], history: [], compare: [], pulls: pl });
      last = !res.ok || res.json.state === 'ok' ? res : { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter };
      if (!last.ok) break;
    }
    return last;
  }
  /** What a set's comparison with main still asks GitHub, before the set's records are here: main's tree at its commit, main's commits since, the branches. */
  function openingItems(st) {
    if (!nearOf(st)) return []; // the set's own records came in while its steps were being checked: its reader asks for the rest
    const { commit } = nearOf(st);
    const o = opening(st, commit);
    const out = [];
    // one that failed is asked for again at the next check, not before
    const want = (it) => { if (!o.got.has(itemKey(it)) && (o.failed.get(itemKey(it)) || {}).polls !== st.polls && !out.some((x) => itemKey(x) === itemKey(it))) out.push(it); };
    want({ k: 'tree', sha: commit });
    if (commit !== st.head) {
      const one = o.got.get(itemKey({ k: 'compare', base: commit, head: st.head, page: 1 }));
      for (let n = 1; n <= (one ? one.last || 1 : 1); n++) want({ k: 'compare', base: commit, head: st.head, page: n });
    }
    let after = null;
    for (let a; (a = o.got.get(itemKey({ k: 'branches', after }))) && a.next;) after = a.next;
    want({ k: 'branches', after });
    // the ledger's new versions go with the branches in the last call left: after it they would wait for the next minute
    if (st.early) for (const it of [...st.early.want, ...ledgerItems(st, o, callsLeft(st) === 1 && out.some((x) => x.k === 'branches'))]) want(it);
    return out;
  }
  const ofLedger = (it) => it.k === 'ledgerAt' || (it.k === 'history' && it.path === PAGE_LEDGER);
  /**
   * What the page's own reads will ask of the ledger once a cut set's older records are here, where main's has changed since:
   * asked for beside the newest steps' check, its history in the calls for that check and its new versions after it, or with the last call left. The grey
   * would wait a minute for them: the calls of an opening are spent by then (AC8).
   */
  function ledgerItems(st, o, last = false) {
    const tree = o.got.get(itemKey({ k: 'tree', sha: o.commit }));
    const main = st.tree.get(PAGE_LEDGER);
    if (st.early.over || !tree || !main || o.commit === st.head || (tree.blobs || []).some(([p, sha]) => p === PAGE_LEDGER && sha === main.sha)) return [];
    const first = { k: 'history', path: PAGE_LEDGER, sha: st.head, page: 1 };
    const history = o.got.get(itemKey(first));
    if (!st.early.at || (history && !st.early.said && !last)) return [];
    if (!history) return [first];
    // main's own line through the newer commits, oldest first: each of its commits that brought one of the history's
    const newer = new Map(o.all.filter(([it, a]) => it.k === 'compare' && it.base === o.commit && a.ok).flatMap(([, a]) => a.commits || []).map((c) => [c.sha, c]));
    const parents = (c) => ((c && c.parents) || []).map((p) => p.sha);
    const line = [];
    for (let c = newer.get(st.head); c && !line.includes(c); c = newer.get(parents(c)[0])) line.unshift(c);
    const seen = new Set();
    const brings = (sha) => { if (!newer.has(sha) || seen.has(sha)) return false; seen.add(sha); return parents(newer.get(sha)).map(brings).includes(true) || (history.shas || []).includes(sha); };
    return line.filter((c) => brings(c.sha)).map((c) => ({ k: 'ledgerAt', ref: c.sha }));
  }
  /** One of those reads by what it asks for, whichever commit main is at: how the log knows that it has succeeded since. */
  const missKey = (it, o) => (it.k === 'compare' && it.base === o.commit && it.head === o.head ? `main ${it.page}` : itemKey(it));
  const itemKey = (it) => [it.k, it.sha, it.base, it.head, it.path, it.ref, it.after, it.page].map((x) => x ?? '').join(' ');
  /**
   * The comparison's answers held for the set at `commit`; another set's, or an earlier opening's, are not used. Nor, once main has
   * moved on, the branches as they were read before: they are read again (the rest is asked for by its commits, and stays true).
   */
  function opening(st, commit) {
    if (!st.opening || st.opening.commit !== commit) st.opening = { commit, head: st.head, got: new Map(), all: [], failed: new Map(), missed: new Map() };
    const o = st.opening;
    if (o.head !== st.head) {
      o.head = st.head;
      const stays = ([it]) => it.k !== 'branches';
      for (const [it] of o.all) if (!stays([it])) o.got.delete(itemKey(it));
      if (st.early) Object.assign(st.early, { at: o.all.slice(0, st.early.at).filter(stays).length, want: [] }); // what it asked for was of the head before
      o.all = o.all.filter(stays);
    }
    return o;
  }
  async function openingCall(st, items) {
    const o = opening(st, nearOf(st).commit);
    const { head } = st;
    const failed = (it, a) => { o.failed.set(itemKey(it), { polls: st.polls, a }); o.missed.set(missKey(it, o), it.k); };
    const had = (it, a) => { o.missed.delete(missKey(it, o)); if (it.k === 'branches' && !a.next) for (const [k, kind] of o.missed) if (kind === 'branches') o.missed.delete(k); };
    // branches read while main moved on are asked for again: they count for no answer
    const into = { apply(own, answers) { let any = false; own.forEach((it, i) => { const a = answers && answers[i]; if (a && it.k === 'branches' && st.head !== head) { any = true; return; } if (a) o.all.push([it, a]); if (a && a.ok) { o.got.set(itemKey(it), a); o.failed.delete(itemKey(it)); had(it, a); any = true; } else if (a) failed(it, a); }); into.any = any; return any; } };
    const pl = pullsRide(st);
    const own = items.slice(0, BLOB_BATCH - (pl ? PULLS_COST : 0));
    const { res } = await blobCall(st, missing(st), { blobs: [], history: [], compare: [], page: own, into, ...(pl ? { pulls: pl } : {}) });
    // the set's records came meanwhile: these answers join its comparison
    if (st.page.set) takeOpening(st);
    if (st.ask) st.ask.turn(); // the older records wait for this answer no longer
    // one item that failed beside others that came stops nothing: it is handed in as it is (newest.js `take`). A call that brought nothing
    // at all, as with the connection lost, is made once more in the same check; what it asked for then waits for the next one too
    const said = !res.ok ? res : res.json.state !== 'ok' ? { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter } : null;
    const answered = (it) => o.got.has(itemKey(it)) || (o.failed.get(itemKey(it)) || {}).polls === st.polls;
    const some = into.any || own.some(answered);
    if (said || !some) {
      o.lost = { polls: st.polls, n: o.lost && o.lost.polls === st.polls ? o.lost.n + 1 : 1 };
      if (o.lost.n > 1) own.filter((it) => !answered(it)).forEach((it) => failed(it, null));
      else if (pl && !st.j12.rate) st.j12.wait = null; // the pull requests' page it carried goes with it once more
    }
    return said || { ok: some };
  }
  /** The session files main held at the set's commit, by their fingerprints: from its tree as soon as that is read, before the set's records are here too; null while it is not. */
  function setSessions(st) {
    const id = anySet(st);
    if (!id) return null;
    if (st.page && st.page.set && st.page.set.commit === id.commit && st.page.set.sessions) return st.page.set.sessions;
    const a = st.opening && st.opening.commit === id.commit && st.opening.got.get(itemKey({ k: 'tree', sha: id.commit }));
    if (!a) return null;
    return (a.sessions = a.sessions || sessionShas(a));
  }
  /** The comparison's answers held, those that failed at this check too (it asks for them again no sooner), given to the set's own reader as it asks for them. */
  function takeOpening(st) {
    const reader = st.page;
    if (!st.opening || !reader.set || st.opening.commit !== reader.set.commit) return;
    const o = opening(st, reader.set.commit);
    const failedNow = (o_, it) => { const x = o_.failed.get(itemKey(it)); return Boolean(x && x.a && x.polls === st.polls); };
    while (!reader.refused) {
      const items = reader.plan(Infinity, { cycle: st.polls, head: st.head, tree: st.tree }).filter((it) => o.got.has(itemKey(it)) || failedNow(o, it));
      if (!items.length) break;
      reader.apply(items, items.map((it) => o.got.get(itemKey(it)) || o.failed.get(itemKey(it)).a), st.polls);
      for (const it of items) { o.got.delete(itemKey(it)); o.failed.delete(itemKey(it)); }
    }
    afterPage(st, reader);
  }
  // ---------- a cut set's newest steps, checked before its old records are in (S-038) ----------
  /**
   * Its new records are in, with its list: its newest steps are built from them and what is newer on GitHub, in the page's
   * worker (lib/newest.js), and those that stand lose their grey. st.early: { commit, box (timeline.js newestOf), at (how many
   * of the comparison's answers it was handed), want (what it asks for next), of (what its last turn was made of), said (what
   * that turn said: `ok`, `newer`, `from`, or `all`, why none), drawn }.
   */
  function startEarly(st) {
    const { first, head, fresh } = setAsk(st);
    const list = first || head;
    const was = st.early && list && st.early.commit === list.commit ? st.early : null;
    const partial = !first;
    if (!opts.newest || !list || !fresh || fresh.commit !== list.commit || (was && was.partial === partial)) return;
    // the head of the list tells of the steps nothing newer touches; the whole of it, once here, of the rest: with the same answers
    if (st.early) endEarly(st);
    st.early = { commit: list.commit, partial, made: Date.parse(list.at), box: opts.newest(st.project.repo, { list: { commit: list.commit, built: list.value.built, turns: list.value.turns }, part: fresh, partial }), texts: fresh.keep.texts || {}, pulls: (fresh.keep.pulls || {}).list || [], branches: fresh.keep.branchCommits || {}, at: 0, want: [], of: null, said: was ? was.said : null, busy: null, drawn: Boolean(was && was.drawn) };
    if (st.turnWait) st.turnWait.come();
    if (!st.pending) moreFill(st); else if (desk.countIn(st.project.name)) comparePhase(st);
  }
  /** Nothing more is asked for it: its old records are in, and its steps stay as they were found till all is read; or, with `gone`, its rows go. */
  function endEarly(st, gone = false) {
    const e = st.early;
    if (!e) return;
    e.over = true;
    e.box.over();
    if (gone) st.early = null;
  }
  /** What the pull requests' newest page says of those changed since the set was made: { changed, more }, or null while it is not read at this head. */
  function changedPulls(st, made) {
    const p = st.pullsNew;
    if (!p || p.head !== st.head) return null;
    return { changed: p.v.pulls.filter((x) => p.v.updated[x.number] >= made).map(timelinePull), more: p.v.hasNext && !(p.v.oldest < made) };
  }
  /** The session files main has otherwise than at the set's commit, or that are new, with their texts; null for one still to be read. */
  function changedSessions(st) {
    const then = setSessions(st);
    const out = {};
    if (!then) return out;
    const records = recordsFor(st);
    for (const [p, x] of st.tree) if (recordKind(p, 'v3') === 'cos-session' && then[p] !== x.sha) { const r = records.get(p); out[p] = r && Array.isArray(r.written) ? `${r.written.join('\n')}\n` : null; }
    return out;
  }
  /** The session files as the desk holds them, by path: those read. */
  const sessionsRead = (st) => new Map([...recordsFor(st)].filter(([p, r]) => recordKind(p, 'v3') === 'cos-session' && r && Array.isArray(r.lines)));
  /** What a turn is made of, in one short word: while none of it changed, the last turn stands. */
  function earlyOf(st, o, sessions) {
    const p = st.pullsNew;
    return [st.head, o.all.filter(([it]) => !ofLedger(it)).length, p && p.head === st.head ? 'pulls' : '', Object.values(sessions).filter((t) => t !== null).length].join(' ');
  }
  /** Whether the newest steps' check may go on: something is to be asked for, with a call left for it, or handed in. */
  function earlyDue(st) {
    const e = st.early;
    if (!e || e.over || e.busy || !nearOf(st) || !st.head || !st.treeGot) return false;
    return openingItems(st).length > 0 ? callsLeft(st) > 0 : e.of !== earlyOf(st, opening(st, e.commit), changedSessions(st));
  }
  /** One turn, where there is anything new to hand in. Returns whether it asks for more. */
  async function goEarly(st) {
    const e = st.early;
    if (!e || e.over || !st.head || !st.treeGot) return false;
    if (e.busy) { try { await e.busy; } catch { /* said there */ } if (st.early === e && openingItems(st).length) return true; }
    if (st.early !== e || e.over) return false;
    const o = opening(st, e.commit);
    const sessions = changedSessions(st);
    const of = earlyOf(st, o, sessions);
    if (of === e.of) return false;
    e.of = of;
    // a text the desk's own reads or the page's have brought already is not asked for again
    const { texts } = pageOf_(st).state;
    for (const it of e.want) if (it.k === 'blob' && !o.got.has(itemKey(it)) && texts.has(it.sha)) { const a = { ok: true, text: texts.get(it.sha) }; o.got.set(itemKey(it), a); o.all.push([it, a]); }
    const answers = o.all.slice(e.at).filter(([it]) => !ofLedger(it));
    e.at = o.all.length;
    const { head } = st;
    const pairs = [...st.tree].map(([p, x]) => [p, x.sha]);
    // what this turn was told of main, the branches and the pull requests: once any of it has moved, its steps are grey again (earlyUnread)
    const p_ = st.pullsNew && st.pullsNew.head === head ? st.pullsNew.v.pulls.map(timelinePull) : [];
    // and all the rest it knew, held (nothing is copied) till the full check: should that have one of its steps otherwise, only this says whether it was wrong (pagerecords.js formThen)
    const knew = { commit: e.commit, part: e.pulls, branches: e.branches, head, all: o.all.slice(), pulls: p_, pages: st.pullRaws || [], tree: st.tree, now: clock.now(), sessions: sessionsRead(st) };
    e.busy = e.box.turn({ head, tree: e.tree === st.tree ? null : pairs, whole: pairs, answers, pulls: changedPulls(st, e.made), sessions, now: clock.now(), pages: st.pullRaws || [], short: st.partialTree });
    e.tree = st.tree;
    let r;
    try { r = await e.busy; } catch { r = { all: 'they could not be built here' }; } finally { e.busy = null; }
    if (st.early !== e) return false;
    // main moved on while it was at work: it speaks of the head before, and one more turn is taken for the new one
    if (st.head !== head) { Object.assign(e, { of: null, want: [] }); return !e.over; }
    e.want = r.want || [];
    // a read that failed and that nothing waits for any more is no cause
    const waits = new Set(e.want.map((it) => missKey(it, o)));
    for (const [k, kind] of o.missed) if (!waits.has(k) && kind !== 'branches' && kind !== 'tree' && !k.startsWith('main ')) o.missed.delete(k);
    if (r.ok || r.all) { e.said = { ...r, ...(r.ok ? { ok: new Set(r.ok), knew, head, commit: e.commit, files: earlyFiles(st, e, o) } : {}) }; desk.redraw(); }
    return e.want.length > 0;
  }
  /** The records' texts its steps' cards open: the set's new ones, and those read since, by path. */
  function earlyFiles(st, e, o) {
    const files = {};
    for (const [p, x] of st.tree) {
      const a = o.got.get(itemKey({ k: 'blob', sha: x.sha }));
      const t = Object.hasOwn(e.texts, x.sha) ? e.texts[x.sha] : a && a.text;
      if (typeof t === 'string') files[p] = t;
    }
    return files;
  }
  /** GitHub's open pull requests as told by a poll's pages, in one word. */
  const openWord = (raws) => JSON.stringify(openList(raws).map((x) => [x.number, Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))]).sort(([a], [b]) => a - b));
  /**
   * Whether the page knows of something newer than the turn that confirmed those steps was told: main, a branch or a pull request has moved
   * (a session file alone counts for nothing, S-039 AC1). Nobody can say yet which steps it touches, so all of them are grey till a turn
   * that has read it confirms them, or the full check. The turn is taken as ever: no call is made for this.
   */
  function earlyUnread(st) {
    const e = st.early; const k = e && e.said && e.said.knew;
    if (!k) return false;
    if (k.head !== st.head) return true;
    const raws = st.pullRaws || [];
    if (raws !== k.pages) { if (raws.join('\n') !== k.pages.join('\n') && openWord(raws) !== openWord(k.pages)) return true; k.pages = raws; }
    // the page's own reader, once the set's records are here: its first round of branches is the comparison's own
    const s = st.page && st.page.set && st.page.set.commit === e.commit ? st.page.state : null;
    if (!s) return false;
    const heads = (l) => JSON.stringify(l.map((b) => [b.name, b.commit && b.commit.sha]).sort(([a], [b]) => (a < b ? -1 : 1)));
    if (st.page.branchesChecked && s.branches.list && s.branches.list !== k.branches) {
      if (heads(s.branches.list) !== heads(k.all.filter(([it, a]) => it.k === 'branches' && a.ok).flatMap(([, a]) => a.list || []))) return true;
      k.branches = s.branches.list;
    }
    if (s.pulls && st.setPulls && s.pulls.list !== k.list) {
      const then = new Map([...st.setPulls, ...k.pulls].map((x) => [x.number, x]));
      if (s.pulls.list.some((x) => JSON.stringify(x) !== JSON.stringify(then.get(x.number)))) return true;
      k.list = s.pulls.list;
    }
    return false;
  }
  /** Something came in: where it makes the checked steps grey, that is drawn now and not at the check's end. */
  function greyEarly(st) {
    const said = st.early && st.early.said;
    if (!said || said.greyed || !earlyUnread(st)) return;
    said.greyed = true;
    desk.redraw();
  }
  /** What of it may be drawn now: only once the stop record is read and allows the set. */
  const earlySaid = (st) => { const e = st.early; const id = anySet(st); return e && e.said && e.said.ok && id && id.commit === e.commit && stop.state === 'read' && stop.record && !stop.record.stopped.includes(st.project.repo) && !withdrawn(st, id) ? e.said : null; };
  /** Why a cut set's opening had no step checked early, for the device's log `l`, or null where one was, or nothing was cut. */
  function noneEarly(st, l) {
    const e = st.early;
    if (l.early || (e && e.drawn)) return null;
    if (!e) {
      const last = (setAsk(st).refused || []).filter((x) => x.cut || x.commit === l.cut).pop();
      return last ? `its list was refused: ${last.why}` : l.cut ? 'its new records were not here' : null;
    }
    if (e.said) return e.said.all || 'the stop record was not read in time';
    // what GitHub did not give of what is newer kept it waiting till then: both are why (`missed`: asked for by its comparison and never had)
    const missed = st.opening && st.opening.commit === e.commit && st.opening.missed.size > 0;
    return missed ? 'something newer can\'t be read, and the older records were in first' : 'the older records were in first';
  }

  /** The page's reads, and the pull requests' pages its grey waits for, go on between checks, within the calls left (AC8), waiting for no next minute (AC4, AC7). */
  function moreFill(st) {
    if (!opts.ready || st.pending || !st.pageWanted || !desk.running || !isVisible() || !st.head || !st.treeGot || clock.now() < st.retryUntil || !(filling(st) || setAsk(st).fallback)) return;
    if (st.fillTimer != null) clock.clearTimeout(st.fillTimer);
    st.fillTimer = null;
    const early = Boolean(st.early && !st.early.over && !st.early.busy && nearOf(st) && openingItems(st).length); // it waits for a call
    if (!(pageReading(st) && !waitsForSet(st)) && !pullsWait(st) && !early && !earlyDue(st)) return;
    if (callsLeft(st) > 0 || earlyDue(st)) {
      if (pullsWait(st) || earlyDue(st) || pagePart(st, 1, missing(st), true)) fill(st);
      return;
    }
    if (!filling(st) && !early) return;
    // the oldest call of the last 60 seconds makes room as it leaves them
    const at = Math.min(...[...states.keys()].flatMap(lately)) + FILL_WINDOW_MS;
    st.fillTimer = clock.setTimeout(() => { st.fillTimer = null; moreFill(st); }, Number.isFinite(at) ? Math.max(1, at - clock.now() + 1) : 1000);
  }
  async function fill(st) {
    st.pending = true;
    try {
      // what waits on the owner first, after the first minute too (AC4, AC6)
      if (opts.j11 && !desk.countIn(st.project.name)) await countPhase(st);
      if (earlyDue(st)) { const no = await comparePhase(st); if (no && no.reason === 'rate-limit' && no.retryAfter) st.retryUntil = clock.now() + no.retryAfter * 1000; }
      while (callsLeft(st) > 0 && isVisible() && pageReading(st) && !waitsForSet(st)) {
        const own = await pageOnlyCall(st, missing(st), pullsWait(st) ? pullsRide(st) : null);
        if (own && !own.ok && own.reason === 'rate-limit' && own.retryAfter) st.retryUntil = clock.now() + own.retryAfter * 1000;
        if (!own || !own.ok) break;
      }
      if (pullsWait(st) && isVisible() && clock.now() >= st.retryUntil) {
        const last = await pullsAlone(st);
        if (last && !last.ok && last.reason === 'rate-limit' && last.retryAfter) st.retryUntil = clock.now() + last.retryAfter * 1000;
      }
      asOfNow(st);
    } catch {
      // what is not read now is read at the next check
    } finally {
      settled(st);
    }
  }
  /** The desk is shown again: what a project was asking for or filling with goes on at once (AC7). */
  function back(st) {
    st.filled = false;
    if (st.ask) st.ask.turn();
    moreFill(st);
  }

  /** The page has drawn a project's list (`sure`: confirmed): AC9's line in the device's log, one for a first open. */
  function drew(st, sure, right = null, open = null) {
    if (!sure && earlySaid(st)) { st.early.drawn = true; if (st.log) st.log.early = true; }
    if (right && st.log) {
      Object.assign(st.log, { right, open });
      // in the draw itself, its times still to come (AC9): a page closed before the next one leaves what is said here, or still open
      if (right.length || open.length) writeLog(st, st.log);
    }
    if (sure && st.early && st.early.said) delete st.early.said.knew; // the page holds it as long as it needs it
    if (sure) {
      st.filled = true;
      if (st.page.set && st.sureOf !== st.page.set.commit) { st.sureOf = st.page.set.commit; st.page.set.sure = true; st.ownRead = null; }
    }
    if (st.log) painted(() => logDrawn(st, st.log, sure));
  }
  /** Of the confirmed steps the full check had otherwise, `log.open`, these `ids` are told apart: `right` had been wrong. The log's line says so. */
  function toldApart(st, ids, right) {
    const l = st.log;
    if (!l || !l.open) return;
    // two lists may have confirmed one step: it stays open for the one while only the other is told
    const open = [...l.open]; for (const id of ids) if (open.includes(id)) open.splice(open.indexOf(id), 1);
    Object.assign(l, { right: [...(l.right || []), ...right], open });
    writeLog(st, l);
  }
  function logDrawn(st, l, sure) {
    if (!l || !st.pageWanted || (l.sure != null) || (l.rows != null && !sure)) return;
    const now = clock.now();
    if (l.rows == null) l.rows = Math.round(now - l.from);
    if (sure) Object.assign(l, { sure: Math.round(now - l.from), none: noneEarly(st, l) });
    writeLog(st, l);
  }
  function writeLog(st, l) {
    const was = l.at;
    l.at = l.at || new Date(clock.now()).toISOString();
    const line = { at: l.at, event: 'list', project: st.project.repo, rows_ms: l.rows, confirmed_ms: l.sure, set: l.set, refused: setAsk(st).refused ? st.ask.z.refused.map((x) => x.commit) : [], ...(l.sure != null && l.none ? { none_early: l.none } : {}), ...(l.right && l.right.length ? { put_right: [...new Set(l.right)] } : {}), ...(l.open && l.open.length ? { put_right_open: [...new Set(l.open)] } : {}) };
    try {
      const kept = opts.logStore ? opts.logStore.getJSON(LOG_KEY, []) : [];
      const lines = (Array.isArray(kept) ? kept : []).filter((x) => !(was && x && x.at === was && x.event === 'list' && x.project === line.project));
      if (opts.logStore) opts.logStore.setJSON(LOG_KEY, [...lines, line].slice(-LOG_LINES));
    } catch {
      // a device that keeps nothing keeps no log
    }
  }

  // S-026 AC1: the remaining GitHub reported for the key's hour, and the desk's reserve.
  function noteRate(r) {
    if (!r || typeof r !== 'object') return;
    const R = desk.rate;
    if (r.unreported === true) { if (R.rem == null) R.unreported = true; return; }
    if (!Number.isFinite(r.remaining)) return;
    const resetMs = Number.isFinite(r.reset) ? r.reset * 1000 : null;
    if (R.rem == null || (R.resetMs != null && clock.now() >= R.resetMs)) { R.rem = r.remaining; R.resetMs = resetMs; } else R.rem = Math.min(R.rem, r.remaining);
    R.unreported = false;
  }
  /**
   * The desk's reserve (S-026 AC1 and its Words): the price of every read of its own the desk holds as due and not yet
   * made, each at the most counted requests it can make, plus the margin. By kind (each priced in `ownPrice` below):
   * the records' blobs (1) and histories (2) and the optional records; the pulls read, 5 for each page still to come
   * (3 on a cold read); a pull request's files (3), the closed read (3), single pull requests (1), the Actions use (5);
   * J24's commits reads (3); the deployments reads, each with a statuses read for each deployment it can ask, and the
   * statuses reads, none cut at a call's 8; the verdict reads (1 a blob), the waited J20 reads (3) and the staged
   * judgment (its ledger, 5 commit times and 5 job logs); and the next poll's parts the desk will ask with no ETag held.
   */
  function reserve(skipNeed) {
    let sum = RESERVE_MARGIN;
    for (const st of states.values()) {
      try {
        sum += ownPrice(st, skipNeed && skipNeed.st === st ? skipNeed.need : null).total;
      } catch {
        sum += POLL_PRICE_COLD;
      }
    }
    return sum;
  }
  /** One project's own reads still to make, priced by kind (S-026 AC1's Words); `need` its `missing` if already counted. */
  function ownPrice(st, need0) {
    const p = { records: 0, pulls: 0, extras: 0, commits: 0, deploys: 0, moves: 0, verdicts: 0, waited: 0, jobs: 0, poll: 0, total: 0 };
    p.poll = pollPrice(st);
    if (st.tree) {
      const need = need0 || missing(st);
      p.records = need.shas.length + 2 * need.history.length + need.compare.length + need.optional.shas.length + 2 * need.optional.history.length;
      // the pulls read: each page still to come, at most PULLS_MAX_PAGES on a cold read (pulls.js:10), one on a head move
      const pl = pullsDue(st);
      if (pl) p.pulls = PULLS_COST * (pl.cold && !pl.all ? PULLS_MAX_PAGES - (st.j12.cold ? st.j12.cold.page : 0) : 1);
      const ex = extrasDue(st);
      p.extras = ex.files.length * FILES_PRICE + (ex.closed ? CLOSED_COST : 0) + ex.prs.length * PR_COST + (ex.usage ? USAGE_COST : 0);
      const cd = commitsDue(st);
      p.commits = (cd.first.length + cd.retry.length + cd.wait.length) * COMMITS_COST;
      p.deploys = deploysPrice(st);
      p.moves = movesDue(st).length * MOVES_COST;
      p.verdicts = verdictsPrice(st);
      p.waited = waitedPrice(st);
      p.jobs = jobsPrice(st);
      // the record open in the reader, while it is unread (S-020 AC13)
      const opened = openedState(st);
      if (opened && opened.state !== 'read') p.records += 1;
      // a missing card's further reads (S-023 AC3): a history with the two versions it can lead to
      p.records += cardReads(st).reduce((a, x) => a + (x.k === 'history' ? 3 : 1), 0);
    }
    p.total = p.poll + p.records + p.pulls + p.extras + p.commits + p.deploys + p.moves + p.verdicts + p.waited + p.jobs;
    return p;
  }
  /**
   * The next poll call's parts asked with no ETag held (S-026 AC1's Words), each answered 200: the branch on a first poll
   * (1), the open pull requests and each kind of run on the head when first asked (J1's 3 pages each), the owner check of
   * a head not asked before (1 each), and AC79's lists of a candidate head not asked before (1 each, first pages only).
   */
  function pollPrice(st) {
    if (!st.head || !st.tree) return POLL_PRICE_COLD;
    const keys = Object.keys(st.etags || {});
    let n = 0;
    if (!keys.some((k) => /\/pulls\?state=open&per_page=100$/.test(k))) n += POLL_LIST_PRICE;
    for (const ev of ['push', 'workflow_dispatch']) if (!keys.some((k) => k.includes(`head_sha=${st.head}&event=${ev}&`) && !/&page=\d+$/.test(k))) n += POLL_LIST_PRICE;
    for (const c of ownerChecksDue(st) || []) if (!c.etag) n += 1;
    if (jobsDue(st)) {
      const part = pollPart(st.jobs);
      if (!part.runs.etag) n += 1;
      for (const h of part.heads) for (const v of Object.values(h.etags)) if (!v) n += 1;
    }
    return n;
  }
  /**
   * The deployments and their statuses still to read, none cut at a call's 8: a deployments read with one statuses read
   * for each deployment it can ask (those its last answer gives since the run's attempt began, and at least the most one
   * call asks while it is unanswered), and each statuses read due.
   */
  function deploysPrice(st) {
    const dp = deploysDue(st, Infinity);
    const d = st.deploys || { shas: new Map() };
    let n = dp.deploymentStatuses.length;
    for (const sha of dp.deployments) {
      const got = d.shas.get(sha);
      n += 1 + Math.max(STATUSES_PER_CALL, got && Array.isArray(got.list) ? got.list.length : 0);
    }
    return n;
  }
  /** J22's verdict calls still to make (verdictPhase's pass, made with no call): one blob for each verdict file due. */
  function verdictsPrice(st) {
    if (!opts.j11 || !pullsOf(st).length) return 0;
    const ctx = j22Ctx(st);
    let n = 0;
    for (const pr of pullsOf(st).filter((x) => ownBranch(x, st.project))) {
      const list = listAt(pr, st.project, st.files);
      if (list.state !== 'read') continue;
      const a = judgeFiles(pr, ctx);
      const ids = [OWNER, ...(a.state === 'known' ? [...a.required.keys()].filter((x) => x !== OWNER) : [])];
      const shas = new Set();
      for (const id of ids) {
        const e = list.f.verdicts ? list.f.verdicts.get(verdictPath(pr.number, id)) : null;
        if (!e || !e.present || !e.sha) continue;
        const v = st.j22.verdicts.get(e.sha);
        if (!v || (v.state === 'failed' && headPolls(st, pr) < HEAD_POLLS)) shas.add(e.sha);
      }
      n += shas.size;
    }
    return n;
  }
  /** AC80's waited J20 reads still to make (waitedPhase's pass): a files read, 3, for each. */
  function waitedPrice(st) {
    if (!waitsKept) return 0;
    let n = 0;
    for (const pr of pullsOf(st).filter((x) => st.j22.waited.has(x.number))) {
      if (!pr.headSha || !ownBranch(pr, st.project)) continue;
      const f = st.files.get(pr.number);
      if (f && f.headSha === pr.headSha) continue;
      const tried = st.filesTried.get(pr.number);
      if (!tried || tried.headSha !== pr.headSha || headPolls(st, pr) >= HEAD_POLLS) continue;
      n += FILES_PRICE;
    }
    return n;
  }
  /** AC79's staged judgment: while it has candidates, one call of its own at its most (the ledger, 5 commit times, 5 logs). */
  function jobsPrice(st) {
    if (!jobsPossible(st.project, st.tree)) return 0;
    const flagged = pullsOf(st).filter((pr) => classifyPull(pr, st.project).flagged);
    if (!pathCandidates(st.project, flagged, st.files).slice(0, MAX_CANDIDATES).length) return 0;
    return 1 + TIMES_PER_CALL + LOGS_PER_CALL * JOB_LOG_PRICE;
  }
  /** The room above the raised floor (500 + the reserve): what the page's reads may take now. */
  function room(skipNeed) {
    const R = desk.rate;
    if (R.rem == null) return R.unreported ? Infinity : -Infinity;
    return R.rem - FLOOR - reserve(skipNeed);
  }
  /**
   * The page's part of a blob call: at most `left` of the call's 25, within the room above the raised floor; null when
   * there is none. A page that would read and has no room waits at the floor (`desk.waits`).
   */
  function pagePart(st, left, need, alone = false, beside = []) {
    if (left <= 0 || !pageReading(st)) return null;
    // S-027 AC4: a ready-made list's comparison with main goes in calls of its own
    if (!alone && st.page.set && st.page.opening) return null;
    const r = room({ st, need });
    const units = Math.min(left, r === Infinity ? left : Math.floor(r));
    if (units < 1) {
      if (r !== -Infinity || desk.rate.rem != null) noteWait();
      return null;
    }
    const shas = new Set([...need.shas, ...need.optional.shas]);
    const hist = new Set([...need.history, ...need.optional.history]);
    // S-027: what is newer than a ready-made set waits for none of the desk's other reads, so the grey goes
    const alone_ = unsure(st);
    // a page of main's commits these waits ask for now (`beside`, in this call) is the page's too, once it is in
    const lists = new Set(beside.filter((x) => x.k === 'list').map((x) => listKey(x.sha, x.page)));
    const items = st.page.plan(units, { cycle: st.polls, head: st.head, tree: st.tree,
      listAsked: (sha, n) => lists.has(listKey(sha, n)) || out(st).has(listKey(sha, n)),
      listFailed: (sha, n) => listFails(st).has(listKey(sha, n)),
      deskHistory: (path) => {
        const h = historyCache.get(`${st.project.name}:${path}`);
        if (h && h.oldestSha) return h.oldestSha;
        return (!alone_ && hist.has(path)) || out(st).has(`h:${path}`) ? 'pending' : null;
      },
      deskBlob: (sha) => ((!alone_ && shas.has(sha)) || out(st).has(sha) ? 'pending' : null) });
    // while the page waits for a ready-made list, only what a missing card needs of main's list is read
    if (waitsForSet(st)) return items.some(ofMain) ? items.filter(ofMain) : null;
    return items.length ? items : null;
  }
  function noteWait() {
    const m = Math.floor(clock.now() / 60_000) * 60_000;
    if (!desk.waits.includes(m)) desk.waits.push(m);
  }
  /** The record texts in a blob answer the desk asked for its own reads: kept for the page too, so they are not read twice. */
  function keepPageTexts(st, blobs) {
    if (!blobs || !st.tree) return;
    const reader = pageOf_(st);
    const want = st.recordBlobsAt === st.tree ? st.recordBlobs : (st.recordBlobs = new Set([...st.tree].filter(([p, e]) => pageFileClass(p) != null && e).map(([, e]) => e.sha)));
    st.recordBlobsAt = st.tree;
    for (const [sha, text] of Object.entries(blobs)) if (typeof text === 'string' && want.has(sha) && !reader.state.texts.has(sha)) reader.state.texts.set(sha, text);
  }
  /** J15: the poll's `active` part, the ETags of the last answers kept. */
  const activePart = (st) => ({ etags: { ...st.pageActive.etags } });
  function applyActive(st, part) {
    const pa = st.pageActive;
    pa.at = clock.now();
    pa.newest = true;
    // J15: "Nothing is stored; the next read replaces it". A part answered null (it would take the call past 30) leaves
    // the runs unread, never the list of an earlier read; a status whose read failed makes the pipeline unknown.
    pa.failed = false;
    if (!part || typeof part !== 'object' || !part.runs) { pa.runs = {}; return; }
    for (const status of ['queued', 'in_progress', 'waiting']) {
      const raw = part.runs[status];
      if (typeof raw === 'string') {
        try {
          const v = JSON.parse(raw);
          if (v && Array.isArray(v.workflow_runs)) { pa.runs[status] = v.workflow_runs; pa.etags[status] = (part.etags && part.etags[status]) || null; continue; }
        } catch {
          // not JSON: unread
        }
        delete pa.runs[status];
        delete pa.etags[status];
      } else if (raw === null && pa.runs[status]) {
        // 304: GitHub says the list is as last read
      } else {
        if (raw === false) pa.failed = true;
        delete pa.runs[status];
        delete pa.etags[status];
      }
    }
  }
  /**
   * S-025: a project's page reads, as read in this opening and kept on the device: { head (the head the page reads at),
   * done (every part read, and confirmed in this opening), whole (every part read of the head it reads at), drawable (a whole read held to draw from: a kept one, or this one once done), version (counts
   * the reads that brought a change, AC5), form() (J1's read form for the event reader), active (J15's runs at work, or
   * null until all three statuses are read), activeNewest (the
   * newest poll GitHub answered carried it: a page left, or no room, leaves it older), activeFailed, keptAt (when the kept read was made, AC11) }.
   */
  desk.pageReads = (name) => {
    const st = states.get(name);
    if (!st) return null;
    const reader = pageOf_(st);
    const pa = st.pageActive;
    const act = ['queued', 'in_progress', 'waiting'].every((k) => Array.isArray(pa.runs[k])) ? ['queued', 'in_progress', 'waiting'].flatMap((k) => pa.runs[k]) : null;
    const whole = reader.done();
    // S-025 AC4, AC6: a restored read is drawn greyed until this opening's poll has read main's head and found nothing
    // more to read, and the page's own first round of branches pages in this opening has answered to its last page (a
    // confirmed head does not confirm the branches, which are a part of the list); only then is the list whole ("done").
    // The as-of time (`at`) is not held back by the branches: it moves with the desk's own read (AC10, AC11)
    // S-027 AC2: a list from a ready-made set only once its records match main's tree and the stop record allows it too
    const done = whole && reader.checked && reader.branchesChecked && setSure(st);
    // S-027: a ready-made list this device has not confirmed is no read of its own: the project's reads failing never
    // makes it "Can't read since"
    const keptAt = reader.restored && !(reader.set && !reader.set.sure) ? reader.keptAt : null;
    // S-032: with only a list's head here, it is drawn, and nothing of it is confirmed or taken for a read
    const { head } = setAsk(st);
    const first = setAsk(st).first || head;
    // confirmed and drawn in this opening: one kept from an earlier opening is checked again
    const sure = Boolean(!first && reader.set && st.sureOf === reader.set.commit);
    const drawable = Boolean(first) || whole || mayDraw(st);
    if (drawable && !first && !whole && st.pageWanted && keptShort(st)) st.shortDrawn = true;
    const listAt = first ? Date.parse(first.at) : st.pageAsOf != null ? st.pageAsOf : reader.restored ? reader.keptAt : null;
    return { head: reader.cur, done: done && !first, whole, drawable, version: reader.version,
      // the commits main holds are all read, to the head the page reads at: what the main line says is whole
      lineWhole: reader.state.list.done && !reader.state.compares.length,
      placed: reader.placed,
      form: () => reader.form(st.project.repo), commits: reader.state.commits, active: act, activeNewest: pa.newest, activeFailed: pa.failed,
      keptAt,
      // AC11, AC5: the as-of time of the read the list is drawn from: the last finished read at which this opening found
      // it whole, else the kept read's time (a restored read is not a new read). L-0093 (B3): none while no list is held
      // to draw (a kept read main's rewrite has dropped, or one never whole)
      at: !drawable ? null : listAt,
      // AC3: a commit-list page, branches page or compare that keeps failing: the time of its first failure, from its
      // third failure until it is read
      failing: reader.stuck(),
      // whether a record's text can't be had now: asked for three times and not had, or in a ready-made set's file that
      // keeps failing, which the page's own reads wait for
      gaveUp: (path) => reader.state.givenUp.has(reader.state.files.get(path)) || Boolean(waitsForSet(st) && st.ask.failing()),
      // S-023 AC3: the same of home's own read of main's commits (mainReads)
      mainFailing: st.line && st.line.n >= STRIKES ? st.line.first : null,
      // AC4: the list as built from the kept read, with its key; setBuilt keeps a new one with the read
      built: head ? st.headBuilt : first ? st.firstBuilt : reader.built, setBuilt: (b) => reader.setBuilt(b),
      // S-027: which list this is (one taken away or replaced counts up); a ready-made one not confirmed yet, with the
      // time it is true as of and whether the stop record can't be read; whether the page reads every record itself; how
      // the connection stands; and the drawing's word that the list is on the screen (AC9's line in the log)
      setSessions: (reader.set && reader.set.sessions) || null,
      gen: st.gen || 0, asOf: (first || (reader.set && !sure)) && drawable ? { at: reader.set && reader.set.sure ? reader.keptAt : Date.parse((first || reader.set).at), cant: stopState() === 'cant' } : null, sure,
      readsAll: (setAsk(st).fallback === true && !head) || (st.project.model === 'none' && !holdsList(st)), net: netState(), drew: (sure, right, open) => drew(st, sure, right, open),
      // S-038: what a second reading of what was known at a confirmation needs of this read (pagerecords.js formThen), and its outcome
      textOf: (sha) => reader.state.texts.get(sha), blobs: reader.state.files, past: reader.state.past, setPulls: st.setPulls || null, setCommit: reader.set ? reader.set.commit : null, toldApart: (ids, right) => toldApart(st, ids, right),
      // S-038: the newest steps of a cut set that are checked while the rest is not: { ok, newer, from }
      early: sure ? null : earlySaid(st), earlyUnread: !sure && earlyUnread(st), halves: Boolean(st.early),
      more: false };
  };
  /**
   * S-020 piece 10: a project's page is shown. From now on in this opening its cycles read the page's parts; the first
   * time, a cycle is made at once unless one is under way or a rate limit holds.
   */
  desk.wantPage = (name) => {
    const st = states.get(name);
    if (!st || st.pageWanted) return;
    st.pageWanted = true;
    st.pageLeft = false;
    st.filled = false;
    pageOf_(st);
    openSet(st);
    if (small) small.shown(name);
    wake();
    if (desk.running && isVisible() && !st.pending && clock.now() >= st.retryUntil) {
      if (st.timer != null) clock.clearTimeout(st.timer);
      st.timer = null;
      cycle(st);
    }
  };
  /**
   * Piece 15: a project's page is left (the owner went home, to Needs you, More or another project). It is no longer
   * wanted: no later branches round and no runs at work are asked for it; the reads it began finish (`pageLeft`).
   */
  desk.leavePage = (name) => {
    const st = states.get(name);
    if (!st || !st.pageWanted) return;
    st.pageWanted = false;
    st.pageLeft = true;
    if (st.ask) st.ask.turn();
    wake();
    if (st.opened) st.opened.path = null; // its reader is closed with it
  };
  /** S-025 AC5: a list built off the main thread has landed: the page is drawn again (onChange), nothing is read. */
  desk.redraw = () => { try { onChange(); } catch { /* the next cycle draws it */ } };
  /** S-026 AC1: a project's own reads still to make, priced by kind (the reserve's parts, for the checks and probes). */
  desk.ownPrice = (name) => { const st = states.get(name); return st ? ownPrice(st, null) : null; };
  /** AC11: the owner asked for earlier events: the page reads the whole commit list (S-025), so nothing more is read. */
  desk.wantEarlier = async () => false;

  function extrasDue(st) {
    const now = clock.now();
    const files = [];
    const want = (n, headSha) => {
      if (!headSha || files.includes(n)) return;
      const f = st.files.get(n);
      if (f && f.headSha === headSha) return;
      const tried = st.filesTried.get(n);
      // An open pull request's failed read waits J20's 5 minutes; a found closed one's is tried again at
      // the next poll (draft 9, Desk 4).
      if (tried && tried.headSha === headSha && (closedOne ? tried.poll === st.polls : now - tried.at < FILES_RETRY_MS)) return;
      files.push(n);
    };
    let closedOne = false;
    for (const pr of pullsOf(st)) if (canRecord(pr, st.project)) want(pr.number, pr.headSha);
    closedOne = true;
    if (st.closed.state === 'done') for (const c of st.closed.pulls) want(c.number, c.headSha);
    let closed = null;
    const due = st.closed.state === 'none' || (st.closed.state === 'failed' && st.closed.poll !== st.polls);
    const held = due && st.tree ? heldQuestions(st) : [];
    if (held.length) {
      const raised = raisedTimes(st, held);
      if (raised.every(Number.isFinite)) closed = { since: new Date(Math.min(...raised)).toISOString() };
    }
    const prs = singlesDue(st);
    const u = desk.usage;
    const ue = usageEntry(config);
    const cfg = ue ? ue.cfg : null;
    const usage = Boolean(cfg && cfg.reported !== false && !u.asking && (u.at == null || u.forced || now - u.at >= USAGE_EVERY_MS));
    return { files: files.slice(0, FILES_PER_CALL), closed, prs, usage, any: files.length > 0 || Boolean(closed) || prs.length > 0 || usage };
  }

  /**
   * J24's commits read (the MD sandbox only): for each open, non-draft pull request into the default
   * branch from the project's own repository (J20's), one not read at its head in this opening, whose
   * `updated_at` in J1's list is later than "last looked" or whose head changed while the page was open.
   * { first: [n] } ride the cycle's optional loop with J20's read of the same head, due now or asked in
   * this cycle (the overflow of a call's 25 in its next call); { wait: [n] }, a first read with no J20
   * read of its head to ride (its `updated_at` moved, its head did not: a comment or a label), and
   * { retry: [n] }, a failed read asked again at most once in FILES_RETRY_MS, go only in a call of the
   * optional loop made anyway, never a call of their own (the Reviewer's B2, stage 2 round 1).
   */
  function commitsDue(st) {
    const out = { first: [], wait: [], retry: [] };
    const since = opts.lastLooked ? opts.lastLooked() : null;
    if (!opts.j11 || since == null || !Number.isFinite(since)) return out;
    const now = clock.now();
    for (const pr of pullsOf(st)) {
      if (!canRecord(pr, st.project) || !pr.headSha) continue;
      if (!st.j24.firstHead.has(pr.number)) st.j24.firstHead.set(pr.number, pr.headSha);
      const have = st.j24.commits.get(pr.number);
      if (have && have.headSha === pr.headSha && have.state === 'read') continue;
      const changed = st.j24.firstHead.get(pr.number) !== pr.headSha;
      const updated = Date.parse(pr.updatedAt) > since;
      if (!changed && !updated) continue;
      const tried = st.j24.tried.get(pr.number);
      if (tried && tried.headSha === pr.headSha) {
        if (now - tried.at >= FILES_RETRY_MS) out.retry.push(pr.number);
        continue;
      }
      // J20's read of this head: due now (not kept at this head, and no failed read in its last 5
      // minutes), or asked in this cycle's calls.
      const f = st.files.get(pr.number);
      const ft = st.filesTried.get(pr.number);
      const filesDue = !(f && f.headSha === pr.headSha) && !(ft && ft.headSha === pr.headSha && now - ft.at < FILES_RETRY_MS);
      const rode = st.j24.rode.get(pr.number);
      const asked = Boolean(rode && rode.headSha === pr.headSha && rode.poll === st.polls);
      (filesDue || asked ? out.first : out.wait).push(pr.number);
    }
    return out;
  }

  /**
   * AC77's closed read (drafts 6 and 7): the closed pull requests that could have recorded a held
   * question's answer: own-branch, non-draft, into the default branch, closed unmerged after `since`.
   * No answer (a failed read, or a fourth page needed) keeps the hold, and is tried at the next poll.
   */
  function applyClosed(st, ans, sinceMs, gen) {
    if (gen !== st.closedGen) return; // asked for again since this read was issued: it settles nothing
    if (!ans || !Array.isArray(ans.pulls)) {
      st.closed = { state: 'failed', pulls: [], poll: st.polls, gen };
      return;
    }
    const pulls = [];
    for (const p of ans.pulls) {
      if (!closedCanEnd(p, st.project, sinceMs) || !p.head || typeof p.head.sha !== 'string') continue;
      pulls.push({ number: p.number, headSha: p.head.sha, closedMs: Date.parse(p.closed_at) });
    }
    st.closed = { state: 'done', pulls, poll: st.polls, gen };
  }

  /** AC77 (draft 7, finding 2b): a single pull request's answer, kept for this opening. */
  function applySingle(st, n, p) {
    let state = 'failed';
    if (p && p.number === n) {
      if (p.state === 'open') state = 'open';
      else if (p.state === 'closed') state = p.merged_at != null ? 'merged' : 'closed';
    }
    st.single.set(n, { state, poll: st.polls });
  }

  /**
   * AC77 (draft 8): run the closed read again for a project holding a question (a `?open=` arrival,
   * a return to the foreground). Returns whether it holds one.
   */
  function closedAgain(st, { keepAsking = false } = {}) {
    if (!st.tree || !heldQuestions(st).length) return false;
    if (keepAsking && st.closed.state === 'asking') return true; // a read for a tap is already under way
    st.closedGen++;
    st.closed = { state: 'none', pulls: [], poll: null, gen: st.closedGen };
    st.closedSettled = false;
    return true;
  }

  /**
   * AC74, AC77 (draft 9, Desk 5 and 7): a `?open=` arrival's closed read, at once, in a blob call of its
   * own, then the found pull requests' files; the tapped item shows once it has answered or failed. A
   * held question's raised time not read counts as the read failing.
   */
  async function closedNow(st) {
    const gen = st.closedGen;
    try {
      const ex = extrasDue(st);
      if (ex.closed) {
        await blobCall(st, { byPath: new Map() }, { blobs: [], history: [], compare: [], closed: ex.closed });
        if (st.closedGen === gen && st.closed.state === 'done') {
          const files = st.closed.pulls.filter((c) => {
            const f = st.files.get(c.number);
            return !f || f.headSha !== c.headSha;
          }).map((c) => c.number).slice(0, FILES_PER_CALL);
          if (files.length) await blobCall(st, { byPath: new Map() }, { blobs: [], history: [], compare: [], files });
        }
      } else if (st.closedGen === gen) st.closed = { state: 'failed', pulls: [], poll: st.polls, gen };
    } catch {
      if (st.closedGen === gen) st.closed = { state: 'failed', pulls: [], poll: st.polls, gen };
    }
    if (st.closedGen === gen && (st.closed.state === 'done' || st.closed.state === 'failed')) st.closedSettled = true;
    try {
      onChange();
    } catch {
      // as in cycle
    }
  }

  const cacheKey = (kind, sha) => `${kind}:${sha}`;

  let unwritten = false;
  function persist() {
    unwritten = false;
    if (!store) return;
    const live = new Set();
    for (const st of states.values()) {
      if (!st.tree) continue;
      for (const [path, e] of st.tree) {
        const kind = recordKind(path, st.project.model);
        if (kind) live.add(cacheKey(kind, e.sha));
      }
    }
    const keep = {};
    for (const [k, v] of blobCache) if (live.has(k)) keep[k] = v;
    store.setJSON(BLOB_CACHE_KEY, keep);
    // a history with no commit is kept only for a path not on main (a ruling given in a session has no question file), so a
    // later open does not ask for it again (S-020 AC38); for a file on main it is not a history read (S-023 AC3)
    store.setJSON(HISTORY_CACHE_KEY, Object.fromEntries([...historyCache].filter(([k, h]) => h.oldest || ![...states.values()].some((x) => x.tree && k.startsWith(`${x.project.name}:`) && x.tree.has(k.slice(x.project.name.length + 1))))));
    const heads = new Set([...states.values()].map((x) => `${x.project.name}:${x.head}`));
    const compares = {};
    for (const [k, v] of compareCache) {
      const at = k.indexOf('@');
      if (at < 0 || heads.has(`${k.slice(0, k.indexOf(':'))}:${k.slice(at + 1)}`)) compares[k] = v;
    }
    store.setJSON(COMPARE_CACHE_KEY, compares);
  }

  function persistPulls() {
    if (!pullsStore) return;
    const out = {};
    for (const st of states.values()) {
      const j = st.j12;
      if (j.pulls) out[st.project.name] = { day: j.day, head: j.head, tooMany: j.tooMany, pulls: j.pulls };
    }
    try {
      pullsStore.setJSON(PULLS_KEY, out);
    } catch {
      // a failed write costs only what this key keeps; the pull requests stay in memory for the window
    }
  }

  /**
   * The J12 read a project needs now, or null (J12, "When the page reads it"; v3 projects in the MD
   * sandbox only): the next page of a cold read under way; a cold read (the first load on this device,
   * and the first each day after midnight in ownerTimeZone), from the first page; or, on a head
   * change, the first page only. After a RATE_LIMITED answer, none for 60 minutes, then the read
   * again (draft 6, N2); after any other failed read, none until J12's backoff has passed (5, 10, 20,
   * 40, then 60 minutes; the desk follow-ups of 2026-10-17). During either wait no J12 read is made,
   * head change or not; when it ends, the read made is whatever is due then.
   */
  function pullsDue(st) {
    if (!opts.j11 || !st.head) return null;
    const j = st.j12;
    const now = clock.now();
    const all = readsEvery(st) ? everyPull(st) : null;
    if (!all && st.project.model !== 'v3') return null;
    // S-027: a list from a set stays grey until they are read, so a failed read is tried again at the project's next check;
    // GitHub's own limit is waited out all the same
    const soon = !j.rate && j.wait && j.wait.polls !== st.polls && st.pageWanted && setOf(st) && st.sureOf !== setOf(st).commit;
    if (j.wait && now < j.wait.until && !soon) return null;
    // S-036 AC6: a project's page whose list came with every pull request asks for those changed since, and for no others.
    // While that list's records are still coming, the first page alone: they say how far back to go on (seedPulls)
    if (all) return all.more ? { after: all.more.after, all: true, head: all.more.head } : all.head === st.head && everySeen(st) ? null : { after: null, all: true, head: st.head };
    if (st.pageWanted && nearOf(st)) return st.pullsEarly && st.pullsEarly.head === st.head ? null : { after: null, early: true, head: st.head };
    if (j.cold) return { after: j.cold.after, cold: true, head: st.head };
    if (j.pulls == null || j.day !== dayKey(new Date(now), config.ownerTimeZone)) return { after: null, cold: true, head: st.head };
    if (j.head !== st.head) return { after: null, cold: false, head: st.head };
    return null;
  }

  /** One J12 answer (raw, or null), for the read `asked` made at the project's head. */
  /** Whether the kept pull requests are read at the project's head, with no failure since and no cold read under way (AC72). */
  const pullsCurrent = (st) => {
    const all = everyPull(st);
    if (all) return !st.j12.failure && !all.more && all.head === st.head && st.pullsSeen != null;
    return Boolean(st.j12.pulls) && !st.j12.failure && !st.j12.cold && st.j12.head === st.head;
  };
  /** S-036 AC6: every pull request, as the project's list holds them, its page shown or left; or null, where it holds none such. */
  const everyPull = (st) => (opts.j11 && st.page && st.page.pulls) || null;
  /** Whether the pull requests are read for that list: not while the core's own screens are up, which draw J12's newest. */
  const readsEvery = (st) => Boolean(everyPull(st)) && (st.pageWanted || st.project.model !== 'v3' || !opts.onTimeline || opts.onTimeline());
  /** Whether that list's pull requests were read in this opening, and in the last day: one closed or renamed moves no head of main's. */
  const everySeen = (st) => st.pullsSeen != null && clock.now() - st.pullsSeen < EVERY_PULL_MS;
  /** One page of the pull requests, the last changed first, joins the project's list; from its first page on, as of when it was asked for. */
  function takeEvery(st, v, head, after) {
    if (!after) st.pullsSeen = clock.now();
    st.page.takePulls(v, head, after);
  }
  /** A set's records are in: the page of pull requests read while they came joins them. */
  function seedPulls(st) {
    const e = st.pullsEarly;
    st.pullsEarly = null;
    if (e && everyPull(st)) takeEvery(st, e.v, e.head, null);
  }
  /** S-027 AC2: whether the pull requests' part of what is newer than a ready-made list is read in, where this desk reads them. */
  const pullsIn = (st) => !opts.j11 || (st.project.model !== 'v3' && !everyPull(st)) || (pullsCurrent(st) && !pullsDue(st));

  function applyPulls(st, asked, raw) {
    const j = st.j12;
    const now = clock.now();
    const v = judgePulls(raw);
    if (!v.ok) {
      j.failure = v.reason;
      if (j.failedAt == null) j.failedAt = now; // since when they can't be read (S-020 AC16)
      j.rate = v.rate;
      j.cold = null;
      if (v.rate) {
        // A rate limit: its plain 60 minutes; the backoff's step neither advances nor resets.
        j.wait = { until: now + PULLS_RATE_MS };
      } else {
        // Any other failed read: J12's backoff, one step further for each failure in a row.
        j.wait = { until: now + pullsBackoffMs(j.step), polls: st.polls };
        j.step = (j.step || 0) + 1;
      }
      return;
    }
    j.failure = null;
    j.failedAt = null;
    j.rate = false;
    j.wait = null;
    j.step = 0;
    j.fieldError = v.fieldError;
    if ((asked.all || asked.early) && !asked.after) st.pullsNew = { v, head: asked.head }; // S-038: those changed since a set was made
    if (asked.all || asked.early) {
      if (asked.early && !everyPull(st)) st.pullsEarly = { v, head: asked.head };
      else if (everyPull(st)) takeEvery(st, v, asked.head, asked.after);
      // and J12's own, where this device has read them today: its newest page moves them on, as at any move of main
      if (j.pulls && !asked.after) { j.pulls = mergePulls(j.pulls, v.pulls); if (!j.cold) j.head = asked.head; persistPulls(); }
      return;
    }
    j.pulls = mergePulls(j.pulls || [], v.pulls);
    if (!asked.after && everyPull(st)) takeEvery(st, v, asked.head, null); // the project's list takes the newest page too
    if (asked.cold) {
      const page = (j.cold ? j.cold.page : 0) + 1;
      // main may move between two pages: the list then stands at the first page's head, and that page is read once more
      const head = j.cold ? j.cold.head : asked.head;
      if (v.hasNext && v.cursor && page < PULLS_MAX_PAGES) j.cold = { after: v.cursor, page, head };
      else {
        j.cold = null;
        j.day = dayKey(new Date(now), config.ownerTimeZone);
        j.tooMany = v.hasNext;
        j.head = head;
      }
    } else j.head = asked.head;
    persistPulls();
  }

  function recordsFor(st) {
    const records = new Map();
    if (!st.tree) return records;
    for (const [path, e] of st.tree) {
      const kind = recordKind(path, st.project.model);
      if (!kind) continue;
      const v = blobCache.get(cacheKey(kind, e.sha));
      if (v !== undefined) records.set(path, v);
    }
    return records;
  }

  /** The project's histories asked for and not had, a failed read's or one answered with no commit: path -> { since, at, turn }, the first and last such try and its place in the next (S-023 AC3). */
  const historyWaits = (st) => (st.historyWaits = st.historyWaits || new Held());

  function historyFor(st) {
    const out = new Map();
    for (const [k, v] of historyCache) {
      const prefix = `${st.project.name}:`;
      if (k.startsWith(prefix)) out.set(k.slice(prefix.length), v);
    }
    return out;
  }

  /** The compare answers for this project at its current head: tip → 'merged' | answer. */
  function compareFor(st) {
    const out = new Map();
    const prefix = `${st.project.name}:`;
    for (const [k, v] of compareCache) {
      if (!k.startsWith(prefix)) continue;
      const rest = k.slice(prefix.length);
      const at = rest.indexOf('@');
      if (at < 0) out.set(rest, v);
      else if (rest.slice(at + 1) === st.head && !out.has(rest.slice(0, at))) out.set(rest.slice(0, at), v);
    }
    return out;
  }

  function missing(st) {
    const m = st.missing;
    // asked for many times in one drawing; what its answer depends on beside what is held is the hour's, so it stands a second
    if (m && m.tree === st.tree && m.head === st.head && m.reads === readsAt && clock.now() - m.at < 1000) return { ...m.need, byPath: new Map(m.need.byPath) };
    const need = stillMissing(st);
    st.missing = { tree: st.tree, head: st.head, reads: readsAt, at: clock.now(), need: { ...need, byPath: new Map(need.byPath) } };
    return need;
  }
  function stillMissing(st) {
    const now = new Date(clock.now());
    const records = recordsFor(st);
    // a history with no commit, answered while its file was not on main, says nothing of the file once it is there
    const waits = historyWaits(st);
    for (const path of [...waits.keys()]) if (!st.tree.has(path)) waits.delete(path);
    for (const [path, h] of historyFor(st)) {
      if (!h.oldest && st.tree.has(path) && !waits.has(path)) historyCache.delete(`${st.project.name}:${path}`);
      // a step's file that left main: come back, it is another wait, whose history is read again (S-023 AC1)
      else if (h.main && !st.tree.has(path)) { delete h.main; h.gone = true; } else if (h.gone && st.tree.has(path)) historyCache.delete(`${st.project.name}:${path}`);
    }
    const need = neededReads(st.project, st.tree, records, now, { history: historyFor(st), head: st.head, compare: compareFor(st),
      j11: Boolean(opts.j11) });
    const byPath = new Map();
    const shasOf = (list) => {
      const out = [];
      for (const b of list) {
        if (blobCache.has(cacheKey(b.kind, b.sha))) continue;
        if (!out.includes(b.sha)) out.push(b.sha);
        byPath.set(b.path, b);
      }
      return out;
    };
    const unread = (paths) => paths.filter((p) => !historyCache.has(`${st.project.name}:${p}`));
    const shas = shasOf(need.blobs);
    const optional = { shas: shasOf(need.optional.blobs).filter((x) => !shas.includes(x)), history: unread(need.optional.history) };
    // S-023 AC3: those asked for and not had yet go after the others and take turns, so those GitHub cannot give never keep
    // the rest back; one GitHub answered with no commit is asked for again FILES_RETRY_MS later, an optional read whatever it is of
    optional.history.sort((a, b) => (waits.has(a) ? waits.get(a).turn : 0) - (waits.has(b) ? waits.get(b).turn : 0));
    for (const [path, w] of waits) {
      const h = historyCache.get(`${st.project.name}:${path}`);
      if (h && !h.oldest && clock.now() - w.at >= FILES_RETRY_MS) optional.history.push(path);
    }
    // S-027 AC6: the optional reads that date what waits, of those still to make
    const dates = { shas: shasOf(need.optional.blobs.filter((b) => need.dates.blobs.includes(b.path))).filter((x) => !shas.includes(x)),
      history: optional.history.filter((p) => need.dates.history.includes(p)) };
    // S-027: where the page has a list, the few session files that say who is at work and are not known (still open in it,
    // changed or new), at most a call's worth, go before every other optional record but those that date what waits. With
    // more than that to read, or no list, they keep their place
    const list = st.firstBuilt || (st.page && st.page.built);
    const from = setSessions(st);
    const at = shasOf(need.optional.blobs.filter((b) => b.kind === 'cos-session' && !(list && endedInList(list.value, from, st.tree, b.path)))).filter((x) => !shas.includes(x));
    if (list && at.length <= BLOB_BATCH) optional.shas = [...new Set([...dates.shas, ...at, ...optional.shas])];
    return { shas, history: unread(need.history), byPath, compare: need.compare, optional, dates };
  }

  // AC34: a run of failures keeps the time of its first ("since": the project hasn't been read
  // since then), and its reason and words follow the latest failure, so a page error that changes
  // shows the new error (review N5 on PR #41). A success ends the run.
  function fail(st, reason, words) {
    const now = clock.now();
    const text = words || REASON_WORDS[reason] || reason;
    st.failure = { reason, words: text, since: st.failure ? st.failure.since : now };
  }

  function applyPoll(st, r, kept = null) {
    st.pageActive.newest = false; // until this answer's own runs at work are taken (applyActive): a re-read brings none
    for (const [url, tag] of Object.entries(r.etags || {})) st.etags[url] = tag;
    const takeList = (pages, urls, next) => {
      const out = [];
      let more = false;
      (urls || []).forEach((url, i) => {
        let page = st.pages.get(url);
        if (pages[i] != null) {
          page = { raw: pages[i], next: next[i] === true };
          st.pages.set(url, page);
        }
        if (!page) return out.push(undefined);
        out.push(page.raw);
        // A list's third page that names a next page: more than one read can page through (J1).
        // `checks` holds two lists (3a then 3b), so the page number is read from each URL.
        if (/[?&]page=3$/.test(url) && page.next) more = true;
      });
      return { raws: out, more };
    };
    const pl = takeList(r.pulls || [], r.pullUrls || [], r.pullNext || []);
    const cl = takeList(r.checks || [], r.checkUrls || [], r.checkNext || []);
    // Keep only the pages this poll used, and their ETags (J6: at most 10 entries).
    const used = new Set([...(r.pullUrls || []), ...(r.checkUrls || [])]);
    for (const url of [...st.pages.keys()]) if (!used.has(url)) st.pages.delete(url);
    const branchUrl = Object.keys(r.etags || {}).find((u) => !used.has(u));
    const keep = {};
    for (const [u, tag] of Object.entries(st.etags)) if (used.has(u) || u === branchUrl) keep[u] = tag;
    st.etags = keep;
    st.pullUrls = r.pullUrls || [];
    st.checkUrls = r.checkUrls || [];
    st.pullRaws = pl.raws;
    st.checksState = r.checksState || 'ok';
    st.checkRaws = st.checksState === 'cant-read' ? [] : cl.raws;
    st.checksRead = true;
    const lost = pl.raws.includes(undefined) || cl.raws.includes(undefined);
    // S-014 (J8): a poll that fails, or a moved head whose tree is not read, has not got queue/.
    st.treeGot = false;
    if (r.head && r.head.sha !== st.head) {
      // S-047 AC2: the phone's own list, once this check has said that main still stands at its commit
      const own = r.tree == null && kept && kept.commit === r.head.sha;
      if (r.tree == null && !own) return { ok: false, reason: 'github' };
      const tree = own ? kept : parseTree(r.tree);
      if (!own && !tree.ok) return { ok: false, reason: 'github' };
      if (st.tree) {
        for (const path of st.tree.keys()) {
          const card = parseCardPath(path);
          if (card && !tree.blobs.has(path) && !tree.blobs.has(card.answerPath)) {
            st.withdrawn = [...st.withdrawn, path].slice(-10);
          }
        }
      }
      st.tree = tree.blobs;
      st.partialTree = tree.truncated;
      st.head = r.head.sha;
      st.headAt = r.head.committedAt || null; // AC71: the head commit's time, a movement
      if (!own) keepTree(st);
    }
    st.treeGot = true;
    if (lost) {
      // A 304 for a page this window never held: forget the ETags so the next poll reads in full.
      st.etags = {};
      return { ok: false, reason: 'github' };
    }
    if (opts.j11 && !pl.more) noteOpen(st);
    if (st.partialTree || pl.more || cl.more || r.state === 'partial') return { ok: false, reason: 'too-many' };
    return { ok: true };
  }

  /**
   * S-020 AC55: the pull requests that left GitHub's open list in this opening, as last read there, so one opened and
   * closed between two of J12's reads does not vanish. A merge into main moves its head, so one gone while the head
   * stood, at the poll it left and at the one after, was closed unmerged; else main's commits, or J12's next read, due as
   * the head moved, say which (timeline.js settleLeft; `wait`: the next poll says). One open again, or moved to another
   * base, is not among them. Held in memory, for this opening.
   */
  function noteOpen(st) {
    // at the opening, those J12's kept list holds as open: one may have left the open list while the desk was shut
    const o = st.openSeen || (st.openSeen = { raw: null, now: new Map((st.j12.pulls || []).filter((x) => x.state === 'OPEN' && !x.mergedAt).map((x) => [x.number, x])), left: new Map(), head: st.j12.head });
    for (const x of o.left.values()) {
      if (x.entry.state === 'OPEN' && x.head === st.head) x.entry = { ...x.entry, state: 'CLOSED' };
    }
    const raw = st.pullRaws.join('\n');
    if (raw !== o.raw) {
      const all = new Set(parsePulls(st.pullRaws).pulls.map((p) => p.number));
      const now = new Map(openList(st.pullRaws).map((x) => [x.number, x]));
      for (const [n, entry] of o.now) if (!all.has(n)) o.left.set(n, { entry, head: o.head });
      for (const n of all) o.left.delete(n);
      Object.assign(o, { raw, now });
    }
    o.head = st.head;
  }

  /** One blob call for these reads; returns { res, progress } (progress: anything asked arrived). */
  /** The records the project's calls still out have asked for: { has(sha, or `h:<path>`) }. */
  const out = (st) => ({ has: (k) => [...(st.out || [])].some((c) => c.has.has(k)) });

  async function blobCall(st, need, batch) {
    st.blobCalls++;
    const body = { project: st.project.name, blobs: batch.blobs, history: batch.history };
    if (batch.compare.length) body.compare = batch.compare;
    if (batch.pulls) body.pulls = { after: batch.pulls.after };
    if (batch.files && batch.files.length) body.files = batch.files;
    if (batch.commits && batch.commits.length) {
      body.commits = batch.commits;
      st.j24.calls++;
      if (!body.files && !body.blobs.length && !body.history.length && !batch.pulls && !batch.closed && !(batch.prs && batch.prs.length) && !batch.usage
        && !(batch.compare && batch.compare.length)) st.j24.alone++;
    }
    const closedGen = st.closedGen;
    if (batch.closed) {
      body.closed = batch.closed;
      st.closed = { ...st.closed, state: 'asking', gen: closedGen };
    }
    if (batch.prs && batch.prs.length) body.prs = batch.prs;
    if (batch.usage) {
      body.usage = true;
      desk.usage.asking = true;
    }
    const heads = new Map();
    for (const pr of pullsOf(st)) heads.set(pr.number, pr.headSha);
    for (const c of st.closed.pulls) if (!heads.has(c.number)) heads.set(c.number, c.headSha);
    if (batch.deployments) body.deployments = batch.deployments;
    if (batch.deploymentStatuses) body.deploymentStatuses = batch.deploymentStatuses;
    const own = batch.page || [];
    const reader = batch.into || st.page; // a ready-made list may take its place while the call is out
    const ofLine = batch.main || [];
    if (own.length || (batch.cards && batch.cards.length) || ofLine.length) body.page = [...own, ...(batch.cards || []), ...ofLine];
    // S-027 AC9: the stop record goes last, as an item of the page's part: one that can't be read stops none of the others,
    // as a failed blob would
    if (batch.stop) { body.page = [...(body.page || []), { k: 'blob', sha: batch.stop }]; stop.asking = true; }
    st.cycleBlobCalls = (st.cycleBlobCalls || 0) + 1;
    if (batch.pulls) st.pullsOut = true;
    // S-027: the records asked for and not answered: the page asks for none of them a second time
    const asked = [...batch.blobs, ...batch.history.map((p) => `h:${p}`), ...own.filter((it) => it.k === 'blob').map((it) => it.sha), ...own.filter((it) => it.k === 'history').map((it) => `h:${it.path}`), ...ofLine.filter((it) => it.k === 'list').map((it) => listKey(it.sha, it.page))];
    const mine = { has: new Set(asked) };
    (st.out = st.out || new Set()).add(mine);
    let res;
    try { res = await call('/api/blobs', body); } finally { st.out.delete(mine); if (batch.stop) stop.asking = false; if (batch.pulls) st.pullsOut = false; }
    const r0 = res.ok ? res.json : null;
    // S-025: the page's part's answers (each null where the call stopped before it)
    const answers = r0 && Array.isArray(r0.page) ? r0.page : null;
    // the stop record's answer: one GitHub did not give waits for the next check, one the call stopped before is asked for
    // alone (readStop)
    const ofStop = batch.stop && answers ? answers[body.page.length - 1] : null;
    if (ofStop) { stop.polls = st.polls; takeStop(batch.stop, ofStop.ok ? ofStop.text : null); }
    const pageGot = own.length ? reader.apply(own, answers ? answers.slice(0, own.length) : null, st.polls) : false;
    // a ready-made list took the reader's place while the call was out: what it read is not read again
    if (own.length && !batch.into && reader !== st.page && st.page.set) st.page.inherit(reader.state);
    if (own.length) afterPage(st, reader);
    own.forEach((it, i) => { if (it.k === 'list' && answers && answers[i] && answers[i].ok !== true) listFails(st).add(listKey(it.sha, it.page)); });
    if (batch.cards && batch.cards.length) applyCards(st, batch.cards, answers ? answers.slice(own.length) : []);
    if (ofLine.length) applyMain(st, ofLine, answers ? answers.slice(own.length + (batch.cards || []).length) : null);
    if (r0 && r0.state === 'ok') keepPageTexts(st, r0.blobs);
    // S-023 J1: each deployments read kept by its commit (when read, at which poll), each statuses read by its
    // deployment; a failed one (null) is asked again.
    const listOf = (raw) => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v : null; } catch { return null; } };
    const d = (st.deploys = st.deploys || { shas: new Map(), statuses: new Map() });
    for (const [key, into] of [['deployments', d.shas], ['deploymentStatuses', d.statuses]]) {
      for (const k of batch[key] || []) {
        const v = r0 && r0[key] && typeof r0[key][k] === 'string' ? listOf(r0[key][k]) : null;
        // a full page may not be the whole list: it is kept as needing more, never as all there is (Reviewer N5)
        if (v) { into.set(k, { list: v, at: clock.now(), poll: st.polls, more: v.length >= 100 }); if (d.failed) d.failed.delete(k); } else {
          d.failed = d.failed || new Map();
          if (!d.failed.has(k)) d.failed.set(k, clock.now());
        }
      }
    }
    // J25 (VT1): a blob asked for and not answered (a call that failed, a state other than ok, as a blob the function
    // could not read gives, or a null answer, as J14's failed read has it) is marked; a blob answered takes its mark off.
    for (const sha of batch.blobs) {
      if (r0 && r0.state === 'ok' && r0.blobs && r0.blobs[sha] != null) st.blobFailed.delete(sha);
      else if (!st.blobFailed.has(sha)) st.blobFailed.set(sha, clock.now());
    }
    batch.history.forEach((path, i) => {
      const h = r0 && r0.history && r0.history[path] ? parseHistory(r0.history[path]) : null;
      const waits = historyWaits(st);
      if (h && h.ok && h.oldest) waits.delete(path);
      // a failed read stops the call: the first six, read at once, were asked of GitHub; the others may not have been, so they go first
      else waits.set(path, { since: waits.has(path) ? waits.get(path).since : clock.now(), at: clock.now(), turn: 1 + i + (i < 6 ? batch.history.length : 0) });
    });
    let extras = false;
    // J20: each answer kept by the head sha it was asked at; a failed one tried again later.
    for (const n of batch.files || []) {
      st.filesReads++;
      st.j24.rode.set(n, { headSha: heads.get(n) || null, poll: st.polls });
      const raw = r0 && r0.files ? r0.files[n] : null;
      const parsed = Array.isArray(raw) ? parseFilePages(raw) : { ok: false };
      if (parsed.ok) {
        st.files.set(n, { headSha: heads.get(n) || null, changes: splitChanges(parsed.files), capped: parsed.capped, verdicts: verdictFiles(parsed.files) });
        st.filesTried.delete(n);
        extras = true;
      } else st.filesTried.set(n, { headSha: heads.get(n) || null, at: clock.now(), poll: st.polls });
    }
    // J24: each commits read kept by the head sha it was asked at; a failed one asked again later.
    for (const n of batch.commits || []) {
      st.j24.reads++;
      const parsed = parseCommitPages(r0 && r0.commits ? r0.commits[n] : null);
      if (parsed.ok) {
        st.j24.commits.set(n, { headSha: heads.get(n) || null, state: 'read', commits: parsed.commits, capped: parsed.capped });
        st.j24.tried.delete(n);
        extras = true;
      } else {
        st.j24.commits.set(n, { headSha: heads.get(n) || null, state: 'failed', commits: [], capped: false });
        st.j24.tried.set(n, { headSha: heads.get(n) || null, at: clock.now() });
      }
    }
    if (batch.closed) {
      applyClosed(st, r0 && Object.prototype.hasOwnProperty.call(r0, 'closed') ? r0.closed : null, Date.parse(batch.closed.since), closedGen);
      extras = true;
    }
    for (const n of batch.prs || []) {
      applySingle(st, n, r0 && r0.prs ? r0.prs[n] : null);
      extras = true;
    }
    if (batch.usage) {
      const u = desk.usage;
      u.asking = false;
      u.at = clock.now();
      u.forced = false;
      u.reads++;
      u.current = r0 && r0.usage && typeof r0.usage.state === 'string' ? r0.usage : { state: 'unavailable', asOf: new Date(clock.now()).toISOString() };
      if (u.current.state === 'ok') u.lastGood = u.current;
      extras = true;
    }
    if (extras) noteAsking(st);
    if (!res.ok) {
      if (batch.pulls) applyPulls(st, batch.pulls, null);
      return { res, progress: false, extras, pageGot };
    }
    const r = res.json;
    let progress = false;
    // The call answered: its `pulls` is J12's answer (null when it failed or the call stopped first).
    if (batch.pulls) {
      applyPulls(st, batch.pulls, r && Object.prototype.hasOwnProperty.call(r, 'pulls') ? r.pulls : null);
      // S-027: the last thing the grey waited for: the list with them is made now, not at the cycle's end
      if (unsure(st) && st.page.done() && st.page.branchesChecked && pullsIn(st)) desk.redraw();
    }
    for (const [sha, text] of Object.entries(r.blobs || {})) {
      if (text == null) continue;
      for (const b of need.byPath.values()) {
        if (b.sha === sha) {
          blobCache.set(cacheKey(b.kind, sha), parseRecord(b.kind, text, b.path));
          progress = true;
        }
      }
    }
    for (const [path, pages] of Object.entries(r.history || {})) {
      if (!pages) continue;
      const h = parseHistory(pages);
      if (h.ok) {
        historyCache.set(`${st.project.name}:${path}`, {
          oldest: h.oldest ? h.oldest.toISOString() : null, newest: h.newest ? h.newest.toISOString() : null, ...(h.oldestSha ? { oldestSha: h.oldestSha } : {}), ...touchedOf(path, pages) });
        progress = true;
      }
    }
    placeWaits(st);
    for (const c of batch.compare) {
      const key = `${c.base}...${c.head}`;
      if (!r.compare || !(key in r.compare)) continue; // not answered (the call stopped): ask again
      const status = compareStatus(r.compare[key]);
      if (status === 'ahead' || status === 'identical') compareCache.set(`${st.project.name}:${c.base}`, 'merged');
      else compareCache.set(`${st.project.name}:${c.base}@${c.head}`, status || 'failed');
      progress = true;
    }
    // a page filling from a ready-made set makes many calls one after another: they are written together (settled, keepPages)
    if (setOf(st) && filling(st)) unwritten = true; else persist();
    return { res, progress, pulled: Boolean(batch.pulls), extras, pageGot };
  }

  /**
   * J22: whether the page reads this project's owner check: a v3 project whose repository J1's open
   * list gives as public (`base.repo.private` false on its pull requests).
   */
  function checksRead(st) {
    return ownerChecksApply(st.project, pullsOf(st)); // the same rule as the sender's (src/lib/j22.js)
  }

  /** What J22 judges a project's pull requests from, as last read (src/lib/j22.js's ctx). */
  function j22Ctx(st) {
    const tree = st.tree || new Map();
    const records = recordsFor(st);
    let rp;
    if (!tree.has(RISK_PATHS_PATH)) rp = { ok: false, why: 'missing' };
    else if (!records.has(RISK_PATHS_PATH)) rp = { ok: false, why: 'unread' };
    else rp = records.get(RISK_PATHS_PATH) || { ok: false, why: 'unread' };
    const reads = checksRead(st);
    return {
      project: st.project, rp, files: st.files, checksRead: reads,
      verdictBlob: (sha) => st.j22.verdicts.get(sha) || null,
      treeVerdict: (path) => {
        const r = records.get(path);
        return { inTree: tree.has(path), read: r != null && typeof r === 'object' && 'verdict' in r, verdict: r ? r.verdict : null };
      },
      ownerCheck: (sha) => (reads ? st.j22.checks.get(sha) || null : null),
    };
  }

  /** J22: the owner-check part of this poll call: [{ sha, etag }] for the heads `ownerCheckHeads` chooses, or null. */
  function ownerChecksDue(st) {
    if (!opts.j11 || !checksRead(st)) return null;
    // A head not read (`false`: a 403, a 5xx or a network failure alike) keeps its place among the 3 and
    // is asked again at the first poll FILES_RETRY_MS later, inside this poll call (J22, settled after
    // stage 1a's build review, round 1, finding 4).
    const now = clock.now();
    const heads = ownerCheckHeads(pullsOf(st), j22Ctx(st)).filter((pr) => {
      const at = st.j22.refused.get(pr.headSha);
      return at == null || now - at >= FILES_RETRY_MS;
    });
    if (!heads.length) return null;
    return heads.map((pr) => {
      const c = st.j22.checks.get(pr.headSha);
      return { sha: pr.headSha, etag: c && c.etag ? c.etag : null };
    });
  }

  /** J22: the poll's owner-check answers: a 200's body read for its `owner-verdict` entry, a 304 keeping the last, `false` not read. */
  function applyOwnerChecks(st, sent, answers, etags) {
    const heads = new Set(pullsOf(st).map((p) => p.headSha));
    for (const sha of [...st.j22.checks.keys()]) if (!heads.has(sha)) st.j22.checks.delete(sha);
    for (const sha of [...st.j22.refused.keys()]) if (!heads.has(sha)) st.j22.refused.delete(sha);
    if (!answers || typeof answers !== 'object') return;
    for (const { sha } of sent) {
      const a = answers[sha];
      if (a === null) { st.j22.refused.delete(sha); continue; } // 304: the last answer stands (none: still not read)
      if (typeof a !== 'string') {
        // Not read (a failed or refused read): "not read", never "not required"; asked again 5 minutes on.
        st.j22.checks.delete(sha);
        st.j22.refused.set(sha, clock.now());
        continue;
      }
      st.j22.refused.delete(sha); // a 200 ends the wait, as a 304 does
      const e = ownerCheckFrom(a);
      const etag = etags && typeof etags[sha] === 'string' ? etags[sha] : null;
      if (e === undefined) st.j22.checks.delete(sha); // malformed: not read
      else if (e === null) st.j22.checks.set(sha, { read: true, state: null, description: null, etag });
      else st.j22.checks.set(sha, { read: true, state: e.state, description: e.description, etag });
    }
  }

  const headKey = (pr) => `${pr.number}@${pr.headSha}`;
  const headPolls = (st, pr) => {
    const kept = (waits[st.project.name] || {})[headKey(pr)] || 0;
    return Math.max(kept, st.j22.headPolls.get(headKey(pr)) || 0);
  };
  const usePoll = (st, pr) => {
    const n = headPolls(st, pr) + 1;
    st.j22.headPolls.set(headKey(pr), n);
    if (waitsKept) {
      waits[st.project.name] = { ...(waits[st.project.name] || {}), [headKey(pr)]: n };
      saveWaits();
    }
  };
  /** After a successful read of the open list: drop the kept counts of heads it no longer shows open. */
  const pruneWaits = (st) => {
    const mine = waits[st.project.name];
    if (!mine) return;
    const open = new Set(pullsOf(st).filter((p) => p.headSha).map(headKey));
    const next = Object.fromEntries(Object.entries(mine).filter(([k]) => open.has(k)));
    if (Object.keys(next).length === Object.keys(mine).length) return;
    waits[st.project.name] = next;
    saveWaits();
  };
  /** AC52's order: `created_at`, oldest first; two alike by the lower number. */
  const byRaised = (a, b) => {
    const t = (p) => (Number.isFinite(Date.parse(p.createdAt)) ? Date.parse(p.createdAt) : Infinity);
    return t(a) - t(b) || a.number - b.number;
  };

  /**
   * J22's verdict calls (rule 0's "One verdict call per head"; rule 1), made after a blob phase that
   * returned `ok`, outside the optional loop and outside MAX_BLOB_CALLS_PER_CYCLE: for each open pull
   * request head in AC52's order, its verdict blobs on the branch (the owner's and every required
   * reviewer's) not read yet in this opening, or failed and due again after FILES_RETRY_MS within the
   * head's HEAD_POLLS, in one call of their own and nothing else. A failed call is noted for its
   * retry and the next head's call is still made; only a rate limit or a 401 stops the rest.
   */
  async function verdictPhase(st) {
    const ctx = j22Ctx(st);
    const now = clock.now();
    for (const pr of pullsOf(st).filter((p) => ownBranch(p, st.project)).sort(byRaised)) {
      const list = listAt(pr, st.project, st.files);
      if (list.state !== 'read') continue;
      const a = judgeFiles(pr, ctx);
      const ids = [OWNER, ...(a.state === 'known' ? [...a.required.keys()].filter((x) => x !== OWNER) : [])];
      const shas = [];
      let retry = false;
      for (const id of ids) {
        const e = list.f.verdicts ? list.f.verdicts.get(verdictPath(pr.number, id)) : null;
        if (!e || !e.present || !e.sha || shas.includes(e.sha)) continue;
        const v = st.j22.verdicts.get(e.sha);
        if (!v) shas.push(e.sha);
        else if (v.state === 'failed' && now - v.at >= FILES_RETRY_MS && headPolls(st, pr) < HEAD_POLLS) {
          shas.push(e.sha);
          retry = true;
        }
      }
      if (!shas.length) continue;
      if (retry) usePoll(st, pr);
      st.blobCalls++;
      st.j22.verdictCalls++;
      st.j22.lastSolo++;
      const res = await call('/api/blobs', { project: st.project.name, blobs: shas, history: [] });
      const ok = res.ok && res.json && res.json.state === 'ok';
      for (const sha of shas) {
        const text = ok && res.json.blobs ? res.json.blobs[sha] : null;
        st.j22.verdicts.set(sha, typeof text === 'string' ? { state: 'read', verdict: verdictOf(text) } : { state: 'failed', at: now });
      }
      if (!ok && res.ok && res.json && (res.json.reason === 'rate-limit' || res.json.reason === 'token')) {
        if (res.json.reason === 'rate-limit' && res.json.retryAfter) st.retryUntil = Math.max(st.retryUntil, clock.now() + res.json.retryAfter * 1000);
        break;
      }
    }
  }

  /**
   * AC80's waited J20 read (draft 4): while a mark waits on J20's read of a pull request head that
   * failed, that read is asked at each poll, alone in a blob call of its own, until it answers, at
   * most HEAD_POLLS for that head in this opening, whoever waits on it (`desk.setWaited`).
   */
  async function waitedPhase(st) {
    // No device storage for the counts: no waited read at all, the mark waiting on J20's own retry.
    if (!waitsKept) return;
    for (const pr of pullsOf(st).filter((p) => st.j22.waited.has(p.number)).sort(byRaised)) {
      if (!pr.headSha || !ownBranch(pr, st.project)) continue;
      const f = st.files.get(pr.number);
      if (f && f.headSha === pr.headSha) continue; // read at this head
      const tried = st.filesTried.get(pr.number);
      if (!tried || tried.headSha !== pr.headSha || tried.poll === st.polls) continue; // not a failed read, or tried this poll
      if (headPolls(st, pr) >= HEAD_POLLS) continue;
      usePoll(st, pr);
      if (!waitsKept) return; // its count could not be written: no waited read (AC80)
      st.j22.waitedCalls++;
      st.j22.lastSolo++;
      const { res } = await blobCall(st, { byPath: new Map() }, { blobs: [], history: [], compare: [], files: [pr.number] });
      if (res.ok && res.json && res.json.state !== 'ok' && res.json.reason === 'rate-limit') break;
    }
  }

  /** AC79: whether this poll carries the `jobs` part (src/lib/jobwatch.js `partDue`). */
  const jobsDue = (st) => partDue(st.jobs, st.project, st.tree);

  /**
   * AC79's staged judgment, after the cycle's own reads (src/lib/jobwatch.js `runPhase`): in a poll where
   * something changed, one blob call of its own for what the dry pass says is needed, within the cap of 3
   * a head per opening; then the verdicts. It never touches the project's read.
   */
  async function jobsPhase(st) {
    const flaggedPulls = pullsOf(st).filter((pr) => classifyPull(pr, st.project).flagged);
    await runPhase(st.jobs, { project: st.project, tree: st.tree, flaggedPulls, files: st.files, nowMs: clock.now(),
      blobCall: async (body) => {
        st.blobCalls++;
        st.jobsCalls++;
        const res = await call('/api/blobs', { project: st.project.name, history: [], ...body });
        return res.ok && res.json ? res.json : null;
      } });
  }

  /**
   * The blob calls a cycle makes, at most MAX_BLOB_CALLS_PER_CYCLE. The needed reads come first;
   * once they are all in, the optional ones (AC20's rulings) use what is left of the cap.
   * - A call that fails, or brings back nothing it asked for, is a failure (reason as the call says,
   *   else `github`).
   * - Reaching the cap while still making progress is not a failure (review N1): the project is
   *   "Checking…" ({ ok: false, pending: true }) and the next cycle carries on.
   */
  /**
   * S-026 AC1, "Above the floor, either order"; S-025 AC3, AC7: when the desk's own reads have filled a cycle's other
   * calls, its last call is the page's alone, so the page's reads are made (a failed one asked again) in every cycle
   * while there is room above the raised floor. Under the floor the page has no part and the call stays the desk's.
   * Returns null when the page has nothing to read here; { ok: true } once made; a failure when the call is refused.
   */
  const refused = (r) => r.reason === 'rate-limit' || r.reason === 'token' || r.reason === 'signed-out';
  /** A call of the page's reads alone, or null when it has none; `pl`: the page of the pull requests' list that rides in it. */
  async function pageOnlyCall(st, need, pl = null) {
    const own = pagePart(st, BLOB_BATCH - (pl ? PULLS_COST : 0), need, true);
    if (!own) return null;
    const { res } = await blobCall(st, need, { blobs: [], history: [], compare: [], page: own, ...(pl ? { pulls: pl } : {}) });
    if (!res.ok) return res;
    // the page's own items that fail are asked again next cycle; only a refusal of the call fails the read
    if (res.json.state !== 'ok') return { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter };
    return { ok: true };
  }

  // ---------- what waits on the owner, read first (S-027 AC6) ----------
  /** Whether a source of what waits in this project is still to come: until none is, the count there carries its plus sign. */
  function countOut(st) {
    if (!st.tree || !st.checksRead || st.failure || st.pollOk !== true) return true;
    const need = missing(st);
    if (need.shas.length || need.history.length || need.compare.length || need.dates.shas.length || need.dates.history.length) return true;
    if (st.project.deploysNeedOwner === true && st.checksState !== 'ok') return true;
    const dp = deploysDue(st);
    if (dp.deployments.length || dp.deploymentStatuses.length || cardReads(st).length) return true;
    // the open pull requests that may be recording an answer, by their files; the closed ones where a question is held
    for (const pr of pullsOf(st)) if (canRecord(pr, st.project) && pr.headSha && (st.files.get(pr.number) || {}).headSha !== pr.headSha) return true;
    if (st.closed.state !== 'done' && heldQuestions(st).length) return true;
    const open = new Set(pullsOf(st).map((p) => p.number));
    return [...st.asking.recorded].some(([n, num]) => st.tree.has(`questions/${n}.md`) && !open.has(num) && !['open', 'merged', 'closed'].includes((st.single.get(num) || {}).state));
  }
  /**
   * Whether every source of what waits in a project has been in once in this opening (the plain number then stands, and
   * later reads change it), and whether its records are all read now.
   */
  desk.countIn = (name) => {
    const st = states.get(name);
    if (!st) return false;
    try {
      if (!st.countWas && !countOut(st)) st.countWas = true;
    } catch {
      // records the read model can't take: not known to be whole
    }
    return st.countWas === true;
  };
  /** The same as the reads stand now, for the comparison that goes after them (S-038): what they brought may ask for one more. */
  const allIn = (st) => { try { return !countOut(st); } catch { return false; } };
  /** Whether a project's needed records are all read, those a merge card's state is told from among them. */
  desk.recordsIn = (name) => {
    const st = states.get(name);
    if (!st || !st.tree) return false;
    const need = missing(st);
    return !need.shas.length && !need.history.length && !need.compare.length;
  };
  /** Whether a missing card's wait began at a commit whose place on main is not read yet (S-023 AC2). */
  const cardUnplaced = (st) => Boolean(st.cards) && missingCards(st.tree, recordsFor(st)).some((x) => {
    const c = st.cards.get(x.path);
    const began = c && c.commits && waitBegan(c.commits, c.versions, x.gate, x.card, c.pages < c.last);
    return Boolean(began) && !pageOf_(st).placed(began);
  });
  /**
   * How many of main's pages one call asks for. Twice as many while the page fills from a set, where calls run out before
   * requests do: up to six requests more keep a call (S-027 AC8).
   */
  const listAtOnce = (st) => (filling(st) ? 12 : 6);
  /** Main's newest pages still to read, only until they hold that commit; none past the key's room. */
  const listPages = (st) => (pagePart(st, listAtOnce(st), missing(st)) || []).filter(ofMain);
  // GitHub is asked six requests at a time in one call (github.js readBlobs), so a call of six answers in one wait
  const AT_ONCE = 6;
  // the answer records read in the room these calls leave: main's tree alone says that a question is answered
  const ANSWERS_READ = 5;
  /**
   * The blob calls the sources of what waits still need, as the reads stand: { need, calls }, each call { cost, needed,
   * units, … (blobCall's batch) }. The reads the project's read is made of (`needed`) and the others never share a call,
   * so one of the others failing never fails a needed one. `tried` those asked for already.
   */
  function countPlan(st, tried) {
    const need = missing(st);
    const dp = deploysDue(st);
    const ex = extrasDue(st);
    const units = [];
    const unit = (key, value, cost, needed = false) => { if (!tried.has(`${key} ${JSON.stringify(value)}`)) units.push({ key, value, cost, needed }); };
    for (const x of dp.deployments) unit('deployments', x, 1);
    for (const x of dp.deploymentStatuses) unit('deploymentStatuses', x, 1);
    for (const x of need.dates.history) if (!historyWaits(st).has(x)) unit('history', x, 2);
    for (const x of need.dates.shas) if (!st.blobFailed.has(x)) unit('blobs', x, 1);
    for (const x of ex.files) unit('files', x, 1);
    for (const x of ex.prs) unit('prs', x, PR_COST);
    if (ex.closed) unit('closed', ex.closed, CLOSED_COST);
    // a missing card's history, and main's newest commits, which say when the one that began the wait reached main
    const cards = cardReads(st);
    for (const x of cards) unit('cards', x, 1);
    if (cards.length && !st.page.pinned && st.treeGot) st.page.head(st.head);
    // and when a waiting file reached main (S-023 AC1): main's newest page side by side with its history, asked for once
    const dating = need.dates.history.concat(need.history).filter((p) => !historyWaits(st).has(p));
    const ofLine = mainReads(st, BLOB_BATCH, datedByMain(st).some((p) => dating.includes(p)));
    const twice = (x) => x.k === 'list' && ofLine.some((y) => y.k === 'list' && y.sha === x.sha && y.page === x.page);
    if (cards.length || cardUnplaced(st)) for (const x of listPages(st)) if (!twice(x)) unit('page', x, 1);
    for (const x of ofLine) unit('main', x, 1);
    const finding = units.some((u) => u.key === 'deployments');
    for (const x of need.compare) unit('compare', x, 1, true);
    for (const x of need.history) unit('history', x, 2, true);
    for (const x of need.shas) unit('blobs', x, 1, true);
    if (!units.length) return { need, calls: [] };
    const start = (needed) => ({ cost: 0, needed, units: [], blobs: [], history: [], compare: [] });
    const put = (c, u) => {
      c.cost += u.cost;
      c.units.push(u);
      if (u.key === 'closed') c.closed = u.value;
      else (c[u.key] = c[u.key] || []).push(u.value);
    };
    if (finding) {
      // the deployments go first, in a call that answers in one wait, since their statuses can be asked for only then
      const c = start(false);
      for (const u of units) if (!u.needed && (u.key === 'deployments' || c.units.length < AT_ONCE) && c.cost + u.cost <= BLOB_BATCH) put(c, u);
      return { need, calls: [c] };
    }
    const calls = [];
    let cur = null;
    for (const u of units) {
      if (!cur || cur.needed !== u.needed || cur.cost + u.cost > BLOB_BATCH) calls.push((cur = start(u.needed)));
      put(cur, u);
    }
    const spare = calls.filter((c) => !c.needed).pop();
    if (spare) {
      const items = new Set([...st.tree.keys()].map((p) => (/^(?:queue|questions)\/([PQ]-\d+)-/.exec(p) || [])[1]).filter(Boolean));
      let n = 0;
      for (const [path, e] of [...st.tree].reverse()) {
        const name = questionAnswerName(path);
        if (n >= ANSWERS_READ || spare.cost >= BLOB_BATCH) break;
        if (!name || !items.has((/^([PQ]-\d+)-/.exec(name) || [])[1])) continue;
        const kind = recordKind(path, st.project.model);
        if (!kind || blobCache.has(cacheKey(kind, e.sha)) || need.byPath.has(path) || st.blobFailed.has(e.sha)) continue;
        need.byPath.set(path, { path, sha: e.sha, kind });
        spare.blobs.push(e.sha);
        spare.cost += 1;
        n += 1;
      }
    }
    return { need, calls };
  }
  /**
   * The first calls of an opening's reads of a project: those that say what waits on the owner there, and nothing beside
   * them (S-027 AC6), side by side where one does not wait for another's answer, each answer drawn as it lands. Within
   * the cycle's cap. Null once done or the cap is reached; a failure where a needed read's call failed, as blobPhase's.
   */
  async function countPhase(st) {
    const tried = new Set();
    let compared = !st.pageWanted; // S-038: whether the page's comparison with main has begun, and what refused it
    let refusal = null;
    const part = () => { try { if (opts.onPart) opts.onPart(); } catch { /* the cycle's end draws it */ } };
    for (;;) {
      const left = callsLeft(st) - (st.pageWanted ? 1 : 0);
      if (left <= 0) return null;
      const { need, calls } = countPlan(st, tried);
      if (!calls.length) break;
      let failed = null;
      let progress = false;
      let needed = false;
      // the needed reads are placed first where the cap cannot take them all
      const first = [...calls].sort((a, b) => b.needed - a.needed);
      // every project's ready-made list stays grey until the stop record is read (S-027 AC2, AC9): it goes with the first of
      // these calls that has room for it, and where none has, one call is kept for it (readStop). On Service-Desk's own page,
      // which has calls to spare (callsLeft), it goes alone after them, so that GitHub slow to give it holds up nothing else
      const sha = st.project.repo === STOP_REPO && !st.pageWanted ? stopDue() : null;
      // with others once a check: where that call stopped before it, it is asked for alone
      const with_ = sha && stop.rode !== st.polls && room({ st, need }) >= 1 && first.slice(0, left).find((c) => c.cost < BLOB_BATCH);
      if (with_) { with_.stop = sha; stop.rode = st.polls; }
      const now_ = first.slice(0, sha && !with_ ? left - 1 : left);
      if (!now_.length) return null;
      const out = Promise.all(calls.filter((c) => now_.includes(c)).map(async (c) => {
        // what is asked for here and not had is asked for again by the reads after these, or at the next cycle
        for (const u of c.units) if (!u.needed) tried.add(`${u.key} ${JSON.stringify(u.value)}`);
        const r = await blobCall(st, need, c);
        if (c.needed) needed = true;
        if (c.needed && r.progress) progress = true;
        const bad = !r.res.ok ? r.res : r.res.json.state !== 'ok' ? { ok: false, reason: r.res.json.reason || 'github', retryAfter: r.res.json.retryAfter } : null;
        if (bad && (c.needed || refused(bad)) && !failed) failed = bad;
        else if (!bad) part();
      }));
      // S-038: every source of what waits is in, and what is asked for here only adds to it: the comparison with main starts beside
      // these calls, once they are out, and need not wait for a set's new records (S-027 AC4: after what waits, before the rest)
      if (!compared && anySet(st) && allIn(st)) {
        compared = true;
        st.compared = st.polls;
        st.compareNo = null;
        if (st.project.repo === STOP_REPO) readStop().catch(() => {}); // its own call first, as after these reads
        Promise.resolve(comparePhase(st)).then((no) => { refusal = no; st.compareNo = no; }, () => {});
      }
      await out;
      if (failed || refusal) return failed || refusal;
      if (needed && !progress) return { ok: false, reason: 'github' };
      // which questions are held, and which of them a closed pull request answered, from what is read so far (AC77)
      noteAsking(st);
    }
    desk.countIn(st.project.name);
    return null;
  }

  async function blobPhase(st) {
    const counting = opts.j11 && !desk.countIn(st.project.name);
    if (counting) {
      const bad = await countPhase(st);
      if (bad) return bad;
      // the rows are in: then their times, with two calls kept for the stop record and the comparison below. A core screen
      // shows none of these times, so there its own further reads go first
      movesPhase(st, opts.onTimeline && !opts.onTimeline() ? 3 : 2).catch(() => {});
    } else if (st.movesLate) movesPhase(st).catch(() => {});
    // S-027 AC9, AC4: then the stop record, and the page's comparison with main and its branches, in calls of their own
    if (st.project.repo === STOP_REPO) await readStop(counting && !st.pageWanted);
    const no = st.compared === st.polls && !st.comparing ? st.compareNo : await comparePhase(st); // not at once again where it was made beside the reads above: what refused it then stands
    if (no) return no;
    // S-026 AC1: the desk's own reads are placed first in each call; the page's part takes what is left of the call's 25
    // within the room above the raised floor
    let pageCalls = 0;
    for (; callsLeft(st) > 0;) {
      const need = missing(st);
      if (!need.shas.length && !need.history.length && !need.compare.length) break;
      // the cycle's last call is the page's alone when the desk's own reads took the others (pageOnlyCall)
      if (callsLeft(st) === 1 && !pageCalls) {
        const own = await pageOnlyCall(st, need);
        // S-025 AC10 (Reviewer N1): a call holding only the page's reads fails the project's read only when GitHub or
        // the desk's sign-in refuses it; any other failure leaves those reads to be asked again next cycle
        if (own && !own.ok && refused(own)) return own;
        if (own) break;
      }
      // J12 rides in the cycle's first blob call when one is due (A3: a head change adds its first
      // page to that minute's call), within what is left of the budget.
      const pl = !st.cycleBlobCalls ? pullsNext(st) : null;
      const [batch] = batches(need.shas, need.history, pl ? BLOB_BATCH - PULLS_COST : BLOB_BATCH, need.compare);
      if (pl) batch.pulls = pl;
      const used = batch.blobs.length + 2 * batch.history.length + batch.compare.length + (pl ? PULLS_COST : 0);
      batch.page = pagePart(st, BLOB_BATCH - used, need);
      if (batch.page) pageCalls += 1;
      const { res, progress, pageGot } = await blobCall(st, need, batch);
      if (!res.ok) return res;
      if (res.json.state !== 'ok') return { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter };
      if (!progress && !pageGot) return { ok: false, reason: 'github' };
    }
    const left = missing(st);
    if (left.shas.length || left.history.length || left.compare.length) return { ok: false, pending: true };
    noteAsking(st);
    for (; callsLeft(st) > 0;) {
      const no_ = await comparePhase(st);
      if (no_) return no_;
      // the calls that read what is newer than a set are kept for it until its list is confirmed: its records land last
      if (callsLeft(st) <= (filling(st) && !(st.page.set && st.page.done()) ? NEWER_CALLS : 0)) break;
      const need = missing(st);
      if (callsLeft(st) === 1 && !pageCalls) {
        const own = await pageOnlyCall(st, need);
        if (own && !own.ok) return own.reason === 'rate-limit' ? own : { ok: true };
        if (own) break;
      }
      const pl = pullsNext(st);
      const ex = extrasDue(st);
      const cd = commitsDue(st);
      const dp0 = deploysDue(st);
      // The deployments reads take only the room left in the call's 25 after the reads before them (Reviewer N5);
      // what does not fit is asked for in the next call.
      let left = BLOB_BATCH - (pl ? PULLS_COST : 0) - ex.files.length - (ex.closed ? CLOSED_COST : 0) - ex.prs.length * PR_COST - (ex.usage ? USAGE_COST : 0);
      const dp = { deployments: dp0.deployments.slice(0, Math.max(0, left)) };
      left -= dp.deployments.length;
      dp.deploymentStatuses = dp0.deploymentStatuses.slice(0, Math.max(0, left));
      left -= dp.deploymentStatuses.length;
      const fixed = left;
      const firsts = cd.first.slice(0, Math.min(COMMITS_PER_CALL, Math.max(0, Math.floor(fixed / COMMITS_COST))));
      const budget = fixed - firsts.length * COMMITS_COST;
      // The MD sandbox (opts.j11) asks for its optional blobs before the rulings' history reads, so
      // its screens fill in the first cycle; without it the order is M2's.
      // With nothing of the 25 left (J12, J20 and J24's reads take it all), no optional blob rides this
      // call: `batches` always places one, which would take the call past its 25.
      // A failed read stops its call, so those that failed wait for the others: a text that cannot be read never keeps
      // the histories from being asked for (S-023 AC3).
      const untried = need.optional.shas.filter((x) => !st.blobFailed.has(x));
      const unasked = need.optional.history.filter((x) => !historyWaits(st).has(x));
      const [batch] = budget <= 0 ? [] : opts.j11 && need.optional.shas.length && (untried.length || unasked.length) ? batches(untried, untried.length ? [] : unasked, budget)
        : batches(need.optional.shas, need.optional.history, budget);
      const b = batch || { blobs: [], history: [], compare: [] };
      if (pl) b.pulls = pl;
      if (ex.files.length) b.files = ex.files;
      if (ex.closed) b.closed = ex.closed;
      if (ex.prs.length) b.prs = ex.prs;
      if (ex.usage) b.usage = true;
      if (dp.deployments.length) b.deployments = dp.deployments;
      if (dp.deploymentStatuses.length) b.deploymentStatuses = dp.deploymentStatuses;
      // The retries take what room is left in this call (J24: a first commits read rides with J20's read of the same
      // head; one with no such read to ride, and a retry, never make a call of their own).
      const used = b.blobs.length + 2 * b.history.length;
      const room_ = Math.max(0, budget - used);
      const retries = [...cd.wait, ...cd.retry].slice(0, Math.max(0, Math.min(COMMITS_PER_CALL - firsts.length, Math.floor(room_ / COMMITS_COST))));
      if (firsts.length || retries.length) b.commits = [...firsts, ...retries];
      const deskAny = b.blobs.length || b.history.length || pl || ex.any || firsts.length || dp.deployments.length || dp.deploymentStatuses.length;
      // then what says when a waiting file reached main (S-023 AC1), and the page's reads (S-025), in what is left of the call
      b.main = mainReads(st, room_ - retries.length * COMMITS_COST);
      b.page = pagePart(st, room_ - retries.length * COMMITS_COST - b.main.length, need, false, b.main);
      if (b.page) pageCalls += 1;
      if (!deskAny && !b.page && !b.main.length) break;
      const { res, progress, pulled, extras, pageGot } = await blobCall(st, need, b);
      // An optional read that fails is tried again on a later cycle (a J12 read after its backoff);
      // it never fails the project, except a rate limit, which every read must respect.
      if (!res.ok || res.json.state !== 'ok') {
        if (res.ok && res.json.reason === 'rate-limit') return { ok: false, reason: 'rate-limit', retryAfter: res.json.retryAfter };
        break;
      }
      const dpGot = dp.deployments.some((k) => (st.deploys.shas.get(k) || {}).poll === st.polls)
        || dp.deploymentStatuses.some((k) => (st.deploys.statuses.get(k) || {}).poll === st.polls);
      if (!progress && !pulled && !extras && !dpGot && !pageGot && !b.page && !b.main.length) break;
    }
    return { ok: true };
  }

  // ---------- a record the owner opens (S-020 AC13) ----------
  /** What the desk holds of the record open in the reader: { state: 'read', text }, 'reading' or 'failed'; null when it reads none there. */
  function openedState(st) {
    const o = st.opened;
    const e = o && st.tree ? st.tree.get(o.path) : null;
    if (!e) return null;
    // its text read when it was opened, for the page, or for the desk's own list (a record that keeps its words)
    const rec = recordsFor(st).get(o.path);
    const text = [o.texts.get(e.sha), st.page && st.page.state.texts.get(e.sha), rec && rec.text].find((x) => typeof x === 'string');
    if (text !== undefined) return { state: 'read', text };
    return { state: o.tries >= STRIKES ? 'failed' : 'reading', sha: e.sha };
  }
  /** The one read it needs, a call of its own within the cycle's cap (S-020:553), asked again each cycle while it stays open unread. */
  async function openPhase(st) {
    const o = st.opened;
    const want = openedState(st);
    if (!want || want.state === 'read' || o.asking || o.triedAt === st.polls || callsLeft(st) <= 0 || clock.now() < st.retryUntil) return;
    o.asking = true;
    o.triedAt = st.polls;
    st.blobCalls++;
    st.cycleBlobCalls = (st.cycleBlobCalls || 0) + 1;
    let text = null;
    try {
      const res = await call('/api/blobs', { project: st.project.name, blobs: [want.sha], history: [] });
      text = res.ok && res.json && res.json.blobs ? res.json.blobs[want.sha] : null;
      if (res.ok && res.json && res.json.reason === 'rate-limit' && res.json.retryAfter) st.retryUntil = Math.max(st.retryUntil, clock.now() + res.json.retryAfter * 1000);
    } finally {
      o.asking = false;
    }
    if (typeof text === 'string') { o.texts.set(want.sha, text); o.tries = 0; } else o.tries += 1;
    desk.redraw();
  }
  /**
   * The record open in the reader (`path`, or null once it is closed): one the list names and does not read is read now,
   * once for each text in this opening, never before it is opened. Returns what the desk holds of it (openedState).
   */
  desk.openRecord = (name, path) => {
    const st = states.get(name);
    if (!st || !opts.j11) return null;
    if (!path || !openedFile(path)) { if (st.opened) st.opened.path = null; return null; }
    st.opened = st.opened || { path: null, texts: new Map(), tries: 0, asking: false, triedAt: null };
    if (st.opened.path !== path) Object.assign(st.opened, { path, tries: 0, triedAt: null });
    const got = openedState(st);
    // drawn first, then asked: the answer draws the page again
    if (got && got.state !== 'read' && desk.running && isVisible()) Promise.resolve().then(() => openPhase(st)).catch(() => {});
    return got;
  };

  // ---------- a card that went missing (S-023 AC2, AC3) ----------
  /**
   * The reads a missing card's due time still needs: its status file's history up to main's head, then the file as it
   * stood at the first parents of its latest commits, back to the first that does not show the wait, two at a time (page
   * items, one request each). `st.cards` holds what is read, for this opening: path -> { head, commits, last, versions,
   * tries }. None while no card is missing.
   */
  function cardReads(st) {
    if (!opts.j11 || !st.tree || !st.head) return [];
    const now_ = missingCards(st.tree, recordsFor(st));
    st.cards = st.cards || new Map();
    for (const path of [...st.cards.keys()]) if (!now_.some((x) => x.path === path)) st.cards.delete(path);
    const out = [];
    for (const x of now_) {
      if (!st.cards.has(x.path)) st.cards.set(x.path, { head: null, commits: null, last: 1, pages: 0, versions: new Map(), tries: { n: 0, cycle: null, first: null } });
      const c = st.cards.get(x.path);
      if (c.tries.cycle === st.polls) continue;
      if (c.head !== st.head) { out.push({ k: 'history', path: x.path, sha: st.head, page: 1 }); continue; }
      const refs = versionsNeeded(c.commits, c.versions, x.gate, x.card, c.pages < c.last, 2);
      if (refs.length) out.push(...refs.map((ref) => ({ k: 'fileAt', path: x.path, ref })));
      else if (c.pages < c.last && stillWaits(c, x)) out.push({ k: 'history', path: x.path, sha: st.head, page: c.pages + 1 });
    }
    return out.slice(0, BLOB_BATCH);
  }
  /** Whether every version read of a status file shows the wait, so its start is further back. */
  const stillWaits = (c, x) => c.commits.every((k) => { const p = k.parents && k.parents[0]; return p && c.versions.has(p.sha) && waitsOnCard(c.versions.get(p.sha), x.gate, x.card); });
  /**
   * The further calls those reads make, and those that place a waiting step on main (mainReads), within the cycle's cap; a
   * read that fails is asked again at the next cycle. No other record's read shares them, so none failing keeps them back.
   */
  async function cardPhase(st) {
    while (callsLeft(st) > 0) {
      const items = cardReads(st);
      const ofLine = mainReads(st, BLOB_BATCH - items.length);
      if (!items.length && !ofLine.length) return;
      st.blobCalls++;
      st.cycleBlobCalls = (st.cycleBlobCalls || 0) + 1;
      const res = await call('/api/blobs', { project: st.project.name, blobs: [], history: [], page: [...items, ...ofLine] });
      const got = res.ok && res.json && Array.isArray(res.json.page) ? res.json.page : [];
      applyCards(st, items, got);
      if (ofLine.length) applyMain(st, ofLine, ofLine.map((_, i) => got[items.length + i] || { ok: false }));
      if (!res.ok || res.json.state !== 'ok') return;
    }
  }
  /** Those reads' answers: a missing card's history on main, or its status file as it stood at a commit. */
  function applyCards(st, items, got) {
    items.forEach((it, i) => {
      const c = st.cards.get(it.path);
      const a = got[i];
      // no such file at that commit is an answer: before it, no wait
      const absent = it.k === 'fileAt' && a && a.status === 404;
      if (!a || (!a.ok && !absent) || (it.k === 'history' && !Array.isArray(a.commits))) {
        if (c.tries.cycle !== st.polls) c.tries = { n: c.tries.n + 1, cycle: st.polls, first: c.tries.first == null ? clock.now() : c.tries.first };
        return;
      }
      if (c.tries.cycle !== st.polls) c.tries = { n: 0, cycle: null, first: null };
      if (it.k === 'fileAt') { c.versions.set(it.ref, absent ? null : a.text); return; }
      c.last = Math.max(it.page, a.last || 1);
      c.commits = it.page === 1 ? a.commits : [...c.commits, ...a.commits];
      c.pages = it.page;
      c.head = it.sha;
    });
  }

  async function cycle(st) {
    st.pending = true;
    st.polling = true;
    if (opts.ready) await held();
    const treeHere = st.head ? null : loadTree(st); // after held(): what a shown page keeps is taken in first
    const gen = st.closedGen;
    const start = clock.now();
    st.lastPollStart = start;
    st.polls++;
    st.cycleBlobCalls = 0; // the read cycle's blob calls, the owner's "Earlier" among them, at most 6 (S-020:553)
    const etags = {};
    for (const [u, tag] of Object.entries(st.etags)) etags[u] = tag;
    let res = null;
    let outcome;
    try {
      // AC79: the candidates' conditional reads ride the poll call, read last by the function (J1, J6).
      const jobsSent = jobsDue(st);
      const pollBody = { project: st.project.name, head: st.head, etags: st.head ? etags : {} };
      if (jobsSent) pollBody.jobs = pollPart(st.jobs);
      // J22 (AC80): the owner check for at most 3 heads, read after the core reads and before `jobs` (J1, J6).
      const owner = ownerChecksDue(st);
      if (owner) pollBody.ownerChecks = owner;
      // S-020 piece 10 (J15): the runs at work, read last, at each poll; S-026 AC1: only with room for their 3 above the
      // raised floor (a poll's part has no room before GitHub has reported the hour)
      await loadPage(st);
      if (treeHere) await treeHere;
      const keptTree = st.head ? null : st.keptTree;
      if (keptTree) pollBody.head = keptTree.commit;
      if (st.pageWanted && room() >= ACTIVE_PRICE) pollBody.active = activePart(st);
      res = await call('/api/poll', pollBody);
      st.polling = false;
      pfTurn();
      if (!res.ok || res.json.state === 'cant-read') st.treeGot = false;
      if (!res.ok) {
        outcome = res;
      } else if (res.json.state === 'cant-read') {
        outcome = { ok: false, reason: res.json.reason || 'github', retryAfter: res.json.retryAfter, words: res.json.words };
      } else {
        if (jobsSent) applyPollAnswer(st.jobs, new Set(pollBody.jobs.heads.map((x) => x.sha)), res.json.jobs);
        outcome = applyPoll(st, res.json, keptTree);
        if (st.head) st.keptTree = null;
        st.pollOk = outcome.ok;
        if (outcome.ok) pruneWaits(st);
        if (pollBody.ownerChecks) applyOwnerChecks(st, pollBody.ownerChecks, res.json.ownerChecks, res.json.ownerCheckEtags);
        if (pollBody.active) applyActive(st, res.json.active);
        // S-025 AC4: the page's read is pinned to the head when the page is first shown (or a card needs the commit
        // list); a head move after is a compare the page's reads make first
        if (st.head && st.treeGot && (st.page.pinned || st.pageWanted || cardsNeedMain(st))) st.page.head(st.head);
        greyEarly(st);
        if (st.tree) {
          st.j22.lastSolo = 0;
          forgetDeploys(st);
          const blobs = await blobPhase(st);
          // A blob failure outranks the poll's own outcome; "still checking" only replaces a success.
          if (!blobs.ok && (outcome.ok || !blobs.pending)) outcome = blobs;
          // J22 (AC80): each head's verdict call, only after a blob phase that returned `ok`; then the
          // reads the page's marks wait on. Both optional, outside the cycle's MAX_BLOB_CALLS_PER_CYCLE.
          if (opts.j11 && blobs.ok) await verdictPhase(st);
          if (opts.j11) await waitedPhase(st);
          // AC79: optional, after the project's own reads; it never touches the outcome.
          await jobsPhase(st);
          // S-023 AC3: the further call a missing card's due time needs, only while there is one
          if (blobs.ok) await cardPhase(st);
          if (blobs.ok) await openPhase(st);
        }
      }
    } catch (err) {
      // Record content the page's parsers didn't anticipate must not end this project's polling:
      // the project can't be read this cycle, and the next poll is still scheduled.
      outcome = { ok: false, reason: 'page', words: `${REASON_WORDS.page} (${errorText(err)})` };
    }
    // A 403 from the function means the Access session is gone; any project's says so.
    st.signedOut = Boolean(res && res.reason === 'signed-out');
    desk.signedOut = [...states.values()].some((x) => x.signedOut);
    if (outcome.ok) {
      st.lastSuccessAt = clock.now();
      st.failure = null;
      st.checking = false;
    } else if (outcome.pending) {
      // Review N1: the cycle's call budget ran out while reads were still arriving. Not a failure:
      // the project is "Checking…" until a cycle completes (readState).
      st.checking = true;
      st.failure = null;
    } else {
      st.checking = false;
      if (outcome.reason === 'rate-limit' && outcome.retryAfter) st.retryUntil = clock.now() + outcome.retryAfter * 1000;
      let words = outcome.words || REASON_WORDS[outcome.reason];
      if (outcome.reason === 'rate-limit') words = `${REASON_WORDS['rate-limit']}; next read after ${new Date(st.retryUntil).toISOString().slice(11, 16)} UTC`;
      if (outcome.reason === 'signed-out') words = 'Signed out — reload to sign in';
      fail(st, outcome.reason, words);
    }
    // AC77 (draft 8): a closed read due but not made this cycle (a held question's raised time not
    // read, or the read stopped first) counts as failed: the hold stands, a tapped item may show, and
    // it is tried again at the next poll. Asked for again while this cycle was past its reads, it waits
    // for the next poll, where it rides (draft 9, Desk 5).
    try {
      if (st.closed.state === 'none' && st.closedGen === gen && st.tree && heldQuestions(st).length) {
        st.closed = { state: 'failed', pulls: [], poll: st.polls, gen };
      }
    } catch {
      // a model that can't be built holds no question to wait for
    }
    if (st.closed.gen === st.closedGen && (st.closed.state === 'done' || st.closed.state === 'failed')) st.closedSettled = true;
    // S-025 AC11: a finished read at which the page's list is whole moves the list's as-of time on. L-0093: not while a
    // read of the page's own (a commit-list page, a branches page or a compare) has failed and is not read since, so
    // "Can't read since" and the Now row hold the time the list was last read whole while only those reads fail; unless
    // a read added to the list meanwhile (a compare bringing a push's commits: the reader's version moved), so the time
    // always names the newest read the drawn list holds. L-0093 (B2): at a later open, the list is read whole in this
    // opening only once its first branches round has answered to its last page (AC6); until then the time is the kept
    // read's, and pageAsOfVersion starts as the restored read's version (loadPage)
    if (outcome.ok && st.page && st.page.checked && st.page.done() && setSure(st) && (!st.page.restored || st.page.branchesChecked)
      && (!st.page.failing || st.page.version !== st.pageAsOfVersion)) {
      // N-2 (the sweep): the time the cycle began, before its poll read main's head, not the time it ended: an event made
      // while the cycle ran may be missing from the list, and Mark as seen writes up to this time, so it must not pass
      // over such an event
      st.pageAsOf = start;
      st.pageAsOfVersion = st.page.version;
    }
    if (st.project.repo === STOP_REPO) readStop();
    if (outcome.ok) {
      st.movesLate = movesDue(st).length > 0 && !st.movesOut && callsLeft(st) <= 0;
      movesPhase(st).catch(() => {});
    }
    settled(st);
  }
  /** A cycle, or a page's further calls, at their end: what is read is kept and drawn, and the next is set. */
  function settled(st) {
    if (unwritten) persist();
    savePage(st);
    st.pending = false;
    st.polling = false;
    if (small) { small.head(st.project.name, st.head); small.turn(); }
    // A throw while the page renders (or builds the model it renders) must never stop polling
    // (review N4): the next poll is scheduled whatever onChange does.
    try {
      onChange();
    } catch {
      // The page shows its own error state (page.js); here the only job is to keep polling.
    } finally {
      schedule(st);
      // J23: the portfolio's read, waiting its turn behind the projects' polls, goes once none is under way.
      pfTurn();
      moreFill(st);
    }
  }

  function schedule(st) {
    if (st.timer != null) clock.clearTimeout(st.timer);
    st.timer = null;
    if (!desk.running || !isVisible() || st.pending || (st.project.model === 'none' && !st.pageWanted)) return; // S-036 AC7: the portfolio is read as a project only while its page is shown
    // S-036 AC8: the portfolio's page, once read whole or where a read of it failed, is checked every 5 minutes as its other reads
    // are (J23), so a page left open all day takes 288 of the day's requests at Cloudflare and not 1,440
    const every = st.project.model === 'none' && (st.failure || (st.lastSuccessAt != null && desk.pageReads(st.project.name).done)) ? PORTFOLIO_POLL_MS : POLL_MS;
    const at = Math.max(st.lastPollStart + every, st.retryUntil, clock.now());
    st.dueAt = at;
    st.timer = clock.setTimeout(() => {
      st.timer = null;
      if (desk.running && isVisible() && !st.pending) cycle(st);
    }, at - clock.now());
  }

  desk.start = () => {
    desk.running = true;
    desk.visibleSince = clock.now();
    for (const st of states.values()) schedule(st);
    // J23: the opening's first portfolio read is made at once, after the projects' first polls.
    pfSchedule();
  };
  desk.stop = () => {
    desk.running = false;
    for (const st of states.values()) {
      if (st.timer != null) clock.clearTimeout(st.timer);
      st.timer = null;
    }
    if (pf && pf.timer != null) clock.clearTimeout(pf.timer);
    if (pf && pf.deadline != null) clock.clearTimeout(pf.deadline);
    if (pf) Object.assign(pf, { timer: null, turn: false, deadline: null });
  };
  desk.visibilityChanged = () => {
    if (isVisible()) {
      desk.visibleSince = clock.now();
      // AC77 (drafts 8 and 9): a return to the foreground runs the closed read again for a project
      // holding a question, riding its next poll: at once if the last poll started 60 seconds ago or
      // more, else at that poll's 60-second mark (A2's one poll a minute; Desk 5).
      for (const st of states.values()) {
        closedAgain(st, { keepAsking: true });
        schedule(st);
        back(st);
        if (small && st.pageWanted) small.shown(st.project.name);
      }
      if (homeLists) homeLists.turn();
      // J23: on its own 5 minutes: at once if its last read started 5 minutes ago or more, else at that mark.
      pfSchedule();
    } else {
      for (const st of states.values()) {
        if (st.timer != null) clock.clearTimeout(st.timer);
        st.timer = null;
        if (st.ask) st.ask.turn();
      }
      if (pf && pf.timer != null) clock.clearTimeout(pf.timer);
      if (pf) Object.assign(pf, { timer: null, turn: false });
    }
    try {
      onChange();
    } catch {
      // As in cycle: a failed render never changes what is polled.
    }
  };
  desk.model = (name) => {
    const st = states.get(name);
    return buildModel({
      project: st.project, config, tree: st.tree, records: recordsFor(st), history: historyFor(st),
      pullPages: st.pullRaws || [], checkPages: st.checksRead ? st.checkRaws : null, checksState: st.checksState,
      now: new Date(clock.now()), withdrawn: st.withdrawn, compare: compareFor(st), queueRead: st.treeGot !== false,
      asking: { files: st.files, recorded: st.asking.recorded, ended: st.asking.ended, hereInstead: st.asking.hereInstead, seen: st.asking.seen },
      jobs: st.jobs.verdicts,
    });
  };
  /**
   * AC74, AC77 (draft 8): a `?open=` arrival on a page already loaded (the service worker's message):
   * the closed read runs again, now, for each project holding a question.
   */
  desk.arrival = () => {
    for (const st of states.values()) if (closedAgain(st)) closedNow(st);
  };
  /**
   * AC74 (draft 8): whether a tapped item in this project may show: it holds no question, or the
   * closed read asked for last has answered or failed (a raised time not read counting as failed).
   */
  desk.closedSettled = (name) => {
    const st = states.get(name);
    if (!st || !st.tree) return true;
    if (st.closedSettled) return true;
    try {
      return heldQuestions(st).length === 0;
    } catch {
      return true;
    }
  };
  /** AC77: "Answer it here instead", on this device only. */
  desk.answerHere = (name, qname) => {
    const st = states.get(name);
    if (!st) return;
    st.asking.hereInstead.add(qname);
    persistAsking();
    try {
      onChange();
    } catch {
      // as in cycle
    }
  };
  /** J21 (AC78): read the usage again at the next blob call (a cost notification's tap). */
  desk.refreshUsage = () => {
    if (desk.usage.at != null) desk.usage.forced = true;
    const first = states.values().next().value;
    if (first && desk.running && !first.pending) {
      if (first.timer != null) clock.clearTimeout(first.timer);
      first.timer = null;
      cycle(first);
    }
  };
  /** Whether an answer link needs AC77's re-read first: the project's last read is more than 30 seconds old. */
  desk.needsRecheck = (name) => {
    const st = states.get(name);
    if (!st) return false;
    const last = Math.max(st.lastSuccessAt == null ? -Infinity : st.lastSuccessAt, st.recheckedAt == null ? -Infinity : st.recheckedAt);
    return !(clock.now() - last <= RECHECK_AFTER_MS);
  };
  /**
   * AC77's re-read before an answer link opens: one poll call, then at most one blob call with J20's
   * files for any new open pull request and, when the answer path has appeared, its blob. Returns
   * { ok } (false: the re-read failed, "The desk couldn't check just now").
   */
  desk.recheck = async (name, answerPath) => {
    const st = states.get(name);
    if (!st) return { ok: false };
    try {
      const etags = {};
      for (const [u, tag] of Object.entries(st.etags)) etags[u] = tag;
      const res = await call('/api/poll', { project: st.project.name, head: st.head, etags: st.head ? etags : {} });
      if (!res.ok || res.json.state === 'cant-read') return { ok: false };
      const out = applyPoll(st, res.json);
      if (!out.ok) return { ok: false };
      const files = [];
      for (const pr of pullsOf(st)) {
        if (!canRecord(pr, st.project) || !pr.headSha) continue;
        const f = st.files.get(pr.number);
        if (!f || f.headSha !== pr.headSha) files.push(pr.number);
      }
      const need = { byPath: new Map() };
      const blobs = [];
      const e = answerPath && st.tree ? st.tree.get(answerPath) : null;
      const kind = e ? recordKind(answerPath, st.project.model) : null;
      if (e && kind && !blobCache.has(cacheKey(kind, e.sha))) {
        blobs.push(e.sha);
        need.byPath.set(answerPath, { path: answerPath, sha: e.sha, kind });
      }
      if (files.length || blobs.length) {
        const r = await blobCall(st, need, { blobs, history: [], compare: [], files: files.slice(0, FILES_PER_CALL) });
        if (!r.res.ok || r.res.json.state !== 'ok') return { ok: false };
        if (blobs.length && !r.progress) return { ok: false };
        // Read at each pull request's current head, or the re-read failed (draft 9, Desk 1).
        const heads = new Map(pullsOf(st).map((p) => [p.number, p.headSha]));
        if (files.some((n) => { const f = st.files.get(n); return !f || f.headSha !== heads.get(n); })) return { ok: false };
      }
      noteAsking(st);
      st.recheckedAt = clock.now();
      return { ok: true };
    } catch {
      return { ok: false };
    } finally {
      try {
        onChange();
      } catch {
        // as in cycle
      }
    }
  };
  desk.cacheSize = () => blobCache.size;
  /**
   * J23 (stage 6b): the portfolio as last read, or null with no `portfolio` in J7 (6a's state) or outside
   * the MD sandbox: { repo, defaultBranch, head, headAt, tree, truncated, records (path → parsed), history (path → {
   * oldest, newest }, of the files waiting there), historyFailed (path → since when one asked for is not answered), lastSuccessAt,
   * failure: { kind: 'access' | 'other', reason, since } | null, readAt, checking, polls, blobCalls }.
   */
  desk.portfolio = () => (pf ? { ...pfConf, head: pf.head, headAt: pf.headAt, tree: pf.tree, truncated: pf.truncated, records: pfRecords(),
    history: pfHistory(), historyFailed: new Map(pfMissingHistory().filter((x) => pf.historyFailed.has(x.key)).map((x) => [x.path, pf.historyFailed.get(x.key).since])),
    lastSuccessAt: pf.lastSuccessAt, failure: pf.failure, readAt: pf.readAt, checking: pf.checking, polls: pf.polls, blobCalls: pf.blobCalls,
    extraReads: pf.extraReads, extraDue: [...pf.extraDue] } : null);
  /** J22 (the MD sandbox): what the board judges a project's pull requests from, as last read. */
  desk.j22 = (name) => {
    const st = states.get(name);
    return { ...j22Ctx(st), headPolls: (pr) => headPolls(st, pr), soloCalls: { verdict: st.j22.verdictCalls, waited: st.j22.waitedCalls, lastCycle: st.j22.lastSolo },
      filesTried: (n) => st.filesTried.get(n) || null };
  };
  /** J24 (the MD sandbox): each open pull request's commits as read in this opening, and the read's counts (tests). */
  desk.commits = (name) => {
    const st = states.get(name);
    return st ? st.j24.commits : new Map();
  };
  desk.j24 = (name) => {
    const st = states.get(name);
    return st ? { reads: st.j24.reads, calls: st.j24.calls, alone: st.j24.alone, tried: new Map(st.j24.tried) } : null;
  };
  /** AC80: the pull requests the page's marks wait on J20's read for (asked at each poll while it fails, HEAD_POLLS a head). */
  desk.setWaited = (name, numbers) => {
    const st = states.get(name);
    if (st) st.j22.waited = new Set(numbers || []);
  };
  /** J11 (the MD sandbox): the project's tree, its parsed records and its run pages, as last read. */
  desk.snapshot = (name) => {
    const st = states.get(name);
    const j = st.j12;
    return { tree: st.tree, records: recordsFor(st), history: historyFor(st),
      // S-023 AC3: since when a file's history, asked for, has not been had (AC16's can't-read state): path -> time
      historyFailed: new Map([...historyWaits(st)].map(([path, w]) => [path, w.since])),
      // and since when a file's text has not: path -> time
      textFailed: new Map([...(st.tree || [])].filter(([, e]) => st.blobFailed.has(e.sha)).map(([path, e]) => [path, st.blobFailed.get(e.sha)])),
      head: st.head, headAt: st.headAt,
      pullPages: st.pullRaws || [], checkPages: st.checksRead ? st.checkRaws : null, lastSuccessAt: st.lastSuccessAt,
      // S-023 AC2: what is read of each missing card's status file (cardReads), `failed` since when it can't be read
      cards: new Map([...(st.cards || [])].map(([path, c]) => [path, { commits: c.commits, more: c.pages < c.last, versions: c.versions, failed: c.tries.n >= STRIKES ? c.tries.first : null }])),
      // J25 (VT1): whether a blob's last read failed (`blobFailed(sha)`), for an optional record's "not available".
      blobFailed: (sha) => st.blobFailed.has(sha),
      // J12: the pull requests kept (null until a read has answered on this device), and how the reads stand.
      // current: the kept list is today's read at this head, with no failure since and no cold read under way (AC72).
      pulls: { list: j.pulls, left: st.openSeen ? [...st.openSeen.left.values()].map((x) => (x.entry.state === 'OPEN' && x.head === st.head ? { ...x.entry, wait: true } : x.entry)) : [], failure: j.failure, failedAt: j.failure ? j.failedAt : null, rate: j.rate === true, tooMany: j.tooMany, fieldError: j.fieldError, reading: Boolean(j.cold),
        current: pullsCurrent(st),
        // S-036 AC6: every one of them, as the timeline draws them (a ready-made list's), null where the page has none such
        all: everyPull(st) ? everyPull(st).list : null,
        // S-020: the device's first read of them is due or under way and none has failed, so what they say is not read yet
        // nor, where the page holds every one, while the first pages of a read are held for the next: more than those have changed
        unread: Boolean(opts.j11) && !j.failure && (everyPull(st) ? everyPull(st).more != null : st.project.model === 'v3' && j.day == null),
        // how far J12 reads them: never this way (a project of model v2.5), not to its end yet on this device, or to its end
        reach: everyPull(st) ? 'whole' : !opts.j11 || st.project.model !== 'v3' ? 'never' : j.day == null ? 'part' : 'whole' } };
  };
  return desk;
}

export const CALL_TIMEOUT_MS = 30_000;
const TIMED_OUT = Symbol('timed out');

/**
 * The page's call to the desk function (J6). Classifies what came back:
 * 403 → signed-out (the Access JWT is invalid); 5xx or a non-JSON answer → cloudflare (with the
 * Cloudflare error code when the page shows one); a failed fetch → network. A call that hasn't
 * answered in full within `timeoutMs` (30 s) is aborted and counts as network too (review N5), so
 * a hung request can never hold a project's cycle open.
 */
export async function callFunction(path, body, fetchImpl = fetch, { timeoutMs = CALL_TIMEOUT_MS } = {}) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      if (ctl) ctl.abort();
      resolve(TIMED_OUT);
    }, timeoutMs);
  });
  const timedOut = (status) => ({ ok: false, status, reason: 'network',
    words: `${REASON_WORDS.network} (no answer within ${Math.round(timeoutMs / 1000)} s)` });
  try {
    return await classify();
  } finally {
    clearTimeout(timer);
  }

  async function classify() {
    let res;
    try {
      res = await Promise.race([fetchImpl(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal: ctl ? ctl.signal : undefined,
      }), timeout]);
    } catch {
      return ctl && ctl.signal.aborted ? timedOut(0) : { ok: false, status: 0, reason: 'network' };
    }
    if (res === TIMED_OUT) return timedOut(0);
    if (res.type === 'opaqueredirect' || res.status === 403 || (res.status >= 300 && res.status < 400)) {
      return { ok: false, status: res.status, reason: 'signed-out' };
    }
    let text = '';
    try {
      text = await Promise.race([res.text(), timeout]);
    } catch {
      return ctl && ctl.signal.aborted ? timedOut(res.status) : { ok: false, status: res.status, reason: 'network' };
    }
    if (text === TIMED_OUT) return timedOut(res.status);
    return finish(res, text);
  }
}

function finish(res, text) {
  const code = /error(?: code)?:?\s*(1[0-9]{3})\b/i.exec(text);
  if (!res.ok) {
    return { ok: false, status: res.status, reason: 'cloudflare', cfError: code ? Number(code[1]) : null,
      words: `${REASON_WORDS.cloudflare} (HTTP ${res.status}${code ? `, Error ${code[1]}` : ''})` };
  }
  try {
    return { ok: true, status: res.status, json: JSON.parse(text), bytes: text.length };
  } catch {
    return { ok: false, status: res.status, reason: 'cloudflare', cfError: code ? Number(code[1]) : null,
      words: `${REASON_WORDS.cloudflare} (not JSON${code ? `, Error ${code[1]}` : ''})` };
  }
}

// ---------- the page reader (S-025), kept here beside the scheduler that sizes and sends its parts ----------

// A project's page's own reads (specs/S-025.md AC1 to AC4; S-026 AC1's order): what the page reads beside the desk's
// own reads, in the order it reads them, and what it keeps of them on the device. Pure: it plans the requests of a
// call's page part (src/lib/api.js `page`, one GitHub request an item, each priced 1) and takes their answers; the
// scheduler (src/lib/scheduler.js) sizes the part and makes the call.
//
// The order (AC2): the whole commit list at the pinned head (`commits?sha=<sha>`, 100 a page, no cap), and the branches
// (the GraphQL query, 100 a page) to their end; then, at the head the page reads at, the ledger's history and its
// versions, and each record file's history (its adding commit, AC1) and blob, the plans and specs first. A head move is
// read as a compare of the head read with the new head (AC4): ahead, its commits joined and the record set taken again
// from the desk's tree at the new head; anything else (behind, diverged, a commit GitHub no longer has) rewrites main,
// and the commits, places, adding commits and ledger versions are dropped and read again, the parsed records kept.

export const PAGE_LEDGER = 'docs/LEDGER.md';
// AC4: the kept read moves to a new store name when its form changes, and the old one is deleted (as the blob cache's
// keys are). v1 was kept under the project's bare name; v2 (S-020:510 and :120, L-0102) keeps a spec's history on main
// (`changes`), its first page while its last is read (`histFirst`) and the specs changed since it was read (`grown`).
// v3 keeps the same form, but a v2 store, written only by this item's earlier builds, may hold a history folded past
// commits it never saw, so it is deleted and never restored. v4 keeps the same form again, but a v3 store, written only
// by this item's earlier builds, may hold a removed record file's history, so it is deleted and never restored.
// S-036: a set's read also holds what the project's job read of the records (`facts`), each open branch's commits
// (`branchCommits`) and every pull request (`pulls`). One kept without them, by a desk before that, from before it was
// deployed or after going back to it, is held on to, but a ready-made list is asked for first (`keptShort`).
export const PAGE_STORE_VERSION = 4;
/** The commits after the first that touched a waiting step's file, newest first ({ sha, parent }): one may have brought it back. */
function touchedOf(path, pages) {
  if (!/^(queue|questions)\//.test(path) || !Array.isArray(pages) || pages.length !== 1) return {};
  let list = [];
  try { list = JSON.parse(pages[0]); } catch { return {}; }
  const touched = (Array.isArray(list) ? list : []).slice(0, -1).filter((c) => c && c.sha && c.parents && c.parents[0]).map((c) => ({ sha: c.sha, parent: c.parents[0].sha }));
  return touched.length ? { touched } : {};
}
export const pageStoreName = (project) => `${project}#page-v${PAGE_STORE_VERSION}`;
export const oldPageStoreNames = (project) => [String(project), `${project}#page-v2`, `${project}#page-v3`];
// AC3: a record file's history read answered with an error this many times (in as many read cycles) ends it for this
// opening: its events are drawn "time not recorded". A blob read the same.
export const STRIKES = 3;
// AC2: the branches are read again every 5 minutes, a round of their own.
export const BRANCH_ROUND_MS = 5 * 60_000;

const isSha = (v) => typeof v === 'string' && /^[0-9a-f]{40}$/.test(v);

// of the list's newest pages, the commits each held (AC6 of S-027: where a commit is on main, before the list is whole)
const LIST_PAGES_HELD = 30;
function freshList(sha) {
  return { sha, last: null, got: new Set(), done: false, on: new Map() };
}
function freshLedger(texts = new Map()) {
  // `at`: the head its history was read at; `shas`: the history's commits; `blob`: the ledger's blob in the tree read
  return { at: null, shas: [], got: new Set(), last: null, histDone: false, blob: null, versions: null, texts, oldest: null };
}

/**
 * The page reader for one project. `classOf(path)` gives a record file's read order (0 plans, 1 specs, 2 cards and
 * logs, 3 the rest) or null for any other path; `now()` is the clock.
 */
export function createPageReader({ classOf, now }) {
  const s = {
    pinned: null, cur: null, queued: null,
    list: freshList(null),
    commits: new Map(), // sha -> kept commit: the commits main holds
    extra: new Map(), // sha -> an adding commit a history gave that the commit list does not hold
    branches: { list: null, at: null, round: null, readAt: null },
    files: new Map(), // path -> blob sha: the record files at `cur` (the ledger apart)
    filesAt: null,
    texts: new Map(), // blob sha -> text: the parsed records' texts, kept across rewrites
    adding: new Map(), // path -> { sha } | { failed: n }
    histLast: new Map(), // path -> the last page of its history, when its first page named one past it
    // S-020:510 and :120: path -> the commits of a spec's history on main, read with its adding commit (no further
    // request), where that history is read whole (one or two pages); `histFirst` holds a first page until its last
    changes: new Map(),
    histFirst: new Map(),
    // path -> the head up to which its held history is whole, for a spec changed by a later push: on main read as ahead
    // (append-only) a later change cannot move the commit the held history names, so the history is kept and read only
    // where the held answer could change (form(), heldHolds); no history read is made for it (S-025 AC4)
    grown: new Map(),
    // path -> { sha, was, at }, for a `grown` spec whose push was one commit on main's first-parent line (`sha`, read as
    // ahead): that commit is the spec's last main-line change, `was` its blob before it, `at` the last tree taken up to
    // which no commit after `sha` touched the spec (`sha` itself, moved on by single-parent commits that leave it
    // alone). Where `was` does not read `status: frozen` on line 3 and the new text does, `sha` is the freeze commit
    // (S-020 :120) and the history held plus it is the history at the head, read with no history read (S-025 AC4;
    // pushedChanges), while `at` is the tree last taken. At the spec's next change a single-parent push folds into the
    // history whether or not it froze it (singleParentChanges)
    pushed: new Map(),
    // path -> [[from, to], ...], for a `grown` spec: the tree moves taken since the head its held history is whole to
    // (`grown`) at which its blob changed, each from the tree last taken to the new one. A later first-parent commit
    // outside these steps is known not to have changed the spec (a single-parent step, or under L-0112 and L-0113 a move
    // whose two ends hold the same blob), so heldHolds does not refuse on its date
    dirty: new Map(),
    // path -> the head a spec's held history was read at. Read at a merge, GitHub's history of the path may leave out
    // first-parent changes (its history simplification follows a parent the merge's text equals), the freeze among them,
    // so such a history is not extended across a later change of the spec (takeTree)
    readAt: new Map(),
    givenUp: new Set(), // blob shas whose reads failed STRIKES times (this opening only)
    tries: new Map(), // key -> { n, cycle }: failed reads, asked again at a later read cycle
    ledger: freshLedger(),
    compares: [], // { base, head, page, last, status, commits: [], got: Set }
    version: 0, // counts reads that brought a change (AC5)
    keptAt: null,
    restored: false,
    // whether this opening's poll has read main's head since the page was pinned or restored (a restored read is not a
    // new read, AC4, AC11): set by head(), never kept
    checked: false,
    // whether the page's own first round of branches pages in this opening has answered to its last page (S-025 AC6: the
    // branches are a part of the list, which a confirmed head does not confirm): set by a round's last page, never kept
    branchesChecked: false,
    // whether this opening has looked, at a kept head, for files an earlier build did not read (plan), never kept
    filled: false,
    // the list as built from these reads (S-025 AC4's "the list as built from these, with every number", AC5): handed in
    // by the page's drawing (setBuilt) with the key it was built under, and kept with the read
    built: null,
    // S-027: the ready-made set this read came from ({ commit, version, run, at, tree (its files checked against main's
    // tree), sure (confirmed once on this device) }), kept as long as the read holds anything of it; why it is refused;
    // whether GitHub has once answered that the head it gave is behind the read; and what today's reading had read before
    set: null, refused: null, behind: false, before: new Map(),
    // S-038: until that set is confirmed, what is let go of a record that left main or changed: `${path} ${blob}` -> { sha, changes }
    past: new Map(),
    // whether the kept read, when last whole, had given up on a file
    short: false,
    // S-036, from a set and brought up to date here; each null in a read of this device's own:
    // AC2, what only a record's earlier versions on main say: { at (the commit the job read them to), frozen: { path: the
    // first commit on main's line whose text says so }, words: { path: the word its file held as main got it, or null } }
    facts: null,
    // AC5: an open branch's name -> { head, commits: [oldest first, those main did not hold] }
    branchCommits: null,
    // AC6: every pull request into main: { list: [as the timeline takes them, by number], at (GitHub's time, ms, up to which each
    // is as GitHub has it), head (main's head the last read of them was asked at), more (that read's next page) }
    pulls: null,
    // the reads those need: open branches' compares by head, and versions read of a record file (`<path>@<commit>` -> its text)
    branchReads: new Map(), then: new Map(), lost: new Set(), later: null,
  };
  const bump = () => { s.version += 1; };

  // ---------- the kept read (AC4) ----------
  function restore(k) {
    if (!k || typeof k !== 'object' || k.v !== PAGE_STORE_VERSION || !isSha(k.pinned) || !isSha(k.cur)) return false;
    try {
      s.pinned = k.pinned; s.cur = k.cur; s.queued = isSha(k.queued) ? k.queued : k.cur;
      s.list = freshList(k.list && isSha(k.list.sha) ? k.list.sha : k.pinned);
      if (k.list) { s.list.last = Number.isInteger(k.list.last) ? k.list.last : null; for (const n of k.list.got || []) s.list.got.add(n); s.list.done = k.list.done === true; }
      for (const c of k.commits || []) if (c && isSha(c.sha)) s.commits.set(c.sha, c);
      for (const c of k.extra || []) if (c && isSha(c.sha)) s.extra.set(c.sha, c);
      if (k.branches && Array.isArray(k.branches.list)) Object.assign(s.branches, { list: k.branches.list, at: k.branches.at || null });
      for (const [p, b] of Object.entries(k.files || {})) if (isSha(b)) s.files.set(p, b);
      s.orderedList = null;
      s.filesAt = isSha(k.filesAt) ? k.filesAt : null;
      for (const [b, t] of Object.entries(k.texts || {})) if (typeof t === 'string') s.texts.set(b, t);
      // a history read that failed is read again at a later open (AC3): only adding commits read are kept
      // (an adding commit or a page count for a path not in the kept files is dropped, as its held history is below)
      for (const [p, a] of Object.entries(k.adding || {})) if (s.files.has(p) && a && isSha(a.sha)) s.adding.set(p, { sha: a.sha });
      for (const [p, n] of Object.entries(k.histLast || {})) if (s.files.has(p) && Number.isInteger(n)) s.histLast.set(p, n);
      // a held history is kept only for a path in the kept files: one left over for a file no longer there is dropped,
      // with its `grown` mark, steps and push record (which follow it below)
      for (const [p, cs] of Object.entries(k.changes || {})) if (s.files.has(p) && Array.isArray(cs) && cs.every(isSha)) s.changes.set(p, cs);
      for (const [p, cs] of Object.entries(k.histFirst || {})) if (s.files.has(p) && Array.isArray(cs) && cs.every(isSha)) s.histFirst.set(p, cs);
      for (const [p, b] of Object.entries(k.grown || {})) if (s.files.has(p) && isSha(b) && s.changes.has(p)) s.grown.set(p, b);
      // a held history kept without the head it was read at (an earlier build of this item) is taken as read at a merge
      for (const [p, h] of Object.entries(k.readAt || {})) if (s.changes.has(p) && isSha(h)) s.readAt.set(p, h);
      // a store kept without the steps for a spec (an earlier build of this item, or a malformed value): the whole range
      // since `grown` counts as changed
      const kd = k.dirty && typeof k.dirty === 'object' ? k.dirty : null;
      for (const [p, b] of s.grown) {
        const d = kd ? kd[p] : undefined;
        if (Array.isArray(d) && d.every((x) => Array.isArray(x) && x.length === 2 && x.every(isSha))) s.dirty.set(p, d.map((x) => [x[0], x[1]]));
        else if (isSha(s.filesAt)) s.dirty.set(p, [[b, s.filesAt]]);
        else s.dirty.set(p, []);
      }
      // a record kept without `at` (by an earlier build) is sound only where its own commit is the tree kept: a later tree
      // may have changed the spec and restored its text, unseen, so elsewhere it is dropped
      for (const [p, x] of Object.entries(k.pushed || {})) {
        if (!x || !isSha(x.sha) || !isSha(x.was) || !s.files.has(p) || !s.grown.has(p)) continue;
        if (isSha(x.at)) s.pushed.set(p, { sha: x.sha, was: x.was, at: x.at });
        else if (x.sha === s.filesAt) s.pushed.set(p, { sha: x.sha, was: x.was, at: x.sha });
      }
      const l = k.ledger || {};
      const texts = new Map(Object.entries(l.texts || {}).filter(([f, t]) => isSha(f) && typeof t === 'string'));
      s.ledger = freshLedger(texts);
      if (isSha(l.at) && Array.isArray(l.shas) && l.histDone === true) Object.assign(s.ledger, { at: l.at, shas: l.shas.filter(isSha), histDone: true, last: l.last || 1,
        blob: isSha(l.blob) ? l.blob : null, oldest: l.oldest && isSha(l.oldest.sha) ? l.oldest : null, versions: Array.isArray(l.versions) ? l.versions.filter(isSha) : null });
      for (const c of k.compares || []) if (c && isSha(c.base) && isSha(c.head)) s.compares.push({ base: c.base, head: c.head, page: 1, last: null, status: null, commits: [], got: new Set() });
      s.keptAt = typeof k.keptAt === 'number' ? k.keptAt : null;
      if (Number.isInteger(k.version) && k.version >= 0) s.version = k.version;
      if (k.built && typeof k.built === 'object' && typeof k.built.key === 'string' && k.built.value && typeof k.built.value === 'object') s.built = k.built;
      if (k.set && isSha(k.set.commit)) s.set = { ...k.set };
      if (k.facts && isSha(k.facts.at) && k.facts.frozen && k.facts.words) s.facts = { at: k.facts.at, frozen: { ...k.facts.frozen }, words: { ...k.facts.words } };
      if (k.branchCommits && typeof k.branchCommits === 'object') {
        s.branchCommits = new Map(Object.entries(k.branchCommits).filter(([, b]) => b && isSha(b.head) && Array.isArray(b.commits) && b.commits.every((c) => c && isSha(c.sha))));
      }
      if (k.pulls && Array.isArray(k.pulls.list) && Number.isFinite(k.pulls.at)) s.pulls = { list: k.pulls.list.filter((x) => x && Number.isInteger(x.number)), at: k.pulls.at, head: isSha(k.pulls.head) ? k.pulls.head : null, more: null };
      // an earlier build kept no word of it: its list holds records without a time
      s.short = k.short === true || k.facts === undefined || Boolean(s.built && (s.built.value.events || []).some((e) => e && e.occurred_at === 'not recorded' && e.recorded_at === 'not recorded'));
      s.restored = true;
      return true;
    } catch {
      return false;
    }
  }
  function keep() {
    if (!s.pinned) return null;
    const adding = {};
    for (const [p, a] of s.adding) if (a.sha) adding[p] = { sha: a.sha };
    const l = s.ledger;
    return { v: PAGE_STORE_VERSION, keptAt: s.keptAt, version: s.version, built: s.built, pinned: s.pinned, cur: s.cur, queued: s.queued,
      list: { sha: s.list.sha, last: s.list.last, got: [...s.list.got], done: s.list.done },
      commits: [...s.commits.values()], extra: [...s.extra.values()],
      branches: s.branches.list ? { list: s.branches.list, at: s.branches.at } : null,
      files: Object.fromEntries(s.files), filesAt: s.filesAt, texts: Object.fromEntries(s.texts), adding, histLast: Object.fromEntries(s.histLast),
      changes: Object.fromEntries(s.changes), histFirst: Object.fromEntries(s.histFirst), grown: Object.fromEntries(s.grown), dirty: Object.fromEntries(s.dirty), readAt: Object.fromEntries(s.readAt),
      pushed: Object.fromEntries(s.pushed),
      ledger: { at: l.at, shas: l.shas, histDone: l.histDone, last: l.last, blob: l.blob, oldest: l.oldest, versions: l.versions, texts: Object.fromEntries(l.texts) },
      compares: s.compares.map((c) => ({ base: c.base, head: c.head })), ...(s.set ? { set: s.set } : {}),
      facts: s.facts, ...(s.branchCommits ? { branchCommits: Object.fromEntries(s.branchCommits) } : {}),
      ...(s.pulls ? { pulls: { list: s.pulls.list, at: s.pulls.at, head: s.pulls.more ? null : s.pulls.head } } : {}), ...((done() ? gaveUp() : s.short) ? { short: true } : {}) };
  }

  // ---------- the head ----------
  /** The page is shown (or the desk polled): pin the read to the head on a first open; queue a compare on a move. */
  function head(sha) {
    if (!isSha(sha)) return;
    s.checked = true;
    if (!s.pinned) {
      s.pinned = sha; s.cur = sha; s.queued = sha; s.list = freshList(sha);
      return;
    }
    if (sha === s.queued) return;
    s.compares.push({ base: s.queued, head: sha, page: 1, last: null, status: null, commits: [], got: new Set() });
    s.queued = sha;
  }
  /** Main rewritten (AC4): the commits, places, adding commits and ledger versions are dropped; the records stay. */
  function rewrite(sha) {
    s.compares = [];
    s.pinned = sha; s.cur = sha; s.queued = sha; s.list = freshList(sha);
    s.commits.clear(); s.extra.clear(); s.adding.clear(); s.histLast.clear(); s.changes.clear(); s.histFirst.clear(); s.grown.clear(); s.pushed.clear(); s.dirty.clear(); s.readAt.clear();
    Object.assign(s, { facts: null, branchCommits: null, later: null }); s.branchReads.clear(); s.then.clear(); s.lost.clear();
    s.ledger = freshLedger(s.ledger.texts);
    s.filesAt = null;
    for (const k of [...s.tries.keys()]) if (!k.startsWith('blob:')) s.tries.delete(k);
    bump();
  }

  // ---------- planning ----------
  const tried = (key, cycle) => { const t = s.tries.get(key); return t && t.cycle === cycle; };
  const strike = (key, cycle) => {
    const t = s.tries.get(key) || { n: 0 };
    const v = { n: t.n + 1, cycle, first: t.first != null ? t.first : now() };
    s.tries.set(key, v);
    return v.n;
  };

  /** The record set at `cur` from the desk's tree there (path -> { sha }). Returns whether it is taken. */
  function takeTree(tree) {
    const next = new Map();
    let ledgerBlob = null;
    for (const [p, e] of tree) {
      const sha = e && e.sha;
      if (!isSha(sha)) continue;
      if (p === PAGE_LEDGER) { ledgerBlob = sha; continue; }
      if (classOf(p) != null) next.set(p, sha);
    }
    // a file that leaves the tree drops its held history too: added back, it holds none until its history is read again
    // (no event rather than a guess, AC1)
    if (s.set && !s.set.sure) for (const [p, b] of s.files) if (next.get(p) !== b) s.past.set(`${p} ${b}`, { sha: (s.adding.get(p) || {}).sha || null, changes: s.changes.get(p) || null });
    for (const p of [...s.files.keys()]) {
      if (next.has(p)) continue;
      s.files.delete(p); s.adding.delete(p); s.histLast.delete(p); s.pushed.delete(p);
      s.changes.delete(p); s.grown.delete(p); s.dirty.delete(p); s.histFirst.delete(p); s.readAt.delete(p);
    }
    // a spec changed at the new head: no history read is made for a file whose adding commit is kept (S-025 AC4). A whole
    // held history is kept, marked with the head it is whole to (the tree last taken), and form() reads from it only where
    // the later changes cannot move its answer (heldHolds); a history whose last page is not yet read is dropped (AC1)
    // A push of one commit on main's first-parent line (the head's first parent is the tree last taken) makes that commit
    // the spec's last main-line change; its blob before it is kept for pushedChanges. On the spec's next change that push
    // is settled and folds into the history first, which is then whole to the tree last taken: a single-parent push
    // whether or not it froze the spec (the history held plus its one commit is the whole history at its head; folding it
    // dates no event by itself, frozenBy does), a merge only where it froze the spec, as before. It folds only where the
    // history is provably whole to the new push's parent: the new push is one single-parent commit on the tree last taken,
    // and that tree is the recorded push's `at` (its own commit, or a tree reached from it only by single-parent commits
    // each sitting on the tree before and leaving the spec's blob unchanged, which provably did not touch the spec; no
    // commit unseen). Otherwise the record is dropped and the held history stays whole only to the head it was marked
    // with (`grown` is not moved up), so form() gives an event only where heldHolds does, else none rather than a guess
    // (AC1)
    const getC = (sha) => s.commits.get(sha) || s.extra.get(sha);
    const headC = getC(s.cur);
    const onePush = Boolean(isSha(s.filesAt) && headC && headC.parents && headC.parents[0] && headC.parents[0].sha === s.filesAt);
    // a recorded push stays the spec's last main-line change across a later tree where the spec's blob is unchanged only
    // if that tree is one single-parent commit on the tree last taken (such a commit did not touch the spec), and its `at`
    // moves on to it; any other move (several commits, a merge, a gap) may hold a change and its restore, unseen, so the
    // record is dropped there (pushedChanges would date a stale push, and a fold would claim a history not held)
    const oneStep = onePush && Array.isArray(headC.parents) && headC.parents.length === 1;
    // L-0112 (the owner's answer, questions/P-005-kept-freeze.md): any other move from a tree taken (several commits, a
    // merge, a gap) keeps the held spec histories and their `grown` marks, so a frozen spec's event stays on a kept
    // device. A known limit: a move that changes a spec and restores its exact text inside it is not seen, and the kept
    // device can then date the freeze where a fresh device would not. Push records are dropped at such a move (below);
    // a current one (its `at` the tree last taken) is first folded into the held history as the spec's next one-commit
    // change would fold it, which is then whole to the tree last taken (L-0113), so a freeze seen arriving as a one-commit
    // push keeps its date across the move as a history read whole does
    if (isSha(s.filesAt) && s.filesAt !== s.cur && !oneStep) {
      for (const [p, x] of [...s.pushed]) {
        if (s.files.has(p) && x.at === s.filesAt) {
          const settled = singleParentChanges(p) || pushedChanges(p);
          if (settled) { s.changes.set(p, settled); s.grown.set(p, s.filesAt); s.dirty.set(p, []); }
        }
        s.pushed.delete(p);
      }
    }
    for (const [p, x] of [...s.pushed]) {
      if (!s.files.has(p) || next.get(p) !== s.files.get(p)) continue;
      if (oneStep && x.at === s.filesAt) s.pushed.set(p, { ...x, at: s.cur });
      else s.pushed.delete(p);
    }
    for (const [p, b] of next) {
      if (!s.files.has(p) || s.files.get(p) === b) continue;
      if (s.histFirst.has(p)) { s.histFirst.delete(p); s.changes.delete(p); s.grown.delete(p); s.pushed.delete(p); s.dirty.delete(p); continue; }
      // a held history read at a merge (or at a head not known) may lack first-parent changes: it is not extended across
      // this change but dropped, as a removal drops it, and the spec gives no event until its history is read again (AC1)
      if (s.changes.has(p) && !readWhole(p)) { s.changes.delete(p); s.grown.delete(p); s.pushed.delete(p); s.dirty.delete(p); s.readAt.delete(p); continue; }
      const x = s.pushed.get(p);
      const whole = Boolean(x && oneStep && x.at === s.filesAt);
      const settled = whole ? singleParentChanges(p) || pushedChanges(p) : null;
      if (settled) { s.changes.set(p, settled); s.grown.delete(p); }
      s.pushed.delete(p);
      if (s.changes.has(p) && !s.grown.has(p) && isSha(s.filesAt)) {
        s.grown.set(p, s.filesAt);
        s.dirty.set(p, []);
        if (onePush) s.pushed.set(p, { sha: s.cur, was: s.files.get(p), at: s.cur });
      } else if (s.changes.has(p) && !s.grown.has(p)) s.changes.delete(p);
      // this step changed the spec: a later commit in it may have, on any day
      if (s.grown.has(p) && isSha(s.filesAt)) { if (!s.dirty.has(p)) s.dirty.set(p, []); s.dirty.get(p).push([s.filesAt, s.cur]); } else s.dirty.delete(p);
    }
    for (const [p, b] of next) s.files.set(p, b);
    s.orderedList = null;
    // the ledger changed in the tree: its history is read again at the new head, and its new versions (AC7's ℓ)
    if (s.ledger.blob !== ledgerBlob) {
      if (s.ledger.histDone && ledgerBlob) Object.assign(s.ledger, { at: null, got: new Set(), last: null, histDone: false, refresh: true });
      s.ledger.blob = ledgerBlob;
    }
    // no ledger in the tree: nothing of it to read
    if (!ledgerBlob) Object.assign(s.ledger, { shas: [], histDone: true, versions: [], at: s.cur, oldest: null });
    s.filesAt = s.cur;
    bump();
    return true;
  }

  /** The record files in read order, the plans and specs first. */
  function ordered() {
    if (s.orderedList) return s.orderedList; // let go of wherever a file is added or taken away: their number says too little, as after a rename
    const out = [...s.files.keys()].map((p) => ({ p, k: classOf(p) })).sort((a, b) => a.k - b.k || (a.p < b.p ? -1 : a.p > b.p ? 1 : 0)).map((x) => x.p);
    s.orderedList = out;
    return out;
  }

  /**
   * The page part of a call: at most `units` items, each one request. ctx: { cycle, head (the desk's head), tree (its
   * tree there: path -> { sha }), deskHistory(path) (the adding commit's sha the desk's own read holds, or 'pending' while
   * the desk's own read of it is due), deskBlob(sha) ('pending' while the desk reads it) }.
   */
  function plan(units, ctx) {
    const out = [];
    if (!s.pinned || units <= 0) return out;
    const cy = ctx.cycle;
    const add = (it) => { if (out.length < units) out.push(it); return out.length < units; };
    // compares first, one at a time, in the order the heads came (AC4: "successive heads compared pairwise in order")
    const c = s.compares[0];
    if (c) {
      if (c.last == null) { if (!tried(`cmp:${c.base}:${c.head}:1`, cy)) add({ k: 'compare', base: c.base, head: c.head, page: 1 }); } else {
        for (let n = 2; n <= c.last && out.length < units; n++) if (!c.got.has(n) && !tried(`cmp:${c.base}:${c.head}:${n}`, cy)) add({ k: 'compare', base: c.base, head: c.head, page: n });
      }
    }
    // S-027 J2: a ready-made set's files against main's tree at its commit, before anything is read on top of them
    if (s.set && !s.set.tree && !tried('tree', cy)) add({ k: 'tree', sha: s.set.commit });
    // the commit list at the pinned head, to its end
    if (!s.list.done) {
      // a page that failed this cycle for what waits on home (S-023 AC1) has failed here too; one being asked for there is
      // taken from its answer
      const free = (n) => {
        if (s.list.got.has(n) || tried(`list:${n}`, cy)) return false;
        if (ctx.listFailed && ctx.listFailed(s.list.sha, n)) { strike(`list:${n}`, cy); return false; }
        return !(ctx.listAsked && ctx.listAsked(s.list.sha, n));
      };
      for (let n = 1; n <= (s.list.last || 1) && out.length < units; n++) if (free(n)) add({ k: 'list', sha: s.list.sha, page: n });
    }
    // the branches: a first read, then a round every BRANCH_ROUND_MS (one page a call: each asks the cursor before it)
    const b = s.branches;
    if (!b.round && (b.list == null || b.readAt == null || now() - b.readAt >= BRANCH_ROUND_MS)) b.round = { after: null, pages: [], started: now() };
    if (b.round && !tried('branches', cy) && out.length < units) add({ k: 'branches', after: b.round.after });
    // AC2: nothing of the records before the commit list and the branches are read to their ends; nothing at a head the
    // compares have not reached
    if (!s.list.done || b.list == null || s.compares.length || (s.set && !s.set.tree)) return out;
    if (s.filesAt !== s.cur) {
      if (ctx.head !== s.cur || !(ctx.tree instanceof Map)) return out;
      takeTree(ctx.tree);
    } else if (!s.filled && ctx.head === s.cur && ctx.tree instanceof Map) {
      // a read kept by an earlier build, at the head still current: the files that build did not read join it, once
      let more = false;
      for (const [p, e] of ctx.tree) {
        if (p === PAGE_LEDGER || s.files.has(p) || classOf(p) == null || !e || !isSha(e.sha)) continue;
        s.files.set(p, e.sha);
        more = true;
      }
      if (more) { s.orderedList = null; bump(); }
    }
    s.filled = true;
    // the ledger: its history at the head, then each first-parent version not held
    const l = s.ledger;
    if (!l.histDone) {
      if (l.last == null) { if (!tried('lh:1', cy)) add({ k: 'history', path: PAGE_LEDGER, sha: s.cur, page: 1 }); } else {
        for (let n = 2; n <= l.last && out.length < units; n++) if (!l.got.has(n) && !tried(`lh:${n}`, cy)) add({ k: 'history', path: PAGE_LEDGER, sha: s.cur, page: n });
      }
    } else {
      if (l.versions == null) l.versions = versionsOf(l.shas);
      for (const f of l.versions) {
        if (out.length >= units) break;
        if (!l.texts.has(f) && !s.givenUp.has(`l:${f}`) && !tried(`la:${f}`, cy)) add({ k: 'ledgerAt', ref: f });
      }
    }
    // the record files, the plans and specs first: each one's adding commit (its history's oldest), then its blob
    const asked = new Set();
    for (const p of ordered()) {
      if (out.length >= units) break;
      if (!s.adding.has(p) && !undatedPageFile(p)) {
        const d = s.before.get(p) || (ctx.deskHistory ? ctx.deskHistory(p) : null);
        if (isSha(d)) { s.adding.set(p, { sha: d }); bump(); } else if (d !== 'pending') {
          const n = s.histLast.get(p) || 1;
          if (!tried(`h:${p}`, cy)) add({ k: 'history', path: p, sha: s.cur, page: n });
        }
      }
      const blob = s.files.get(p);
      if (out.length < units && !s.texts.has(blob) && !s.givenUp.has(blob) && !asked.has(blob) && !tried(`blob:${blob}`, cy)
        && !(ctx.deskBlob && ctx.deskBlob(blob) === 'pending')) { asked.add(blob); add({ k: 'blob', sha: blob }); }
    }
    for (const it of [...branchNeeds(), ...factNeeds()]) if (out.length < units && !tried(keyOf(it), cy) && !out.some((x) => keyOf(x) === keyOf(it))) add(it);
    return out;
  }

  // ---------- what a set holds, brought up to date (S-036) ----------
  /** The open branches as last read: their heads are not commits main holds. */
  const openOnes = () => (s.branches.list || []).filter((b) => b && b.name && b.name !== 'main' && b.commit && isSha(b.commit.sha) && !s.commits.has(b.commit.sha));
  /** AC5: a branch that is new, or whose head moved, since its commits were read: one comparison with main for each, its further pages after its first. */
  function branchNeeds() {
    if (!s.branchCommits) return [];
    const out = [];
    for (const b of openOnes()) {
      const head = b.commit.sha;
      const held = s.branchCommits.get(b.name);
      if (held && held.head === head) continue;
      const same = [...s.branchCommits.values()].find((x) => x.head === head);
      if (same || s.lost.has(`bc:${head}`)) { s.branchCommits.set(b.name, same || { head, commits: [b.commit] }); bump(); continue; }
      if (!s.branchReads.has(head)) s.branchReads.set(head, { base: s.cur, last: null, got: new Map() });
      const r = s.branchReads.get(head);
      for (let n = 1; n <= (r.last || 1); n += 1) if (!r.got.has(n)) out.push({ k: 'compare', base: r.base, head, page: n });
    }
    return out;
  }
  const ofBranch = (it) => it.k === 'compare' && s.branchReads.has(it.head) && s.branchReads.get(it.head).base === it.base;
  /** The commits main got after the job read the records: `by`, each to the one on main's own line that brought it; `line`, those, oldest first. */
  function since() {
    if (s.later && s.later.cur === s.cur && s.later.n === s.commits.size) return s.later;
    const get = (sha) => s.commits.get(sha) || s.extra.get(sha);
    const held = new Set();
    const under = (from, seen, on) => { // `on` marks it in `seen`
      for (const stack = [from]; stack.length;) {
        const x = stack.pop();
        if (held.has(x) || seen.has(x)) continue;
        on(x);
        for (const p of (get(x) || {}).parents || []) if (p) stack.push(p.sha);
      }
    };
    under(s.facts.at, held, (x) => held.add(x)); // what the job read
    const line = [];
    for (let c = get(s.cur); c && !held.has(c.sha); c = get(c.parents && c.parents[0] && c.parents[0].sha)) line.unshift(c.sha);
    const by = new Map();
    for (const m of line) under(m, by, (x) => by.set(x, m));
    s.later = { cur: s.cur, n: s.commits.size, by, line };
    return s.later;
  }
  const textOf = (p) => s.texts.get(s.files.get(p));
  const FROZEN_WORD = 'frozen';
  /**
   * AC2, for a record changed or added since the job read them: the word its file held as main got it, and the first
   * commit on main's line whose text says frozen. Read from the versions the record's history names, oldest first, each
   * once; what is known without a read is taken so. Three failures leave it to the reader's own rule (recordevents.js).
   */
  function factNeeds() {
    if (!s.facts || s.filesAt !== s.cur) return [];
    if (s.factsSeen === s.version) return [];
    const out = [];
    const v0 = s.version;
    const has = (o, p) => Object.prototype.hasOwnProperty.call(o, p);
    // the text of a record at a commit of main's line: held, or asked for
    const then = (p, m) => {
      const key = `${p}@${m}`;
      if (m === s.cur) return textOf(p);
      if (!s.then.has(key) && !s.lost.has(key)) out.push({ k: 'fileAt', path: p, ref: m });
      return s.then.get(key);
    };
    for (const p of s.files.keys()) {
      const spec = classOf(p) === 1;
      if (!spec && !/^experiments\//.test(p)) continue;
      const text = textOf(p);
      const a = s.adding.get(p);
      if (typeof text !== 'string' || !a) continue;
      if (!has(s.facts.words, p)) {
        const m = a.sha && since().by.get(a.sha);
        const t = m ? then(p, m) : undefined;
        if (typeof t === 'string') { s.facts.words[p] = statusWord(t); bump(); } else if (!m || s.lost.has(`${p}@${m}`)) { s.facts.words[p] = null; bump(); }
      }
      if (!spec || statusWord(text) !== FROZEN_WORD || has(s.facts.frozen, p) || s.lost.has(`frozen ${p}`)) continue;
      const x = s.pushed.get(p);
      const pushedIt = x && x.at === s.filesAt ? pushedChanges(p) : null;
      if (pushedIt) { s.facts.frozen[p] = pushedIt[0]; bump(); continue; }
      if (!s.changes.has(p) || s.grown.has(p)) {
        if (s.lost.has(`h:${p}`)) { s.lost.add(`frozen ${p}`); bump(); } else out.push({ k: 'history', path: p, sha: s.cur, page: s.histLast.get(p) || 1 });
        continue;
      }
      const { by, line } = since();
      const versions = [...new Set(s.changes.get(p).map((c) => by.get(c)).filter(Boolean))].sort((x1, x2) => line.indexOf(x1) - line.indexOf(x2));
      let found = null;
      for (const m of versions) {
        // the last of them left the text main holds now
        const t = m === versions[versions.length - 1] ? text : then(p, m);
        if (typeof t !== 'string' && !s.lost.has(`${p}@${m}`)) { found = 'asked'; break; }
        if (typeof t === 'string' && statusWord(t) === FROZEN_WORD) { found = m; break; }
      }
      if (found === 'asked') continue;
      if (found) s.facts.frozen[p] = found; else s.lost.add(`frozen ${p}`);
      bump();
    }
    if (!out.length) s.factsSeen = v0 === s.version ? s.version : null;
    return out;
  }
  /** Whether all of it is read. */
  const upToDate = () => !branchNeeds().length && !factNeeds().length;

  // ---------- the ledger's versions ----------
  /**
   * The first-parent commits from `cur` that bring in a commit of the ledger's history (each version of the ledger
   * as main had it), oldest first: a first-parent commit brings in the commits it reaches that its first parent does not.
   */
  function versionsOf(hist) {
    const want = new Set(hist);
    const get = (sha) => s.commits.get(sha) || s.extra.get(sha);
    const chain = [];
    const seenFp = new Set();
    for (let c = get(s.cur); c && !seenFp.has(c.sha); c = get(c.parents && c.parents[0] && c.parents[0].sha)) { seenFp.add(c.sha); chain.push(c.sha); }
    chain.reverse();
    const visited = new Set();
    const out = [];
    for (const fp of chain) {
      let brings = false;
      const stack = [fp];
      while (stack.length) {
        const x = stack.pop();
        if (visited.has(x)) continue;
        visited.add(x);
        if (want.has(x)) brings = true;
        const c = get(x);
        for (const p of (c && c.parents) || []) if (p && !visited.has(p.sha)) stack.push(p.sha);
      }
      if (brings) out.push(fp);
    }
    return out;
  }

  // ---------- answers ----------
  /** Takes a call's answers to `items` (`answers` null: the call made none of them). Returns whether anything changed. */
  function apply(items, answers, cycle) {
    const v0 = s.version;
    items.forEach((it, i) => {
      const a = answers ? answers[i] : null;
      if (!a) { s.tries.set(keyOf(it), { ...(s.tries.get(keyOf(it)) || { n: 0 }), cycle }); return; }
      if (!a.ok) return failed(it, a, cycle);
      s.tries.delete(keyOf(it));
      ok(it, a);
    });
    finishCompares();
    if (s.list.last != null && !s.list.done && [...Array(s.list.last).keys()].every((k) => s.list.got.has(k + 1))) { s.list.done = true; bump(); }
    const l = s.ledger;
    if (!l.histDone && l.last != null && [...Array(l.last).keys()].every((k) => l.got.has(k + 1))) {
      l.histDone = true; l.at = s.cur; l.versions = null; l.refresh = false; bump();
    }
    return s.version !== v0;
  }
  function keyOf(it) {
    switch (it.k) {
      case 'list': return `list:${it.page}`;
      case 'branches': return 'branches';
      case 'tree': return 'tree';
      case 'compare': return `${ofBranch(it) ? 'branch' : 'cmp'}:${it.base}:${it.head}:${it.page}`;
      case 'fileAt': return `${it.path}@${it.ref}`;
      case 'history': return it.path === PAGE_LEDGER ? `lh:${it.page}` : `h:${it.path}`;
      case 'ledgerAt': return `la:${it.ref}`;
      default: return `blob:${it.sha}`;
    }
  }
  function failed(it, a, cycle) {
    const key = keyOf(it);
    if (ofBranch(it)) {
      // a branch GitHub can't compare (deleted since its name was read, or its history apart from main's) keeps its head alone
      if (a.status === 404 || strike(key, cycle) >= STRIKES) { s.branchReads.delete(it.head); s.lost.add(`bc:${it.head}`); bump(); }
      return;
    }
    // a compare GitHub answers 404 names a commit it no longer has: main was rewritten (AC4)
    if (it.k === 'compare' && a.status === 404) { if (s.compares[0] && s.compares[0].head === it.head) moved(); return; }
    const n = strike(key, cycle);
    if (n < STRIKES) return;
    if (it.k === 'fileAt') { s.lost.add(key); bump(); }
    if (it.k === 'history' && it.path !== PAGE_LEDGER && s.files.has(it.path)) {
      // one read again for its later versions alone (factNeeds) loses nothing it had
      if (s.adding.has(it.path) && s.adding.get(it.path).sha) s.lost.add(key); else s.adding.set(it.path, { failed: n });
      bump();
    }
    if (it.k === 'blob') { s.givenUp.add(it.sha); bump(); }
    if (it.k === 'ledgerAt') { s.givenUp.add(`l:${it.ref}`); bump(); }
  }
  /** Main no longer holds the commit read: a list from a ready-made set is refused (S-027 AC5); any other is read again. */
  function moved() {
    if (!s.set) return rewrite(s.queued);
    s.compares = [];
    s.refused = 'main no longer holds its commit';
  }
  /** Whether main's tree at the set's commit holds exactly the files the set names, each with its fingerprint. */
  function treeMatches(blobs) {
    let n = 0;
    let ledger = null;
    for (const [path, sha] of blobs) {
      if (path === PAGE_LEDGER) { ledger = sha; continue; }
      if (classOf(path) == null) continue;
      if (s.files.get(path) !== sha) return false;
      n += 1;
    }
    return n === s.files.size && ledger === (s.ledger.blob || null);
  }
  function ok(it, a) {
    if (it.k === 'fileAt') { s.then.set(keyOf(it), a.text); bump(); return; }
    if (ofBranch(it)) {
      const r = s.branchReads.get(it.head);
      if (it.page === 1) r.last = Math.max(1, a.last || 1);
      r.got.set(it.page, a.commits || []);
      if (r.got.size < r.last) return;
      const commits = [...r.got.keys()].sort((x, y) => x - y).flatMap((n) => r.got.get(n));
      s.branchReads.delete(it.head);
      for (const b of openOnes()) if (b.commit.sha === it.head) s.branchCommits.set(b.name, { head: it.head, commits: commits.some((c) => c.sha === it.head) ? commits : [...commits, b.commit] });
      bump();
      return;
    }
    if (it.k === 'tree') {
      if (!s.set || s.set.commit !== it.sha) return;
      if (a.truncated === true || !treeMatches(a.blobs || [])) s.refused = 'its records are not the ones main holds';
      else {
        s.set.tree = true;
        // which session files the set was made from: a session it holds as ended is read again only where its file has changed
        s.set.sessions = sessionShas(a);
      }
      bump();
      return;
    }
    if (it.k === 'list') {
      if (it.sha !== s.list.sha) return;
      for (const c of a.commits || []) if (c && isSha(c.sha) && !s.commits.has(c.sha)) s.commits.set(c.sha, c);
      s.list.last = Math.max(s.list.last || 1, a.last || 1, it.page);
      s.list.got.add(it.page);
      if (it.page <= LIST_PAGES_HELD) s.list.on.set(it.page, (a.commits || []).map((c) => c && c.sha));
      bump();
      return;
    }
    if (it.k === 'branches') {
      const r = s.branches.round;
      if (!r || r.after !== it.after) return;
      r.pages.push(a.list || []);
      r.after = a.next || null;
      if (!a.next) {
        const list = r.pages.flat();
        const key = (x) => JSON.stringify(x.map((y) => [y.name, y.commit && y.commit.sha]));
        if (!s.branches.list || key(s.branches.list) !== key(list)) { s.branches.list = list; s.branches.at = now(); bump(); }
        s.branches.round = null;
        s.branches.readAt = r.started;
        s.branchesChecked = true;
      }
      return;
    }
    if (it.k === 'compare') {
      const c = s.compares[0];
      if (!c || c.base !== it.base || c.head !== it.head) return;
      if (it.page === 1) { c.status = a.status; c.last = Math.max(1, a.last || 1); }
      c.got.add(it.page);
      c.commits.push(...(a.commits || []));
      return;
    }
    if (it.k === 'history' && it.path === PAGE_LEDGER) {
      const l = s.ledger;
      if (it.sha !== s.cur) return;
      const shas = a.shas || [];
      if (l.refresh) {
        // a refresh (the ledger changed at a new head) reads the history's newest page only: the commits since those held
        l.shas = [...new Set([...shas, ...l.shas])];
        l.last = 1;
      } else {
        if (it.page === 1) l.last = Math.max(1, a.last || 1);
        l.shas = [...new Set([...l.shas, ...shas])];
        if (it.page === l.last && a.oldest && isSha(a.oldest.sha)) { l.oldest = a.oldest; if (!s.commits.has(a.oldest.sha)) s.extra.set(a.oldest.sha, a.oldest); }
      }
      l.got.add(it.page);
      return;
    }
    if (it.k === 'history') {
      if (!s.files.has(it.path) || it.sha !== s.cur) return;
      const last = Math.max(1, a.last || 1);
      const shas = Array.isArray(a.shas) ? a.shas.filter(isSha) : null;
      if (it.page < last) {
        s.histLast.set(it.path, last);
        if (shas && it.page === 1 && last === 2) s.histFirst.set(it.path, shas);
        return;
      }
      s.grown.delete(it.path); s.pushed.delete(it.path); s.dirty.delete(it.path);
      if (shas && last === 1) s.changes.set(it.path, shas);
      else if (shas && last === 2 && s.histFirst.has(it.path)) s.changes.set(it.path, [...new Set([...s.histFirst.get(it.path), ...shas])]);
      if (shas && (last === 1 || s.histFirst.has(it.path))) s.readAt.set(it.path, it.sha);
      s.histFirst.delete(it.path);
      const c = a.oldest;
      if (c && isSha(c.sha)) {
        s.adding.set(it.path, { sha: c.sha });
        if (!s.commits.has(c.sha)) s.extra.set(c.sha, c);
      } else s.adding.set(it.path, { failed: 0 }); // no history at all: the file's events have no time
      s.histLast.delete(it.path);
      bump();
      return;
    }
    if (it.k === 'ledgerAt') { s.ledger.texts.set(it.ref, a.text); bump(); return; }
    if (it.k === 'blob') { s.texts.set(it.sha, a.text); bump(); }
  }
  /** A compare read to its end: ahead joins its commits and moves the page's head; behind or diverged rewrites main. */
  function finishCompares() {
    const c = s.compares[0];
    if (!c || c.last == null || ![...Array(c.last).keys()].every((k) => c.got.has(k + 1))) return;
    if (c.status === 'ahead' || c.status === 'identical') {
      s.compares.shift();
      s.behind = false;
      for (const x of c.commits) if (x && isSha(x.sha) && !s.commits.has(x.sha)) s.commits.set(x.sha, x);
      if (c.status === 'ahead') {
        s.cur = c.head;
        if (s.ledger.histDone) s.ledger.versions = null;
      }
      bump();
      return;
    }
    // S-027: a set newer than the desk's last check of main is ahead of the head that check gave: main has not lost its
    // commit. The next check says; behind a second time, main has gone back
    if (s.set && c.status === 'behind' && !s.behind) {
      Object.assign(s, { compares: [], queued: s.cur, behind: true, checked: false });
      return;
    }
    moved();
  }

  // ---------- what the page draws from ----------
  /**
   * Whether main's list as read, newest first, tells where a commit is on main (S-027 AC6): it is held in an unbroken run
   * of pages from the newest, so every commit newer than it, the merge that brought it among them, is held too.
   */
  function placed(sha) {
    if (s.compares.length) return false;
    if (s.list.done) return true;
    for (let n = 1; s.list.got.has(n); n++) if ((s.list.on.get(n) || []).includes(sha)) return true;
    return false;
  }
  function done() {
    if (!s.pinned || !s.list.done || s.branches.list == null || s.compares.length || s.filesAt !== s.cur || (s.set && !s.set.tree)) return false;
    const l = s.ledger;
    if (!l.histDone) return false;
    if (l.versions == null) l.versions = versionsOf(l.shas);
    if (l.versions.some((f) => !l.texts.has(f) && !s.givenUp.has(`l:${f}`))) return false;
    for (const [p, b] of s.files) {
      if (!s.adding.has(p) && !undatedPageFile(p)) return false;
      if (!s.texts.has(b) && !s.givenUp.has(b)) return false;
    }
    return upToDate();
  }
  /** Whether a read that is done gave up on a file: its history, its text or a version of the ledger. */
  const gaveUp = () => s.givenUp.size > 0 || [...s.adding.values()].some((a) => !a.sha);
  /**
   * S-025 AC3: a commit-list page, a branches page or a compare (the page's tree is the desk's own poll's) whose read has
   * failed STRIKES times, and is not read since: the time of its first failure, the earliest of them; else null.
   */
  function stuck() {
    let since = null;
    for (const [k, t] of s.tries) {
      if (!(k.startsWith('list:') || k === 'branches' || k.startsWith('cmp:')) || !(t.n >= STRIKES)) continue;
      const at = Number.isFinite(t.first) ? t.first : now();
      if (since == null || at < since) since = at;
    }
    return since;
  }
  /** L-0093: whether a commit-list page, branches page or compare read has failed (any try) and is not read since. */
  const failing = () => [...s.tries].some(([k, t]) => (k.startsWith('list:') || k === 'branches' || k.startsWith('cmp:')) && t.n >= 1);
  /** Whether the page holds a whole read to draw from (a kept one at a later open, or this one once done). */
  const drawable = () => Boolean(s.pinned && s.list.done && s.branches.list && s.filesAt);

  /**
   * Whether a spec's held history gives the frozen event (S-020 :120, recordevents.js frozenBy) a whole history would at
   * the page's head (AC47: the same records give the same list on a kept device and a fresh one). A history read at the
   * head is whole. For one held from before a later push changed the spec (`grown`), the later changes are main-line
   * commits after every held one (main read as ahead, append-only), so: line 3's `frozen_at:` naming a held commit gives
   * that commit's line either way; naming a day, the last change on or before it, unmoved where every later main-line
   * commit is after that day; otherwise a whole history holds two changes or more and gives none, as no history does.
   */
  /** Whether a spec's held history was read at a head with one parent at most (not a merge, and known). */
  function readWhole(p) {
    const h = s.readAt.get(p);
    const c = isSha(h) ? s.commits.get(h) || s.extra.get(h) : null;
    return Boolean(c && Array.isArray(c.parents) && c.parents.length <= 1);
  }

  function heldHolds(p) {
    const base = s.grown.get(p);
    if (!base) return true;
    const text = s.texts.get(s.files.get(p));
    if (typeof text !== 'string') return false;
    const l3 = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')[2] || '';
    if (!/^status:\s*frozen\b/.test(l3)) return false;
    const at = (/\bfrozen_at:\s*(\S+)/.exec(l3) || [])[1] || '';
    if (/^[0-9a-f]{7,40}$/.test(at)) return s.changes.get(p).some((sha) => sha.startsWith(at));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(at)) return false;
    const get = (sha) => s.commits.get(sha) || s.extra.get(sha);
    const seen = new Set();
    // walking back from the head: a commit is dated only inside a step that changed the spec (dirty), or past the tree
    // last taken, where no step is known yet; elsewhere it is known not to have changed it (L-0112, L-0113)
    const steps = new Map((s.dirty.get(p) || []).map(([from, to]) => [to, from]));
    let until = s.cur !== s.filesAt ? s.filesAt || base : null;
    for (let c = get(s.cur); c && !seen.has(c.sha); c = get(c.parents && c.parents[0] && c.parents[0].sha)) {
      if (c.sha === base) return true;
      seen.add(c.sha);
      if (until && c.sha === until) until = null;
      if (!until && steps.has(c.sha)) until = steps.get(c.sha);
      if (!until) continue;
      const d = c.commit && c.commit.committer && c.commit.committer.date;
      const n = typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d) ? Date.parse(d) : NaN;
      if ((Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : '9999') <= at) return false;
    }
    return false; // the head is not reached from the held one on the line held: no answer (AC1)
  }

  /**
   * A `grown` spec's history at the head where its push froze it (S-020 :120: the main-line commit after which line 3
   * starts `status: frozen`): the push was one first-parent commit that changed it, its text before that commit is held
   * and does not read `status: frozen` on line 3, and its new text does. Then the history held plus that commit is the
   * history a fresh device reads at the head, so the frozen event is dated as there (AC47). Otherwise null: no event
   * rather than a guess (AC1), unless heldHolds gives one.
   */
  function pushedChanges(p) {
    const x = s.pushed.get(p);
    if (!x || !s.grown.has(p) || !s.changes.has(p)) return null;
    const before = s.texts.get(x.was);
    const after = s.texts.get(s.files.get(p));
    if (typeof before !== 'string' || typeof after !== 'string') return null;
    const frozen = (t) => /^status:\s*frozen\b/.test(t.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')[2] || '');
    if (frozen(before) || !frozen(after)) return null;
    return [x.sha, ...s.changes.get(p).filter((sha) => sha !== x.sha)];
  }

  /**
   * A `grown` spec's history at the head of its recorded push where that push was one commit with a single parent: the
   * history held (whole to the push's parent) plus that commit, whatever the texts read. Used only to fold a settled
   * push into the history at the spec's next change (takeTree); it dates no event by itself. Otherwise null.
   */
  function singleParentChanges(p) {
    const x = s.pushed.get(p);
    if (!x || !s.grown.has(p) || !s.changes.has(p)) return null;
    const c = s.commits.get(x.sha) || s.extra.get(x.sha);
    if (!c || !Array.isArray(c.parents) || c.parents.length !== 1 || !c.parents[0] || c.parents[0].sha !== s.grown.get(p)) return null;
    return [x.sha, ...s.changes.get(p).filter((sha) => sha !== x.sha)];
  }

  /** J1's read form for the event reader (src/lib/eventreader.js), from what the page holds. */
  function form(repo) {
    const byAdding = new Map();
    for (const [p, a] of s.adding) if (a.sha) { if (!byAdding.has(a.sha)) byAdding.set(a.sha, []); byAdding.get(a.sha).push(p); }
    const byChange = new Map();
    for (const [p, held] of s.changes) {
      if (!s.files.has(p)) continue;
      // a recorded push dates an event only where no tree past its `at` has been taken (no stale record, however restored)
      const x = s.pushed.get(p);
      const cs = (x && x.at === s.filesAt ? pushedChanges(p) : null) || (heldHolds(p) ? held : null);
      if (cs) for (const sha of cs) { if (!byChange.has(sha)) byChange.set(sha, []); byChange.get(sha).push(p); }
    }
    const l = s.ledger;
    if (l.oldest && s.ledger.blob) { const x = byAdding.get(l.oldest.sha) || []; x.push(PAGE_LEDGER); byAdding.set(l.oldest.sha, x); }
    const commits = [];
    for (const c of [...s.commits.values(), ...[...s.extra.values()].filter((x) => !s.commits.has(x.sha))]) {
      const added = byAdding.get(c.sha);
      const changed = byChange.get(c.sha);
      commits.push(added || changed ? { ...c, ...(added ? { adds: added } : {}), ...(changed ? { changes: changed } : {}) } : c);
    }
    const onMain = (sha) => s.commits.has(sha);
    const branches = (s.branches.list || []).filter((b) => b && b.name && b.name !== 'main' && b.commit && isSha(b.commit.sha) && !onMain(b.commit.sha));
    const files = {};
    for (const [p, b] of s.files) if (s.texts.has(b)) files[p] = s.texts.get(b);
    const versions = l.versions || [];
    const filesAt = {};
    for (const f of versions) if (l.texts.has(f)) filesAt[f] = { [PAGE_LEDGER]: l.texts.get(f) };
    const newest = [...versions].reverse().find((f) => l.texts.has(f));
    if (newest && s.ledger.blob) files[PAGE_LEDGER] = l.texts.get(newest);
    const own = (b) => {
      const held = s.branchCommits && s.branchCommits.get(b.name);
      const rest = held && held.head === b.commit.sha ? held.commits.filter((c) => !onMain(c.sha)) : [];
      return rest.length ? rest : [b.commit];
    };
    return { project: repo, main: s.cur, commits, branches, branch_commits: Object.fromEntries(branches.map((b) => [b.name, own(b)])),
      ...(s.facts ? { record_facts: { frozen: s.facts.frozen, words: s.facts.words } } : {}),
      pulls: [], pull_commits: {}, files, files_at: filesAt, runs: [] };
  }

  return {
    state: s, restore, keep, head, plan, apply, done, drawable, form, stuck, placed,
    /** S-027: this read is a ready-made set's; `from` (another reader's state) is what the page had read by itself, which is not read again. */
    fromSet(id, from) {
      // a set of a project with more pull requests than its job reads holds none of them: that is no loss (`lacking`)
      s.set = { ...id, tree: false, sure: false, ...(s.pulls ? {} : { noPulls: true }) };
      this.inherit(from);
    },
    /** What another reader of the project has read, its texts and each record's adding commit, taken where not held. */
    inherit(from) {
      for (const [sha, text] of from.texts) if (!s.texts.has(sha)) s.texts.set(sha, text);
      for (const [p, a] of from.adding) if (a.sha && !s.adding.has(p) && classOf(p) !== 1) s.before.set(p, a.sha);
    },
    get set() { return s.set; },
    /** S-036: what the project's job read (the maker's own word: ready-list.mjs), in the forms `s` holds them. */
    given({ facts, branchCommits, pulls }) { Object.assign(s, { facts, branchCommits: new Map(Object.entries(branchCommits)), pulls: { list: pulls, at: 0, head: null, more: null } }); },
    /** AC6: every pull request into main, or null in a read of this device's own. */
    get pulls() { return s.pulls; },
    /**
     * One page of the pull requests, the last changed first, asked at main's head `head`: those on it take their new form.
     * The read goes on while a page's oldest changed after the time the list is known to; then all are as GitHub has them.
     */
    takePulls(v, head, after = null) {
      const p = s.pulls;
      const was = (after && p.more) || { newest: v.newest, head, n: 0, read: [] };
      const read = [...was.read, ...v.pulls.map(timelinePull)];
      // the pages of one read join the list together, once the last is in: each by itself would grey the page and build its list again (S-039 AC1)
      if (v.hasNext && v.cursor && v.oldest != null && v.oldest >= p.at && was.n < PULLS_FAR) { p.more = { ...was, after: v.cursor, n: was.n + 1, read }; return; }
      const by = new Map(p.list.map((x) => [x.number, x]));
      let moved = false;
      for (const x of read) {
        if (JSON.stringify(by.get(x.number)) !== JSON.stringify(x)) moved = true;
        by.set(x.number, x);
      }
      if (moved) { p.list = [...by.values()].sort((a, b) => b.number - a.number); bump(); }
      Object.assign(p, { at: Math.max(p.at, was.newest || 0), head: was.head, more: null });
    },
    get short() { return s.short; },
    /** Whether a read from a set lacks any of what that set gave it (`given`). */
    get lacking() { return !(s.facts && s.branchCommits && (s.pulls || (s.set && s.set.noPulls))); },
    get refused() { return s.refused; },
    /** Whether the reads that compare a set with main (its tree, main's newer commits, the branches) are still to come. */
    get opening() { return Boolean(s.compares.length || (s.set && !s.set.tree) || !s.branchesChecked); },
    get version() { return s.version; },
    get pinned() { return s.pinned; },
    get cur() { return s.cur; },
    /** A whole minute the read was kept at (AC11's "the kept read's time"). */
    setKeptAt(t) { s.keptAt = t; },
    get keptAt() { return s.keptAt; },
    get restored() { return s.restored; },
    get checked() { return s.checked; },
    get branchesChecked() { return s.branchesChecked; },
    get failing() { return failing(); },
    /** AC4, AC7: a branches round is under way, or one is due (none read yet, or the last began BRANCH_ROUND_MS ago). */
    get branchesDue() { const b = s.branches; return Boolean(b.round) || b.list == null || b.readAt == null || now() - b.readAt >= BRANCH_ROUND_MS; },
    get built() { return s.built; },
    /** The list built from these reads, with the key it was built under (kept with the read, AC4). */
    setBuilt(b) { s.built = b; },
  };
}
