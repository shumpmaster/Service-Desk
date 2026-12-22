Verdict: FAIL
Outcome: Placing, rolling up and numbering are right on the real records. But a device already on the first merge would never show 8 of Service-Desk's 63 placed sessions, and a one-line fix cures it.

Reviewed: build/builder/S-020-sessions-rollup, c0c964e4..9bc2d46d. My charter bars me from the Builder's summary, so I did not read builder-14.md.

## Blocking

**B5. The device's kept records need a new number (src/lib/scheduler.js:35).**
- **Cause:** `parseSessionFile` now also gives `written`, but the cache key is still `desk-blobs-v9`, the number the first merge ships. A session file that hasn't changed is never read again, so `written` never arrives. src/public/timeline.js:695 then falls back to the old lines.
- **Shown in Chromium:** with `written` taken out of a kept v9 cache, the sessions sheet lists 55 sessions, against 63. It stayed so after a new opening and several minutes of polls.
- **Fix:** v10, with v9 added to the old keys, plus a test. If the first merge never goes live before this one, the fault can't happen, because live is on v8.

## Your four checks

**1. Sessions placed by commits: right.** I checked every support against git, not ten.

| | Service-Desk | Model-Lab |
|---|---|---|
| Sessions placed by their commits | 55 | 11 |
| Supporting commits | 225 | 66 |
| False supports | 0 | 0 |

- Each support carries that session's trailer and touched a record in that repository, so none is in a wrong project.
- A handover that no session's lines name is placed by its path, as J16 says.

**2. Commits into merges: right.**

| Main line | Commits | Rolled into a merge |
|---|---|---|
| Service-Desk | 3,706 | 2,987 |
| Model-Lab | 1,382 | 1,378 |
| Operating model | 973 | 972 |

- Git confirms that each merge brought in its commits, and each merge's message names a pull request or a build branch.
- No commit is in two steps, none is lost and no number repeats.
- The addresses of a rolled commit (one step of 344, one of 3) land at the pointer and hold for a minute. Show and Hide don't jump, and focus stays.
- The bell rests on the new J14 test. My git check had no pull request list, so that route rests on the tests too.

**3. The core Team screen: no change.** All 107 session files parse to the same core lines and notes. The cache grows by about 330 KB.

**4. Speed: nothing repeats on each redraw.** The first drawing took 220 to 240 ms before and after on a loaded machine, so I could not confirm the 50 ms. Later redraws take 5 to 9 ms, as before.

## The AC47 test (counted apart)

**The desk is right and the test is wrong.** AC47 numbers "an event by its time (J3)", and a merge comes after its commits. The test wants the merge's number to come first.

**No numbering found meets both.** I tried numbering the merge first. This test then passes, but two others in the same file fail: "taking away the newest commit" and "a record that shows up with an earlier time". Any numbering that puts a merge before its earlier commits meets the same clash.

**Smallest correction, in that one test:**
- Check the rising order on the list's own rows only.
- Still count rolled events for "1, 2, 3 without gaps", and still require them inside the same level.
- Add one check: inside a level, no event is numbered before an earlier one.

**It weakens nothing AC47 asks.** It drops only "the host's number comes first", which AC47 never says, and the added check tests AC47's own words directly. On a scratch copy, all 51 tests in the file passed at this head and at the base.

## Not blocking

- **N16. Some commits leave their milestone.** A rolled commit is counted where its merge is. In Model-Lab, 32 of the 118 events shown in a phase move to the project's own level, because their merge names no milestone. In Service-Desk 8 do, while 586 events enter a phase. See the open question.
- **N17. The join with the kind marks conflicts in tl-page.js and tl-sheets.js.** `rolledNode` uses `KIND_ICON` and the `dot` icon, which that branch removed, so it must use `kindMark`. It also needs the row key `tl-ev <id>`. Without it, `dropGone` takes out every shown step at each redraw, and focus with it.

## Checks
- **Desk tests:** four files, 65 of 65.
- **Locked AC47 file:** 50 of 51, the one red being the test above.
- **Builder's saved locked results:** that same test is the only new red against the base (347 tests). I did not rerun the others.
- **Surface guard, scope and build:** pass.

## Open question
When a commit's own record names a milestone and its merge names none, should it stay in its milestone as its own row, or follow its merge? The code follows J3, "inside the row that holds its host".

My worktree is removed and no repository file changed. The probes are `s1.mjs` to `s6.mjs` in `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp`. Nothing here came from memory.

