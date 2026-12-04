# The Check author's return on S-018's locked checks, part 3 revision (brief 3b), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-3b.md. Commit 939f9bf3 on build/check-author/S-018-d3 (local). The return follows unchanged.*

Part 3b (brief docs/briefs/P-005-S-018-check-author-3b.md) is committed: 939f9bf3 on build/check-author/S-018-d3, in /home/user/wt-check-S018-d3. Every new check fails on a deliberately broken fake and passes on an unbroken one. With no adapter, the full suite still fails only with "does not exist yet". Not pushed or merged.

Some items have no real record, so they have no case. Each is named in d3-README's open points with the search that found nothing:
- an unknown `-00:00` time;
- a `Proxy:` ending record, or a gate ruling with `Proxy:`, committed after the model 3.9 uptake;
- a handover;
- a run left unapproved for 30 days;
- a pull request the desk would not list.

**One boundary slip to report.** A `git ls-tree | grep` in the Service-Desk clone matched `src/lib/versions.js` and `src/public/lib/versions.js`. The loop then printed their first three lines, which are header comments about version reads. I used nothing from them, and nothing else under src/, docs/handover/, docs/reports/ or tests/desk/ was opened.

## 1. Changed (by file)
All paths are under /home/user/wt-check-S018-d3/tests/acceptance/S-018/.

- **d3-ac40b-wait-count.test.mjs** (new). An AC40 test of the same form as d3-ac40, adding:
  - untimed waits;
  - pull-request checks of the form "if listed, each wait is exactly one spell, once, with its actor";
  - medians per actor;
  - a UTC commit-time check;
  - an uptake comparison (the same records run without and with the uptake record);
  - a re-run at a shifted clock.
