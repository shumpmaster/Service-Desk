# S-019 draft 9: the Definer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. Brief: docs/briefs/P-005-S-019-definer-9.md (L-0078). The commit is 502a278d on build/definer/S-019, pushed as a backup. Its return follows unchanged.*

---

S-019 draft 9 is committed as 502a278d on build/definer/S-019, on top of d8300c79. It changes only specs/S-019.md (+25, -12). The author is `definer <definer@agents.invalid>`, and the commit carries the trailers `Agent-Session: session_01QBwHGLxL1Y4CMTUWrrEXuK/definer-S019-9`, `Spec: S-019` and `Outcome:`. `status: draft` is kept. Nothing was pushed or merged. I left out the model co-author line because the project's CLAUDE.md forbids it.

## Six-part contract
- **Changed:**
  - **Finding 1:** checks/S-018/review-rubric-d3.md:29 (D3-R12)'s "and AC41's" counts are now named as moving with the weekly count, beside d3-ac45-notes.test.mjs:32-34. That is in the locked-check list and in "Stand unchanged, by file". The rest of :29 and of the rubric stands.
  - **Head of the locked-check list:** it now says S-018's locked checks are tests/acceptance/S-018/ and checks/S-018/, naming the three rubrics.
  - **Note 3:** d3-README.md:27 now moves with :41 and :80 and is off the noted list.
  - **Note 2:** "recorded data" now reads "recorded or sample data" in the one place that covers the J12 sample.
  - **New section:** "What changed from S-019's draft 8" lists every changed line.
  - **Header, "Plan review" and ruling F:** they now say draft 9, after L-0078.
- **Why:** the owner chose "Name it, confirm, freeze (Recommended)" (decisions/questions/P-005-s019-draft8-stop.md; L-0078). That followed the FAIL in reviews/S-019/_plan-review-draft8-critic.md. The work follows briefs 8 and 9.
- **Verified:** both searches are below. After the edit, every hit is moved, noted or incidental, and the spec names each moved or noted line. Nothing was added: no criterion, rule, check or behaviour.
- **Undone:** none.
- **Needed outside my surface:** a fresh Critic checks only this change and the wider search. On a PASS, the Chief of Staff records it as reviews/S-019/plan.md and S-019 freezes at draft 9.
- **Open questions:**
  1. **Surface-owner brief line (:1323):** I also changed its "Locked checks (read-only)" to include checks/S-018/. Brief 9 did not name that line, but without the change it would contradict the new head of the locked-check list. If you would rather keep the edit to the lines the brief named, the Critic should judge it.
  2. **How far "the rubrics stand" was checked:** I checked the three rubrics against the count only. I did not re-check them line by line against S-019's other changes (the `#/t/` addresses, J4's nine kinds, one notice per step). A quick scan found no literal address, "six kinds" or grouping wording in them.
  3. **Records left as they are:** "recorded data" is also in the draft 8 change list (:104 now, :91 before). I left it because that section is a record of what changed.

## Search 1 (before the edit)
Case-insensitive, over all of tests/acceptance/S-018/ and checks/S-018/:
```
P='unseen|d3-ac41|AC41|weekly count|weekly alert count|both counts|V7 and V8 counts|unseen count'
grep -rinEc "$P" tests/acceptance/S-018/ checks/S-018/
grep -rinE "count.{0,80}V8|V8.{0,80}count"   # count near V8
grep -rinE "miss.{0,80}alert|alert.{0,80}miss"   # miss near alert
grep -rinE "unseen|AC41|weekly|count" checks/S-018/
```
**Hits outside cases/:**
- d3-lib.mjs: :207, :208, :209, :210, :213
- d3-j9-device-log.test.mjs: :2, :5, :6, :10, :109, :111, :116, :121, :124
- d3-ac41-unseen-count.test.mjs: 19 hits (the whole file)
- d3-ac45-notes.test.mjs: :32, :34
- d3-README.md: :27, :38, :41, :43, :57, :80, :148, :153, :164
- d3-ac38-limits.test.mjs: :16
- checks/S-018/review-rubric-d3.md: :29 (D3-R12, "how to run AC40's and AC41's counts and AC42's export"). This is the only checks/S-018/ hit for the count's names.

