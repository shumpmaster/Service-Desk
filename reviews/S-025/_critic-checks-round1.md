Verdict: FAIL

Outcome: The owner's freeze condition is not met. The any-order proof does not show the floor-key push case holding when the page's reads go first. In 20 of its 40 runs the stand-in's own desk reads hit the rate limit and are refused. The locked case holds the Builder's desk to a check that refuses exactly that, and the proof leaves that check out. By S-025 item 2's last sentence and the owner's ruling, this goes back to the Definer, and to the owner because the spec is frozen. Three other checks would also let a wrong desk through: open branches, AC1's writer, and AC12's pill. The fake GitHub and the runner are sound.

## Findings, by brief item

### 3. The owner's freeze condition: not shown (blocking)
Route: Definer, then the owner. The same root as S25-1 below.

**B1. The page-first orders are not proven.**
- In the floor case, with `deskFirst: false`, the stand-in reads the page down to the 500 floor. Its desk's own reads then take the key to 0, and the fake answers them 403 with `limited: true`. The README says so itself (line 113): "The stand-in's page-first runs reach the floor and then let the desk's own reads take the key to 0 by about minute 20".
- The locked case for the Builder's desk does not allow that. `s025-reads.test.mjs`:136 runs `runChecks(run)`, which calls `alwaysErrors`, and that fails any request the rate limit refused, the desk's own included (`s025-lib.mjs`:134).
- `s025-order.test.mjs` holds its runs only to `pushDuringLogErrors` and the minutes. It never calls `alwaysErrors`.
- So a desk that behaves like the stand-in in a page-first order would fail the locked case. AC4 allows that order in so many words: "whatever share of a cycle's calls the desk's own reads take first".
- The proof is therefore not a proof of "any order" for the floor case. Only the one-move case, on a full key, is shown.

**B2. The stand-in makes the page-first runs easy.**
- `deskCall` (`s025-standin.mjs`:198) takes one request off `deskLeft` even when the answer is a 403. Refused desk reads count as done and are never asked again.
- A real desk would retry them after the reset, so the stand-in's finish times of minute 40 to 51 are flattering.

**B3. The minute-10 poll depends on the call size.**
- The README (line 113) names the assumption that the minute-10 poll has room under the key. It places that "outside the orders the spec names".
- AC7 allows up to 30 issued requests a call, but the proof holds the page at 25 a call and the desk at 10 or 25. A page-first desk at 29 to 30 a call can bring the key to 0 before minute 10.
- If that happens, the minute-10 poll sees ede68a51 only after the reset. The desk then makes one compare where the case asserts two.
- The owner asked for "whatever order", so this is not outside the condition. It is the same root: the spec does not protect the desk's own reads under the floor.

What the stand-in does follow as written: the pin at minute 0, the commit list kept at its first pin, compares made in turn, reads begun after a compare made at the new head, the compare's files changing the set, and AC2's order. Smaller departures:
- It reads files in tree order, not `pageFileClass`'s.
- It never runs the compare only after the list's end. The spec does not name that order.
- See also N5 on E3.

