# P-005 criteria-12 — the Chief of Staff's notes

*Chief of Staff, 2026-12-06 (session_01QBwHGMJyUcbt3451YLzV8g). Advice for the owner's decision on queue/P-005-criteria-12.md, put in chat before the owner answers; not a decision.*

**Recommendation: `proceed`.** The gate Critic recommends `hold` (reviews/P-005/_build-gate-3-critic.md on item/P-005). Its points, checked against the records:

1. **"Unchanged" rests only on the spec's own word.** No longer: the Chief of Staff diffed S-020's "Acceptance criteria" section (143 lines) and "Join sheets" section (188 lines) against frozen S-019 on item/P-005 (34287964..ef173a43 for S-020; S-019 as superseded at 64946696): 0 changed lines in either. The criteria the owner approved at case 2 are the criteria here, byte for byte.
2. **Three questions the spec sends "to the owner in the Build gate's case"** (V7's target when E1 runs, specs/S-020.md:705; the outside check for a stopped feed, :431; the phone test, :462). Case 2 put the same three as items the owner agrees to (build-gate-2-case.md §8), and the owner proceeded (decisions/P-005/criteria-9.md). S-020 carries S-019's words unchanged, so case 3 carries the same three, in the same form, in §8; `proceed` agrees to them again. Nothing about them has changed since case 2.
3. **E1 has not run.** True, as at case 2 (its §9: "E1 has not run"). V7's target is set when it runs (item 2). Case 3 should have listed it in §9 as case 2 did.
4. **Build waits for model 3.8 batch 1** (specs/S-020.md:923). Met: Service-Desk is on model 3.10.0 (governance/OPERATING_MODEL_VERSION), taken by its own ledger entries.
5. **Word limit.** The Critic estimated 550 to 600 words; `v3_checks gates` counted 350 and passed (its count governs, as at case 2).
6. **No join-up review in S-020's plan review.** S-020 changes no screen, criterion or join of S-019's (item 1); S-019's join-up review stands (reviews/S-019/_plan-review-round2-critic.md:96-105), and its open rows were settled or carried as risks at case 2.
7. **No screen thumbnails.** As at case 2, which the Critic then accepted with the same reason (build-gate-2-case.md §3).
8. **M9, M10 and M11 absent from the milestone block.** M9 and M10 have no spec (case 2's notes, item 1); M11 is built after M7's acceptance by its own spec, S-021, which the owner approved for its freeze today (decisions/questions/P-005-s021-freeze.md). None is in this gate.
9. **Citation slips** (§3's failures cited to the PASS record rather than specs/S-020.md:389; §8's "once alerts are built" timing; §7's "third failed review" wording): real, and none changes the ruling.

**Process fault (the Chief of Staff's):** case 2's slips, recorded in decisions/P-005/criteria-9-notes.md "to be fixed in the next gate case of P-005", were not applied in case 3: the notes were not read before it was written. They and item 9 above are carried to the next P-005 gate case (Launch).

**Why not `hold`.** A hold re-writes the case as case 4, the Critic reads it again and a fresh card follows: about half an hour and another card, for corrections that change nothing the owner is asked to rule. Under the owner's pace ruling (decisions/questions/P-005-pace.md), a slip that changes no meaning is fixed and reported, not sent round again.

**If the owner proceeds:** the Definer freezes S-020 (definer-freeze); the Check author rewrites the checks to its three rules; the Critic reviews them; then the Builder is dispatched on M7. S-021's freeze follows S-020's, with its citations re-pinned.
