S-025 check author, round 3 (the last): done. The commit is 39cea9cc on build/check-author/S-025. It continues from dfc02d51, was pushed as a fast-forward with no force, and is committed as check-author <check-author@agents.invalid> with the Agent-Session, Spec and Outcome trailers.

**What changed** (only tests/acceptance/S-025/ was touched):

1. **F1, the blocking gap: the raised floor's bound.**
   - **The new check.** s025-lib.mjs has a new check, `raisedFloorErrors`. No call's counted page requests (every kind, including the branches pages and the runs at work) may be more than the remaining reported before that call less 600.
   - **What "reported before the call" means.** It is the lowest `remaining` on answers logged before the call was marked. For calls that overlap, that is the lowest on answers that arrived before the call began. Only reports from the latest hour count, so after a reset the new hour's reports are used.
   - **Fake changes.** To read this from the log, the fake (s025-github.mjs) now records two more things on each entry: where the log stood when the entry's call was marked (`call_began`), and the key's hour (`hour`, counted up at each reset). s025-github.test.mjs checks both.
   - **Where it applies in s025-reads.test.mjs.** The floor case, the push during a first open and its baseline (both now also held to `floorAll`), and the grown project.
   - **Where it applies in s025-order.test.mjs.** Every run and baseline of the any-order proof, and both margin runs.
   - **The plain-500 test.** A new fourth test in s025-order.test.mjs runs the stand-in with its reserve set to nothing (`reserve: 'none'`). It uses the build's order (desk first, 25 a call, the page from minute 0) and nothing polled changes (`unchanged`, as on the fake). That run must pass `floorAll` and fail the bound. The stand-in as built must pass both.
2. **Wording.** The README and the s025-order.test.mjs header (and the stand-in's own comment) now say what the stand-in does. In a desk-first call the desk's parts go in first. In a page-first call the page's part is sized first against the room before the call, and the desk's parts take what is left of the 25.
3. **S25-3.** The README now says the two status-file cases are not written, because no status file holds a phase. They are held for the Definer if a phase form is ever added.
4. **S25-2.** The README now says AC10's live label on home is a hand check, named in the reviewers' briefs.
5. **Optional items.**
   - N3 is built: a compare asked with `page=` and no `per_page` now pages at 250, and so does `per_page=250` (the fake had capped both at 100). This is tested against the Facts' 250 + 57 commits and 244 files on page 1.
   - The optional AC16 and refusal-ending cases were not built, for the reasons already in S25-7.

**The proof's table (19 December, round 3; unchanged from round 2):**

| Case and key | Runs | Every part read by | Over the baseline / allowed | Lowest remaining |
| --- | --- | --- | --- | --- |
| Push during a first open: 2,000, reset at minute 30 | 40 + baselines | minute 48 (page's first call 0 to 26), 51 (from 31) | 86 (85 from 31) / 89 | 599 or 600 (926 from 31) |
| One-move case: 5,000 | 32 + baselines | minute 24 to 46 | 30 or 31 / 32 | 843 to 845 |
| Margin at stake: 3,000, reset at minute 45, desk 25 a call | 1 | minute 60 | margin 100 | 500 (stake at minute 5: remaining 2,124, reserve 1,624; 1,524 priced + 100 beyond) |
| The same, desk 10 a call | 1 | minute 60 | margin 100 | 500 (stake: 2,126, reserve 1,626) |
| Control, one request beyond the margin | 1 | minute 60 | 101 made | 499, none refused (expected) |

Every run and baseline, and both margin runs, pass `floorAll` and the new bound.

**The new bound's results:**

| Run | `floorAll` | The bound | Lowest remaining |
| --- | --- | --- | --- |
| Floor case, plain 500 floor | passes | **fails**: 5 calls, the first at minute 12 with 25 page requests against 617 reported before it (allowed 17) | 500 |
| Floor case, stand-in as built | passes | passes | 600 |
| Push during a first open, plain 500 floor | passes | **fails**: 5 calls, the first at minute 12 with 25 against 612 (allowed 12) | 500 |
| Push during a first open, stand-in as built | passes | passes | 600 |

So `floorAll` alone lets a plain-500 desk through, and the bound catches it.

**S-020, S-023 and S-024 runners, compared test for test before and after:** identical.
- S-020: 518 tests, 234 pass, 205 fail, 79 skipped (463 results matched).
- S-023: 525 tests, 247 pass, 198 fail, 80 skipped (469 matched).
- S-024: 533 tests, 255 pass, 198 fail, 80 skipped (477 matched).

None of them changed.

**S-025 runner:** 574 tests before, 575 after (268 pass, 227 fail, 80 skipped).
- The only differences are the three renamed tests (floor, push during a first open, grown project), which fail as before with "does not exist yet" because the adapter's `reads` kind is not built, and the new raised-floor test, which passes.
- S-025's own tests: the fake's 8 tests pass and its "waits for E3" test fails as expected; the order file's 4 tests pass; the range check passes. Every reads and page test fails with "does not exist yet" until the build is in.

**surface_guard** on origin/item/P-005..HEAD: OK, 5 commits checked, 1 merge skipped, exit 0.

**Open points:**
- **S25-9 (new), call marks and the first call.**
  - The bound relies on the adapter marking each call with `beginCall` as it begins. A desk whose calls overlap without marks would be judged against the wrong answers.
  - A call that carries page requests before any answer has reported a remaining fails the bound. S-026 does not say what the room is before GitHub has reported anything, so a desk that sends the runs at work in its very first poll call would fail here. The Chief of Staff or the Critic may want to rule on this.
- **What the bound does not cover.** It enforces only the 600 that the margin guarantees, not the reserve's priced part, which the log cannot show. A desk whose reserve is the margin alone would pass it. The stand-in's proof and the reviewers cover that part.
- S25-7 is unchanged: the optional AC16 and refusal-ending cases are not built.
- E3 is still pending.

My private TMPDIRs under /tmp/claude-0/s/314175813734/scratchpad/ca25c were emptied.

Files changed (all under /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/):
- README.md
- s025-github.mjs
- s025-github.test.mjs
- s025-lib.mjs
- s025-order.test.mjs
- s025-reads.test.mjs
- s025-standin.mjs

Run outputs are in /tmp/claude-0/s/314175813734/scratchpad/ca25c/:
- before/ and after/ (one .tap file per runner)
- order.txt (the proof's run output)
