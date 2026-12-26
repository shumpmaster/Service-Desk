Verdict: PASS
Outcome: The build does what S-034's option A promises. A release that is ready for the owner is listed like any other pull request, and its wait counts from when it was last marked ready. I found nothing that must change in the code. I opened no browser, so two browser runs must still be in before the merge: S-025's whole set, and s034-phone.

**Reviewed:** 853bbb54 against c0482b96's code, and the S-001 text edit c2b72aa9. By reading, Node tests, trial faults on a copy, and the real week from GitHub.

## Before the merge
1. **The two browser runs.** Every red in S-025's set must be on L-0126's list.
2. **c2b72aa9 must be in the same pull request.** 853bbb54 doesn't hold it. It matches the plan's S-001 rows and changes nothing else.
3. **The pull request must tell the owner:**
   - notices start at the merge, not at a deploy;
   - until the next production deploy, a tap on one may open the old desk;
   - a pull request closed and reopened keeps its old ready time (L-0212);
   - whether the desk's key can read the ready times is untried, as far as I was told.

## The criteria
| | Result |
|---|---|
| AC1 to AC3 | Pass: 14 of 14 list checks, 6 of 6 notice checks |
| AC4 | Pass: 21 of 21 |
| AC5 | Pass: 4 of 4, and the real week below |
| AC6 | Pass: 4 of 4, the ready-made list's bytes are the same |

## What I tried to refute
- **A time never costs a row.** With openings of up to 800 files and up to 60 pull requests, a cycle never made more than 6 calls. The busiest minute was the same as before the change. On a core screen the other reads go first.
- **Times aren't starved in a busy project.** With about 400 changed files and a changed pull request every minute, the time was asked for every minute. Sixty pull requests all had theirs within about three minutes. One gap is finding 1.
- **One ask while `updated_at` stands, and 15 minutes after a refusal.** Both hold. When I broke either rule, tests went red. A rate limit is also respected: no call for the 30 minutes GitHub asked.
- **S-026's price of 2.** I took it out of the sum, set it to 1, and left it uncounted. The Builder's test went red each time.
- **"Done" and "since you last looked"** still leave out merged releases among the rows made from records (src/lib/board.js:961, src/lib/home.js:379), as L-0213 says.
- **The j24-since helper meets your three conditions.** It leaves out only calls that ask for moves and nothing else. Three tests assert exactly one such call. When I made the moves call also carry the commits read, six tests went red.
- **No file in src/notify changed, and no locked file was edited.** The notices' job runs main's code and uses the changed rule. So from its first run after the merge, any release that is ready, with its agents' verdicts in, gets one notice.

**The weekly sample, on the real week over every project:** 58 waits before, 81 now.
- The 23 new ones are the plan's 22 releases and #630, which became ready later that day. That is why it isn't 80.
- I compared all 23 with GitHub: every ready time is exact, and the end times agree to within a second.
- No other wait was lost. Two changed their start, from the opening to the ready time: Model-Lab #129 and one in the private project. The other pull requests only gained a "Last changed" time.

## What a person sees while a time is missing
- The card is there with its title and buttons, but no "waiting" line. It stands below others of the same importance.
- When the time lands, the line appears and the card may move up once. The desk doesn't keep these times between openings, so this can happen at each opening, usually moments after the rows show.
- **It can happen under a finger.** By reading, nothing holds a card still on home or in Needs you. A press already begun should not open another card's button, but a tap about to land could. Nothing is answered or merged by such a tap. The plan accepts that the row may move. I haven't seen it in a browser; the design review should look.

## Findings, none blocking
1. **Small: no time is asked for while a project's own reads keep failing** (src/lib/scheduler.js, the end of `cycle`). With one question GitHub never gave, a new pull request stayed without a "waiting" line for the 15 minutes I ran on. The project says "Checking" meanwhile, and nothing wrong is shown. An earlier time could also stay out of date that way. The handover's "at most a read or two" should say "once the project can be read".
2. **Small, not seen: GitHub's events could lag its list.** The desk would then keep the opening or an older ready time until the pull request changes again. Asking once more after a minute would close this.
3. **Tiny:** in src/lib/github.js the comment on Actions use now stands above the new S-034 lines instead of `USAGE_COST`.

## The unsteady tests
- **s028-bar:** 1 red of 9 against 1 of 8. No sign that it is worse.
- **s028-panel:** 8 of 8 against 7 of 8. No sign that the final code is worse, but so few runs can't rule it out.
- **The one red "closed by a tap outside":** I found no cause. That check compares pictures before and after. A "waiting" line landing between them could turn it red, and this change adds one such late drawing. That is a guess. If it returns, look at the picture's differences first.

## Other tests
- **tests/desk, whole:** 2,626 tests, 2,622 pass, 4 skipped, none fail.
- **Locked checks without a browser:** S-023, S-024 and s029-join pass. In S-018 and S-020 the same tests fail before and after (177 and 26).

## Not checked
- Anything in a browser, on an iPhone or with VoiceOver, s034-phone among it.
- S-027's and S-028's browser checks, and S-025's set.
- The desk's own key against GitHub, above all in the private project.
- The governance checks, since the commit will move to a new line. They need a run there.

**Open question:** should finding 1 be mended now, or noted for later? I would note it.

I changed nothing in any repository. rv42 is clean at 853bbb54, my copies are deleted, and nothing of mine is running.

