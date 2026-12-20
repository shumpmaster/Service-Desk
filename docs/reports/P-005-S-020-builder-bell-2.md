## What this means for you

Round 2 of piece 13 (the bell) is built, tested, and pushed on `build/builder/S-020-bell`. The head is 45c59398, which merges item/P-005 at 46fa7c9a (L-0095) into my round-2 commit df6c7488.

- **"Say which it hasn't counted".** The bell only counts projects the desk holds a list for. It names the rest, for example "New since you last looked: 3. Not counted yet: Lab, portfolio". The sheet adds "Not counted yet: Lab, portfolio. Open a project to count it." While any project is uncounted, the bell never says plain "Nothing new": not in the label, not in the sheet heading, not in a project's line on home (that line says "not counted yet"). The "Checking …" words are gone. No new read is made.
- **"One time per project".** Each project keeps its own last look, on the device only. Mark as seen moves the time only for the projects the bell counted. An uncounted project keeps its earlier time, or none.
- **Kept lists.** A count taken from a list kept from an earlier visit says so: "counted from the list kept from an earlier visit, as read at <time>".
- **Your other fixes are all in:** the ink-coloured dot, weight 600 on project names, entries cut at two lines with a fade, the new mark on a folded row that holds a new event, a grey count line while a page is being read, an unwritable store said on load, F2, F4 and the two-devices test.
- **Results.** The four locked suites gained 5 passing J14 tests each, with nothing that passed before now failing. The desk tests pass 1857 of 1857.
- **One thing went wrong in git.** My merge commit 45c59398 has no `Agent-Session:` or `Spec:` trailer. I can't amend it, so it needs to be accepted as is, or covered when the branch is landed.

## 1. What changed, by file (all in /tmp/claude-0/s/370755368728/scratchpad/wt-bell)

- **src/lib/tl-bell.js**, copied byte for byte to src/public/lib/tl-bell.js:
  - The storage key is now `desk-tl-last-look-v2`, holding `{ "<project>": "<RFC 3339>" }`.
  - `readLook(store)` returns `{ looks, writable }`. It drops anything kept that isn't a valid time.
  - `markSeen(store, now, counted, looks)` writes only the counted projects and returns `{ looks, kept }`.
  - `bellModel({ now, looks, cantKeep, projects:[{project, events|null, newest, listAt, kept}] })` adds `uncounted`, `counted`, `fresh0` (counted projects with no look yet) and, for each project, how old its kept list is.
  - The label wording:
    - "… Not counted yet: X" when uncounted projects remain.
    - "Nothing new in the projects counted. Not counted yet: X" when nothing is new in what was counted.
    - "Since you last looked: not counted yet: X" when nothing was counted.
    - "Nothing new in the projects compared. Nothing to compare yet: X" when a counted project has no look yet. I added this one so that state isn't read as plain "Nothing new".
  - Sheet headings and lines change to match, and ProjectLine reads "not counted yet" or "nothing to compare yet" plus the list's age.
  - F2: an entry's time is the step's own time if the step is new, otherwise its newest new event's time.
  - F4: counts are cached per list and look, ids and newest times are cached in WeakMaps, and there is no spread into Math.max.
  - `holdsNew` (cached per row) puts the new mark on folds.
- **src/lib/tl-page.js**, copied to src/public/lib/tl-page.js: a folded level row holding a new row gets the `new` mark and the new dot on its heading (Design 5).
- **src/public/timeline.js** (still 3 hunks against 3fe8bd6c):
  - The looks are read once, and `cantKeep` is set on load if the store is known not to keep writes.
  - Mark as seen passes `lastBell.counted`.
  - Each project gets `listAt` and `kept` (its list was read before this opening).
  - A requestAnimationFrame pass marks entries `.cut` when they run past two lines.
- **src/public/timeline.css** (still 1 hunk):
  - `.tl-bdot` uses `var(--ink-dot)`, and `.tl-blgh > b` is weight 600.
  - The two-line cut fades through a mask, with no ellipsis.
  - A page still being read greys its count line (`--text-2`).
  - Adds styling for the new mark on folds, the age line and the ProjectLine age.
