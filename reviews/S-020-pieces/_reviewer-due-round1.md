Verdict: FAIL
Outcome: Every due time I checked against the records is right, but a deploy can still take its time from another run's deployment, and two kinds of entry are never asked for, so the project they belong to stays at "Checking" for good.

The verdict rests on finding 1. The brief says to check above all that no due time is a guess or a neighbouring time, and this code path can produce one.

## What I ran
All runs were in /tmp/claude-0/s/314175813734/scratchpad/wt-review (detached at 256d1c5f), with `S018_CLONES=/home/user`. The base runs were in /tmp/claude-0/s/314175813734/scratchpad/wt-base (a6b0fbf4). Outputs are in /tmp/claude-0/s/314175813734/scratchpad/rev1/.

- **S-023's run (the Build gate's), `node --test tests/acceptance/S-023/`:**
  - Base: 525 tests, 223 pass, 222 fail, 80 skipped.
  - Tip: 525 tests, 247 pass, 198 fail, 80 skipped.
  - By test name: 0 regressions, 24 newly passing. Among them are the J4 cases po-q033-open, sd-2026-11-12-failure, -17, -17-answered, -18-answered, sd-main, sd-main-pulls, sd-pr473-back-at-ready, the merge cases and S020-J4-sd-missing-card; S022-AC8-checks-running, -checks-stalled and -step-restarted; and AC14a.
- **S-020's run, `node --test tests/acceptance/S-020/`:**
  - Base: 518 tests, 215 pass, 224 fail, 79 skipped.
  - Tip: 518 tests, 234 pass, 205 fail, 79 skipped.
  - By test name: 20 newly passing and 1 regression. The regression is "J13: a hold card, a merge card and a card that went missing each open their sheet…", which fails with "S020-J4-sd-missing-card: J4 lists no missing card entry". Ruling 5 accepts this, and J13 passes on S-023's runner.
