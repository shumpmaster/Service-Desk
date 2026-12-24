Verdict: PASS
Outcome: Phones that can open the smaller history file will ask for it. Nothing on the desk changes until a project's own job makes one.

**What this covers:** pull request #625 as a whole, at dcf64768 over main 1ed9477d. That is the code I passed at ce7629ac, one line in the operating notes, the locked checks at d121836e, L-0185 to L-0188, and the pull request's text. My code verdict (reviews/S-033/_part2-code-round1.md) stands: nothing in src/ or tests/desk/ has changed since.

**Blocking findings:** none. **This PASS counts on the locked runs still under way.** When I last looked, ten files had finished with no failure: six of S-033's and four of S-027's. Seven of S-027's were still to come: now, place, pulls, unfinished, grey, limits and refuse.

## The text's figures against the logs
| The text says | The logs say |
|---|---|
| Grey on weak: about 48 seconds, not 63 | 48.3 and 63.3 |
| Grey on normal: about 18, not 22 | 18.5 and 22.0 |
| First rows on weak: 9 seconds, limit 8, as today | 9.0, and 8.9 with main's desk |
| 4.0 MB instead of 7.1 | 4.00 and 7.07 on main 1ed9477d, my own run; the timed openings used 3.90 and 6.91, from this morning's main |
| Packing takes 38 seconds | 37.8 in one build; **47.9 in this pull request's own build** |

The other two projects are inside every limit, as L-0188 says. Its figures are medians of five openings with the smaller file and three with main's desk.

**The dates in L-0188 are right by the plan's own growth** (specs/S-033.md:107). There are 11.7 seconds to spare. At 0.37 a day that lasts to about 25 January, and at 0.55 a day to 14 January. Main's file is already 0.1 MB larger than the one timed, so the real days may come a day or two sooner.

## What held
- **Nothing changes on a phone by itself.** No workflow file is in this pull request, and each project's job still names the old desk commit, which can't pack. The page asks for the smaller file and gets today's in the same answer.
- **The tests taken away belong only to the trial.** They are packed-file-trial.test.mjs and its sample maker. Every one of its seven tests was about the trial's page, and nothing left in src/ or tests/ names them. The list trial and its tests stay.
- **The steadied checks ask no less.** The records now really arrive in pieces, so a page that ends its grey too early still fails. The false red I found is gone at its cause.
- **The new line in the notes** matches what the revised job change says when the packed file can't be put up. That change now lets the set go up without it, which settles my earlier point 2.
- **GitHub's checks:** the build passes (2,561 tests, 4 skipped, none failed), and so does the join. The governance check fails on one thing only: this pull request's reviews aren't filed yet.
- **The text** opens with a plain "What this means for you", and each point names its source.

## Two things the owner's verdict accepts
1. **First rows on a weak signal still miss the limit of 8 seconds,** at 9. S-033's AC2 keeps that limit, and its stop rule names S-027's times. This change neither causes nor mends it, and the text says so plainly.
2. **The order of the last steps differs from the approved plan.** The plan had the server's time for a real packed file read before any workflow change came to the owner. L-0187 explains why that can't be done: no job makes such a file yet. The text gives the new order, but not that it is a change.

## Worth mending in the text, not blocking
- Say "This changes the plan's order" where the order is told.
- Say "about 40 to 50 seconds" for the packing, not 38.
- Say that the times come from a test browser with a stand-in opener, and that no iPhone has opened the real file yet.
- "About 18" rounds 18.5 the kind way; "about 18.5" is fairer.

## What I ran
- The three revised job changes, against the locked job checks: 6 of 6 for each project. Without the change s033d-job is red, as the text says.
- s033d-server (13) and ready-packed (10): all pass.
- The ownership check: OK, 15 commits checked, 4 merges skipped.

These ran in a scratch copy, now deleted. I started no browser, as the locked runs were using one.

## What I did not check
- The measuring itself. I read its logs, but the copy it ran on is gone, so I could not confirm its code. The logs show the packed file arriving.
- A real iPhone, the preview, and the server's processor time.

## Open questions
None.

