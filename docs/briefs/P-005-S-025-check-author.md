# Brief: Check author, S-025's locked checks (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

S-025 is frozen (ledger L-0089; the owner's answer "Approve and freeze (Recommended)"). Write its locked checks on `build/check-author/S-025`, already checked out at origin/item/P-005 (5307ab18) in /tmp/claude-0/s/314175813734/scratchpad/wt-check. You write checks from the frozen spec before the work: never read src/ or the Builder's branches, and do not read docs/briefs/ (other than this brief) or docs/reports/.

Read whole: specs/S-025.md (its "locked checks" section is your list), specs/_S-025-github-checks.md, experiments/P-005-E3.md, and the runners and supersede layers of tests/acceptance/S-020/, S-023/ and S-024/ (S-025's runner sits on S-024's). The repository copies at full history are /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}: `S018_CLONES=/home/user`. Set `TMPDIR` to a folder of your own under /tmp/claude-0/s/314175813734/scratchpad and empty it after each run: tests/acceptance/S-020/s020-ac40-new-kinds.test.mjs leaves 250 MB clones there.

Required, by the owner's answers:
1. **The two push cases** ("A push during a first open", and the one-move case): before you lock them, show they hold for any order of the desk's and the page's calls: at least the page's first call before and after minute 10, and the compare before and after the commit list's first page. Do it with a reference model or a small stand-in desk driven through your fake in each order, and keep that proof as a test. If any order breaks a case, stop and return it for the Definer.
2. **The adding-commit range check** before locking (e88db7f8, ede68a51, b9a001ee and 818df643 against 131984fa, and e88db7f8 against ede68a51): any record file whose oldest commit differs is a stop for the Definer.
3. **The fake GitHub** answers from git on the clones, with ETags, 304s, the hourly reset on a clock shared with the adapter, and the counted-versus-issued counts the spec defines. Its GraphQL rate-limit part follows experiment E3's result; E3 has not run, so build that part only as far as the spec allows without it, and name what waits for E3.
4. **J2's adapter kind `reads`** and its `requests` and `page` keys as the spec lists them; the Builder adds the adapter side.
5. A runner layered on S-024's, changing nothing S-020's, S-023's or S-024's ledgers read; S-024's, S-023's and S-020's runners give the same results before and after your change.

Commit as `git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-S025`, `Spec: S-025`, `Outcome: <one plain sentence>`. No Co-Authored-By or Claude-Session lines; never force-push or amend. Run surface_guard on your range. Push the branch. Return `## Outcome` first in plain English, then what each check does, the any-order proof, the range check's result, the before-and-after runs of S-020, S-023 and S-024, what waits for E3, and open questions.
