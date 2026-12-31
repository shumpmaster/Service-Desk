// The ready-made list's form (spec S-027, J2): what its two files are called and hold, how a file is checked, and the
// stop record (AC9). One place for the maker (src/tools/ready-list.mjs), the desk's server (readyserve.js) and the page.
// Pure but for the browser's own hashing and unzipping, which Node has too: no network, no DOM, no storage.
//
// A set is two gzipped JSON files made at one commit:
//   list   the first part: { ...names, store, built, turns, later }: the built list with every number, its sessions,
//          levels and plans; which of its states change with time alone; and intake/later-work.md's text or null. A long
//          one has a head before all that (S-032, ready-head.js): its names and `head` stand on a first line of their own,
//          so that the page can draw the newest rows while the rest is still coming
//   reads  the second part: { ...names, store, keep }: everything else a kept read holds (scheduler.js createPageReader's
//          keep()), each text under its Git fingerprint, each ledger line stored once. Where the job could make it, the same
//          text packed with Brotli as well (S-033 J1), for a phone that can open that: some half the size. The first part too
//          (S-037 J1), its head in a block of its own, so that it can be opened before the rest has come
// Version 2 (S-036): `keep` also holds `facts`, `branchCommits` and `pulls` (scheduler.js createPageReader).
// Version 3 (S-038): the records of a project whose packed ones pass 1.5 MB are cut in two (cutReads, joinReads), so there are
// six files, each part plain and packed:
//   new    { ...names, store, from, right, made, said, sessions, order, keep, notes, marks, reader }: the records that reached
//          main since `from`, two weeks at most, with the ids of the steps they alone build as the list has them (`right`), and
//          of those they make and the list lacks (`made`); what is said of the records left out; the notes and marks behind
//          the steps named (notes.js), by which `reader`; and, where the job's own proof failed, `unproved`, the kind of key it
//          failed on, with no step named
//   reads  as before, without what the new one holds
// Both carry the names: { kind: "desk-ready-list", part, project, version, commit, made_at, run }. Nothing else in either
// depends on when or by which run it was made: the list stands as at its commit's own time, and `turns` carries it on.

/**
 * The version of what a set holds and means (J2). Raise it with any change to either, and add the new version's line to
 * tests/desk/fixtures/ready-list/versions.json: tests/desk/s027-ready-list.test.mjs fails if the output over its fixed
 * records changes and this number does not.
 */
export const READY_VERSION = 3;
export const READY_TAG = 'desk-ready-list';
export const READY_PARTS = Object.freeze(['list', 'new', 'reads']);
/** The account GitHub records as the uploader of a workflow's file. */
export const READY_UPLOADER = 'github-actions[bot]';

const SHA = /^[0-9a-f]{40}$/;
const RUN = /^[0-9]{1,20}$/;
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
const RFC3339 = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/;
const isSha = (v) => typeof v === 'string' && SHA.test(v);
const plain = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
export const isVersion = (v) => Number.isInteger(v) && v >= 1 && v <= 9999;
export const isRun = (v) => typeof v === 'string' && RUN.test(v);
export const isTime = (v) => typeof v === 'string' && ISO.test(v) && Number.isFinite(Date.parse(v));

/** An RFC 3339 time as the files hold it, in UTC to the second, or null. */
export const timeOf = (v) => (typeof v === 'string' && RFC3339.test(v) && Number.isFinite(Date.parse(v)) ? new Date(Date.parse(v)).toISOString().replace(/\.\d+Z$/, 'Z') : null);

// ---------- the files' names and labels on the release ----------
export const readyFile = (version, commit, part) => `${version}-${commit}-${part}.json.gz`;

/** { version, commit, part } of a file's name on the release, or null for any other file. */
export function readyFileOf(name) {
  const m = /^([1-9][0-9]{0,3})-([0-9a-f]{40})-(list|new|reads)\.json\.gz$/.exec(String(name));
  return m ? { version: Number(m[1]), commit: m[2], part: m[3] } : null;
}