- **cases/d3-ac40b/**, six cases:
  - `sd-cards-by-notes`: Q-026-stop-1, Q-026-stop-2 and failure card P-003-failure-15, each shown by its notes.
  - `sd-gates`: P-005-dor-2 and P-005-dor-3 (`Proxy:` rulings, the owner's by (c)), plus P-005-dor-fail-1. The gate case commit 04b722ec is +00:00, so it is the UTC case.
  - `sd-deploy`: deploy:37686411421/1 and /2, timed from the deployments' `waiting` and `queued` statuses.
  - `ml-pr51-spells`: Model-Lab #51 went back to draft and returned to ready, giving two spells. It merged before the window's end.
  - `sd-16nov-3dec` and `sd-16nov-3dec-uptake`, the same records run without and with the uptake record:
    - the s012 question, and stop-6 whose `Proxy:` line comes before the uptake;
    - questions filed via #480 and #483, both `Merged-By: orchestrator`; those two pull requests are the agent-merge cases;
    - P-005-s018-open and P-005-s018-freeze, ending in `Recorded:` answers;
    - P-005-workflows-plan, asked with no question file and listed untimed.

    The uptake record named is governance/OPERATING_MODEL_VERSION at 3.9.0, first on main at d4b8f1bd (also ledger L-0062).
- **d3-j6b-actions.test.mjs** (new, `join-test: S-018/J6`), with cases/d3-j6b/:
  - Try again: no page, and `reads` names the project (AC21).
  - Headless Run: the event of commit 04b722ec, whose trailer is `Agent-Session: gha-43445775558-1`. The sheet must offer "Run", must not open Claude, and any page it opens must be that run's page.
- **cases/d3-j4/**, two new cases:
  - `S018-D3-J4-sd-2026-11-12-failure`: main at 9811f81d. The failure card is due at its notes (14:29:35Z) and Q-026-stop-1 at its notes (08:18:34Z).
  - `S018-D3-J4-sd-main-pulls`: main at ffbefc49, with the open pull requests #473 and #498.
- **cases/d3-ac57/**: a failure-card case (P-003-failure-15; `drop` can't be undone) and a pull-request case (pr:473, nothing closing).
- **README.md**: one pointer line to d2-README.md and d3-README.md. Nothing else in it changed.
- **d3-README.md**:
  - contract additions, all optional: `uptake`; `deployments` and `deployment_statuses`; an untimed wait's start and end may be null; `action-page` gains `reads`, `offered` and a commit target; `decoded-card` may open a step the list does not hold;
  - the new cases and the updated table;
  - open points: d3-1 settled (part 2's only kind is `view`, so no collision); d3-2, d3-6, d3-7, d3-12 and d3-13 updated; d3-14 to d3-18 new.

## 2. Why
Brief 3b, items 1 to 6. No committed check's logic changed; existing files only gained cases. The new scenarios needed expectation forms the locked tests ignore (actor, untimed, "if listed" spells, the uptake comparison, `reads` and `offered`), so they went into new files rather than into the locked ones.

## 3. Verified
- **Full suite, no adapter** (`node --test tests/acceptance/S-018/` in the worktree): 188 tests, 18 pass, 169 fail, 1 skipped. A script confirmed every one of the 169 failures says "does not exist yet".
- **Joins check** (`python3 governance/checks/v3_checks.py joins --root .`): still FAIL, 6 violations, the same as before. They are J3, J7, J13, J14, J15 and J17, all part 2's, whose tests are on part 2's branch.
- **Unbroken fake** (scratch /tmp/claude-0/s018d3/fake/adapter.mjs, never committed): `node --test tests/acceptance/S-018/d3-*.test.mjs` gives 105 tests, 105 pass. I fixed two faults in the fake itself before this result.
- **Each break and the line it fails with:**

| Break | Line it fails with |
|---|---|
| spells | `pr:51: a wait from …23:26:46Z to …2026-11-05T13:25:09Z is no spell of it` |
| untimed | `question:P-005-workflows-plan: timed true, not false — …` |
| notes | `P-003-failure-15: starts …2026-11-13T14:29:34.000Z, not 2026-11-12T14:29:35Z` |
| deploy | `deploy:37686411421/1: ends …21:04:42.000Z, not at 2026-10-07T21:04:27Z or …` |
| agent | `pr:480: actor proxy, not owner — …is the owner's`, and the same for pr:483 |
| proxyb | `P-005-stop-6: actor proxy, not owner` and `P-005-stop-6: owner without the uptake record, proxy with it` |
| side | `question:P-005-s012-pr-counted: ends …13:32:02.000Z, not at 2026-11-17T13:37:02Z` |
| clock | `not ok … run again … at another clock time` |
| tryagain | `Try again does not read shumpmaster/Service-Desk again now … reads []` |
| headless | `the sheet offers "Open in Claude", not "Run"` and `Run opens "https://claude.ai/code/gha-43445775558", not the run's page …` |
| notes-due (J4) | `P-003-failure-15: due_at 2026-11-13T05:20:19Z is not 2026-11-12T14:29:35Z` |
| undo (AC57 failure card) | `drop closes work but does not carry "Can't be undone"` |

## 4. Undone (no real record; each searched and named in d3-README)
- **`-00:00` time** (d3-12): no commit in the four clones has a `-0000` offset, and no record holds a `-00:00` time.
- **`Proxy:` after the uptake** (d3-12): no ending record or gate ruling with `Proxy:` was committed after d4b8f1bd. stop-8, added by d4b8f1bd itself, has no card on main.
- **Handover** (d3-2): there is no wait for AC40 and no card for AC57. No `handover_required` field exists on any branch.
- **A pull request the code would not list** (d3-7): the listing rule lives in src/.
- **J6's run past 30 days unapproved** (d3-15): every one of the 236 reviewed deployments went from `waiting` to `queued`.

## 5. Needed outside my files
- **The README pointer:** it names d2-README.md, which exists only on build/check-author/S-018-d2, so the line reads true once both branches are merged.
- **A correction to my first report:** I said no pull request had ever gone back to draft. Model-Lab #51 did. d3-7 now says so, and #51 is AC40's two-spell case.

## 6. Open questions
These are d3-14 to d3-18 in d3-README.md, plus the updated d3-7:
- **d3-14:** is a card answered before the rule shows it a wait of no length, or no wait at all?
- **d3-15:** no case exists yet for a run past 30 days unapproved.
- **d3-16:** J6 does not say what Run opens.
- **d3-17:** an untimed question has no start; the case places it in the window by its answer's main-line commit.
- **d3-18:** I took the queue card file as a gate's "gate case".
- **d3-7 (updated):** the pull-request checks are "if listed", because the listing rule is unknown.

## Criterion and join → check (part 3, updated)
| Criterion / join | Check |
|---|---|
| AC18 | d3-j4-waiting.test.mjs:21, :46, :101; rubric D3-R1 |
| AC19 | rubric D3-R2 |
| AC20 | d3-j4-waiting.test.mjs:129; rubric D3-R3 |
| AC21 | d3-j6-actions.test.mjs:45, :97; d3-j6b-actions.test.mjs:18 (Try again); d3-ac38-limits.test.mjs:20; rubric D3-R4 |
| AC22 | d3-j4-waiting.test.mjs:21, :146; d3-j6-actions.test.mjs:127; rubric D3-R5 |
| AC23 | d3-j5-alerts.test.mjs:75, :100, :121; rubric D3-R13 |
| AC24 | d3-j6-actions.test.mjs:108; d3-j5-alerts.test.mjs:137; rubric D3-R14 |
| AC25 | d3-j5-alerts.test.mjs:149; rubric D3-R13 |
| AC26 | d3-j9-device-log.test.mjs:35, :46, :55, :67; rubric D3-R15, D3-R11 |
| AC57 | d3-ac57-card.test.mjs:25, :40 (7 cases: stop, readiness, failure, gate, question, pull request, deploy); rubric D3-R6 |
| AC58 | d3-j4-waiting.test.mjs:101; rubric D3-R7 |
| AC59 | d3-j4-waiting.test.mjs:176; d3-j6-actions.test.mjs:45; rubric D3-R8 |
| AC60 | d3-j9-device-log.test.mjs:67; rubric D3-R11 |
| AC37 | d3-j10-widget.test.mjs:17; rubric D3-R16 |
| AC38 | d3-ac38-limits.test.mjs:20, plus the network trap on every part 3 case; rubric D3-R9 |
| AC39 | rubric D3-R10 |
| AC40 | d3-ac40-wait-count.test.mjs:57, :80, :93, :99; d3-ac40b-wait-count.test.mjs:60, :100, :113, :129, :144 |
| AC41 | d3-ac41-unseen-count.test.mjs:22, :36, :42, :51, :56, :60, :68 |
| AC42 | d3-ac42-hand-check.test.mjs:23, :39; rubric D3-R17 |
| AC43 | d3-j12-value.test.mjs:14; rubric D3-R18 |
| AC44 | d3-j4-waiting.test.mjs:166; rubric D3-R19 |
| AC45 | d3-ac45-notes.test.mjs:22, :27; rubric D3-R12 |
| J4 | d3-j4-waiting.test.mjs:21 (12 cases), :46, :72, :82, :183 |
| J5 | d3-j5-alerts.test.mjs:75, :100, :121, :137 |
| J6 | d3-j6-actions.test.mjs:45 (15 cases), :97; d3-j6b-actions.test.mjs:18 (Try again, headless Run) |
| J9 | d3-j9-device-log.test.mjs:35, :46, :55, :67, :86, :91, :96, :99 |
| J10 | d3-j10-widget.test.mjs:17 |
| J12 | d3-j12-value.test.mjs:14 |

The commit is authored as check-author with the trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-3b`, `Spec: S-018` and `Outcome:`. As the project's CLAUDE.md requires, it has no co-author or model lines.
