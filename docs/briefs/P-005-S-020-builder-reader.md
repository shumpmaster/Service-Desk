# Brief: the Builder completes the timeline's reader, the `read` case (S-020, M7, piece A)

*Written by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ), 6 December 2026, by the owner's ruling "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md): M7 is built in pieces by Builder helpers in these sessions, as M6's pieces were, each run against the full locked tests and reviewed before it joins item/P-005.*

surface owner: builder   spec: S-020 (frozen; specs/S-020.md, which supersedes S-019 and S-018 for M7 and M8 and changes no criterion of S-019's)   budget: one session
Worktree: /tmp/claude-0/s/879961061283/scratchpad/wt-builder, on `build/builder/S-020-reader` from origin/item/P-005 (164d19ba). It is a full checkout: specs/S-018.md, specs/_S-018-census.md, specs/S-020.md and experiments/ are all there.
The repository copies: /home/user/Service-Desk (with origin/item/P-005), /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model and /home/user/portfolio, all at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit as `builder <builder@agents.invalid>` (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=builder -c user.email=builder@agents.invalid commit`); each message's subject is a plain title, and it ends with the trailer paragraph `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader`, `Spec: S-020` and `Outcome: <one plain sentence>`. No model names anywhere. Do not push or merge. Commit as you go.
In scope: S-020's "Areas touched" as they bear on reading: src/lib/** (the reader's modules), the byte-identical copies in src/public/lib/ and src/tools/build.mjs's list of copies, tests/desk/** including tests/desk/S-018/adapter.mjs. Out of scope: src/notify/**, src/functions/**, src/config/**, src/package.json, governance/**, specs/**, experiments/**, tests/acceptance/**, checks/**, and any screen (src/public/** other than the lib copies).

## Where things stand
- Built on item/P-005 (M6's pieces): the adapter's frame and the `colours` kind (src/lib/states.js), and the reader of GitHub's own seven kinds (src/lib/events.js, the `read` kind for those only; `sessions` empty).
- The pipeline's own Builder session on S-020 stopped without building (docs/reports/P-005-builder.md on item/P-005): read it for its count of the unbuilt kinds and its proposed order; its claims about a missing checkout do not hold here.
- The suite now, with the copies: `S018_CLONES=/home/user node --test tests/acceptance/S-020/` gives 512 tests: 88 pass, 345 fail, 79 skipped.
- The Builder's own order for M7 is docs/reports/P-005-S-018-builder-sizing.md 3.5 (on main, /home/user/Service-Desk); pieces 1 and 3 there are done.

## This piece: the reader, complete (the sizing order's pieces 4 to 7)
Make the adapter's `read` kind answer every case the locked checks give it, to J1 and the criteria S-020 holds for the reader:
1. Service-Desk's own records: gates, decisions, research, stops, review rounds, "Who decided", the stall (AC8).
2. The other three projects' record forms and the remaining round rules.
3. Sessions, handovers and the batch 1 records (J16, J17), so `sessions` is read.
4. Order, roll-up and the event numbering (J3, AC4, AC47): no event without its number.

Read J1's rules and these criteria in specs/S-020.md itself (find them by heading; cite its lines), and the adapter contract in tests/acceptance/S-018/README.md, d2-README.md and d3-README.md with tests/acceptance/S-020/README.md. The reader stays pure: it turns the records a case gives it into events, and fetches nothing. If a rule needs a fetch the case does not supply, stop that rule and report it.

## Rules
- Every module the page loads is written in src/lib/ and served from a byte-identical copy in src/public/lib/, listed in src/tools/build.mjs: three changes per shared file.
- Your own tests go in tests/desk/ itself, not a subfolder; the adapter is the one file under tests/desk/S-018/.
- Never edit tests/acceptance/**, checks/**, specs/** or governance/**. If a locked check contradicts the spec, or the spec contradicts the code, stop that part and report it with file and line; do not widen.
- The design is frozen: no new component, colour, word or layout (none should be needed in this piece).
- If the piece is larger than one session can finish well, finish and commit a coherent part (for example items 1 and 4) and say exactly what is left.

## Done means
Run, and quote the summary lines of:
- the locked suite, before and after: `S018_CLONES=/home/user node --test tests/acceptance/S-020/` (tests, pass, fail, skipped), naming which `read` cases now pass and which `read` cases still fail and why;
- the desk suite (`npm --prefix src test`);
- the build (`npm --prefix src ci && npm --prefix src run build`, if the network allows; say if it does not);
- `cmp` of each copied file;
- `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader`;
- `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the branch's tip commit and the lines of code and of tests added.