### 6. The Check author's readings
- **S25-1 (floor case "no read, the desk's own included").** The wording follows the item 2 floor case ("no read takes remaining below 500"). But AC7 holds only "the page's own reads" to the floor, and says "the desk's own reads keep their own rule, unchanged". AC4 allows any share of calls. Locked as it stands, the floor case fails a page-first build that is correct under AC7. The spec contradicts itself here, so this is not the Check author's to settle. Route: Definer, then the owner. The fix is either to require the desk's own first read to go first, or to drop "desk's own included" and the desk-refusal check from the floor-key cases. This is the root of B1 to B3.
- **S25-2 (AC10's live label checked only through the Late banner).** This keeps the meaning, but "Live · as of", and "Read n min ago" during a long page read, are then left unlocked. J2's views are the page's views. Route: Chief of Staff. Either name it in the Design reviewer's and Reviewer's briefs, or ask the Definer for a home view in J2. No owner needed.
- **S25-3 (AC12's pill only "names a phase or No phases yet").** This does not keep the meaning (blocking). The test at `s025-page.test.mjs`:130 passes any text without "Checking", so a wrong phase passes.
  - It can be tightened now: on Service-Desk, events are placed in phases, so the pill must name the phase of the newest placed event (round 3 brief, item 6).
  - The three cases item 3 asks for (a plan with no placed event, with and without a status-file phase) need the status file's phase form. A scratch copy, as the capped and grown cases use, can hold them.
  - Route: Chief of Staff to supply the form (S-020 AC52, home's summary line), then the Check author. The Definer only if no such form exists.
- **S25-4 (branch event match).** The match rule itself keeps the meaning. But the open-branch check (`s025-reads.test.mjs`:107) only needs some `branch` event naming the branch. It never checks that the event is drawn as open. A desk that wrongly places an open branch on main and draws it `done` passes. That is the reverse of the round-3 fault. Blocking. Route: Check author. Require that each git-open branch's event is not in `done` or `passed` (or is in the open state, per S-020 J1).
- **S25-5 (author or committer time, in either field).** This keeps the meaning. AC1 names the commit, not the field, and the wrong commit (the merge or the first-parent line) still fails. No route needed. The separate gap is the writer (B4 below).

### 1. Criteria left unchecked or loosened
- **B4 (blocking). AC1's writer is never checked.** AC1 says "its time and `writer` come from the file's adding commit". The dating test checks only times. `sameEvents` compares writers between runs but never against git. A desk taking the writer from the merge commit passes. Route: Check author. Check the writer of each event dated by its adding commit against that commit, by S-020 J1's writer rule.
- **N1. The push figure is counted over RECORD_SUPERSET** (it includes `status/`, `sessions/`, `intake/`, `docs/handover/` and others). That gives 97 allowed against 89 over RECORD_LIKELY in the push-during case, and is looser on the b9a001ee and 818df643 ranges. The README states it as deliberate. Route: Chief of Staff, to accept on the record or tighten.
- **N2. Unchecked parts a test could hold:**
  - AC2's "at its head commit's time and title".
  - J1's awkward case "A branch deleted between two branches reads: dropped".
  - AC3's ending 3 (a refusal, for the page), and its rule that a failed commit list, branches page, compare or tree is asked again each cycle, with AC16 from the third failure. The fake already supports these faults.
  - AC5's folded rows, with the newest fold opened.
  - AC8 with a session that AC51 does place. On this data, a desk that names nothing always passes.

  Route: Check author, optional before locking. Spec item 2 does not list them.

### 2. The fake GitHub: passes
Every answer is drawn from git at run time:
- `rev-list` for the commit list;
- `git log <ref> -- <path>` for path history;
- `merge-base --is-ancestor` for compare's status;
- the diff from the merge base for compare's files, at most 300, on page 1 only;
- `for-each-ref` for the branches.

It also gives a `Link` with `rel="last"`, an ETag with a free 304, the remaining falling only on non-304 answers, a reset at the named minute or an hour after the first counted request, a 403 at 0 that counts nothing, a 404 for a gone commit, and GraphQL 100 a page. The tests hold it to the Facts' figures.

- **N3 (minor):** a compare asked with `page=` but no `per_page` pages at 100 (`paged` caps at 100), not GitHub's 250. The Facts read the 307-commit compare "over two pages of 250". No test covers this, and the spec's reads always send `per_page=100`. Route: Check author, optional.

### 4. The runner: passes
`run.cjs` reproduces S-024's runner line for line: the same three hooks in the same order (`../S-024/s024-hooks.mjs` is the same file S-024 registers as `./s024-hooks.mjs`), the S-023 then S-024 redirects, the same S-018 files less `MOVED_FILES`, then S-020, S-023 and S-024, then S-025's tests. It adds no hook or redirect. No S-025 file writes under `tests/acceptance/`; it writes only to its own temporary folder.

- **N4:** it copies S-024's runner rather than calling it. It is the same today, and S-024's runner is locked. I could not diff the branch, so whether any locked file was edited needs the Orchestrator's `surface_guard` run on be8bce88 and 7f036c7f.

### 5. E3: partly
Only the E3 test in `s025-github.test.mjs` fails, naming E3, and `E3 = 'pending'` holds the GraphQL part out.

- **N5 (fix before locking):** the stand-in reads `x-ratelimit-remaining` from any answer (`s025-standin.mjs`:28-29) without checking `x-ratelimit-resource`. Under E3's first outcome, GraphQL answers carry their own remaining. The stand-in would then read the GraphQL figure as the REST hour's, so the proof only works while the fake sends no headers. That fake state is a guess about E3. The README's E3 exception covers the fake's GraphQL part only, not the stand-in. Route: Check author, have the stand-in read only `core` before locking.
- The floor-key tests and the proof's margins also run on outcome-1 accounting until E3 is in. The README admits this ("may need E3's part").

## Lines to quote whole in the Critic-Check record
- `Verdict: FAIL`
- README.md:113: "The stand-in's page-first runs reach the floor and then let the desk's own reads take the key to 0 by about minute 20, after the minute-10 poll, and the case holds."
- `s025-lib.mjs`:134: ``if (x.limited) e.push(`request ${x.url} at minute ${x.minute.toFixed(1)} was refused by the rate limit`);``
- specs/S-025.md:95 (AC7): "The page's own reads never take the read key's remaining requests for the hour below 500 … The desk's own reads keep their own rule, unchanged."
- specs/S-025.md:67 (AC4): "whatever share of a cycle's calls the desk's own reads take first (AC7)"
- Owner, decisions/questions/P-005-s025-freeze.md:7: "The test writer must prove the push tests pass whatever order the desk makes its calls in, or stop."

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-critic-checks.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/reviews/S-025/plan.md
- /home/user/Service-Desk/decisions/questions/P-005-s025-freeze.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-025/ — README.md, run.cjs, package.json, s025-github.mjs, s025-git.mjs, s025-lib.mjs, s025-cases.mjs, s025-standin.mjs, s025-order.test.mjs, s025-reads.test.mjs, s025-page.test.mjs, s025-github.test.mjs
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic-c25/tests/acceptance/S-024/run.cjs, and parts of s024-supersede.mjs (by search)

Not read: the round 1 to 4 plan reviews in /home/user/Service-Desk/reviews/S-025/. Round 5 (plan.md) quotes round 4's finding and fix, which was enough for this check. I did not open s025-ranges.test.mjs; it is held only to the README's account. Nothing was run (no shell).
