// The list trial (spec S-032, the first step): whether a phone hands a gzipped file over while it is still arriving. A
// page linked from nowhere, for one try on the owner's iPhone; S-032's build takes it away. It reads today's list three
// times from the desk's own address and keeps nothing. All times are milliseconds since that try asked.

export const ADDRESS = '/api/ready?project=shumpmaster%2FService-Desk&version=1&part=list'; // as early.js asks for it
export const WAITS = 'x-ready-waits'; // lib/ready.js's READY_HEADERS.waits
export const TRIES = 3;
// The part of the list's text whose moment is taken. Of today's list, 769 KB packed and 8.2 MB of text, an eighth is
// about 1 MB, which takes the first 100 KB or so of the packed file: more than the head S-032 would make.
export const PART = 1 / 8;
export const QUICK_MS = 1_000; // a try whose pieces all came within this doesn't count
export const HELD_MS = 3_000; // unless the whole try took longer than this, less the desk's own wait on GitHub
export const LIMIT_MS = 90_000; // as long as the desk itself waits for a list

export const YES = 'Yes. Your phone can read the list while it is still arriving';
export const NO = 'No. Your phone could only read it once all of it had come';
export const UNCLEAR = 'Not clear yet. Tap Try it again';
export const FAST = 'Too fast to tell. Try again on a weaker signal';

/** A failure in words for the page. */
class Told extends Error {}
const SIGN_IN = 'Your sign-in has run out. Reload this page, sign in, and try again.';

/** Why an answer other than the list came, in plain words. */
export function refusedWords(status, retryAfter = null) {
  // an address that sends the page on to the sign-in page answers 0 here
  if (status === 0 || status === 401 || status === 403) return SIGN_IN;
  if (status === 404) return 'There is no list to read just now. Try again in 15 minutes.';
  if (status === 429) {
    const s = Number(retryAfter);
    return `GitHub's limit is reached. Try again in ${s > 60 ? `${Math.ceil(s / 60)} minutes` : 'a minute'}.`;
  }
  return `The desk couldn't get the list (answer ${status}). Try again in a minute.`;
}

/** How long the desk itself waited on GitHub, all its requests together, from the answer's header; null where it doesn't say. */
export function waitedOf(header) {
  return /^\d+( \d+)*$/.test(header || '') ? header.split(' ').reduce((n, ms) => n + Number(ms), 0) : null;
}

/**
 * One try: { waited, answered, first, read, last, came, pieces }. `waited` is waitedOf's; `answered` is when the answer began, `first` and `came` when the
 * first and the newest piece of the file came, `read` when the first eighth of its text could be read, `last` when all could.
 */
export async function oneTry({ fetch, now, limit = LIMIT_MS }) {
  const ctl = new AbortController();
  let late = false;
  const timer = setTimeout(() => { late = true; ctl.abort(); }, limit);
  const began = now();
  const since = () => now() - began;
  try {
    const res = await fetch(ADDRESS, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal: ctl.signal });
    const t = { waited: waitedOf(res.headers.get(WAITS)), answered: since(), first: null, read: null, last: null, came: null, pieces: 0 };
    if (res.status !== 200) throw new Told(refusedWords(res.status, res.headers.get('retry-after')));
    if (!res.body || typeof DecompressionStream !== 'function') throw new Told("This browser can't unpack a file as it arrives. The trial needs iOS 16.4 or later.");
    const unpack = new DecompressionStream('gzip');
    const into = unpack.writable.getWriter();
    let spoilt = false;
    const spoil = () => { spoilt = true; };
    const arriving = (async () => {
      for (const r = res.body.getReader(); ;) {
        const { done, value } = await r.read();
        if (done) break;
        t.came = since();
        if (t.first === null) t.first = t.came;
        t.pieces += 1;
        // not waited for, so that unpacking never holds up the next piece's time
        into.write(value).catch(spoil);
      }
      into.close().catch(spoil);
    })();
    const reading = (async () => {
      let n = 0;
      const had = []; // how much text there was, and when: how much an eighth is, is known only at the end
      for (const r = unpack.readable.getReader(); ;) {
        const { done, value } = await r.read();
        if (done) break;
        n += value.length;
        had.push([n, since()]);
      }
      t.last = since();
      t.read = had.find(([m]) => m >= n * PART)[1];
    })().catch(() => { spoilt = true; });
    await arriving;
    await reading;
    if (spoilt) throw new Told("The list came, but it couldn't be unpacked. Try again.");
    return t;
  } catch (e) {
    if (e instanceof Told) throw e;
    throw new Told(late ? `The list hadn't all come after ${Math.round(limit / 1000)} seconds. Try again on a stronger signal.` : 'The connection dropped before all of the list came. Try again.');
  } finally {
    clearTimeout(timer);
    ctl.abort(); // nothing of a try that failed goes on arriving during the next
  }
}

