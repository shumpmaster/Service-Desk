# Brief: Definer, S-024 (P-005, M7): the timeline's remaining short J4 cases

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026.*

Owner's answer, verbatim: "S-024, real runs (Recommended)" (card questions/P-005-s024-short-cases.md, #548; the answer record will land as decisions/questions/P-005-s024-short-cases.md).

Write specs/S-024.md on `build/definer/S-024`, branched from origin/item/P-005 (a6b0fbf4), in the worktree /tmp/claude-0/s/314175813734/scratchpad/wt-definer. It extends S-020, S-022 and S-023, supersedes none, milestone M7, status draft. No new criterion of meaning: an "Unchanged" clause as S-023 AC4, and only what the locked checks need.

Start from the two audits (read both whole): docs/reports/P-005-short-j4-cases-definer.md (yours) and docs/reports/P-005-short-j4-cases-check-author.md, in /home/user/Service-Desk. Take the union of what they found:
1. **The owner's choice: real runs.** The four November cases (sd-2026-11-13, -11-17, -11-17-answered, -11-18-answered, with their from-d3 twins and S-023's -11-17 copies) gain the head's real governance run (43447486559, 43795053025, 44094522111, 44314129475), which concluded success before each `now`; the hold card is then no entry (`present: false`). S020-AC62-five.json's fifth project, built from sd-2026-11-17, moves ci-hold-36132341d06c from `expect_sent` to `expect_sent_not`; name that change for the owner's freeze approval.
2. **sd-2026-11-12-failure** (both, superseding S-023's copies): 3a78b9a1 and 3c9acc2a; the hold card and question:P-003-baseline-proof listed with their due times. Rule yourself whether to add run 43242825939 marked altered to `in_progress` at `now`.
3. **The nine ffbefc49 files**: 3a78b9a1, 884ce48d, 50e6892c and run 47012580532; ci-hold-821406df0efa due 2026-12-02T09:15:39Z, the older two absent. sd-handover-sample also gains 339f2c98 for its handover entry.
4. **The three d2 view cases** (S018-D2-levels, -first-record-altered, -levels-plan-order-altered): complete them with status/P-004.toml's `file_history` and `files_at`, kept out of `commits`, with an `altered` note (Chief of Staff's ruling, under L-0070: complete, not an open point, so AC3 never turns a place those tests read into "Checking…"). S018-D2-at-work's waiting run: your call, stated.
5. **d3-ac40b's `projectAt`**: AC3 reads per project, as its text says ("that project's read is not finished"; Chief of Staff's ruling under L-0070). The new d3-lib copy hands each moment the adding commits and status-file history from the clone, and the README fixes the form for a read not finished.
6. **The runner and its ledger**: a supersede table layered on S-023's, never redirecting S-023's own copy paths (s023-ledger.test.mjs reads them raw); d3-j4/from-d3 pairs identical; S-024's runner becomes the run the Build gate reads; a ledger test that runs the audit statically on every case the runner runs (the guard against another count-based list); the S23-3 open point's words (the Check author's return) stated in S-024's README as now closed.
7. Every record named with its sha or id and time, checked against git or `gh api` (GET only) today.

Keep every meaning of S-020, S-022 and S-023; add no screen, word or colour.

Commit as definer (`git -c user.name=definer -c user.email=definer@agents.invalid commit`), trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S024`, `Spec: S-024`, `Outcome: <one plain sentence>`. Push the branch. Return `## Outcome` first, then what each part says in plain English, and open questions.
