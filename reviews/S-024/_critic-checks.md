Verdict: PASS
Outcome: S-024's locked checks do what the frozen spec asks, and the Chief of Staff's ruling on the event-list differences stands. Item 12's completed case still cannot catch a build that dates three of its four pinned rows by side-branch commits, and today's build does exactly that and passes. This is a gap in the spec, not in the checks, and it goes to the Chief of Staff.

**Self-implication flag (D-050):** finding N3 below touches my own earlier check. The round 3 plan review (reviews/S-024/plan.md, "What draft 3 adds") called item 12's four moved events consistent. It did not say that no expectation pins which commit dates them.

## The brief's four questions

**1. The copies: met. One part could not be checked.**
- s024-ledger.test.mjs:127-243 checks each copy against its source: top-level fields, `about`, `altered`, the expectations, `sources`, every project field, and the commits, runs and deployments added. It also checks the dates against `now`, item 5's `file_history` and `files_at`, item 12's `files_at`, line 3 and the file counts, and that each d3-j4 file and its from-d3 copy are byte-identical. I read the logic and found it sound.
- The 26 copies match the spec's table (:250 counts per item). The created `altered` notes are on items 3 to 7 only. sd-handover-sample is the only item 4 case with a note.
- s024.tap shows the copy-check test passing (ok 528), and S-020's and S-023's ledgers also pass under S-024's runner (ok 510-525).
- What I could not check: that no locked file under S-018/, S-019/, S-020/ or S-023/ was edited. I have no git. S-020's and S-023's ledgers compare their own copies with the locked bytes, but most S-018 case files are covered by neither. The Orchestrator's surface_guard diff of 6dcdbb41 must confirm this before the merge.

