Verdict: PASS

*The Critic's plan review of S-015, round 2 (757b4747), recorded verbatim by the Orchestrator (session_01QBwHGLXXkhRcVUApAfRHXs), 29 November 2026. Round 1 (FAIL): reviews/S-015/_plan-review-round1.md. Route plan-pass: the criteria gate (the owner's scenario card).*

I checked specs/S-015.md at 757b4747 (342 lines) against round 1's verdict, docs/projects/P-005.md and the E1 and E2 registrations on the item branch. I also checked it against the records on /home/user/Service-Desk: the workflows-plan, sort, freeze, s015-rulings, s015-undrawn and redesign-type rulings, the sort request, the v56 build notes and mockup (searched, not read whole), the library cards, the card map and the join-up form. I could not run `git diff` because I have no shell, so I compared the revision by reading it against round 1 line by line.

All three blocking findings from round 1 are fixed, and so are its eleven non-blocking ones. I found nothing new that blocks this review. Eight new non-blocking findings follow; fix them with the next edit or carry them as risks.

## Round 1, finding by finding

**Blocking**
- **B1 (fixed):** the workflows ruling is now quoted word for word at :268, matching decisions/questions/P-005-workflows-plan.md:11. "Build waits until batch 1 is in force and the desk has taken it" now appears in the Facts (:259), the Risks (:289), the Stop rule (:307) and the brief's `Starts:` line (:340). The false "beside batch 1" wording is gone.
- **B2 (fixed):** AC26 (:92) and AC60 (:96) both rest on the owner's ruling 1A in P-005-s015-undrawn.md:12 and :17. More's existing row is a button (`bl-mrow`, timeline-v56-craft.html:11867), so "existing row and button" has a drawn form to follow.
- **B3 (fixed):** AC60 now lists four parts (Notifications, Usage, This week's log, Words), which matches undrawn 1A: "AC60 says four parts with this one."

**Non-blocking (all fixed)**
- **1:** the accent fact at :257 now says the accent was replaced too.
- **2:** E2.md:24 carries the ruling 4A exception.
- **3:** the spec's plan citations now hold on the item branch. I checked M6 to M8 (:70-72), V7 to V9 (:126-128), and lines 15, 20, 23, 25, 38, 40-42, 104, 106, 117-119, 133-135, 139, 148, 151, 156-157, 169, 178, 180-181, 184-185, 198 and 209. The claim at :25 that main's copy is two lines longer also holds (main has M6 at :72 and V7 at :128). Finding N2 below covers the registrations, which were not changed.
- **4:** AC38 (:107) now lists the actions begun and not yet recorded.
- **5:** AC21 and J6 now agree with each other. Finding N3 below covers a remaining wording gap with the design.
- **6:** AC20 now names the core screens' existing row form.
- **7 and 8:** AC42 is a script in src/tools/ (undrawn 2A), and src/tools/** is in the areas touched (:227). AC48's not-found line uses ProjectStates' can't-read style (undrawn 3A).
- **9:** no "yellow" is left in the spec. "Amber" matches the owner's own question in P-005-s015-rulings.md:8.
- **10:** the build-note tally (:20, :202) matches the notes: three held as criteria at :203, :209 and :220, and three already held at :211, :218 and :223.
- **11:** the two notes that rested on the handoff are gone. The notes at :221-223 check out against build-v56/README.md:20, Glossary/README.md:12, cards/README.md:67 and DecodedCard/README.md:11. AC16's short form "Can't read since <time>" is drawn in the mockup (timeline-v56-craft.html:10094, :12086).

## New findings (all non-blocking)

**N1. The spec's own join-up draft still makes the claims that were dropped from the build notes.**
- specs/S-015.md:192 says "Model-Lab's short Can't-read line under 380 and the no-plan maps' 23 points are v56's undone items."
- The v56 build notes say otherwise. build-v56/README.md:20 records the 23-point move as done (B8). Its list of what is not built (:23) names no such items, and the outside review has neither.
- Also, :190 still says in the present tense "The freeze keeps the accent", which ruling 1A has replaced.
- My join-up section below takes the place of this draft. The draft's text should still be corrected, because it will be read in the gate's case.

**N2. Both registrations still cite the main branch's plan line numbers.** The spec now cites the item branch's numbers (:25).
- experiments/P-005-E2.md:23 cites "M6, plan line 72", but on the item branch line 72 is M8.
- E2:24 cites "plan line 141" for the stop rule, but on the item branch the stop rule is line 139 and line 141 is the section 7 heading.
- E2:5, :14 and :16 are off the same way.
- In experiments/P-005-E1.md, :11 cites "plan line 128" for V7, which is line 126 on the item branch. E1:5, :11, :35 and :36-37 cite 141 and 158 where the item branch has 139 and 156.
- Registrations are "fixed before the run". Either name which copy of the plan they cite, or renumber them, before E1 or E2 runs.

**N3. "The handover's start prompt" (AC21 :87, J6 :170) is not defined.**
- The design says the button opens a new Claude session "with the handover as its first message" (AskSheets/README.md:9).
- Ruling 5A uses the words "start prompt" (P-005-s015-rulings.md:10). Even so, a check writer cannot tell which part of a docs/handoff/ file is the start prompt.
- Fix: define it under "Words used throughout", or say it is the whole handover file.

**N4. AC26 and AC60 disagree on when the weekly link is there.**
- AC26 (:92) says the row "once a week … offers a prefilled link". AC60 (:96) makes the row a permanent part of More "with AC26's prefilled link".
- Neither says what the row shows on the other days, or which week it commits.
- J9 (:173) does not cover two cases:
  - a commit made before the week ends, whose later `shown` lines are lost (this can only add misses to AC41's count);
  - a second commit for the same week and device, which hits the same path `value/P-005/<yyyy>-W<ww>-<device>.jsonl`.
- Fix: say which week the row offers (for example, the last complete week) and what it shows otherwise.

**N5. A bare "ruling 2A" is ambiguous.** Three records each hold a 2A: the freeze, s015-rulings and s015-undrawn.
- AC5 (:48), AC7 (:50), AC8 (:51), AC15 (:60) and J2 (:166) cite "ruling 2A" without naming the record. AC17 (:62) uses freeze 2A, and AC42 (:147) uses undrawn 2A.
- Fix: name the record at each bare citation.

**N6. AC5 cites library/README.md:158 for more than it says.**
- AC5 (:48) gives the one blue four uses: now, the selection, the next gate and the recommended choice.
- The library line says blue "means one thing: selected, or now". The design does draw the other two uses (AheadSection, DecodedCard:10), but the cited line does not say so.
- The library also calls the waiting colour "yellow" (README:78, :82, :158; NeedsTab:9). The token `status-wait` keeps the spec's "amber" unambiguous.
- This is carried into the join-up review below as a risk.

**N7. "Checked at Design-5" in AC20 (:86) is unclear.**
- AC20 says the core screens' new deploy and handover rows are "checked at Design-5". Design-5 is the end-of-Design join-up review, but those rows are built in Build, so they cannot be checked then.
- Fix: say whether this means checking the existing row form at Design-5, or checking the built rows at Build-5 or by the Design reviewer.

**N8. The two s015 ruling records are not on main yet.**
- Both say they are recorded in pull request #478, which is still open (P-005-s015-rulings.md:3; P-005-s015-undrawn.md:3).
- The spec cites them as decisions/questions/… paths without naming a branch. Freeze should wait until #478 is merged, so that every ruling the criteria cite exists on main.

## Checks that held
- **Header milestones:** `milestones: M6, M7, M8` (:7) are P-005's own (docs/projects/P-005.md:70-72 on item/P-005). No milestone belongs to another item's plan.
- **Traces:** every new or changed criterion (AC5, AC20, AC21, AC26, AC38, AC42, AC48, AC60) is still a When/then scenario traced to V7, V8 or V9.
- **The undrawn rulings are quoted faithfully:** 1A to 3A in :320-324, AC26, AC42, AC48 and AC60 match P-005-s015-undrawn.md:12-17.
- **E2:** line 3 names S-015, line 19 has the handover row, and line 24 has the 4A exception. E1 line 28 matches AC40 and J11.
- **The things nothing may show:** the "Mockup only" previews stay unbuilt (AC56 :80, MoreSheet:8), and no criterion now draws anything v56 has no place for.

---

# Join-up review — Design, 2026-11-29 (the Critic's, for the plan review of S-015, round 2)

## Design: the agreed screens or views, side by side
Screens checked, all in docs/design/mockups/timeline-v56-craft.html with library version 71 (docs/design/library/):
- home (DeskHome, PriorityList, WaitGroup, ProjectLine);
- Needs you (NeedsTab) and its sheets (AskSheets, GateOpen, KindSheet, DecodedCard);
- a project's page (TopPills, MapCard, BranchMap, the list, AtWork, AheadSection);
- the bell (BellSheet), More (MoreSheet, with its owner-ruled fourth part, "This week's log") and Words (Glossary);
- the four states (ProjectStates) and the record reader (RecordReader).

Also checked: the card map (docs/design/cards/README.md), notifications (J5) and the widget's copy (J10). The core screens stay beside them until M10; v56 does not redraw them.

| Check | Result (pass, or what differs and where) | Fix |
|---|---|---|
| One meaning per colour or status signal | **Non-blocking, carried as a risk.** The library's own line says blue means "selected, or now" (library/README.md:158). v56 also draws blue for the next gate and the recommended choice (DecodedCard:10), and AC5 adopts all four uses (N6). Amber/yellow covers three things: waiting on you, a failed review on a gauge (library/README.md:82), and Sent, being recorded (NeedsTab:9, a yellow clock after the owner has acted). Red now also marks AC48's "could not be found" line (undrawn 3A). Green means moving on gauges, while an event under way is grey (AC5). Every state carries its word, and rulings 1A and 2A take the design's colours. | None for freeze. The gate's case names these as risks. |
| One navigation | **Passes, with two non-blocking differences carried as risks.** Two tabs, the round Now button, Back, both pills, the bell, More, the ? and notices opening at the step's address (J13) are the same on every screen. Round 1's blocking gap is closed: the weekly link is More's "This week's log" row in More's existing row and button (undrawn 1A; mockup :11867), AC42 has no screen (2A), and the not-found line is in ProjectStates' style (3A). The two differences: home's round button does nothing in v56 (minor 3, build note :212), and the core screens keep their own navigation until M10. | The Design reviewer checks the new row against MoreSheet. The M9 and M10 spec retires the old navigation. |
| Consistent type, spacing and codes | **Passes, with build notes.** One font, the system stack (AC17, freeze 2A). Codes follow the plain words in grey (PlainTitle). One clock (AC6). Minors 8, 9 and 11 and v56's not-built item, the Sent and Kicked-back rows (build-v56/README.md:23, held by AC22), are handled in the build notes. The spec's draft of this row cites "undone items" that no record holds (N1). | Correct :192. Otherwise, build notes. |
| No two screens doing the same job | **Non-blocking, carried as a risk.** Home's list, Needs you's Waiting on you and each wait sheet show the same rows by design, all from J4 (AC18). The bell stays apart from Needs you (BellSheet). Until M10 the core screens also list what waits, including the deploy and handover rows added in their existing row form (AC20). | The M9 and M10 spec retires the core screens. |
| Every screen's data available from the records, or listed as a needed change | **Open until E2's result exists. My reading: this blocks closing Design, not this plan review.** The needed changes are listed: all 25 Model rows and 9 Both rows of the sort are placed in AC55 (sort request :18-63), and the owner accepted the T28 kinds as "not recorded" (sort ruling 3). The handover kind is "not recorded" until batch 1 (4A). Whether the rest is truly available is unverified: docs/handover/experiments/P-005-E2-result.md does not exist on main or on the item branch. Deploys and commit statuses also wait on the owner adding two read permissions (AC38). | E2's result (AC46, J11), the two permission clicks, and batch 1 in force. |

Needed changes to the records:
- the sort's Model and Both rows, each through its own route (docs/design/requests/2026-11-29-sort.md:18-63; batch 1 at :67-72);
- the T28 kinds, shown as "not recorded" by the owner's acceptance;
- anything E2 finds missing, each put to the owner (M6).

**Result:** rows 1 to 4 have no blocking difference. Their non-blocking differences go into the gate's case as risks. Row 5 stays open only until E2's result exists. It does not fail this plan review, but Design cannot be marked done on this review: the Critic must rerun row 5 against E2's result before Design closes.

## Sign-off
The owner's ruling at the gate: decisions/P-005/criteria-<n>.md, at the Build gate.

---

**D-050 (self-implication flag):** finding N2 implicates round 1's check. Round 1 read both registrations and passed them on S-015 and 4A ("Checks that held: Registrations"). Its finding 3 covered only the spec's plan line numbers, not the main-branch numbers in E1 and E2. Finding N1 also implicates it slightly: round 1 did not flag the "undone items" claim in the join-up draft's row 3.

## Open questions
1. Will the Critic's join-up review be rerun once E2's result exists, to close row 5 before the Design gate?
2. Is pull request #478, which holds the s015-rulings and s015-undrawn records, merged before freeze (N8)?
3. For "This week's log": which week does the row offer, and what does it show on other days (N4)?
4. What exactly is "the handover's start prompt" in a docs/handoff/ file (N3)?
5. The spec's open questions 6 to 9 still go to the owner at the scenario card. None of them affects this verdict.

Files read:
- /home/user/wt-definer-S015/specs/S-015.md
- /home/user/wt-definer-S015/docs/projects/P-005.md
- /home/user/wt-definer-S015/experiments/P-005-E1.md
- /home/user/wt-definer-S015/experiments/P-005-E2.md
- /home/user/wt-orch-S015/reviews/S-015/_plan-review-round1.md
- /home/user/Service-Desk/decisions/questions/P-005-workflows-plan.md
- /home/user/Service-Desk/decisions/questions/P-005-s015-rulings.md
- /home/user/Service-Desk/decisions/questions/P-005-s015-undrawn.md
- /home/user/Service-Desk/docs/design/mockups/build-v56/README.md
- /home/user/Service-Desk/docs/design/mockups/timeline-v56-craft.html (searched, not read whole)
- /home/user/Service-Desk/docs/design/library/README.md (searched)
- /home/user/Service-Desk/docs/design/library/components/: MoreSheet, AskSheets, ProjectStates, Glossary, NeedsTab and DecodedCard (each README.md)
- /home/user/Service-Desk/docs/design/cards/README.md
- /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md
- /home/user/Service-Desk/docs/design/audit-2026-11-29-v55-outside.md
- /home/user/Service-Desk/docs/projects/P-005.md (searched, for main's numbering)
