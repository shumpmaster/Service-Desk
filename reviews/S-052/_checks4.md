Both lesser points from review 2 are written and committed, but **nothing has been run**. I only checked syntax, and no program of mine is running.

- **Commit:** `c603f91784f46f146019b81e5d4f8cc6ec0cc231` on `build/check-author/S-052`, in `/tmp/claude-0/s/833008158648/scratchpad/ca52`. It is two commits on top of d867bfb0 and isn't pushed. Both messages say the work is unrun.
- **Surface guard:** OK. Only `tests/acceptance/S-052/` changed.
- **Not on `orch/S-052`:** that branch still has d867bfb0. I'd leave it there until the run is done.

**What is written**
1. **The new fault `focuslost`** (`s052-standin.mjs`): it sets the focus right, then drops it by itself after 350 ms, for both controls. The row being read stays held, so only the focus goes wrong.
2. **The stricter push case** (`s052-gap.mjs`, `s052-gap-folds.test.mjs`): each picture now notes whether the pushed step is drawn. The focus must be right in the last picture before it is. The README says so too.

**What the run could show**
- **The push drawn before the older steps:** the case then stops with "the setting", as it can't judge the press.
- **The focus lost before the pushed step is drawn:** if the desk redraws its rows once before that, the right stand-in would go red. The rule would then need another look, as a fair build could fail too.

**To run when you wake me**
1. The push case with `right`, several times, and once with the check reading late. The late read is what turned the first version red.
2. The push case with `focuslost`, `focusbody` and `focusgap`, each to be seen red.
3. The press file with `right`, all green, then with `focuslost`, where every single press should be red.

