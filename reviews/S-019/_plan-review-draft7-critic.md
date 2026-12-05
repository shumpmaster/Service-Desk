# S-019 plan review, the focused review of draft 7 (bc2ee820): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Critic, read-only, in a checkout without docs/briefs/ and docs/reports/, on the brief docs/briefs/P-005-S-019-critic-7.md (L-0075). Its verdict is FAIL, so it goes back to the owner. Its return follows unchanged.*

---

Verdict: FAIL
Outcome: Draft 7 moves the count's leftovers and fixes the draft 6 notes as it says, and both facts hold, but the locked-check list now moves `unseen()` out of d3-lib.mjs while it keeps d3-j9-device-log.test.mjs:10, which imports `unseen`, as standing unchanged, so J9's kept tests for AC26 and AC60 could not even load.

I read my brief and these parts of /tmp/claude-0/s/639346606870/scratchpad/wt-s019f/specs/S-019.md (draft 7): lines 1-120, 300-460, 570-575, 616-624, 676-736, 786-833 and 900-949. In tests/acceptance/S-018/ in that checkout I read:
- d3-j9-device-log.test.mjs (whole file)
- d3-ac38-limits.test.mjs (whole file)
- d3-ac45-notes.test.mjs (whole file)
- d3-README.md:15-89
- d3-lib.mjs:195-219
- a search of tests/ for `unseen` and `d3-ac41`

I also read src/lib/github.js:30-129, src/lib/configcheck.js:1-40 and :88-95, and src/config/projects.json:18. In /home/user/Service-Desk I read the five review and decision files the brief names, plus decisions/questions/P-005-s019-draft6-stop.md. I changed no file.

## Findings

**1. BLOCKING (small): the moved `unseen()` breaks the J9 test file the spec says still stands (S-019.md:687, :700, :67, :621).**
- Line :687 (and :67) moves "d3-lib.mjs:207-213 (`unseen()`, which reads only that case)" out with the count.
- Line :700 says "d3-j9-device-log.test.mjs but for :109-126 (moved, above)" stands unchanged.
- d3-j9-device-log.test.mjs:10 is `import { runD3, caseByName, isoWeekChicago, lastCompleteWeek, RFC3339, instant, unseen } from './d3-lib.mjs';`. Line 10 is outside :109-126.
- d3-lib.mjs is an ES module. Importing a named export it no longer has is a SyntaxError when the module links, so none of the file's tests run. That includes the tests that stay S-019's: :35, :46 and :55 (AC26 and J9's log) and :81 (the weekly link, AC26 and AC60).
- So the frozen list would lock a check that cannot run unless a line it says stands is edited. This is the same kind of fault as the draft 6 finding 1.
- The fix moves lines only and adds nothing: name d3-j9-device-log.test.mjs:10's `unseen` import as moving with :109-126. The file's header comment, :2-6, still describes "the count reading every version" and could be named too, but a comment does not stop the file from running.
- No other file the spec keeps imports `unseen` or reads cases/d3-ac41. Once :16 is gone, d3-ac38-limits.test.mjs:9 still imports `loadCases`, but that import is still exported and only unused, so it does no harm.
- Whether this counts as a small fault under the rounds rule (:828) is the Chief of Staff's call. By L-0075, a FAIL goes to the owner.
- D-050 flag: the draft 6 Critic's suggested fix (reviews/S-019/_plan-review-draft6-critic.md:39) named "d3-j9-device-log.test.mjs:109-126" without :10. This finding implicates that earlier Critic check.

**2. Non-blocking: the line range for `unseen()` is short (S-019.md:67, :687).** The block runs from d3-lib.mjs:207 (its comment) to :216 (`return r; }`), not to :213.

**3. Non-blocking: the d3-README.md contract still has count lines that are not named as moving (S-019.md:687).**
- :88, the J9 row, lists d3-j9-device-log.test.mjs ":110, :115, :120, :123", which are the moved tests.
- :27 is the `unseen-count` kind's adapter contract.
- :38 says `cases/d3-steps/` is "used by J5, AC22, AC41 and J9".
- :57 mentions "AC41's run and device logs".
- Line :88 belongs with :41 and :80. The others are descriptions that no test S-019 keeps reads.

**4. Non-blocking: two more risk and limit lines still lean on the count without the draft 7 note (S-019.md:796, :815, :813).** These are like note 3 of the draft 6 review, but that note did not list them:
- the Known limit on overlapping runs: "AC41 lists them" (:796);
- the overlap risk: "listed as cause (c)" (:815);
- the handover risk: "listed apart in both counts, so it is seen" (:813).
Each mitigation partly rests on the count S-019 no longer builds.

**5. Non-blocking: the preamble of "What changed from S-018" is out of date (S-019.md:22).** It says the list is "S-019's whole change from S-018, as of draft 6" and that "the next five sections" follow. There are now six (drafts 6 back to 1), and the list holds draft 7 lines (:23, :24, :52, :60).

## Focus items
- **1, the count taken out:**
  - J12 (:624), AC43 (:454), AC50 (:355), AC60 (:385, by AC50) and AC45 (:456) each say plainly what they show without the count.
  - J9's count side and AC38's count kind are added to "What depends on the count" (:92).
  - The 7-day keep holds in J5 (:617), the areas (:715) and the fact (:733).
  - The stop rule (:828) cites no count, and S2 (:902) carries to the count's spec.
  - The only gap in the locked-check list is finding 1.
- **2, nothing added:** I found no new criterion, rule or check. J9's closing sentence (:621) and the draft 7 notes state moves only.
- **3, the two facts:** both hold.
  - The brief's line numbers 713 and 717 are draft 6's. In draft 7 the facts are at :727 and :731.
  - :727 is supported. github.js:38-41 sets `J1_REQUEST_LIMIT = 30`, and the `jobs` part is "answered `null` when it would take the call past 30". :98-123 is `urlsFor`, a fixed set of URLs.
  - :731 is supported. configcheck.js:6 is `MAX_PROJECTS = 5`, :93 tests `c.projects.length` alone, and :16-26 rejects other portfolio keys ("the portfolio is never a project"). projects.json:18 is the top-level `portfolio`.
- **4, the draft 6 review's items:**
  - Finding 1: fixed as listed (:687, :700, :92, :52, :621), apart from finding 1 above.
  - cases/d3-ac41/ and `unseen()` are named as moving (:687).
  - J9's closing line is there (:621).
  - Note 2: fixed (:9, :309, :939).
  - Note 3: fixed for the lines it named (:372, :574, :794, :808, :809, :816, :817). See finding 4 for the rest.
- **5, the earlier reviews:** still settled.
  - Draft 5 review, findings 1 and 2 and its open questions: moot, since the count, its timing and the 35 days are gone.
  - Confirmation review, finding 1: moot.
  - Confirmation review, findings 2 and 3: still done (:909, :921).

## Open questions
- Should the d3-ac38-limits.test.mjs:9 import of `loadCases` and the d3-j9 header comment (:2-6) be named as tidied with the move? Neither affects whether the files run.
- J9's title line (:621) still reads "→ the unseen count (V8; AC26, AC41)". Is it meant to stay as part of the rule kept for the count's own spec, as the closing sentence suggests?
