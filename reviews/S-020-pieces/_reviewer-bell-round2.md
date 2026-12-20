Verdict: FAIL
Outcome: Round 2 fixes most of round 1, but four faults remain: the portfolio is told to be counted by opening it, which it can't be; Mark as seen still loses events when it is pressed over a list kept from an earlier visit; on a fresh device Mark as seen does nothing while the sheet promises it will; and the bell still says "Nothing new" while projects are uncounted.

## In plain words
The bell now names the projects it hasn't counted and keeps a separate last-look time for each project, so the main fault from round 1 is gone. Four problems remain:
- **The portfolio.** It can never be counted, yet the bell tells you to "Open a project to count it" for it.
- **Events still lost.** If you press Mark as seen while the bell is counting from a list saved on an earlier visit, anything that happened since that list was saved is never shown as new.
- **A button that does nothing.** On a fresh device, before you have opened any project, Mark as seen does nothing at all. The sheet still says it will start the count.
- **"Nothing new".** Your ruling says the bell must never say "Nothing new" while a project is uncounted. It still opens with "Nothing new in the projects counted", and with a portfolio connected that is the bell's normal quiet state. In one case that wording is also wrong (B4).

Every locked test that passed before still passes, and five more pass now.

## What I ran (checkout wt-rev-bell, detached at 45c59398; base worktree at 46fa7c9a, since removed; S018_CLONES=scratchpad/clones; TMPDIRs rv-bell/tmp/{b,h,n} emptied)
- `surface_guard.py diff --range 46fa7c9a..45c59398 --branch build/builder/S-020-bell`: "OK: 5 commit(s) checked (2 merge(s) skipped)", exit 0.
- `cmp` of src/lib and src/public/lib for tl-bell.js, tl-home.js and tl-page.js: identical. No other pair differs.
- `npm --prefix src test` at head: 1857 tests, 1857 pass, 0 fail.
- `npm --prefix src run build` at head: "build: PASS (3 connected projects; 56 page modules in step)". The tree is still clean afterwards.
- Locked runners, compared by test name:

  | Runner | Base (pass / fail / skip) | Head (pass / fail / skip) |
  |---|---|---|
  | S-020 | 325 / 114 / 79 | 330 / 109 / 79 |
  | S-023 | 339 / 106 / 80 | 344 / 101 / 80 |
  | S-024 | 348 / 105 / 80 | 353 / 100 / 80 |
  | S-025 (run whole, about 79 min) | 390 / 106 / 80 | 395 / 101 / 80 |

  - No test regressed, and none is missing at head.
  - The five newly passing tests are S-018's J14 bell tests: the label and counts, Mark as seen, the first open, unwritable storage, and "not recorded" times.
  - The base failures are the same set as before.
  - My first S-025 pass hit my 2400 s timeout on both sides, so I reran it with a longer limit. The numbers above are from the rerun.
- I ran in-memory node probes of tl-bell.js (no files written). Their outputs are quoted below.
- Process fault, not a finding (as the brief says): merge 45c59398 has no `Agent-Session:` or `Spec:` trailers.
- PR-body rule: no pull request is open for this branch. `gh api repos/shumpmaster/Service-Desk/pulls?state=open` lists only #473, so there is no body to check.
- Checklist source: docs/archive/OPERATING_MODEL_v2.5.1.md is not in Service-Desk. I used the copy at /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md §12 ("Reviewer brief", items 1 to 7).

## Blocking findings