**2. The audit: met, with two non-blocking points (N1, N2).**
- The first-parent line is read from the clone (s024-audit.mjs:101-128): the `rev-list --first-parent` set, and the oldest first-parent commit that adds each path (rename detection off). Missing or shallow clones fail through `requireCopies`. A clone that lacks the case's main fails naming both. The portfolio counts only its own main as on the line.
- The rules follow item 10 for decision, gate, merge and portfolio cards, hold cards (only while the head's latest governance run has not passed by `now`), questions, missing cards, pull requests, waiting deploys and handovers. In `read` cases they also cover rows :116 and :120 (every first-parent commit that changed the file, with `files_at` or the version at main), the ledger, :121, the other dated paths, and "Who decided" (b).
- S24-1 keeps the spec's meaning. S-020:708 says "a merge card once its tip is merged". Its awkward cases say "a deploy on a private repository whose plan has no required reviewers is not a waiting step". The audit's reading (`pending_deployments` with no reviewer) is narrower than that, so it can only ask for more records, never fewer.
- S24-2 is the approximation the spec already names (:338). It also errs toward more records.
- The before-and-after test (ok 527) shows the gaps exist only in copied files and are all closed afterwards.

**3. The layering: met.**
- run.cjs registers S-020's, S-023's and S-024's hooks in that order. It loads both supersede modules, then installs S-023's redirect and then S-024's, before any test file loads. The ledger checks this order at :374-376.
- S-024's redirect maps locked paths only, so S-023's `rd`/`copied` and `readLocked` reads are untouched (`readOwn` keeps the fs captured before the redirects). The hook swaps only the resolved URL of S-020/d3-lib.mjs. The copy's relative imports (../S-018/s018-lib.mjs, the d3-trap path built from import.meta.url) still resolve to the same files.
- S-023's runner gives the same results before and after this change: before-s023.tap and after-s023.tap both show 525 tests, 223 pass, 222 fail, 80 skipped.
- S-024's runner runs 533 tests: the same 525 plus 8 of its own, with the same 80 skipped.
- Among the 525 shared tests, the only result changes are nine J4 tests that go from fail to pass: sd-2026-11-17-answered, -11-18-answered, -handover-real, -handover-taken, -main-pulls, -main, -pr473-back-at-ready, -session-at-work and -session-done. In after-s023.tap they failed on due times of "not recorded" (e.g. :6619-6624). Those changes are the expected kinds: a J4 due time and a hold card's listing.

**4. The ruling under L-0070: I cannot refute it. Its description needs correcting (N4).**
- No test pins a `number`. A search of every *.mjs under tests/acceptance for a pinned number value found nothing.
- The only expectation on the sd-handover-sample handover is its J4 `due_at`, which is the tightened entry. S018-D3-AC57B-handover pins no time.
- S018-D3-J6-approve-past-30-days expects only `says_has` ["failed", "30"] and finds its run by `target.run`.
- J1 makes a deploy event from "deployments, their statuses and the run's review history" (S-020:554). So when the deployment is held, the new deploy event is made from an added record, and the run's own fallback event drops. That fits the class Risks names.
- No test changes result because of (a), (b) or (c). The nine changes above all come from due times and hold listings.

## Findings

- **N1 (non-blocking). Route: Check author, with the Chief of Staff for the spec's wording.** The audit's `altered` exception (s024-audit.mjs:159) now also covers sd-handover-sample and S018-D2-session-batch1. Their new S-024 notes name 339f2c98 and ffbefc49 and the session and handoff paths. As a result, the first-parent test in the clone no longer runs on the handover records that items 4 and 6 complete. The spec's "Today that covers the six merge-card cases … and S018-J1-who-decided-b-after" (:166) no longer describes what the code exempts. The literal rule allows it and the records are correct (Facts :291-292). The fix is to have the copy test check that each added commit is on the case's first-parent line, or to limit the exception to notes that mark a record as altered.
- **N2 (non-blocking). Route: Check author.** "Who decided" (b) recognises the uptake by a fixed rule: OPERATING_MODEL_VERSION ≥ 3.9, "S-042" in LEDGER, and the first commit touching both files (s024-audit.mjs:299-303). It skips silently when it does not match. The README (:53) does not state this rule. Name it as an open point (S24-3) so that a later model version cannot turn the check off unnoticed.
- **N3 (non-blocking for these checks; carry as a Build-gate risk). Route: Chief of Staff (the spec's limit; D-050 flag above).** events.txt:1028-1044 shows today's build moving only row :120, to 1fbd30b1. Row :116 stays at 23256968 (number 18 -> 20) and :148 at feab1573. EXP-007's :151 event does not change, which per the spec's Risks (:351) means it is still dated by side-branch 57c024b8. Yet s018-j1-events passes (s024.tap:7919), because the expectations pin only `match` and `count`, and the spec froze them (:75). So no locked check holds the build to S-020:510's main-line dating for :116, :148 or :151, even though the case now holds the commits. The spec's Risks call these moves "expected". Their absence is not a stop, but nothing checks it. A later spec, or a hand check at the Build gate, should pin the dating commit.
- **N4 (non-blocking). Route: Chief of Staff.** The ruling's part (a) says "shifting by 1 or 2". The event lists show shifts of up to 4 in the item 4 cases (e.g. events.txt:422-423, 43->46 and 54->58), plus shifts in dotted numbers ("3.1.2" -> "3.1.3", :329). Also, part (b) changes `recorded_at` on existing events rather than adding events. Restate the ruling as "every event `number` after an added event shifts, and an existing event's time is dated by an added record that no expectation pins", so the record matches the evidence.

## Lines to quote whole in the Critic-Check record
- `Verdict: PASS`
- The Outcome line above.
- The self-implication flag paragraph above.

## Files read
- /home/user/Service-Desk/docs/briefs/P-005-S-024-critic-checks.md
- /home/user/Service-Desk/reviews/S-024/_plan-review-round1-critic.md (findings by search)
- /home/user/Service-Desk/reviews/S-024/_plan-review-round2-critic.md
- In /tmp/claude-0/s/314175813734/scratchpad/wt-critic-checks:
  - specs/S-024.md
  - reviews/S-024/plan.md
  - specs/S-020.md (searched for :554, :706, :708, :719)
  - tests/acceptance/S-024/README.md, s024-audit.mjs, s024-ledger.test.mjs, s024-supersede.mjs, s024-hooks.mjs, s024-reading.test.mjs, run.cjs, d3-lib.mjs
  - tests/acceptance/S-024/cases/S-018/d3-j6/S018-D3-J6-approve-past-30-days.json (:1-80)
  - the S-024 notes and `why`s in the copies (by search)
  - tests/acceptance/S-023/run.cjs, s023-supersede.mjs
  - tests/acceptance/S-020/s020-ledger.test.mjs:200-232, d3-lib.mjs (imports)
  - tests/acceptance/S-018/cases/d3-ac57b/S018-D3-AC57B-handover.json
- In /tmp/claude-0/s/314175813734/scratchpad/ca24/: events.txt, search.txt, the test lists and summaries of s024.tap, after-s023.tap and before-s023.tap, and mut/b.

Limits: I had Read, Grep and Glob only. I ran no test and no git or gh command, and checked no record against GitHub or git beyond what the Check author's outputs show.
