## The Critic's independent view

I read the case against the project plan, spec S-020, the plan review, the owner's rulings and the gate form. The substance is mostly sound, but the case breaks its form in three places and leaves out a point the owner must rule on. It needs fixing before the owner rules.

**The Critic's recommendation:** hold. The case should be corrected and brought back; I don't see grounds to recycle or kill.

- **What holds:**
  - The criteria are S-019's, unchanged. S-020's header says so [specs/S-020.md:9].
  - The three test rules match the owner's answer to question 38 [decisions/questions/P-005-s020-q38.md:14-16; specs/S-020.md:783-789].
  - The ceiling figures match [specs/S-020.md:923].
  - The plan review passed on round 3 [reviews/S-020/plan.md:1].
- **Form breaks:**
  - **Word limit.** Sections 1 to 8 look well over the 350-word limit; I estimate about 550 to 600 counted words.
  - **Join-up review.** Section 3 must report Design's join-up review. The case reports none, and the plan review file holds no join-up section. The case does not say none was done.
  - **Screens.** The case says the agreed design is not among its records, so it shows no screen thumbnails. The form requires them at this gate. A project with no screens would say so, but this one has screens.
- **Missing from the ask:**
  - **E1 has not run.** The spec says E1 has not run, so V7 has no baseline, and the Design gate passed without one [specs/S-020.md:705]. The spec sends three questions to the owner "in the Build gate's case": V7's target or fixed fallback, the outside check for a stopped feed, and the phone test [specs/S-020.md:431, 462, 701, 705]. The case does not put them as questions.
  - **Section 5.** It does not list the unrun E1 as a risk.
  - **Section 8.** It records the answers as already settled: "V7's target set when E1's baseline is measured", "No outside check yet", and "the phone test once alerts are built".
  - **Build precondition.** The spec says Build of M7 and M8 starts only once version 3.8 batch 1 is in force [specs/S-020.md:923]. The case omits this.
- **Weak assurance:** the plan reviewer says it did not diff the criteria text (about lines 372–700) against S-019 and relied on the spec's "word for word" claim [reviews/S-020/plan.md:3]. The case's "unchanged" claim in sections 1, 8 and 9 rests only on the spec's own word. Say so, or have the criteria diffed.

**Citation check:**
- **§3, "named the wrong copies" [specs/S-020.md:31].** Line 31 is only a heading. The record that says it is specs/S-020.md:389.
- **§3, "failed twice … first lacked your answer".** The cited reviews/S-020/plan.md:1 holds only the round 3 PASS. The failures are recorded at specs/S-020.md:389, which the case does not cite there.
- **§8, "The phone test once alerts are built; until then, normal level" [specs/S-020.md:462].** The spec says the test is put to the owner with the Build gate's case, and the live branch is normal until it has run. "Once alerts are built" is the case's own timing.
- **§8, "V7's target set when E1's baseline is measured" [specs/S-020.md:705; docs/projects/P-005.md:151].** Line 705 says the baseline goes to the owner with this case. Project line 151 is the stop rule and does not say it.
- **§8, "No outside check yet" [specs/S-020.md:431].** The spec says the check goes to the owner in this case. The case does not put it.
- **§7 kill criteria [docs/projects/P-005.md:151; specs/S-020.md:923].** The stop rule is supported. The case adds that the stop applies "at a third failed review", which is the plan's wording. The spec's "three build rounds" is not stated.
- **Sections 1 to 8.** The remaining claims I could check are supported.
- **Appendix milestone block.** I could not check that it is the tool's own output. It lists only M6 of the project's milestones.
- **Unchecked.** I did not check the usage line, "not recorded" [dispatch-log/2026-12.jsonl].

**Milestones:**
- **Standard milestones.**
  - Design-3, Design-5 and Design-6 are "not recorded". That is never a finding, and the case does not claim them reached.
  - Design-1, Design-2 and Design-4 are "reached" and carry no sign of a claim beyond the block.
  - Build's standard milestones are not in the block, and the case says Build's steps start after this gate.
- **Project milestones.**
  - M6 shows "sprint pending: P-005". It is a Design milestone, and no merged pull request or merged research item is recorded for it, so there is no finding.
  - M7 and M8 are absent from the block, and the case explains that.
  - M9, M10 and M11 are also absent. The case explains only M7 and M8, so say why these are absent too. M11 appears in the case's own diagram and in §9.
- **Wording.** The M7 and M8 names read as achievements. The case's diagram uses shortened names ("M7: one timeline", "M8: your needs first, on your phone"). Use the plan's names where the case names milestones.