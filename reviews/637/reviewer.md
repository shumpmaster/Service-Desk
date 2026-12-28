Verdict: PASS
Outcome: The code of S-036 with S-037 does what the two plans ask, and I have no must-fix. One speed limit is missed: Model-Lab's first rows on a weak signal take 6.0 seconds against 5.5. The owner accepted that for this build alone (L-0264, "Yes a is approved"); the limit stays 5.5 for every later build.

**Reviewed:** the whole change at 5df1ed3e, the head of orch/P-005-gaps, over main 8a94ebbd, and the pull request's text. `src/` is the same as at bff2a76b. Since my last round (4b06cc22) only L-0264, the digests and the review files are new.

**Must fix:** none.

## The times (S-036 AC8, S-037 AC1)
All are medians of five, in seconds: first rows / whole list / grey, with the mended tool. I read them in the logs and did not time anything myself.

| Row | Limits | This change | Today's desk |
|---|---|---|---|
| Service-Desk, normal | 3.5 / 4 / 20 | 2.0 / 3.8 / 17.3 | 1.7 / 3.2 / 15.6 |
| Service-Desk, weak | 7 / 12 / 60 | 6.8 / 8.8 / 42.1 | 6.3 / 11.0 / 41.9 |
| Model-Lab, normal | 3.5 / – / 20 | 2.7 / – / 9.5 | not timed |
| **Model-Lab, weak** | 5.5 / – / 40 | **6.0** / – / 21.5 | **5.6** / – / 20.9 |
| Operating model, normal | 3.5 / – / 20 | 2.4 / – / 8.9 | not timed |
| Operating model, weak | 5.5 / – / 40 | 5.5 / – / 19.8 | not timed |

- **On the rows timed on both, this change is a little slower than today's desk,** but for Service-Desk's whole list on weak, which comes 2.2 seconds sooner.
- **Too close to call:** the operating model's first rows on weak (5.5 of 5.5), and Service-Desk's whole list on normal (3.8 of 4) and first rows on weak (6.8 of 7).
- **The measuring tool was changed after the first times missed,** and more rows missed before. I reviewed each change (_reviewer-tool-1.md, _reviewer-tool-2.md, _reviewer-round4.md). They take out trips no phone makes and add the unpacking every phone does.
- **No real iPhone has been timed.** The owner looks at Model-Lab on theirs after the preview's deploy (L-0264).
- **Not done:** the same day's figures beside the freeze's, which AC8 also asks for.

## The code
- **My earlier rounds stand:** the portfolio's waiting steps, the checks' lines, requests that hang, the server's way out and the single grey after a push.
- **The list job:** when the list fails, only the small file goes up, nothing is cleared, and the run is red. Its first half may now also read checks, statuses, deploys and runs. Its rights to write are unchanged, and that half runs no project code.
- **It starts hourly in the two public projects.** The operating model keeps no clock: its file comes with a push, a failed check or a start by hand.
- **Until DESK_COMMIT names the new code,** each run warns that no small file was made. That is expected.
- **The older tests are as the owner approved** (L-0261, L-0262). A wrong row, a missing row or one request too many still fails.

## Not blocking
1. A question filed again under the same name opens at its first filing. The portfolio has none today.
2. A pull request opened and merged within the few seconds before its checks exist could settle as "none".
3. While the list keeps failing, small files pile up, about 24 a day in the public projects. The next good run clears them.
4. If putting the list up fails, the small file isn't put up in that run either. That was so before.
5. The six new cases for a failed list aren't in the repository.
6. A read stops after about 2,000 changed pull requests, far from today's numbers.
7. s030-names failed once on contrast at fb0bbd57 and passed three times at bff2a76b. The cause isn't known.
8. Flipping through all three projects' pages all day leaves 949 free Cloudflare requests of 10,000. Today's desk is already near 8,975 counted that way. I judge that this breaks no limit, since it is a harsher day than the plan's own count. The figures are the Builder's.

## What I ran
| Commit | Checks | Result |
|---|---|---|
| 5df1ed3e | Ledger, digest, frozen plans, freeze order, scope, surface guard, form of the verdict files | pass |
| 5df1ed3e | The pull request's text, as a draft | pass; it opens with "What this means for you" and states the miss first |
| 4b06cc22 | The measuring tool's own checks 9, s036-job 7 | pass |
| f19c7bb2 and before | Build check, public copies, and the desk's and the locked checks named in my earlier rounds | pass |

**One record check is red on the branch by itself:** `record_checks merges` names the commits that aren't yet inside a pull request's merge. I expect GitHub's own run, on a test merge, to pass. It must be seen green there.

**Not run by me:** any browser file, any timing, and S-025's long file. What others ran is in _tests.md. Most older browser files ran on 7d6d9c89, not on the last code. I am told that s037-page passed 6 of 6 twice at 4b06cc22; I haven't seen its log.

**Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md isn't in this repository. The operating model's copy of its §12 is a starter kit, so I used its rules: one writer for each path, frozen plans, required verdicts, no squash.

## What it still waits on
- **GitHub's own checks** on the pull request, all green.
- **The owner's verdict,** which also covers the list job (L-0260) and the two small package files for the tests.
- **After the merge, in this order:** the three list-job changes; version 2 lists standing in all three projects; the preview's deploy, never production; then the processor chart (L-0263) and the look at Model-Lab on the iPhone (L-0264).

**Open questions:** none.
