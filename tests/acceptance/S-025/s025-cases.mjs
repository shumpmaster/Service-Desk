// S-025's runs of the `reads` kind (J2), named once so that s025-reads.test.mjs and s025-page.test.mjs share each run
// (s025-lib.mjs runReads keeps each result for the process). Check author, from specs/S-025.md (frozen 2026-12-18 at
// draft 5), "What changes in the locked checks", items 2 and 3. Stdlib only. Not a test file. Every run is on
// Service-Desk's clone (or a scratch copy of it) at the commits the spec names, the clock's minute 0 at T0
// (2026-12-18T02:00:00Z) unless named.
import { runReads, C, T0, cappedClone, grownClone } from './s025-lib.mjs';

export const FAIL_PATH = 'reviews/204/design-reviewer.md'; // one commit, 08cd0f63, a verdict file whose event is dated by it
const FLOOR_KEY = { remaining: 2000, reset_at: 30 };
const HEAD_FAILS = [{ kind: 'head', status: 502, times: 100000 }];

export const R = {
  // a device's first open of Service-Desk's page, shown from the start, at 131984fa, the key used by nothing else
  first: () => runReads({ label: 'first-open', ref: C.main, minutes: 65 }),
  // the floor: the key at 2,000 remaining, its reset 30 minutes away
  floor: () => runReads({ label: 'floor', ref: C.main, minutes: 95, rate: FLOOR_KEY }),
  // a push during a first open, and its baseline: a first open at e88db7f8 with no move, same key, floor and reset
  pushDuring: () => runReads({ label: 'push-during', ref: C.e88, minutes: 95, rate: FLOOR_KEY, head_moves: [{ at: 10, ref: C.ede }, { at: 30, ref: C.main }] }),
  pushDuringBase: () => runReads({ label: 'push-during-baseline', ref: C.e88, minutes: 95, rate: FLOOR_KEY }),
  // the one-move case, and its baseline, the key used by nothing else
  oneMove: () => runReads({ label: 'one-move', ref: C.e88, minutes: 65, head_moves: [{ at: 10, ref: C.ede }] }),
  oneMoveBase: () => runReads({ label: 'one-move-baseline', ref: C.e88, minutes: 65 }),
  // the commit list's page answered with an error four times (AC3: "asked again at each read cycle")
  listFails: () => runReads({ label: 'list-fails', ref: C.main, minutes: 65, faults: [{ kind: 'commits', status: 502, times: 4 }] }),
  // a record file whose history read fails three times, and a later open from that store
  histFail: () => runReads({ label: 'history-fails', ref: C.main, minutes: 65, faults: [{ kind: 'history', path: FAIL_PATH, status: 502, times: 3 }] }),
  histFailLater: () => runReads({ label: 'history-fails-later', ref: C.main, minutes: 10, store: R.histFail().result.store }),
  // a later open with the kept read, nothing changed on GitHub
  later: () => runReads({ label: 'later-open', ref: C.main, minutes: 10, store: R.first().result.store }),
  // a push while the page is shown, from a kept store: b9a001ee -> 131984fa (two ledger versions), 818df643 -> 131984fa
  // (the compare lists 300 files)
  b9aFirst: () => runReads({ label: 'b9a-first', ref: C.b9a, minutes: 65 }),
  b9aPush: () => runReads({ label: 'b9a-push', ref: C.b9a, minutes: 30, store: R.b9aFirst().result.store, head_moves: [{ at: 2, ref: C.main }] }),
  s818First: () => runReads({ label: '818-first', ref: C.s818, minutes: 65 }),
  s818Push: () => runReads({ label: '818-push', ref: C.s818, minutes: 40, store: R.s818First().result.store, head_moves: [{ at: 2, ref: C.main }] }),
  // a rewritten main, from a kept store: diverged (kept 1ba2efd9, item/P-005, not under 131984fa), behind (kept
  // 131984fa, main back at ede68a51), gone (kept d2812dd5, which GitHub no longer has; main at 131984fa)
  itemFirst: () => runReads({ label: 'item-first', ref: C.item, minutes: 65 }),
  diverged: () => runReads({ label: 'diverged', ref: C.main, minutes: 65, store: R.itemFirst().result.store }),
  behind: () => runReads({ label: 'behind', ref: C.ede, minutes: 65, store: R.first().result.store }),
  aheadFirst: () => runReads({ label: 'ahead-first', ref: C.ahead, minutes: 65 }),
  gone: () => runReads({ label: 'gone', ref: C.main, minutes: 65, store: R.aheadFirst().result.store, gone: [C.ahead] }),
  // a capped read (12,000 commits more, no file touched) and a grown project (600 record files more)
  capped: () => { const s = cappedClone(); return runReads({ label: 'capped', clone: s.dir, ref: s.tip, minutes: 65 }); },
  grown: () => { const s = grownClone(); return runReads({ label: 'grown', clone: s.dir, ref: s.tip, minutes: 125 }); },
  // a store that refuses writes
  refuse: () => runReads({ label: 'refuse', ref: C.main, minutes: 65, store: 'refuse' }),
  // every read failing from the first, with nothing kept (AC9); and from a kept store, a day later (AC11)
  failFirst: () => runReads({ label: 'fail-first', ref: C.main, minutes: 6, faults: HEAD_FAILS }),
  failKept: () => runReads({ label: 'fail-kept', ref: C.main, minutes: 8, start_ms: T0 + 24 * 3600000 + 90 * 60000, store: R.first().result.store, faults: HEAD_FAILS }),
};
