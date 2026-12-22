// join-test: S-025/J2
// S-025 locked check: the any-order proof of the two push cases (specs/S-025.md, "What changes in the locked checks",
// item 2, "A push during a first open": "Before locking either case, the Check author shows that each holds for any
// order of the desk's own and the page's calls, the page's first call before or after minute 10 and the compare before
// or after the commit list's first page among them, or stops back to the Definer"; the owner's approval at the freeze:
// "The test writer must prove the push tests pass whatever order the desk makes its calls in, or stop"), completed to
// S-026 AC1 (specs/S-026.md, "The checks", first bullet: the owner's answer "Desk's reads first (Recommended)"). Check
// author, written from the frozen specs before any work exists. Stdlib only. Runs with no build.
//
// The proof: the stand-in desk (s025-standin.mjs), which follows S-025 AC2's order and AC4's rules for a head move
// while the page's reads are under way, and S-026 AC1 (the page's part of each call sized to the room above the raised
// floor, 500 plus the reserve it counts from what it holds, against the room before the call; the desk's own reads
// first under it; above it, in a desk-first order the desk's own parts are placed in the call first and the page's
// part sized after them, and in a page-first order the page's part is sized first and the desk's own parts take what
// is left of the call's 25), with every choice they leave open made by a parameter, is run through the fake GitHub on
// the cases' own clone, commits, key and moves in every order below, and each run is held to the very rules the locked
// cases hold the Builder's desk to (s025-lib.mjs pushDuringLogErrors), against a baseline run in the same order with no
// move, and every run and baseline, at every key, to the floor case's rule (`floorAll`: no read, the desk's own
// included, takes the remaining below 500, and none is refused) and to the raised floor's bound (s025-lib.mjs
// `raisedFloorErrors`: no call's counted page requests exceed the remaining reported before it less 600, since the
// reserve always holds the margin of 100; round 3, the Critic's F1). The orders: the page's first call at minute 0, 5, 12,
// 26 or 31 (before minute 10, between the moves, and after the reset's move for the floor case); above the raised
// floor, in each cycle the desk's own reads first or the page's first (S-026 AC1, "Above the floor, either order");
// a compare made before the commit list's first page or only after it; and the desk's own reads at 10 or 25 units of a
// call's 25, the page's at 25. The stand-in reads the Check author's closest reading of the record files (s025-git.mjs
// RECORD_LIKELY, 1,550 at 131984fa as the Facts count them), and the push figure here is counted over the same files.
// The test also checks that the runs cover each order the specs name. A third test puts the margin at stake (S-026,
// "The checks"): a key at 3,000 with its reset 45 minutes away, a page-first order reaching the raised floor while the
// desk's own first read is under way, every desk request from then to the reset at its full price and exactly the
// margin beyond it; the remaining ends at 500 and nothing is refused; and a control run one request beyond the margin
// takes it to 499, so the proof is shown to depend on the margin. A fourth test shows the raised floor's bound is
// what catches a desk keeping S-025's plain 500 floor: the stand-in with its reserve set to nothing, in the build's
// order (desk first) with nothing the desk polls changing after its first read, as on the fake, passes `floorAll` in
// the floor case and the push during a first open, and fails the bound. If any order broke a case this test would fail, and
// the case would go back to the Definer rather than be locked (README.md, "The any-order proof").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standIn, MARGIN, FLOOR } from './s025-standin.mjs';
import { pushDuringLogErrors, floorAllErrors, raisedFloorErrors, clonePath, C, SD, treePaths, LEDGER, revList, pageReqs } from './s025-lib.mjs';
import { pushFigure, oldestCommits, isLikelyRecord } from './s025-git.mjs';

const CASES = {
  'A push during a first open (the floor case\'s key: 2,000 remaining, its reset at minute 30)': {
    ref: C.e88, rate: { remaining: 2000, reset_at: 30 }, head_moves: [{ at: 10, ref: C.ede }, { at: 30, ref: C.main }],
    moves: [{ base: C.e88, head: C.ede }, { base: C.ede, head: C.main }], final: C.main, deadline: 30 + 60, minutes: 95,
    pageStarts: [0, 5, 12, 26, 31],
  },
  'The one-move case (the key used by nothing else)': {
    ref: C.e88, rate: { remaining: 5000 }, head_moves: [{ at: 10, ref: C.ede }],
    moves: [{ base: C.e88, head: C.ede }], final: C.ede, deadline: 60, minutes: 65,
    pageStarts: [0, 5, 12, 26],
  },
};
const ORDERS = [];
for (const deskFirst of [true, false]) for (const compareFirst of [true, false]) for (const deskPerCall of [10, 25]) ORDERS.push({ deskFirst, compareFirst, deskPerCall, pagePerCall: 25 });

