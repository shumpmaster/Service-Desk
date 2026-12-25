*Recorded verbatim by the Orchestrator from the helper's return (explore-gate), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Findings, read from item/P-005 (the worktree at /tmp/claude-0/s/249873984055/scratchpad/wt-item). Nothing was edited. The only thing I ran was the read-only facts lint, for item C.

**A. Two red locked tests that contradict S-022**
1. **tests/acceptance/S-018/d2-ac47-numbers.test.mjs:197-201.** `ORDER_CASES` includes `[loadD2('S018-D2-levels-plan-order-altered').data, 'plan order', ['M10','M9']]`. The comment at :195 says each case "must compare at least one pair of sibling milestones the way it names, so the test cannot pass by comparing nothing". The case swaps P-005's M9 and M10 lines (docs/reports/P-005-S-018-check-author-2d-final.md:29). Both are not-begun Build milestones, and the Build phase has no events.
   - It contradicts specs/S-022.md:42 (AC1): "A phase not reached stays in Ahead (S-020 AC52) and is not drawn in the list."
   - Drawing M9 and M10 anyway would also break d2-j3-screens.test.mjs:89 and the levels check (docs/reports/P-005-S-020-builder-page.md:93-97, "Stop (a)").
2. **tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:26-31, :37-38.** `enclosing()` takes the nearest milestone row above an event. Then:
   - :37 `const o = enclosing(owner[0].id);`
   - :38 `if (o) assert.ok(!/(^|[^0-9A-Z])M4([^0-9A-Z]|$)/.test(o.code || ''), 'the owner's commit, naming no spec, is drawn under M4');`
   - It contradicts S-022.md:43 (AC2): unplaced events are drawn "at project level, after the last phase row and everything inside it", numbered from 5. So the owner's commit 1e177576 always has M4's row somewhere above it, and the test reads it as "under M4" (builder-page.md:98-101, "Stop (b)").
- **Not covered by S-022.** Its "What changes in the locked checks" (S-022.md:90-122) changes d2-ac47 only at :136-139 and :159-161 (items 3 and 4). It names neither the plan-order case nor the words test.
- **No ruling exists.** No entry in docs/LEDGER.md or decisions/ names plan-order-altered, d2-ac47 or ac12-13-53-56.
- **Build today:** it follows S-022, and both tests stay red (builder-page.md:96, :101).

**B. The Words sheet**
- **The order, three ways:**
  - Locked tests, S-020/s020-d2-ac12-13-53-56-words.test.mjs:124 and S-018's copy at :135: Strike, Tests, Automatic checks, Stop card, Who does the work.
  - S-020.md:450 (AC53): the Words sheet "carries the card map's entries for strike, tests, automatic checks, the stop card and who does the work, in the card map's order (v56, B3)". The card map, docs/design/cards/README.md:45-69, has Tests (:53) and Automatic checks (:54) before Strike (:57) and Stop (:59).
  - The design, docs/design/mockups/timeline-v56-craft.html:12019-12048: Who does the work comes first, then Strike, Stop card, Tests, Automatic checks.
  - The build follows v56: src/lib/tl-sheets.js:877-905.
  - First raised in docs/reports/P-005-S-020-builder-sheets.md:63-69, which asks "does the check change, or the design?"
- **"Orchestrator":** the AC53 test (S-020 file, about :114) fails any place whose words say "Orchestrator" ("the card map's name is the scheduler"). But v56 and the build have the entry `['Scheduler (the Orchestrator)', …]` (v56:8668; tl-sheets.js:880).
- **"AI sessions":** the test at about :121 asserts `/AI sessions/` on the Words sheet. The v56 entry reads "The workers are AI … an AI assistant (a Claude session)" (v56:8666; tl-sheets.js:878). It never says "AI sessions", so the test fails.
- **J4 names:** S-020.md:450 asks that every waiting kind's name match in the Words sheet. The frozen Glossary has no entries for J4's names. The builder added nothing (builder-sheets.md:70; builder-sheets-2.md:59).

**C. The 21 facts-lint findings**
- **Tool:** `python3 governance/checks/spec_check.py facts --base REF --root .` (spec_check.py:26-37, :271-420; CI runs it via check_all.sh:129). This is a v3 project (governance/v3.toml), so the lint is enforced, not warn-only.
- **I ran it with `--base origin/main` on item/P-005:** "FAIL: 21 violation(s)", across 8 specs frozen since main.
- **The specs are not the ones part 49 names.** Part 49 (handoff 49:88) says S-020, S-022, S-023 and S-024. The run shows:
  - **S-021:** :58-65 (8 facts) and :66 (a known limit), 9 in all.
  - **S-022:** :141, :164, :167 and :168 (a limit), 4.
  - **S-023:** :118, :119, :128 and :137 (a limit), 4.
  - **S-024:** :303, :317, :322 and :323, 4.
  - **S-020:** none.
- **No earlier record of the 21:** the count appears nowhere else in the reports.
- **The specs are frozen.** The frozen check allows only a change to `superseded`, so fixing these lines needs a route.

**D. Critic N3**
- **The Critic's text:** reviews/S-024/_critic-checks.md:39, also restated in docs/briefs/P-005-S-024-ruling-restated.md:11.
  - events.txt:1028-1044 shows the build moving only row :120, to 1fbd30b1. Row :116 stays at 23256968 (number 18 to 20), :148 stays at feab1573, and EXP-007's :151 is still dated by the side-branch commit 57c024b8.
  - s018-j1-events still passes, because its expectations pin only `match` and `count`. So "no locked check holds the build to S-020:510's main-line dating for :116, :148 or :151".
  - It ends: "A later spec, or a hand check at the Build gate, should pin the dating commit."
  - The self-implication flag is at :4.
- **The hand check this means:** confirm which commit dates rows :116, :148 and :151 in item 12's case. Each should be dated by its main-line commit, per S-020:510.

**E. What the Build gate needs**
- **From the plan, docs/projects/P-005.md:**
  - Design-6 at :96: the build only from a plan the Critic has passed and the owner has approved at the Build gate.
  - Build-1 at :97 and Build-3 at :99 are skipped, but only if the owner so rules at the Build gate. There are no hidden tests (P-003-hidden-tests.md).
  - Build-2 at :98: M7 to M10 each built to its frozen spec, tests passing, within the size ceiling.
  - Build-4 at :100: each registered experiment has a recorded result.
  - Build-5 at :101: the timeline, alerts, widget and core screens checked working together.
- **From S-020, to go to the owner in the Build gate's case:**
  - the alert route's delay (AC23, :83);
  - the Time Sensitive test (AC25, :85);
  - the outside check (AC15 and J7, :86, :276);
  - E1's baseline, which sets V7's target, with E1's close and fallback (J11, :98, :250, :269);
  - the size ceiling against the measured size (:922).
  - The gate's ruling is to be named at :739.
- **E3:** experiments/P-005-E3.md, spec S-025 AC7, tests whether the GraphQL branches query counts apart from the REST hour. It needs the desk's read key and GraphQL access. The definer's session was refused (the E3 file's header). S-025's E3 test is red by design (handoff 49:90).
- **Hand checks and the desk audit:** both are named only in the handoffs (49:9; 50:9, :90): "hand checks on a real phone, and the Design reviewer's desk audit", plus part 49's Still open 3 to 8. N3 from item D is one of these hand checks. The plan's weekly V9 hand check (:105, :141) belongs to Launch.

Nothing here came from memory.
