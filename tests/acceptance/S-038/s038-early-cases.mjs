// What s038-early-cases.test.mjs reads of an opening, and what is wrong with it: a comparison or a text GitHub never gives, a
// list given up for a newer one, and main moving under the first check. Each judge takes plain data, so a check can plant a
// fault in what it has just read and see that the judge finds it. Check author, from specs/S-038.md (frozen 2026-12-27),
// written blind to the build. Not a test file.
import { rowsOf, checkedOf, judge, grey, SD, FIRST } from './s038-desk.mjs';

export const MOST = 12; const MINUTE = 60000; const RIGHT = /put right after the full check/i;
export const said = (d) => d.text().replace(/\s+/g, ' ');
// The log's "list" lines, wherever the phone keeps them (as in s038-early.test.mjs, which can't be loaded without running it).
export const log = (d) => { const out = new Map(); const walk = (x) => { if (typeof x === 'string') { if (/"event"/.test(x)) for (const l of [x, ...x.split('\n')]) { try { walk(JSON.parse(l)); } catch { /* not one */ } } return; } if (x instanceof Map) { for (const y of x.values()) walk(y); return; } if (x && typeof x === 'object' && !ArrayBuffer.isView(x)) { if (x.event === 'list' && x.at) out.set(JSON.stringify(x), x); else for (const y of Object.values(x)) walk(y); } }; walk(d.store.m); walk(d.base.dbs || new Map()); return [...out.values()]; };
export const cause = (l) => (l && typeof l.none_early === 'string' && /[a-z]{3}/i.test(l.none_early) ? l.none_early : null);
// One look at the page: the steps that have lost their grey (all of them, once no grey is left), each step's address as often
// as it is drawn, and what the page says.
export async function look(d, what) { await d.unfold(); const rows = rowsOf(d); const g = grey(d); return { what, grey: g, sure: (g ? checkedOf(rows) : [...rows.values()]).map((r) => ({ ...r, checked: true })), ids: d.rows().map((r) => r.attrs['data-event']), text: said(d) }; }
// Follows, in the order they happen, the desk's checks of the project ("poll"), the page's questions for one thing, known by its
// `sha`, with who asks ("ask": the page's own read, or the desk's read of what waits, which ask apart, as before this work),
// and each time GitHub is asked for it ("github"), as `match` finds it.
export function trace(sha, match) {
  const l = []; const own = (c) => String((c.body || c.query || {}).project || '').split('/').pop() === SD;
  return { l, call: (c) => { if (c.path === '/api/poll' && own(c)) l.push({ poll: true }); if (c.path !== '/api/blobs') return; const b = c.body || {}; if (JSON.stringify(b.page || []).includes(sha)) l.push({ ask: 'the page\'s read' }); if (JSON.stringify({ ...b, page: null }).includes(sha)) l.push({ ask: 'the desk\'s own read' }); }, on: (gh) => { const was = gh.fetch; gh.fetch = async (i, o = {}, k) => { const url = String((i && i.url) || i).replace('https://api.github.com', ''); if (match({ url, body: typeof o.body === 'string' ? o.body : '' })) l.push({ github: true }); return was(i, o, k); }; } };
}
export const blobCalls = (d) => d.calls.filter((c) => c.path === '/api/blobs').map((c) => c.at);

// ---------- the judges: each gives what is wrong, in words ----------
// S-027 AC8 (specs/S-027.md:62): at most 12 of these calls in any 60 seconds.
export function tooMany(at) { const l = [...at].sort((a, b) => a - b); const i = l.findIndex((t, k) => k >= MOST && t - l[k - MOST] < MINUTE); return i < 0 ? [] : [`${l.filter((t) => t >= l[i - MOST] && t < l[i - MOST] + MINUTE).length} calls to GitHub's records in the 60 seconds from the ${i - MOST + 1}th call`]; }
// S-001 J1, "Retries" (:14704): a failed read is never retried within one call, or sooner than the desk's next check.
export function tooSoon(l) { const e = []; let asks = []; let github = 0; const end = () => { if (github > asks.length) e.push(`GitHub was asked ${github} times for ${asks.length} questions between two checks`); asks = []; github = 0; }; for (const x of l) { if (x.poll) end(); else if (x.github) github += 1; else { if (asks.includes(x.ask)) e.push(`asked for again before the next check, by ${x.ask}`); asks.push(x.ask); } } end(); return [...new Set(e)]; }
// AC3 and The bounds, "Wrong: 0": what has lost its grey is as the full reading has it.
export const wrongly = (looks, end) => looks.flatMap((x) => judge(new Map(x.sure.map((r) => [r.id, r])), end).map((w) => `${x.what}: ${w}`));
// S-027 AC5: the newer list takes the first one's place, so a step stands once.
export const twice = (looks) => looks.flatMap((x) => x.ids.filter((id, i) => x.ids.indexOf(id) !== i).map((id) => `${x.what}: there twice: ${id}`));
// AC3: here nothing may have lost its grey yet, and S-037 AC4's words don't stand.
export const none = (x) => [...(x.sure.length ? [`${x.what}: ${x.sure.length} steps have lost their grey, ${x.sure[0].id} first`] : []), ...(FIRST.test(x.text) ? [`${x.what}: it says the newest steps are checked`] : [])];
// AC5: one line for the opening. Where no step was confirmed early it says why, and not with what caused another opening's
// (`others`); else it says nothing of none. S-037 AC4: it names a step put right only where one was wrong.
// `failed`: a read failed, and that is why none was confirmed early. Then the cause names it; it may name another beside it (AC5).
const UNREAD = /fail|couldn.t|could not|can.t|cannot|never (came|answered)|no answer|didn.t (answer|come)|unanswered|\bunread\b|not (be )?read\b/i;
export function logged({ l, early, others = [], failed = false }) {
  if (l.length !== 1) return [`${l.length} "list" lines in the log`]; const e = []; if (l[0].put_right) e.push(`the log names steps put right: ${JSON.stringify(l[0].put_right)}`);
  if (early) { if ('none_early' in l[0]) e.push(`${early} steps were confirmed early, and the log says none was: ${l[0].none_early}`); } else if (!cause(l[0])) e.push(`the log doesn't say that no step was confirmed early, and why: ${JSON.stringify(l[0])}`); else for (const o of others) if (o.why === cause(l[0])) e.push(`the log gives it the cause of another opening, ${o.what}: "${o.why}"`);
  if (!early && failed && cause(l[0]) && !UNREAD.test(cause(l[0]))) e.push(`a read failed, and the log gives only this cause: "${cause(l[0])}"`);
  return e;
}
// S-037 AC4 (specs/S-037.md:70): the line stands only where the full reading found a confirmed step wrong.
export const putRight = (looks) => looks.filter((x) => RIGHT.test(x.text)).map((x) => `${x.what}: it says a step was put right`);
