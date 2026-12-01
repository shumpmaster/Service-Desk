# Ruling needed: should the desk take the operating model's version 3.9 now, with the 3.8 changes it builds on?

Milestone: M6, M7, M8

## In plain words
The desk runs version 3.7.3 of the operating model; the model is now at 3.9.0. Version 3.9 is the change you asked for: your own answers, when the Chief of Staff writes them down, are marked "the owner's own answer" instead of "done at the owner's request". The timeline spec's "Who decided" column waits on the desk having it. 3.9 sits on top of 3.8, which adds the plain titles, outcomes and fuller session lines the timeline is built to read. Taking it changes the desk's check tools and some instructions; every record the desk already holds stays valid, and no form the desk accepts today is refused. It is a governance change, so under the desk's rules it cannot simply be undone by defaulting; it can be reversed only by a later ruling and change.

WHY: S-016's "Who decided" rule (b) applies only once model S-042 is in force here, and the timeline reads batch 1's records (3.8). The desk's copies of the model's tools are behind by five versions. Leaving it unruled keeps the desk writing your answers under the proxy line you asked to replace.
OPTIONS:
  A. Take 3.9 now (3.7.4 to 3.9.0 together) — the model's tool changes since 3.7.3 are applied onto the desk's own copies, keeping the desk's own additions (the ledger composition from your P-003 ruling and the check author's lane); the version file reads 3.9.0; the decisions README and gate template take 3.9's wording; one ledger entry. Brings: your answers marked as yours from the next record; batch 1's forms accepted. Asks of you: a merge with the Reviewer's verdict and yours (governance change). Costs: one pull request. Can be undone only by a later ruling.
  B. Wait — the desk stays at 3.7.3. Brings: no change now. Costs: your answers keep the proxy line; S-016's rule (b) never applies; the gap to the model grows.
RECOMMENDATION: A — the changes are additive, apply cleanly onto the desk's own copies, and the model's full test suite passes against them except three tests that pin a departure the desk already made and keeps (see Context); how sure: high; what would change it: a failure in the desk's own checks when the pull request is built.
RISK CLASS: R3 (governance/**)   REVERSIBILITY: irreversible under the desk's risk rules   BLAST RADIUS: the desk's checks and the records written from now on; no existing record changes
DEFAULT: none (irreversible questions never default)   TIMEOUT: none

## Context
- The desk's model version is 3.7.3 (source: governance/OPERATING_MODEL_VERSION; decisions/questions/P-005-model-3.7.3.md)
- The model is at 3.9.0, and each project takes 3.8 and 3.9 by its own ledger entry (source: Personal-Org-Operating-Model CHANGELOG.md 3.8.0, 3.9.0; its pull request #69, merged 2026-12-01)
- The model's tool changes since the desk's last take apply onto the desk's six differing copies without conflict; four then match the model byte for byte, and orchestrator_git.py and v3_checks.py keep only the desk's own additions (source: this session's check, recorded in the answer's "How it is carried out")
- S-016's "Who decided" rule (b) applies after S-042 is in force in the desk (source: item/P-005 specs/S-016.md, "Who decided")
- With the desk's patched copies in the model at its main (3.9.0), the model's full suite ran 2046 tests: 3 failures, 4 skipped. All three pin the model's harness-check brief, which the desk replaced on purpose (governance/checks/orchestrator_git.py:3579, "A desk departure from model S-015 AC12 and S-021 AC2 until the model adopts it (LL-047)"); that departure is in the desk today and the 3.9 changes do not touch it (source: this session's run, test_s005_followups, test_s015_workflows, test_s021_proof_reads)
