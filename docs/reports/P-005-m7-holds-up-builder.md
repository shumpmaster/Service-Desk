**In plain English.** Checks 30 and 32 are green. Check 75 stays red on this branch only because the Needs you screen isn't in it; in a local trial merge with d7bb36b2 it passes. Waiting rows on home now say which milestones they hold up, taken from the card's or question's own line first, and rank by that. The live desk does the same, with no extra reads today. Nothing is irreversible.

Commit `942ffd45` on `build/builder/S-020-holds-up` (worktree /tmp/claude-0/s/833008158648/scratchpad/b3), one commit on 2a781c97. Not pushed.

## 1. Changed (by file)
- **src/lib/model.js**
  - New `heldMilestones` finds the milestones in this order:
    1. The step's own `Milestone:` line.
    2. Its piece's spec: a pull request's `Spec:` trailer, else the one spec a question's name names, else the spec in the item's status file.
    3. Its plan's milestone lines: docs/projects/<item>.md, else docs/PROJECT.md's lines for that item. Unmarked lines there count only for the first item.
  - If the deciding file is on main but not read yet, the row says "not recorded" until it is. It never falls through to a later source.
  - `neededReads` now asks for an item's own plan, only while a waiting step needs it.
- **src/lib/tl-waiting.js**: `holdsUpOf` uses `heldMilestones`. Cards, questions and portfolio cards pass their own line. Gates still hold up their phase.
- **src/public/timeline.js**: hands the portfolio's parsed cards to the list, so their own line counts live.
- **src/public/lib/model.js, src/public/lib/tl-waiting.js**: generated copies.
- **tests/desk/s020-holds-up.test.mjs**: 6 new tests. Three also run through the live path (`neededReads`, then `deskWorld`).

## 2. Why
- `holdsUpOf` read only the spec named in a status file, as the Reviewer's sort said.
- The owner ruled that the card's or question's own line wins (point d3-4). J4 gives the rest.

**Live read cost**
- Card, question, spec and docs/PROJECT.md contents were already read. Only an item's own plan was not.
- The new read is at most one file per item, once per version, and only when the step's own line and spec name no milestone.
- I ran `neededReads` before and after. The extra is 0 at each point:

| Main | Files read, before and after |
|---|---|
| Service-Desk 131984fa | 741 |
| Service-Desk main now | 782 |
| Model-Lab main now | 134 |
| Personal-Org-Operating-Model main now | 13 |

The last two were measured before I moved the code (below); Service-Desk was measured again after it.

## 3. Verified
- **Locked checks this change can reach**, under the S-024/S-025 hooks, compared by name and message (359 tests):
  - Before: 222 pass, 71 fail, 66 skip. After: 224 pass, 69 fail, 66 skip.
  - 30 and 32 went from red to green, and nothing went from green to red.
  - 75 lost its "What it holds up" line; only "#/t/needs … is not drawn" is left.
  - The AC53 names check is still red with the same causes; its messages are only in a new order.
- **Trial merge with d7bb36b2** (local, discarded): merged cleanly and 75 passes. I ran this before the code move and did not repeat it.
- **Desk suite**: `npm --prefix src ci && npm --prefix src test` gives 2021 tests, 2021 pass, 0 fail.
- **Tests fail when the fix is undone**: I removed the own line, the spec named in a question's name, the plan read and the portfolio hand-over one at a time. Each broke at least one new test.
- **`npm --prefix src run build`**: PASS, 58 page modules in step.
- **`surface_guard.py diff --range origin/item/P-005..HEAD`**: OK, 1 commit.
- **`v3_checks.py scope --base origin/item/P-005`**: OK. It first failed because I had put the code in src/lib/j11.js, outside S-020's areas. I moved it to model.js, amended the commit, and reran the locked checks, desk suite and both guards.

## 4. Undone
- I did not run the whole S-025 runner (as briefed), nor S-025's own test files. The evidence for its read budget is the before-and-after count above.
- A pull request whose spec names no milestone still says "not recorded". It does not fall back to a plan, because the parsed spec doesn't keep which item it belongs to.

## 5. Needed outside my surface
- The Needs you branch must join before 75 is green on item/P-005.
- Regenerate src/public/lib and src/public/tl-build.js at that join.

## 6. Open questions
None of these blocks the three checks.
1. **Standard milestones.** Some cards name only a place such as `Discovery-5`. J4's form and the locked checks allow only `M…` ids, so those rows say "not recorded", and `M4, Design-5, Design-6` shows M4 alone. Should they be shown?
2. **Pull requests.** Their body carries a `Milestone:` line too. The ruling covers "the card's or question's own line", and J4 says a pull request goes by its `Spec:` trailer. I left that as it was. Should the body's line win?
3. **Reached or dropped plan lines.** J4 says "its plan's milestone lines" without exception, so all of them count. No plan has a dropped line today. Should either kind be left out?

One thing to expect on the live desk: P-004's readiness card, the only decision card waiting on Service-Desk's main, will still say "not recorded". It has no line of its own, no spec and no plan of its own, and M5 is only proposed in docs/PROJECT.md, not in section 3.

I used nothing from memory.
