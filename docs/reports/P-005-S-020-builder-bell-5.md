## What this means for you

Round 5 of piece 13 (the bell) is done and pushed. The head of `build/builder/S-020-bell` is 3b200164. It fixes both blocking points, which were the two cases where the device's storage can't be written. It also does the word changes and the stale comment from the brief. In all four locked suites, every test gives the same result as at round 4's head.

- **Looks already held, storage can't be written (R4-B1).** No sentence now names Mark as seen except the can't-keep words themselves. This holds on the quiet sheet and on the sheet with new events. A project with no look now reads simply "Lab has no last look on this device yet."
- **No project counted, storage can't be written (N-1).** Home's welcome and the sheet now give only the can't-keep words. Neither says a count starts from a project's page.
- **Words:**
  - The quiet line reads "Compared with your last look: Desk (last event …)".
  - Projects that share a stale list's times are named in one sentence: "The lists of Desk and Lab were read at …, before you last looked, at …: each is compared when the desk next reads it, or when you open its page." A single project reads "X’s list was read at …: it is compared when the desk next reads it, or when you open its page."
- **Stale comment (N-4).** The comment in timeline.js now says that Mark as seen writes the earlier of the tap and the list's as-of time, never earlier than the previous look.

## 1. What changed (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)

Commit 3b200164 carries one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13f`, `Spec: S-020`.

- **src/lib/tl-bell.js** (copied byte for byte to src/public/lib/):
  - `noCompareLines` adds "Mark as seen starts the count there" only when `b.changes && !b.cantKeep`.
  - It also groups stale projects by their (list time, look) pair, one sentence per pair, with the new wording.
  - `welcomeNode`: under `cantKeep`, the welcome is "This is all your projects at once. <can't-keep words>", whether or not any project is counted.
  - `startLine` requires `!b.cantKeep`.
  - `quietLine` says "last event" under the quiet heading.
- **src/public/timeline.js:** only the Mark as seen comment changed. It is still 5 changes against 3fe8bd6c.
- **tests/desk/s020-bell.test.mjs** (now 26 tests):
  - The N-B test now expects the new "compared when the desk next reads it" wording.
  - New test "R4-B1 and N-1". It has two parts:
    - Looks held with `cantKeep: true`, on the quiet sheet and on the sheet with new events. Once the can't-keep words are removed, no text names Mark as seen, and there is no button.
    - No project counted under `cantKeep`, on a first open and with looks held. The sheet has the can't-keep words and no "count starts", and the welcome is exactly the can't-keep form.
  - New test "Round 5 words": "last event"; two projects sharing a stale list's times named in one sentence; a third project with other times in its own sentence; each project named once.

## 2. Why
Brief P-005-S-020-builder-bell-5.md, points 1 to 4 (Reviewer R4-B1, N-1 and N-4; Design blocking and non-blocking).

## 3. What I verified
- **Desk tests:** `S018_CLONES=…/clones npm --prefix src test` ran 1868 tests, all passing. The bell file alone passes 26 of 26.
- **Locked J14 file:** 5 of 5 pass.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies:** `cmp` shows tl-bell.js, tl-page.js and tl-home.js identical to their src/public/lib copies.
- **Surface guard:** `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-bell` reports "OK: 12 commit(s) … checked (4 merge(s) skipped, 0 exempt, 0 human)".
- **Locked suites at head 3b200164.** S-025 ran in a job of its own; S-024, S-023 and S-020 ran in a second job. Each suite had its own TMPDIR, emptied after the run. I compared by test name with `b-bell/cmp5.py` against round 4's head runs, which are kept in b-bell/round4/:

  | Suite | Tests | Round 4 head failing | Round 5 head failing | Tests that changed result |
  |---|---|---|---|---|
  | S-025 | 520 | 100 | 100 | none |
  | S-024 | 477 | 99 | 99 | none |
  | S-023 | 469 | 100 | 100 | none |
  | S-020 | 463 | 108 | 108 | none |

  Round 4's full runs were made at 01371841. Round 4b (64d23029) ran only the J14 file, as instructed, so the comparison spans both 4b and 5.
- **Push:** `git push` moved the branch from 64d23029 to 3b200164.

## 4. What is undone
- Nothing from the brief.
- N-2, N-3 and the J14 commit-time limit are left as the brief says.

## 5. Needed outside my lane
Design and Reviewer review of round 5.

## 6. Open questions
- **"Open a project to count it" under `cantKeep`.** When a project is counted and storage can't be written, the "Not counted yet: Lab. Open a project to count it." line still shows. Opening the project does count it on the bell, but on such a device every visit is a first look, so nothing is ever marked new. I left it alone because point 2 covers the no-project-counted case and you said to change nothing else. If it counts as "a promise that a count starts", dropping it under `cantKeep` is a one-condition change.
- **Words are mine, not the owner's.** These are "each is compared when the desk next reads it, or when you open its page" and "The lists of X and Y were …".

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/: head-*.tap for this round, round4/ (round 4's base and head taps), run5.sh, cmp5.py and msg5.txt. Nothing to save to memory.
