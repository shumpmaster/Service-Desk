# Brief: Builder, piece 10 round 9: "Can't read" on a first open, and the held time's truth (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0093 ("Hold the time still (Recommended)") and L-0070.*

Round 7 (cecafeb6) passed the Reviewer. Rounds 7 and 8 together passed the Design reviewer. Round 8 (82bb1e0a) holds the time once the list has been read whole. The Reviewer failed it on one case, and I rule it under L-0093 as follows.

**B1 (blocking).** On a first open whose commit list was never read whole, and with no kept read, the page's own reads fail while the desk's read finishes. The block then says "Can't read since 12:02 pm", 12:03, … 12:11, each minute, and "So nothing from Service-Desk after 12:11 pm shows" while nothing of the list shows. The cause is that `listAt` is null, so tl-page.js:718 falls back to `m.read.ok` (the desk's read).

My call: with no read the list is drawn from, there is no time to give. For a page-only failure, never fall back to the desk's read time. Draw the form without a time, which tl-page.js:719-722 already draws ("Can't read", with the second line's "after <time>" dropped). The Now row must agree: with no list read, it gives no list time. Keep the desk-read failure path exactly as built.

**Q2 (check it, then fix it if it is real).** A later branches round keeps failing while a compare succeeds and brings a push's events into the list. `pageAsOf` stays held, so the block would say "nothing … after <held time> shows" while events after that time do show. Write a desk test for this state first. If the words are untrue there, make them true with the smallest change. For example, the held time could move when a read that adds to the list finishes, so that it always names the newest read the drawn list holds. Say in your return which you found and what you did.

**N1 (words only).** Rounds stop per opening, not when the page is left. `st.pageWanted` is sticky, as J12 always was. Keep that behaviour, and make the comment at scheduler.js:702-703 say "shown in this opening", not "no longer shown".

**N3.** Move `branchesDue`'s doc comment (scheduler.js:2615-2617) to sit above `branchesDue`.

**Leave as is:** N2 (the Now row's old time over "Read just now" during the first two tries). This was my call, and the Design reviewer passed it. It is recorded as a follow-up.

**Where.** /tmp/claude-0/s/370755368728/scratchpad/wt-builder10, on build/builder/S-020-page (head 82bb1e0a). First `git fetch origin item/P-005` and merge it with `--no-ff` (it is at c6462c87, the ledger allowance). The merge commit carries your trailer paragraph. Each src/lib file and its src/public/lib copy stay byte-identical.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`. End each message with ONE trailer paragraph holding `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10i` and `Spec: S-025`, with no blank line between them. No model names and no co-author lines. Never amend, rebase or force; push normally. Stop only processes you started, by their id. Do not read reviews/ or anything named *review*.

**Run and report, with figures.**
- Run the four locked runners S-025, S-024, S-023 and S-020 at c6462c87 and at your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` (a fixed snapshot; do not use /home/user). Use TMPDIR=/tmp/claude-0/s/370755368728/scratchpad/b10/tmp, emptied after each run. Compare by test name.
- Run `npm --prefix src test` with S018_CLONES set, `npm --prefix src run build`, `cmp`, and `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-page`.

Return the six-part contract.
