## Outcome
S-025 draft 1 is written, committed and pushed. It is at /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md, on `build/definer/S-025` at 4e681b6b, branched from origin/item/P-005 at 1ba2efd9.
- Header: status draft, milestones M7, lineage [S-020, S-022, S-023, S-024]. It extends S-020, and S-023 for its reads, and supersedes none.
- Checks run:
  - `spec_check.py status`: OK.
  - `spec_check.py facts --base origin/item/P-005`: OK (no spec frozen since the base, so the facts check had nothing to look at).
  - `surface_guard.py diff --range 1ba2efd9..HEAD`: OK.
- Commit message: the first push had Co-Authored-By and Claude-Session lines from the session's attribution reminder. They made surface_guard fail, because the trailers were no longer the last paragraph, and the project's CLAUDE.md forbids AI co-author lines anyway. I amended the commit and force-pushed my own new branch, so 4e681b6b carries only the Agent-Session, Spec and Outcome trailers.

## What each part says
1. **Dating a record file (AC1).** Each record file is dated by one read of its path's history on main, the read S-020:553 already allows.
   - The oldest commit listed is the adding commit, and it can be off the first-parent line. I checked this with `gh` today: docs/handoff/2026-11-15-…-building.md gives 482de75b.
   - One request per file. Only 3 of Service-Desk's 1,550 files need a second page, which goes in a later call. It counts 1 unit, not 2.
   - The adding commit is kept on the device. Ledger entries are dated by S-022 AC11/AC12; dispatch-log lines keep their own times.
   - A file whose adding commit is not read yet is never drawn. It is an unread part, so it is never "time not recorded" and never sits next to Now.
2. **Branches (AC2, AC3).** A branch is on main if its head is among the commits main holds; otherwise it is open.
   - The read decides this from the commits it holds, from the whole list once read, or from GitHub's compare of main with the head (one request; checked today: the oldest branch answers `behind`, item/P-005 answers `diverged`).
   - Each place is kept with the head's sha.
   - If a branch's compare fails three times, that branch is drawn with state `not recorded` (existing words) and stops being unread.
   - The 50-page cap goes. Every read runs to its end, so nothing says "Checking" for good.
   - By git there are 77 open branches, against the 122 the build kept.
3. **Keeping reads on the device (AC4).** The device keeps the parsed records, adding commits, the commits main holds, branch places, plans, session lines and the built list with its numbers. It keeps no runs at work.
   - Each read checks main's head conditionally.
   - When the head has moved, one compare of the kept head with the new one brings the new commits and the changed files. Added files cost a history read and a blob read; changed files cost a blob read.
   - A rewritten main drops the kept parts and reads them again.
   - If storage refuses, the page works from memory for that opening, as today.
4. **Drawing only what is shown (AC5).** The reader runs once per read that brings a change, never per minute.
   - Opening draws the folded phase and milestone rows plus at most 100 event rows.
   - Times, at 4× CPU throttle: opening from a kept read at most 1.5 s; a quiet minute at most 50 ms; a rebuild with no main-thread task over 500 ms.
   - AC11's "never all at once on opening" is read as being about drawing, not reading.
5. **Unread parts (AC6).** On a first open the list shows the being-read state only, with no rows. On a later open it shows the kept list greyed, and its numbers do not change until every part is read; then the new list replaces it whole.
   - "Checking <project>…" shows once per screen. The list's own line (tl-page.js:654) is removed.
   - At work now says nothing of its own while the page's line shows. These are the only two design changes, both removals.
6. **Budget (AC7 and "How S-020:553 reads").**
   - **Always:** at most 30 requests a call and 6 blob calls a cycle. A new floor: the page's own reads stop while the key has fewer than 500 requests left in its hour.
   - **First open of Service-Desk:** estimated at about 4,400 requests, about 290 calls and about 42 minutes. The requests sit inside open question 30's 3,500 to 5,200, but the calls and minutes are above :553's "about 210 calls" and Q30's "35 minutes". AC7 bounds them at 5,000 requests and 60 minutes.
   - **Later open with nothing changed:** at most 10 requests for the page.
   - **A push:** at most 2 + 2k + m requests (k record files added, m changed), with no commit-list re-read.
   - Seven exact passages of :553 and Q30 are named with the reason each is read narrowly or sized.
7. **Carried questions, all answered for the owner to confirm:**
   - **AC8:** At work now uses AC51's placement, as built.
   - **AC9:** a device with no successful read stays at "Checking" before and after 4 minutes, as CoS ruling 2 said.
   - **AC10:** "Live · as of" counts only finished reads.
   - **AC11:** the "Can't read since" time is that of the last finished read, as built.
   - **AC12:** the phase pill takes the status file's phase before the plan's first phase.

**Locked checks:** under tests/acceptance/S-025/ the Check author writes a fake GitHub built from the clone, s025-reads and s025-page tests, and a runner on top of S-024's.
- The Builder adds one adapter kind, `reads` (J2).
- Draw times are a Design-reviewer check, not a locked test.
- No experiment is registered: every platform behaviour relied on was read today with `gh`.

## Open questions
1. **AC8:** should sessions with a start and no end, which are not placed in the project, show as at work? The spec says no, as built. Service-Desk has 6 or 7 of them.
2. **AC12:** where a project has a plan, no status-file phase and no event in a phase, the pill names the plan's first phase. Confirm, or make it say "No phases yet".
3. **First open:** about 20 minutes of the being-read state on Service-Desk's page after the desk's own first read, with no rows shown. Confirm this is acceptable.
4. **Unchecked in the spec:** the kept read's storage size is not measured (localStorage versus IndexedDB is left to the Builder). GitHub's history and compare answers were checked against git for only one file and two heads; the locked checks compare them on the whole clone.

Files: /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md
