# P-005: the Check author's answers on S-020's open questions, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The Check author ran read-only at item/P-005 07a461ff, 7 December 2026, 03:19 to 03:25 UTC; it changed and committed nothing. Its return follows unchanged.*

## What this means for you
Three of the six points come from tests that are wrong. In each, the test counts or numbers something the frozen plan says differently. The other three need the Definer, because the plan itself does not decide them. First, the two-hour "stalled" rule does not say whether a later record restarts the clock, or whether automatic checks can stall at all. Second, the plan does not say whether every phase is always drawn. Your ruling on numbering cannot pass the locked numbering test as it stands, whatever is decided about drawing phases. Third, nothing pins a project whose records start after it took up the "recorded" mark. Two of the test fixes are one-word changes. Each narrows a count so that it no longer catches a second event the plan itself creates, and neither changes what the plan means. No locked test depends on the commit you asked about. I changed and committed nothing. These tests are locked and still in force under the new plan, so even a fix that keeps the meaning has to come through a superseding spec, not an edit by me.

Everything below was read on origin/item/P-005: specs/S-020.md and tests/acceptance/S-018/.

**1. S018-J1-project-rounds, entry 4.** The check does not match the spec once S1 is on.
- **Why the count breaks.** The adapter contract says a path the case does not list is not on main (tests/acceptance/S-018/README.md:30). The case holds Personal-Org-Operating-Model specs/S-023-six-phases.md, whose `## Plan review` section gives fifteen S1 lines (`Round 1 (2026-10-10): FAIL**` to `Round 15 …: PASS**`). Of S-023's kept rounds, the case holds only reviews/S-023/_plan-review-s023-round3-verbatim.md. By J1 (xx)(e) (S-020.md:571, :576), rounds 1, 2 and 4 to 15 then match nothing. Each becomes a reconstructed review event with piece `six-phases-v2`, so entry 4 (case :1171-1177, `{kind: review, project: PO, piece: six-phases-v2}`, count 1) reads 15, not 1. The same happens to S-009's one S1 line (`Round 1 (independent reviewer, …): FAIL`): its kept file reviews/7/_plan-review-s009-round1-verbatim.md is not in the case, so it gives one reconstructed event. No expectation catches that one.
- **On the real main (ee16621)** rounds 1 to 16 are all kept, so every one of these S1 lines matches and makes no event, which is what README:135 claims.
- **Neither offered fix works on its own.**
  - Adding the kept rounds makes each one an event of its own under J1 (xiv), so entry 4 still reads 15.
  - Changing the count to 15 would mix reconstructed and kept events, and lose the entry's point: the joint round-3 file is read once.
- **Smallest change that matches the spec:** narrow entry 4's match to the round-3 event. In the case, add the line `"source_has": "round3-verbatim",` inside the match object at :1173-1177, keeping count 1, the fields and the why. Reconstructed events take their source from the spec file, so they no longer match. A reader that made two events from the duplicate file still fails.
- **Optional, for faithfulness:** also add S-023's kept rounds 1, 2 and 4 to 15, and S-009's round-1 file, each with its adding commit. The case would then read as the real main does: no reconstructed events.
- Both changes keep the spec's meaning.
- S1 is part of the frozen J1 (xx)(e), so leaving it off is not an acceptable end state.

