Verdict: FAIL
Outcome: The bell and the project line say "nothing new" about projects the desk hasn't read or has only kept from an earlier visit. Pressing Mark as seen then moves the last look past those unseen events, so they are never counted.

**Summary.** The tests and checks the brief asked for all pass, and nothing that passed before fails now. The failure comes from reading the code against the spec. In the running desk, a project's list is read only when its page is opened. Until then the bell and home treat the project as having nothing new. Two of the Chief of Staff's three calls hold; the third (only lists the desk holds are counted) does not. Everything else in AC50, J14, AC38 and S-025 AC5 that I tested holds, apart from the non-blocking points below.

## What I ran (head 990ece9e, base 3fe8bd6c, S018_CLONES=/home/user, my own TMPDIR, now emptied)
- **Locked runners, compared by test name** (my script /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe/cmp.py over the TAP output in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out/). No test that passed at base fails at head; no test is missing or new.

| Runner | Pass, base → head | Fail, base → head | Skip |
|---|---|---|---|
| S-025 | 384 → 389 | 112 → 107 | 80 |
| S-024 | 348 → 353 | 105 → 100 | 80 |
| S-023 | 339 → 344 | 106 → 101 | 80 |
| S-020 | 325 → 330 | 114 → 109 | 79 |

  - The five newly passing S-020 tests are the locked J14 tests (s020-d2-j14-last-look.test.mjs:33, 54, 65, 77, 86).
  - The bell-related tests that still fail (AC53 :145, J17 :89, J5/AC50 alert-run) fail with the same messages at base and head.
  - My first S-024 and S-025 runs hit my own 1500 s timeout while eight runners shared the machine. I re-ran them to completion.
- **`npm --prefix src test`**: 1850 tests, 1850 pass, 0 fail. (My first attempt was stopped by my own 900 s timeout and re-run.)
- **`npm --prefix src run build`**: PASS (3 connected projects; 56 page modules in step).
- **`cmp`** of every src/lib file with its src/public/lib copy: all identical. access.js, api.js, configcheck.js and github.js have no copy there.
- **`surface_guard.py diff --range 3fe8bd6c..990ece9e --branch build/builder/S-020-bell`**: OK, 2 commits checked.
- **Probes** against src/lib/tl-bell.js, scripts p1.mjs and p2.mjs in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe/. Results are quoted in the findings.
- The baseline worktree is removed and the checkout is still at 990ece9e. I started no other processes that are still running.

## Findings

**F1 (blocking): a project whose list the desk doesn't hold is drawn as "nothing new", and Mark as seen then skips its events.**
- **Where it comes from:**
  - /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/tl-bell.js:139-142 gives a project with `events == null` the count 0.
  - :153 sets the label to "Nothing new since you last looked" whenever the total is 0, even while `checking` is not empty.
  - :155 then leaves the bell with no dot.
  - :206-210 makes ProjectLine read "nothing new" for that project.
  - :253-256 heads the sheet "Nothing new" above "Checking <project>…".
- **Why the list is missing:** src/public/timeline.js:649-651 takes events only from `world.pages[p].events`. deskWorld fills that only when the page read is drawable (timeline.js:231, `readPage`). Page reads run only after a page is shown: src/lib/scheduler.js:701 (`pageReading` needs `st.pageWanted || cardsNeedMain`) and :943-952 (`wantPage`). A kept read is restored once at opening (scheduler.js:672-676) and is not refreshed in this opening unless the page is opened.
- **The portfolio repository:** its `pages[pf.repo].events` is always null (timeline.js:381). The sheet therefore always says "Checking <portfolio>…" even though nothing ever reads that list for the bell.
- **What the owner sees:**
  - On a device that hasn't opened a project's page in this opening and has no kept read, every WaitGroup line on home says "nothing new", the bell has no dot and its label says "Nothing new since you last looked". The sheet says "Checking …" for those projects, but nothing is reading them.
  - With kept reads, the bell counts each project against the kept list as if it were current, so events since the previous opening never get a dot.
  - Mark as seen writes now (timeline.js:533-535). J14 counts only events after the last look, so those events are then lost for good.
- **Reproduction:** probe p1.mjs case 2. With two projects whose `events` are null and a last look set, it gives `label "Nothing new since you last looked"`, `dot false`, `checking 2`, ProjectLine `["nothing new"]`, and sheet words `"Nothing new"`, `"Checking a… Checking b…"`.
- **Against the spec:**
  - AC50 says the sheet "lists what happened since then across projects" and the dot means new since the last look.
  - AC14 (S-020:440) says a project not read is "never drawn as quiet".
  - The brief says nothing may be drawn from no record.
