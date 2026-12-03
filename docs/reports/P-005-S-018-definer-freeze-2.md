# The Definer's return: S-018's freeze-check fixes and its freezing commit (brief docs/briefs/P-005-S-018-definer-freeze-2.md)

*Recorded by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 3 December 2026, with the harness's indentation removed. The return's diff block is not repeated: it is the fix commit itself (`git show f09fcedd -M` on item/P-005). The Chief of Staff checked the two commits with the surface guard (OK) and ran check_all.sh against origin/item/P-005 after the merge and L-0067: the freeze, facts, trace, status and predates checks pass; `review_check lint` fails only on reviews/S-018/census.md (part 33's census record, unchanged here), `record_checks merges` passes with `--branch item/P-005`, and `v3_checks joins` fails until the Check author's tests exist.*

---

The three freeze-check findings are fixed in one commit, f09fcedd, and S-018 is frozen again on top of it in c9357591. Every listed check now passes, AC61's check still gives 185 lines, and no criterion's meaning, rule, count, form placement, join, test or registration changed. Nothing is pushed. `build/definer/S-018` reads d8e222cc, then f09fcedd, then c9357591; the old b4ae067c and 2b6d0b1a are gone.

## Six-part contract
- **Changed:** two commits, both by `definer <definer@agents.invalid>`, with `Agent-Session: session_01QBwHGKTEFs33uZUc51nZ5x/definer-S018-freeze2`, `Spec: S-018` and an `Outcome:` line.
  - **Fix commit f09fcedd** touches `specs/S-018.md` and moves `specs/S-018-census.md` to `specs/_S-018-census.md`:
    1. **The census's name.** The census moved with `git mv`. All ten places in S-018 that cite its path now give the new one (lines 9, 17 twice, 197, 254, 479, 668, 670, 868, and AC61's script `CENSUS`). In the census, its self-check line, its command and its `CENSUS =` line changed.
    2. **SD-F82's pattern.** It is now `^specs/_?S-\d{3}-census\.md$`, in both its line and the group block. The `_?` is needed because origin/item/P-005 still holds the old name until this lands; with `^specs/_S-…` only, AC61's check would fail today.
    3. **The three facts** gained evidence in the lint's form, with no other words changed:
       - the census fact cites `specs/_S-018-census.md:2472`;
       - the Personal-Org-Operating-Model fact cites the command `git -C … ls-tree --name-only ee16621` and the census group lines `:2620`, `:2623` to `:2626`;
       - the gate-name fact cites `P-001-build-gate.md:5` and `P-001-m3c-launch-gate-2.md:5`.
    4. **The AC40 bullet** now opens "- The wait count (AC40) counts…".
    5. **"What changed from draft 5"** gets one line per fix, each saying "No meaning change".
  - **Freezing commit c9357591, last:** items 1 to 7 of the first freeze brief, as before. Its six change lines are added to the same "What changed from draft 5" section, whose header now names both briefs. That makes 19 lines added and 9 removed.
- **Why:** `docs/briefs/P-005-S-018-definer-freeze-2.md`, then `docs/briefs/P-005-S-018-definer-freeze.md`, and the owner's ruling in `decisions/questions/P-005-s018-freeze.md`.
- **Verified:** every check below, run in `/home/user/wt-definer-S018` at c9357591. The census's self-check prints the same nine lines before and after the move (compared with `diff`).
- **Undone:** not pushed. b4ae067c and 2b6d0b1a were discarded by the reset.
- **Needed outside my surface:**
  - Briefs and reviews outside specs/ still cite the old path `specs/S-018-census.md`. These are records at their own commits, so I left them. Examples: `reviews/S-018/_census-round2.md:18`, `reviews/S-018/census.md:104`, `reviews/S-018/_plan-review-round3.md`, and the census briefs.
  - `v3_checks joins` (no `join-test:` tests yet) is for the Check author, as the brief says.
- **Open questions:** none. Two things I noticed and left alone:
  - Lines 17 and 670 record what was listed or printed on item/P-005 at cc1a56e5, and they now give the new name. Until this lands, the census's self-check still prints `specs/S-018-census.md`, the old name, which item/P-005 holds.
  - The old path still appears once in the new change line, in "moved to", on purpose.

## Check outputs (worktree at c9357591)
- `python3 governance/checks/spec_check.py status --root .`
  `OK: every spec has a valid status and every ledger spec reference resolves`
- `python3 governance/checks/spec_check.py predates --base origin/item/P-005 --root .`
  `NOTE: no ledger entry with a spec: field was added since the base ref`
  `OK: every spec-reporting ledger entry follows its spec's freeze`
- `python3 governance/checks/spec_check.py facts --base origin/item/P-005 --root .`
  `NOTE: 1 spec(s) frozen since the base ref checked for facts`
  `OK: every spec frozen since the base ref lists its facts and known limits with evidence`
- `python3 governance/checks/v3_checks.py trace --root .`
  Milestone NOTE lines, then `OK: every criterion of a frozen spec traces to a value target`
- `python3 governance/checks/v3_checks.py freeze origin/item/P-005 --root .` stops with `error: the following arguments are required: --base`. Its own usage is `freeze [--root ROOT] --base BASE [--milestones]`:
  - `python3 governance/checks/v3_checks.py freeze --base origin/item/P-005 --root .` gives `NOTE: 1 spec(s) frozen since the base ref checked for a plan review` and `OK: every spec frozen since the base ref has a PASS plan review at its freeze`.
  - With `--milestones`, the same output.
- **AC61** (the spec's own command): `census check: 185 lines, every file placed once`
- **The census's self-check** (its command, at the new path): it prints the same nine files as before the move. They are SD-F80 to SD-F82's files, which S-018 places:
  - `decisions/P-005/census-round3.md` to `census-round5.md`
  - `reviews/S-018/_census-round1.md` to `_census-round4.md` and `reviews/S-018/census.md`
  - `specs/S-018-census.md` on origin/item/P-005