/** A part's packed file (S-033 J1, S-037 J1). readyFileOf knows it not, so whatever takes a set by its two files passes over it. */
export const packedFile = (version, commit, part = 'reads') => `${version}-${commit}-${part}.json.br`;

/** The file's label on the release, `<run id> <RFC 3339>`: the run that made it and when, so the server can say both without opening the file. */
export const readyLabel = (run, at) => `${run} ${at}`;
export function readyLabelOf(label) {
  const m = /^([0-9]{1,20}) (\S+)$/.exec(String(label == null ? '' : label));
  const at = m && timeOf(m[2]);
  return at ? { run: m[1], at } : null;
}

// ---------- the answer's headers (J2, "Answered") ----------
export const READY_HEADERS = Object.freeze({ commit: 'x-ready-commit', run: 'x-ready-run', at: 'x-ready-made', size: 'x-ready-size', sha256: 'x-ready-sha256',
  uploader: 'x-ready-uploader', via: 'x-ready-via', waits: 'x-ready-waits', packed: 'x-ready-packed', cut: 'x-ready-cut', refused: 'x-ready-refused' });

// ---------- a ledger's versions, each line stored once ----------
/** `texts` is { <commit>: { sha: <the text's Git fingerprint>, text } }. Returns { lines, at: { <commit>: [sha, [start, count, …]] } }. */
export function packLedger(texts) {
  const lines = [];
  const place = new Map();
  const at = {};
  for (const [commit, { sha, text }] of Object.entries(texts)) {
    const runs = [];
    for (const l of text.split('\n')) {
      let i = place.get(l);
      if (i === undefined) { i = lines.length; place.set(l, i); lines.push(l); }
      if (runs.length && runs[runs.length - 2] + runs[runs.length - 1] === i) runs[runs.length - 1] += 1; else runs.push(i, 1);
    }
    at[commit] = [sha, runs];
  }
  return { lines, at };
}

/** The texts back, { <commit>: { sha, text } }; throws on a form packLedger does not make. */
export function unpackLedger(packed) {
  if (!plain(packed) || !Array.isArray(packed.lines) || !plain(packed.at) || !packed.lines.every((l) => typeof l === 'string')) throw new Error('the ledger is not in its form');
  const out = {};
  for (const [commit, v] of Object.entries(packed.at)) {
    if (!isSha(commit) || !Array.isArray(v) || !isSha(v[0]) || !Array.isArray(v[1]) || v[1].length % 2) throw new Error('the ledger is not in its form');
    const own = [];
    for (let i = 0; i < v[1].length; i += 2) {
      const [start, count] = [v[1][i], v[1][i + 1]];
      if (!Number.isInteger(start) || !Number.isInteger(count) || start < 0 || count < 1 || start + count > packed.lines.length) throw new Error('the ledger is not in its form');
      for (let k = start; k < start + count; k += 1) own.push(packed.lines[k]);
    }
    out[commit] = { sha: v[0], text: own.join('\n') };
  }
  return out;
}

/** The kept read (scheduler.js restore's form) from a second part and its first part's built list. */
export function keptReadOf(reads, built = null) {
  const { ledgerTexts, ...keep } = reads.keep;
  const texts = Object.fromEntries(Object.entries(unpackLedger(ledgerTexts)).map(([c, x]) => [c, x.text]));
  const at = Date.parse(reads.made_at);
  return { ...keep, keptAt: at, branches: { ...keep.branches, at }, ...(keep.pulls ? { pulls: { ...keep.pulls, at } } : {}), built, ledger: { ...keep.ledger, texts } };
}

