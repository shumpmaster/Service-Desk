**In plain English.** The sort does not stand. M7 truly owes 14 of the 98 red checks, not 11.
- **Four are already fixed.** The new Needs you screen turns them green; I ran them on its branch.
- **Ten are left.** Eight can go green in M7. Two (76 and 82) can only be partly cleared, because each also asks for something M8 builds.

What the ten mean on the screen:
- Waiting rows say "What it holds up: not recorded" when the card itself names its milestones, so home can also rank them wrongly.
- List rows never show the plain sentence saying what a piece of work changed.
- Projects and sprints have no "what this is" line.
- An answered question's address opens the project with no sheet and no word that it is done.
- The core Waiting screen calls some steps by other names than the timeline does.
- One pull request shows the wrong outcome sentence.

Separately, the timeline does not draw most of this project's own recent reviews. No M7 test says so except the census. Nothing here is irreversible.

Verdict: FAIL
Outcome: The sort misses three checks M7 owes (30, 32 and 85), counts two as wholly M7's that M8 must finish (76 and 82), and treats the census as only a records matter when the desk does not draw those reviews.

## The M7 tests

| No. | Cause | What the owner sees | Role | Files | Group |
|---|---|---|---|---|---|
| 78, 79, 80, 83 | Desk code: Needs you had no body. All four pass at d7bb36b2 | A blank Needs you screen | None once the branch joins | src/lib/tl-home.js, tl-page.js, tl-shell.js, timeline.js, timeline.css | A |
| 75, 30, 32 | Desk code: `holdsUpOf` (src/lib/tl-waiting.js:194-204) reads only a status file's spec. It ignores the card's own `Milestone:` line, a spec named in a question's name, and the plan's lines | "What it holds up: not recorded" on stop card 6 (should be M6, M7, M8) and on a question (should be M4) | Builder | src/lib/tl-waiting.js; perhaps records.js, so the live page has the line | B |
| 1 | Desk code: src/lib/events.js:377 gives a run the session of the commit it ran on (:421 does the same for a commit status) | Nothing wrong on the run's sheet, which already reads "Run" and "not recorded". `trailerSessions` (tl-page.js:617) also counts these sessions | Builder | src/lib/events.js | C |
| 81, first part | Desk code: `prOutcome` (events.js:68-79) skips any sentence containing "failed" and takes the one after | Pull request #494 shows "That means the spec writer's six briefs…" instead of "Merging this brings onto main…" | Builder | src/lib/events.js | C |
| 81, second part | Desk code: `eventNode` (tl-page.js:834-857) draws no outcome line, and there is no ShortCard at the pointer. `places` lacks "row outcome", "short card title" and "short card outcome" | No row says what the work changed, even where a record does | Builder, then Design reviewer | tl-page.js, timeline.css | D |
| 0 | Desk code: no line on what a project or sprint is (`levelNode` :784; `pagePlaces` :471). v56 draws both (timeline-v56-craft.html:8751, :8763) | Neither line, nor "not recorded" | Builder, then Design reviewer | tl-page.js, timeline.css | D |
| 82, part | Project line as in 0. Home's "handover flag" needs only a null from the adapter. "spend", "ceiling" and "usage" are More's, which is AC60, M8 | As 0. I found no link to #/t/more in the timeline code | Builder | tl-page.js, tests/desk/S-018/view.mjs | D; More is M8 |
| 85 | Two causes. (a) The locked test crashes: s020-j13-addresses.test.mjs:164 collects ids, but S-024's copy of the case adds a `{kind: "hold"}` entry with no id, so :176 fails on any desk. (b) Behind it, `overlayOf` (tl-page.js, end) returns nothing for a step off the list | An answered question's address opens the project page with no sheet and no "answered" | Check author and Critic for (a); Builder for (b) | the locked test; tl-page.js, tl-sheets.js | E; (b) shares files with D |
| 77 | Adapter: no `views.core.Waiting`. Desk code: board.js:395 says "Hold", "Merge card" and "Decision", where J4 says "Hold card", "Merge by hand" or "Merge conflict", and "Card file not found" | Two names for one thing | Builder | src/lib/board.js, tests/desk/S-018/adapter.mjs | F |
| 76, part | Its Needs you failures are gone on the branch. Two causes remain: Words has no entry for "Question", "Design gate", "Failure card" or "Deploy"; and no handover is listed (AC59, M8) | Those words are not explained in Words | Owner, then Check author or Builder | the locked test, or tl-sheets.js `GLOSSARY` | G |

**Answers already on record**
- **75, 30, 32:** the owner ruled that a card's own `Milestone:` line decides what it holds up (decisions/questions/P-005-s018-spec-gaps.md, C, "All 11 as recommended (Recommended)", 4 December, open point d3-4). No new card is needed.
- **76:** L-0100 ("Design stands, fix test") settled the Words sheet's order and wording. The question as put did not mention J4's missing names. S-020:450 asks for the six kinds, and v56's frozen list lacks four of them.
- **1:** already reported in _reviewer-sheets-round1.md:54.
- **0 and the project line:** piece 14 left it to piece 11 (P-005-S-020-builder-ahead-2.md:64). I found no record of piece 11 drawing it, and part 50 lists it as still red.

