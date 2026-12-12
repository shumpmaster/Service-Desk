# Brief: Builder, piece 10 (a project's page), round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026. Rulings under L-0070.*

**This is the last round.** Under the plan's stop rule, a FAIL at review round 3 stops the piece and goes to the owner. Fix everything below; where something cannot be done inside the spec, say so plainly rather than leave it half done.

Continue on build/builder/S-020-page from 58a336cd in /tmp/claude-0/s/314175813734/scratchpad/wt-builder10. Same identity and checks as rounds 1 and 2 (docs/briefs/P-005-S-020-builder-page.md, -page-2.md); use `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-10c`. Do not read the reviews' files; everything you need is here.

## Blocking, from both reviewers

1. **The plan and record files for the page (Reviewer B3, Design B1).** The live page gets no plan, so it draws no phases or milestones and says "No phases yet" and "None is on record yet" for a project that has a plan. Read, within S-020:553's budget and the cycle's cap of 6 blob calls, the files the event reader needs for the page: the project's plan (docs/projects/*.md) and the spec headers it needs for levels first, then the record files whose events the list draws. Any of them not yet read is an unread part: the pill, its menu and the list say "Checking <project>…" for it, never "No phases", "None…" or silence. "No phases yet" is said only when the read shows there is no plan.
2. **Branches (Design B2).** A branch is open only when its head is not on the main line the read holds and is not a parent of any main-line commit the read holds (a merged branch's head is a merge's second parent). Get each open branch's head commit title and time in the same GraphQL query, so no branch or commit row says "Unknown · time not recorded" from a missing read. A branch whose head the read cannot yet place is an unread part, not a row.
3. **"Earlier" moves on every tap (Design B3).** The open newest fold must not swallow the first taps: each tap or scroll-up shows more rows than before, from the first tap.
4. **Contrast while being read (Design B4, and open question 1).** "At work now" and any other words on `--fill` use `--text-2-on-field`. **Ruling:** tags hold words, so they do not fade; only icons fade to .55. Every word on the page stays 4.5:1 or better in both themes. This departs from timeline-v56-craft.html:3191 in favour of library 72's ProjectStates contrast rule, and I report it to the owner.
5. **Titles grey while being read (Design B5):** the reading rule must win over `html.tl-page .tl .tl-ev a.t`.
6. **The phase pill names the current phase (Design B6):** the phase holding the newest event (the fold opened at load), not the last phase row drawn. While events are unread the pill says "Checking", not "No phases".

## Not blocking, fix in this round
7. `desk.wantEarlier` stays within the cycle's cap of 6 blob calls (S-020:553).
8. tl-waiting.js:113: strictly older than the whole main line (`>`), not `>=`.
9. J15: a failed runs-at-work read shows "unknown" as J15 says, and a read over the limit replaces the list rather than keeping a stale one ("Nothing is stored; the next read replaces it").
10. An earlier deployment whose statuses list is a full page counts as needing more, not as read.
11. "Show earlier events" is not drawn while the main line is unread; the sessions sheet says "Checking <project>…" once, not twice.

## Left as is
- The portfolio's page staying at "Checking"; keeping page reads on the device (AC38); the pill following the centre; ruling 11 on open sessions; the two red locked tests; the scope flags. These go to the owner or a later piece.

Report: what changed, both locked runs compared by name with 58a336cd, `npm --prefix src test`, build, cmp, surface_guard, and the first-open request count again with the new reads.
