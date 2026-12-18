// join-test: S-025/J2
// S-025 locked check: the any-order proof of the two push cases (specs/S-025.md, "What changes in the locked checks",
// item 2, "A push during a first open": "Before locking either case, the Check author shows that each holds for any
// order of the desk's own and the page's calls, the page's first call before or after minute 10 and the compare before
// or after the commit list's first page among them, or stops back to the Definer"; the owner's approval at the freeze:
// "The test writer must prove the push tests pass whatever order the desk makes its calls in, or stop"). Check
// author, written from the frozen spec before any work exists. Stdlib only. Runs with no build.
//
// The proof: the stand-in desk (s025-standin.mjs), which follows AC2's order and AC4's rules for a head move while the
// page's reads are under way, with every choice they leave open made by a parameter, is run through the fake GitHub on
// the cases' own clone, commits, key and moves in every order below, and each run is held to the very rules the locked
// cases hold the Builder's desk to (s025-lib.mjs pushDuringLogErrors), against a baseline run in the same order with no
// move. The orders: the page's first call at minute 0, 5, 12, 26 or 31 (before minute 10, between the moves, and after
// the reset's move for the floor case); in each cycle the desk's own reads first or the page's first; a compare made
// before the commit list's first page or only after it; and the desk's own reads at 10 or 25 requests a call, the
// page's at 25 (the Reviewer's measure of the build at 225de94f). The stand-in reads the Check author's closest
// reading of the record files (s025-git.mjs RECORD_LIKELY, 1,550 at 131984fa as the Facts count them), and the push
// figure here is counted over the same files, so the bound it proves is AC7's own, not a looser one. The test
// also checks that the runs cover each order the spec names. If any order broke a case this test would fail, and the
// case would go back to the Definer rather than be locked (README.md, "The any-order proof").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standIn } from './s025-standin.mjs';
import { pushDuringLogErrors, clonePath, C, SD, treePaths, isRecordish, LEDGER, revList, pageReqs } from './s025-lib.mjs';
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
        const pr = pageReqs(run.fake);
        const firstPage = pr.length ? pr[0].minute : null;
        const firstList = pr.find((x) => x.kind === 'commits');
        const firstCmp = pr.find((x) => x.kind === 'compare');
        const order = `${firstPage != null && firstPage < 10 ? 'first page call before minute 10' : 'first page call at or after minute 10'}; ${firstCmp && firstList && firstCmp.i < firstList.i ? 'compare before the commit list\'s first page' : 'compare after the commit list\'s first page'}`;
        seen.add(order);
        const e = pushDuringLogErrors({ clone, fake: run.fake, baseFake: base.fake, pinned: k.ref, moves: k.moves, final: k.final, figure });
        if (run.doneCycle == null || run.doneCycle > k.deadline) e.push(`every part read only at minute ${run.doneCycle}, past ${k.deadline}`);
        if (base.doneCycle == null) e.push('the baseline never read every part');
        // the stand-in itself: its adding commits and its list are a first open's at the final head (the proof's soundness)
        const bad = finalFiles.filter((p) => run.adding.get(p) !== oldest.get(p));
        if (bad.length || run.adding.size !== finalFiles.length) e.push(`the stand-in's adding commits differ from git's at ${k.final.slice(0, 8)} for ${bad.length} file(s) (${bad.slice(0, 3).join(', ')}), ${run.adding.size} held of ${finalFiles.length}`);
        if (run.joined.size !== finalList.size || [...finalList].some((s) => !run.joined.has(s))) e.push('the stand-in\'s joined commit list is not git rev-list\'s');
        const extra = run.fake.filter((x) => x.for === 'page' && x.counted && x.kind !== 'branches' && x.kind !== 'runs').length - base.fake.filter((x) => x.for === 'page' && x.counted && x.kind !== 'branches' && x.kind !== 'runs').length;
        rows.push(`${label}: ${order}; done at minute ${run.doneCycle}; waits ${run.waits.length ? `${run.waits[0]}-${run.waits[run.waits.length - 1]}` : 'none'}; ${extra} over the baseline of ${figure} allowed`);
        for (const x of e) errs.push(`${label}: ${x}`);
      }
    }
    console.log(`# ${name}\n#   ${rows.join('\n#   ')}`);
    const need = ['first page call before minute 10; compare after the commit list\'s first page', 'first page call at or after minute 10; compare before the commit list\'s first page', 'first page call at or after minute 10; compare after the commit list\'s first page'];
    for (const n of need) if (![...seen].includes(n)) errs.push(`no run covered the order "${n}"`);
    assert.deepEqual(errs, []);
  });
}
