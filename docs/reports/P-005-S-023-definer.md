## Outcome
S-023 draft 1 is written, committed and pushed: specs/S-023.md, commit a2762e1c on build/definer/S-023, branched from origin/item/P-005 at ab609184. The committer is definer, with trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S023` and `Spec: S-023`. The spec's header says status: draft, milestones: M7, lineage [S-020, S-022], and that it extends both and supersedes neither. The next step is the Critic's plan review.

File: /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-023.md

I made one ruling the brief asked for that the cited reports leave open. **A gate is due at the main-line commit holding its card file**, 984f4bc7 for P-005-dor-2. It is not due at its gate case's commit (ba691710). The reasons:
- S-020:409 defines "due" as the moment the desk first lists a step.
- J4 lists gate cards from queue/.
- V8 (plan line 140) uses the same words.
- A locked sample already dates a gate this way: S018-D3-steps.json:138 dates P-005-dor-3 at its card commit 04b722ec, not at its gate case f50d7eea.

This reverses the builder's commit 28d99334 ("A gate is due at the commit that holds its gate case"). AC4 says so.

## What each criterion says
- **AC1:** Every waiting entry's "due" time comes from a record the desk has actually read. It is never "not recorded", never borrowed from a neighbouring record, and never the time of the read itself. The rule by kind:
  - Decision card: when S-009's rule first shows it, which is the earlier of its notes' commit and its card entry plus 24 hours.
  - Gate: the commit that adds its card.
  - Question: the main-line commit holding its file, whether or not a pull request carried it. This settles open point d3-3.
  - Pull request: the start of its current spell.
  - Deploy: its deployment's first `waiting` status.
  - Hold, merge and portfolio cards: the commit holding the card file.
  - Missing card: as AC2 says.
  - Handover: the record that first lists it.

  AC40's wait starts are unchanged.
- **AC2:** A missing card is due at the first commit from which every later version of the status file shows the item waiting on that card. To know that, the desk must hold two things: the file's history up to the head, and the version just before that commit (or that commit's patch). The latest change to the file is not proof on its own.
- **AC3:** If the desk has not yet read a record it needs, that project's read is not finished. The project shows "Checking <project>…" and the record is fetched in a later call, within the existing request limits. An entry is never shown, sent or counted with "not recorded". The newest hold card is picked only once every hold card's adding commit has been read.
- **AC14a:** This is the owner's wording. A device that has never read anything successfully, with no read working more than 4 minutes after the desk opened, shows "Late: no read has worked in the <n> minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." It uses AC14's banner component and colour. Any earlier successful read, kept or new, means AC14's own words apply instead.
- **AC4:** Everything else in S-020 and S-022 stands. Nothing is added to the screens, words or colours except AC14a's words.

## The Check author's work (section "What changes in the locked checks")
No locked file is edited. Completed copies go under tests/acceptance/S-023/:
1. **The three sd-merge cases:** add 984f4bc7, ba691710 and the gate case file. Add one expectation: P-005-dor-2 is due at 2026-11-13T05:36:25Z.
2. **sd-missing-card and -found:** add 3a78b9a1. In -missing-card, also add status/P-004.toml's history and its version at a6c41854 (or 2a09981a's patch for it). Note under `altered` that queue/P-004-dor-fail-1.md is left out.
3. **deploy-waiting, both copies:** add deployments 8002602958 (production, `waiting` at 2026-11-23T15:12:33Z) and 6921141774 (preview, `waiting` at 2026-10-07T21:18:47Z), each with its `waiting` status only. Correct `pending_deployments` for run 37686411421 from production to preview.
4. **sd-2026-11-12-failure, both copies:** add 8b6f2cdf and 2e68a77e.
5. **sd-2026-11-17, both copies:** narrow the two questions' `due_choice` to 00:38:17Z (commit 99560d9e). This follows from settling d3-3.
6. **po-q033-open:** no change.
7. **The home test at s020-d2-ac9-14-16-54-home.test.mjs:45:** superseded by a copy whose quiet-line capture (:53) stops before the next "Checking" or "Can't read" line.
8. **AC14a:** one new test.
9. **Supersede table, hooks and runner:** in S-020's form, plus a README that carries the d3-3 sentence. From the freeze, `node --test tests/acceptance/S-023/` is the run the Build gate reads. S-020's runner stays unchanged beside it.

I checked every commit, time, first-parent position and deployment in the Facts section against git in /home/user/Service-Desk and `gh api` today. I did not run the test suite.

## Open questions
None for the owner. Two points for the Critic:
- **AC41's wording.** If the Critic reads AC41's "the wait's start is the step's due time" as tying J4's `due_at` to AC40's starts, the choice for gates and questions goes to the owner: AC40's start, or the record that first lists the step (this draft's choice). The spec lists this under "Settled here".
- **Test cases item 2 skips.** Item 9 names the tests that load these cases from a search. The Check author confirms that list.

Also: the brief cites docs/reports/P-005-S-020-definer-due-times.md and docs/reports/P-005-S-020-check-author-due-times.md, and the two answer records. None of them is on item/P-005. The spec cites them as landing with #546.