// ---------- the records cut in two (S-038 J1) ----------
// Every list and table of a kept read that says something of single commits, files, branches or pull requests is cut by them;
// `order` tells how the two halves lie among each other, so that joined they are the kept read as it was, in its own order.
// The job cuts them (tools/ready-cut.mjs cutReads).
export const BY_PATH = ['files', 'adding', 'histLast', 'changes', 'histFirst', 'grown', 'dirty', 'readAt', 'pushed'];
function weave(fresh, old, runs) {
  const out = []; const at = [0, 0]; const from = [fresh, old];
  const no = () => { throw new Error('the two halves are not of one read'); };
  runs.forEach((n, i) => {
    const k = i % 2;
    if (!Number.isInteger(n) || n < 0 || n > from[k].length - at[k]) no(); // a file's word, never a loop longer than what it holds
    for (let j = 0; j < n; j += 1) out.push(from[k][at[k]++]);
  });
  if (at[0] !== fresh.length || at[1] !== old.length) no();
  return out;
}
/** The records' part whole again, from its two halves. */
export function joinReads(fresh, old) {
  const { keep: a } = fresh; const { keep: b, cut: _, ...names } = old; const o = fresh.order; const keep = { ...b, ...(a.branchCommits ? { branchCommits: a.branchCommits } : {}) };
  const table = (k, x, y) => Object.fromEntries(weave(Object.entries(x), Object.entries(y), o[k]));
  keep.commits = weave(a.commits, b.commits, o.commits); keep.extra = weave(a.extra, b.extra, o.extra);
  for (const k of BY_PATH) keep[k] = table(k, a[k], b[k]);
  if (b.facts) keep.facts = { at: b.facts.at, frozen: table('frozen', a.facts.frozen, b.facts.frozen), words: table('words', a.facts.words, b.facts.words) };
  keep.branches = { ...b.branches, list: weave(a.branches.list, b.branches.list, o.branches) };
  if (b.pulls) keep.pulls = { ...b.pulls, list: weave(a.pulls.list, b.pulls.list, o.pulls) };
  keep.texts = { ...a.texts, ...b.texts };
  return { ...names, keep };
}

// ---------- states that change with time alone (AC2) ----------
/**
 * The first part's events as they stand at `nowMs`: each of `turns` ({ id, after, set }) whose moment has passed takes
 * its later words ("Running" to "Stalled"). The same array where none has.
 */
export function eventsAt(events, turns, nowMs) {
  const due = new Map((turns || []).filter((t) => nowMs > Date.parse(t.after)).map((t) => [t.id, t.set]));
  return due.size ? events.map((e) => (due.has(e.id) ? { ...e, ...due.get(e.id) } : e)) : events;
}

// ---------- the checks (J2, "Checked") ----------
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const sha256Of = async (bytes) => hex(await crypto.subtle.digest('SHA-256', bytes));

/** A text's Git fingerprint (the sha Git gives the file that holds it). */
export async function gitShaOf(text) {
  const enc = new TextEncoder();
  const body = enc.encode(text);
  const head = enc.encode(`blob ${body.length}\0`);
  const all = new Uint8Array(head.length + body.length);
  all.set(head);
  all.set(body, head.length);
  return hex(await crypto.subtle.digest('SHA-1', all));
}

/** Set in the device's storage once it gave nothing of a packed list before all of it was in: lists are asked for plain from then on (S-037 AC6). */
export const WHOLE_ONLY_KEY = 'desk-packed-list-whole-only';
/** Whether this browser can open the packed file: Safari from 18.4. One that can't throws here. */
export function opensPacked() {
  try { return Boolean(new DecompressionStream('brotli')); } catch { return false; }
}

async function openText(bytes, form) {
  const stream = new Response(bytes).body.pipeThrough(new DecompressionStream(form));
  return new Response(stream).text();
}

/** Whether every [sha, text] is a text of that Git fingerprint: many at once, so a phone waits for few of them. */
async function allMatch(list) {
  for (let i = 0; i < list.length; i += 64) {
    const ok = await Promise.all(list.slice(i, i + 64).map(async ([sha, text]) => typeof text === 'string' && await gitShaOf(text) === sha));
    if (ok.includes(false)) return false;
  }
  return true;
}

class Refused extends Error {}
const must = (ok, why) => { if (!ok) throw new Refused(why); };

