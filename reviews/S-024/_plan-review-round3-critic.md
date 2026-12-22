Verdict: PASS
Outcome: Draft 3 fixes both blocking findings from round 2 and the three remaining notes, and nothing it adds blocks a freeze; the three new findings below are non-blocking and go with the spec to the freeze.

**Round 2 findings, rechecked against draft 3**
- **B4 (the ledger had no way to tell a main-line commit from a side-branch one): resolved.** Item 10 now decides main's first-parent line in git, never from the case (:162-167).
  - **The test:** a commit counts when it is in `git rev-list --first-parent <the case's main>`, run in `$S018_CLONES/<repo>`.
  - **Which commit:** it must also be the first commit on that line whose tree holds the path. The only exception is a case whose `altered` note names that commit or path.
  - **Missing clones fail, never skip.** An absent, shallow or incomplete clone fails the ledger. This reuses `requireCopies`, which I checked: S-020/s020-supersede.mjs:143-166, with :155 covering shallow clones.
  - **The portfolio** is handled through the rule that a case's `main` is on its own first-parent line.
  - **Every rule that says main-line or adding commit uses this one test** (:168).
  - **The exception is named and real.** The merge cases' `altered` note names queue/Q-028-merge-by-hand.md (S020-J4-sd-merge-by-hand.json:1268), which is the path the exception allows. Facts :302 report that the test passes on every other `waiting-list` case today; I could not run it myself.
- **B5 (item 12's audit checked only one row of its case): resolved, by option (a).**
  - **Rows :148 and :151** are now completed with their own first-parent commits: 81dee470 and 9c6b1be1.
  - **The three spec merges do not touch those two files.** `git diff --name-status` evidence for this is in Facts :300.
  - **The four events that move are named as expected in Risks** (:347-352), with no count changing. Two files under reviews/EXP-007/ change adding commit but make no event.
  - **The sweep now covers every row S-020 dates by a main-line commit**, plus ledger rulings and "Who decided" (b), across 75 cases. It finds only this case short (:237-249), and the ledger keeps those rules (:179-184).
  - **Leaving EXP-008 out is justified** by S-018/README.md:30-34: no expectation in the case turns on it.
- **N9 (stale status-file text in J2): resolved.** J2 (:277) no longer mentions status files.
- **N10 (events from item 12's added commits): resolved.** The before-and-after report must name every event from all 110 `files` entries the five added commits carry (:354).
- **N11 (`altered` allowance for item 12): resolved.** The Check author may drop item 12 from the allowed list; the outcome is the same either way.

**What draft 3 adds**
- **The first-parent test:** sound, as described under B4.
- **Item 12's two extra commits and the four events they move:** consistent with S-020:510's "main-line commit", with S-022 AC9 (S-022:67), and with the case's pinned entries. No `match`, `count` or `fields` value changes.
- **The corrected `about`:** it is the check's own text, which the adapter never reads. It is listed in the preamble with the corrected `why` for the owner's approval at the freeze.
- **Owner-facing summary:** what the owner is asked to approve (:63-76) is complete and accurate. It lists the entries added, the one tightened, the one moved, and the corrected `why` and `about`.

**Non-blocking findings**
- **N12. AC62's fifth project has no clone under its own name. Route: Check author.**
  - The fifth project is Service-Desk's records renamed to shumpmaster/Fifth-Sample, so no `$S018_CLONES/Fifth-Sample` exists.
  - Item 10 audits "cases built at test time … from the cases they read". The ledger should therefore audit the fifth project as its source reads: sd-2026-11-17, and sd-main-pulls for pull request #473, against the Service-Desk clone, before the rename.
  - If it audits under the renamed project instead, it will fail with "no clone". The README should say which it does.
- **N13. A zero count in S018-J1-ledger-rulings may hold only because records are missing. Route: Chief of Staff, carried as a risk to the Build gate.**
  - Risks :356 says the case's "no docs/LEDGER.md event" count of 0 holds only because the read lacks the commits of its 6 `type: delegation` entries.
  - A build that drew those entries under row :167 with their time "not recorded" could fail that zero count. That is not S-024's doing: the case is unchanged and S-024 reads it the same way.
  - The gate's case should carry this as a known risk until a later spec narrows that expectation.
- **N14. The ledger now needs the clones. Route: Chief of Staff, for awareness.**
  - S-023's ledger ran with no clones. S-024's fails without full clones under `S018_CLONES`.
  - The Build gate already supplies them (S-020:794), and Risks :355 names this. But a local `node --test tests/acceptance/S-024/` will now always show the ledger red without them.

**Limits:** I had Read, Grep and Glob only. I checked no git or GitHub fact: no commit, place on the first-parent line, file list or count. I did not run the sweep or any test. This verdict trusts the evidence in Facts for those.

**Files read**
- /home/user/Service-Desk/docs/briefs/P-005-S-024-critic-3.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-024.md (draft 3: :27-76, :155-254, :296-375, and the rest by search)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-020/s020-supersede.mjs:135-174
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-020/cases/j4/S020-J4-sd-merge-by-hand.json (`altered`, :1268)
- Relied on from rounds 1 and 2: specs/S-022.md:67, specs/S-020.md:602, S018-J1-experiment-checks-and-x.json:901-973, and the S-023 runner, supersede and ledger files in the same checkout.
