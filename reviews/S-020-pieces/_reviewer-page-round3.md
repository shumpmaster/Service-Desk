Verdict: FAIL
Outcome: The page now reads its plan and record files and shows the right phase, within the per-call and per-cycle limits, but its rule for placing branches needs the whole commit history, which is capped at 5,000 commits; Service-Desk will pass that in about one to two weeks, and from then on its page says "Checking" for good.

This is round 3, so this FAIL stops the piece and goes to the owner. Only one finding blocks: B-R3-1 below. Everything else I was asked to check is resolved, and no locked test changed result.

## What I ran
- **Setup:** detached checkout at 225de94f (/tmp/claude-0/s/314175813734/scratchpad/wt-review). The baseline is a `git archive` of 58a336cd at /tmp/claude-0/s/314175813734/scratchpad/rev3/base, sharing the checkout's node_modules. Every run used `S018_CLONES=/home/user` and its own TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/rev3/ (tmpA, tmpB, tmpC), emptied after each run and empty now.
- **Locked runs, compared by test name** (TAP, nested name plus depth as the key):

| Suite | 58a336cd | 225de94f |
|---|---|---|
| tests/acceptance/S-023/ | 525: 306 pass, 139 fail, 80 skip | 525: 306 pass, 139 fail, 80 skip |
| tests/acceptance/S-020/ | 518: 292 pass, 147 fail, 79 skip | 518: 292 pass, 147 fail, 79 skip |

  No test is missing or added, and no test changed result in either direction.
