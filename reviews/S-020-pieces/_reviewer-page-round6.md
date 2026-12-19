Verdict: PASS
Outcome: A later open now keeps its saved list greyed, with its numbers and states kept and neither word drawn, until the page's own first branches round has answered; nothing that passed before now fails, and the corrected locked test now passes.

**What I ran** (checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review at 4c8d5b6b; baseline worktree /tmp/claude-0/s/314175813734/scratchpad/rv10/base6 at 0f79ffde, now removed; TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/rv10/tmp, empty after each run; `S018_CLONES=/home/user`; no repo file edited)
- Locked runners, base and head, compared by test name (TAP in /tmp/claude-0/s/314175813734/scratchpad/rv10/out6/):
  - S-025: 576 tests. Base 349 pass / 147 fail / 80 skip; head 350 / 146 / 80. The one change is fail → pass: "item 3, AC6: on a later open, the kept rows … " (s025-page.test.mjs:39). Its diagnostic line goes from "answered by minute 2 … minutes held unread: 0, 1, 2" (base) to "answered by minute 0; the rows change at minute 3; minutes held unread: 2" (head).
  - S-024 314/139/80, S-023 306/139/80, S-020 292/147/79: the same at base and head, with no test changing state.
  - No test passes at base and fails at head. #568 (AC7, later open with nothing changed: at most 3 + ⌈b/100⌉) passes at head. #564 fails at both.
- `npm --prefix src test`: 1783 pass, 0 fail. `npm --prefix src run build`: "build: PASS (3 connected projects; 54 page modules in step)".
- `cmp`: every src/lib file that also exists in src/public/lib is byte-identical, scheduler.js included. access.js, api.js, configcheck.js and github.js exist only in src/lib, as expected.
- `surface_guard.py diff --range 3419312d..45cdbf03 --branch build/builder/S-020-page`: "OK: 1 commit(s) … checked", exit 0.
- The Builder's new test (tests/desk/s025-later-branches.test.mjs): it fails at 0f79ffde (I ran it from a temporary copy in the baseline worktree, then removed the copy) and passes at head. So it catches the fault.

**Findings**

1. Not blocking: the fix meets AC6. In src/lib/scheduler.js:924, `done = whole && reader.checked && reader.branchesChecked`.
   - `branchesChecked` is set only in the page reader's `ok()`, when a branches round reaches its last page (:2483). It is never kept (it is not in keep/restore at :2228/:2258).
   - Only the page's own plan asks branches (:2355); api.js has no branches read of the desk's own. So a branches answer the desk makes as its own read cannot count, as AC6 with :19 and :177 requires.
   - On restore, `readAt` is not kept, so the first `plan()` starts a round at once.
   - `pageReading` (:701) now keeps the page reading while `done() && !branchesChecked`. So a later open asks its branches round right after the head read. Before the fix, a whole kept read never asked branches unless the head moved. That is why the base answered only at minute 2.
2. Not blocking: the as-of time still moves with the desk's own read. `pageAsOf` (:1860) is still set on `checked && done()` and ignores `branchesChecked`, as AC10/AC11 (:104-105) allow. `savePage` (:682) still keys on `done()`.
3. Not blocking: a first open is unchanged. There, `done()` needs `s.branches.list != null`, which only a finished round in this opening supplies (nothing is restored). That round also sets `branchesChecked`, so the new clause holds whenever `whole` does.
   - Pages that are not shown are unaffected: `cardsNeedMain` (:705) is false whenever the list is done with no compares.
   - If branches keep failing on a later open, the list stays greyed. AC3 still shows "Can't read since" from the third failure (`stuck()`, :2559-2568), and asks again each cycle. That fits AC3 (:47) and AC6.
4. Not blocking: the Critic's note on the corrected test holds.
   - The Now row's data is built in one place, src/public/lib/tl-page.js:405: `row({ item: 'now', title: nowWords(m).title })`. `row()` (:386) fills in `event: null`, `number: null`, `marks: []`, `rolled_up: []`, `code: null`.
   - `nowWords` (:453-461) sets the title to `"Now"` or `"Now · <clockWords(listAt)>"`, with `PAGE_WORDS.now = 'Now'` (:42). The sub-line is not in the row data and was never in the key.
   - So the old key `[item, event, number, title]` for this row only ever added `null, null, "Now[ · time]"`. Keying it by `item` alone (tests/acceptance/S-025/s025-lib.mjs:276, 14e084be) loses only the time, which AC5 lets move.
5. Not blocking for this range, but it should be fixed before P-005 hands over (open point): later branches rounds stop while the page is shown.
   - Once `done() && branchesChecked`, `pageReading` is false. So after the first round, `pagePart` (:848) returns null and no later 5-minute rounds happen while the page stays shown. The same was true at 0f79ffde with `!done()`, so this fix did not introduce it.
   - The spec does want later rounds. AC4 (specs/S-025.md:66) says "read as J12 reads them today, at most once each 5 minutes". J12 at 225de94f (scheduler.js `pageDue`, ~:705-711) started a new branches run every FILES_RETRY_MS for as long as `st.pageWanted` held, with no end.
   - AC7 (:99) says "The branches pages are read on their own 5-minute round". AC2 (:40) relies on later reads: "'Open' holds until the branch's head changes".
   - What the owner sees: a branch pushed or merged while the page is open does not show up until the page is opened again.
   - Why it does not block this range: the fix brief said "Touch nothing else", and the fix improves things (a later open now reads one round where it read none). No locked test checks a second round; the first-5-minutes figure in #568 still holds.
   - Suggested follow-up: keep a shown page planning a branches round whenever `now - readAt >= BRANCH_ROUND_MS`, whether or not the list is whole. Later rounds must not grey the list again, since `branchesChecked` stays set.

**Open questions**
- My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 and a "What this means for you" opening for PR bodies. That file is not in this checkout, and this round reviews a branch range with no PR body. So I have applied neither, and raise neither as a finding.
- Finding 5: should it go to a short Builder fix round before P-005 hands over, or to the owner as a known limit? I recommend the fix round.
