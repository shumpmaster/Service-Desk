# Brief: Builder, piece 13 (the bell), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026. Round 1 (990ece9e) failed both reviews. Two of the faults needed the owner's answers, now given.*

**The owner's rulings.**
- "Say which it hasn't counted (Recommended)" (decisions/questions/P-005-bell-unread.md; ledger L-0094 on item/P-005): AC50's "across projects" reads as across the projects the desk holds a list for (read in this opening, or kept on the device). The bell names every other connected project plainly as not counted yet, with how to count it ("Not counted yet: Model-Lab, portfolio. Open a project to count it."); it never says "Nothing new" (label, sheet heading, ProjectLine) while any project is uncounted; and a count from a list kept from an earlier visit says how old that list is. Never "Checking <project>…" for a list nothing is reading. No new read is made.
- "One time per project (Recommended)" (questions/P-005-bell-mark-seen.md, #567; its record and ledger entry follow): J14's "one value" reads as one value per project, kept on the device only. Mark as seen moves the time only for the projects the bell counted; a project not counted keeps its earlier time (or none), so none of its events are lost. The first-open state is per device as before: with no value for any project, AC50's first-open words.

**The other findings to fix (no choice in them).**
- Design 1 (blocking): the bell's dot uses `var(--ink-dot)`, not `--accent-select` (src/public/timeline.css:527; v56 timeline-v56-craft.html:2349; tokens.json `ink-dot`).
- Design 3: the sheet's group heading weight as v55/v56 (`.tl-blgh > b` 600, timeline.css:541).
- Design 4: entries cut at two lines with a fade, as BellSheet's library card says, not an ellipsis (timeline.css:547).
- Design 5: a fold that holds a new row carries the new mark, so the heading's count and the dots agree without opening folds.
- Design 6: on a page still being read, the count line greys with the rest; a store known unwritable on load says so before the tap (timeline.js `look = { ...readLook(store), cantKeep: false }`).
- Reviewer F2: an entry whose only new parts are commits rolled into an older step shows and sorts by the newest new event's time, never a time before the last look.
- Reviewer F4: no per-redraw rescan of every quiet project's events (tl-bell.js:144); cache per list, and no spread into `Math.max`.
- Reviewer F6: add the two-devices `join-test: S-018/J14` test.
- Leave as built: F3 (a commit rolled into a waiting step is counted, as the locked test reads it); F5 (the alerts count "not recorded" until J5's clear counts are read); the group order (home's order, oldest first within a group); TopCapsule's More (piece 14).

**Where.** /tmp/claude-0/s/370755368728/scratchpad/wt-bell, on build/builder/S-020-bell. First `git fetch origin item/P-005` and `git -c user.name=builder -c user.email=builder@agents.invalid merge --no-ff origin/item/P-005` (now holds L-0094). Each src/lib file and its src/public/lib copy stay byte-identical.

**Identity.** As round 1, with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13b`. Never amend, rebase or force; push normally. Stop only processes you started, by their id. Do not read reviews/ or anything named *review*.

**Run and report.** As round 1's "Done means", base the item/P-005 head you merge, with desk tests for each ruling (uncounted projects named, never "Nothing new" while any is uncounted; Mark as seen leaves an uncounted project's time alone; a kept list's age said). Return the six-part contract.