/**
 * One file as it landed, checked in J2's order: its bytes against GitHub's SHA-256, then that it opens, then the names
 * inside against those asked for and the answer's headers, then its form, and every text of a second part against its own
 * fingerprint. `named` is { project, version, part, commit, run, made_at, sha256, packed } (the last five from the headers).
 * Returns { ok: true, value, headed } (`headed`: a first part that has a head) or { ok: false, why, shut }: `shut` where the packed file came as GitHub holds it and won't open,
 * so today's file of the same set may be asked for in its place (S-033 AC4). The last check, the files against main's tree, needs GitHub and is the page's.
 */
export async function checkReady(bytes, named) {
  try {
    must(await sha256Of(bytes) === named.sha256, 'its bytes are not the ones GitHub recorded');
    let text;
    try { text = await openText(bytes, named.packed ? 'brotli' : 'gzip'); } catch { return { ok: false, why: 'it does not open', shut: Boolean(named.packed) }; }
    let v;
    try { v = JSON.parse(text); } catch { throw new Refused('it does not open'); }
    must(plain(v) && v.kind === READY_TAG, 'it is not a ready-made list');
    for (const k of ['project', 'version', 'part', 'commit', 'run', 'made_at']) must(v[k] === named[k], `it names another ${k}`);
    must(isSha(v.commit) && isVersion(v.version) && isRun(v.run) && isTime(v.made_at) && Number.isInteger(v.store), 'its names are not in their form');
    if (v.part === 'list') {
      const b = v.built;
      must(plain(b) && Number.isInteger(b.form) && typeof b.key === 'string' && plain(b.value) && Array.isArray(b.value.events) && Array.isArray(b.value.levels)
        && Array.isArray(b.value.offMain) && plain(b.value.plans) && (b.value.sessions === null || Array.isArray(b.value.sessions))
        && Array.isArray(v.turns) && (v.later === null || typeof v.later === 'string'), 'its list is not in its form');
      const headed = plain(v.head);
      delete v.head; // all it says is in the list itself, now whole
      return { ok: true, value: v, headed };
    }
    const k = v.keep;
    must(plain(k) && k.cur === v.commit && plain(k.texts) && plain(k.files) && plain(k.ledger), 'its records are not in their form');
    if (v.part === 'new') must(isTime(v.from) && [v.right, v.made, k.commits, k.extra].every(Array.isArray) && [v.said, v.sessions, v.order, k.adding, k.changes, k.facts, k.branches].every(plain) && Array.isArray(k.branches.list), 'its records are not in their form');
    else must(plain(k.ledgerTexts), 'its records are not in their form');
    must(await allMatch(Object.entries(k.texts)), 'a record does not match its fingerprint');
    if (v.part === 'new') return { ok: true, value: v }; // its notes and marks are read where they are used: without them its records stand
    let ledger;
    try { ledger = unpackLedger(k.ledgerTexts); } catch { throw new Refused('its ledger is not in its form'); }
    must(await allMatch(Object.values(ledger).map((x) => [x.sha, x.text])), 'a ledger version does not match its fingerprint');
    return { ok: true, value: v };
  } catch (e) {
    return { ok: false, why: e instanceof Refused ? e.message : 'it could not be checked' };
  }
}

// ---------- a long list's head (S-032) ----------
const HEAD_ON = '"head":{';
const HEAD_NAMES = 2000; // the names, and so the word `head`, stand within this many characters of the file's start
const PIECE = 8192;
const HEAD_LONG = 20_000_000; // a first line longer than this is none

/**
 * The head of a first part, read from its pieces as they come: piece(bytes) for each, in order, and stop() once no more is
 * wanted. `onHead({ built, turns, later, facts })` is called once, as soon as the head is whole; never for a file with none,
 * nor for one whose names are not those asked for and the answer's headers (`named`, as checkReady's), nor for one not in its
 * form: the page then waits for the whole file, which is checked on its own. `gave` says whether anything came out at all:
 * a phone may hand a packed file over only when it is all in (S-037 AC6).
 */
