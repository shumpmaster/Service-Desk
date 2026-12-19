Verdict: PASS
Outcome: All three corrections narrow their tests to the frozen plans' words, and each still fails a desk that breaks the rule it keeps. Two non-blocking findings and one carried risk follow. I could not run node or git (my session has read-only tools), so the "nothing else changed" check still needs the Orchestrator's diff before acceptance.

## How I checked, and what I could not do
- **No commands run.** I had no shell, so I ran neither `node --test`, nor the mutation script, nor `git diff 39cea9cc..526facaf`. The crit-tmp folder was never written to.
- **How I compared the files.** I compared the S-025 files at 526facaf (wt-critic-c25) by reading them against the same files at 5cbf2786 (wt-item). The Definer's and the Check author's answers quote line numbers in the wt-item files, and those line numbers match.
- **How I checked the mutations.** I traced each case in ca4/mut/mut.mjs through `laterOpenUnread`, `laterOpenErrors` and `addingCommitErrors` by hand.
- **The Check author's run outputs.** I read their run logs in ca4/ (not their return). new-order.out shows the stand-in passing the any-order proof after the tree-sha change: 13 of 14 pass, and the one failure is the test that waits for E3, as before. The new tree test passes. new.res and base.res fail the same tests, all with "does not exist yet".
- **Still needed before acceptance.** The Orchestrator's required `surface_guard.py diff --range 39cea9cc..526facaf` and the full run must confirm two things: only tests/acceptance/S-025/ changed, and no file under S-018 to S-024 was touched. I could not check those folders.

## Judgments, item by item

**1a. AC6, later open (s025-page.test.mjs:39; s025-lib.mjs:265-306): within the plans.**
- **Unread minutes.** The words are held in two windows:
  - from minute 0 until the minute of the first head answer and the first round's last branches page;
  - from the first `head_moves` minute until the list changes.
  
  That is S-025:87 and :162 ("while a part is unread"), read with :59 (a 304 or the kept head "changes nothing and reads nothing more") and :40.
- **Ban on the whole page.** The two words are still checked on the whole page text, Ahead included. Only the row comparison is narrowed.
- **Rows compared.** `listRows` runs from the first `phase` row to the `now` row, inclusive. This matches S-025's Words, "The page's list is a project's page from its first phase row to Now" (S-025:19 in the frozen file; the brief's ":22" is a blank line). It also matches S-020:435's order: "ending at Now with the At work now row … then Ahead".
- **Ahead and At work now.** Leaving out Ahead as well as At work now is within the Words: both fall after Now, outside the list.
- **The minute-2-onward case** is unchanged, as the brief directs.

**1b. AC1 (s025-reads.test.mjs:63; s025-lib.mjs:444-482): within the plans for handovers and card times.**
- **Handovers and session starts.** These keep `agent chief-of-staff` (S-018:267), so their writer is no longer held.
- **Handover time is still held.** That is right, because S-025 itself dates the merge-added handover by 482de75b (:15, :147; J1's awkward case at :181).
- **Card time.** A card's time is no longer held to the adding commit (S-018:414, and S-020 by the Definer's citation). It is still held to being dated.
- **Other checks kept.** The 482de75b check, the dispatch-log last-page check and the "no undated record-file event" check all stay.

**1c. The tree read (s025-github.mjs:108-115 and :280-292; s025-standin.mjs:213-217, :273-278, :386-389): within the plans.**
- **The fake.** `git/trees/<x>` now takes a tree sha, a commit sha or a ref, and gives the same body. This is S-025 item 1 (:133-134, "the reads the desk makes"), read with S-001 J1's poll by tree sha.
- **The stand-in** now reads by the `commit.tree.sha` that its head, commit-list and compare answers give.
- **Knock-on changes, also in scope:**
  - The 818df643 case now finds main's tree by the tree answered (`x.tree === mainTree`) rather than by `x.sha === C.main`. Matching the identical tree is no looser in substance, and "one read of main's tree" (:64) is still held.
  - `identity()` keys trees by `x.tree`.
  - A new fake test (s025-github.test.mjs:96) covers all three forms and the 404.

**2. The mutations: each corrected test still fails a desk that breaks its rule (traced by hand).**
- **The synthetic AC6 case.** The head answers in minute 0, the branches page in minute 1, the head moves at minute 2 and the list changes at minute 5, so the held minutes are 0, 2, 3 and 4. Each mutant fails:
  - "Not begun" at minute 0;
  - "No events yet" at minute 3;
  - the new list drawn in two draws;
  - At work now changing at minute 1 together with "Not begun" at minute 3 (`listKey` ignores At work now, so minute 3 is still held);
  - no branches answer (every minute before the change is then held);
  - no kept list at minute 0.
  
  A desk that keeps the rule passes.
