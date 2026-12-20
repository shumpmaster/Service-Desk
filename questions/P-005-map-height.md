# The project page's branch map: keep it growing with each branch at work, or cap its height?

Milestone: M7

## In plain words
- The idea: the branch map at the top of a project's page draws one lane for each branch at work at once, so you see the parallel work at a glance (S-020's map card, mockup v56).
- Established: the map has no height cap. Each lane running at once adds about 40 px. Measured on a 360 by 740 phone with 175 stations: 308 px with 1 lane, 644 px with 10, and 2,244 px with 50, which pushes the list below it off the screen. The map's filter panel already lets you hide lanes one by one or show all. Mockup v56 draws a short map and says nothing about many lanes.
- Decoded: with many branches at work at once, the map can fill the phone's screen before you reach the list. A cap, or scrolling inside the map, is a change to the frozen design and plan, so it is yours.
- Left open: how many lanes run at once in practice. Today's projects run one to a few at a time.
- Next: with A, nothing changes and the Build gate goes on. With B, a short extension of the plan (Definer, Critic), a mockup note, a build round and both reviews, before the Build gate closes.
- Heading: the Build gate, your acceptance of M7, then the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: the frozen design is silent on many lanes, and a cap changes what you see, so the choice is yours (L-0070: a frozen spec's meaning).
OPTIONS:
  A. Keep it growing (keep) — Brings: every lane at work in view at once, as v56 draws it; the filter hides lanes when it grows. Asks of you: accept a tall map on the rare day many branches run at once. Costs: none; it is built and passed.
  B. Cap it with scrolling inside the map (revise) — Brings: the map never takes more than about half the screen; the list stays in reach. Asks of you: a design note beyond v56 and a short plan extension. Costs: about one extension spec with a review, a build round and two reviews; adds a few days before the Build gate.
RECOMMENDATION: A. Many lanes at once is rare on these projects, and the filter already hides them. Sure: medium. Would change it: a project that routinely runs more than about six branches at once.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the branch map on each project's page
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer measured the map's height at 1, 10 and 50 lanes and asked whether no cap is acceptable (source: reviews/S-020-pieces/_reviewer-map-round2.md, finding 3 and open question 4)
- The Design reviewer listed "no cap on the card's height" as left open (source: reviews/S-020-pieces/_design-map-round3.md:67)
- The sweep's brief kept the map's height for the owner (source: docs/briefs/P-005-S-020-builder-sweep.md:70)
