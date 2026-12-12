## What this means for you
I built most of the round, but some of it is stopped or unfinished.

- **S-022 AC9 is not built.** AC9 says a frozen event is drawn only when line 3 of the spec can be read at each commit. The locked case S018-J1-experiment-checks-and-x expects a "spec is frozen" event at 76c6e0f1, but that case has no `files_at`, so AC9 cannot give that event. The brief says such a contradiction stops that part and is reported, so the old reading is kept and that test still passes.
- **Two gaps on the live page.** The page does not read deployments yet, so while a deploy waits, Service-Desk shows "Checking Service-Desk…". The portfolio's path does not read file histories, so it stays at "Checking" while its queue holds a card.
- **One test that passed before now fails in S-020's runner, by design.** J13 now fails in S-020's runner, which runs the old S-020 case. That case has no `file_history`, so the missing card cannot be dated and is kept off the list. In S-023's runner it passes. specs/S-023.md:90 makes S-023's runner the run the Build gate reads, with S-020's left unchanged beside it.
- **The S-023 gate run has no regressions.** Nothing that passed before fails now, and 24 more tests pass.
- **The unit suite** passes 1720/1720.

When this lands, the check run at dispatch-log/2026-12.jsonl:77 (P-005's check run on route `ready-checks`, 2026-12-07T01:21:50Z, which has no outcome line) will read `stalled`. It will switch back to `running` for 2 hours after each new P-005 record (S-022:172).

**Tip:** 256d1c5f (branch build/builder/S-020-due, two commits on a6b0fbf4: 7ff7881e `Spec: S-022`, 256d1c5f `Spec: S-023`). Not pushed or merged.

**Lines:** code +315/−117 (src/lib, timeline.js, timeline.css), plus the copied src/public/lib files (+289/−105). Tests +422/−69.

## 1. What changed, by file
- **src/lib/tl-waiting.js**: J4 `due_at` by kind (S-023 AC1–AC3):
  - **Gate card, hold, merge card, question, portfolio entry:** the main-line commit that added the file.
  - **Decision card:**
    - its dispatch-log `card` entry + 24h, which needs every month file read;
    - or earlier, the commit that added its notes;
    - with no `card` entry, the commit that added its card file.
  - **Missing card:** from `file_history` plus the file at each parent in `files_at`.
  - **Deploy:** its deployment's first `waiting` status (`deployDue`).
  - **Undated entries:** these return `needs`. `waitingRead` gives `{waiting, cantShow, checking}`, and `splitWaiting` is new.
- **src/lib/tl-home.js:**
  - AC14a: on a first open, each project keeps its being-read state.
  - Design follow-up 1: `cantNode` uses `keptAt` for a project first not shown, then not read.
  - AC14a's banner words already matched exactly.
- **src/lib/model.js:** `neededReads` asks, in leftover budget, for:
  - the path histories of open cards, merge cards and missing cards;
  - the log months while a decision card is open.
- **src/lib/github.js:** `HISTORY_PATH_RE` widened to queue cards, holds and status files.
- **src/public/timeline.js:**
  - `deskWorld` splits entries, and any undated entry marks the project unfinished, so it shows "Checking".
  - The portfolio split is the same.
  - `runsOf` keeps `head_sha` and `run_started_at`.
- **src/lib/recordevents.js** (S-022):
  - AC4/AC5: the stall clock and `check` events for the automatic checks.
  - AC6: a research file's title is its first `# ` line.
  - AC11: the uptake commit is told from `files_at` where the read holds it, otherwise by the earlier date rule.
- **src/lib/events.js:** AC7, the session id is the part before the first `/`.
- **src/lib/summaryrounds.js:** AC8, a heading of any level naming ", round <k>" matches round <k>.
- **src/public/timeline.css:** AC14, a dark-only rule `.tl-tab[aria-current="page"] { color: var(--accent-text) }`.
- **src/public/lib/{events,model,recordevents,summaryrounds,tl-home,tl-waiting}.js:** copies synced.
- **Tests:**
  - tests/desk/s023-s022-round.test.mjs is new (20 tests).
  - Updated: tests/desk/s020-home.test.mjs, tests/desk/s020-reader-round2.test.mjs (AC8 and J1 (xv) moved to S-022 AC4/AC5/AC6), tests/desk/j6-j8-function.test.mjs, tests/desk/S-018/adapter.mjs, tests/desk/S-018/view.mjs.

## 2. Why
This is the brief's round: S-023 AC1–AC3 and AC14a; S-022 AC4–AC8, AC11 and AC14; and Design follow-up 1. AC9 is stopped (see section 6).

## 3. Verified (commands and results)
- **Locked runs, before → after:**

  | Run | Before (pass / fail / skip of total) | After |
  |---|---|---|
  | `S018_CLONES=/home/user node --test tests/acceptance/S-023/` | 223 / 222 / 80 of 525 | 247 / 198 / 80 |
  | `S018_CLONES=/home/user node --test tests/acceptance/S-020/` | 215 / 224 / 79 of 518 | 234 / 205 / 79 |

- **Compare by test name** (TAP files /tmp/claude-0/s/314175813734/scratchpad/runs/{s023,s020}-{before,after}.tap):
  - S-023: no test that passed before fails now; 24 newly pass. Among them:
    - J4 cases po-q033-open, sd-2026-11-12-failure, -11-17, -11-17-answered, -11-18-answered, handover-real, handover-taken, main, main-pulls, pr473-back-at-ready, session-at-work, session-done;
    - S-020 merge-by-hand, merge-conflict, merge-merged, missing-card;
    - AC8 checks-running, checks-stalled, step-restarted;
    - AC44, J4/AC18, the hold/merge/missing leave rule, and AC14a.
  - S-020: one passed before and fails now (J13, as in the first part of this return); 20 newly pass.
- **`npm --prefix src test`:** 1720 tests, 1720 pass, 0 fail. The clean baseline at a6b0fbf4 was 1698/1698.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 53 page modules in step)".
- **`cmp src/lib/X src/public/lib/X`** for events, model, recordevents, summaryrounds, tl-home and tl-waiting: all the same.
- **`python3 governance/checks/surface_guard.py diff --range a6b0fbf4..build/builder/S-020-due --branch build/builder/S-020-due`:** "OK: 2 commit(s) … checked".
- **`git status --short`:** empty.

