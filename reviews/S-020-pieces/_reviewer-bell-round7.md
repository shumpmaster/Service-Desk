Verdict: FAIL
Outcome: The merge keeps both sides intact and every run is clean, but on a project with a plan, a cut that hides the current phase also removes the "N new since you looked" count line, while the bell still says there is something new.

## In plain words
- **What works:** nothing was lost in the merge. Each conflict kept both sides, and on the real Service-Desk desk the merged page draws exactly what piece 11's page draws, minute by minute, in four scenarios. The test runs change only as expected: the bell's five J14 tests now pass, and nothing else moves.
- **What breaks (blocking):** the merge adds one situation that neither piece had on its own. Before it, a planned project's phase heading was always drawn, and it always carried the count. Now a cut can hide that heading. When it does, the count disappears from the page. On the real desk with the "Research" cut, the bell says "New since you last looked: 56", but the page shows only "Nothing open matches “Research”" and no count line. The bell's own fallback for "no phase heading" checks the whole list (`m.tree`), not the headings actually drawn, so it never fires here.

## What I ran
- **Checkout:** /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at c177f75b. Its tree was clean before and after.
- **Base:** a detached worktree at a99846bf (/tmp/claude-0/s/370755368728/scratchpad/rv-bell/base7) with `npm ci`. I removed it with `git worktree remove --force`.
- **TMPDIRs:** rv-bell/tmp7/{b,h,b25,h25,n,rd-b,rd-h}. Each was emptied only after its run had finished, and all are empty now.
- **Conflict audit:** `git show --remerge-diff c177f75b` shows conflicts only in tl-page.js (both copies), timeline.css, timeline.js and build.mjs.
  - Each resolution is the union of both sides: drawnRows has the cut check plus the `new` marks; levelNode has the fold dot plus "N hidden"; pageNode has the J14 count plus the empty line; the import, PAGE_LIB and CSS hunks only lose their markers.
  - Each side's own diff from the merge base 7573724e matches the head minus the other parent, apart from context lines.
  - No file in either parent is missing from the head. The two tl-page.js copies are identical (`cmp`).
- **Desk tests (`npm --prefix src test`, S018_CLONES set):** 1933 tests, 1933 pass, 0 fail, 0 skipped.
- **Build:** "build: PASS (3 connected projects; 58 page modules in step)".
- **cmp:** all 58 files in src/public/lib are byte-identical to their src/lib sources.
- **Surface guard:** `surface_guard.py diff --range a99846bf..c177f75b --branch build/builder/S-020-bell` printed "OK: 17 commit(s) in a99846bf..c177f75b checked (7 merge(s) skipped, 0 exempt, 0 human)" and exited 0.
- **Locked runners:** S-025 ran in a job of its own; S-024, S-023 and S-020 ran in a second job. Both sides, `timeout 10000`; all finished.

| Runner | a99846bf pass/fail/skip | c177f75b pass/fail/skip | Tests |
|---|---|---|---|
| S-025 | 390/106/80 | 395/101/80 | 576 |
| S-024 | 348/105/80 | 353/100/80 | 533 |
| S-023 | 339/106/80 | 344/101/80 | 525 |
| S-020 | 325/114/79 | 330/109/79 | 518 |

  - In every runner, exactly the five J14 tests change, all from fail to pass.
  - No test is missing on either side, and nothing that passed at the base fails at the head.
  - The "ledger: each S-020 copy…" test passes in all four.
- **Real desk:** S-025's own runner, the locked fake GitHub and the Service-Desk clone, for four cases on each side: first open, later open, list read failing, refused store.
  - Every minute's text, rows, places, At work and html, and the hash of all 6,059 events, are identical on both sides.
  - The real page draws the band with the pills and the branch map.
  - This harness hands the page no bell, so for the bell I used a second path: the 6,059 real events, Service-Desk's plan, status and decision files at 131984fa, a look at 2026-12-09, the head's pageModel and pageNode, and each of the six cuts with folds closed and opened.
- **Fixture probes:** the map test's world, with looks before and between its events, under the all, you, review, research and turn cuts. I also ran a project with no plan.
- **Commit:** c177f75b is by `builder <builder@agents.invalid>` as author and as committer.
  - `git interpret-trailers --parse` gives `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13i` and `Spec: S-020`.
  - No model name or co-author appears anywhere in a99846bf..c177f75b.
- **PR body:** the REST call `pulls?state=all&head=shumpmaster:build/builder/S-020-bell` returns 0, and only #473 is open. There is no PR body to check against the "What this means for you" rule.