**2. AC47, tests/acceptance/S-018/d2-ac47-numbers.test.mjs.** The spec is unclear, and the locked check conflicts with the ruling in two places.
- **What the spec says.** AC47 (S-020.md:444) says "each level counted inside the one above in the order things started … a phase by the operating model's order of phases". AC9 (:435) says "every phase kept with its milestones and sprints". AC52 (:449) puts later phases in Ahead. Nothing says whether a phase with no events is drawn as a numbered row. Before the ruling, the natural reading of "counted" is that the phases shown are counted 1, 2, 3, which is what the check locks.
- **Conflict 1, the gap check (:159-161).** The project-level children must run 1, 2, 3… with no gaps. Phases 2 and 3 with no 1 fail. So do 5, 6… after a missing phase, or with no phase drawn at all, as in a project whose phase pill reads "No phases yet".
- **Conflict 2, the parent check (:136-139).** It fails even with all four phase rows drawn. An event row's number must be the number of the nearest open row above it plus one part. A top-level event numbered `5` follows phase `4` (or a `4.x` milestone), which is still open, so it fails with "not the number of the row holding it plus one part". README D2-17 (:211) explicitly reads an event no sprint holds as counted inside its milestone or phase.
- **What the Definer must settle:**
  - (a) Are all four phase rows always drawn, even with no records, and where: in the list, or in Ahead?
  - (b) Are fixed phase numbers a reading of "counted … in the order things started" or a change to it? The ruling says it "adds no criterion", but the locked check cannot pass it.
  - (c) Where does a no-milestone event's row sit: at project level after the phases, or inside a phase?
- **The change if fixed numbers stand:**
  - At :136-139, accept an event row whose number has one part, at least 5, at project level (parent ''), drawn after the phase rows.
  - At :159-161, for parent '', require each phase row's number to equal its place in `PHASES` plus one. Allow gaps only among 1 to 4, for phases not drawn. Require top-level events to run 5, 6… with no gaps.
  - If (a) is settled as "always drawn", require no gap at all.
- This changes the check's meaning, so it needs the Definer or the owner. The phase-order test (:197-200) is unaffected.

**3. AC8, the stall.** The spec is unclear on both points, and no locked case pins either.
- **What the spec says.** AC8 (S-020.md:432): "When an agent step has started (its dispatch-log entry) and has no ending record and no later record for the same piece of work for more than 2 hours, then it shows `stalled` … At 2 hours or less it shows `running`." J2 (:706): a model step started gives `running`, and AC8's stall gives `stalled`.
- **Which cases pin it.** Only cases/ac8/S018-AC8-step-running.json and -step-stalled.json. Both hold one dispatch (2026-11.jsonl:495, 19:59:08Z) with no later record at all. They are read at 21:55 (about 1 h 56 min) and 22:10 (about 2 h 11 min). README :140, interpretation 9, places both reads so the dispatch time and its commit time (20:02:09Z) give the same answer.
- **A step whose only later record comes more than 2 hours after dispatch.** The desk shows one state per read, not a history. Reads between dispatch + 2 h and that record show `stalled`. Reads after it show the ended state if the record ends the step. If the record does not end the step, the text does not say whether the two-hour clock restarts from that record (`running`, then `stalled` again 2 h later) or whether any later record ends the stall for good. **The Definer must settle this.**
- **A `checks` step.** AC8 covers an "agent step". A `checks` line's `who` is "the automatic checks" (J1 (viii)(c); S018-J1-log-lines). By the words, the stall does not reach it, and nothing ends one with no outcome line, so it would stay `running` indefinitely. The spec also does not clearly say a `checks` dispatch with no outcome is an event at all. **The Definer must settle both.**
- **Cases to add once settled:** a later non-ending record more than 2 h after dispatch, read after it; and a `checks` dispatch read more than 2 h after it with no outcome. Both would be altered cases.

**4. The uptake rule, "Who decided" (a) and (b).**
- **What the spec says** (S-020.md:416): "The commit that put the mark in force is the one named by its repository's own record of taking up the model version that carries the mark; until the desk can read such a record for a repository, (a) applies there."
- **For a project whose main line starts after the mark exists:**
  - If it holds no such record, for example a project born on 3.9 or later that never "took up" the version, (a) applies.
  - If it holds one in the form the checks name (README :144: a ledger entry naming model S-042 and governance/OPERATING_MODEL_VERSION at 3.9.0 or later, added by one first-parent commit), (b) runs from that commit. That holds even if it is the root commit, and a `Proxy:` record brought in by that same commit still shows Yours ("at or before").
- **What the spec leaves open:** whether a repository born on the version needs an uptake record at all. That is for the Definer.
- **No locked case pins this.** -who-decided-b, -b-after, -b-empty-after and -b-recorded-before are all Service-Desk records around d4b8f1bd, partway along the line. -b-no-uptake pins only the case with no uptake record, where (a) applies. Model-Lab is at 3.7.2, and Personal-Org-Operating-Model keeps no decisions/ folder.

