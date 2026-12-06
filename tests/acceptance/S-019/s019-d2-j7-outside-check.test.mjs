// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9, 5631ec2f; item/P-005
// at aeaf4bef) before any work exists. Stdlib only. It supersedes, for S-019, the tests of
// tests/acceptance/S-018/d2-j7-outside-check.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-019.md:723): J7, AC15, the address only (:23-36 and :70-76 read :19's `places`).
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s019-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-019's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d2-j7-outside-check.test.mjs ----
// join-test: S-018/J7
// J7 — the outside check -> the desk (specs/S-018.md line 424), with AC15's banner and fallback line
// (line 158). The desk is handed `{ "feed", "state": "up|late|stopped|unknown", "since" }`, read like any
// record. Real-on-real: the projects' side is cases/d2/S018-D2-four-projects.json (each project's main
// head commit); the feed's `since` is the created_at of the alert route's (desk-notify's) last run read
// (run 47013351241). No outside check exists yet (d2-README open point D2-3), so the check's own object
// is J7's form with that real time; each state is handed in turn, as J7's test is to cover each state.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, view, readOf, j4Of, waitingWorld, projectAddress, has, flat, holdsClock, minutes, iso, instant } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-four-projects');
const since = data.feed_since;
// The desk is opened 9 minutes after the feed's last heartbeat, every project read a minute before.
const now = iso(instant(since) + 9 * 60000);
const c = { ...data, now, projects: data.projects.map((p) => ({ ...p, read_at: { ok: iso(instant(now) - 60000), failed: null } })) };
const feed = (state) => ({ feed: 'desk-notify', state, since });
// home, Needs you, and the first project's page (its address from the `project` the reader gives, J13)
const places = () => ['#/t/', '#/t/needs', projectAddress(readOf(c)[0].project)];
const STOPPED_TAIL = 'Nothing here is new, and waiting items may already be done.';
const FALLBACK = 'This view cannot tell a stopped feed from a quiet one';

test('J7 stopped: every page shows "Stopped since <time>. The outside check has not heard from the desk for <n> minutes. …", above what waits (AC15)', () => {
  const n = minutes(since, now);
  for (const address of places()) {
    const r = view(c, { address, feed: feed('stopped') });
    const t = flat(r.text);
    assert.ok(t.includes('Stopped since '), `${file} ${address}: no "Stopped since" banner`);
    const banner = t.slice(t.indexOf('Stopped since '));
    assert.ok(holdsClock(banner.slice(0, 40), since), `${address}: the banner's time is not \`since\` in Chicago time (J7: "gives \`since\` in Chicago time"); banner: ${banner.slice(0, 120)}`);
    const m = /has not heard from the desk for (\d+) minutes?\./.exec(banner);
    assert.ok(m, `${address}: no "The outside check has not heard from the desk for <n> minutes." in: ${banner.slice(0, 200)}`);
    assert.ok([Math.floor(n), Math.round(n)].includes(Number(m[1])), `${address}: <n> is ${m[1]}, the minutes since \`since\` are ${n}`);
    assert.ok(banner.includes(STOPPED_TAIL), `${address}: the banner does not end "${STOPPED_TAIL}"`);
  }
});

test('J7 stopped, with something waiting: the banner is drawn above what waits on the owner (AC15), on home and in Needs you', () => {
  const w = waitingWorld();
  const j4 = j4Of(w);
  assert.ok(j4.length >= 1, 'J4 lists nothing waiting in the waiting world');
  const wnow = iso(instant(w.now));
  const f = { feed: 'desk-notify', state: 'stopped', since: iso(instant(wnow) - 9 * 60000) };
  w.projects.forEach((p) => { p.read_at = { ok: iso(instant(wnow) - 60000), failed: null }; });
  for (const address of ['#/t/', '#/t/needs']) {
    const r = view(w, { address, feed: f });
    const t = flat(r.text);
    const banner = t.indexOf('Stopped since ');
    assert.ok(banner >= 0, `${address}: no stopped banner`);
    const first = Math.min(...r.waiting.map((x) => t.indexOf(flat(x.name))).filter((i) => i >= 0));
    assert.ok(Number.isFinite(first), `${address}: no waiting name found in the place's words`);
    assert.ok(banner < first, `${address}: the banner (at ${banner}) is not above the first thing that waits (at ${first})`);
  }
});

test('J7 unknown (no outside check approved): the fallback line beside the as-of time, and never "Nothing needs you" without its as-of time and age (AC15)', () => {
  const r = view(c, { address: '#/t/', feed: feed('unknown') });
  assert.ok(has(r, FALLBACK), `${file}: "${FALLBACK}" is not shown`);
  assert.ok(!has(r, 'Stopped since'), 'a feed whose state is unknown is not drawn as stopped');
  const t = flat(r.text);
  const i = t.indexOf('Nothing needs you');
  if (i >= 0) {
    const read = c.projects[0].read_at.ok;
    assert.ok(/as of/i.test(t) && holdsClock(t, read), `"Nothing needs you" shown without the as-of time (${read} in Chicago time)`);
    assert.ok(/\b1 min(ute)? ago\b/.test(t), '"Nothing needs you" shown without the age of the last read (it was a minute ago)');
  }
});

for (const state of ['up', 'late']) {
  test(`J7 ${state}: no stopped banner and no fallback line`, () => {
    for (const address of places()) {
      const r = view(c, { address, feed: feed(state) });
      assert.ok(!has(r, 'Stopped since'), `${address}: "Stopped since" shown while the feed is ${state}`);
      assert.ok(!has(r, FALLBACK), `${address}: the no-check fallback shown while an outside check reports ${state}`);
    }
  });
}

test('J7: the desk draws the stopped feed from the record it is handed, not from its own clock (the same moment, feed up, shows no banner; stopped, shows it)', () => {
  const up = view(c, { address: '#/t/', feed: feed('up') });
  const stopped = view(c, { address: '#/t/', feed: feed('stopped') });
  assert.ok(!has(up, 'Stopped since') && has(stopped, 'Stopped since'));
});
