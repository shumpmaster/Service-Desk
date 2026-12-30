# S-052's locked checks, part 1: the gap line (AC1 to AC3, J1)

Written by the Check author from specs/S-052.md (frozen 2026-12-30), before any of it was built. Part 2 (AC4, AC5, J2) has
no check here: its checks come after its trials, in files of their own.

## Running them
`node --test tests/acceptance/S-052/` runs each file in a process of its own, one after the other, with one browser at a
time. About five minutes on a quiet machine. A red is run again alone before its cause is named.

## Names the Builder keeps to
- The gap line: `data-k="tl-gap"`, a button. It carries neither `data-k="tl-earlier"` nor `data-earlier`, and stands after
  the list's button in the page. Only one is there.
- Between the line and what it stands above, a card's heading or a step, there are at most 24 px. The plan names no
  figure: this is how the check reads "right above".
- The list's button stays `data-k="tl-earlier"`.
- The step that gets the focus is the element that carries `data-event`, not something inside it. For that it may carry
  `tabindex="-1"`, which is no keyboard stop (S-035's look check counts those).

Steps, parts and the row at the pointer are found as S-049's checks find them (`data-event`, `.tl-lv[data-row]`,
`.is-centre`). Nothing is taken from S-038's page part.

## What each file covers
| File | Criterion | Cases |
|---|---|---|
| s052-gap-line | AC1 | words, look, place and one line only, from the opening until nothing is left out, and in every picture as steps come in; the dark; "Earlier this month"; "Show earlier events" and the "still loading" line; a filter that hides some steps, and one that leaves none; the first step of a card; an older step folded into a later row; a step with no time, and one as the only step drawn; where scrolling up loads; never the row at the pointer, no dot |
| s052-gap-press | AC2, J1 | both controls by touch, key and script, with a step, a heading, a tall step under the bar, or nothing being read; the row within 2 px in every picture; the focus; the same steps from both controls, each in its own part and in order of time; pressed on until nothing is left out; the owner's own Shift+Tab afterwards |
| s052-gap-folds | AC3, J1 | a milestone the owner opened, and its "Earlier here"; the part or the phase folded; a page-opened sprint in an owner-opened milestone; no step of the list's own; an old step's address; two steps at one moment; a push as the line is pressed |

## How the words of the plan are read
Checked by the Definer, the first also by the Critic, on 30 December 2026. None changes the spec.
- **No row being read:** the page stands at Now, or in the plan below it, or no row is near the pointer. The Now line is not
  the row being read, though the code marks it as a row. The focus then goes to the step that stood right under the line,
  and the page stays to 2 px. After the list's button it goes back to that button, at Now too. The check stands at Now and
  in the plan; it has no case with nothing near the pointer.
- **The step itself:** the element with `data-event`. A step folded into another's row carries it too; the one that counts
  is the row at the pointer.
- **The earliest step:** the earliest among the rows drawn, by each row's own time. A step folded into another's row
  doesn't count by itself, however old it is.
- **Two earliest steps at one moment:** the line may stand above either, but there is exactly one. In one part it stands
  above the upper of the two.
- **Pressed by key:** the owner is on the control, so the page is let come to rest there first. What is read then is held.

## What the Check author had seen of the code
Before the samples were chosen the Check author read about 115 lines of src/lib/tl-page.js, where the list picks its rows,
as it stood before the build. The role bars that. The samples below were then found by looking at the page, but what was
read helped to choose them, so look here first for a check that leans on it:
- the page opened again with the owner's milestone kept open, for the page-opened sprint and for "none of its own" (how the
  newest 20 are counted with a part the owner opened, and what is kept from the drawing before);
- the ten newer commits that make the newest 20 begin with one card;
- Model-Lab with nothing waiting, for "Earlier this month";
- the list half read, for "Show earlier events".

## What no check here can say
- VoiceOver itself. A script's press stands in for it; it is tried once on a real iPhone after the deploy (AC2).
- "With every part folded" and no step outside a part: the sample always has steps that belong to no milestone. The same
  rule is checked by a filter that leaves no step, and by a list whose newest steps are all the owner's.
- A day heading: the page draws none in this sample. The check lets one stand between the line and the step.

## The proof
`S052_DESK=right` lays the line and the mended presses over the desk (s052-standin.mjs), and the checks pass. Any name in
`FAULTS` there lays the same with one fault. `S052_DESK=nomend` is the line with the presses as the desk makes them today.
The stand-in is no part of the desk and no design for it.

A step takes the focus by a `tabindex`. One that the desk doesn't draw itself goes at its next drawing, within about a
minute or when a push lands, and the focus goes with it. The fault `focusundrawn` is just that, and only the case of a push
as the line is pressed shows it: AC2's place is read there once the push has landed (J1).

The fault `eager` loads steps before the pointer has reached the line. The check says just that, that steps came in too
soon, or that the line was never passed. It doesn't name an early load as the cause.
