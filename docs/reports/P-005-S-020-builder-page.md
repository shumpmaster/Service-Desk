## What this means for you

**Not working yet.**
- The page can't yet show its own history on the live desk. The desk doesn't yet read the main branch's commits, the work branches or the runs in progress. Until it does, each project's page says "Checking <project>…" in place of its rows and its "At work now" line. That is the honest state the spec asks for, not a fault, but it means the page shows real rows only in tests for now.
- Two locked checks still fail because each one contradicts the spec. I stopped on those two points and changed nothing to force them.
- The scope check flags six file changes. All six are inside the areas the specs allow. It is the same check fault the ledger already noted once, and it needs a ledger entry from you, not from me.
- Not built:
  - reading a file as it stood earlier
  - the portfolio's file histories
  - a live way to tell whether a card's oldest commit came from a work branch
  - the first-open request count, which I did not measure

**Working now.**
- A project's page is built. Phases and milestones are folded unless opened, earlier rows load a page at a time, and a quiet month shows as one line. Now shows its "as of" time, the centre line stays fixed, and "At work now" opens a sheet of the AI sessions.
- The desk now reads deployments and their statuses, so a deploy waiting for your approval gets a date. It no longer keeps Service-Desk stuck at "Checking".
- No waiting time is taken from a later deployment while an earlier one is unread, or from a work-branch commit.
- About 57 more locked checks pass in each runner, and none that passed before fails now.

---

**Tip commit:** 2a2109ac on `build/builder/S-020-page`. There are two commits on top of 69f0fa21:
- f90fd679, Spec: S-020 (the page)
- 2a2109ac, Spec: S-023 (the reads)

Lines added:
- Code: +1014 / −31 in src/, not counting the copies in src/public/lib (+1766 / −53 with them).
- Tests: +393 / −18 in tests/desk.

### 1. What changed
- **/tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/tl-page.js** (new):
  - The page model and drawing: `pageModel`, `pageNode`, `drawnRows`, `drawnCodes`, `listTree`, `windowOf`, `sessionsNode` and `pageWaiting`.
  - Rows are folded unless opened. The fold holding the newest event opens by itself, and "open folds" opens all of them.
  - Earlier rows load 20 at a time (PAGE_SIZE). The earlier line reads "Earlier: …", or "Earlier this month: …" for a quiet project.
  - Milestone rows use the plan's name with their id in grey. Standard milestone ids are hidden.
  - Milestones that are planned but not begun come after their phase's rows.
  - "Now · as of <time>", the fixed centre and Ahead are drawn.
  - At work now: the open sessions from the session lines, the pipeline from run status (J15), and the SessionList sheet.
  - Unread parts show "Checking <name>…", never "no AI session here".
- **src/lib/eventnumbers.js**, **src/lib/eventreader.js**: level rows (phase, milestone, sprint) with S-022's numbers and codes.
- **src/lib/events.js**: a commit with a `Spec:` trailer now feeds the milestones listed in that spec's header. This fixes AC12's "not recorded" for c67094e4.
- **src/lib/tl-home.js**: `waitRowNode` is exported so the page can reuse it.
- **src/public/timeline.js**:
  - The page is wired in: folds, reach and the earlier pages are kept per opening, and the page redraws while keeping the anchor row in place.
  - FixedCentre is marked on scroll, and scrolling up loads earlier rows.
  - The waiting list's deployments now come from the new `desk.deploymentsOf`.
- **src/public/timeline.css**: the page's styles, using tokens only.
- **src/tools/build.mjs**: `tl-page.js` added to PAGE_LIB.
- **src/lib/github.js**:
  - New URLs `deployments(sha)` and `deploymentStatuses(id)`.
  - `readBlobs` reads `deployments` and `deploymentStatuses`, one page each.
  - A failed read gives null. Only a rate limit or a 401 stops the call.
- **src/lib/api.js**:
  - `validateBlobs` accepts `deployments` (40-hex shas) and `deploymentStatuses` (digit ids).
  - At most 8 of each, each counting 1 toward the call's 25.
- **src/lib/scheduler.js**, three changes:
  - `deploysDue` and `desk.deploymentsOf` added: only for projects with `deploysNeedOwner`, using the waiting runs from the check pages, with a re-read every 5 minutes (FILES_RETRY_MS).
  - The optional blob loop carries those reads.
  - `blobCall` sends them and caches the answers.
- **src/lib/tl-waiting.js**:
  - `deployDue`: if any earlier deployment's statuses are unread, it reports what it needs instead of dating. This is the reviewer's round-2 point, and the probe rev1/dep2.mjs now prints `needs ["deployment 4's statuses"]`.
  - `reachedMainOf` and `missingCardDue`: a commit the read shows is off the main line is dated at the merge that brought it in, and needs that merge if the read doesn't hold it.
  - When the page has only a history read, a card is dated only if `oldestMain === true`.
- **src/public/lib/{tl-page,eventnumbers,eventreader,events,tl-home,tl-waiting,scheduler}.js**: byte-identical copies.
- **tests/desk/s020-page.test.mjs** (new, 17 tests) and **tests/desk/s023-reads.test.mjs** (new, 5 tests).
- **tests/desk/S-018/view.mjs**: the adapter now handles the page (`rows`, `codes`, `at_work`, `waiting`, plus the taps "open folds" and "load earlier"). Its header comment and the `not_built` list are updated.

