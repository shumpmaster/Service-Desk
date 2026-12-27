**NO-GO.** Verdict: FAIL

Without judging any trial point, I made one case in which the frozen rule confirms a wrong step. Three other statements in the rule would make a pass claim more than the run shows. All four are small to fix now, and nothing has run: there is no `out/`, and every checksum in FROZEN.sha still matches.

Paths are under /tmp/claude-0/s/833008158648/scratchpad/s38d/ unless given in full.

## Must fix

### 1. A wrong step gets through: the clock is never noted (shown by running it)
**Where**
- src/lib/recordevents.js:598-603 leaves out any time later than now (`t <= nowMs`) when it decides "Stalled" or "Running". The door has no key for that.
- rule39.mjs:180 and guard 6 in RULE-39 §3 then take the list's "Stalled" as it stands. RULE-39 itself says this guard "greys nothing".

**The case,** on a copy of the made-up project:
- An old file of piece P-998 has an adding commit dated 2 hours after the list, by a wrong clock. It came in by a hand merge about 20 days before, so it isn't in the new records.
- A log step for P-998 is an hour old when the list is made, and running.
- One unrelated commit lands 2.5 hours after the list.

**What happened**
- The list was the same word for word, and no all-grey guard fired.
- The step was confirmed as **"Stalled"**. The whole reading has **"Running"** (title, state and state word differ).
- Its notes were `l`, `ls`, `li`, `i`, `a` and `head`. Nothing newer touched them, so whether they were wholly here was never asked.

**How likely:** rare in real life. But it is the same "clock that ran ahead" that the trial's own cases for `a` and `i` use (cases4.mjs:15-20). Those cases date the commit just before the list, so they miss this.

**Against the plan:** AC3 says "Any other use of the clock keeps the step grey."

**Fix:** when the reader drops a time for being later than now, note a key that keeps the step grey. Add this case to the set.

**To run it again:** `node /tmp/claude-0/s/833008158648/scratchpad/aud39/clock.mjs`, a few seconds. A second variant, with a log line dated ahead in an older month, did not go wrong, because only later lines of the log count.

### 2. The "truth" isn't what the product reads for pull requests, and the promised stop can't fire
**Where**
- lib.mjs:102 always hands every pull request, with `reach: 'whole'` and `tooMany: false`.
- The product keeps only the newest 300 (../s37proof/src/lib/pulls.js:9 and :427). It makes up the older ones from their merges (../s37proof/src/public/timeline.js:226-236).
- For a project that isn't "v3" it reads none at all. The third project is "v2.5" (../s37proof/src/lib/scheduler.js:3362; src/config/projects.json).

**Why it matters**
- Service-Desk has 579 pull requests. The 300th was opened on 7 November, so points 915, 1012, 1109, 1127, 1144, 1151 and 1158 are all past the limit.
- In the product, each new pull request there turns the one at the edge into a made-up one, or drops it if it was closed unmerged. Nothing notes that. The trial can't show it.
- In the third project every pull request comes from main's merges. That is another answer worked out ahead, and the door has no version of it.
- RULE-39 §3 says such things are left out and that the run stops "if one turns up". They can't turn up. `pageRecords` checks only `left` and `reach`, both fixed by the harness, and never the 300.

**Fix:** either model the limit and the "never" case, or say plainly that:
- the third project's results don't cover the product's reading;
- Service-Desk's points past 300 are judged against a reading the product doesn't make;
- the reader change needs a key for this.

### 3. The trial's phone holds every old session file; a real one doesn't
**Where**
- lib.mjs:101 hands over all session texts.
- KEYS-19 rests `hs` on "The phone has every session's file, old ones too. So the answer is always whole."

**What the product does**
- Ended sessions come from the list as finished objects (`sessions_held`), and their files aren't read first (../s37proof/src/lib/scheduler.js:2110-2116; ../s37proof/src/public/timeline.js:306-310 and :527). The door refuses exactly that input (door.js:30).
- S-037 J1 doesn't list session files in the new records, and `packedSize` doesn't count them (rule.mjs:82).
- There are 84 such files at the 24 December points, and about 194 KB unpacked on main now.

**How it misleads**
- On a real phone, `s` and `hs` for an ended session are "known, but not held" until those files are in.
- So the share confirmed is too high for starts, handovers and pull requests that name a session. The reason given for `hs` is untrue for the product.

**Fix:** either count the files in the new records' size, or answer "known, but not held" for ended sessions. At the least, state it as an assumption and correct the `hs` row.