for (const [name, k] of Object.entries(CASES)) {
  test(`any-order proof: ${name} holds for every order of the desk's own and the page's calls`, async () => {
    const clone = clonePath(SD);
    const figure = k.moves.reduce((s, m) => s + pushFigure(clone, m.base, m.head, isLikelyRecord).figure, 0);
    const finalFiles = treePaths(clone, k.final).filter((p) => isLikelyRecord(p) && p !== LEDGER);
    const oldest = await oldestCommits(clone, k.final, finalFiles);
    const finalList = new Set(revList(clone, k.final));
    const errs = []; const seen = new Set(); const rows = [];
    const baselines = new Map();
    for (const pageStart of k.pageStarts) {
      for (const ord of ORDERS) {
        const bkey = `${pageStart}|${ord.deskFirst}|${ord.deskPerCall}`;
        if (!baselines.has(bkey)) baselines.set(bkey, await standIn({ clone, ref: k.ref, rate: k.rate, head_moves: [], minutes: k.minutes, pageStart, ...ord }));
        const base = baselines.get(bkey);
        const run = await standIn({ clone, ref: k.ref, rate: k.rate, head_moves: k.head_moves, minutes: k.minutes, pageStart, ...ord });
        const label = `page's first call from minute ${pageStart}, ${ord.deskFirst ? 'desk' : 'page'} first, compare ${ord.compareFirst ? 'before' : 'after'} the first commit page, desk ${ord.deskPerCall} a call`;
        const pr = pageReqs(run.fake).filter((x) => x.kind !== 'runs'); // the list's reads; the runs at work are At work now's
        const firstPage = pr.length ? pr[0].minute : null;
        const firstList = pr.find((x) => x.kind === 'commits');
        const firstCmp = pr.find((x) => x.kind === 'compare');
        const order = `${firstPage != null && firstPage < 10 ? 'first page call before minute 10' : 'first page call at or after minute 10'}; ${firstCmp && firstList && firstCmp.i < firstList.i ? 'compare before the commit list\'s first page' : 'compare after the commit list\'s first page'}`;
        seen.add(order);
        const e = pushDuringLogErrors({ clone, fake: run.fake, baseFake: base.fake, pinned: k.ref, moves: k.moves, final: k.final, figure });
        e.push(...floorAllErrors(run.fake).map((x) => `floorAll: ${x}`), ...floorAllErrors(base.fake).map((x) => `floorAll (baseline): ${x}`));
        e.push(...raisedFloorErrors(run.fake).map((x) => `raised floor: ${x}`), ...raisedFloorErrors(base.fake).map((x) => `raised floor (baseline): ${x}`));
        if (run.waitedWhileDeskUnderway) seen.add('the page waited at the raised floor while the desk\'s own first read was under way');
        if (run.pageReadWhileDeskUnderway) seen.add('the page read while the desk\'s own first read was under way');
        if (run.doneCycle == null || run.doneCycle > k.deadline) e.push(`every part read only at minute ${run.doneCycle}, past ${k.deadline}`);
        if (base.doneCycle == null) e.push('the baseline never read every part');
        // the stand-in itself: its adding commits and its list are a first open's at the final head (the proof's soundness)
        const bad = finalFiles.filter((p) => run.adding.get(p) !== oldest.get(p));
        if (bad.length || run.adding.size !== finalFiles.length) e.push(`the stand-in's adding commits differ from git's at ${k.final.slice(0, 8)} for ${bad.length} file(s) (${bad.slice(0, 3).join(', ')}), ${run.adding.size} held of ${finalFiles.length}`);
        if (run.joined.size !== finalList.size || [...finalList].some((s) => !run.joined.has(s))) e.push('the stand-in\'s joined commit list is not git rev-list\'s');
        const extra = run.fake.filter((x) => x.for === 'page' && x.counted && x.kind !== 'branches' && x.kind !== 'runs').length - base.fake.filter((x) => x.for === 'page' && x.counted && x.kind !== 'branches' && x.kind !== 'runs').length;
        const low = Math.min(...run.fake.filter((x) => x.counted && typeof x.remaining === 'number').map((x) => x.remaining));
        rows.push(`${label}: ${order}; every part read by minute ${run.doneCycle}; waits ${run.waits.length ? `${run.waits[0]}-${run.waits[run.waits.length - 1]}` : 'none'}; ${extra} over the baseline of ${figure} allowed; lowest remaining ${low}`);
        for (const x of e) errs.push(`${label}: ${x}`);
      }
    }
    console.log(`# ${name}\n#   ${rows.join('\n#   ')}`);
    const need = ['first page call before minute 10; compare after the commit list\'s first page', 'first page call at or after minute 10; compare before the commit list\'s first page', 'first page call at or after minute 10; compare after the commit list\'s first page', 'the page read while the desk\'s own first read was under way'];
    if (k.rate.remaining < 5000) need.push('the page waited at the raised floor while the desk\'s own first read was under way');
    for (const n of need) if (![...seen].includes(n)) errs.push(`no run covered the order "${n}"`);
    assert.deepEqual(errs, []);
  });
}

