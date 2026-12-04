# Mockup v51 build layer

v51 is v50 plus this layer. It carries out the owner's round 9, answers 7 to 12 (decisions/questions/P-005-design-round-9.md), ending with answer 12 on the card map (docs/design/cards/, version 2): "Yes perfect, please record it for the building session and additionally begin building the full mockup". The owner's aim, answer 8: "open the black box that is all of my AI subagents". So every card says, in plain words, the idea it serves, what is established and not yet, what is next, where it heads and an outlook, and, where they apply, the wording that failed and the wording proposed, the choices and what each brings, how sure, what was challenged, what it took.

    python3 v51.py ../timeline-v50-craft.html ../timeline-v51-craft.html

The code is `source/dc.js` and `source/dc.css`. Elements are found by data attributes and classes (`data-ndk`, `data-knkey`, `data-prk`, `data-nyk`, `data-npe`, `.gr-prrow`, `.ph-gate.gr-row`, `.sm-sheet`, `.pp-wl`), never by their words. The layer dresses each thing after the plain-words layer (v44) has dressed it (`data-pw`), so neither undoes the other. The library's cards: DecodedCard, OutlookMark, ShortCard, RolledUp, with v51 notes on PriorityList, KindSheet, GateOpen, WaitSheet, NeedsTab, AskSheets, CheckList, ProjectSummary, KindRows, EventWeight and ProjectStates.

## What each surface shows, and from which card in the map