### 4. "The read-back loses nothing" can pass with a loss already known
**Where**
- rule39.mjs:52 and :61 treat an old `ph` key as told by the list whenever the list has a branch of that name. The list names only one of that branch's pull requests.
- engine.mjs:122 records the loss as `notToldByTheList`. run39.mjs:86 doesn't stop on it.

**Known already:** the first trial lost one `ph` key at each of 1144 and 1151 (LISTING-RUN.md §1; s38t/out/list/readback.jsonl). The code for it is unchanged, so the same loss should show, and RULE-39 doesn't mention it.

**How it misleads**
- Here "known, but not held" quietly becomes "none" on a real phone.
- All points and cases are judged with the job's own knowledge (`J.told`). Only 1144 and 1151 are judged again from what the list tells.
- I found no wrong step from `ph` itself, since the reader uses only the first pull request, which the list does name. Any other kind of key lost this way would also pass.

**Fix:** count `ph` as told only when the list's link shows an old pull request, else give it a mark. Then stop when `notToldByTheList` isn't empty.

## Lesser points
1. **"Everything" is narrower than the plan.** AC2 says any change touches it; rule39.mjs:191 says only when main has moved. A branch or pull request that changes alone doesn't touch it. I found no wrong step, as those reads have their own keys today.
2. **The `up` result is known in advance.** Its one place, made-up point 48, was judged before the freeze (toy/out/made-up.jsonl: 0 wrong). "No point of this trial was judged" needs that exception.
3. **The other points aren't fresh.** 1144, 1151, all 20 case points and 112 cases were seen in the first trial, and the rule was changed after it. The rule should say so.
4. **The reason for `rx` is wrong, its conclusion holds.**
   - A spec over 800 KB is left out even when a commit here changed it (rule.mjs:63).
   - It stays safe because the job then doesn't name that step, or the 800 KB guard greys all.
   - By reading, the reasons for `l`, `bh`, `in` and `has` hold.
5. **The controls have no baseline.**
   - On the made-up project, every case I saw had at least 2 steps wrong with all guards off, whatever the case did.
   - sum39.py doesn't subtract such standing errors, so "went wrong again" could be true for nothing.
   - Run one do-nothing push at each point.
6. **A new case that doesn't bite only gets reported.** RULE-39 says so, but the headline "pass" won't show it.
7. **Restarting can skip a stop.** run39.mjs saves a result before it writes STOP (:46-47, :53-55, :70-71, :85-86). If it is killed between the two, a restart counts that result as done. It should check saved rows again on start.
8. **The size bound grows only the marks.** The run also works out a figure with more old answers (`fiveWithOldAnswersToo`), but only reports it. The plan's 200 KB is for a history five times as long.
9. **The phone also gets exact knowledge of old pull requests.** rule.mjs:153 compares each with its words and head at the list's time. GitHub gives only "changed last", so a real phone would grey more, and the "over 100" guard would fire sooner.
10. **`job.extra` is used by the rule but isn't in any packed file.** The read-back also reuses the new records from memory, not from a file. The phone could rebuild both, at a cost in time.

## What held up
- **Going round the door:** I found no unnoted read of the records. The reader gets only the door and the time. There are no module caches that carry over; `listed` is keyed by a new list each time. `whole()` hands over the raw records, but its users note `*` or `up`.
- **Worked out ahead:** merges, placing of commits, kept rounds, hand-backs and steps that read earlier steps all carry their notes. Causes A and B look closed.
- **What is judged:** sessions, a handover's session and its text, listed or not, merged into main or not, the owner's words, and place by name. Every confirmed step is judged, newer ones too.
- **Dropping kinds of note** works on both sides, and the list of kinds is complete.
- **The two corrected cases** weren't made easier. They only stop giving one branch name twice.
- **Deleted and added again:** I suspected a gap, but the adding commit is the oldest one in the file's history, so it doesn't move.
- **Bounds and order** match the plan and RULE-39, apart from the points above.

## Not checked
- I judged none of the trial's points or cases and didn't start run39.mjs.
- Speed, real phones, late answers from GitHub, and a rewritten main.
- Whether the changed reader equals the first one beyond the author's own word-for-word check. I read the nine files but didn't compare every line with the original.
- S-037's cases one by one, beyond the two that changed.
- The usual check of a PR body: none was given.

I wrote only in /tmp/claude-0/s/833008158648/scratchpad/aud39 (clock.mjs, and a copy of the made-up project).

## Questions for you
- Should the third project be judged at all while its product reading differs?
- Will session files be part of the new records? That decides how point 3 is fixed.
