# Ruling needed: let the branch map lead the list (drag it, or tap an event), now or after the timeline's first build

Milestone: M7

## In plain words
- The idea: on the timeline, the branch map at the top only follows the list today. You scroll the events and the map's window and arrow follow. You asked whether the map could lead too: slide it, or tap an event on it, and the list moves to match.
- Established: it is not hard, and most of the pieces exist. The map uses one fixed scale for the whole phase, so every point on it stands for one event. The desk can already land any row at the centre pointer with its arrow on the map. The map already slides smoothly. The new parts are a tap that lands the event's row at the pointer, and a sideways drag that scrolls the list so the event under the arrow sits at the pointer.
  - What needs care: only one side may lead at a time, or the map and list chase each other. A sideways drag must not fight the page's own scrolling or the phone's swipe-back. The dots are too small to hit, so a tap catches the nearest event. Tapping a milestone already selects it, so tapping an event needs its own rule. It needs a keyboard and screen-reader route too.
  - Size: a small layer in the mockup; in the build, a few hundred lines and their tests, well inside the build's ceiling.
- Left open: when it is done. The design is frozen at mockup v56 and the timeline's spec is frozen with its tests written, both before the Build gate. A frozen spec is never edited, so either way the change comes as a new spec that extends it.
- Next: on B, the idea is logged and drawn as v57 for you to try after the Build gate rules, then specified as the timeline's first extension. On A, it is drawn as v57 now and specified and reviewed before the Build gate is ruled.
- Heading: the Build gate, then the build of the timeline.
- Outlook: On plan.

WHY: you asked; a change to the frozen design is yours to time. Left unruled, the idea is only in a comment thread on the mockup.
OPTIONS:
  A. Add it now, before the Build gate (now). Brings: the first build already has a map that leads. Asks of you: a design ruling on v57 and the new spec's own review. Costs: at least one more review round, and the Build gate waits for it; the gate's case would be revised.
  B. Build the frozen design first, then add this as the first extension (after). Brings: the Build gate goes ahead as filed. You see the map lead in a v57 mockup soon after, and it is built right after the first build. Asks of you: nothing now. Costs: the first build's map only follows the list.
  C. Drop it (drop). Brings: nothing changes. Costs: the map keeps following only.
RECOMMENDATION: B. The change is small and adds to the design without contradicting it, so it does not justify holding the gate. Nothing in the build depends on it. Sure: high. Would change it: your finding the map hard to use without it, so that the first build would mislead you.
RISK CLASS: R0 (a design question; the work it leads to is ruled when it comes)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's branch map and the list under it; on A, the Build gate's timing
DEFAULT: B   TIMEOUT: none (put with the Build gate's card)

## Context
- The owner's comment on mockup v56, on the branch map: "How difficult is it to also have the ability to slide the branch timeline and select events from the branch timeline and have the table move accordingly?" (source: mockup v56, https://claude.ai/artifact/AwNUG9jcAQkEGnAyuft58s, comment of 6 December 2026)
- Today the list drives the map: the window moves and the map pans with the scroll (source: docs/design/library/components/BranchMap/README.md on item/P-005; decisions/questions/P-005-design-round-3.md, answer 4)
- The centre pointer marks the row at the fixed centre and its event on the map, and the desk already lands rows there (source: docs/design/library/components/FixedCentre/README.md on item/P-005; decisions/questions/P-005-design-round-7.md, answer 8)
- Selecting a milestone outlines it on the map without filtering the list (source: specs/S-019.md on item/P-005, MilestoneSelect)
- The design is frozen at v56, and S-019 is frozen with its tests locked on the timeline's branch (source: specs/S-019.md on item/P-005; reviews/S-019/_critic-checks.md on item/P-005)
- The build's ceiling is 33,000 lines, against a measured 14,500 to 26,500 (source: docs/gates/P-005/build-gate-1-case.md, section 8)
- A change after freezing becomes a new spec that extends the frozen one (source: AGENTS.md section 1)