**How many builders at once**
- Three can start now: B (tl-waiting.js), C (events.js) and F (board.js and adapter.mjs).
- A fourth takes D and E(b) together, after the Needs you branch joins, since both touch tl-page.js.
- The Check author can do E(a) in parallel.
- 81 needs both C and D before it goes green.
- Generated copies in src/public/lib and src/public/tl-build.js may clash at each join, so rebuild them there.

## Corrections to the sort
1. **30 and 32 are M7's.** Their only failure is the "holds up" value AC12 (D2) requires, the same cause as 75.
2. **85 is M7's.** J13 is not among the later joins L-0106 names, and M7 built the addresses. AC24 also asks for it, under M8.
3. **31, 33, 74 and 86 are rightly M8's.** Each fails only because no handover is listed (AC59).
4. **88 is rightly M8's** (AC20).
5. **87 is M8's by its heading, but only the adapter is missing.** The `views` it reads describe home, the pills, the badge and Needs you, which M7 now draws. I recommend filling them with F, as M7's proof that the counts agree.
6. **77 is not later work.** AC53 is under D2 and names the core Waiting screen. AC20 also says those three kinds stay "as it draws them today"; I read AC53 as governing the names.
7. **J6 (38-58, 94-96) is mixed.** The heading and the sizing report (:67) say M8, but part 49:57 records "AC21 is S-020 M7's".
   - M7 already draws the answer and gate buttons, and Ahead's order and ask.
   - No locked check proves where they lead, because the adapter lacks `action-page`. That covers 40-45, 51-55 and 58.
   - From reading the code, a hold card's "Open on GitHub" opens its card file (tl-sheets.js, `gh` in `waitSheet`). Test 94 wants the latest governance run.
8. **The 32 "after graduation" tests are not M7's by any criterion, but no record gives them a milestone.** S-020:507 says they are "built in Build like the rest".

## The census (67, 71)
- About 200 files match no known form, and none is the one allowed finding. Most are reviews/S-020-pieces/. The rest are later plan and check reviews (S-018-pieces, S-019, S-021 to S-026), four Service-Desk files under reviews/530, 541 and P-005, specs/_S-025-github-checks.md, and three operating-model files.
- They are records filed since the census in forms it does not know. The script and the reader both follow the frozen list, so neither breaks its spec.
- The owner does lose something. I gave the desk's reader the review files on main with their adding commits:
  - none of the 82 piece reviews gave a review event;
  - none of S-025's 9, S-022's 3, S-024's 3 or S-026's 3 did either;
  - older forms, such as pull requests' numbered reviews, did.
- The owner would see the commits but not "review passed" or "review failed". M7's done-when says "every recorded event".
- Limit: this was a part read, not the live desk.

## Skips and passes
- **80 skips, none hiding an M7 gap:**
  - 73 are superseded and held by a newer test (72 by S-020's, 1 by S-023's);
  - 5 wait on the weekly count's own spec (L-0073);
  - 1 (J8) waits on the lasting-copy job;
  - 1 (J17) waits on record forms not fixed yet.
- **Where a gap can hide:**
  - 81's message stops at 40 of 138 errors, which hid the missing ShortCard;
  - 85's crash hid the missing sheet;
  - `places` is what the desk's own code reports, so a pass there is not proof of what is drawn.

## What I ran
- Seven test files under the S-025 runner's hooks:
  - merge branch: 68 tests, 49 pass, 15 fail;
  - d7bb36b2: 53 pass, 11 fail. The difference is exactly 78, 79, 80 and 83.
- The full S-025 run had not ended at my last look: past test 544, still 98 failures. Count any later one.
- My worktrees are removed. I used nothing from memory.
- The checklist my charter cites (docs/archive/OPERATING_MODEL_v2.5.1.md) is not in Service-Desk, only in Personal-Org-Operating-Model. I followed the brief and did not apply that checklist.

## Open questions
1. **Owner:** S-025's README allows two red tests and "None else", so M7 cannot meet it while M8 is unbuilt. Should a ledger entry list M8's and the after-graduation reds by name, as L-0105 and L-0106 did for the joins?
2. **Owner:** should Words gain the four missing names (a change to the frozen design), or should the test follow v56?
3. **Owner:** should the timeline read the new review forms before M7 is accepted, or is that a recorded limit?
4. **Chief of Staff:** which stands for AC21, part 49's "M7's" or this sort's M8? If M7's, `action-page` is owed now for the buttons already drawn.
5. **Owner, through the Check author:** may the locked test in 85 be corrected to skip entries with no id?