// S-026, "The checks", the any-order proof's third bullet: the margin decides the run. The key starts at 3,000 with its
// reset 45 minutes away (more than 30), a first open of Service-Desk at 131984fa shown from minute 0, the page's reads
// first in each cycle above the raised floor, so the page reaches the raised floor while the desk's own first read is
// under way (the stake point). From then to the reset the stand-in's desk's own reads make every request at its full
// price and, in all, exactly the margin beyond the reserve it counted at the stake point (less the margin): poll parts
// asked with an ETag that answer 200, a blob read that fails and is asked again, and a pull request a poll's answer
// brings, with its three reads. Each run must end with the remaining at or above 500 and nothing refused, and read every
// part within 60 minutes after the reset; the control run, one request more than the margin, must take the remaining
// below 500 (held to the opposite: it is not a failure of the proof; S-026 plan review round 3, N8).
const STAKE = { ref: C.main, rate: { remaining: 3000, reset_at: 45 }, minutes: 110 };
test('any-order proof, S-026: the margin decides the run: a page-first order at a key of 3,000 reaches the raised floor while the desk\'s own first read is under way; at full price and exactly the margin beyond it the remaining ends at 500, nothing refused; one request more takes it below 500', async () => {
  const clone = clonePath(SD);
  const finalFiles = treePaths(clone, STAKE.ref).filter((p) => isLikelyRecord(p) && p !== LEDGER);
  const oldest = await oldestCommits(clone, STAKE.ref, finalFiles);
  const resetMin = STAKE.rate.reset_at;
  const errs = []; const rows = [];
  for (const [label, o, control] of [
    ['margin run, desk 25 a call', { deskPerCall: 25, atStake: { beyond: MARGIN } }, false],
    ['margin run, desk 10 a call', { deskPerCall: 10, atStake: { beyond: MARGIN } }, false],
    ['control run, one request beyond the margin, desk 25 a call', { deskPerCall: 25, atStake: { beyond: MARGIN + 1 } }, true],
  ]) {
    const run = await standIn({ clone, ...STAKE, pageStart: 0, deskFirst: false, compareFirst: false, pagePerCall: 25, ...o });
    const e = [];
    const st = run.stakeAt;
    if (!st) { errs.push(`${label}: the page never reached the raised floor while the desk's own first read was under way (no stake point)`); continue; }
    if (st.cycle >= resetMin) e.push(`the stake point is at minute ${st.cycle}, not before the reset at ${resetMin}`);
    const after = run.fake.filter((x) => x.i >= st.index && x.minute < resetMin);
    const deskAfter = after.filter((x) => x.for === 'desk' && x.counted).length;
    const pageAfter = after.filter((x) => x.for === 'page' && x.counted).length;
    const requiredAfter = after.filter((x) => x.for === 'desk' && (x.kind === 'history' || x.kind === 'blob')).length;
    if (!requiredAfter) e.push('the desk\'s own first read was not under way at the stake point (no blob or history of its own after it)');
    if (pageAfter) e.push(`the page made ${pageAfter} counted request(s) after the stake point and before the reset`);
    if (run.deskLeft) e.push(`${run.deskLeft} desk's own read(s) were still due at the end`);
    // what the desk's own reads made beyond the reserve priced at the stake point (less its margin), from the fake's log
    const beyond = deskAfter - (st.reserve - MARGIN);
    if (beyond !== o.atStake.beyond) e.push(`the desk's own reads made ${beyond} counted requests beyond their price after the stake point, not the run's ${o.atStake.beyond}`);
    const fault = run.fake.find((x) => x.fault && x.kind === 'blob');
    if (!fault || fault.i < st.index || fault.minute >= resetMin) e.push('the read that fails and is asked again did not fail between the stake point and the reset');
    const stale = after.filter((x) => x.for === 'desk' && x.call_kind === 'poll' && x.status === 200 && x.counted).length;
    const brought = after.filter((x) => x.for === 'desk' && /\/pulls\/9100(\/|$|\?)/.test(x.url)).length;
    const lastRem = after.filter((x) => x.counted && typeof x.remaining === 'number').map((x) => x.remaining).pop();
    const refused = run.fake.filter((x) => x.limited);
    const below = run.fake.filter((x) => x.counted && typeof x.remaining === 'number' && x.remaining < FLOOR);
    if (!control) {
      e.push(...floorAllErrors(run.fake).map((x) => `floorAll: ${x}`), ...raisedFloorErrors(run.fake).map((x) => `raised floor: ${x}`));
      if (run.doneCycle == null || run.doneCycle > resetMin + 60) e.push(`every part read only at minute ${run.doneCycle}, past ${resetMin + 60}`);
      const bad = finalFiles.filter((p) => run.adding.get(p) !== oldest.get(p));
      if (bad.length || run.adding.size !== finalFiles.length) e.push(`the stand-in's adding commits differ from git's at 131984fa for ${bad.length} file(s)`);
    } else {
      if (!below.length) e.push(`one request beyond the margin did not take the remaining below ${FLOOR} (lowest ${Math.min(...run.fake.filter((x) => x.counted && typeof x.remaining === 'number').map((x) => x.remaining))}): the proof would not depend on the margin`);
      if (refused.length) e.push(`${refused.length} request(s) refused by the rate limit in the control run`);
    }
    rows.push(`${label}: stake point at minute ${st.cycle} (remaining ${st.remaining}, reserve ${st.reserve}, room ${st.room}); after it, before the reset at ${resetMin}: ${deskAfter} counted for the desk's own (${st.reserve - MARGIN} priced + ${beyond} beyond: ${stale - 1} poll parts asked with an ETag answering 200, one failed read asked again, and the pull request a poll's answer brought, its list answer and its ${brought} reads), ${pageAfter} for the page; remaining before the reset ${lastRem}; ${below.length} counted below ${FLOOR}; ${refused.length} refused; every part read by minute ${run.doneCycle}`);
    for (const x of e) errs.push(`${label}: ${x}`);
  }
  console.log(`# the margin at stake (key 3,000, reset at minute ${resetMin})\n#   ${rows.join('\n#   ')}`);
  assert.deepEqual(errs, []);
});

