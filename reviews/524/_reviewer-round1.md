Verdict: FAIL
Outcome: The settings change is correct and fixes the refusal: both bundles now fit and nothing the spec cites is lost. But the pull request body fails the repository's own pr-body check, and the ruling record's line 2 does not have the form the brief asks for.

Reviewed head da40c768 (origin/claude/chief-of-staff-p005-shx328) against origin/main. I changed no repository files. Scratch output is in /tmp/claude-0/s/430313452615/scratchpad/rev524/. I built the source tree with `git archive origin/item/P-005` (207ce85e) rather than a git worktree, so nothing under .git was touched. The pack step uses no git, so the result is the same.

## Blocking findings

**B1. The PR body fails `governance_checks.py pr-body` (model S-020 AC7). (Brief item 5, and the caller's rule on the "What this means for you" paragraph.)**
- The GitHub check `pr-body` on da40c768 concluded `failure` (run 47658746874).
- I re-ran it locally on the current body (updated 14:05:19Z, not a draft) and got the same result:
  - `FAIL: pr-body: the 'What this means for you' paragraph has 176 words; it needs 15 to 150`
  - `... a task is neither ticked nor says why it was not done: "- [ ] The Reviewer's verdict recorded (added: an R3 change needs it)"`
  - The same failure for `"- [ ] The owner's verdict (added: an R3 change needs it)"`.
- Fix:
  - Cut the paragraph to 150 words or fewer.
  - End each unticked task with ` (not done: <reason>)` after the `(added: …)` part (governance/checks/governance_checks.py:88-93, 773, 828).
- The paragraph does open the body, and what it says is true apart from the size figures (see N1).

**B2. The record's line 2 does not have the form the brief names.** File: decisions/questions/P-005-build-packs.md:2 (brief item 4).
- Line 2 is empty.
- The form record_checks.py defines is `PROXY_RE` or `RECORDED_RE` (governance/checks/record_checks.py:85-87): `Proxy: done at the owner's request …` or `Recorded: the owner's own answer …`. governance/checks/asks_merge.py:216 also requires it on a closing record.
- The sister record for the same fault uses that form: decisions/questions/P-005-gate-critic-pack.md:2 reads `Recorded: the owner's own answer, …`.
- No check fails on this today. `record_checks decisions` covers only gate cards and profile approvals, and an R3 change is not merged through asks-merge. I still count it as blocking because the brief requires it explicitly and it is the line that says whose answer this is.
- Fix: one line, for example `Recorded: the owner's own answer (the owner answered in the session by the question tool, 6 December 2026, quoted verbatim below)`.

## Item 1: the change does what the ruling says and no more (PASS)

- Only three things changed in governance/PACKS.toml: the `may_read` of `[roles.critic]` (lines 45-50), `[roles.builder]` (89-95) and `[roles.design-reviewer]` (142-146).
  - All three use the design list copied from `[roles.critic-gate]` (lines 118-119), plus `docs/design/mockups/TIMELINE-CURRENT.md` and `docs/design/mockups/build-v56/**`.
  - I parsed both versions of the file with tomllib. Every other key and every other role is identical.
  - governance/RUNNER.toml is not in the diff.
- I applied `govlib.glob_to_regex` (where `*` never crosses `/`) to every file on origin/item/P-005 and on origin/main. Results:
  - Each role loses exactly 1,319 files and gains none: docs/design/builds (238 png), docs/design/mockups (1,052 files: mockup versions other than v56, options-*, board, desk-v2 and the old timeline-v*-craft.html pages), and docs/design/references (29 png, jpg or html files, including trial-view/).
  - Every `.md` file in references/ stays in. TIMELINE-CURRENT.md is the only `.md` file at the top of mockups/.
- `git ls-tree -d` on both refs shows 14 folders under docs/: audit, briefs, checkpoints, design, gates, handoff, handover, playbooks, projects, reports, research, sprints, users, workflows. The Builder's list names all 13 besides design, plus `docs/*` for the top-level files. No other folder drops out.

## Item 2: it fixes the refusal (PASS)

I ran `session_runner.py pack` on the exported item/P-005 tree with this PACKS.toml and `--config <tree>/governance`. The stand-in models were standin-critic, standin-builder, standin-definer, standin-checkauthor and standin-reviewer.

| Bundle | Entry | Exit | Files | Bytes (what the cap counts) | `du` on disk |
|---|---|---|---|---|---|
| Critic | stage 4, checks-to-critic | 0 | 1,205 | 37,619,556 | 40M |
| Builder | stage 5, checks-pass | 0 | 1,813 | 46,640,287 | 51M |

- The file counts match the record exactly.
- `pack` itself does not apply the total cap. The refusal comes from `orchestrator_git.make_tar` (governance/checks/orchestrator_git.py:870). With RUNNER.toml's `[limits]`:
  - both new bundles were accepted;
  - bundles built from origin/main's PACKS.toml (230.5 MB and 239.6 MB) were refused with `the folder is over the total cap of 134217728 bytes`, the same message as the logged refusal.

## Item 3: nothing needed is lost (PASS)

- specs/S-019.md on item/P-005 cites 27 paths under docs/design/. Every cited file is in both new bundles, including library/design-system.json, references/README.md, build-v56/README.md, v56.py and source/freeze.js.
- The one exception is docs/design/mockups/timeline-v56-craft.html (1,158,308 bytes, over `file_bytes`). It was also missing from the bundles built with origin/main's settings.
- The one `docs/design/**` in the spec (line 1111) is a census line, not a file the build needs.
- Comparing old and new bundles: the only files lost are under docs/design (1,309 per role).
- Searching governance/checks/ and tests/ for `docs/design/**` or `docs/**` finds nothing that pins these roles' packs. The only hits are R0 lists in risk-paths.toml test fixtures.

## Item 4: the record is faithful (partly; see B2)

- The owner's words "A, narrow (Recommended)" are quoted.
- The "Put as" text agrees with questions/P-005-build-packs.md: the same options, A recommended.
- The reading matches the diff, and it says plainly that "the frozen v56 mockup" was not exact because the page is over `file_bytes` (record line 13).
- The PR deletes questions/P-005-build-packs.md.
- I cannot check from the repository that the chat wording was exactly as quoted (see open questions).

## Item 5: the body (FAIL; see B1)

- Both ticked tasks are in the diff.
- The Context figures hold: docs/design is 208,560,587 bytes (204M), the refusal is on dispatch-log/2026-12.jsonl line 23 at 13:56:50Z, reviews/517/reviewer.md is a PASS, and the v56 page size is as stated.

## Item 6: checks (PASS, as the brief expects)

- `bash governance/checks/check_all.sh . origin/main`: every step passes except `record_checks merges`. Its only violation is `commit da40c768f4c5 by orchestrator (no Item: trailer) changes docs/briefs/P-005-PR524-reviewer.md`, which is the brief's own commit, the case the brief anticipates.
- The GitHub `governance` run for da40c768 (run 47658746839) was still in progress when I checked, so I could not confirm it passes there.
- `review_check.py pr 524 --base origin/main`: R3 (governance/PACKS.toml). The only failures are the missing reviews/524/owner.md and reviews/524/reviewer.md.

## Non-blocking findings

- **N1.** The "40 MB" and "51 MB" in the body and in decisions/questions/P-005-build-packs.md:14 are `du` disk-usage sizes. The bytes the cap counts are 37.6 MB and 46.6 MB. Both are well under the cap, so no conclusion changes. The body also compares these against "235 MB" and "242 MB", which were measured differently.
- **N2.** The body says "no helper has ever had it" about the v56 page. That holds for the pipeline's bundles. A design reviewer launched by a session reads the repository directly, not a bundle. The record's wording, "never been in any helper's bundle", is the accurate one.
- **N3.** The dropped "mockup versions" also include the non-timeline mockups (board, desk-v2, other-screens.html, colour-swatches.html and others). This is within "the other mockup versions", and S-019 cites none of them.
- **N4.** The diff also adds docs/briefs/P-005-PR524-reviewer.md, which is not listed as a task. That is normal for a reviewer brief.

## Open questions

1. The owner's chat answer ("A, narrow (Recommended)") and the "Put as" text are recorded only in the record itself. I cannot verify them from the repository.
2. The launch instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12, but that file does not exist in /home/user/Service-Desk. I followed docs/briefs/P-005-PR524-reviewer.md instead.
3. The GitHub `governance` and `build` runs for da40c768 had not finished when I checked.
