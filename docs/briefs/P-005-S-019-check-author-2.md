# Brief: the Check author fixes S-019's locked checks after round 1's review (P-005)

*Written by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026. Round 1 of the locked checks' review failed both parts. The verdicts are recorded verbatim in reviews/S-019/_critic-checks.md; read that file in your worktree, since it is the feedback for your pack. Your first brief, docs/briefs/P-005-S-019-check-author.md, holds wherever this one does not change it: the write lane, "What to write", and the return. Your helper's signature is `Agent-Session: session_01QBwHGHsN2Jf15LUEhKnRUj/check-author-2`.*

spec: specs/S-019.md (frozen at draft 9)   surface owner: check-author

## Where and how you work
- **Worktree:** /tmp/claude-0/s/792818640184/scratchpad/wt-check, on branch build/check-author/S-019 at 5ec656f9.
  - It is a sparse checkout with src/, docs/handover/, docs/reports/ and tests/desk/ left out. Never open those paths anywhere, nor any builder's work or return.
- **Write lane:** tests/acceptance/S-019/ and checks/S-019/ only. S-018's files are never edited.
- **Commit** on your branch only; never push or merge. Use:
  `GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=check-author -c user.email=check-author@agents.invalid commit`
  - Plain subject first.
  - Trailers: `Agent-Session: session_01QBwHGHsN2Jf15LUEhKnRUj/check-author-2`, `Spec: S-019`, `Outcome: <one plain sentence>`.
  - No model names anywhere.

## Fix every finding, as a class, not only where it points
**Blocking:**
- **K1-A:** S-019's alert checks need a real hold card (d3-README.md:38's change, specs/S-019.md:727). Use Service-Desk's queue/ci-hold-36132341d06c.md, as cases/j4/S019-J4-sd-hold-open already does.
  - Put it in an S-019 steps case or in the J5 chain.
  - Assert it is sent once and is in the next run's `notified`.
  - Record d3-README.md:38 in README's table.
  - A merge card and a missing card are optional, as marked samples.
- **K2-A:** AC62's expected set for the fifth project is J4's waiting list on that project's records at the case's `now`, with J4's alert-route filter applied. Take it from the same adapter's `waiting-list` run, not from S-018's partial expectations. Keep the check that a question, a decision card and a pull request are among the steps sent.
- **K2-B:** a pull request's notice carries its title, unless its author is outside (J4, :659, src/lib/waiting.js:105-106 as the spec cites it).
  - Add one case with an owner- or agent-authored pull request and one with an outside author.
  - Narrow README.md:28 to match.
- **K2-C:** compare AC57's `kind_line` ignoring case and a trailing full stop.

**Non-blocking (fix each):**
- **K1-C:** the ledger's two holes:
  - narrow the address exemption to comment lines or lines below the own-checks marker;
  - assert that every superseded span holds a cited line or a `via` line.
- **K1-D:** name d3-README.md:85 and :124 in README's table, against s019-j4-waiting.test.mjs.
- **K1-E:** fix the three text slips: s019-d3-ac45-notes.test.mjs:5; README's failure count, which is five; and the rubric preamble's pointer note.
- **K2-D:** AC62's clear-log check takes the fifth project's titles and paths from its `waiting-list` run, and its notices get J5's `words` check.
- **K2-E:** make the signature mismatch a real one, using a different `state_key`, not a flipped character.
- **K2-F:** cases/j4/S019-J4-sd-missing-card-found asserts `P-004-dor-fail-1` present, and the test fails if either entry is missing.
- **K2-G:** add `state` to the core and timeline rows and compare it (AC20's "the same steps, states and count").
- **K2-H:** the AC63 probe:
  - set `Error.stackTraceLimit = Infinity`;
  - do not count a read whose stack passes through `node:internal/modules/` between the patched call and the shared file's frame.
- **K2-J:** match the pull request's number field exactly.

## Settled by the Chief of Staff (under the owner's ruling on pace, L-0070), and reported
- **K1-B and K2-K (S19-6):**
  - AC40's three kinds are listed in `apart`, never in `waits`. AC40 says "listed apart" (:469), and :742 and :744 keep d3-ac40 and d3-ac40b standing, which reject a kind outside the six in `waits`.
  - Pin the contract (README.md:32) and s019-ac40-new-kinds.test.mjs to `apart`, and say so in S19-6.
- **K2-I:** AC62's case reads the fifth project "through the key's read path, handed sample responses" (:429). So the `alert-job` input says which credential each read uses, either the job's own read key or the workflow's token. The case hands the fifth project's responses only to the job's key, and a read with the workflow's token gets GitHub's 404. A build that still reads with the workflow's token then fails. Add this to the contract and its README line.
- **S19-5, S19-8, S19-9 and S19-10** are spec gaps the checks read faithfully. They go into the Build gate's case as noted; change nothing for them.

## Verify and return
- Run `node --test tests/acceptance/S-019/`: every failure is "does not exist yet" or one of S-018's five standing ones. Give the counts.
- Run `python3 governance/checks/v3_checks.py joins --root .`, as before.
- Each fixed blocking check must fail on a deliberately broken fake, with its failing line; keep the fakes in scratch, not committed. For K2-A and K2-C, also show that a correct fake now passes.
- Return the six-part contract, with a table: each finding → the file:line that fixes it.

## Round 2's findings (added by the Chief of Staff, 5 December 2026)
Round 2 (reviews/S-019/_critic-checks.md, "Round 2") passed every round 1 fix and both settlings. It failed on one fault of meaning and two small points. The verdict has been copied into your worktree. Fix all three in one commit, with the signature `Agent-Session: session_01QBwHGHsN2Jf15LUEhKnRUj/check-author-3`.
- **R2-A (of meaning):** AC20's "the same states" means J2's state value, not the words a row prints.
  - Define `state` in README.md:27 as J2's state value the row shows, from J2's closed set.
  - Compare that value at s019-j4-waiting.test.mjs:182.
  - Keep the presence checks for the value.
  - A core row form that prints no state word must still pass, since the adapter reports the value.
- **R2-B (small):** hand Service-Desk's `workflow_token` a 404 too, so that every project is read with the job's key (J5 :660). Keep the test title true.
- **R2-C (small):** drop the words-split pieces from AC62's `bad` set. The ids, titles and paths from the fifth project's waiting list cover AC62's "step ids, titles or name".

Verify as before:
- the full suite's counts;
- R2-A: a correct fake whose core rows print no state word passes, and a fake with a wrong state value fails;
- R2-B: a fake reading Service-Desk with the workflow's token fails;
- R2-C: a correct fake whose clear log holds "Waiting for your decision" passes.
