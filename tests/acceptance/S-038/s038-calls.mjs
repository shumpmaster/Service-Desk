// S-027 AC8's calls: at most 12 to GitHub's records in any 60 seconds while a page fills from a list (specs/S-027.md:62). Once
// the desk's own reads have used them up, the newest steps must still lose their grey before the next minute where nothing
// newer is to be read, for then they need none (AC1's 30 seconds; S-027 AC4). Check author. Not a test file.
import { FIRST } from './s038-desk.mjs';

export const MOST = 12; const MINUTE = 60000;
const times = (d) => d.calls.filter((c) => c.path === '/api/blobs').map((c) => c.at);
// Opens with the new records held till the twelfth call has gone, and lets them in then. Gives, in ms after the first
// call: when the twelfth went, whether the phone's comparison with GitHub (its branches) was among the twelve, when the
// newest steps were confirmed (null: not in the two minutes after), and when the thirteenth went, the first that had to
// wait. Where the comparison isn't among them, the steps do need a call, and nothing is shown.
export async function spent(d, now = () => Date.now()) {
  const from = now(); while (times(d).length < MOST && now() - from < 20000) await d.pass(1000);
  const l = times(d); if (l.length < MOST) return { calls: l.length }; const compared = d.calls.filter((c) => c.path === '/api/blobs').slice(0, MOST).some((c) => /"branches"/.test(JSON.stringify(c.body || ''))); const t0 = l[0]; d.go('new'); let sure = null; while (sure === null && now() - t0 < 2 * MINUTE) { await d.pass(1000); if (FIRST.test(d.text())) sure = now() - t0; }
  const all = times(d); return { calls: l.length, spent: l[MOST - 1] - t0, compared, sure, next: all.length > MOST ? all[MOST] - t0 : null };
}
export const judged = (r) => (r.calls < MOST || r.spent > 45000 ? `the setting: the desk's own reads made ${r.calls} calls, not ${MOST} well inside a minute` : !r.compared ? 'the setting: the comparison with GitHub isn\'t among the twelve calls' : r.sure === null ? 'the newest steps were never confirmed' : r.sure >= MINUTE ? `the newest steps were confirmed ${Math.round(r.sure / 1000)} s after the first call: they waited for the next minute's calls`  : r.next !== null && r.next < MINUTE ? `a thirteenth call went ${Math.round(r.next / 1000)} s after the first: at most ${MOST} in any 60 seconds` : null);
// Two small phones, to try the check itself: `right` confirms once the new records are in; `asks` first waits for a free
// call, though no step needs one. Both make 12 calls of their own in 12 seconds, and one more when they may.
export function made(kind) {
  let t = 1e12; let given = false; let sure = false; const calls = []; const call = () => calls.push({ path: '/api/blobs', at: t, body: calls.length === 5 ? { page: [{ k: 'branches' }] } : {} }); const free = () => calls.filter((c) => c.at > t - MINUTE).length < MOST;
  return { calls, now: () => t, go: () => { given = true; }, text: () => (sure ? 'Newest steps checked, back to 6 December. Those with a dashed circle are still being checked.' : ''), async pass(ms) { for (let i = 0; i < ms; i += 1000) { t += 1000; if (calls.length < MOST) { call(); continue; } if (!given || sure) continue; if (kind === 'right') sure = true; else if (free()) { call(); sure = true; } } } };
}