**B1. The portfolio is offered "Open a project to count it", which can never happen (the Chief of Staff's call).**
- The portfolio is always in home's projects with `events: null` (src/public/timeline.js:377-381). It is therefore always uncounted.
- `uncountedLine` always appends `BELL_WORDS.howToCount` (src/lib/tl-bell.js:43, 302-303).
- Probe with only the portfolio uncounted. The sheet reads: "Not counted yet: portfolio. Open a project to count it."
- The tests assert that wording for the portfolio (tests/desk/s020-bell.test.mjs:136, 143).

**B2. Mark as seen still loses events (L-0095: "nothing is lost").**
- `counted` includes a project counted from a list kept from an earlier visit (tl-bell.js:176; timeline.js:657 `kept`).
- Mark as seen writes the moment of the tap for every counted project (timeline.js:538 → tl-bell.js:83).
- Events after the kept list's time and before the tap therefore end up before the new look, and are never new once the list is read again.
- Probe:
  - The kept list was read 9 Dec 08:00, and the look was 9 Dec 09:00.
  - An event happened 10 Dec 12:00, and Mark as seen was pressed 10 Dec 18:00.
  - After the full read: "total: 0". Without the press: "total: 1".
- A kept list is drawn for every project at each open (scheduler.js:672-676, 1792).
- To raise: one fix is to write a kept list's as-of time rather than the moment of the tap. That departs from J14's "the moment pressed", so it may need the owner.

**B3. Mark as seen does nothing on a fresh device, though the sheet promises it will.**
- With no project counted (a fresh device that has opened no page, which is the usual first visit), the first-open sheet shows Mark as seen.
- It says "Once you tap Mark as seen, this shows what happened since then…" (tl-bell.js:31, 321).
- The tap calls `markSeen(store, now, [], {})`. That writes `{}` with `kept: true` (probe: `{"looks":{},"kept":true}`, stored `{}`, after: `first: true`).
- Nothing changes and nothing says why.
- The same dead button appears in the not-first branch when nothing is counted (tl-bell.js:328).

**B4. "Nothing new" is still said while a project is uncounted (L-0094: "it never says 'Nothing new' while any project is uncounted").**
- The label "Nothing new in the projects counted. Not counted yet: …" comes from tl-bell.js:198. The sheet heading "Nothing new in the projects counted" comes from tl-bell.js:326.
- With a portfolio connected this is the bell's permanent quiet state.
- It is also wrong in one case. If the only counted project has no look yet, the label still says nothing new. Probe: looks only for Desk (uncounted); Lab counted with an event at 17:00 →
  - Label: "Nothing new in the projects counted. Not counted yet: Desk".
  - Sheet: "Nothing to compare yet in Lab".
- The test strips this exact phrase before checking for "Nothing new" (s020-bell.test.mjs:142).

## Round 1 findings
- **F1 (uncounted projects drawn as "nothing new"; Mark as seen skipping their events): partly fixed.**
  - Fixed: uncounted projects are named, and nothing says "Checking" (no "Checking" left in tl-bell.js).
  - Fixed: looks are kept per project, and Mark as seen moves only the counted ones (tl-bell.js:79-83; tests 165, 263).
  - Still failing: B2 (lost events), B4 ("Nothing new"), and B1 (the portfolio's wording, from L-0094).
- **F2 (an entry's time before the last look): fixed.** An entry's `at` is its own time if the step is new, else its newest new event's time (tl-bell.js:126). Tested at line 192, and the merge sorts last.
- **F3 (a commit rolled into a waiting step counted): left as built, per the brief.**
- **F4 (per-redraw rescan; Math.max spread): fixed.** `newestOf`, `idsOf` and `holdsNew` are cached per list or row (tl-bell.js:141-150, 361), and tl-bell.js has no spread into Math.
- **F5 (alerts count): left as built, per the brief.**
- **F6 (no two-devices test): fixed.** Test at line 351; the file carries `join-test: S-018/J14` (line 4).

## Rulings, item by item
**L-0094:**
- Projects named as not counted: done, but see B1.
- No "Nothing new" in the label, sheet heading or ProjectLine: fails B4. ProjectLine itself is correct ("not counted yet").
- No "Checking" for a list nothing reads: done.
- A kept list's age said: done in the sheet and ProjectLine (tl-bell.js:211, 273, 298); see N1 for the label.
- No new read: done. timeline.js only reads `world.pages`.

**L-0095:**
- One look per project: done.
- Only counted projects moved: done.
- Kept on the device only: done (no fetch, beacon or log; test checks).
- Nothing lost: fails B2.

**The Chief of Staff's other calls:**
- "Nothing to compare yet" for a counted project this device has never marked: done (fresh0), apart from the label in B4.
- Mark as seen stays on the first-open sheet and starts only the counted projects: done, but B3.
- `-v2` key: done. The old v1 value is ignored and left in storage, which is harmless.

## Checklist (§12 reviewer brief)
1. **Mechanism:** real, not special-cased, except the faults above.
2. **Test changes:**
   - The "Checking Lab…" assertion was removed and replaced by stronger L-0094 tests: neutral.
   - The sort order changed for F2: correct.
   - view.mjs now gives the case's one look to every project and reports the latest: neutral.
   - The line-142 regex is tailored to the built wording: weakened (see B4).
3. **Likeliest production failures:** B2, B3 and B1. None is covered by a test.
4. **New dependencies or network calls:** none. The only new browser call is requestAnimationFrame, for the fade class.
5. **Rulings:** L-0094 is broken by B4 (and B1 against the Chief of Staff's reading); L-0095 by B2.
6. **Redesigns:** not applicable.
7. **Surface guard:** OK.

## Non-blocking findings
- **N1.** For a quiet project counted from a kept list, the bell's label says "Nothing new since you last looked" without the list's age (probe 3). The age appears only in the sheet and ProjectLine.
- **N2.** In the quiet sheet, "You looked at <time>" uses the latest of all the looks (tl-bell.js:324), even when the projects' looks differ. The other branch handles this with `sinceWords`.
- **N3.** s020-bell.test.mjs:345: an assertion and the next comment share one line (cosmetic).

## Open questions
1. B2: for a list kept from an earlier visit, should Mark as seen write that list's own time instead of the moment of the tap? J14 says "the moment pressed", so this may need the owner.
2. B4: does the Chief of Staff read "Nothing new in the projects counted" as allowed under L-0094? Even if so, the case where nothing was actually compared is wrong.
3. Process, as in earlier rounds: the reviewer instructions cite docs/archive/OPERATING_MODEL_v2.5.1.md, which Service-Desk does not hold. Only Personal-Org-Operating-Model has it.

Run outputs: /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out2/ (b-/h-S-020.tap, S-023, S-024, S-025-full.tap, head-npm.txt, status).
Key files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/tl-bell.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/tests/desk/s020-bell.test.mjs

Nothing here came from memory.
