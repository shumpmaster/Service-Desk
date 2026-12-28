Verdict: FAIL
Outcome: One point stops this, and it is the owner's to decide. With the mended measuring tool, Model-Lab's first rows on a weak signal take 6.0 seconds, and S-036 AC8 allows 5.5. AC8 lets nothing go to the owner for merging while a row misses. The code has no must-fix. Once the owner's word on this miss is in the ledger, this verdict can change without new code.

**Reviewed:** the whole change at 4b06cc22, the head of orch/P-005-gaps, over main 8a94ebbd. Its `src/` is the same as at bff2a76b. New since my last verdict (f19c7bb2) are three older tests, the measuring tool, and L-0262 and L-0263.

## Must be settled: AC8's times
All are medians of five, in seconds: first rows / whole list / grey. I read them in the logs and did not time anything myself.

| Row | Limits | This change | Today's desk |
|---|---|---|---|
| Service-Desk, normal | 3.5 / 4 / 20 | 2.0 / 3.8 / 17.3 | 1.7 / 3.2 / 15.6 |
| Service-Desk, weak | 7 / 12 / 60 | 6.8 / 8.8 / 42.1 | 6.3 / 11.0 / 41.9 |
| Model-Lab, normal | 3.5 / – / 20 | 2.7 / – / 9.5 | not timed |
| **Model-Lab, weak** | 5.5 / – / 40 | **6.0** / – / 21.5 | **5.6** / – / 20.9 |
| Operating model, normal | 3.5 / – / 20 | 2.4 / – / 8.9 | not timed |
| Operating model, weak | 5.5 / – / 40 | 5.5 / – / 19.8 | not timed |

- **The miss is steady:** all five openings took 6.0. Today's desk misses the same limit, by less.
- **AC8's extra room in Service-Desk is there:** 17.3 of 18, and on weak 8.8 of 11 and 42.1 of 52.
- **On the three rows timed on both, this change is slower than today's desk,** but for one figure: Service-Desk's whole list on weak comes 2.2 seconds sooner.
- **Too close to call:** the operating model's first rows on weak (5.5 of 5.5), and Service-Desk's whole list on normal (3.8 of 4) and first rows on weak (6.8 of 7).
- **The measuring tool was changed after the first times missed.** With the tool before its last change, three rows missed: Service-Desk's whole list on normal (4.8 of 4), its first rows on weak (7.4 of 7) and Model-Lab's on weak (6.2 of 5.5). I reviewed each change. They take out work that no phone does, and add the unpacking that every phone does.
- **Part of the miss may still be the tool.** At most 0.74 seconds of its own trips fall before Model-Lab's first rows on weak. A trip isn't always a wait, so nothing may be taken off for it.
- **No real iPhone has been timed.**
- **Not done:** AC8 also asks for the same day's figures beside the freeze's. The Builder says they weren't measured.

**What settles it:** a ledger entry with the owner's own word that names S-036 AC8, this row, 6.0 against 5.5, and today's 5.6, and that lets the change be merged all the same. The other way is a mend that brings the row to 5.5 or less.

## The code
- **No must-fix.** My earlier rounds stand: the portfolio's waiting steps, the checks' lines, requests that hang, the list job, the server's way out and the single grey after a push.
- **The three older tests are as the owner approved** (L-0261, L-0262):
  - s035-cards lets one row's words differ, and only where the records show no session at work.
  - s025-reads now counts the library's files, since the page makes a step from each. The limit for each file is the same.
  - s027-jumps waits up to 60 seconds, not 20, for the list. A wrong row, or none, still fails.

## Not blocking
1. A question filed again under the same name opens at its first filing. The portfolio has none today.
2. A pull request opened and merged within the few seconds before its checks exist could settle as "none".
3. While the list keeps failing, small files pile up, about 24 a day in the public projects. The next good run clears them.
4. If putting the list up fails, the small file isn't put up in that run either. That was so before.
5. The six new cases for a failed list aren't in the repository.
6. A read stops after about 2,000 changed pull requests, far from today's numbers.
7. s030-names failed once on contrast (3.08 against 4.5) at fb0bbd57 and passed three times at bff2a76b. The Builder doesn't know why.
8. Flipping through all three projects' pages all day leaves 949 free Cloudflare requests of 10,000. I judged earlier that this breaks no limit, since it is a harsher day than the plan's own count. The figures are the Builder's.

## What I ran
| Commit | Checks | Result |
|---|---|---|
| 4b06cc22 | Ledger, digest, frozen plans, freeze order, facts, scope, surface guard | pass |
| 4b06cc22 | The measuring tool's own checks 9, s036-job 7 | pass |
| f19c7bb2 and before | Build check, public copies, and the desk's and the locked checks named in my earlier rounds | pass |

**One record check is red on the branch by itself:** `record_checks merges` names the 15 commits that aren't yet inside a pull request's merge. I expect GitHub's own run, which checks a test merge, to pass. It must be seen green there.

**Not run by me:** any browser file, any timing, and S-025's long file. In the logs I read:
- The browser files are green, apart from reds the Builder lists. He found those on today's desk too, or they were green when run again.
- S-025's reads pass 20 of 21 with the approved change. The one left is the known AC61 census.
- Most browser files ran on 7d6d9c89, not on the last code.

**Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md isn't in this repository. The operating model's copy of its §12 is a starter kit, so I used its rules: one writer for each path, frozen plans, required verdicts, no squash.

## What it still waits on
- **The owner's word on AC8,** as above, then this verdict again.
- **The pull request's text,** which must state the miss, today's figures and the change of tool.
- **The owner's verdict,** which also covers the list job (L-0260).
- **After the merge:** the three list-job changes, version 2 lists standing in all three projects, then the preview, then the processor chart (L-0263).

**Open questions:** does the owner accept Model-Lab's 6.0 seconds against 5.5?