**5. Commit 9c50e328.**
- No locked case holds it or depends on it. A search for `9c50e32` over tests/acceptance, checks and specs on item/P-005 finds nothing.
- Every case's Service-Desk main predates it: ffbefc49, 02e5c964, 5e79492d, 47620865 and the others all lack it.
- It reaches a test only through checks that read the live clones (AC40's wait counts and AC61's census), as one more main commit.
- Under the named uptake form it is not an uptake commit. It raises OPERATING_MODEL_VERSION from 3.9.0 to 3.10.0, but its ledger entry L-0077 does not name S-042. The uptake commit stays d4b8f1bd, which is earlier on the first-parent line. A reader that picks 9c50e328 has the uptake form wrong.

**6. A reconstructed round's `source`.**
- **What the spec fixes.** Only the general form, `"source": "<GitHub URL, or path@sha>"` (J1's event form, S-020.md:551-552). For a reconstructed round, (xx)(e) (:576) gives:
  - its support (`supported_by`: the summary line, AC2);
  - its writer and time (the summary file's adding commit);
  - its roll-up (one :122 event per `How it was answered:` line, rolled into the answer record).
- **It does not fix the round's `source`.** Whether that is a line address or `<path>@<sha>`, the test's `sourcePath` (s018-lib.mjs:139-145) drops `:<line>` and `#part`, so both match `source_path: decisions/questions/P-005-copying-job.md`.
- **The conflict.** In both cases, copying-job.md's line 14 holds "six cold reads (rounds 1 to 5 FAIL, round 6 PASS)". S4 tells those rounds and no kept round matches them; the spec's own class lists "-copying-job.md 6" as unmatched (:577). Under the spec, each case therefore yields two events at that path, and the entries expecting count 1 are wrong.
- **What the entries mean.** Their why and fields (Who decided (b) and (a); who; on_behalf_of) are about the answer record's decision event. They did not mean to count the reconstructed round; they did not foresee it. The sister case S018-J1-summary-rounds already matches the answer record with `"kind": "decision"` for exactly this reason.
- **Change:** add `"kind": "decision",` to the match at S018-J1-who-decided-b-after.json:2380 and S018-J1-who-decided-b-no-uptake.json:2374. This keeps the spec's meaning.
- P-003-launch-gate.md's `How it was answered:` line holds no `cold read`, so its entries are unaffected. The same was checked for ruling-names, gate-view and ledger-rulings: no other case is affected.

**The changes I would make if asked.** All of them go through a superseding spec, because S-020.md:803 says these files stand unchanged and my charter forbids editing a locked check.
1. S018-J1-project-rounds.json:1173-1177, entry 4's match: add `"source_has": "round3-verbatim"`. Keeps the spec's meaning.
2. Optionally, the same case: add Personal-Org-Operating-Model's kept files reviews/S-023/_plan-review-s023-round{1,2,4..15}-verbatim.md and reviews/7/_plan-review-s009-round1-verbatim.md, each with its adding commit, so the S1 lines match as on the real main. Keeps the spec's meaning.
3. S018-J1-who-decided-b-after.json:2380 and S018-J1-who-decided-b-no-uptake.json:2374: add `"kind": "decision"`. Keeps the spec's meaning.
4. d2-ac47-numbers.test.mjs:136-139 and :159-161: fixed phase numbers 1 to 4 with gaps allowed for phases not drawn, and project-level events numbered 5 onward. Changes meaning; needs the Definer or the owner, after settling 2(a) to (c).
5. New AC8 cases (altered): a later non-ending record more than 2 h after dispatch, and a `checks` dispatch with no outcome. Changes meaning; needs the Definer to settle the reading first.
6. A new "Who decided" case for a repository whose first-parent line begins with its uptake commit, and for one with no uptake record that was born on 3.9 or later. Changes meaning; needs the Definer to settle whether such a repository needs an uptake record.
