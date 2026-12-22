Verdict: FAIL
Outcome: The live desk now shows pull requests' own titles, outcomes and milestones as the adapter does, but a pull request opened since the desk's last full read is drawn with "Its branch: not recorded" although the desk has just read its branch.

Judged: build/builder/S-020-pull-words, 4df06612..4680532f (one commit). I did not read the builder's return. The brief has no pull request body to judge yet.

## Findings

**1. BLOCKING. A new false "not recorded" on every newly opened pull request.**
- **Cause:** the piece adds pull requests from GitHub's open list to the page (src/public/timeline.js, `openPulls` and `pullsOf`). The sheet still looks up the branch only in J12's kept list (src/lib/tl-sheets.js:949, `pageExtras` `heads`, from `snap.pulls.list`). The map's `pullHead` uses the same lookup; I did not test what the map draws.
- **Reproduced on the live path** (real scheduler, `deskWorld`, `pageOf`, `pageNode`):
  1. Read the page.
  2. Have #902 appear in the open list with head `claude/new-branch`.
  3. Open its sheet.
- **Result:** the sheet draws "A new one … It is new. … Its branch: not recorded". The snapshot's own open list holds the branch.
- **How long it lasts:** it was unchanged 120 minutes later, with still one J12 read. It lasts until the next J12 read (main moves, or a new day), so ordinary use will hit it.
- **New with this piece:** at base the row did not exist. It breaks S-020:553 and AC55.
- **Why no test caught it:** the new open-list test (s020-pull-words.test.mjs, test 7) checks title, outcome and milestones, not the branch line.
- **Fix size:** small. Build `heads` from the same joined list, and add a test. The same line stands on orch/P-005-merge-main and on every local S-020 builder branch I searched.

**2. Not blocking, but needs a decision. A failed read of the pull requests is silent.**
- **What happens:** when J12 fails, `unread` becomes false (src/lib/scheduler.js, snapshot) and the page counts as read whole. In my run it had no pull request rows, showed no can't-read words, and ended "Nothing newer." If only page 2 fails, just the first page's pull requests show, equally silently.
- **Against the plan:** S-020:553 says a part that cannot be read is AC16's can't-read state. Test 6 fixes the silence as correct ("says nothing of them").
- **Why not blocking:** base behaves the same on a new device, and it recovered once the read answered. The retry waits are 5, 10, 20, 40, then 60 minutes, or 60 for a rate limit.
- **What this piece adds:** the key move removes every device's kept list once, so a device whose first reread fails temporarily loses rows it used to show.

**3. Not blocking. The frozen text needs its record.**
- specs/S-001.md:15930-15965 still limits the kept entry to what AC60, AC61 and AC72 use, under `desk-pulls-v4`. The code keeps more, under v5.
- The added uses are within S-020's frozen plan: AC55 and J17 (title, outcome), AC12 (milestones), and S-020:687 (the body's session link). I found no S-020 text that amends J12's paragraph.
- Earlier key moves were written into S-001. This one needs a superseding note or ledger entry before merge.

**4. Not blocking. The `## Purpose` text is kept but nothing reads it yet.** The event reader only tests that the heading exists. The brief asks for the text, for the sprint's "What it is" line. If S-020-rows does not use it, it should go.

**5. Not blocking. A closed row can vanish.** A pull request opened since the last J12 read and then closed unmerged disappears from the page until the next J12 read.

## What held up
- **Only the reader's parts are kept:** the `Milestone:` value, the first session link, the Purpose paragraph, and the opening paragraph only where a Purpose section exists. The reader's events from the kept parts matched those from the whole body on 529 real Service-Desk bodies (0 differences) and 200,000 generated awkward ones (0 differences).
- **"Checking":**
  - Read held back: the page says "Checking Service-Desk…" and draws no rows.
  - Read fails or is refused: it does not stick, because a failed or refused call also counts as a J12 failure (scheduler.js `blobCall`).
  - Model v2.5 projects are never held.
  - No pull request row said "not recorded" for words not yet read.
- **Key and size:** v4 is removed on load. My 300 newest real entries grew from 288,774 to 340,713 characters, about 50 KB (18%).
- **Markup:** body text is escaped (test 7).
- **Edited and newly opened pull requests:** titles, outcomes and milestones update from the poll, with no extra J12 read.
- **Core screens:** the kept entry only gains `words` and the snapshot only gains `unread`. Existing fields are unchanged, and the desk suite passes.
- **Requests:** no new kind of read, and one J12 read at both base and head in my harness. The key move costs each device one cold reread per v3 project (at most 3 pages).

## What I ran
- **Desk suite, once:** 2,049 tests, 2,048 pass, 0 fail, 1 skipped.
- **Six locked files, base and head** (S-018 J13; S-020 ac12, ac9, j17, j13; S-023 ac14a): 53 tests each, 32 pass and the same 5 fail on both sides, with identical results and first error lines. The other 16 were neither passes nor failures; I did not look into why.
- **S-025 at head, 3 tests:** the 304 poll, At work now, and the later open's request figure. All pass.
- **S-025 in full: not run by me.** The builder's raw logs (b8-25.tap and b8-base-25.tap, dated after the commit) show 28 of 28 passing on both sides. The first-open and push figures rest on those logs.
- **surface_guard:** OK. **v3_checks scope:** OK.
- **Reverting the fix, in memory** (file: s020-pull-words.test.mjs):
  - Emptying the body fails 3 tests.
  - Dropping the unread hold, the list form number or the open list fails 1 each.
  - Putting the key back to v4 fails none here. The three edited j12 test files assert the new key; I did not run them with that change.
- **src/lib and src/public/lib** are in step for both changed files.
- **Merge** with orch/P-005-merge-main at 3025ee21: no conflict.

## Process notes
- One of my commands included a needless `git checkout -B x`, which would have created a branch. The permission check blocked the whole command, so no ref was created or moved.
- A locked run of mine hung on a stray `cat`. I stopped only that shell and reran it.
- Both of my worktrees are removed. My logs are in /tmp/claude-0/s/833008158648/scratchpad/rv8-tmp.

## Open questions
1. When the pull requests' read fails, should the page say so (S-020:553, AC16) in this piece, or as a named follow-up?
2. Who records the change to S-001's J12 text (the kept parts and the v5 key), and where?

