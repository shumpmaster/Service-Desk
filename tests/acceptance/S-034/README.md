# S-034's locked checks: release pull requests wait on the owner

Written by the Check author from specs/S-034.md (frozen 25 December 2026) before any work exists, with the two readings of L-0212 that have a check. Never edited once locked; a new spec supersedes them. No other suite is changed.

**Run:** `node --test tests/acceptance/S-034/` from the repository root, Node 22. One file after another, about 25 seconds. No network and no clones. Only s034-phone.test.mjs opens a browser (about 12 seconds on a right desk).

## What each file holds
| File | Holds |
| --- | --- |
| s034-list.test.mjs | AC1, AC2, AC3 and J1 on the screens: every screen says of #628 what it says of the same pull request on an ordinary branch; its four moments; #611's merge with no verdict; closed, back to draft, a fork, another base branch, the other model; nothing else on the list changes |
| s034-since.test.mjs | AC4 and J2: the last move to ready, never a draft, a draft seen and a draft never seen, pages of events, when it is asked for, refused, half an answer, not in yet |
| s034-notice.test.mjs | AC1 to AC3 on the phone: one notice, by the job's own program as it stands |
| s034-weekly.test.mjs | AC5: the week of 21 December on GitHub's own records of its 42 Service-Desk pull requests |
| s034-ready.test.mjs | AC6: the ready-made list's bytes |
| s034-phone.test.mjs | What a person sees of the two cards and of the release's own row |

Not tests: s034-desk.mjs (the desk's real page and server functions with no browser, on a clock the check moves), s034-github.mjs (GitHub), s034-lib.mjs (#628's moments, and this suite's own reader of a waiting row, since S-020's refuses one with no time), s034-trial.mjs (the proof).

## Red today, green after
"Today" is c0482b96, the code S-034 is built on: main at 21375b97 and the plan's word for a frozen spec (L-0209).

| File | Red today | Green today and after |
| --- | --- | --- |
| list | 11 | 3: nothing else changes; never listed (draft, other branch, closed) and a fork's still listed; the other model |
| since | 19 | 2: never a draft counts from its opening; the core screens keep the opening time |
| notice | 5 | 1: a draft, or one into another branch, sends nothing |
| weekly | 2 | 2: the 20 other pull requests' waits; no draft or other branch, and an ordinary one's two waits |
| ready | 0 | 4: all of AC6 |
| phone | 2 | 0 |
| **All** | **39** | **12** |

## The real records
Read from GitHub on 25 December 2026, about 20:07 UTC, and cut to the fields used.
- **s034-628.json:** #628's record, events, owner's checks, verdict files and changed files at three moments: a draft (13:50 UTC), ready (14:05:26), and its verdict in (14:29:28). The files at the last moment are the ones GitHub lists, all 97; the two earlier lists are made the same way from its commits.
- **s034-week.json:** the 42 Service-Desk pull requests of that week: 22 releases and 20 others.

## The proof
There is no build yet, so `S034_TRIAL` puts a go-between into the checks (s034-trial.mjs). It stands between today's page and server, reads the events by AC4's rules, and tells the page a story in which its old rules give the new answer.
- **`right`:** 50 of the 51 pass. The one that can't is "the core screens keep the opening time": the story changes the opening time itself. It passes on today's code.
- **Wrong desks, each caught:** `opening`, `shown`, `firstmove`, `once`, `often`, `always`, `guess`, `every`, `forgets`, `holds`, `keeps`, `hurries` and `half`; `gap` in the phone file; `twice` and `early` in the notice file; `leaks` in the ready file. WRONG in that file says what each one does.

## What these checks lean on
- tests/desk/helpers.mjs, sandbox-helpers.mjs (`loadSandbox`) and notify-helpers.mjs, as they stand; S-025's, S-027's and S-028's helpers.
- `main(args, { get, log, config, now })` of src/tools/weekly-sample.mjs, and the words that script writes.
- AC6's "before" is the fingerprint of what c0482b96 made of the same records, not a second list made in the same run. Making one would need that commit's code in every checkout, and a short clone lacks it. Neither is weaker: one changed byte turns the check red. But the fingerprints hold for that base alone. If its lists change on purpose before S-034 lands, or by a later plan, they are taken again.

## Not held here
- The price of 2 in S-026's reserve. Held: two requests at most for each ask, and none of them marked as the page's.
- That "Done" and "since you last looked" still leave out merged `item/` ones.
- The rerun of the real week over every project, with the real clones: the Reviewer's.

## What the plan left open, as L-0212 reads it
1. **Refused, and then `updated_at` moves within the 15 minutes:** it waits its 15 minutes. Held.
2. **Closed, then opened again, with no draft between:** the wait goes on from the last move to ready, while the weekly sample starts a new one. A known limit; no check holds it.
3. **The first page answers and the last is refused:** a refused read, so no time shows. Held.
