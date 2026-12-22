*Recorded verbatim by the Orchestrator from the Design reviewer's return on build/builder/S-020-mainline at 7c3ecee5, round 2 of the main-line design review.*

Verdict: PASS
Outcome: Round 2 (335b8832) keeps each of the 9 merges as its own row, so the "Big moments" and "Only what was merged" filters and the branch map's merge marks are the same as before the change, and the 13 new events appear beside their merges.

**In plain words.** The owner ruled (L-0107) that a merge which dates a drafted, frozen or registered event keeps its own row. That is now what the page does. Each merge row is back in the list, in both filters and on the map. The new event sits just after its merge at the same time. Home and the rest of the page are unchanged apart from row numbers and the counts that grow by the new events. No text overflows at 360 or 414 px, light or dark. Last round's two smaller notes (N1 and N2) no longer happen. One open question remains below for Triage: the event's sheet shows the merge's commit under "Its links", not under "Records". It does not block.

**What I ran** (everything outside the repository, in /tmp/claude-0/s/249873984055/scratchpad/dr-ml2/; both worktrees are removed)
- Fresh detached worktrees at 335b8832 and 293af095, each with `npm ci`. The diff 293af095..335b8832 changes only src/lib/eventreader.js and its src/public/lib copy (byte-identical, checked with `cmp`) plus two test files. In `rollCommitsIntoRowX` only a plain commit now rolls into a rule (x) event (src/public/lib/eventreader.js:52-63).
- The real desk on both sides, using the same tools as round 1 (tools/world.mjs): the real scheduler and src/lib/api.js `handle`, with a fake GitHub served from S018_CLONES/Service-Desk at origin/main 805e9c64. It rendered:
  - home, and the page at first open
  - the whole page with every fold open
  - the sheets of the 13 new events and the 9 merges
  - the page under the "Everything", "Big moments" and "Only what was merged" filters
- I compared head with 293af095, and with round 1's render of the pre-change base 3e1d743d.
- Playwright and Chromium on the real style.css, sandbox.css and timeline.css under `html.sb.tl-page`, at 360×740 and 414×896, light and dark. Each capture comes with its text, sizes, colours and contrast, and with page width against the viewport (148 captures). The screenshots and report.json are in shots/.
- `npm --prefix src test` at 335b8832 with S018_CLONES set: 1981 tests, 1981 pass, 0 fail.

**Round 1's B1, now closed** (ruling: decisions/questions/P-005-merge-rolls.md; also the owner's round-8 filter words, P-005-design-round-8.md)

| Page | Big moments (merges shown) | Only what was merged (merges shown) |
|---|---|---|
| Before the change (3e1d743d) | 9 of 9 | 3 (763f2a6f, 1fbd30b1, b6dfb2c1) |
| Round 1 (293af095) | 0 | 0 |
| Round 2 (335b8832) | 9 of 9 | the same 3 |

- No merge rolls into any event any more. The only rolled items are the 28 reviews under decisions and 1 under a stop card, exactly as before the change (out/head/events.json).
- The filter panel's counts at first open match the pre-change base: 1529 for "Big moments" and 97 for "Only what was merged". Neither shows in the text diff any more.
- Map: there are again 97 `st main` merge stations, the same as the pre-change base (round 1 had 94). There are 209 stations in all: the pre-change 205 plus the 4 new S-009 and S-014 events. Each new event sits right after its merge, for example `st main` 3.1.60 (merge #416), then `st` 3.1.61 ("A spec is drafted: Spec S-009 …").
- Rows: each merge keeps its own row, icon and "Merged" chip, and the event follows it at the same time. For example, "Merge · 13 Nov, 8:09 am · GitHub … (#416)" is followed by "A spec is drafted · 13 Nov, 8:09 am · GitHub" (shots/rowv-head-360-light-16.png). Merge 83102914 goes back to being a top-level number (4549, was 4540 before the change) rather than 3.1.99.

**Checklist evidence (part A; part B does not apply, since the diff does not carry out mockup v2)**
- Items 12 and 25 (width): page width equals viewport width on all 148 captures (home, page, whole page, 22 sheets, at both widths and both themes). There are no page errors. All 22 rows render, none missing.
- Items 10 and 25 (contrast): the lowest on the rows is 5.39 in light and 4.86 in dark (the grey "Unknown" chip). Every sheet's text is at or above 4.5.
- Items 8 and 14 (type and colour): the new rows use the existing roles (meta 13/400, number 12, title 15.04, chips 12/600). There is no new colour and no coral.
- Items 19 and 20, and the time words (S-020 AC6): an event shows its merge's own time, with no "recorded at" mark, in America/Chicago.
- Sheet of a new event: "A SPEC IS DRAFTED", the title and 3.1.61; "Unknown · 13 Nov, 8:09 am"; Its links "The commit and its changes · commit 763f2a6 · on GitHub"; Records "specs/S-009.md". The merge's own sheet is the same as before the change.
- Nothing else changed:
  - Home's HTML before and after the page reads, the first-open page before its reads, and the count of GitHub requests are all byte-identical to the pre-change base.
  - Home screenshots match pixel for pixel at both widths and both themes.
  - First-open page screenshots match pixel for pixel at 360. At 414 the only difference is the "Earlier" line, which goes from 5464 to 5473 more events.
  - The page's text differs only by the 4 new rows, the renumbering, sprint 3.1.101 becoming 3.1.105, and milestone 3.1 going from 110 to 114 events.
- Item 6: the fixture suites (service-desk, poom, md-extremes) pass within the 1981.

**N1 and N2 from round 1**
- N1 no longer happens. The whole page has 29 "N more step" fold lines, the same as the pre-change base, and the longest is 41 characters, so none wraps into the rounded pill.
- N2 no longer happens. "Merge pull request #36 … S-001-rev" is its own row, 443. EXP-001 to 004 and S-001's drafted event follow it at 444-448, each with nothing under it (shots/rowv-head-414-dark-21.png).

**Open question (not blocking)**
1. The ruling's heading in P-005-merge-rolls.md says the event "names it in its Records". On the sheet, the merge's commit appears under "Its links" ("commit 763f2a6 · on GitHub"), and "Records" lists only the file. This split comes from the sheet code, src/public/lib/tl-sheets.js:489-490, which the diff does not touch. The event's data does carry the commit link, and S-020:581 also says "its Records the file and the commit". Triage should decide whether "Its links" meets that wording, or whether the sheet should list the commit, or link the merge's row, under Records.

**Already on the page before this change (unchanged)**
- The timeline uses the system font stack (timeline.css:12), not IBM Plex (item 23).
- The fake clock starts at 2026-10-06, so 6 October times show with no day. This is the same on both sides.

Nothing here came from memory.