**Case files:** 47 files hit, in d2 (10), j1 (12), d3-j4 (13), d3-ac40 (3), d3-ac40b (3), d3-ac57b (2), d3-ac41 (1), d3-j12 (1), d3-steps (1) and j16 (1).

**Proximity:** "count near V8" outside cases/ finds only d3-j9:2 and d3-ac41-unseen-count:1. "Miss near alert" finds nothing outside cases/. Inside cases/ both terms hit only copied plans, ledgers and reviews, plus the J12 sample.

**The wider "count" search in checks/S-018/** also finds:
- review-rubric-d3.md:15 (D3-R5, "the counts", which are AC22's)
- :19 (the waiting count, AC58's)
- :31 ("only counted", a notice, AC23's)
- :25 and :39, and several d2 and part-1 lines, where "count" is a generic word

## Search 2 (after the edit; same commands)
- **Total:** 199 hits.
- **Outside cases/:** exactly the same lines as search 1, ending at checks/S-018/review-rubric-d3.md:29.
- **Case folders:** the same, 47 files.
- **Proximity:** the same two lines.
- **Each hit is classified:**
  - **Moved:**
    - d3-ac41-unseen-count.test.mjs, the whole file
    - d3-lib.mjs:207-216
    - d3-j9:2-6, the `unseen` import on :10, and :109-126
    - d3-ac38:16
    - d3-ac45:32-34
    - d3-README.md:27, :41, :80, :88's moved J9 rows and :164
    - review-rubric-d3.md:29's "and AC41's"
    - cases/d3-ac41/
  - **Noted:** d3-README.md:38, :43, :57, :148 and :153.
  - **Incidental:**
    - every other case-file hit (copies of plans, ledgers, reviews and questions, `about`/`spec` fields, commit ids)
    - the J12 sample's V8 lines, which d3-j12-value.test.mjs reads as value-record lines, never as the count
    - review-rubric-d3.md:15, :19 and :31, which are now stated in the spec as not the weekly count and standing
- **The spec names each moved or noted line.** `grep -c -F` counts: review-rubric-d3.md:29 → 7, d3-README.md:27 → 5, d3-README.md:41 → 2, d3-lib.mjs:207-216 → 2, d3-ac38-limits.test.mjs:16 → 2, d3-ac45-notes.test.mjs:32-34 → 3, d3-j9-device-log.test.mjs:109-126 → 3, review-rubric-d3.md:15 → 2. Each of :38, :43, :57, :80, :148, :153 and :164 also has at least 5 matches.

## Lines changed (new line numbers)
- **:9 header preamble:** now says draft 9, after the draft 8 review and L-0078, with draft 8's history kept. The freeze is at draft 9.
- **:22 preamble of "What changed from S-018":** "as of draft 9", "the next eight sections", and definitions of the draft 8 review, brief 9 and the rubric answer.
- **:23 header line:** the focused review of draft 9 gates the freeze; L-0078 added.
- **:24 Plan review line:** draft 9 after the draft 8 review's FAIL, L-0078.
- **:61 locked-checks line:** the draft 9 additions (the scope, the rubric's :29, d3-README.md:27).
- **:65-77, new:** "What changed from S-019's draft 8".
- **:352 Plan review:** now reads "Draft 9". It adds the draft 8 review's result and the owner's choice, and the freeze is at draft 9.
- **:718 head of the locked-check list:** the locked checks are tests/acceptance/S-018/ and checks/S-018/, with the three rubrics named.
- **:730 moving line:** "four other files", both searches, the rubric's :29 beside d3-ac45:32-34, and d3-README.md:27 added.
- **:731 noted line:**
  - :27 removed.
  - "recorded or sample data", with the J12 reading.
  - review-rubric-d3.md:15, :19 and :31 stated as not the count, and standing.
- **:744 "Stand unchanged, by file":** the three rubrics stand, but for review-rubric-d3.md:29's "and AC41's".
- **:983 ruling F:** the draft 8 review's failure and L-0078; the freeze at draft 9 on a PASS.
- **:1323 surface owner's brief:** the locked checks include checks/S-018/.

## Files
- /tmp/claude-0/s/177609107540/scratchpad/wt-definer/specs/S-019.md (commit 502a278d)
- /tmp/claude-0/s/177609107540/scratchpad/edit9.py (the edit script)
- /tmp/claude-0/s/177609107540/scratchpad/sec9.md (the new section's text)
