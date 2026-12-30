Verdict: FAIL

This is review 1 of 2: S-052 part 1's locked checks, bf394549..1a598c62. One awkward case the plan names has no check, and nobody says so. The rest is careful, and no check asks for something a fair build couldn't give. I read only and ran nothing.

**A hand-back ends my run, so review 2 (S-038's build) hasn't begun. Send me a line and I'll start it.**

## Must fix

**1. The earliest step folded into another step's row** (J1, an awkward case by name).
- **The gap:** no case is named for it, no planted fault tries it, and the README doesn't list it as unchecked. `gapErrs` skips folded-in steps when it works out the earliest, so it would hold such a build only if a sample happens to have the case. Nothing asserts that one does.
- **Scenario:** a pull request merged late holds commits older than every step drawn. A build that takes the oldest `data-event` on the page, folded ones included, puts the line above that pull request instead of the earliest row.
- **Mend:**
  - One case whose setting is asserted: a drawn row holds a folded step older than the earliest row.
  - One planted fault that counts folded steps, seen red.
  - A line in the README on the reading: the earliest is taken among the rows drawn, by each row's own time.

## Lesser points

**2. "None is drawn" with only steps that have no time.** AC1 says the line needs a step of the list's own "with a time". The two "none drawn" cases have no such step at all. `gapErrs` would judge it rightly, but no sample has it. Add it, or list it as unchecked.

**3. Where the new steps come in** (AC2, first bullet). The checks hold that the old steps keep their order, that the line stands above the new earliest step, and that both controls bring the same steps. None holds that a further part's steps land in that part. Older checks may; say which, or compare the order with the sample's own.

**4. The gap line pressed by key, with the list's button far off the screen.** Only the script cases assert that the button is away. One assertion in a key case would do.

**5. The gap of at most 24 px** between the line and what it stands above isn't in the plan or the README. It looks fair, but write it beside the names the Builder keeps to.

## Your questions

**Is any line of AC1 to AC3 without a check?** Only the parts in points 2 and 3. Point 1 is J1's.

| Criterion | Held |
|---|---|
| AC1 | Words, look, place, moving up and going, the button staying, scrolling as today |
| AC2 | Both controls by touch, key and script; the row to 2 px in every picture; the focus; the tall step under the bar; the owner's own focus afterwards |
| AC3 | "Earlier here", the sprint inside the owner's milestone, folding the part and the phase |

**Would a fair build fail one?** I found none.
- The check that no step is lost when a push lands is close to part 2's AC4. By reading, today's fault can't redden it, as the owner's scroll has already ended the settling. If it goes red under load, look there before blaming part 1.
- The three readings in the README agree with the plan.

**Do the four samples rest on inner code?** No. What the Check author read helped them find the samples. What is judged is what the owner sees, and a sample that no longer fits stops with "the setting", not with blame for the build.

| Sample | What it leans on |
|---|---|
| Opened again with the milestone kept open | The page itself: every step drawn stands in 3.1, or the sprint is open |
| Ten newer commits | The page itself: the earliest step is the first of a card with a heading |
| Quiet Model-Lab | The button's own words |
| Half-read list | The page's `data-head` mark, which S-032's and S-049's checks use too |

The breach is said plainly in the README, with the right places to look.

**Are the limits said plainly?**
- **The three that can't be checked:** yes, all three are in the README. "Every part folded" holds up too: with a part folded, today's list fills up with older steps from outside it.
- **"eager":** no. It is only in the second report. Add a line to the README's proof: the check says steps came in too soon, and doesn't name the early load.

## What I'd want to run, once it's free again

1. The new case and its fault.
2. The three files with the right stand-in, once.
3. `nomend` on the press file, to see the script and key cases red myself. The plan asks for that before locking, and I have only the author's word for it.
4. S-035's look and length checks, on the Builder's code.

## Not checked

- Every result in the two reports: the 37 faults, the full green run, and S-035's pair on today's desk.
- Whether today's samples already hold a folded step older than the earliest row. I couldn't tell by reading.

## Still open

- None for the owner.

