# PR #517, Reviewer round 1: the return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGNAn8wAK93LPD4yrVV), 6 December 2026. A fresh Reviewer, read-only, on the brief docs/briefs/P-005-PR517-reviewer.md, at head dbb3036c. FAIL on one blocking finding, the local `record_checks merges` result on the brief's commit. On GitHub's merge of the pull request the same check passes (governance run, job 145923287451: only `review_check pr 517` fails, for the two verdicts not yet given), as part 41's handoff says of every orchestrator commit on a records branch. The three findings that do not block are fixed in the next commit. Its return follows unchanged, its verdict marker set in a line so that this file carries none of its own.*

---

> (the return's first line was the FAIL verdict marker)
Outcome: The PACKS.toml change is right and fixes the refusal, but the full governance check suite fails on this branch because the brief commit is authored as `orchestrator`, so the PR can't pass as it stands.

I made no changes to any file. The commands and their output are below. I fetched origin first; the PR head is dbb3036c and item/P-005 is at f3f51e69.

**Findings**

1. **BLOCKING: check 6, the suite fails.** `bash governance/checks/check_all.sh . origin/main` exits 1. Every check passes except `record_checks merges`, which says: "commit dbb3036c1159 by orchestrator (no Item: trailer) changes docs/briefs/P-005-PR517-reviewer.md, outside status/**, dispatch-log/** and queue/**".
   - The rule is at /home/user/Service-Desk/governance/checks/record_checks.py:549-559.
   - Line 3 of the brief says the Chief of Staff wrote it, but the commit is authored `orchestrator <orchestrator@agents.invalid>`. The other commit, b0ca516d, is correctly authored `chief-of-staff`.
   - Fix: re-commit the brief as `chief-of-staff`, or drop it from the PR branch.

2. **Not blocking: the file count in the record and the body is overstated.** /home/user/Service-Desk/decisions/questions/P-005-gate-critic-pack.md:15 and the PR body's Context section both say 1,648 files.
   - 1,648 is the raw pattern match. The real pack loop drops 25 Chief of Staff `*-notes.md` files by name (/home/user/Service-Desk/governance/checks/session_runner.py:851-852).
   - My count with the real exclusions is 1,623 files and 30,746,543 bytes (29.32 MiB). On the tree the pipeline actually builds (main's tip plus item/P-005's own changes, `build_tree` in orchestrator_git.py:628), it is 1,627 files and 29.36 MiB, plus BRIEF.md and the agent file. No file is over 1 MiB.
   - "About 29 MiB" holds, and the bundle is far under 128 MiB. Only the file count is off.

3. **Not blocking: "text records only" is not quite true either way.** It appears at /home/user/Service-Desk/governance/PACKS.toml:103, decisions/questions/P-005-gate-critic-pack.md:1, and the body's opening paragraph.
   - The kept folders hold 5 PNGs (4 in audits/constants-2026-11-15/img/, 1 in library/source/).
   - The dropped folder `docs/design/references/` holds 16 small owner text records, about 50 KB: owner requests, answers and comments-2026-10.md. Your option A only said "reference pictures" would be left out.
   - Both earlier design-gate cases cite `docs/design/references/comments-2026-10.md:31-32` for the standard phase visual: docs/gates/P-005/design-gate-1-case.md:14 and docs/gates/P-003/design-gate-2-case.md:13. Future cases can no longer cite it, because the citable set is derived from PACKS.toml (v3_checks.py:3095 `citable_paths`, 3256, 3325).
   - The current Build case is not affected, and old cases are not re-checked (`changed_cases`, v3_checks.py:3471).

4. **Not blocking: the "Put as" text is narrower than the change.** decisions/questions/P-005-gate-critic-pack.md:9 names the element library, card map, agreed screens and audits. The change also keeps the folder's top-level files and `requests/`, about 0.3 MiB, which the "Read as" section (line 14) does say. The body's list leaves out "requests". These are small additions in line with "the useful parts", and you decide on them with your own verdict.

**Evidence per brief item**

1. **Scope: passes.** PACKS.toml has the only config change, and it is in `[roles.critic-gate]` may_read (lines 102-106). `docs/design/**` is replaced by `docs/design/*`, `library/**`, `cards/**`, `screens/**`, `audits/**` and `requests/**`.
   - In `glob_to_regex` (govlib.py:297), `*` never crosses `/`, so `docs/design/*` matches only the 15 top-level .md files.
   - RUNNER.toml is unchanged. Nothing else in the diff touches governance/.

2. **The refusal: fixed.** Run with the old patterns, the bundle on item/P-005 is 213.47 MiB, with 188.25 MiB of it in the design folder. Run with the new ones, it is about 29.3 MiB, with 4.10 MiB in the design folder.
   - Both prior runs refused with "over the total cap of 134217728 bytes" (runs 47587767303 and 47592865031, prepare step), so "twice" in the body is true.
   - The limit is read from the default tip's RUNNER.toml (orchestrator_git.py:1686-1690). `make_tar` (853-870) checks the total, and the pack loop skips files over 1 MiB rather than refusing.
   - The pack's PACKS.toml comes from the built tree's governance/, which is main once this merges, because no `--config` is passed. The real build does not differ in a way that matters.

3. **Nothing the gate needs is lost.** docs/gates/P-005/build-gate-1-case.md is on main, not on item/P-005; it reaches the pack through main.
   - The case cites 16 records, all under decisions/, reviews/S-019/, specs/, status/, dispatch-log/ and docs/projects/. None is in docs/design, and it has no images.
   - _GATE.md:12's Build-gate standard visual uses the agreed screens, and `screens/` is kept.
   - A caption could cite a dropped design folder (v3_checks.py:3317), but the gates check would now flag it because the citable set follows PACKS.toml. It doesn't matter for this gate.
   - No check or test pins `docs/design/**` (`grep -rF` over governance/checks/ and tests/ found nothing).

4. **The record: passes**, apart from finding 2.
   - "Go with A for sure" appears verbatim at line 11.
   - The "Read as" text matches the diff.
   - Line 2 matches `RECORDED_RE` (record_checks.py:87); I tested it.

5. **The body: passes**, apart from findings 2-4.
   - It opens with a plain "What this means for you" paragraph.
   - Both ticked tasks are in the diff.
   - The Context claims check out: 188 MB in the design folder, the refusal text, and P-003-critic-pack-cap.md raising the limit from 20 MB to 128 MB.

6. **Checks.** check_all fails, as in finding 1. `review_check.py pr 517 --base origin/main` (it needs `--base`) fails only because reviews/517/owner.md and reviews/517/reviewer.md are missing (R3), which is what the brief expects.

**Open questions**
- Should the gate Critic's read also include `docs/design/references/*.md`? It is about 50 KB of the owner's own words, and earlier gate cases cited it. That would go beyond the ruling as put, so it is your decision.
- Should the record and body be corrected to 1,623 files (1,625 counting BRIEF.md and the agent file), and lose the "text records only" wording?

Files:
- /home/user/Service-Desk/governance/PACKS.toml
- /home/user/Service-Desk/decisions/questions/P-005-gate-critic-pack.md
- /home/user/Service-Desk/docs/briefs/P-005-PR517-reviewer.md
- /home/user/Service-Desk/governance/checks/record_checks.py
- /tmp/claude-0/s/798865696354/scratchpad/check_all.txt (full suite output)
- /tmp/claude-0/s/798865696354/scratchpad/count.py (the bundle count script)