export function createHeadReader(named, onHead) {
  let over = false;
  let gave = false;
  let writer;
  const stop = () => { if (!over) { over = true; if (writer) writer.abort().catch(() => {}); } };
  try {
    const stream = new DecompressionStream(named.packed ? 'brotli' : 'gzip');
    writer = stream.writable.getWriter();
    writer.closed.catch(() => {});
    read(stream.readable.getReader()).catch(() => {}).then(stop);
  } catch {
    over = true;
  }
  async function read(from) {
    const words = new TextDecoder();
    let text = '';
    for (;;) {
      const { done, value } = await from.read();
      if (value && value.length) gave = true;
      if (done || over) return;
      const more = words.decode(value, { stream: true });
      const end = more.indexOf('\n');
      text += end < 0 ? more : more.slice(0, end);
      if (text.length >= HEAD_NAMES || end >= 0) { const at = text.indexOf(HEAD_ON); if (at < 0 || at > HEAD_NAMES) return; }
      if (end >= 0) {
        const head = headIn(text, named);
        if (head && !over) onHead(head);
        return;
      }
      if (text.length > HEAD_LONG) return;
    }
  }
  // in small pieces: a phone's opener may give what it opened of one only once a few more have come (S-037 AC6)
  const piece = (bytes) => { for (let i = 0; i < bytes.length && !over; i += PIECE) writer.write(bytes.subarray(i, i + PIECE)).catch(() => {}); };
  return { piece, stop, get gave() { return gave; } };
}

/** The head in a file's first line, or null. */
function headIn(line, named) {
  let v;
  try { v = JSON.parse(`${line.trimEnd().replace(/,$/, '')}}`); } catch { return null; }
  if (!plain(v) || v.kind !== READY_TAG || !['project', 'version', 'part', 'commit', 'run', 'made_at'].every((k) => v[k] === named[k])) return null;
  if (!isSha(v.commit) || !isVersion(v.version) || !isRun(v.run) || !isTime(v.made_at)) return null;
  const h = v.head;
  if (!plain(h) || !plain(h.built) || !Number.isInteger(h.built.form) || !plain(h.built.value) || !plain(h.facts)) return null;
  const { events, levels, offMain, plans, sessions } = h.built.value;
  const f = h.facts;
  const ok = Array.isArray(events) && events.length > 0 && events.every((e) => plain(e) && typeof e.id === 'string') && Array.isArray(levels) && Array.isArray(offMain) && plain(plans)
    && (sessions === null || Array.isArray(sessions)) && Array.isArray(h.turns) && (h.later === null || typeof h.later === 'string')
    && ['counts', 'gaps', 'seats', 'lanes', 'breaks', 'on', 'names'].every((k) => plain(f[k])) && (f.phase === null || Number.isInteger(f.phase)) && Array.isArray(f.unlisted) && Array.isArray(f.here) && (f.height === null || plain(f.height));
  return ok ? h : null;
}

// ---------- the stop record (AC9) ----------
export const STOP_REPO = 'shumpmaster/Service-Desk';
export const STOP_PATH = 'intake/desk-ready-list.json';

/** The stop record's text as { stopped: [repo], withdrawn: [{ project, version, commit }] }, or null where it can't be read (which counts as stopped). */
export function stopRecordOf(text) {
  let v;
  try { v = JSON.parse(text); } catch { return null; }
  if (!plain(v) || !Array.isArray(v.stopped) || !Array.isArray(v.withdrawn) || !v.stopped.every((x) => typeof x === 'string')) return null;
  const ok = v.withdrawn.every((w) => plain(w) && typeof w.project === 'string' && isVersion(w.version) && (w.commit === 'all' || isSha(w.commit)));
  return ok ? { stopped: [...v.stopped], withdrawn: v.withdrawn.map((w) => ({ project: w.project, version: w.version, commit: w.commit })) } : null;
}

/** Whether a set is named as withdrawn by a record stopRecordOf gave. */
export const isWithdrawn = (record, { project, version, commit }) => record.withdrawn.some((w) => w.project === project && w.version === version && (w.commit === 'all' || w.commit === commit));
