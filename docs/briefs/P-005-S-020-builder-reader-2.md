# Brief: the Builder finishes the timeline's reader (S-020, M7, piece B)

*Written by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ), 7 December 2026, under the owner's ruling "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md) and the owner's ruling "After the phases (Recommended)" (decisions/questions/P-005-ac47-unplaced-events.md).*

surface owner: builder   spec: S-020 (frozen)   budget: one session
Worktree: /tmp/claude-0/s/879961061283/scratchpad/wt-builder2, on `build/builder/S-020-reader-2` from origin/item/P-005 (62549637, which holds piece A, the reader, merged after three review rounds). Run `npm --prefix src ci` first.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, all at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit` (author and committer both builder, as piece A did); each message's subject is a plain title, and it ends with the trailer paragraph `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020` and `Outcome: <one plain sentence>`. No model names anywhere. Do not push or merge. Commit as you go.
In scope: src/lib/** (the reader's modules), their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list, tests/desk/** (your tests in tests/desk/ itself; the adapter is tests/desk/S-018/adapter.mjs). Out of scope: everything else, as in piece A's brief (docs/briefs/P-005-S-020-builder-reader.md).

## Where things stand
- Piece A's return and its three review rounds: docs/reports/P-005-S-020-builder-reader*.md and reviews/S-020-pieces/_reviewer-reader-round{1,2,3}.md on this repository's branch claude/chief-of-staff-handoff-ctxknd (read them with `git show origin/claude/chief-of-staff-handoff-ctxknd:<path>`).
- Locked suite at 62549637: 512 tests, 176 pass, 257 fail, 79 skipped. Desk suite: 1636 pass.

## This piece
1. **J1 table rule (x):** `other` events from main-line commits (experiments/ and library/ files added, a spec's "drafted" and "frozen" commits), as specs/S-020.md's J1 table says. The locked case is J1 experiment-checks-and-x.
2. **J1 (xx)(e):** summary rounds stated in recorders' lines, reconstructed with their support line and matched against kept rounds, by the spec's (xx)(e) and its notes S1 (JC) and the match (JE) (specs/S-020.md around :356-:363). The locked case is J1 summary-rounds.
3. **(xiii) for answer records:** pass Critic's checks filed among answer records (`decisions/questions/<name>-critic[-n].md`) through the title tests, by the rule; SD-F13 and ML-F06 must still make no event, per the census.
4. **AC47, by the owner's ruling:** a project's phases keep the operating model's fixed numbers (Discovery 1, Design 2, Build 3, Launch 4), and an event whose record names no milestone, or whose milestone has no phase, is numbered 5, 6 and on, in time order, after them. The owner's words: "After the phases (Recommended)". Today src/lib/eventnumbers.js:18 counts them among the phases by time; change it, and add a desk test that an early unplaced event leaves Design at 2.
5. **Piece A's non-blocking findings (round 3):** `dayOf` takes the day of the instant, `new Date(t).toISOString().slice(0,10)`, not of the string; the J16 session object's `doing` (sessionevents.js:100) reads `not recorded` for a blank string, as the title does.

Do not change the uptake rule beyond item 5; the question of a main line that starts after the uptake is with the Check author.

## Rules
As piece A's brief: three changes per shared file; never edit tests/acceptance/**, checks/**, specs/** or governance/**; if a locked check contradicts the spec, stop that part and report it with file and line; the design is frozen; if the piece is too large, commit a coherent part and say what is left.

## Done means
Quote the summary lines of: the locked suite before and after (naming which `read` cases now pass and which still fail, and why, and confirming by a compare of test names that no test that passed before fails now); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range 62549637..build/builder/S-020-reader-2 --branch build/builder/S-020-reader-2`; `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the tip commit and the lines of code and tests added.