- **`npm --prefix src test`:** 1775 tests, 1774 pass, 0 fail, 1 skipped. The skipped one is the first-open test, because S018_CLONES was not set; I ran it on its own below.
- **`npm --prefix src run build`:** PASS (3 connected projects, 54 page modules in step). `git status` is clean afterwards.
- **`cmp`:** each src/lib file changed in 69f0fa21..225de94f that has a copy is byte-identical to src/public/lib: eventnumbers, eventreader, events, records, scheduler, tl-home, tl-page, tl-waiting. api.js and github.js are server code and have no copy.
- **`surface_guard.py diff --range 69f0fa21..225de94f --branch build/builder/S-020-page`:** OK, 5 commits checked.
- **`v3_checks.py scope --base 69f0fa21`:** FAIL with 13 flags.
  - 11 are round 2's. The 2 new ones are 225de94f's src/lib/scheduler.js and src/lib/tl-page.js.
  - Every flag is a `src/lib/**` path. S-020's Areas cover all of them (specs/S-020.md:806), and S-023's do too for the S-023 commit (specs/S-023.md:112). The flags come from the L-0088 checker fault, as in round 2.
  - The other files 225de94f changes (src/public/timeline.js, timeline.css, tests/desk/*) are not flagged and sit under src/public/** and tests/desk/**.
- **Authorship of 225de94f:**
  - Author `builder <builder@agents.invalid>`.
  - Trailers: `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10c`, `Spec: S-020` and Outcome.
  - No co-author line.
- **First-open measurement:** tests/desk/s020-first-open.test.mjs passes in 42 s. I also ran an instrumented copy, /tmp/claude-0/s/314175813734/scratchpad/rev3/probe/fo.mjs, which logs every call's GitHub requests and its read cycle (log.json beside it).
- **Branch-cap probe:** /tmp/claude-0/s/314175813734/scratchpad/rev3/probe/cap.mjs.

## The budget (S-020:553)
- **The desk's own first read:** 153 function calls and 1,463 GitHub requests over 22 minutes. Unchanged from round 2.
- **Page shown, then 10 more minutes:** 75 function calls and 1,623 GitHub requests:
  - blob 1,486 (1,550 page files)
  - main line 47 pages (4,680 commits, the whole history, more: false)
  - branches 9, runs at work 33, plus the polls
- **Plans and spec headers:** read by minute 0, in the first cycle after the page is shown.
- **Per call:** at most 25 GitHub requests, so within 30. No call went over 30 in either phase.
- **Per cycle:** 6 blob calls in each of the page's 10 full cycles, then 3 in the last, so the cap of 6 holds. The desk's own cycles also make at most 6.
- **In total, for a device's first open:** 228 calls and 3,086 requests in about 32 minutes. That is near the spec's "about 210 calls" and below its 3,500 to 5,200 requests and the key's 5,000 an hour.
- **On later openings: not within S-020:553.** The page files and main-line pages are kept only for one opening. So each opening that shows Service-Desk's page costs about 1,620 requests again, about a third of the key's hour. S-020:553 (through AC38) says only a device's first open costs those figures. The brief leaves keeping page reads on the device as is, so I do not count this as blocking, but it is the owner's to know.
- **Reading the whole history to place old branch heads:** within the spec's per-call and per-cycle limits (1 unit a page, 47 requests), and ruling B2 asks for heads to be placed. As built, though, it fails at the cap. See B-R3-1.

## Brief points checked
- **B3 / point 1: resolved.**
  - My probe of the live path: at minute 0 the plan is read, while the record files and branches are not. The page then has 618 events and 5 levels, and the phase is Build. The pill and list say "Checking", and the menu lists the phases read so far plus "Checking Service-Desk…".
  - Fully read: 6,033 events, 19 levels, phases 1 to 4, current phase Build (P-005's M7 and M8 are Build). hasPlan is true, and "No phases" appears nowhere.
  - The code: pageFileClass (scheduler.js:45), the page files riding the optional loop within `left` (scheduler.js:714-726, :1623-1656), unreadParts (timeline.js:236), and tl-page.js:288-293 and :488-497.
- **Point 2:** the rule is built as ruled (timeline.js:138-155). Titles and times come from BRANCHES_QUERY (github.js:101). It breaks at the cap; see B-R3-1.
- **Point 7: resolved.** wantEarlier refuses at `st.cycleBlobCalls >= 6` and reads at most 2 pages (scheduler.js:878-881). The counter resets at cycle start (:1682), and blobCall counts every call (:1298).
- **Point 8: resolved.** It is now `>` (tl-waiting.js:113).
- **Point 9: resolved.**
  - `false` sets activeFailed, which gives pipeline "unknown" and no runs (tl-page.js:323-324).
  - A null part sets `pr.active = {}`, so "Checking" rather than a stale list (scheduler.js:812).
- **Point 10: resolved.** A full page of statuses not naming the run counts as "needs" (tl-waiting.js:440-444), and it is tested (s020-page-3.test.mjs:338).

## Findings

### Blocking
**B-R3-1. The branch-placing rule needs the whole main line, and the read stops at 50 pages (5,000 commits). On Service-Desk, past that size, the page stays "Checking" indefinitely.**
- **How it works:**
  - openBranches counts a head as unplaced while `pr.more !== false` and the head is older than the oldest commit read (src/public/timeline.js:151).
  - pageDue reads further back only up to `MAX_MAIN_WANT = 50` pages (src/lib/scheduler.js:38, :693).
  - Unplaced heads make `branchesUnread` true (timeline.js:123). That makes `parts.events` false (src/lib/tl-page.js:293), so the phase pill says "Checking" (:488), the list says "Checking Service-Desk…", and the page's state is "checking".
- **Measured** (cap.mjs, against Service-Desk at origin/main):

| Main line read | Unplaced heads |
|---|---|
| 10 pages | 193 |
| 30 pages | 140 |
| 45 pages | 10 |
| 46 pages | 3 |
| all 47 pages (more: false) | 0 |

- **When it starts:**
  - The heads that place last are at the very start of the history (page 47, for example claude/new-session-yxwr2g).
  - Service-Desk has 4,680 commits. It added 1,761 in the last 30 days and 269 in the last 7.
  - About 320 more commits take those heads past page 50, which is one to two weeks at that pace. From then on the page never leaves "Checking": the same symptom as round 2's B3, for the owner's main project.
  - It does not fall back to AC16's can't-read either, which S-020:553 requires for a part that cannot be read.
- **A related cost (from the code, not measured):** a new main head clears every page read (scheduler.js:686). So each push to main while the page is shown reads the whole line again: about 47 requests, and about 4 cycles at 12 pages a cycle with the pill on "Checking".
- **Fix (needs a ruling):** heads that cannot be placed within the cap need a final state that is not "Checking", or a way to place them that does not depend on how long the history is. That is a ruling for the owner or the Chief of Staff, not for this review.

### Not blocking
1. **Later openings re-read everything.** About 1,620 GitHub requests and 47 main-line pages for each opening that shows Service-Desk's page (see "The budget"). Left as is by the brief (AC38); for the owner.
2. **Drawing time.** The test machine reads the page from a full read in 3.2 to 3.4 s (6,033 events), and redraws from the cache in 16 to 30 ms. On a phone the first draw will likely take longer. That is the Design reviewer's call, but the figure is here.
3. **Runs at work after an over-limit read.** That read clears `pr.active` but keeps `activeEtags` (scheduler.js:812). The next 304 then finds no list and leaves the runs unread for one more poll. This costs one extra poll and shows nothing false.
4. **The scope flags.** 13 flags, all covered by Areas (see above). Left to the ledger entry at merge (ruling 13).

## Open questions
1. My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112) as the checklist. /home/user/Service-Desk has no docs/archive/, as earlier reviews also say (for example reviews/541/reviewer.md:6). So I followed the brief's Reviewer part, AGENTS.md and the CLAUDE.md landing steps. This round has no PR, so the "What this means for you" PR-body check does not apply.
2. B-R3-1: should a head older than the line the cap allows count as closed (and be said so), count as can't-read (AC16), or be placed another way? This piece cannot pass without that ruling.
3. Should re-reading about 1,620 requests on every opening, against S-020:553's "only a device's first open costs those figures", go to the owner now with AC38's keeping-on-device item?

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/scheduler.js (:38, :686, :693, :733, :812, :878-881, :1298)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/public/timeline.js (:123, :138-155)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/src/lib/tl-page.js (:293, :488)
- /tmp/claude-0/s/314175813734/scratchpad/wt-review/tests/desk/s020-first-open.test.mjs
- Runs: /tmp/claude-0/s/314175813734/scratchpad/rev3/runs/old-S-023.tap, new-S-023.tap, old-S-020.tap, new-S-020.tap, unit.txt, first-open.txt
- Probes: /tmp/claude-0/s/314175813734/scratchpad/rev3/probe/fo.mjs, /tmp/claude-0/s/314175813734/scratchpad/rev3/probe/log.json, /tmp/claude-0/s/314175813734/scratchpad/rev3/probe/cap.mjs
