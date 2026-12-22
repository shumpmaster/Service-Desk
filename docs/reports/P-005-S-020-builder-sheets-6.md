Outcome: I merged item/P-005 at 12ea1b75 into build/builder/S-020-sheets as e9408f66 and pushed it. The behaviour of both pieces stands, and I found no conflict of meaning. One locked test that passed at 12ea1b75 failed in the merge's full run. It passed when I ran it again alone. Its failure traces to another session's push moving a branch in the shared clone at 15:45:43, partway through my run, not to the merge.

**Merge commit**
- Commit: e9408f6614c9bc19431fdecafa129e5cb429d250, parents d0826af6 and 12ea1b75.
- Author and committer: `builder <builder@agents.invalid>`.
- The trailer paragraph holds `Outcome:`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12f` and `Spec: S-020`. No model names, co-author lines or Claude-Session lines.
- Pushed normally: d0826af6..e9408f66, no force.

**How each conflict was resolved** (line numbers are in the merged files)
1. `src/lib/tl-page.js` and `src/public/lib/tl-page.js`, `pageNode`, lines 805-807: kept piece 12's `const ov = overlayOf(m); const sheet = ov ? ov.node : null;` (all sheets and the reader). Took piece 10's class condition `tl-pp${m.line ? ' reading' : ''}` (the grey being-read state). I copied the lib file to the public copy, and `cmp` shows them identical.
2. `src/public/timeline.js`, three conflicts:
   - Line 19: kept piece 12's `import { wordsNode, pageExtras } from './lib/tl-sheets.js'`. Dropped the `commitIndex` import as piece 10 did; nothing in the merged file uses it.
   - `deskWorld`, lines 318-337: took piece 10's block whole: every part unread until the list is whole and built, `listAt`, `more: false`, the `failing` can't-read state, and `readPage(desk, repo, pr, snap, nowMs)` with the Worker and kept list. Added piece 12's `...pageExtras(repo, snap, pr)` to `pages[repo]` at line 324. `pageExtras` reads `pr.head`, which piece 10's `desk.pageReads` still returns as `reader.cur`, a sha.
   - `pageOf`, lines 393-399: took piece 10's `read` (with `pg.failing`), `listAt` and `keptAt || (pg.failing ? pg.listAt : undefined)`. Added piece 12's `reader`, `runName`, `pullHead`, `pullChecks`, `version` and `opener` at lines 397-398.
3. `tests/desk/S-018/adapter.mjs`: the two sides were independent additions, so I kept both. That is piece 12's tl-sheets import (line 23), `entryOf` (line 30) and `case 'decoded-card'` (line 57), plus piece 10's `readsOf` import (line 24) and `case 'reads'` (line 66).

Git merged the other files without conflict. The merged build list still names `tl-sheets.js`, and the build passes.

**Checks run**
- `npm --prefix src run build`: PASS (3 connected projects; 55 page modules in step).
- `npm --prefix src test` with S018_CLONES at the merge: 1840 tests, 1840 pass, 0 fail.
- `cmp`: all 55 src/lib files that have a src/public/lib copy are byte-identical. The other 4 (access.js, api.js, configcheck.js, github.js) have no public copy.
- Surface guard on e9408f66^1..e9408f66 for build/builder/S-020-sheets: FAIL, 25 violations, 12 merge commits skipped. None is in the merge commit. Every violation is a commit item/P-005 brings in that other roles authored on their own branches (28 non-merge commits: 3 builder, 6 check-author, 11 definer, 8 orchestrator). The guard reports each as "commit by X on branch build/builder/S-020-sheets".

**Locked runners at 12ea1b75 and at the merge**
Run with S018_CLONES=/home/user and TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/b12/tmp, emptied after each run. I compared pass counts per test name, counting duplicate names.

| Runner | 12ea1b75 pass / fail / skip | Merge pass / fail / skip | Passed at base, not at merge |
|---|---|---|---|
| S-025 (576 tests) | 355 / 141 / 80 | 388 / 108 / 80 | 1 |
| S-024 (533) | 314 / 139 / 80 | 348 / 105 / 80 | 0 |
| S-023 (525) | 306 / 139 / 80 | 339 / 106 / 80 | 0 |
| S-020 (518) | 292 / 147 / 79 | 325 / 114 / 79 | 0 |

- The S-025 AC6 later-open test and the item 1 E3 test fail at both, as you expected.
- **The one failure:** S-025 "item 2, a store that refuses writes: that opening reads as a first open, and nothing else changes". In the full run, its first open showed build/builder/S-020-page at 3c77bfff, while its refusing-store open showed 4c8d5b6b and merge 4c8d5b6b.
- The test's fake builds its branch list live from `refs/remotes/origin/` of /home/user/Service-Desk. That ref's reflog shows `4c8d5b6b ...@{2026-12-19 15:45:43}: update by push`, which another session made between the test's two opens; the merge's S-025 run ended at about 15:46.
- I ran it again alone at the merge (`--test-name-pattern='a store that refuses writes'`): 1 test, 1 pass.
- Because of that push, the merge's S-024, S-023 and S-020 runs (about 15:46-15:59) saw a slightly different clone from the base runs (about 14:46-14:56), which predate it. None of them lost a pass.
- Two base runs were stopped early: the first at my 1500 s per-runner timeout, the second when I split the chain. I discarded both and redid the runs with a 5400 s timeout. The figures above are from the complete runs.

**Open question:** origin/item/P-005 has moved to 0f79ffde since 12ea1b75 (13:40, "S-025's Now-row correction"). As the brief says, I merged only 12ea1b75, so piece 12 does not yet hold that commit.

Not undone: nothing I could do in my lane. I added a detached worktree at 12ea1b75 for the base runs; I did not read reviews/ or any file named *review*.

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/lib/tl-page.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/lib/tl-page.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/src/public/timeline.js
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder12/tests/desk/S-018/adapter.mjs
- Run outputs are in /tmp/claude-0/s/314175813734/scratchpad/b12/out/:
  - base12ea-S-0xx.tap and merge-S-0xx.tap (the four runners at each end)
  - merge-S-025-refuse-rerun.tap (the single-test rerun)
  - merge-desk.txt (the unit suite)
- Base worktree: /tmp/claude-0/s/314175813734/scratchpad/b12/base