### 2. Why
- Brief piece 1: S-020 AC11, AC12, AC49 and J15, plus S-022 AC1–AC3 numbering in the drawn rows.
- Brief piece 2: S-023 J1's reads within S-020:553, the round-2 "Not blocking" finding, and rulings-1 item 6 (the deployments read, and `oldest` being a branch commit).
- Piece 3: the Design reviewer's three open questions are left as built.

### 3. What I verified
- **Locked S-023 runner** (`S018_CLONES=/home/user node --test tests/acceptance/S-023/`):
  - Before: 525 tests, 247 pass, 198 fail, 80 skipped.
  - After: 525 tests, 305 pass, 140 fail, 80 skipped.
  - Compared by test name, subtests included (p10/cmp.py): 0 regressions, 58 newly passing.
- **Locked S-020 runner**:
  - Before: 518 tests, 234 pass, 205 fail, 79 skipped.
  - After: 518 tests, 291 pass, 148 fail, 79 skipped.
  - Compared by test name: 0 regressions, 57 newly passing.
- `npm --prefix src test`: 1746 tests, 1746 pass, 0 fail.
  - One failure appeared during the work (md-sandbox AC14: 4094 blob calls). I fixed it by limiting the reads to `deploysNeedOwner` projects with a 5-minute re-read.
- `npm --prefix src run build`: `build: PASS (3 connected projects; 54 page modules in step)`.
- `cmp` of the seven copied files: all identical.
- `python3 governance/checks/surface_guard.py diff --range 69f0fa21..build/builder/S-020-page --branch build/builder/S-020-page`: `OK: 2 commit(s) … checked`.
- `python3 governance/checks/v3_checks.py scope --base 69f0fa21`: **FAIL, 6 violations**:
  - f90fd679 (S-020): eventnumbers.js, eventreader.js, events.js, tl-page.js
  - 2a2109ac (S-023): api.js, scheduler.js
  - All six are inside `src/lib/**`. This is the bracketed-list fault that L-0088 already names.
- `git status`: clean.

### 4. What is undone
- **Stop (a):**
  - tests/acceptance/S-020/d2-ac47-numbers.test.mjs (ORDER_CASES plan-order-altered, about line 184, README D2-25) wants the not-begun milestones M9 and M10 of the Build phase, which has no events, drawn as `milestone` rows.
  - specs/S-022.md:42 (AC1) says a phase not yet reached stays in Ahead and is not drawn in the list.
  - Drawing them anyway would also break d2-j3-screens.test.mjs:89 and the levels check (d2-ac47-numbers about line 139, specs/S-022.md:43).
  - That one test stays red.
- **Stop (b):**
  - tests/acceptance/S-020/d2-ac12-13-53-56-words.test.mjs:37-38 takes the nearest milestone row above as the enclosing one.
  - Under specs/S-022.md:43 (AC2), the owner's unplaced commit 1e177576 is project-level, so the test always reads it as "under M4".
  - The AC12 test stays red.
- **The page on the live desk:**
  - The main branch's commits, branches and runs in progress are not read live.
  - Each page therefore shows "Checking <project>…". That is honest under S-020:553, but the page has no live rows yet.
- **Not built in piece 2:**
  - Reading a file as it stood earlier (`files_at` live) for a missing card's status file and for decision-card notes changed after reaching main.
  - The portfolio's file histories: portfolio cards keep it at "Checking" while it has any.
  - A live way to show a history's oldest commit is on the main line. The page's history read now *needs* that proof (`oldestMain`) instead of dating from a commit that may come from a branch. A status file touched once therefore stays at "Checking" live until that read exists.
- **First-open request count for Service-Desk:** not measured, because there is no live read key here.
  - Each waiting run adds 1 deployments request plus 1 per candidate deployment's statuses.
  - They ride in the optional blob calls, within the 25 units and the 6-call cap.
  - S-020:553's baseline is about 210 calls.
- **J17 place tests:** still red as at baseline. The sheets and places are later pieces.
- The scheduler's wiring has no test of its own at desk level. Only the functions are tested.

### 5. Needed outside my surface
- A ledger entry with `extends_scope` for:
  - S-020: src/lib/eventnumbers.js, eventreader.js, events.js and tl-page.js
  - S-023: src/lib/api.js and scheduler.js
  - This is the same tooling fault as L-0088, which belongs to the governance checks' owner.
- A ruling on stops (a) and (b): either the checks or S-022 AC1/AC2 have to give.
- Before the live page can draw rows, it needs a read of the main branch's commits, branches and runs in progress. Those are reads S-020:553 already allows, but they're a sizeable piece that wasn't in this brief.

### 6. Open questions
- In scheduler.js, my "three changes" are three regions: the helper, the optional loop, and `blobCall`. The optional-loop region is four small hunks. Does that count as within the brief's limit?
- Should a missing card whose oldest commit can't be shown to be on the main line keep the project at "Checking" (as built), or be shown as can't-read?
