Verdict: FAIL
Outcome: The screens pass, with nothing looking different in any case tried, but the body's first section leaves out that two promises to the owner are missed, so its words need changing before it goes to him.

I judged dcf64768 against main at 1ed9477d. The code needs no change for me. Once the first section is mended, a look at its text is enough.

## Blocking

**B1. The first section doesn't start with what fell short (AGENTS.md, "Plain English first": "It starts with anything that failed or was skipped").** The owner reads "48 seconds, not 63" as plain good news. Three things he should know first are further down, under Context:
- **It is 48 seconds, not the 41 he was told** when he answered "4A" (L-0183, L-0188). So 60 comes back around 25 January, or 14 January at December's pace. He was told mid-February, or the end of January.
- **Service-Desk's first rows still miss his limit on a weak signal:** 9 seconds, where he set 8. The bodies for S-030 and P-005-pulls gave this miss in bold in their first paragraph.
- **One locked check stays red** until the workflow change is in.

One or two sentences at the start would do. The rest can stay under Context.

## Non-blocking, on the same section

- **What he does after merging isn't said.** Earlier bodies ended with it. L-0187 has the server's time read on the preview next, so if he must approve the preview's deploy, say so.
- **Whether it can be undone isn't said,** and the same rule asks for it. The handover note says the desk's change can be undone, and phones then get the older files.
- **"About 18 on a normal one":** 18.5 was measured. "Under 19" would not round in our favour.

Otherwise it reads plainly. "Nothing changes on your phone from this merge alone", in bold, is right and useful.

## What I saw on the screens

I ran main's desk and this one side by side on the locked checks' sample projects, Model-Lab and Service-Desk. The test browser was lent an opener for the packed file. I used 390 px in light, and 360 and 414 px in dark.

| Case | While checking | Once checked |
| --- | --- | --- |
| The packed file comes | Same | Same words, rows and map |
| It won't open, so today's is asked for | Same. The rows stay, still greyed, and no new words or flash appear | Same |
| No packed file is there, so today's comes (390 px only) | Same | Same |

- **Once checked,** the only pixels that differ are the small turning ring beside "Now".
- **While checking,** the "waiting on you" count climbs at its own pace in every run, on main too.
- **Nothing scrolls sideways,** and there were no page errors.
- **The grey** never went early in any run.

**The "connection is slow" line (items 3 and 4):**

| What stops coming | Main | This change |
| --- | --- | --- |
| The list | Shows at 22 s, gone at 33 s | The same |
| The records | Shows at 22 s, gone at 63 s, back at 79 s | The same |
| Everything | Shows at 17 s and stays | The same |

- **Real slowness is still told.**
- **The false alarm is gone.** The desk's own test for it passes here, and fails when I put main's line back in a copy. I could not bring the false line onto main's screen myself, so the owner has probably rarely seen it, if ever.

**/list-trial at 360 and 390 px, light and dark:** nothing is left of the second section: no heading, rule, gap, button or request for its files. The list trial still runs, and its answer and table fit one screen of 660 px. Its button is 48 px tall.

**Checks run:** the 18 locked checks of the packed file on the page all pass.

## Not checked

- **A real iPhone,** or Service-Desk's real list. The samples are small.
- **The times in the body.** I compared them with L-0188 and did not measure them again.
- **The job, the server and the weekly check,** which are not design.

## Open questions

None for the owner.

I changed nothing in any repository. My copies and pictures are in scratch/dr34 (a625, m625, b625, out625) and can be deleted. The browsers I started are closed.