- **`npm --prefix src test`:** 1720 tests, 1720 pass, 0 fail.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 53 page modules in step)".
- **`cmp`:** every src/lib/*.js that has a src/public/lib copy is byte-identical to it. access.js, api.js, configcheck.js and github.js have no copy, as expected.
- **Surface guard, `python3 governance/checks/surface_guard.py diff --range a6b0fbf4..256d1c5f --branch build/builder/S-020-due`:** "OK: 2 commit(s) … checked", exit 0.
- **Commits:** both by `builder <builder@agents.invalid>`, with Agent-Session, Spec and Outcome trailers and no model names. After all runs, `git status` in wt-review is clean.
- **Due times checked against Service-Desk's git history:**
  - sd-2026-11-13: P-005-dor-3 at 14:50:17Z (04b722ec); both S-009 questions at 14:42:38Z (bc3aa8b0); P-004-dor-fail-1 at its `card` entry 2026-11-04T20:53:44Z plus 24 hours. The known short case ci-hold-36132341d06c is put under `checking` and is not dated.
  - Missing card status:P-004 at 2026-11-04T20:54:17Z (2a09981a; its parent 7f62d93c reads `dispatched`). ci-hold-5c01bb4f4ce3 at 884ce48d.
  - Deploys at 21:18:47Z and 15:12:33Z, which match S-023's facts.

## Findings

**1. BLOCKING (S-023 AC1, a neighbouring time).** In /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-waiting.js:374-383 (`deployDue`), the code prefers a deployment whose statuses name the run; failing that, it takes the earliest deployment on the same commit created since the attempt started. It does this even when that deployment's statuses name a different run.

If the read holds a later run's deployment on the same commit but not this run's own, the entry is dated from the other run's `waiting` status. I reproduced it with /tmp/claude-0/s/314175813734/scratchpad/rev1/dep.mjs. Run 111 started at 10:00 and has its own deployment missing. Deployment 2 has a status with `target_url …/actions/runs/222/…`. The result is `{"due":"2026-12-01T11:00:02Z","needs":null}`.

`(!r.head_sha || …)` at :377 also accepts any deployment when the run has no `head_sha`. The same probe, with a deployment on another commit, returns a date.

Fix: drop a candidate whose statuses name another run, and return "needs" when there is no `head_sha`.

**2. BLOCKING (S-023 AC3: "the record is asked for in a further call").** Take a decision card whose notes hold a recommended word: `decisionCardDue` needs the notes' adding commit (tl-waiting.js:226-227). Nothing on the page asks for it:
- `neededReads` adds no notes path (src/lib/model.js:336-350).
- `HISTORY_PATH_RE` (src/lib/github.js:21) refuses `decisions/<item>/<gate>-<n>-notes.md`, so api.js:160 would answer "bad history path".

I checked with /tmp/claude-0/s/314175813734/scratchpad/rev1/notes.mjs. Optional history is `["queue/P-001-stop-3.md"]` only, and the path test returns `false` for the notes path.

So on the page, that project stays at "Checking <project>…" for good, and the owner's card never shows. The same holds where the notes changed after they reached main (:227 needs the earlier version, which the page never reads). This is not on ruling 6's named list. The desk test at tests/desk/s023-s022-round.test.mjs:134 does not cover it. The commit message says "The page asks for the path histories … it lacks", which is not true for these.

**3. BLOCKING (S-023 AC3, the same rule).** A single hold card's adding commit is never asked for. src/lib/model.js:317 asks for hold histories only when there is more than one hold card. The new block at :342 goes through `openCards`, whose CARD_RE does not match `queue/ci-hold-*.md`.

I checked with /tmp/claude-0/s/314175813734/scratchpad/rev1/hold.mjs. A tree holding one hold card gives history `[]` and optional `[]`, for both v3 and v2. `byAdding` then returns "needs" for good, so a project with one open hold card and governance not green stays "Checking" and the hold card never shows. Service-Desk has ten hold cards today, so it is not hit now; Model-Lab and the others would be from their first one.

**4. Not blocking.** `waitingRead` (tl-waiting.js:511) still lists the dated entries of a project it also names under `checking`. Home filters them out (tl-home.js `rows` drops projects in the 'checking' state), and the page does not list them (timeline.js `continue`). So nothing shows or counts today, but a future reader of the J4 list (for example J5's sender) would get part of an unfinished project. Rulings 3 and 4 make the form interim, so this is for S-024.

**5. Not blocking (AC2).** `missingCardDue` (tl-waiting.js:250) dates from the last item of `file_history` as "the file's first commit" without knowing the history is complete (paging) or on the first-parent line. A short history would date too late. Only the adapter feeds `file_history` today.

**6. Not blocking (S-022 AC11).** `uptakeIndex`'s exact rule (src/lib/recordevents.js:117) needs a first parent, so a repository whose root commit already holds the S-042 entry falls back to the old ledger-date reading. AC11 says "the root commit included".

**7. Checked and sound:**
- Hold cards: no hold card is dated while any hold card's adding commit is unread (`newestHold` returns `unknown`), and older ones are not entries.
- Every log month is read before a decision card's `card` entry is used.
- S-022 AC4 and AC5: the restarting clock, the ending record by item, role and route, and the checks step as a `check` event. Lines 2026-11.jsonl:263 and :264 match.
- S-022 AC6 and AC7 (eventbase.js:86 and events.js:83 both split at `/`), AC8 and AC14: the dark `--accent-text` is #6cb4ff, set at timeline.css:122.
- AC14a's words are exact (tl-home.js:157-158). Per-project "Checking" on a first open matches ruling 2.
- Follow-up 1: the can't-read block uses `keptAt` (tl-home.js:423), the same time as its rows.

**Not an item:** no line in either commit gives a "not recorded" due time to anything that is shown, ranked, sent or counted. Finding 1 is the one place a due time can come from someone else's record.

## Open questions
- The checklist I was told to follow, docs/archive/OPERATING_MODEL_v2.5.1.md §12, is not in Service-Desk. The copy at /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md has §12 as "Starter kit", not a reviewer checklist, so I reviewed against the brief and the specs. There is no pull request for this round, so the "What this means for you" opening could not be checked; I was told not to read the Builder's return, which the brief requires to start with it. Should the reviewer instructions point at AGENTS.md instead (as reviews/541/reviewer.md:68 already asks)?
- Findings 2 and 3: do you want them fixed in this round, or added to ruling 6's named list for a later piece? Either way, until they are fixed the project shows "Checking" for good rather than a wrong time.
- On the page, an entry that needs reads re-asked "in leftover budget" depends on the scheduler's budget. I did not measure the first-open request count that S-023 (Risks) asks the Builder to report.