// Round 3 (the Critic's F1): the raised floor's bound catches a desk keeping S-025's plain 500 floor. On the fake
// nothing the desk polls changes after its first read, so such a desk, in the build's order (the desk's own reads first
// in each cycle), passes `floorAll`. The stand-in with its reserve set to nothing (`reserve: 'none'`), and no poll part
// answering 200 once its ETag is held (`unchanged`), is run on the floor case's key and on the push during a first
// open, the page's first call at minute 0, desk first, desk 25 a call: it must pass `floorAll` (so the bound, not
// `floorAll`, is what catches it) and fail the bound (held to the opposite: not a failure of the proof). The stand-in
// as built, in the same runs, passes both.
test('raised floor (round 3): a desk keeping S-025\'s plain 500 floor passes floorAll on the fake but fails the raised floor\'s bound; the stand-in as built passes both', async () => {
  const clone = clonePath(SD);
  const errs = []; const rows = [];
  const cases = [
    ['the floor case (131984fa, 2,000, reset at minute 30)', { ref: C.main, rate: { remaining: 2000, reset_at: 30 }, minutes: 95 }],
    ['a push during a first open (e88db7f8, moves at minutes 10 and 30)', { ref: C.e88, rate: { remaining: 2000, reset_at: 30 }, minutes: 95, head_moves: [{ at: 10, ref: C.ede }, { at: 30, ref: C.main }] }],
  ];
  for (const [name, k] of cases) {
    for (const [label, reserve] of [['plain 500 floor (reserve set to nothing)', 'none'], ['the stand-in as built', undefined]]) {
      const run = await standIn({ clone, ...k, pageStart: 0, deskFirst: true, compareFirst: false, deskPerCall: 25, pagePerCall: 25, unchanged: true, reserve });
      const fa = floorAllErrors(run.fake); const rf = raisedFloorErrors(run.fake);
      const low = Math.min(...run.fake.filter((x) => x.counted && typeof x.remaining === 'number').map((x) => x.remaining));
      rows.push(`${name}, ${label}: floorAll ${fa.length ? `fails (${fa.length})` : 'passes'}; the bound ${rf.length ? `fails (${rf.length} call(s); the first: ${rf[0]})` : 'passes'}; lowest remaining ${low}; every part read by minute ${run.doneCycle}`);
      if (fa.length) errs.push(`${name}, ${label}: floorAll fails (${fa[0]})${reserve ? ': the plain-500 desk is not the one floorAll lets pass' : ''}`);
      if (reserve && !rf.length) errs.push(`${name}, ${label}: the raised floor's bound does not catch it`);
      if (!reserve && rf.length) errs.push(`${name}, ${label}: ${rf[0]}`);
    }
  }
  console.log(`# the raised floor's bound against a plain-500 desk\n#   ${rows.join('\n#   ')}`);
  assert.deepEqual(errs, []);
});
