# Options: what your answer yields, on home’s priority rows (round 9, answer 7)

The owner, on v50’s home on their phone: “Before we move forward, can you take a look at the descriptions here. I don’t exactly know how to describe it, but the commentary, implications etc.... don’t really read how I want them to. What I want is the broader implications of the steps within the projects.. On the first one, yes technically it holds up the design phase but that much is obvious if I don’t approve the gate. What it doesn’t really show or say is what approving it really yields?” (round 9, answer 7, decisions/questions/P-005-design-round-9.md)

Read by the Chief of Staff as: each row’s why line says only what waiting holds up, which is obvious. It should say what your answer brings about, for the project and the bigger picture. Here the rows as they are first, then three ways to say it.

Built over mockup v50 (`../timeline-v50-craft.html`). `source/build.py` writes `phone.html` (v50 with `source/yl.css` and `source/yl.js`; the option set by the phone's hash, `.light` or `.dark` fixing the theme); `source/page.py` writes `index.html` and this file with the round 8 options pages' stylesheet. Rows and sheets are found by their attributes (`.gr-prrow`; `.pr-row[data-prk]` through `NEEDS[prk].p`; the id `knOpen` is called with; a wait-sheet row's `data-ppans`), not by their words.

| Phone | Hash | What it shows |
|---|---|---|
| v50 | `y=now.list.light`, `.dark` | the three rows as they are |
| A (recommended) | `y=A.list.light`, `.dark`, 360 wide; `y=A.gate`, `A.stop`, `A.wd`, `A.wait`, `A.needs` | one sentence of what the main choice brings; the hold and the wait in grey; the same on the sheet, the wait sheet and the Needs-you tab |
| B | `y=B.list.light`, 360 wide; `y=B.stop`, `B.gate` | each choice with its outcome, on home and on the sheets |
| C | `y=C.list.light`, 360 wide; `y=C.stop` | What this unlocks, and Toward |

Hash words: `y=now|A|B|C` the option; `gate`, `wd`, `stop`, `wait` or `needs` opens that sheet or tab on load; `list` scrolls home to the priority list.

## Recommended
A. You asked one thing: what saying yes brings. A answers it in one sentence where the old line was, in the row’s own place, and keeps the “holds up” fact and the wait under it in grey for anyone who wants it. Rows grow by one or two lines and still fit at 360. B answers more than was asked and makes the gate row the longest thing on home; each choice’s outcome is already on the sheet a tap away, and A puts the same words there. C’s Toward line repeats the project’s own line on rows 2 and 3, and two labelled blocks per row read as a form, not a sentence.

## The words and their records
Every yield sentence is drawn from the records (table below); none is an example. The gate row itself stays v49’s example: the Design gate as it stood on 13 November, before you said proceed (decisions/P-005/dor-3.md). In the real records proceeding did start Design: the spec S-010 followed, then S-011, whose stop is row 3.

| Row | Choice | What it brings, as written | From the records |
|---|---|---|---|
| 1 · Design gate, case 2 | Proceed (A, on home) | Proceed starts Design: the records are tested to show they can carry the timeline (M6), and its plan comes back to you at the Build gate. | docs/gates/P-005/design-gate-2-case.md §1 (“Proceeding starts Design”), §4 (Design tests the records, M6, and ends with a reviewed plan); queue/P-005-dor-3.md (proceed: the project moves into Design); docs/projects/P-005.md Design-6 (built only from a plan you approve at the Build gate) |
|  | Proceed (sheet, A) | Design starts: what you will see and do on the timeline is pinned down, the records are tested (M6), and a plan comes back to you at the Build gate. No new spend. | the same; Design-1 (scenarios of what you see and do); case §6 ($0 a month new) |
|  | Hold | Nothing moves. The case is written again, the Critic reads it again, and it comes back to you. | queue/P-005-dor-3.md (hold); v49’s own sheet words |
|  | Recycle | Back into Discovery for another round, with your reason; the brief is revised and checked again. | queue/P-005-dor-3.md (recycle: a dor-fail card for the Chief of Staff to revise the project document) |
|  | Kill | The timeline work closes and leaves the desk. Can’t be undone. | queue/P-005-dor-3.md (kill: the project is closed); v49’s sheet; R9 answer 5 |
|  | What this unlocks / Toward (C) | Design: the records tested (M6), and a plan for the timeline to approve at the Build gate. / Every step of the AI team’s work on one timeline, with what needs you first, so you see it and clear it sooner. | case §4; docs/projects/P-005.md §2, Strategy (“the owner sees and clears what waits on them sooner (V7), none of it goes unseen (V8)”) |
| 2 · the widget’s readiness card | Resubmit (A, on home) | Resubmit, and the brief is checked again: if it passes, the widget’s plan comes to you at its Design gate. | queue/P-004-dor-fail-1.md (resubmit: back to the readiness check); docs/PROJECT.md, “Later work: the home-screen widget (P-004)” (the owner approves its plan, with M5, at P-004’s Design gate) |
|  | Resubmit (sheet, A) | It is fixed and checked again; once it passes, the widget’s plan, what waits on you shown on your home screen (M5), comes to you at its Design gate. | the same; M5’s line in docs/PROJECT.md |
|  | Stop | The widget project closes: no widget on your home screen. | queue/P-004-dor-fail-1.md (stop: closed; a Proxy line is refused) |
|  | What this unlocks / Toward (C) | Its readiness check again, then the widget’s plan at its Design gate. / What waits on you, at a glance on your iPhone’s home screen. | the same; docs/PROJECT.md P-004 “Why”, the owner’s words “See what’s waiting at a glance” |
| 3 · stop card 5, spec S-011 | Start a fresh plan, criteria-wrong (A, on home) | Start a fresh plan: a new spec for the records, one timeline and what needs you first, with your answers in and three new checks; not counted against the project. | queue/P-005-stop-5.md (criteria-wrong: a new spec, rounds reset, not a strike); decisions/P-005/stop-5.md (“The owner’s rulings the new spec takes”); docs/projects/P-005.md M6 to M8 |
|  | Start a fresh plan (sheet, A) | A new spec for the records, one timeline and what needs you first takes in your answers and gets three new checks, not counted against the project. | the same |
|  | The same, counted against it (re-specify) | A strike. What a strike costs is not recorded. | queue/P-005-stop-5.md; v50’s own words |
|  | One more check (confirm) | Offered once; it is expected to find the same faults. | queue/P-005-stop-5.md; decisions/P-005/stop-5-notes.md |
|  | Close it (re-scope, drop) | The timeline work closes (as it stands, to be redefined, for re-scope). | queue/P-005-stop-5.md (closed); v50’s KS words “Closes the timeline work” |
|  | What this unlocks / Toward (C) | A new plan for the records, one timeline and what needs you first, with three new checks. / What needs you comes first, reaches your phone and is one tap from done. | the same; M8’s why in docs/projects/P-005.md |

For the records request: (1) no record carries what an answer brings, in the project’s terms: a card’s Options give the mechanics (“a new spec id is allocated and the project moves into Design”), and the yield sentences here were written by hand from the gate case’s plan for the next phase and the milestone lines. For the desk to show them, each card needs a short “what it brings” per option, or the desk must draw it from the case (§4) and the milestones a phase or spec serves. (2) Why the widget’s brief failed (reviews/P-004/_critic-dor.md) is on its item branch, not on main, so A cannot yet say what resubmitting fixes. (3) The stop card names the milestones it holds (M6, M7, M8) but not the gate the next plan goes to; “the Build gate” is from the plan’s Design-6 line.

Touches: R8 answers 24 and 26: home is a priority list of your actions. R8 answer 28: plain words first, codes after in grey. R9 answer 5: the gate row carries the four choices as buttons, as v45 sized them; Kill is marked “Can’t be undone”. The design pack’s checklist 5: no made-up figures. Each project’s own line (“One timeline of everything the AI team does, on your phone”) is already an example on rows 2 and 3.

In v50: each row’s why line is “Holds up the Design phase · the case and the Critic say proceed · waiting 1 h 12 min”, “Holds up the Discovery phase · waiting 9 days” and “Holds up 3 milestones: the records, one timeline, what needs you first · waiting 1 h 43 min”. The same words show on the Needs-you tab (its rows are home’s) and the wait sheet. What a choice brings is said only on the sheets, one line under each choice, and for the gate in its ask.
