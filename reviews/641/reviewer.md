Verdict: PASS
Outcome: At b55132aadc6105e6a59851d3a26b9504f9a7156c the server writes each answer once, each phone keeps the desk's file lists safely, and the plan row being read stays put. Two rows are over their old time limits, about the same as on main, and the owner has accepted both (L-0282). I have no must-fix. Some older test files were still running when I wrote this, and the merge waits for them.

**Reviewed:** 1767cb4a..b55132aa, against specs/S-047.md, S-041 AC2, S-030 and L-0275 to L-0282: the server's answers, the file list each phone keeps, the plan row's mend, the locked checks and the changes to two older ones, the handover notes, the ledger, the timings, the test record and the pull request's text. The code and tests are those of 225809c2; the commits after it change only records.

**Must fix:** none.

**Mended since my first look at 42d87937:**
- Two files in reviews/641/ had names the record check refuses. They are renamed, the security review with not a word changed, and the check passes.
- The test record called S-036/s036-job red on main alike. Its reds came from an old copy of Model-Lab, and the record says so now.
- The first five Model-Lab rounds, the unfinished later openings and each opening of the blocks of five are now filed.

## The two slow rows: accepted by the owner
| First rows, weak signal | Old limit | This build | Main, same day | How it was timed |
|---|---|---|---|---|
| Model-Lab | 6.0 s | 6.12 s | 6.20 s | ten rounds, in turns |
| Operating model | 5.5 s | 5.6 s | 5.7 s | five openings each, not in turns |

- **The owner's answer names both projects,** this merge and later ones: "All recommendations proceed" (L-0282). The question in the ledger is the one that was asked. It takes the place of L-0275's 6.0 s and, for the operating model, of S-036's 5.5 s.
- **From the next build on,** neither row may be slower than the code before it, timed in turns on the same day.
- **An earlier five rounds went the other way for Model-Lab:** 6.12 s here against 6.04 on main, before a5e096f9. The ten rounds followed a rule written before they began, so I go by them. The gap is small beside the spread between openings. The pull request says both.

## S-047: good
- **AC1, each answer written once:** the byte count is put at the end of the bytes that were counted. Every field, its order and the headers are as before. Refusals go the old way, and the sign-in still comes first.
- **AC2, the kept file list:**
  - Nothing is drawn from it until this opening's board check names the same commit.
  - If main has moved, the new list is used, and no card shows as withdrawn just now.
  - GitHub's "truncated" mark is kept. A damaged or late list counts as none.
- **AC2, no room on the phone:** the lists go, and the page's records are always saved once more. I had found two rare cases where that save could be missed. b2f2697c mends both, with a test for each.
- **AC2, the desk before this one** can open the store. It is the same database, still at version 1.
- **AC3, processor time:** four measurings gave 16, 16, 16 and 17 fewer calls over 10 ms, against the 12 asked. Service-Desk's board check with an unchanged list takes at most 1.9 ms, against 5. One of the four, on a busy machine, had one kind of records call 3.3 ms slower. The other three didn't.
- **AC4** waits for the owner's Metrics pictures, after the preview has it.
- **AC5, the other rows, all within their limits:**

| Row, this build | First rows | Whole list | Grey gone |
|---|---|---|---|
| Service-Desk, weak (limits 7 / 12 / 60 s) | 6.9 | 8.8 | 42.0 |
| Service-Desk, normal (3.5 / 4 / 20 s) | 2.1 | 3.9 | 18.4 |
| Model-Lab, normal (3.5 / – / 20 s) | 2.6 | – | 9.3 |
| Operating model, normal (3.5 / – / 20 s) | 2.4 | – | 9.2 |

  - Service-Desk was timed in eight rounds in turns with main, and is no slower by the rule set beforehand. An earlier block of five, not in turns, had shown 7.1 s and 4.2 s, over two limits. The turns don't bear that out.
  - The last two rows were timed on this build only.

