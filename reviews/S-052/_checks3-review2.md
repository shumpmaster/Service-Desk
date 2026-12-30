Verdict: PASS

S-052 part 1's checks, round 2: 1a598c62..d867bfb0. All five points are met, and both corrections are sound. My runs and browser are stopped: at 09:36 UTC nothing of mine was running, and my copy is removed. Your "quiet now" cut my last run short; it is named below.

## Must fix

None.

## Your question: a push as the line is pressed

The corrected case asks that the focus is right in at least one picture. I ran it with four stand-ins. The third is a fault I added in my own copy: it sets the focus, then drops it by itself after 350 ms, with no push involved.

| Stand-in | The push case | The other presses |
|---|---|---|
| Right | green | – |
| Never sets the focus (`focusbody`) | **red** | red in "steps at one moment", the one other press I ran it on |
| Sets it, then loses it by itself (mine) | green | **all 16 single presses red**, and three more cases |
| Presses as today (`nomend`) | **red** | 14 of 16 red |

- **A build that never sets the focus** is caught in the push case itself.
- **A build that sets it and loses it by its own redraw** isn't caught there, but every other press catches it, because those read the focus once the page is at rest.
- **What still gets through:** a build that loses the focus only when a push comes at the same moment. That is the question the README leaves open, so I don't count it as a fault of the check.
- **The easier rule can't be met by chance.** Before the press, the focus isn't on the wanted step, and `focusbody` stayed red.

## The other correction: only steps with no time drawn

- It is green with the right stand-in.
- `always`, `timeless` and `folded` are each red in it. The first two say what is wrong: "a gap line stands … though the list draws none of its own steps with a time".
- The setting is checked: the case fails if a step with a time is still drawn, or if no step is. So it can't pass on an empty list.

## Your five points

1. **An older step folded into a later row:** met. The case is green when right. With `folded` it is red with the right words: the line stands above 3.2.26, not the earliest step, 3.2.19. The README has its line.
2. **Only steps with no time drawn:** met, as above.
3. **Where new steps land:** met. Every press now checks each step's part and its order in time. With `astray`, 14 of 16 single presses are red, and they name the step and both parts. The other two are the presses with a heading right above the line. I take it that the fault finds no second new step in a part to move there, but I didn't check.
4. **A key press with the list's button off the screen:** met, and the setting is checked.
5. **The 24 px and `eager`:** both are now in the README.

## Lesser, none holds up the lock

- **Add my fault to `FAULTS`** ("sets the focus, then loses it by itself"). No fault there covers it today. In my copy it ended the hold after 350 ms and dropped the focus.
- **The push case could be stricter** at little cost: ask that the focus is still right in the last picture before the pushed step is drawn. Then it would catch my fault too.

## To decide, not the check author's

The focus after a push has landed. AC2 doesn't speak of it, and I agree with leaving it unchecked here. A keyboard or VoiceOver user would lose their place, so it is worth a line in part 2's plan.

## What I ran

On a machine with a load of about 5 to 8, one browser at a time, in my own copy of d867bfb0:
- the two new cases with `right` and `folded`, and the no-time case with `always` and `timeless`;
- the press file with `nomend`, `astray` and my fault;
- the folds file, but for perhaps one or two cases my filter left out, with `right`, `focusbody`, `nomend` and my fault;
- the whole line file with `right`: 12 passed, none failed.

`nomend` on the press file: every press of the gap line is red. The list's button is red in its five script cases, and green by touch and key, as the author says.

## Not checked

- **The press file with `right`:** "quiet now" stopped it. The author has it green. I'd run it once when it's free again; I don't need it for this verdict.
- The page-opened sprint case in the folds file, which I didn't see in my output.
- The other faults since these changes. The author reran only two of them.
- S-035's look and length checks on the Builder's code.

I changed nothing outside my own copy.

