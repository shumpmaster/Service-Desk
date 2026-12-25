Verdict: FAIL
Outcome: The code is right and I found no fault in it. The branch can't merge yet: three governance checks are red on #630, and a review file won't turn them green. Two come from the order in which S-034's plan was frozen. One is a missing scope line in the ledger. One sentence in the pull request's opening is also not true. None of this needs a code change.

**Reviewed:** the code at 605269e7 against main 21375b97. I also read #630's text and its CI at e4ab38ef, which adds only ledger, digest and review files.

## Must fix
1. **S-034 was frozen without its plan review on file.** `v3_checks freeze`: da8b3842 freezes specs/S-034.md, but `reviews/S-034/plan.md` with a PASS isn't there at that commit. Only `_plan-round2.md` is. S-030 to S-033 each had `plan.md` filed first.
2. **L-0211 names S-034 before it was frozen.** `spec_check predates`: a6fa4054 adds L-0211 with `spec: S-034`, one commit before the freeze. L-0163, L-0172 and L-0183, the approvals of S-030, S-031 and S-033, carry no such line.
   - **By the checks' code, a later commit can't mend 1 or 2**, because they look at the freezing commit itself.
   - **Two ways out:** make those commits again in the right order, or take S-034 out of this pull request.
   - **Tried in a scratch copy:** I filed round 2's review as `plan.md`, left the `spec:` line out of L-0211, then froze the same text. Both checks passed. I did not run the other checks on that copy.
   - The branch is already pushed, so how to replace those commits is for the Orchestrator to decide.
3. **`src/joined.json` is outside S-020's scope.** `v3_checks scope` names c0482b96. No entry from L-0207 to L-0213 has `extends_scope: src/joined.json`; earlier releases had one. The check passed in my copy, so trust CI here.
4. **The pull request says 21 steps stay "Unknown" "because their files give no word we can use". That is true of 12.**
   - 12 are registered experiments with no `status:` line.
   - 9 are drafted specs whose file did say "status: draft" at that commit: Service-Desk S-009, S-014 and S-028, Model-Lab S-001, and 5 in the private project. The desk doesn't read that older version of the file.
   - Suggested words: "for 12 the file gives no word; for 9 the desk doesn't read the older version that says draft". L-0209 and the design review's N3 say the same wrong thing.

The fourth red check, `review_check`, only waits for this file. It needs a PASS.

## What I tried to refute, and could not
- **The word is the record's own, at that moment.** I made the lists of all three real projects with main's code and with this code, from the same records. 115 steps changed: 34 Service-Desk, 2 Model-Lab, 79 private. I compared each word with Git's copy of the file at that step's commit: 0 wrong.
- **Only state and word change.** Ids, order and numbers are the same across 8,485, 2,128 and 1,764 steps. The reads files are equal. The list's head differs only in 6 of the same steps.
- **The version stays 1.** In versions.json only version 1's `list` hash changed.
- **The three rows my sample called wrong are right now:** row 3 "registered", row 8 "frozen", and the private one "frozen".
- **An older list does no worse than "Unknown".**
  - By reading, I found no count, order or un-greying that uses this state.
  - The S-027 grey and pull request checks pass on this code with lists made by main's maker (6 of 6; 5 passed, 1 skipped).
  - The weekly comparison passed on today's six real sets with their pinned code, with 0 differences.
- **Focus is held and never stolen.** I ran all 36 changes between six states of the card in Chromium.
  - This build kept its place in 108 of 108 tries. Main lost "Open on GitHub" in 18 of 108.
  - The new focus test fails on main's code, as it should.

## Smaller points
- **src/lib/recordevents.js, `wordThen`:** if today's word is "draft" or "registered", it is trusted even when the file changed since. That could be wrong for a file that went away from that word and back. It happens nowhere in the three projects.
- **"Unknown" can linger.** Service-Desk's lists keep it until its job's DESK_COMMIT moves. A phone's kept list keeps it until that project changes. The pull request tells the first, not the second.
- **The pull request's four Model-Lab source checks are real:** Q-001 (two), Q-003 and Q-006 say PASS or FAIL and show "Unknown".

## s031-glass-icons: a race in the test, most likely
- It passed 3 of 3 on this build and 3 of 3 on main when I ran it, so I never got your red.
- On both, a run sometimes drops a single look (32 instead of 33). It did so again here with the machine kept busy.
- "Looked at 4 times" means that 2 of 11 looks counted. The check failed to measure; it did not find poor contrast. The lowest contrast was the same on both: 5.66, against the 4.5 needed.
- Main shows the red too, and this change touches neither the map nor the filter.
- **Likely cause, not proven:** a page redraw wipes the test's paint during a look. The Check author could have it repeat a look that finds no ink.

## What makes the next V9 sample honest
1. Draw it after the merge and the preview deploy, over a full finished week, with the seed fixed beforehand. Report all 20 rows and don't redraw.
2. Check the drawn rows on the live desk or in the published list too. The sample tool uses today's code, so it can show a word that Service-Desk's ready-made list doesn't have yet.
3. Decide first how the 9 drafted "Unknown" rows count. By AC5's letter they are wrong. The four source checks need the same decision.
4. Keep the first sample's three wrong rows on record as misses.
5. Have someone check it who didn't build this. Look at some frozen, drafted and registered rows on purpose, beside the random 20.

## Tests
- **tests/desk, whole:** 2,616 tests, 2,605 pass, 5 skipped, 6 fail. All six are in s032-head.test.mjs, whose 60 ms waits fail on a busy machine. Alone it passes 21 of 21, on both.
- **Locked checks, the same on both:** s018-ac1-8, S-023, S-024 and s029-join pass. Two S-020 files fail with the same tests on main (3 and 1).
- **s027-set:** 19 of 19 here; one failed on main in a side-by-side run.
- **S-025** ran past my 100-second limit on both, so it gives no result.

## Not checked
- An iPhone, or VoiceOver.
- An older list turning into the new words in a live page. The design review did that.
- The timings, which are the Builder's.
- Most of the S-018, S-020, S-031 and S-032 locked checks.
- S-034's plan itself, beyond its freeze.

## Open questions
1. Do the 9 drafted specs count as wrong in V9, or as "not known" until a later list version reads the older file?
2. Does S-034 stay in this pull request with its commits made again, or move to its own?

Once points 1 to 4 are mended and CI shows only this file missing, I expect to pass it on a short second look, if the code is unchanged.

I changed nothing in any repository. rv42 is clean at 605269e7, my scratch copies are deleted, and nothing of mine is running.