/**
 * What one try shows: 'yes', 'no' or 'fast' (it doesn't count). The pass mark: the first eighth could be read before half
 * the time from the first piece to the last had gone. Pieces that all came within a second don't count, unless the phone
 * held the file back until it had it all: the answer had begun more than a second before the first piece, or the whole
 * try took more than three seconds beyond the desk's own wait on GitHub (a phone may hold back the answer's beginning too).
 */
export function shows(t) {
  if (t.came - t.first <= QUICK_MS) return t.first - t.answered > QUICK_MS || t.last - (t.waited || 0) > HELD_MS ? 'no' : 'fast';
  return t.read - t.first < (t.came - t.first) / 2 ? 'yes' : 'no';
}

/** The answer over all the tries: a yes or a no needs every one of them; a no among others is not clear; the rest was too fast. */
export function answerOf(tries) {
  const all = tries.map(shows);
  const every = (word) => all.length === TRIES && all.every((s) => s === word);
  if (every('yes')) return YES;
  if (every('no')) return NO;
  return all.includes('no') ? UNCLEAR : FAST;
}

const seconds = (ms) => `${(ms / 1000).toFixed(2)} s`;

/** The page: its button, its answer in large words and a table of the tries. */
export function start(doc, { fetch, now }) {
  const [go, answer, list] = ['go', 'answer', 'tries'].map((id) => doc.getElementById(id));
  const make = (tag, words) => { const el = doc.createElement(tag); el.textContent = words; return el; };
  const say = (words, look = '') => { answer.textContent = words; answer.className = look; };
  // all three tries side by side, so that one screenshot holds them and the answer
  const table = (tries) => {
    const row = (words, cells, tag) => { const tr = doc.createElement('tr'); tr.append(make('th', words), ...cells.map((c) => make(tag, c))); return tr; };
    const time = (key) => tries.map((t) => (t[key] === null ? 'not known' : seconds(t[key])));
    list.textContent = '';
    list.hidden = !tries.length;
    if (tries.length) list.append(row('', tries.map((_, i) => `Try ${i + 1}`), 'th'), ...[['waited', 'The desk waited on GitHub'], ['answered', 'The answer began'], ['first', 'First piece came'],
      ['read', 'First eighth of the list could be read'], ['last', 'Last piece could be read']].map(([key, words]) => row(words, time(key), 'td')), row('Pieces it came in', tries.map((t) => String(t.pieces)), 'td'));
  };
  const run = async () => {
    if (go.disabled) return;
    go.disabled = true;
    table([]);
    let left = false;
    const look = () => { if (doc.visibilityState === 'hidden') left = true; };
    doc.addEventListener('visibilitychange', look);
    try {
      const tries = [];
      while (tries.length < TRIES) {
        say(`Try ${tries.length + 1} of ${TRIES}…`, 'busy');
        const t = await oneTry({ fetch, now });
        // a phone slows a page nobody is looking at, so its times would say nothing
        if (left) throw new Told('The page was left before it finished. Try again, and keep it open.');
        tries.push(t);
        table(tries);
      }
      say(answerOf(tries));
    } catch (e) {
      say(left ? 'The page was left before it finished. Try again, and keep it open.' : e instanceof Told ? e.message : 'Something went wrong on this page. Reload it and try again.', 'failed');
    } finally {
      doc.removeEventListener('visibilitychange', look);
      go.disabled = false;
    }
  };
  go.addEventListener('click', run);
  return run;
}

if (typeof document !== 'undefined' && document.getElementById('go')) start(document, { fetch: (u, i) => window.fetch(u, i), now: () => performance.now() });
