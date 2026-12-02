# The Definer's return: S-018 draft 4 (brief docs/briefs/P-005-S-018-definer-4.md)

*Recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed. The Chief of Staff re-ran AC61's check on build/definer/S-018 at 6bf9cba4 ("census check: 185 lines, every file placed once") and the surface guard on 6d5d1c49..build/definer/S-018 (4 commits, one merge skipped, OK), and read the "For the Chief of Staff" line (specs/S-018.md:270).*

---

**In plain words.** Draft 4 of S-018 is written and committed locally on build/definer/S-018, not pushed. It fixes both reasons round 3 failed, IA and IB, and the minor IC.
- **IA, answered questions shown as waiting:** fixed with one rule that every list and the phone now use. An answered question no longer shows as waiting in any project. The three questions in the operating model's project that you already answered (Q-033 to Q-035) now drop off.
- **IB, summed-up rounds read from prose:** a summed-up round is now told only from four fixed forms of line, never from prose. That leaves 45 rounds (33 FAIL) shown as 23 events. You were shown 48 rounds (33 FAIL) as 25 events. All 33 failures are kept, including the three failed build reviews before the operating model's stop.
- **Three passing rounds no longer show as reconstructed events:**
  - one is shown as its pull request's own review instead;
  - two give no round number and are not drawn.

  This is set out in a line headed "For the Chief of Staff", for you to decide whether it goes to the owner. I did not choose for the owner.
- **No new open question.** A failed round 4 would be the spec's third failure and would stop the spec.

## Six-part contract
- **Changed:** only `/home/user/wt-definer-S018/specs/S-018.md` (48 lines added, 26 removed). Commits, each as `definer <definer@agents.invalid>` with `Agent-Session: session_01QBwHGKTEFs33uZUc51nZ5x/definer-S018-4`, `Spec: S-018` and `Outcome:`:
  - b3d86e83: merge of orch/P-005-S018, `--no-ff`
  - 9def2b29: IA and IC
  - 9d466f79: IB and the check that each rule reads fields only
  - 6bf9cba4: change notes and the plan review section
