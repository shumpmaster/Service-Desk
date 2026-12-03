# The Check author's return on S-018's locked checks, part 1 revision (brief 1b), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-1b.md. Commit 47e07b31 on build/check-author/S-018 (local). The return follows unchanged.*

Brief 1b is done. It is committed as **47e07b31** on build/check-author/S-018, on top of 0d468c5c, in /home/user/wt-check-S018. Nothing was pushed or merged, and no d2- or d3- file was touched. J1 now has 34 real cases; no case is invented. AC61 passes on full clones. Every deliberate break, old and new, fails at least one check.

## 1. What changed
All changes are in tests/acceptance/S-018/, in my write lane.

- **11 new case files in cases/j1/**, each from a main branch at the commits the README names. Service-Desk main is ffbefc49; the dispatch logs are read from it.
  - `S018-J1-log-lines`, rules (iv) and (viii)(a)–(c):
    - S-001's three failed plan reviews, 2026-10.jsonl:180, :184, :188.
    - S-012's two, 2026-11.jsonl:496 and :504. :504 is followed by the `third-fail` line :505, and the pair is one event.
    - A plan-review PASS line, :187: no event.
    - Readiness FAIL layout two (2026-10.jsonl:116–118) and layout three (2026-11.jsonl:123–126).
    - The FAIL with no card, :162 → :163–:165, ending in stop card 3.
    - A readiness PASS, :442.
    - Tests-review lines :260, :213, :217, and the third fail :221 followed by :222.
    - The `checks` lines :264, :270, :282 and :298, `kind` check.
    - The reviewer line :300 and the error line :115: no event.
  - `S018-J1-experiment-checks-and-x`: rule (iii) on reviews/EXP-007/ and EXP-008/, and table rule (x)'s rows :116, :120, :148 and :151.
  - `S018-J1-cold-readings`: rules (v), (xiii)(1)–(5), (ix)(f) and (xx)(d), across Service-Desk and Model-Lab.
  - `S018-J1-gate-view-graduation`: rule (vi). The view rolls into the P-001 graduation record through its `Case ruled on:` line.
  - `S018-J1-other-review-dirs`: rules (vii), (ix)(h) and (xx)(a)/(c), with cs24, j18-leak-scan, P-004-brief, M3D's design-reviewer file and M3B.
  - `S018-J1-spec-review-files`: rule (ix)(a)–(e), (g) and (h).
    - The S-009 and S-014 rounds files, including S-014's rounds headed `against specs/S-013.md`, which have piece `not recorded`.
    - Both `_critic-checks.md` files.
    - S-001's `_reviewer-build.md`, which gives two events because it holds the join-up heading.
    - S-009's `_reviewer-build.md`, which belongs to S-014 by its heading.
    - Two launch reviews, triage/Q-002.md, and M3D's two-part stage file.
  - `S018-J1-project-rounds`: rules (xi), (xiv), (xv) and (xviii).
    - Model-Lab: the ten-round S-001 plan.md, and Q-017's source check with its LL-68 sentences.
    - Personal-Org-Operating-Model: S-022's five rounds, one of them a joint file byte-identical to S-023's round 3; the `VERDICT: FAIL` build round; S-004's reviewer.md as a recorder's copy; a Triage return with `who` Triage.
  - `S018-J1-summary-rounds`: rules (xvii) and (xx)(e).
    - S2: Personal-Org-Operating-Model reviews/20/reviewer.md, giving 7 + 3 + 2 reconstructed events.
    - S3: reviews/1/reviewer.md, giving three reconstructed :132 events.
    - S4: decisions/questions/P-005-experiments.md, one rolled-up PASS.
  - `S018-J1-ruling-names`: rules (xii) and (xix), with `-gates`, `-trial-gates`, `-third-fail`, `-memo-stop`, `-m3c-launch-gate-2` and `-build-gate-terms`.
  - `S018-J1-who-decided-b`: "Who decided" (b). Its `about` and every `why` state the condition being tested (section 6, question 1).
  - `S018-J1-awkward-more`: commit c93bb2ae, whose `gha-` session should give `session` "not recorded", and README.md, a file outside the model's forms, which should make no event.
- **README.md**:
  - The expectation forms are described: `{contains_ci}`, and `{has_event}` reading one id or a list.
  - The table now reads 34 J1 cases, and the brief 1b cases are listed.
  - Open point 3 (coverage) is rewritten.
  - Open point 4 has the search for each rule with no real record.
  - Open point 8 records AC61's pass.
  - New open point 10 records the helper change below.
- **s018-lib.mjs `checkValue` changed (the one logic change).** `{has_event}` used to read only a list of ids, as in `follows`. It now also reads a single id, because J1's `rolls_into` is one event id or null. A list is read as before, and no earlier case used a single id, so no earlier result changes.

## 2. Why
Brief 1b asks for a real case for each listed rule before review. Where no real record exists, it asks for that to be said, with the search run. The cases are matched to the spec's own text: J1 line 267 for (i)–(x), lines 269–277 for (xi)–(xix), lines 279–292 for (xx)(a)–(f), table rule (x) at line 294, the awkward cases at lines 409–417, and the test list at line 418.

## 3. How it was verified
- **The suite on the real repositories** (`node --test tests/acceptance/S-018/`): 94 tests, 17 pass, 76 fail, 1 skipped (J8).
  - Every failure is "does not exist yet", because there is no adapter. I checked that no other failure message appears.
  - AC61 passes in 3.4 s: `ok 23 - AC61: the census check, run as the spec writes it, prints its pass line`.
- **Joins check** (`python3 governance/checks/v3_checks.py joins --root .`): 12 violations, the same as before. Only J3–J7, J9, J10, J12–J15 and J17 are missing.
- **Oracle fake, no break**: 93 pass, 0 fail, 1 skipped. I fixed the oracle (in scratch) to place each event in the project that holds its file and to fill `rolls_into`.
- **All 20 earlier breaks** still fail their earlier checks. Two also trip new cases: `waiting-failed` trips cold-readings, and `underscore-event` trips several of the new cases.
- **26 new breaks**, with the failing lines:
  - `log-writer`, `checks-kind`: log-lines, checks :264, :270, :282 and :298 (wrong writer; kind "review" instead of "check").
  - `cold-no-roll`: `rolls_into null names no event matching …` for Model-Lab P-002-q017-stop and P-001-build-gate, Service-Desk P-005-experiments, and the P-001 graduation record.
  - `h-who`: M3B and both M3D parts, `who "reviewer" is not "not recorded"`.
  - `folder-piece`: the S-014 rounds file, "5 event(s), not 2" and "0, not 3".
  - `po-critic`: the S-022 rounds, `who "critic" is not "reviewer"`.
  - `ml-who-log`: the four Q-017 rounds, `who "source-checker"`.
  - `not-reconstructed`: the S2 and S3 events, `reconstructed false is not true`.
  - `gha-session`: commit c93bb2ae, session not "not recorded".
  - `proxy-after`: stop-8.md, wrong `who` and `on_behalf_of`.
  - `stale-gates`: Model-Lab trial-gates and build-gate-terms, and Service-Desk glance-waits-gates, `kind "gate"`.
  - `third-stop`: P-003-S-009-third-fail.md, `kind "decision"`.
  - `pass-line`, `fail-line-event`, `error-line`: "1 event(s), not 0" at 20:41:02Z, 01:23:46Z and 17:25:34Z.
  - `third-twice`: "2 event(s), not 1" at 2026-11-15T23:30:14Z.
  - `exp-event`, `lines-cold`, `rq-cold`, `vii-event`, `copy-event`, `readme-other`: "1 event(s), not 0" on reviews/EXP-007/critic.md, P-003-build-lines, Q-002-to-Q-007, cs24, Personal-Org-Operating-Model S-004/reviewer.md and README.md.
  - `joint-twice`: six-phases-v2, "2, not 1".
  - `one-round`: M3D "1, not 2", Model-Lab plan.md "1, not 10", S-009 `_critic-checks` "1, not 4", S-009 rounds "1, not 5".
  - `no-joinup`: S-001 `_reviewer-build`, "1, not 2".
  - `summary-matched`: definer-own-lane-v2, "0, not 2".
- **Record-level fakes, re-run**:

  | Fake | Test that failed |
  |---|---|
  | J11 (E1 lines 3/20, line 21) | tests 1 and 9 |
  | J1-rows | tests 1 and 2 |
  | J8 | test 1 |
  | AC46 | tests 3 and 4 |
  | AC61 (SD-F01 removed) | the script prints `no line: SD-F01` |

  All records were restored afterwards; the fake root is back to 93 passing.
- Outputs are saved at /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fake-runs-1b.txt and /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fake-lines-1b.txt.
- No personal e-mail address appears in any case file.

## 4. What is undone
These are listed in README open points 3 and 4.
- **No real record on any main branch or item/P-005; search in open point 4:**
  - (viii)(d): `git grep usage-limit` over dispatch-log/ finds nothing on either branch.
  - A deleted object: none. The oldest commits date from 24 September to 1 November 2026, inside GitHub's 90-day retention, and no record names an object GitHub did not return.
  - Two `card` entries: every card was counted, 47 on main and 41 on item/P-005, each with one line.
  - An unknown GitHub object: the adapter contract has no field to hand one over. The unknown-file half of that awkward case is written.
  - "Who decided" (b)'s By-proxy branch: no `Proxy:` record is committed after d4b8f1bd on the first-parent line.
  - (iv)'s confirmed numbering and its out-of-order, mismatch, gap and plan.md-replaced layouts: the spec itself says none exists on main.
- **May exist but not searched out in this pass:** line 418's other synthetic shapes. These are the extra (xi) spellings, a malformed pull-request verdict file, one heading per excluding word, S1 spec lines, a brief's `## Outcome` line, and a stop card with a non-Triage route (:140).

## 5. Needed outside my surface
None. The adapter, in tests/desk/S-018/adapter.mjs, is still the builder's, and every code check waits on it.

## 6. Open questions
1. **"Who decided" (b), which form of uptake record?** The spec lets the test name the form. The case names Service-Desk's ledger entry L-0062, together with governance/OPERATING_MODEL_VERSION 3.9.0, both added by first-parent commit d4b8f1bd. Personal-Org-Operating-Model CHANGELOG.md:5 says "Each project takes 3.9 by its own ledger entry". Every record in the case shows Yours whether the desk reads that entry or not, so the case holds either way. The Critic should confirm the form.
2. **Rules where a strict reading would make an event the case does not expect.** I matched these on `kind`, `piece` or `source`:
   - The (x) spec rows take `who` and `writer` from the "main-line commit", which could be the merge commit rather than the adding commit. I left `who` and `writer` unchecked there.
   - Personal-Org-Operating-Model's own pull-request event in the summary case is matched by count only.
3. **Records are not checked.** J1's record form has no Records field, so nothing checks which files are in an event's Records (for example (iv)'s numbering, or a joint file naming both of its paths). Should a later spec map Records to `links`?

## Criterion/join → check (updated)
| Criterion or join | Check |
|---|---|
| AC1–AC8 | s018-ac1-8-event-record.test.mjs (AC1 :24, :37, :42; AC2 :53, :62; AC3 :73, :84; AC4 :99; AC5 :108, :122; AC6 :129, :139, :145; AC7 :155; AC8 :166, :172); checks/S-018/review-rubric.md R1–R8 |
| AC46 | s018-ac46-e2-coverage.test.mjs:39, :73, :94, :111 |
| AC61, `join-test: S-018/J1-census` | s018-ac61-census.test.mjs:21, :27 (passes on full clones) |
| J1, `join-test: S-018/J1` | s018-j1-events.test.mjs:13, :24, over **34** cases in cases/j1 |
| J1-rows | s018-j1-rows.test.mjs:51, :67 |
| J2 | s018-j2-states.test.mjs:17, :26 (17 cases), :33 |
| J8 | s018-j8-copies.test.mjs:20, :29 (skipped until copies are approved) |
| J11 | s018-j11-experiments.test.mjs:26–:73 (9 tests) |
| J16 | s018-j16-sessions.test.mjs:13 (3 cases), :32 |

Files are in /home/user/wt-check-S018:
- tests/acceptance/S-018/README.md
- tests/acceptance/S-018/s018-lib.mjs
- tests/acceptance/S-018/cases/j1/ (the 11 new S018-J1-*.json files)
