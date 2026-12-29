# The order this trial was committed in

A copy of tests/desk/s038-trial from the Builder's branch build/builder/S-038-trial, 29 December 2026, filed here because it isn't product code. The branch is kept as a parent of claude/happy-hypatia-m52noj. Each commit came before the next, and the run after all but the last.

| Commit | What |
|---|---|
| 6eb0f671 | the count of Cloudflare calls (first step 1) |
| 6d6f8563 | the rule |
| a2e7cac7 | TABLE-40 |
| 96d0b7df | the code, the keys and the cases |
| 052d380c | the seed: the code commit's own first eight characters read as a number |
| fc487a6b | the draw |
| d3667724 | the results, after the run (28 December 22:12 to 29 December 01:21 UTC) |

## The follow-up on "everything", after the audit's first round
In everything/, up to 747ad40b on the same branch: its rule, then its code, then its run. The first run ended at a miss in one of its own measures; the mend is written into the rule and the run was started again. KEYS-20.md gained a part "added after the run", so FROZEN.sha holds its earlier checksum.
