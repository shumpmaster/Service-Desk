*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 7c3ecee5, round 2 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-1.md and before).*

Verdict: PASS
Outcome: Round 1's blocking store finding and finding 2 are fixed, finding 4 is partly fixed, and nothing else differs in any locked runner. One case remains: a device that kept its read before a spec is frozen never shows that "A spec is frozen" event, while a fresh device does. It is not blocking, but it needs a ruling.

**What I ran** (round 2: 335b8832, 37d55e66, 7c3ecee5; detached worktrees at 37d55e66 and 7c3ecee5 with `S018_CLONES` set and a separate TMPDIR per run; all worktrees and temp dirs are now removed; outputs are in /tmp/claude-0/s/249873984055/scratchpad/rv-ml2/out/)
- `npm --prefix src test` at 7c3ecee5: 1988 tests, 1988 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp` of src/lib against src/public/lib for scheduler, store, eventreader, eventbase and recordevents: all identical.
- Surface guard: 37d55e66..7c3ecee5 OK (1 commit); 293af095..335b8832 OK (1 commit).
- Reverts on copies, each change on its own:
  - eventreader.js back to 293af095: 3 tests fail. These are s020-mainline-merge-row tests 1 and 3, and s020-reader-piece-b "…the merge keeps its own row (L-0107)". Merge-row test 2 (a plain commit still rolls into its event) passes either way, as a guard should. One more piece-b failure on that copy came only from my copy lacking tests/acceptance (ENOENT), so I do not count it.
  - Finding 1 reverted (version 1, bare store name, no old name deleted): only s020-mainline-kept test 4 fails.
  - Finding 2 reverted (`histFirst` not restored): only test 3 fails.
  - Finding 4 reverted (held history dropped on change): only test 1 fails. Test 2 passes either way; it is a guard.
- Locked runners at 37d55e66 and 7c3ecee5, compared per test name and by failure message:
  - S-020: 518 tests, 333 pass, 106 fail, 79 skipped on both sides; 0 changes.
  - S-023: 525, 347/98/80 on both sides; 0 changes.
  - S-024: 533, 356/97/80 on both sides; 0 changes.
  - S-025, each in its own job: 576 tests, 394 pass, 102 fail, 80 skipped on both sides; 0 status changes and 0 message changes across all 103 failure entries.
  - Request counts: first open 3364 counted (2547 the page's), 225 calls; push 140 counted against the figure of 191. Both sides are the same, and the same as round 1.
- The AC1 test (s025-reads.test.mjs, it starts at :63) gives the identical message at both commits. It names exactly 13 distinct rows (each printed twice), and every one is only `writer "GitHub"` against "not recorded" from the helper. Nothing else differs, so it is the case already going to the owner.
- The event reader on round 1's Service-Desk first-open read: 37d55e66 and 7c3ecee5 give 5951 events each with no field changed. There are 13 rule (x) rows, and no merge rolls into them (L-0107 holds).
- Commits: 335b8832 has the trailer `…/builder-mainline-2`; 37d55e66 and 7c3ecee5 have `…/builder-mainline-3`. Each has `Outcome:`, `Agent-Session:` and `Spec: S-020` on consecutive lines, author `builder <builder@agents.invalid>`, and no co-author or model names. origin/build/builder/S-020-mainline is at 7c3ecee5.

**Round 1 findings**
- **Finding 1 (was blocking): fixed.** scheduler.js `PAGE_STORE_VERSION = 2`, `pageStoreName` and `oldPageStoreNames` (about :2208-2213). The v1 entry under the project's bare name is deleted at load (about :677-682), and store.js adds `remove` (:96-99, :109). A v1 read is no longer restored.
- **Finding 2: fixed.** `histFirst` is kept and restored (keep() and restore, about :2290 and :2317).
- **Finding 4: partly fixed, not blocking, needs a ruling.** scheduler.js `grown` (about :2366-2374) and `heldHolds` (about :2651-2679).
  - A later push that changes the body of a spec that is already frozen now keeps the frozen event at the same commit, with no history read, as briefed.
  - Still open: the push that freezes a spec drafted on main. That is the usual path on main (S-009 was drafted at 763f2a6f and frozen at 1fbd30b1, both on main). A device that kept its read before that push never shows the frozen event; a fresh device shows it at the push's commit. Nothing ever corrects it, because `grown` stays and no history read is made.
  - Reproduced: spec drafted at H, pushes H2 (frozen_at = H2's day) and H3. The kept device shows `[]` after H2 and still `[]` after H3; a fresh device at H3 shows the event at H2.
  - The test file's own "sameDay" case (s020-mainline-kept.test.mjs, test 2) asserts "no event rather than a guess" for this.
  - So 7c3ecee5's Outcome line ("keeps its frozen event at the same commit as a fresh device does") holds only for specs frozen before the kept read, and S-020 AC47 ("the same records always give the same numbers") is still broken for this case.
  - This follows the brief's words ("drop it only where the held answer could change"). An answer that needs no guess was open for the common case: when the compare's first-parent range is a single commit and the spec changed in it, that commit is the last main-line change.
- **Findings 3, 5, 6 and 7:** left as recorded, not judged again.

**Other notes, not blocking**
- s020-mainline.test.mjs:126-157 is renamed and its last assertion reworded. It still asserts no changes are given before the new text is read, which matches the new behaviour.
- The store version change makes every device that has a kept page read do one first open again. S-025 AC4 provides for this; it is within the AC7 figures above.
- No pull request exists for build/builder/S-020-mainline (REST search by head returns none), so the "What this means for you" opening is not yet checkable. The archived checklist docs/archive/OPERATING_MODEL_v2.5.1.md is still missing from Service-Desk; I reviewed against AGENTS.md, CLAUDE.md and the briefs.

**Open questions**
- Finding 4's remaining case: should a kept device date the freezing push itself when the compare's first-parent range is one commit (no guess), accept the gap as a Known limit against S-020 AC47, or read the spec's history once in that case (outside S-025 AC4's words)? This needs Triage or the owner.
- The writer of the 13 merge-dated rows ('GitHub' from the code against 'not recorded' from the locked helper) is the card already going to the owner. No other difference was found.

Nothing came from memory, and I have nothing new to suggest saving.
