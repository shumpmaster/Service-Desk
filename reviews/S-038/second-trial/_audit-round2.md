**GO.** Verdict: PASS. I found no must-fix point.

Paths are under /tmp/claude-0/s/833008158648/scratchpad/s38e/ unless given in full. The checksums in FROZEN.sha match, and there is no `out/`. I judged no trial point and didn't start run40.mjs.

## 1. Are the four really mended?
**1. The clock: yes.** I ran my case again, with four cousins, on a copy of the made-up project. None was confirmed wrongly.

| Case | List / phone / whole | Confirmed | Without `now` |
|---|---|---|---|
| Mine: an old file dated ahead | Running / Stalled / Running | no | wrong |
| The file is here, its adding commit isn't | Running / Stalled / Running | no | wrong |
| The step was already stalled when the list was made | Stalled / Stalled / Running | no | wrong |
| Two old files ahead, one passed and one not | Running / Stalled / Running | no | wrong |
| Still ahead at the push | Running / Stalled / Stalled | no | nothing wrong; needless grey |

**2. Pull requests as the product reads them: yes.** The whole reading and the phone both go through the 300, or the open list alone for the third project (lib.mjs:104-109).

**3. Session files: yes.** Only those touched in the new records' days are held (rule.mjs, `sessionsTouched`), and they count in the size. The others get the third answer from main's tree, the list or a mark. `hs` now has a case that bites.

**4. The read-back: yes.**
- `ph` counts as told only through the pull request the list's step links.
- Every old key is checked to be told by something, at each trial and case point, and an untold one ends the run (run40.mjs `ends`).
- The phone's part now runs on the files read back, not on the job's memory.

## 2. TABLE-40
**I found nothing the phone's code uses that isn't in the table or that a real phone couldn't have.**
- `phoneRecords`, `phoneBuild`, `newerOf` and `ruleFor` get only `set`, `gh` and `R`.
- From `R` they read only the project's name, its model and the limit of 300. A real phone has these in its own settings.
- `githubAt` refuses a file whose fingerprint didn't change.

One harmless thing: the new records' pull requests still carry their full `body` in memory, though the size leaves it out. The door is built from `words` only.

## 3. The new edge code
**I found no miss that turns into "none".** By reading:
- "Is this one past the edge?" is asked under the pull request's own key.
- One made up carries the notes of its making, and an old merge that names it still gives the third answer.
- What leaves the page, or is passed by the edge, counts as changed.
- A branch head the phone doesn't know is read by itself. If the branch isn't drawn, its name, head and session all get the third answer.

**By running,** on the made-up project from starting places 38 to 45, none of them the trial's 48:

| | Runs | Steps confirmed | Wrong | Wrong with every guard off |
|---|---|---|---|---|
| Read as v3, limits of 1, 2, 4 and 7, so the edge falls among the newest steps | 336 | 33,545 of 42,512 | **0** | 864 |
| Read as v2.5 (places 38 to 43) | 72 | 7,905 of 9,132 | **0** | 106 |

- Each was 0, 1 or 2 pushes ahead: plain, with two more pull requests, with the open one closed, or with an old one renamed.
- The list was the same word for word every time, and no key was lost.

**The edge case at Model-Lab 40** shows "no use" in toy/tried/r-ml.txt, against KEYS-20 §6. That log is older than the final code. I ran it again there: it now bites, by `p` alone, with nothing wrong.

## 4. The runner's last changed line
**Right.** The trial and the cases both open `git/<project>` (run40.mjs:42).
- **Same history:** each copy has the same main and the same branches as the one in s37p.
- **s37p's contents are safe:** new commits from the do-nothing pushes are written in `git/`, which only borrows s37p's objects.
- **File times there do move:** when a text already exists in s37p, Git renews that file's time. So don't use file times to show s37p is untouched; compare its branches or object names. My Model-Lab check moved three such times this way, and no contents.

## 5. The headline
**Yes, it counts only cases that bite.** A case made for a key must go wrong without that key alone. Any other must go wrong with every guard off or the notes ignored. The do-nothing push's errors are taken off by step. Cases that never bite, or were never made, are listed apart.

## Lesser points, none needed before the run
1. **sum40.py doesn't say whether the run finished.** After a crash it prints "no stop" and a "PASSED" count of what ran so far. Quote it only once run40's log ends with "whole".
2. **sum40.py no longer names S-037's 63 cases,** though RULE-40 §4 promises each one that doesn't go wrong again. The rows hold what's needed, so it can be worked out afterwards.
3. **"Passed" means it bit at one point or more.** Give the count of results that bite beside it, as the script does.
4. **The Model-Lab log is out of date.** It also shows one key lost (`asked: 1`), which RULE-40 §5 says was mended. My run at 40 with the frozen code lost nothing.

## Not checked
- The trial's own points and cases, and how long the run takes.
- The edge at the real limit of 300 on Service-Desk: I only read your log for place 700.
- The product after S-036 AC6, by your ruling.
- Late answers from GitHub, comments that move "changed last", and a rewritten main.

My scripts are clock40.mjs, edge.mjs and ml.mjs in /tmp/claude-0/s/833008158648/scratchpad/aud39, with copies of the made-up project and of Model-Lab's git folder.