**a5e096f9, the kept list looked for later:** right. The page's own kept records are taken in before the lists are unpacked. The board check still waits for the list, at most half a second.

## The plan row's mend (c5f9e35f, S-041 AC2): good
The row being read in the plan stays where it is when a newer read takes one above it away. If that row goes itself, the nearest one that still stands holds the place. L-0279 records what is left for later.

## The older locked checks: good, and allowed by L-0280
- **S-041's page check** holds the row at the pointer, frame by frame, and has two new cases in mid-plan. It no longer holds Now at the page's end, where Now rightly moves out of sight.
- **S-030's wait for the map** gives up only after both 15 seconds and 40 looks. A map that never settles still fails, and a test shows that. Only one check asks to move on from the plan's map (4e7289b4), so no row is skipped in silence.

## The reds in the saved runs
| File | Red | What I found |
|---|---|---|
| S-018/d3-j9-device-log | 8 of 8 | the same on main, run by me |
| S-025/s025-github | 1 of 10 | the same on main, run by me; by its own words it waits for the experiment E3, which hasn't run |
| S-036/s036-job | 5 of 7 | not a fault: it was given a copy of Model-Lab from 22 December. With Model-Lab's job of today it passes 7 of 7 |
| S-027/s027-jumps | once, 3 cases | "waited 12 s", on home; then 15 of 15 three times here and three times on main, in turns. Most likely the busy machine, but not proven |

## Not blocking
1. **Signing out clears nothing a phone keeps,** the file names of private projects included. It was so before for the page's records. The handover and the pull request both say it.
2. **A project taken off the desk** leaves its list on the phone until room runs out.
3. **After going back to the older desk,** a full phone can't save the page's records until the site's data is cleared. The handover says so.
4. **The steps for the owner's Metrics pictures** must include what AC4 asks: the last 24 hours, pictured on two days, the first at least 24 hours after the deploy, and home and all three pages opened once in a private window.

## Security
The security review was of d482824d: PASS. The two later commits don't need its author again. b2f2697c changes only when a phone deletes its own lists and saves again. a5e096f9 only moves one local read to a later moment. Neither adds data, an address, a request, a key or anything drawn.

## What I ran
| Commit | Checks | Result |
|---|---|---|
| b55132aa | The repository's record checks; frozen plans unchanged; the pull request's text check | pass |
| 225809c2 | The page joined again, against src/joined.json | same |
| 225809c2 | tests/desk/s047-kept-list 9, s047-room 8, s036-job 7 (with Model-Lab's job of today) | pass |
| 79e107ce, before a5e096f9 | s047-answers 10, s047-kept 12, s047-time 1, s041-order 4, s027-unfinished 8, desk s041-end 6 and s032-head 22 | pass |

**From the saved runs of others at 225809c2, read and not run by me:** tests/desk whole, 2,756 passed, 0 failed, 4 skipped; S-047's locked checks, 31 of 31; and the S-025 to S-041 files listed in _tests.md, all green but for the reds above. The counts in _tests.md match the saved outputs.

**Still running when I wrote this:** s036-look, the S-032 files, the S-033 files without s033d-steady, the S-039 files, and the rest of S-030's and S-031's. Of these, s030-switches, s030-merges and s030-lanes had ended, all green. The files S-047 asks for first had already been run.

**Not run by me:** any browser file, the whole desk suite, any timing, a real iPhone.

**The pull request's text** opens with a plain "What this means for you", passes the repository's text check, and says plainly what falls short. I found nothing untrue in what it tells the owner.

**The reviewer's charter** (OPERATING_MODEL v2.5.1 §12) asks for a verdict, evidence for each item, and open questions. The text is in the operating model's repository, not in this one.

## What it waits on
- The files still running, green and added to _tests.md. A red one must be looked into before the merge.
- GitHub's own checks on the final commit, green.

**Open questions:** none.
