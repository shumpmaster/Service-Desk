# Brief: Builder, piece 10 follow-up: "Can't read since" holds the time the list was last read whole (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 19 December 2026, under the owner's answer "Hold the time still (Recommended)" (decisions/questions/P-005-cant-read-since.md; ledger L-0093 on item/P-005).*

**The ruling (L-0093).** When only the page's own reads fail (S-025 AC3: a commit-list page, a branches page, a compare or the tree, from the third failure) and the desk's own read of the project still finishes, AC11's "the read the page shows" is the read the page's list is drawn from. "Can't read since <time>" and the block's "So nothing from <project> after <time> shows" give the time the list was last read whole (the kept read's time where this opening has not read it whole), held while the failure lasts. Where the desk's own read fails, AC11 reads as built. No other criterion changes.

**Today.** src/public/timeline.js `pageOf` (~:412) hands `read: { ok: hp.ok, failed: pg.failing, failing: true }` for a page-only failure, and src/public/lib/tl-page.js `stateNode` (~:714-727) draws `m.read.ok`, the desk's last finished read, which moves each minute (the Reviewer's round 5 N2, a moving 8:02 … 8:07 while the list has been stuck since 8:00).

**The fix.** For a page-only failure, draw the list's as-of time (`listAt`, else the kept read's time) in both places, held still while the failure lasts; the Now row's time already names the list's read (AC11, round 5) and must agree with it. Keep the desk-read failure path exactly as built. Touch nothing else. Add desk tests (tests/desk/): under a page-only failure the time stays the same across several minutes while the desk's read keeps finishing, and equals the Now row's; a desk-read failure is unchanged.

**Where.** /tmp/claude-0/s/370755368728/scratchpad/wt-builder10, on build/builder/S-020-page, on top of your round 7 (the later branches rounds). First `git fetch origin item/P-005` and `git merge --no-ff origin/item/P-005` if it has moved. Each src/lib file and its src/public/lib copy stay byte-identical.

**Identity.** As round 7, with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10h` and `Spec: S-025`. Never amend, rebase or force; push normally. Stop only processes you started, by their id. Do not read reviews/ or anything named *review*.

**Run and report, with figures.** The four locked runners S-025, S-024, S-023 and S-020 at 3fe8bd6c and at your head, `S018_CLONES=/home/user`, TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/b10/tmp emptied after each run; compare by test name. `npm --prefix src test` with S018_CLONES, `npm --prefix src run build`, `cmp`, and `python3 governance/checks/surface_guard.py diff --range <base>..HEAD --branch build/builder/S-020-page`. Return the six-part contract.