- **AC1.** A verdict file's event at the wrong time fails, and so does one with the wrong writer or no date. A handover at the wrong time fails, and so does an undated handover or an undated card event. The good case passes.

**3. Nothing else changed: within S-025, yes.**
- **Files changed in S-025:** s025-page.test.mjs, s025-reads.test.mjs, s025-lib.mjs, s025-github.mjs, s025-github.test.mjs, s025-standin.mjs and README.md.
- **No S-025 case weakened.** The only test I found changed beyond the three corrections is the 818 tree check, which follows from correction 3. No other S-025 case is weakened in these files.
- **Locked folders: not checked by me** (see above).

**4. The AC6 gap when both answers come in minute 0: not blocking.**
- **What the gap is.** In that case no minute before the head move is held, so the minute-0 view is never checked for the two words. README:112 says so openly.
- **Why it cannot be closed safely.** J2 gives one view per whole minute (README:54) and does not say whether that view comes before or after the minute's calls. Holding minute 0 would fail a correct desk whose minute-0 view is drawn after both answers, when :59 makes every part read.
- **Why it costs little.** On a later open, nothing new has been read at minute 0. The desk can draw only kept states, so the harm AC6 guards against (states worked out from part-read records) cannot arise. All the gap leaves unchecked is a kept "Not begun" drawn greyed. That is exactly the :89 / :91 tension the Definer left unsettled, and no test can rule on it.

## Findings, with routes
- **F1 (non-blocking; route: Check author if the Chief of Staff wants it tightened, otherwise carry as a risk). The card exemption also drops the writer of an open card, which J1 sets from its adding commit.**
  - `cardTimed` (s025-lib.mjs:454, :469) skips both time and writer for every `queue/` event.
  - The owner's card and the Check author's brief name only the card's time ("A card's event keeps its dispatch-log `card` time"). S-018:405 says, for "the waiting card", "`writer` the adding commit's".
  - So, for a card with no ruling yet, the test now holds less than the plan. Exempting the writer of an answered card is right, because J1 takes it from the answer record's commit.
  - Why it does not block: no plan's meaning changes, S-018's locked J1 tests still hold the writer rule, and only a few open cards on Service-Desk are affected.
  - A tighter version would keep the writer check for an open card's own adding commit.
- **F2 (non-blocking, wording; route: Check author at the next touch). Two citations are off.**
  - s025-lib.mjs:451 cites S-018:226 for a card's time; that line is AC40's wait rule. J1's rule is :414, with S-020 :511 and :701.
  - The brief's "S-025:22" should be :19.
  - README:124's results table is still headed "round 3", though new-order.out shows the proof run again with the tree-sha stand-in.
- **R1 (carried risk to the gate; may need the owner).**
  - **What the test does.** From the head move until the list changes, it still forbids a "Not begun" drawn greyed in the kept list (S-025:91 literally).
  - **The tension.** The Definer's note says :89 ("rows keep their kept numbers and states") was not meant to be overridden this way.
  - **When it matters.** If the build draws the kept list's "Not begun" greyed in those minutes, the test fails it. Which line governs would then need the owner, since it is one spec's own wording (D-034).

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-critic-checks-4.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-check-author-4.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/reports/P-005-S-025-questions-definer.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/reports/P-005-S-025-questions-check-author.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/specs/S-025.md (whole)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/specs/S-018.md (:215-274, :405-418)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/specs/S-020.md (the Ahead lines, :435, :449)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/ (s025-page.test.mjs, s025-reads.test.mjs, s025-lib.mjs :200-482, s025-github.mjs :95-140 and :270-300, s025-github.test.mjs :80-120, s025-standin.mjs (tree lines), s025-git.mjs :114-120, README.md :54, :102-133)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-018/d2-README.md (:36-65)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/ (s025-page.test.mjs, s025-reads.test.mjs, s025-github.mjs, s025-github.test.mjs :80-110, s025-lib.mjs :199), as the base
- /tmp/claude-0/s/314175813734/scratchpad/ca4/mut/mut.mjs, ca4/new-order.out, ca4/new.out (excerpts), ca4/new.res, ca4/base.res (excerpts)
- /home/user/Service-Desk/.git/worktrees/wt-critic-c25/logs/HEAD and FETCH_HEAD, to confirm the commits checked out
