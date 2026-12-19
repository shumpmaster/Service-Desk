## Outcome
S-025's checks are now completed to S-026. Every call order S-026 allows passes the any-order proof, and every run is held to `floorAll`. The new margin test shows that the margin of 100 is what keeps the desk's own reads at 500. In the margin runs, the desk's own reads make every request at full price plus exactly 100 more, and the hour ends at exactly 500 with nothing refused. In the control run, one request more takes it to 499. Nothing called for a stop back to the Definer.

The work is committed and pushed on build/check-author/S-025 as dfc02d51, on top of the merge of origin/item/P-005 (4007ee42, done with `--no-ff`). surface_guard passed on origin/item/P-005..build/check-author/S-025: "OK: 4 commit(s) … checked (1 merge(s) skipped …)". Nothing under S-018, S-020, S-023 or S-024 was edited.

## What changed (all under tests/acceptance/S-025/)
1. **The stand-in desk is rebuilt for S-026** (`s025-standin.mjs`).
   - **How it sizes the page's reads:** before each call it gives the page room above 500 plus its reserve. The reserve is counted from what the stand-in holds and recounted after each answer; it is never handed in.
   - **The desk's own reads:** every kind S-026's Words name, each at the price they give:
     - 454 histories at 2 and 555 blobs at 1 (the Reviewer's 1,463);
     - 3 pulls pages at 5;
     - for each of three open pull requests: its files at 3, its J24 commits read at 3 and a single read at 1;
     - the closed read at 3, the Actions use at 5, and the deployments with their statuses at 4;
     - 20 optional records;
     - the verdict, waited and staged-judgment reads, in a call of their own;
     - a poll each minute for three projects, with owner checks and AC79's jobs lists.
   - **Poll parts:** a part asked with no ETag is priced at its most. A part asked with an ETag answers 304 from the fake (N10). The stand-in makes such a part answer 200 once every ten minutes as a margin use, and more often in the margin runs.
   - **Order:** under the floor the desk's own reads go first, and in a call carrying both kinds they are placed first. Above the floor, either order may go first.
   - **The page's runs at work** go out only when the room holds their price of 3.
2. **It reads only the `core` resource's remaining**, keeps the lowest figure reported for the hour, and takes the new hour's first report after a reset.
3. **The margin test**:
   - **Setup:** first open at 131984fa, key 3,000, reset at minute 45, page's reads first.
   - **Stake point:** the page reaches the raised floor at minute 5 while the desk's own first read is under way.
   - **From there to the reset:** the desk's own reads make every request at full price, and exactly 100 beyond the reserve. The 100 are 91 poll parts answering 200, one blob that fails and is asked again, and a pull request a poll brings (its list answer plus 7 reads).
   - **Measurement:** the excess is measured from the fake's log, not from the stand-in.
4. **AC1's writer:** each event dated by its adding commit must carry that commit's writer under S-020's record-writer rule, read from git. The 1,043 adding commits split as 620 the Orchestrator's, 275 the Chief of Staff's, 7 the Definer's and 141 the owner's ("not recorded").
5. **Open branches:** no event of a git-open branch may be `done` or `passed`.
6. **AC12:** once every part is read, the pill must name the phase of the newest event placed in a phase. "Placed" means the event's number starts 1 to 4. The status file's phase form does not exist: Service-Desk's status/*.toml files have `stage` and `state` but no phase, so the cases with and without a status-file phase are not written.
7. **Push figure (N1):** it now counts over RECORD_LIKELY. That set is S-025's Words list of record files and gives the Facts' 1,550 exactly. The figures change as follows:

| Range | Before (wider set) | Now |
| --- | --- | --- |
| Push during a first open | 97 | 89 |
| One move | 38 | 32 |
| b9a001ee | 214 | 191 |
| 818df643 | 1,233 | 896 |

8. **Optional items, built where the fake already supports them:**
   - AC2's head commit time and title for open branches.
   - A new case where the commit list fails four times: it must be asked again once each read cycle and then read to its end.

## The proof's table

| Case and key | Runs | Every part read by | Extra over baseline | Allowed | Lowest remaining |
| --- | --- | --- | --- | --- | --- |
| Push during a first open, key 2,000, reset at minute 30 | 40 runs, each with its baseline | minute 48 (51 when the page starts at 31) | 86 (85) | 89 | 599–600 (926) |
| One move, key 5,000 | 32 runs, each with its baseline | minutes 24–46 | 30–31 | 32 | 843–845 |
| Margin run, desk 25 units a call | 1 | 60 | – | margin 100 | 500 (1,624 desk requests after the stake: 1,524 priced, 100 beyond) |
| Margin run, desk 10 units a call | 1 | 60 | – | margin 100 | 500 |
| Control run (101 beyond) | 1 | 60 | – | – | 499, none refused |

The runs cover every order named, including page-first waits at the raised floor while the desk's own first read is under way.

## Before and after
S-020, S-023 and S-024's runners give identical results test for test:

| Runner | Tests | Pass | Fail | Skipped |
| --- | --- | --- | --- | --- |
| S-020 | 518 | 234 | 205 | 79 |
| S-023 | 525 | 247 | 198 | 80 |
| S-024 | 533 | 255 | 198 | 80 |

## The S-025 run
574 tests. Its S-024 part matches S-024's own run exactly. S-025's own 41 tests split as follows:
- **12 pass:** the fake's tests, the range check and the three proof tests.
- **28 fail with "does not exist yet":** the `reads` kind is not built yet.
- **1 fails as expected:** the "waits for E3" test.

## Open points
- **Not built:**
  - AC3's refusal ending: what a first open draws then is ambiguous between AC9, AC10 and AC16.
  - AC16's drawing from a failed read's third failure.
  - A branch deleted between two branches pages: the fake's branch list does not change on the clock.
- **The record-file set is my reading:** RECORD_LIKELY is my reading of the census, not the Builder's `pageFileClass`.
- **The stand-in's pull requests are its own:** the fake lists none, so the stand-in holds three (plus the one the margin run's poll brings).
- **I did not read reviews/S-026/:** your brief bars reviews. I used N8 and N10 only as your brief and S-026 state them.
- **Overwritten scratchpad files:** early on I wrote paths.txt, adding.txt and wdist.sh at the top of the scratchpad folder. If other agents had files by those names there, they are overwritten. Everything else I made is in /tmp/claude-0/s/314175813734/scratchpad/ca25b/.

Files changed:
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-standin.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-order.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-lib.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-reads.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-page.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-cases.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-github.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/README.md

Run outputs are in /tmp/claude-0/s/314175813734/scratchpad/ca25b/out/.