- **Why:** round 3's findings (`reviews/S-018/plan.md` at 6d5d1c49) and the brief `docs/briefs/P-005-S-018-definer-4.md`.
- **Verified:** AC61's check, run from the worktree with the spec's one-line command, at Service-Desk origin/main 5e79492d and origin/item/P-005 3a2f80d7 (the other three repos at 32f1010, ee16621, 7ca0159). Output: `census check: 185 lines, every file placed once`.
- **Undone:**
  - Not pushed.
  - The experiment registrations still name S-017 (J11's line is kept for that).
- **Needed outside my surface:**
  - The Chief of Staff decides on the "For the Chief of Staff" line.
  - Round 4 plan review.
  - Re-pointing the registrations, under a separate brief.
- **Open questions:** 6, 7, 8, 9 and 11 remain, unchanged. No new ones.

## Findings (S-018 line numbers)
- **IA:**
  - **The new question rule:** J4's question rule is at :400 and its new test case is in J4's test at :400.
  - **Places that now cite the rule:**
    - AC18 (:161) and J5 (:401)
    - AC40's owner question (:206)
    - J1 rule (xii)'s last sentence (:249) and rule (xx)(f) (:271)
    - Owner's rulings: the record paragraph (:614) and ruling 27 (:620)
    - The census form lines SD-F83 (:863), PO-F03 (:817) and PO-F04 (:818)
  - **Every question file on each project's main branch, tested against the rule:**

    | Project | Question file | Listed? | Why |
    |---|---|---|---|
    | Service-Desk | questions/P-005-s018-open.md | No | Its answer record of the same name is on main; the rule drops it, not the deletion in pull request #496 |
    | Service-Desk | questions/_TEMPLATE.md | No | A template |
    | Model-Lab | questions/_TEMPLATE.md | No | A template (the only file there) |
    | Personal-Org-Operating-Model | Q-033 to Q-035 | No | Each has its `_owner-answer-q03n.md` answer file (S-041, S-040, S-042) |
    | portfolio | none | — | No questions/ folder |

    So no question waits today.
- **IB:**
  - Rule (xx)(e) is rewritten at :262 to :270: the four line forms are at :263 to :267, the counts at :269 and the "For the Chief of Staff" line at :270.
  - Other lines changed to match: rule (xvii) (:254), table lines :122, :131 and :132 (:300, :309, :310), SD-F11 (:680), SD-F56 (:725), PO-F08 (:822), PO-F24 (:838), ruling 26 (:619), and J1's test (:397).
  - (xx)'s opening sentence (:257) now says, rule by rule from (a) to (f), that each test reads fields only. Only (e) failed that test, and it is rewritten.
- **IC:**
  - The Plan review section (:102) now cites round 2 as `reviews/S-018/_plan-review-round2.md` and round 3 as `reviews/S-018/plan.md`.
  - Rule (xx)(d) (:261) now cites the verdict lines, :362, :170 and :86, in place of the round headings.

## Class sweeps
- **Item 2, every summary form, with what gives subject, kind and round:**

  | Form | Where | Subject | Kind | Round |
  |---|---|---|---|---|
  | S1 | A spec's `## Plan review` line | The file path | Plan review (from the heading) | The opening `Round <k>`; the verdict must follow the label or sit in its bracket |
  | S2 | A pull request verdict file's `- S-<nnn> plan review:` line | That line | `plan review:` or `Build review:` part | The round words in each part |
  | S3 | A pull request verdict file's `Earlier rounds a–b were …` line | The one spec id in the file's `Reviewer:`/`Reviewed:` lines | Build review (from the file's form) | The span in the line |
  | S4 | An answer record's `How it was answered:` line | The record's name | Cold reading (by the words `cold read`/`cold reads`) | The round words in the line |

  - **No round number:** no event.
  - **A build summary at the commit the file's `Reviewed:` line names:** that is the file's own (i) event.
  - **Any other line** tells no round, so the census's caveat that free-written summaries are not claimed complete still holds.
- **Item 3:** rules (a) to (f) are checked at :257 (the result is above, under IB).
- **IA's class:** the J4 sweep is in the table above.

## Summary rounds again, beside the 48 (33 FAIL; 25 events) the owner was shown
Scope: every spec, every pull request verdict file and every answer record in the four projects.
- **Told by the forms:** 129 rounds. One is not in the census: `specs/S-018.md:71`, which matches its kept file.
- **Of the census's 193:**

  | Result | Rounds | FAIL |
  |---|---|---|
  | Told, matched to a kept file, no event | 83 | 59 |
  | Told, unmatched, shown as events | 45 | 33 |
  | A file's own (i) event | 1 | 0 |
  | Told by no form, no event | 64 | 40 |

  Of the 64, 62 match rounds kept as their own files, so those rounds still show from those files.
- **The 45, file by file:**
  - Personal-Org-Operating-Model `reviews/20/reviewer.md:4-6` (12 rounds) and `reviews/1/reviewer.md:7` (3) give 15 events: :118 7, :117 3, :132 4, :131 1.
  - Service-Desk's 8 answer records give 30 rounds (22 FAIL, 8 PASS) as 8 cold-reading events.
- **Total:** 45 rounds (33 FAIL) as 23 events, against the 48 as 25.
- **The three passing rounds no longer shown as their own events:**
  - S-018's build PASS at b5f0dfd: shown as pull request #20's own review.
  - S-019's build PASS at 08fead0 (`reviews/20/reviewer.md:6`): no round number, not drawn.
  - The fifth cold read in `decisions/questions/P-005-experiments.md:13`: no round number. That question's cold reading still shows PASS.

The sweep script is `/tmp/claude-0/-home-user/5b456249-9cca-58d6-b29c-c61ceb6fa566/scratchpad/summary4.py`.
