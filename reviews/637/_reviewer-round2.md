Verdict: FAIL

Outcome: round 2, 7d6d9c89..c88e2af4 only. One must-fix, a one-word fault in point 1: every pull request merged after the small file was made loses its checks line. Points 2, 3 and 5 are good.

## Must-fix
**1. A merged pull request's line never shows while the file still marks it as open** (src/lib/tl-checks.js, `placeChecks`, and its public copy).
- **Cause:** the new rule asks for `e.word === 'Merged'`. The list's real steps have no `word`; the reader stores it as `state_word` (src/lib/eventbase.js:40, src/lib/events.js:199). So the test is always false.
- **Scenario:** a pull request passes its checks and the small file says so. You merge it with an ordinary merge commit, whose newest commit is the one that was checked. "Checks passed" disappears from its row, and a "Checks failed" line would too. It stays away until the phone gets the next file: about 10 minutes after the merge at best, and longer when that file is late. This happens on every merge.
- **Shown:** I built the step with the real reader. With the open mark no line came out. With the same line in the old five-field form, "Checks passed" did.
- **Why the test is green:** tests/desk/s036-tl-checks.test.mjs makes its steps by hand and gives them `word: 'Merged'`, a field the real ones lack.
- **Mend:** use `state_word`. I patched that in memory: the ordinary merge then shows its line, and a squash still shows none. Please have the test take its step from the real reader.

## Your question on the sixth field, once that word is right
| Case | What happens |
|---|---|
| Merged by hand or by asks-merge | The line shows. asks-merge uses GitHub's ordinary merge, whose second parent names the newest commit. |
| Branch deleted at once | No effect. The newest commit comes from the merge, not from the branch. |
| Squash or rebase merge | The line is hidden until the next file, because no record names the newest commit. That is the safe side. All 133 pull request merges I found on the three projects' main since 1 December have two parents, so none is affected. |
| Merged with its checks still running | Nothing is hidden: a pull request with unfinished checks has no line in the file. |
| Closed without a merge | Hidden until the next file, as intended. |

A line carried over from an earlier file has no open mark, which is right: only closed pull requests are carried over. I accept the known limit about reopening.

## Can point 2 keep the page grey for good?
No, not in any case I could find. I ran the real scheduler and page code with a later page that went wrong:
- **Refused:** the grey ends at once, and the page's "can't read the pull requests" state is set.
- **Refused, then answered on the retry:** there is a second grey spell while the rest is read, then all ten changes show. That is fair, as the first spell ended with a failure.
- **Never answers:** the page stays grey while the request is out. The phone's own request function gives up after 30 seconds, and that counts as a refusal. I read the 30 seconds in the code; my run replaces that function.
- **Many changed pages:** a cycle makes at most 6 of these requests, so a long read can stay grey for a few minutes. It has an end, about 20 pages.

## The other two
- **3, reviews:** good. Two reviews ending in the same bare verdict line are now two steps. The same words after a verdict still count as a copy under any heading. One small effect: a copy with a bare verdict and a different heading becomes a second step. No file added since 6 December has that form.
- **5, the notes:** clear and right.

## What I ran
- All passing on c88e2af4: the four changed desk files (s036-tl-checks 6, s036-one-grey 5, s036-reader 15, s036-small-file 16) and the surface guard. The public copies match.
- The locked checks and the build check weren't run again this round, and no browser was used.
- I removed my scratch copy and changed no project file.

## Open questions
None. For the next round I only need the one-word mend and its test. What I listed under "Before merging" in round 1 still stands.