## OPERATING_MODEL v2.5.1 §12 checklist
I used /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md.
1. **Mechanism:** each resolution keeps both pieces' logic, with no special cases. But the J14 fallback at src/lib/tl-page.js:870 (and src/public/lib/tl-page.js:870) now runs alongside the map's cut, and its test is no longer true: see B7-1.
2. **Test files:** the merge commit changes none. Its only differences from git's automatic merge are in the five conflicted source files. No test covers a cut and the bell together.
3. **The likeliest production failures:**
   - One side silently dropped: covered by the remerge audit, the real desk and the runners.
   - The count lost under a cut: **not covered, and it fails (B7-1).**
   - A dot on a heading whose new rows the cut hides: present (N7-2).
4. **New dependencies, permissions, network calls or data flows:** none.
5. **Rulings:** AC50 says the phase heading's count, the project line and each new row's dot "read the same count". With B7-1, the page shows no count at all while the bell says 56.
6. **Redesigns:** not applicable.
7. **Surface guard:** OK (see above).

## Findings
- **B7-1, blocking: the count line disappears when a cut hides the current phase.**
  - Where: src/lib/tl-page.js:869-870 and src/public/lib/tl-page.js:869-870, with levelNode's `if (!matchOf(r, m).any) return null` at :697.
  - The count is drawn only on the current phase heading (:707-708). The fallback, "with no phase heading on the page … the count heads the list", checks `m.tree.some(...)`, which is still true when the cut has removed that heading from the page.
  - Real desk, look 2026-12-09, cut "research": no phase heading is drawn, the only line is "Nothing open matches “Research”…", and there is no `tl-new-count` anywhere, while the bell's label says "New since you last looked: 56".
  - Fixtures with a plan, cut "research": the same; no count line.
  - The brief's statement "pageNode draws the J14 count line, then … 'Nothing open matches'" holds only for a project with no plan. There I saw "3 new since you looked", then "Nothing open matches “Research”…".
  - The fix: base the fallback on whether the current phase heading is drawn under the cut (matchOf), not on whether it is in the tree.
- **N7-1, not blocking (Design to judge): on a planned project the two lines are in the opposite order.**
  - On the real desk with the "you", "review" and "main" cuts, "Nothing open matches …" comes first in the list (:872-875). The count follows on the Phase 3 heading.
  - So "Nothing open matches after the count line" holds only for a project with no plan.
- **N7-2, not blocking (brief's own choice, for Design): a heading can carry the new dot when every new row under it is hidden by the cut.**
  - src/lib/tl-page.js:501 and :705 use `holdsNew` over all children, cut or not.
  - Fixture, cut "you": Sprint 3.1.2 shows the dot and "2 hidden", but its one drawn row, the stop, is not new.
  - Real desk, cut "you": drawnRows has one heading marked new and no new event drawn.
  - "N hidden" sits beside the dot, so the page can be read correctly, but Design 5's "the heading's count and the dots agree without opening it" no longer holds under a cut.
  - Headings the cut hides are skipped together with their new rows, as the brief says. The page's count line still counts those rows.
- **N7-3, not blocking, not from this merge:** with cut "all" and every fold open, real heading 3.3 has the dot but no new row drawn under it, because of the window (56 new, 20 new rows drawn). With no cut the merged code is the bell side's own code, so this predates the merge.
- **N6-1, carried over, not blocking:** the stale comment at src/public/timeline.js:550 ("each visit then a first look") is still there.

## Open questions
1. For B7-1, should the count head the list whenever the current phase heading is not drawn (cut or no plan)? That would also give the order the brief describes.
2. For N7-2, should a heading's dot count only the new rows the cut keeps?
3. Agent-Session form: Service-Desk's CLAUDE.md says `Agent-Session: <session id>`, but the commit uses `<session id>/builder-13i`, as earlier rounds accepted. Should Service-Desk's CLAUDE.md say so, as Model-Lab's does?
4. The PR-body rule could not be applied, because no PR exists for this branch.

## Housekeeping
- I edited nothing in the repository.
- I created and removed only my own base worktree.
- Every process I started has ended. The S-025 runs under scratchpad/b-bell (run8.sh) were not mine, and I did not touch them.
- Run outputs are only in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out7/:
  - the runner results: b-/h-S-0{20,23,24,25}.tap and status;
  - head-npm.txt and head-build.txt;
  - the real-desk results: realdesk-{b,h}.json, realdesk-{b,h}.log and realdesk-{b,h}-events.json.
- The probes ran inline with `node -e` and saved no script.
- Memory: nothing here came from memory, and I found nothing new worth saving.

Key files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/tl-page.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/public/lib/tl-page.js
- /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out7/realdesk-h.json
- /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out7/h-S-025.tap
