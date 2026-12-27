Verdict: PASS
Outcome: The code is ready to merge once the test runs named below end green. S-039's changed check promises more than before, and its proof is sound. **S-025's runner has not finished:** its 68 reds so far use up every name on L-0126's list, so one more red would block the merge.

Reviewed: pull request #636 at 94195b74 against origin/main (5fe7eab9), read against the frozen plans S-039 and S-040, L-0126, L-0248, L-0251 and L-0258. It holds S-039, S-040, the frozen plans S-038, S-040 and S-041, records and the design card. Since c1febc63 only four files in tests/acceptance/S-039 have changed, so runs of the other tests on c1febc63 count for this commit. No browser of mine.

## What it still waits on
As of 16:12 UTC. This PASS stands only if all of these end green, or red only by L-0126's list.

| Run | Shown so far | Still to come |
| --- | --- | --- |
| S-025's runner, c1febc63 | 565 of 580 tests, 68 red. I matched each by name to L-0126's list | The last 15 tests. **Any red among them is off the list** |
| S-039's ten files, 94195b74 | s039-after-moves green | The other nine, s039-after first of all |
| S-040, c1febc63 | Both files green | None |
| S-034, c1febc63 | All six files green | None |
| S-035, c1febc63 | Six files green | s035-use |
| S-033, S-032, S-031, S-030, S-029, S-027, S-028 | Nothing yet | All their files |
| GitHub's own checks, 94195b74 | `pr-body` green | `build` and `governance`, which were running |

- **`governance` needs the verdict files** of the Reviewer, the Design reviewer and the owner, so expect it red until they're filed.
- **s028-bar and s028-home** went red once each for the Builder, then green 3 of 3. Neither red is S-040's. If one goes red again, run it on origin/main before calling it load.

## S-039's changed check (df0309ef)
**The old red was the check's fault.** s039-after failed once with "its grey went 10 ms before the list was built". The page puts the new list in and redraws in one go. The check's mark was stamped after that drawing, with only 5 ms of room.

**It promises more than before:**
- **Before:** the first drawing without grey could come no more than 5 ms before the mark.
- **Now:** in every drawing without grey after the push's grey began, the page has been handed every list it asked for, and the push's own step is on it. No clock is compared, and there is no room in ms.
- **Kept:** one grey for one push, the grey must end, and the list must take at least 1.4 s to build.
- **Can it pass by looking at nothing?** No. A grey that never ends is red, so there is always a drawing to judge.
- **The count is taken at the right moment:** each list is counted as it arrives, before the page's own code hears of it.

**The proof is sound.** By the Check author's runs, the built page is green twice and both planted faults are red for the right reason:
- `early`, the grey gone while the list is being built: "1 of its 2 lists still to come".
- `soon`, gone one drawing too early: the old steps are on the page, and not the push's.

I checked that both faults fit this commit's page code, and that the planting stops with an error if that code changes.

**One harmless edge:** a second rebuild later in the same part of the check could turn a right page red. It can't hide a fault.

This closes the first half of limit 4 in my S-039 review: a grey that ends too soon after a push to main is now held by a locked check. "Pull requests not read yet" is still held only by a desk test.

## The code
- **S-039:** a page opened from a ready-made list greys once for each push, and the mark on the row being read stays through each redraw. In my random runs in memory, no rebuild without grey changed the list.
- **S-040:** one line decides which screens have no bar. I looked for the bar on home for a moment, a step found while the desk is hidden, focus after closing, a reload with the panel open, and "1 new" carried to a project. I found no fault.
- **The two together:** a push while home is on screen, then the project opened, gives grey first and then the new step. I tried it in memory.
- **Older locked tests:** seven of the eight approved files changed, and what they checked is still checked.
- **"J2: the head is read from the pieces…"** is an unsteady desk test, red in 2 of my 10 runs. This pull request changes neither the test nor the code it reads.

## The pull request's text
**The three lines I asked for are put right,** and the scrolled-down line is in. The first paragraph opens with what falls short. I found no untrue line. GitHub holds the same text. Four task boxes are still open; tick each as it's done, or the text's check goes red once this is no longer a draft.

## Known limits
- **A push can go unseen for up to about a minute.** Where the read of the branches finds main first, the page greys at the next check of main (L-0248).
- **A page opened without a ready-made list can still grey twice for one push,** as before.
- **"Can't read since" comes about 30 seconds later** on a page opened from a ready-made list: 60 s against 30 s, by the Builder's measurement. The plan allows 35 s more.
- **A merged branch that is deleted** greys nothing (L-0248).
- **On home** a new step shows only in the numbers, and scrolled down the list is no longer one tap away (L-0251).

## What I ran, and what I didn't
- **At 94195b74:** the surface guard, OK over 62 commits, and the check of the pull request's text, which passes as a draft.
- **At c1febc63:** the build check and 31 of 31 nearby desk tests. All governance checks passed but `record_checks merges`, which is red on a local copy because of how it reads the main line. The last pull request's commits give the same red here.
- **Not run by me:** any browser test, the whole desk suite, an iPhone, or VoiceOver. Those results are the lanes' and the Builder's.
- **Not read line by line:** S-038's trial papers. The desk runs none of them.

## Open questions
None.

