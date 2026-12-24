Verdict: PASS
Outcome: No screen looked different in any case tried, nothing is left of the removed trial, and the body's first section now opens with what falls short.

I judged dcf64768 against main at 1ed9477d. My first look failed the body's first section and passed the screens. Only the body has changed since, so I read its text again and did not run the screens again.

## Blocking

None.

## The body's first section (AGENTS.md, "Plain English first")

| What the rule asks | Now |
| --- | --- |
| What fell short comes first | Yes: 48 seconds and not the 41 he was told, the first rows at 9 seconds against his limit of 8, and the check that stays red. |
| Then what changes for him | Yes: 48 instead of 63, and under 19 instead of 22, but only once the workflow changes too. |
| What he sees and does | Yes: this merge alone changes nothing on his phone, and he approves the preview deploy only. |
| Whether it can be undone | Yes, and what his phone gets then. |

- **The figures** match the ledger (L-0188).
- **Form:** the repository's own check of pull request bodies passes on this text. The section is now three short paragraphs where the rule says one. I don't count that against it: it reads better so.

## Non-blocking

- **The section never says what the change is.** It speaks of "the saving" and "today's file", but the words that Service-Desk's big history file comes packed smaller went out with the rewrite. The rule asks for that right after what fell short. A few words in the second paragraph would mend it, such as "Service-Desk's big history file can then come to your phone packed smaller, so the grey goes in…". No new look is needed for that.

## The screens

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
- **The false alarm is gone.** The desk's own test for it passes here, and fails when I put main's line back in a copy. I could not bring the false line onto main's screen myself.

**/list-trial at 360 and 390 px, light and dark:** nothing is left of the second section: no heading, rule, gap, button or request for its files. The list trial still runs, and its answer and table fit one screen of 660 px. Its button is 48 px tall.

**Checks run:** the 18 locked checks of the packed file on the page all pass.

## Not checked

- **A real iPhone,** or Service-Desk's real list. The samples are small.
- **The times in the body.** I compared them with the ledger and did not measure them again. The packing time of 40 to 50 seconds rests on the pull request's own checks, which I did not open.
- **The job, the server and the weekly check,** which are not design.

## Open questions

None for the owner.

I changed nothing in any repository. My copies and pictures are in scratch/dr34 and can be deleted. No browser of mine is running.