- **tests/desk/S-018/view.mjs** (the test adapter): seeds a look for each project from `device.last_look`, makes an "unwritable" store that is known on load, and passes the counted projects to Mark as seen.
- **tests/desk/s020-bell.test.mjs**: rewritten for the new API; 15 tests (was 8), including:
  - L-0094: uncounted projects named, never plain "Nothing new" (label, sheet, ProjectLine), no "Checking".
  - One time per project: an uncounted project keeps its time and is counted later from its own look.
  - A kept list's age is said.
  - F2.
  - Two devices (`join-test: S-018/J14`, F6).
  - Design 1 and 6, plus the 2/3/5 CSS rules.
  - A DOM test with an unread project: the bell names it, and Mark as seen leaves its time alone.
  - A DOM test with a store that is unwritable on load: it says so before the tap and shows no Mark as seen button.
  - Design 5's mark on folds, using the planned-project case.

## 2. Why

The owner's rulings L-0094 ("Say which it hasn't counted") and "One time per project" (#567, L-0095), plus Design 1, 3, 4, 5 and 6 and Reviewer F2, F4 and F6 from the round 2 brief.

## 3. What I verified, with commands and results

- **Locked suites.** Base is item/P-005 at 46fa7c9a, archived to b-bell/base2; head is 45c59398. Each ran `node --test --test-reporter=tap tests/acceptance/<S>/` with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and its own TMPDIR, emptied after each run. Compared by test name with b-bell/cmp.py:

  | Suite | Tests | Base failing | Head failing |
  |---|---|---|---|
  | S-025 | 520 | 105 | 100 |
  | S-024 | 477 | 104 | 99 |
  | S-023 | 469 | 105 | 100 |
  | S-020 | 463 | 113 | 108 |

  No test that passed at base fails at head. In every suite the 5 newly passing tests are the same:
  - "J14: the bell, its label and each project's count read the last look…"
  - "J14: Mark as seen writes the moment it was pressed…"
  - "J14: no last look (a first open, storage cleared)…"
  - "J14: storage that cannot be written…"
  - "J14: an event whose time is "not recorded" is never counted as new"
- **Desk tests.** `S018_CLONES=/home/user npm --prefix src test` passed 1857 of 1857. This ran before your message about the fixed clones and before the docs-only 46fa7c9a merge.
- **Build.** `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies.** `cmp` of tl-bell.js, tl-page.js and tl-home.js against src/public/lib: identical.
- **Surface guard.** `python3 governance/checks/surface_guard.py diff --range 46fa7c9a..build/builder/S-020-bell --branch build/builder/S-020-bell`: "OK: 5 commit(s) … checked (2 merge(s) skipped)".
- **S-025 AC5 (cost per redraw)**, measured with b-bell/measure.mjs updated to the new looks. These ran alongside the locked suites, so the first counts are noisy.

  | Events | First count | A minute's bellModel (median) | A minute's page view() (median) | Reader runs in 30 redraws |
  |---|---|---|---|---|
  | 1,000 | 1.19 ms | 0.012 ms | 0.97–1.54 ms | 0 |
  | 5,000 | 11.01 ms | 0.040 ms | 1.54–1.58 ms | 0 |

  The hand-off to the Worker is unchanged: the bell adds nothing to it.
- **Pushed:** `git push` moved the branch from 990ece9e to 45c59398.

## 4. What is undone

- Merge commit 45c59398 has no `Agent-Session:` or `Spec:` trailer, unlike merge 1b756f7b. The rules forbid amending, so it stays as is.

## 5. What is needed outside my lane

- Review of round 2.
- The storage key changed to `-v2`, so a device holding a round-1 look starts at the first-open state once. Nothing else reads that key.

## 6. Open questions

- The portfolio has no project page, so "Open a project to count it" can never count it: it will always be named as not counted. Should the words or the counting change for it?
- The first-open sheet still offers Mark as seen; I kept round 1's call. With the per-project ruling it starts the count only for the projects counted at that moment.
- The "Nothing to compare yet" label is my wording, not the owner's. It covers a counted project this device has never marked, so that state isn't read as plain "Nothing new".

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/: base-*.tap and head-*.tap for this round, round1/ for round 1's runs, cmp.py, measure.mjs and run.sh. Nothing to save to memory.
