# S-052's locked checks, part 1: the gap line (AC1 to AC3, J1)

Written by the Check author from specs/S-052.md (frozen 2026-12-30), before any of it was built. Part 2 (AC4, AC5, J2) has
no check here: its checks come after its trials, in files of their own.

## Running them
`node --test tests/acceptance/S-052/` runs each file in a process of its own, one after the other, with one browser at a
time. About six minutes on a quiet machine. A red is run again alone before its cause is named.

## Names the Builder keeps to
- The gap line: `data-k="tl-gap"`, a button. It carries neither `data-k="tl-earlier"` nor `data-earlier`, and stands after
  the list's button in the page. Only one is there.
- The list's button stays `data-k="tl-earlier"`.
- The step that gets the focus is the element that carries `data-event`, not something inside it. For that it may carry
  `tabindex="-1"`, which is no keyboard stop (S-035's look check counts those).

Steps, parts and the row at the pointer are found as S-049's checks find them (`data-event`, `.tl-lv[data-row]`,
`.is-centre`). Nothing is taken from S-038's page part.

## What each file covers
| File | Criterion | Cases |
|---|---|---|
| s052-gap-line | AC1 | words, look, place and one line only, from the opening until nothing is left out, and in every picture as steps come in; the dark; "Earlier this month"; "Show earlier events" and the "still loading" line; a filter that hides some steps, and one that leaves none; the first step of a card; a step with no time; where scrolling up loads; never the row at the pointer, no dot |
| s052-gap-press | AC2, J1 | both controls by touch, key and script, with a step, a heading, a tall step under the bar, or nothing being read; the row within 2 px in every picture; the focus; the same steps from both controls; pressed on until nothing is left out; the owner's own Shift+Tab afterwards |
| s052-gap-folds | AC3, J1 | a milestone the owner opened, and its "Earlier here"; the part or the phase folded; a page-opened sprint in an owner-opened milestone; no step of the list's own; an old step's address; two steps at one moment; a push as the line is pressed |

## How the words of the plan are read
- **No row being read:** the page stands at Now. The focus then goes to the step right under the line, and Now stays put.
- **Two steps at the same moment** are both the earliest. In one part the line stands above the upper one; in two parts it
  may stand above either.
- **Pressed by key:** the owner is on the control, so the page is let come to rest there first. What is read then is held.

## What no check here can say
- VoiceOver itself. A script's press stands in for it; it is tried once on a real iPhone after the deploy (AC2).
- "With every part folded" and no step outside a part: the sample always has steps that belong to no milestone. The same
  rule is checked by a filter that leaves no step, and by a list whose newest steps are all the owner's.
- A day heading: the page draws none in this sample. The check lets one stand between the line and the step.

## The proof
`S052_DESK=right` lays the line and the mended presses over the desk (s052-standin.mjs), and the checks pass. Any name in
`FAULTS` there lays the same with one fault. `S052_DESK=nomend` is the line with the presses as the desk makes them today.
The stand-in is no part of the desk and no design for it.