## 4. Undone
- **S-022 AC9** (stopped, see section 6).
- **The page's deployments read** (snapshot `deployments`/`deploymentStatuses`, the fetch and its path checks): `deskWorld` already passes them on, but nothing fills them. Until then a waiting deploy keeps Service-Desk at "Checking".
- **The portfolio's history reads.**
- **Limits:**
  - The page's history `oldest` may be a branch commit rather than the main-line merge.
  - The page dates a missing card only for a status file touched once, since there is no contents-at-ref read.
  - AC11 falls back to the date rule without `files_at`.
  - The AC12 reading is unchanged.
- **The first-open read count** (S-023 Risks) is not measured.
- **S-022 AC1–AC3:** the fixed phase numbers were already built (eventnumbers.js). Their locked tests (AC47 :60, :61) need drawn view rows, which are not built.

**Tests still red because of the known short cases:**
- **Kept off the list rather than dated:**
  - ci-hold-36132341d06c in every d3-j4 Service-Desk case from 2026-11-12 on;
  - questions/P-003-baseline-proof.md in sd-2026-11-12-failure;
  - ci-hold-5c01bb4f4ce3 and ci-hold-821406df0efa in sd-main, main-pulls, pr473-back-at-ready, handover-*, session-* and the S-019 missing-card cases.
- **AC53** (S-023 run, test 437) stays red. One added cause: in from-d3/S018-D3-J4-sd-2026-11-13, ci-hold-36132341d06c keeps Service-Desk at "Checking", so home `#/t/` draws none of its rows. It was already red for the project page, needs and sheets, which are not built.
- **S019-J4-sd-missing-card:** status:P-004 and ci-hold-5c01bb4f4ce3 are not listed.
- **Not one of the four named, but it also lacks its adding commit:** P-005-dor-2 in S019-J4-sd-merge-by-hand/-conflict/-merged.
- None of these turns a passing locked test red.

## 5. Needed outside my surface
- The Check author or Triage on the AC9 contradiction: either a `files_at` for S018-J1-experiment-checks-and-x, or a ruling.
- The Check author: copies with `file_history` for the S-019 J4 cases, if they should list those entries.

## 6. Open questions
1. **Contradiction, AC9:**
   - specs/S-022.md:67 says no :120 event is drawn until line 3 is read at each commit, and that `frozen_at` gives no time.
   - tests/acceptance/S-018/cases/j1/S018-J1-experiment-checks-and-x.json expects "A spec is frozen" at 76c6e0f1. The case holds only the last version, and no `files_at` for 23256968.
   - specs/S-022.md:162 claims no locked expectation changes, but names only AC4 and AC5.
2. **AC14a against S-020 AC16 on a first open:** should a project whose reads have never worked show "Checking" (AC14a: "every project keeps its being-read state") or "Can't read since"? I built "Checking".
3. Is the adapter's added `checking` field on the waiting-list result acceptable to the Check author?
4. Should one undated entry hide all of a project's dated rows on home, as it does now through "Checking <project>…"?
