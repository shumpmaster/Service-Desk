# Brief: Builder, piece 13 (the bell) round 4 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0094, L-0095 and L-0070.*

Round 3 (752118af) failed both reviews, each on one point. Fix those two points and the small ones below. Change nothing else.

**1. Mark as seen still loses events from a list read in this visit (Reviewer R3-B1, blocking).** A list read earlier in this visit can be hours old: the tab was hidden, the rate limit held, or reads kept failing. Its `listAt` is then `st.pageAsOf`. Mark as seen writes the tap's moment, so events between the list's read and the tap are never shown as new. The Reviewer's probe P2: look 09:00, list read 10:00, event 12:00, tap 15:00, stored look 15:00, the 12:00 event lost.

My call (L-0095's purpose, nothing lost): for every counted project, write `min(the list's as-of time, the tap)`, never earlier than the project's previous look. This applies whether the list was kept from an earlier visit or read in this one (tl-bell.js ~:201-205). Add a desk test with P2's times. I will record this reading in the ledger when the piece joins.

**2. Home's welcome points to a button that isn't there (Design, blocking).** On a fresh device with no project counted, the welcome (tl-bell.js:38, drawn at :308-309) says "Once you tap Mark as seen on the bell, anything new since then is marked." In that state the sheet has no Mark as seen. When no project is counted, the welcome must say instead that the count starts once a project's page is opened, consistent with the sheet's words. Keep the welcome as it is when the button is offered. Test both.

**3. A button that writes nothing (Reviewer N-A).** If Mark as seen would change no stored look (for example, every counted project's list is older than its look), do not offer it (tl-bell.js:384). Test it.

**4. "Nothing since you looked" when nothing after the look was compared (Reviewer N-B).** For a counted project whose list is older than its look, say "Nothing to compare yet in <project>", as for a project with no look. Also make sure the label names no project twice. Test it.

**5. Words said twice (Design, and Reviewer N-C).**
- The quiet sheet's heading must not repeat the line under it. Keep the heading short (for example "Nothing new since you looked" is not allowed while a project is uncounted, so use something like "Nothing since you looked", with the projects named once in the line below).
- "Not counted yet" must not be followed by "Not counted yet: …".
- The no-project-counted sheet must not say "The count starts from a project's page, once you open it." and then "… Open a project to count it." Keep one.

Everything must stay plain and true. L-0094's rule stands: no "Nothing new" while any project is uncounted.

**6. The portfolio by an explicit flag.** Treating a page with no `listAt` key as the portfolio is fragile: a missing `world.pages` entry would read as the portfolio. Set `lists: false` explicitly where timeline.js pushes the portfolio's project, and `lists: true` for the others. This is a fourth timeline.js hunk, which I allow.

**7. Small fixes.**
- N3: move the comment that shares a line with an assertion (s020-bell.test.mjs:426).
- timeline.css:533: use `var(--space-6)` for the 6px margin.

**Leave as is (recorded as follow-ups):**
- on the live desk, the quiet sheet's "You looked at" line can't appear, because the portfolio is never counted;
- #/t/bell opens over an empty frame;
- no web font is loaded.

**Where, identity and runs.** As round 3: wt-bell on build/builder/S-020-bell. First merge item/P-005 (now c6462c87, the ledger allowance) with `--no-ff`. Use `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13d` and `Spec: S-020`. Put ONE trailer paragraph at the end of each message: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines with no blank line between them. Never amend or force.
- Run the locked runners at c6462c87 and at your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per suite emptied after each run; compare by test name. At c6462c87 the ledger test should now pass.
- Run the desk tests, the build, `cmp` and `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-bell`.

Return the six-part contract.
