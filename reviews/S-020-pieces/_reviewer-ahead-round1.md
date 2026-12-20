Verdict: FAIL
Outcome: Piece 14 has one blocking fault: About this project says "Checking <project>…" twice while the list is being read, which breaks S-025 AC6's rule that the line appears once. Everything else I could test holds, and the locked runs match the base by test name.

**What I ran** (checkout /tmp/claude-0/s/370755368728/scratchpad/wt-rev-ahead at 59151802; the base was a worktree at 46fa7c9a in /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/base, now removed; TMPDIR /tmp/claude-0/s/370755368728/scratchpad/rv-ahead/tmp, now empty; S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones; I stopped only my own processes, by their ids)
- Locked runners at the base and the head, compared by test name. They are identical in all four:
  - S-025: 576 tests, 390 pass, 106 fail, 80 skipped
  - S-024: 533 tests, 348 pass, 105 fail, 80 skipped
  - S-023: 525 tests, 339 pass, 106 fail, 80 skipped
  - S-020: 518 tests, 325 pass, 114 fail, 79 skipped
  - No test that passed now fails, and none newly passes.
- `npm --prefix src test`: head 1854 tests, 0 fail, 1 skipped; base 1842, 0 fail, 1 skipped. The 12 extra tests are tests/desk/s020-ahead.test.mjs, all passing. I ran this without S018_CLONES set.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 56 page modules in step)".
- `cmp` of tl-ahead.js, tl-page.js, tl-sheets.js and tl-shell.js in src/lib against src/public/lib: all identical.
- `surface_guard.py diff --range 46fa7c9a..59151802 --branch build/builder/S-020-ahead-2`: "OK: 7 commit(s) … checked (1 merge(s) skipped …)", exit 0.
- Authors and committers from 3fe8bd6c on:
  - ef683198, 581abe4b, 4c8d64ac, af7208f1, 928ff15d, 3b3d7dba and 59151802 are all `builder <builder@agents.invalid>`, each with Outcome, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-14` and `Spec: S-020`.
  - eea65144, 3543b4d1 and the merges 108947a6 and 46fa7c9a are `orchestrator`.
  - No model names and no co-author lines.
- The diff against the spec, plus small probes run with `node -e` against pageModel, aheadNode and aboutSheet (no files written).

**Blocking finding**

B1. About this project says "Checking <project>…" twice in one sheet (S-025 AC6).
- Where: src/lib/tl-ahead.js:235 (Its phases) and :221 (`waitsWords`, What waits on you). The copy in src/public/lib/tl-ahead.js has the same lines.
- How to reproduce: the test file's `model({ unreadParts: { plan: true }, sheet: { kind: 'about', id: REPO } })`, then `textOf(pageNode(m))`.
  - The About section reads "Its phases Checking Service-Desk… What waits on you Checking Service-Desk…".
  - The page as a whole says it 3 times: once from ProjectStates' line, twice from the sheet.
- Why it counts: AC6 says the words show once on the page's screen, and a sheet that is its own screen keeps one line (the sessions sheet).
- How the owner gets there: the sheet's address (`/s/about/<project>`, J13) opens it on a first open or a reload while the list is unread.
- The Builder's own test at tests/desk/s020-ahead.test.mjs:134 counts only the page without the sheet, so it misses this.

**Not blocking** (risks or notes; most are for the Design reviewer or the Chief of Staff)

N1. Moving a milestone to another phase changes nothing visible (your open question).
- Ahead files each milestone under its phase (tl-ahead.js:305, :316). Moving M3 (Build) above M2 (Design) leaves Ahead's text exactly as before (I probed it), yet the footer says "Changed · not recorded … In the order you set on this phone" (:452-453).
- This matches the frozen mockup: v56 also filters the owner's order inside each phase (docs/design/mockups/timeline-v56-craft.html:11013) and allows cross-phase moves (:11316).
- So it is a design question, not a build fault. Under the frozen design, I lean towards allowing moves only within a phase, or saying in the order sheet that order applies within each phase. Either is a design change for the owner, not the Builder.

N2. While the desk can't read the project, Ahead still states gate and milestone states.
- It shows "Build gate · Your next gate · … Not reached" and "Planned" or "In progress" with no "waits on you", while About says "Unknown while the desk can't read it".
- The page's own line ("So nothing from <project> after <time> shows") covers this, so I rate it non-blocking. Where: tl-ahead.js:355 and :292.

N3. Codes and paths appear in words the owner reads (Design reviewer to judge):
- tl-ahead.js:59: "the batch 1 record for T31".
- :430: "docs/projects/ on its main branch, section 3".
- :453: the plan file's path and "section 3".
- :59 is also shown by the no-plan "Ask for its plan to be shown here" sheet (:395, through `data-ahcant`), where the record is not T31.

N4. Two places differ from v56:
- The order sheet says "The one in progress stays first." but does not list or number that milestone (:383). v56 numbers the list after it and names it.
- "Other milestones in the plan" (:447) is a heading v56 does not draw.

N5. Locked checks for this piece's area still fail, at the base and the head alike:
- The milestone sheets' Done when, delivers, needs, finish and gauge checks in tests/acceptance/S-018/d2-j17-not-recorded.test.mjs:221 now report no errors. The test as a whole still fails on four things:
  - "project line": left to piece 11.
  - "sprint line" and "sprint branch".
  - "gate gauge" on P-005-dor-3's sheet. This brief names GateOpen and Gauge, but no piece owns this yet.
- tests/acceptance/S-018/d3-j6-actions.test.mjs fails on "J6 … Record the order", "J6 … Ask for something to become a milestone" and "AC21: no action reaches the network". The cause is that the adapter's `action-page` kind is not built (tests/desk/S-018/adapter.mjs:77-84, the default branch). So AC21's Record and Ask behaviour is shown only by the Builder's own DOM test.

N6. 928ff15d's Outcome says "three changes" to timeline.js. There are four change blocks against 3fe8bd6c, the fourth being the import line you accepted.

**Checked and holding**
- AC52:
  - Summary line: "Design · 1 thing waits on you", or no phase when the status file gives none. It is drawn only when the project is read.
  - About: purpose, where it stands and the decoded card read "not recorded", with no outlook mark (consistent with the locked AC57 checks). Phases and waits as stated, with Try again and Open on GitHub when unreadable.
  - Ahead: the rest of the current phase, then the next gate in the one blue (it opens its sheet only when the gate is open; waiting-row ids match `-criteria-1`-style ids from tl-waiting.js:348). Then later gates and phases; Not milestones yet from intake/later-work.md; the two asks.
  - No plan: "No plan on record yet" with its ask.
  - The milestone sheet shows the dashed empty ring with no number.
- AC55: "not recorded" or the design's own words everywhere I looked.
- AC21: Record the order and File the question say they can't be recorded yet, and nothing is sent.
- AC38: the order is kept under `desk-tl-order-v1` in the device's own storage through store.js. Nothing else reads or sends it.
- S-025 AC5: Ahead is memoised per list. With stable inputs, a minute's redraw returns the same tree and the same Ahead object (probed).
- The new CSS uses tokens only, with no raw colours.

**Open questions**
1. N1: should moves in the order sheet stay within a phase? This is a design call under the frozen v56.
2. Which piece owns the gate sheet's Gauge ("gate gauge", d2-j17 :221) and the adapter's `action-page` kind? Until one does, AC21's Record and Ask have no locked check that passes.
3. On process:
   - My launch prompt pointed me to docs/archive/OPERATING_MODEL_v2.5.1.md §12, citing L-0112. That file exists only in Personal-Org-Operating-Model, and its §12 is the starter kit, not a reviewer checklist.
   - L-0112 is in that repository's ledger, and keeps v2.5.1 for v2.x projects and that repository only. Service-Desk's governance/OPERATING_MODEL_VERSION reads 3.10.1.
   - So I followed Service-Desk's AGENTS.md and .claude/agents/reviewer.md. The Chief of Staff may want to settle which applies.
   - The PR-body check ("What this means for you") does not apply yet: a REST lookup found no pull request for build/builder/S-020-ahead-2 or item/P-005. It applies when that pull request opens.

Nothing in this report came from memory, and I found nothing new worth saving.
