# Ruling needed: approve the criteria for letting the branch map lead the list (M11), and freeze its plan

Milestone: M11

## In plain words
- The idea: on a project's page, the branch map today only follows the list. You asked to be able to tap or slide along the map and have the list move to that event. You tried it in mockup v57 and kept it as drawn, as its own milestone, M11, with a limit of 1,000 lines of code. It is built only after the timeline's first build (M7) is accepted.
- Established: the plan for it passed review at round 2, and that round's seven small wording notes are applied. It now sits on the timeline's branch beside the timeline's own plan. Its criteria, decoded:
  - Tap an event on the map (within a finger's width of its mark): the list opens the milestone and sprint that hold it, slides it to the centre line and lights it for a moment; a folded phase is not opened, the event lands on the phase's heading. A small change rolled into a step lands on that step's summary line; a planned event lands on its heading. Tapping empty map, or the map's own buttons, does only what v56 does. Your selected milestone stays selected.
  - Slide a finger sideways along the map: a blue line follows the finger, a caption names the nearest event, and the list jumps to it as you go, opening nothing; the map scrolls only when the line reaches its edge. Lift the finger and the event lands and lights; no coasting. A press that starts by moving down is an ordinary page scroll.
  - No fight with the phone: up-and-down scrolling stays the page's; the swipe between projects never starts on the map; nothing starts within a thumb's width of the screen's left edge, where the phone's own back swipe lives.
  - Keys and screen readers: the map is one adjustable control; arrows step event by event, Home and End go to the ends, and each landing is read aloud as "Review: Spec review failed, round 1" and the like.
  - Everything else on the desk is exactly as the timeline's plan builds it, and every one of its criteria and tests must still pass. The "new in v57" note from the mockup is not built.
- Left open: only your approval. The plan cites the timeline's plan by line number; that plan was redrafted after this one was written and is being redrafted again (its third and last review). Those citations are re-pinned to the timeline plan's final lines before the freeze commit, with no change of meaning, and the diff is checked; nothing you approve changes.
- Next: on A, the plan writer re-pins the citations once the timeline's plan is frozen, then freezes this plan with your approval as its record; the test writer writes its tests; it waits for M7's acceptance before the Builder starts. On B, it goes back to its writer as a new draft and review.
- Heading: the timeline built (M7, M8), then this extension (M11).
- Outlook: Plan adjusted (M11 added at your ruling).

WHY: a plan is built only once you have approved its criteria and it is frozen; approving now means M11's tests can be written while M7 is built, so it can start as soon as M7 is accepted. Left unruled, M11 waits, and nothing else does.
OPTIONS:
  A. Approve the criteria and freeze (approve) — Brings: M11's tests written while M7 is built; the Builder starts on M11 right after M7's acceptance. Asks of you: nothing more until M11's acceptance. Costs: no new spend; up to 1,000 lines of code.
  B. Change something first (revise) — Brings: the criteria as you want them. Asks of you: say what. Costs: a new draft and review round.
  C. Not yet (hold) — Brings: nothing moves on M11. Asks of you: an answer later. Costs: M11 starts later than it could.
RECOMMENDATION: A. You tried every behaviour in v57 and kept it as drawn, the review passed, and nothing here touches the timeline's own build. Sure: high. Would change it: the timeline's third review changing a criterion this plan relies on; it is not expected to, since that redraft is about which repository copies the tests need.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible (a frozen plan can be superseded)   BLAST RADIUS: the project page's branch map only; nothing in the records or the desk's other screens
DEFAULT: none (a freeze is yours to approve and never defaults)   TIMEOUT: none

## Context
- The owner asked, on mockup v56's branch map, "How difficult is it to also have the ability to slide the branch timeline and select events from the branch timeline and have the table move accordingly?" (source: docs/design/mockups/build-v57/README.md:3)
- The owner kept v57 as drawn, with the selection kept, and made it its own milestone, M11, with a ceiling of 1,000 lines (source: decisions/questions/P-005-map-leads-v57.md; decisions/questions/P-005-s021-milestone.md)
- M11 is in the plan's section 3, with the Critic's line check (source: docs/projects/P-005.md:77; decisions/questions/P-005-m11-line-critic.md)
- S-021's plan review failed round 1 on the milestone only and passed round 2; draft 3 applies round 2's seven notes (source: reviews/S-021/_plan-review-round1-critic.md; reviews/S-021/plan.md)
- S-021 is on item/P-005 since 29cf6f1b, after main was merged in for the M11 line (source: item/P-005, 8a671701 and 29cf6f1b)
- S-021 cites S-020 by line; S-020's draft 2 moved those lines by 9 to 14, and its plan review round 2 failed, so draft 3 is coming (source: reviews/S-020/plan.md on item/P-005, 18:07; specs/S-020.md at c3821ba8 and 34287964)
