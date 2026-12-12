## What this means for you
Round 2 fixes the Reviewer's findings 1, 2, 3 and 6, as the rulings asked. Some of the work is stopped or left as named.

- **One part is stopped, as rulings-2 item 1(2) asked.** Sometimes a decision card's notes change after they reach main. Dating that card needs the notes as they first stood, and that earlier version is not among the reads S-020:553 allows (S-020:553 lists file histories and "the commit that added each record file", not a file's contents at an older commit). So the card stays undated (src/lib/tl-waiting.js:227), and its project shows "Checking <project>…" until the notes are untouched since they reached main or the reads are widened.
- **Findings 4 and 5 are left for S-024**, as ruled, and the Design reviewer's three questions are not built.
- **Every check passes as before.**
  - Unit tests: 1724/1724.
  - No locked test that passed at a6b0fbf4 or at 256d1c5f fails now. The only exception is J13 in S-020's own runner, accepted by rulings-1 item 5.
  - Nothing new passes in the locked runs: these fixes close gaps the locked cases do not reach.

**Tip:** 1375dfa8 on build/builder/S-020-due. It sits on top of 256d1c5f, with no commits rewritten; not pushed or merged.

**Lines this round** (from 256d1c5f): code +28/−12 in src/lib (the src/public/lib copies match), tests +74/−1.

## 1. What changed, by file
- **src/lib/tl-waiting.js, `deployDue`** (finding 1):
  - A run with no `head_sha` returns `needs`.
  - The candidates are deployments on the run's commit made since the attempt started. Only the earliest one whose statuses name this run (`/actions/runs/<id>/` in `target_url`) gives the time, at its first `waiting` status.
  - A deployment whose statuses name another run, or no run, is never used.
  - A candidate whose statuses are not read yet is asked for.
- **src/lib/model.js, `neededReads`:**
  - Finding 2: for each open decision card whose notes file is on main, the notes' history is asked for (optional, read once per device).
  - Finding 3: every hold card's adding commit is asked for, a single one too, in a v3 or v2 project.
- **src/lib/github.js:** `HISTORY_PATH_RE` accepts `decisions/<ITEM-n>/<gate>-<n>-notes.md` (finding 2).
- **src/lib/recordevents.js, `uptakeIndex`** (finding 6): S-022 AC11's exact rule takes a root commit (no parent) whose ledger names S-042 at version 3.9.0 or later.
- **src/public/lib/{model,recordevents,tl-waiting}.js:** copies synced.
- **tests/desk/s023-s022-round.test.mjs:** four new tests, one per finding, using the Reviewer's probes (rev1/dep.mjs, notes.mjs, hold.mjs) as cases. They also cover:
  - a card dated by the notes' adding commit;
  - notes changed after reaching main staying undated;
  - read-once;
  - a root commit at 3.8.0 not being the uptake.

  One existing deploy fixture gained the `target_url` its status needs.

## 2. Why
- /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-due-rulings-2.md, items 1, 2 and 5.
- Review: reviews/S-020-pieces/_reviewer-due-round1.md, findings 1, 2, 3 and 6.

## 3. Verified (commands and results)
- **The Reviewer's probes now give:**
  - `node rev1/dep.mjs <wt>/src`: `{"due":null,"needs":["the deployment run 111 attempt 1 made"]}`; and with no head_sha, `{"due":null,"needs":["… (the run's commit)"]}`.
  - `node rev1/notes.mjs`: optional history `["queue/P-001-stop-3.md","decisions/P-001/stop-3-notes.md"]`, and the path test is `true`.
  - `node rev1/hold.mjs`: v3 and v2 both give opt `["queue/ci-hold-0123456789ab.md"]`.
- **Locked runs, compared by test name** (runs/s023-r2b.tap, s020-r2b.tap):

  | Run | a6b0fbf4 | 256d1c5f | 1375dfa8 |
  |---|---|---|---|
  | `S018_CLONES=/home/user node --test tests/acceptance/S-023/` | 223 / 222 / 80 | 247 / 198 / 80 | 247 / 198 / 80 (525 tests) |
  | `S018_CLONES=/home/user node --test tests/acceptance/S-020/` | 215 / 224 / 79 | 234 / 205 / 79 | 234 / 205 / 79 (518 tests) |

  (pass / fail / skip)
  - S-023 against a6b0fbf4: 0 tests that passed now fail; 24 newly pass.
  - S-023 against 256d1c5f: 0 newly fail, 0 newly pass.
  - S-020 against a6b0fbf4: 1 newly fails, J13 (accepted, rulings-1 item 5).
  - S-020 against 256d1c5f: 0 newly fail, 0 newly pass.
- **`npm --prefix src test`:** 1724 tests, 1724 pass, 0 fail.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 53 page modules in step)".
- **`cmp`** of src/lib against src/public/lib for events, model, recordevents, summaryrounds, tl-home and tl-waiting: all the same.
- **`python3 governance/checks/surface_guard.py diff --range a6b0fbf4..build/builder/S-020-due --branch build/builder/S-020-due`:** "OK: 3 commit(s) … checked".
- **`git status --short`:** empty.

## 4. Undone
- **The stop in finding 2:** notes changed after reaching main (src/lib/tl-waiting.js:227 against S-020:553).
- **Left for S-024, as ruled:**
  - finding 4 (`waitingRead` lists dated entries of a project also under `checking`);
  - finding 5 (`missingCardDue` trusts `file_history` to be complete and first-parent).
- **Still standing from rulings-1:**
  - S-022 AC9 stopped;
  - the page's deployments read (a waiting deploy keeps Service-Desk at "Checking");
  - the portfolio's history reads;
  - history `oldest` may be a branch commit;
  - a missing card dated only for a status file touched once.
- **Not measured:** the first-open request count (S-023 Risks). This round adds up to one more optional history per open decision card with notes, and one per hold card, each read once per device.

## 5. Needed outside my surface
- **The Definer or Triage on the finding 2 stop:** whether S-020:553's reads should include a record file's text at its adding commit (a contents-at-ref read in src/lib/github.js and api.js, no new server address), or whether a card whose notes changed after reaching main should be dated another way.

## 6. Open questions
1. **Finding 1, a judgement call:** I treat a deployment whose statuses name no run at all as not the run's own, so it stays undated. Every real status in the cases names its run in `target_url`. Is that strict enough, or too strict?
2. **This round's commit carries `Spec: S-023`**, though it also holds the S-022 AC11 root-commit fix (finding 6), because the brief allows one Spec line per commit. Should the AC11 fix have had its own `Spec: S-022` commit?