| Surface | Now shows | Card in the map (docs/design/cards/source/cards.json) |
|---|---|---|
| Home's priority list, row 1 (the open gate) | why line: **On plan**, "The brief passed; two tests decide in Design", **Your answer brings:** proceed's yield, then holds up and waiting in small grey | design-gate, The timeline (real) |
| Row 2 (the widget's readiness card) | **Can't say yet**, "Why: not recorded on main. Waiting since 4 November", what resubmit and stop each bring (neither recommended) | dor-fail, the widget P-004 (real) |
| Row 3 (stop card 5) | **On plan** + **Process fault**, "Failed on one rule's wording, not the idea", the recommended choice's yield; its question in the glossary's words ("The timeline's spec failed three reviews: what next?") | stop-card, The timeline (real; the owner's worked example) |
| Gate sheet (GateOpen) | the Design gate's full decoded card: title "Is the timeline worth designing?", the ask, the idea, established / not yet, what was challenged, the four choices with the card's yields (Kill still "Can't be undone"), how sure, next, heading, outlook, what it took; the Critic's view, the user stand-in and the case's opening with Read the whole case under Rolled up; Records | design-gate (real), gate-critic rolled up (real) |
| Stop card 5's sheet | every part: the idea, established, where the wording failed (failed / why / proposed / plain / cost), challenged, loose ends, the five answer buttons with the card's yields, the choices not offered, how sure, next, heading, outlook, what it took | stop-card (real) |
| The widget's readiness card | the idea, established / not yet, the two buttons, how sure (not recorded), next, outlook, what it took | dor-fail P-004 (real) |
| Stop card 4 (answered), the research memo Q-028, the decisions (hold, resubmit by proxy, your answer to stop card 4, its application, S-011 frozen) | each its card: stop card 4 full with Chosen on criteria-wrong; the memo full; the decisions short (established, next), your quoted words kept under Established | stop-card (wording example), memo (real; outlook example), gate-hold, proxy (real), ruling (wording example), spec-frozen (example) |
| Needs-you tab rows | the same short forms as home; the other kinds' rows from their own examples | question, pr-ready, deploy, handover-needed (all EXAMPLE, as the sheets are) |
| The tab's other-kinds sheets | the question, the pull request (its named checks under Rolled up; each run and review still opens, Back returns to the card), the deploy, starting the next session | question, pr-ready, deploy, handover-needed (EXAMPLE) |
| What waits on you (the pill's count) | each row's short form and what your answer brings | stop-card, dor-fail |
| About this project | the project's own card (idea, established / not yet, next, heading, outlook) in place of the snapshot; its phases, what waits and the buttons kept | The timeline and the widget: from their latest cards (wording example); quiet projects: EXAMPLE |
| The timeline's list | each row's title is the card's first line, codes after in grey; under it the outlook mark (full kinds) and the second line; commits, check runs and planned experiment runs roll up into one line on the step they serve with Show / Hide; a full kind opens its card on a tap (rows with no sheet before now open one: the brief's readiness fail, both third failed reviews, the experiments registered); the open gate's row carries its outlook mark | per row, listed in `DCR` in dc.js |
| A quiet project (operating model, Model-Lab, portfolio) | each row's short form; commits and checks rolled into the merge or hand-back they serve | build-handback, review-pass, pr-merged, check-run (real, operating model); the rest EXAMPLE |

## Written fresh (EXAMPLE, or "wording example" where the points are real)
- **Stop card 4's card** (wording example): its idea, "the reviews failed on the team's own files, not on the idea", the outlook line and what it took, from the mockup's own KS, KD and PLANS data.
- **The third failed review of S-011** (wording example): its findings from the row and the stop card's notes, the wording failure the stop card quotes; **the third failed review of S-010** (EXAMPLE).
- **The experiments registered** (E1, E2; EXAMPLE), from the sprint's rows; Run E1 and Run E2 roll up into it.
- **The memo's outlook** at the mockup's clock (after its source check passed): On plan, with the opinion-on-single-page-facts qualifier (the card map's own reads Can't say yet, before the check).
- **Short lines** for rows the map has no example for: S-011's first review, the memo's first versions and failed source checks, PR #443, #444, #445, the mockups v2 to v4, the planned fourth review, every Model-Lab and portfolio merge, operating model's lessons, its spec's two reviews, your approval and its pull request's two reviews.
- **The Needs-you tab's question, pull request, deploy and session cards**, and **About this project** for The timeline and the widget (wording example) and the three quiet projects (EXAMPLE).
- Kept to the mockup's clock (14 Nov, 11:25 am CT): the stop card waits "1 h 43 min as of 11:25 am" (not the 28 h it later waited); the widget's card "9 days as of 14 November" (not 23 days as of 28 November); its "next" drops S-012; the gate card drops its 10:10 am answer. Times are given in Chicago time with am and pm, as the mockup shows them.

## Checks
Runs: 393×852 and 360×740, light and dark; 393 with reduced motion; simulated top insets 0, 59 and 200 (copies with `env(safe-area-inset-top…)` replaced; every run above at 59). Script: Playwright, chromium, deviceScaleFactor 1. Every row below held in all 7 runs.

| Check | Result |
|---|---|
| Console errors, sideways scroll (home, every sheet below, the timeline's list, a quiet project and its sheet) | none |
| Nothing cut (outlook marks, short lines, yields, rolled-up lines, every part, paragraph and list item of a card, home's questions: content wider than its box or off the screen) | none |
| Counts unchanged | home "3 things need you", heading 3, badge 3, The timeline's own count 2; Needs-you tab badge 3, heading 3; the timeline's pill 2; after Back: 3 rows, badge 3 |
| Home's rows | gate: On plan; widget: Can't say yet; stop card 5: On plan + Process fault; each with its short line, Your answer brings and the holds-up line in grey |
| Gate sheet | parts idea, found, challenged, choices, sure, next, heading, outlook, took, rollup; 4 choices (Kill marked Can't be undone, its tap says the mockup sends nothing); Read the whole case opens the reader and Back returns; 4 Records rows |
| Stop card 5 | every part (idea, found, wording, challenged, loose ends, choices, sure, next, heading, outlook, took); 5 answer buttons, a tap says the mockup sends nothing; 3 Records rows; from home and from its row |
| The widget's readiness card | idea, found, choices, sure, next, outlook (Can't say yet), took; 2 buttons; 2 Records rows |
| Needs-you sheets | question (with your own words), pull request (its named checks under Rolled up; a run opens and Back returns to the card), deploy, session: each its card; 7 rows with the short form |
| The list | 13 rows on S-011, 9 shown, 4 rolled up into their reviews; outlook marks on the stop card and the third review; the open gate's row "On plan"; Show brings the rolled rows back, Hide folds them; the third review, the brief's readiness fail and the memo open their cards from their rows |
| About this project | The timeline: idea, found, next, heading, outlook (On plan); operating model: idea, found, next, outlook (example) |
| A quiet project (operating model) | 17 rows, 10 shown with their short form; rolled lines "2 changes", "the form, the rules, the signal to the desk: passed", "1 change: two lessons" |
| Smallest contrast, new text | 4.70 light, 4.86 dark (the Process fault mark); On plan 5.39; the grey holds-up line 6.43; part names, codes and the when line 6.37; everything else higher |
| v49's own checks, run on v51 | every value identical to v50's run, in all 7 runs, except: the gate sheet's title and part names (the decoded card), each sheet's title as the reader's Back label names it, and the map filter "Your decisions" on The timeline counting 9 rows before the cut, not 13 (the 4 commits are rolled up); after it still 3 |
| v50's own checks, run on v51 | identical in all 7 runs except: About this project's part names (the card in place of "Where it stands"), and which stations the map's window holds on a quiet project, since rolled-up commits leave the list (the window still follows the scroll: operating model 2,4 then 4,5,6,14 at 393); with it, which of main's words the map draws in the window |
| Library check.js | errors [] in light and dark; DecodedCard, OutlookMark, ShortCard and RolledUp within their heights; every other card unchanged apart from the README notes |

Screenshots (scratchpad, not in the repository): `v51/` light-393, dark-393 and light-360: home, gate, gate-choices, gate-rolled, stop, stop-wording, stop-choices, stop-outlook, widget, needs, pr, pr-rolled, list, list-rollopen, third-review, summary, brief-fail, list-research, quiet, quiet-summary; light and dark list-marks and list-rolled; the library's cards under `v51/lib/`.

## Open
- **Rethinking's colour** stays neutral, as the owner left it; the library shows soft red beside it. No event in the mockup reads Rethinking, so it shows only in the library.
- **The plain titles of v44 and the glossary disagree**: the list's own titles (and the stop card's record reader) still say "check of the plan"; the card map's glossary says "spec review". Where v51 shows a card's short form it uses the glossary; the other rows keep v44's words. One should give way.
- **Order of the parts**: v51 follows the card map's drawn cards (wording, challenged and loose ends before the choices); the map's list of parts puts the choices second. The drawn order is the one the owner approved by eye.
- **Times**: the card map gives UTC from the records; the mockup shows Chicago time, so the cards here do too. The brief's readiness fail reads 9:50 pm (the card's time) while its row shows the check starting at 9:44 pm.
- **The memo's outlook** is On plan at the mockup's clock (after its source check passed), an example; the card map's reads Can't say yet, written for the memo before its check.
- **Home's rows grew** by the yield line (row 1 by about 3 lines at 393); the open gate's row on the list carries only its outlook mark, so it keeps its height on a small phone.