- **The call:** the Chief of Staff's call 3 ("counts 0 until read") does not hold. The "until read" never comes without opening each page, and the label and ProjectLine contradict the "Checking" line.

**F2 (non-blocking): an entry's time can come before the last look.** When only commits rolled into an older step are new, the entry shows and sorts by the step's own time (tl-bell.js:148, :221). Probe case 3: a step dated 20 Nov with a commit rolled into it on 5 Dec, against a last look of 1 Dec, shows 20 Nov. That date sits under "Since <look>…".

**F3 (non-blocking, matches the locked test): a commit rolled into a waiting step is counted.** tl-bell.js:100-108 skips the waiting step itself, but counts commits rolled into it. Probe case 1: counts `{ 'o/a': 1 }` with the dot on. The locked test's `expected()` (tests/acceptance/S-020/s020-d2-j14-last-look.test.mjs:27-36) counts it the same way. J14's "waiting steps left out" allows both readings, so this is an open question, not a defect of this branch.

**F4 (non-blocking): the work on each minute's redraw.** S-025 AC5 allows at most 50 ms of main-thread work in a minute with no change. The counting itself is cached per list (tl-bell.js:115-123). But each redraw re-scans every quiet project's events with `Math.max(...spread)` (tl-bell.js:144), including on a first open, and nothing caches it.
- Measured unthrottled on this machine: 2.8 ms a redraw at 5,000 events, 12.9 ms at 20,000.
- At 150,000 events it throws "Maximum call stack size exceeded".
- The real repositories hold 4,764, 1,119 and 1,589 commits, so this is within budget today but uses part of the 50 ms at 4× throttling and is unbounded.

**F5 (non-blocking): the alerts line is never connected to a count.** timeline.js:649 never passes `alerts`, so the line always says "not recorded" for the count (tl-bell.js:241). This is honest, since J5's clear counts are not read yet and the J5/AC50 alert-run test fails at base and head alike, but AC50's count is not delivered by this piece.

**F6 (non-blocking): two-device coverage.** J14 asks for a `join-test: S-018/J14` test of each awkward case. The two-devices case has no explicit test (tests/desk/s020-bell.test.mjs). My probe p2.mjs shows it holds: device A after Mark as seen has `2026-12-19T10:00:00Z` and device B has `null`.

## The other awkward cases, AC38 and S-025 AC5
- **No value, or not a moment:** gives the first-open state (tl-bell.js:54-61, :131).
- **Storage that cannot be written:** a store whose `setItem` throws gives `markSeen → { look: null, kept: false }`, and the sheet says it can't be kept (probe p2). The locked test :77 passes.
- **An event with no recorded time:** not counted (tl-bell.js:80-85, :102). The locked test :86 passes.
- **AC38, kept on the device only:** the last look uses one key, `desk-tl-last-look-v1`. No code lists or sends the storage, and nothing in timeline.js fetches or logs it. Holds.
- **S-025 AC5, the Worker hand-off:** the count runs once for each new list, on the main thread. It is cheap, and the list memo in tl-page.js:285-299 is untouched. Apart from F4, it holds.

## The Chief of Staff's calls
1. **Mark as seen on the first-open sheet, with reworded words:** holds. v56's first-look sheet (timeline-v56-craft.html:11997-11998) has no button, and J14 lets only Mark as seen write the last look. Without the button the first-open state could never end. The new sentence (tl-bell.js:31) and the welcome (:38) say this truthfully.
2. **A project with no plan puts its count at the head of the list, on its own line:** holds (tl-page.js:801-802). AC50's "on a line of its own" is kept.
3. **Only lists the desk holds are counted:** fails (F1).

## Open questions
- **F1's fix is a decision the brief's calls didn't settle.** One option is that the bell reads each project's list without the page being opened (a read cost under S-025 and S-026). The other is that, while a project's list isn't read or is only kept, the bell and ProjectLine say "Checking" instead of "Nothing new" and Mark as seen is held back. Either way, which one is the owner's or the Chief of Staff's choice.
- **F3:** confirm that a waiting step should stay out even when new commits are rolled into it, or confirm the locked test's reading.
- **Group order:** the sheet orders groups in home's order and entries oldest first within each group. AC50's "oldest first" could also mean across groups.
- **My launch instructions:** they told me to follow a checklist in docs/archive/OPERATING_MODEL_v2.5.1.md §12 (said to be kept by L-0112). That file and folder don't exist in the repository or the checkout, and the ledger has no L-0112. I worked from AGENTS.md §4 and the reviewer charter. The same instructions make a pull request body that doesn't open with "What this means for you" a FAIL finding. This review covers a build branch's commits with no pull request, so there was no body to judge. It must be checked when the pull request into item/P-005 opens.

Nothing here came from memory; the memory snapshot held no notes.
