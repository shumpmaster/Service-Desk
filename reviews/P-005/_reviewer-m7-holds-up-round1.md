Verdict: FAIL
Outcome: With every record read, the rows name the right milestones, but when a better record is unread or unreadable the desk shows a later record's milestones, which can be the wrong ones.

Piece "holds-up", build/builder/S-020-holds-up, 2a781c97..942ffd45, one commit. Nothing here came from memory.

## Blocking finding

**B1. A later source's milestones are shown while a better one is unread or unreadable.**

`heldMilestones` returns "waiting for this file" (`needs`) only for the spec and the plan. It does so neither for the card's or question's own text nor for the status file that names the spec.
- **Own text:** src/lib/tl-waiting.js:192 (`textOf`) gives null for a record not held. src/lib/model.js:293 reads null as "it has no Milestone line".
- **Status file:** src/lib/model.js:296-297 treats a status file that is unread, or has `ok` false, as "names no spec". It then falls to the plan.

I reproduced this with the real scheduler (`createDesk`, the tests' fake server, `deskWorld`), not only with a hand-made snapshot.

| Case | Right answer | Base shows | Head shows |
|---|---|---|---|
| (a) P-005-x (own line `Milestone: M9`) is edited and its new text is still being read | M9 | M7, M8 | M7, M8, and the row moves to the top of the list, then drops back |
| (b) P-001's status file (spec S-001, `milestones: M1`) is edited and still being read | M1 | not recorded | M1, M2, M3 (the whole plan) |
| (c) The same status file on main has a value the desk refuses (`state = "building"`) | M1, or not recorded | not recorded | M1, M2, M3, still there a minute later, until the file is fixed |

- (b) and (c) are regressions from base. (c) lasts. (a) and (b) last while the read is in flight, and any redraw in that time shows them.
- A decision card's own unread text is not reachable this way, because the desk does not list a card it has not read.
- For an item with its own plan, (b) mostly gives "not recorded", because that plan is usually unread. (c) makes the desk fetch the plan and show it.
- The extra milestones also raise the row's `rank`.
- **Why it fails:** the owner ruled "the card's or question's own line wins" (question file at 28bd4712, line 51). The function's own comment promises "never a later record's". The test title "a record not read yet is never passed over" (tests/desk/s020-holds-up.test.mjs, test 4) checks only the spec, so the suite is green over the fault.
- **What a fix must hold:** a question's text or a status file that is on main but not held, or a status file that does not parse, must give "not recorded", never a later source. It needs a test for each.

## Your four points

**1. Order: correct when everything is read.**
- The order is own line, then spec, then plan. That matches the ruling (C, d3-4) and J4 (specs/S-020.md:708: "the milestones of the `milestones:` line of its piece's spec … or of its plan's milestone lines").
- An own line of `none (…)` gives "not recorded" and does not fall through, which follows "wins".
- A gate card still holds up its phase.
- Using docs/PROJECT.md's ` · for:` lines, or the item's own plan, matches AC12 (:438). Its unmarked lines count only for the first item, which matches docs/projects/README.md.

**2. Wrong milestone or later source: fails, B1.**

**3. Read cost and the phone: both hold.**
- **Reads:** the new read is at most one optional small file per item, once per version, inside the existing 25-a-call and 6-calls-a-cycle limits. No case looped or re-read.
- **Real records:** on origin/main (5,037 paths) and the head (5,315), base and head asked for the same number of files (785 and 739). No plan was fetched, and both settled in 2 passes.
- **Time:** the slowest `neededReads` pass took 115 ms against 104 ms on main, and 104 ms against 76 ms at the head. The machine was loaded, so these are rough.
- **Phone:** what it is sent does not change. src/notify/ is untouched. collect.mjs:34 calls `neededReads` without `j11`, and the new reads sit inside `if (ctx.j11)`. The sender does not import tl-waiting.js, and nothing in src/notify, waiting.js or board.js uses `holds_up`. Its only `recordKind` use tests for `hold`, which is unaffected.

**4. The builder's three open questions (read after my findings).**
- **Standard milestones such as `Discovery-5`:** settled for the data form by J4 (:708), `"holds_up": { "phase": "<phase>" | null, "milestones": ["M<n>", …] } | "not recorded"`. Showing them would change the plan's meaning. The build is right as it stands.
- **A pull request's own `Milestone:` line:** settled by J4 (:708), "(a pull request's by its `Spec:` trailer)". The ruling names only "the card's or question's own line". The build is right as it stands.
- **Reached or dropped plan lines:** no frozen line settles it. J4 says "its plan's milestone lines" and AC12 "its plan's milestone lines (` · for:` or the item's own plan)", with no exception and none stated. Leaving some out is a choice of the plan's meaning, so it is the owner's or the next spec's. Counting all is the literal reading. It already matters: P-001 without a spec would hold up all 12 of its milestones, several of them reached.

## Non-blocking

- **N1.** A portfolio question never shows its own line on the live page. src/public/timeline.js:415 passes records to `portfolioEntries` but not to `questionEntries`, and the desk reads only the portfolio's ideas and queue cards. The adapter would read the line, so the two can differ. Live says "not recorded", as at base.
- **N2.** A question whose name names two specs, with no line of its own, takes its item's current spec. The test's note says "neither is its piece's". No record settles it.

## What I ran

- **Locked files the piece can reach** (S-018, S-020, S-023 and S-024 files under the S-025 runner's hooks, both sides, compared by name and message): 212 tests each. Base 104 pass, 72 fail, 36 skipped. Head 106 pass, 70 fail, 36 skipped.
  - Newly green: `J4 S018-D3-J4-sd-2026-11-13` and `J4/AC18: rank follows J4's keys`.
  - Nothing newly red.
  - AC12 stays red only because Needs you is not on this base; its "What it holds up: not recorded" line is gone. AC53's messages changed only in row order.
- **Desk suite at head:** 2,021 tests, 2,020 pass, 0 fail, 1 skipped, exit 0. My first attempt hit my own 10-minute limit under load, so I started it a second time.
- **New tests with the fix reverted** (tl-waiting.js and timeline.js at base, model.js kept): 5 of 6 fail. Test 4 still passes, because it exercises model.js, which I did not revert.
- **surface_guard:** OK. **v3_checks scope:** OK. **Build check:** PASS, the two copies in step.
- **Not run:** the whole S-025 runner, as briefed. There is no pull request body for this piece to judge.
- My worktrees and scratch files are removed.

## Open questions

- For the owner or the next spec: should a plan's reached or dropped milestones count as held up?

