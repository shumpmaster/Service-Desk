## What this means for you

Round 3 of piece 13 (the bell) is built and pushed on `build/builder/S-020-bell`; the head is 752118af. It fixes all three Design points and all four of the Reviewer's blocking points. No test that passed before now fails in any of the four locked suites. Each suite gains the same 5 J14 tests.

- **Portfolio (Design 2 / B1).** The bell no longer tells you to "Open a project to count it" for the portfolio. It now says "The portfolio isn’t counted: the desk keeps no list of its events." This shows in the label, in the sheet heading when the portfolio is the only project not counted, and on its project line on home.
- **No "Nothing new" while a project is uncounted (B4, read strictly).** The label and sheet name the projects that were compared instead, for example "Nothing since you looked in Desk. Not counted yet: Lab. The portfolio isn’t counted: …".
  - A counted project this device has no look for yet reads "Nothing to compare yet in Lab", in the label too.
- **Nothing lost after a kept list (B2).** When a project was counted from a list kept from an earlier visit, Mark as seen now writes that list's own time, never the tap's. It never moves a project's time back either. The Reviewer's exact probe is a desk test: the 10 Dec 12:00 event is still new after the full read.
- **No dead button (B3).** When no project is counted, the sheet doesn't offer Mark as seen. It says "The count starts from a project’s page, once you open it."
- **Fold mark and weight (Design 1 and 3).** The new mark on a folded row now sits beside "MILESTONE 2.1" on the same line. The group heading's count is drawn at weight 600.
- **N1–N3 are also fixed.**
  - The label gives a quiet kept list's age.
  - The quiet sheet gives each project's own look time.
  - The comment that shared a line is moved.
- **Your decision: a ledger check fails on item/P-005 itself (not caused by this branch).** At item/P-005 cee6618f, after the AC56 "Research" correction, one locked test went from pass to fail. It is "ledger: each S-020 copy is its S-018 file with only the superseded tests kept…". It fails in all four suites, at base and at head alike. It sits under tests/acceptance, outside my lane.

## 1. What changed, by file (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)

Commits:
- 598683f8: Design 1–3.
- 7f90fa7f: merge of item/P-005 at cee6618f (the AC56 correction), with its trailer paragraph.
- 752118af: B2–B4 and N1–N3.

All carry `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13c` and `Spec: S-020`, plus an `Outcome:` line.

- **src/lib/tl-bell.js** (copied byte for byte to src/public/lib/):
  - Projects take a `lists` flag. When it is false (the portfolio), the project is said plainly not to be counted, via `noListWords`, `BELL_WORDS.noList` and `theName`.
  - The label for nothing new names the compared projects, the not-compared ones and the uncounted ones, plus any quiet kept list's age. "Nothing new" appears only when every project is counted and compared.
  - The sheet heading, quiet line and since line follow the same rule. The quiet sheet's "You looked at" uses each project's own look.
  - The model gains `seen: [{project, upTo}]`.
  - `markSeen` accepts project names or `seen` entries. It writes min(kept list time, tap), and never earlier than the project's previous look.
  - With no project counted there is no Mark as seen button, and the sheet shows `BELL_WORDS.starts` instead.
- **src/lib/tl-page.js** (copied): the fold's new dot is now inside `span.lv`, beside the label, no longer a separate flex item in the wrapping heading row.
- **src/public/timeline.js** (still 3 hunks against 3fe8bd6c):
  - Each project is passed `lists: 'listAt' in page`. The portfolio's page is built with no `listAt`; every list-keeping page has one.
  - Mark as seen is passed `lastBell.seen`.
- **src/public/timeline.css** (still 1 hunk):
  - `.tl-lv .lv > .tl-newdot` is drawn inline.
  - `.tl-blgh > span b { font: inherit; }` gives the count weight 600, where `b`'s bolder had computed to 900.
- **tests/desk/S-018/view.mjs**: Mark as seen is passed `bell.seen`.
- **tests/desk/s020-bell.test.mjs**: 19 tests.
  - Rewritten: the B4 test (the old line 142 no longer strips the phrase). It now checks there is no "Nothing new" anywhere on the label or sheet while a project is uncounted or not compared.
  - New tests:
    - The portfolio's words in every state.
    - B2 with the Reviewer's probe, plus kept-newer and read-this-opening cases.
    - B3, in the first-open and not-first states.
    - N1 and N2.
    - The fold dot inside `.lv`, and the CSS rule.
    - The `span b` weight.
  - The DOM test gains a portfolio page with no `listAt`. It checks the label and sheet words, and that the portfolio gets no stored time.

## 2. Why

- Design reviewer, round 2, points 1–3.
- Reviewer round 2 findings B1–B4 and N1–N3, with the Chief of Staff's reading of B2 under L-0070 and L-0095's "none of its events lost".

## 3. What I verified, with commands and results

- **Locked suites.** Base is item/P-005 cee6618f (archived to b-bell/base3); head is 752118af. I ran `b-bell/run.sh` with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per suite, emptied after each run. Compared by test name with `b-bell/cmp.py`:

  | Suite | Tests | Base failing | Head failing |
  |---|---|---|---|
  | S-025 | 520 | 106 | 101 |
  | S-024 | 477 | 105 | 100 |
  | S-023 | 469 | 106 | 101 |
  | S-020 | 463 | 114 | 109 |

  - No test that passes at base fails at head.
  - Newly passing in each suite: the 5 J14 tests ("the bell, its label and each project's count…", "Mark as seen writes the moment…", "no last look…", "storage that cannot be written…", "an event whose time is "not recorded"…").
  - Base cee6618f has one more failure than base 46fa7c9a in each suite: the ledger test described above.
- **Desk tests.** `S018_CLONES=…/clones npm --prefix src test`: 1861 tests, 1861 pass, 0 fail.
- **Locked J14 file.** `node --test tests/acceptance/S-020/s020-d2-j14-last-look.test.mjs`: 5 of 5 pass.
- **Build.** `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies.** `cmp` of tl-bell.js, tl-page.js and tl-home.js against src/public/lib: identical.
- **Surface guard.** `python3 governance/checks/surface_guard.py diff --range cee6618f..build/builder/S-020-bell --branch build/builder/S-020-bell`: "OK: 8 commit(s) … checked (3 merge(s) skipped, 0 exempt, 0 human)".
- **Shared-file changes against 3fe8bd6c:** timeline.js 3 hunks, timeline.css 1, build.mjs 1.
- **S-025 AC5 (cost per redraw)**, with b-bell/measure.mjs, run while the locked suites were running:

  | Events | First count | A minute's bellModel (median) | A minute's page view() (median) | Reader runs in 30 redraws |
  |---|---|---|---|---|
  | 1,000 | 1.33 ms | 0.008 ms | 1.19–3.81 ms | 0 |
  | 5,000 | 14.15 ms | 0.016 ms | 1.86–4.70 ms | 0 |

  The hand-off to the Worker is unchanged.
- **Pushed:** `git push` moved the branch from 45c59398 through 598683f8 and 7f90fa7f to 752118af.

## 4. What is undone

- Nothing in the brief.
- Round 2's merge 45c59398 still has no trailer; I can't amend it.

## 5. What is needed outside my lane

- The ledger check that fails on item/P-005 at cee6618f, for the Check author or the Chief of Staff.
- Design and Reviewer review of round 3.

## 6. Open questions

- **Home's project line.** On home, a counted, compared project's own line still reads "nothing new", even while another project is uncounted. B4 names the bell (label, sheet heading), and that line speaks for its one project. If B4 should reach home's project lines too, it's a one-word change.
- **How the portfolio is recognised.** A page with no `listAt` key is treated as one that keeps no list. That holds for how the desk builds pages today. If you'd rather have an explicit flag, it needs a fourth change to timeline.js, at the portfolio's `projects.push`.
- **My own wording.** "Nothing since you looked in …", "Nothing counted: the portfolio isn’t counted" and "The count starts from a project’s page, once you open it." are mine, not the owner's.

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/: base-*.tap and head-*.tap for this round, round1/ and round2/, unit3.txt, cmp.py, run.sh and measure.mjs. Nothing to save to memory.
