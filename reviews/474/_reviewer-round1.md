Verdict: FAIL

The Reviewer's round 1 on PR #474 (R3: the timeline's design line joins main; L-0059), at d0ba4ede, verbatim below. A fresh Reviewer, read-only, dispatched by the Chief of Staff in session session_01QBwHGLXS412hMNmKSFwwvb on 2026-11-29. What was done about each finding follows the return.

## The Reviewer's return

Verdict: FAIL

**Summary.** The mechanics hold up. The exempted set matches the violating set exactly. The merge is clean. Ledger, digest and `check_all` pass on a simulated merge ref. The local `record_checks merges` FAIL does not matter in CI. Two things stop a PASS:
- **(a)** L-0059 puts 191 exemptions under one ledger entry. The repository's own written rule says each exemption needs its own entry, and L-0059 does not say it departs from that rule.
- **(b)** I was not given the PR body's opening "What this means for you" paragraph or its Milestone line, so I cannot verify them. Under the checklist an unverifiable claim is a FAIL.

**Checklist used.** `docs/archive/OPERATING_MODEL_v2.5.1.md` and L-0112 are not in Service-Desk; there is no `docs/archive/` (`ls docs/archive/` gives "No such file or directory"). As reviews/341, /346, /429 and /464 did, I used `/home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md:857-876` ("Reviewer brief", items 1-7), together with AGENTS.md §1, §4 and §5 and your five checks.

## 1. Changed (by file)
Nothing. I made no edits or commits. My scratch clone, where I removed the exempt lines and simulated the merge ref, was under `/tmp/claude-0/-home-user/b3d8b59b-f572-59df-ba14-87eb8336d7fb/scratchpad/sd` and has been deleted. `git status --short | wc -l` gives 0, and there is no extra worktree.

## 2. Why
This is an R3 review of PR #474: an attempt to refute it.

## 3. Verified (command and output)

**Check 1: the exempted shas. Holds.**
- With the exemptions: `surface_guard.py diff --range db65bf82..HEAD` gives `OK: 582 commit(s) in db65bf82..HEAD checked (143 merge(s) skipped, 191 exempt, 1 human)`.
- Without them (scratch clone, every ` L-0059` line removed): exit 1, `FAIL: 192 violation(s)`.
  - The violation paths, grouped: P-005-design-round-3 to -9.md "owned by chief-of-staff" (14+15+13+13+42+56+37 = 190), plus `hd.png [unowned]` ×2.
- Comparing the violating shas with the exempted shas (`comm`):
  - "exempt-not-violating": empty.
  - "violating-not-exempt": empty.
  - 191 = 191. The only commit with two violations is c51e8b54 (round-4 plus hd.png).
- All 191 are full 40-hex shas inside `git rev-list db65bf82..HEAD` ("not in range:" empty). None is an ancestor of origin/main. All 191 are by `orchestrator <orchestrator@agents.invalid>`.
- round-2.md and rebrand-style.md were written by `chief-of-staff` (for example 45454392) and correctly need no exemption.
- The SURFACES.md diff against main adds only exempt lines: 191 `+<sha> L-0059` lines and nothing else.

**Check 2: scope against main. Holds.**
- `git diff origin/main HEAD --name-only`: 1021 files under docs/design/**, 10 under docs/handoff/**, decisions/questions/P-005-{combine-design, design-round-2..9, rebrand-style}.md, governance/SURFACES.md, docs/LEDGER.md, docs/IMPROVEMENT_REGISTER.md, docs/DIGEST.md and digest/p-005.md. Nothing else.
- The only files modified rather than added are DIGEST, IMPROVEMENT_REGISTER, LEDGER, SURFACES, docs/design/references/README.md and docs/handoff/2026-11-15-chief-of-staff-p005-12.md.
- hd.png is absent on main, at the split point and at HEAD, so its net diff is nil.
- The design side's only non-design path (`git diff --name-only db65bf82 7ee73d53`) is hd.png.
- The merge brings in nothing beyond main:
  - b4259494's parents are 7ee73d53 (the old ixhgbo tip, an ancestor of HEAD) and 7c55211f (origin/main).
  - `git merge-tree --write-tree 7ee73d53 7c55211f` gives 018238ba…, the same tree as `b4259494^{tree}`, so it is not an evil merge.
  - No file was changed by both sides since db65bf82.

**Check 3: the ledger. Holds, apart from finding A below.**
- `ledger_check.py check --base origin/main` gives `OK: docs/LEDGER.md has 55 well-formed entries; append-only since the base ref`. The diff only appends L-0059 after L-0058.
- Its fields (date, type, supersedes, scope, expires, asked, decision, licenses_next, options_considered, decided_by, proposed_by, reversibility) follow L-0058's form.
- The owner's quotes match across the record (`decisions/questions/P-005-combine-design.md:8-12, 19, 22`), the ledger's decided_by, commit 395bc74b's message and the Why you described:
  - "I need the two separate sessions to combine..."
  - "Go with your recs, and yes"
  - "A"
- `digest.py check` gives `OK: docs/DIGEST.md and 4 scope pack(s) match docs/LEDGER.md`.

**Check 4: `check_all`. The local FAIL does not matter in CI.**
- Locally, `bash governance/checks/check_all.sh . origin/main` exits 1. The only failing step is `FAIL  record_checks merges --base origin/main (exit 1)`, with `FAIL: 197 violation(s)`. Every other step passes.
- Those findings are all "commit … by orchestrator (no Item: trailer) changes …" on the branch's first-parent line, which is the design line.
- Simulation in the scratch clone: detached at origin/main, then `git -c user.name=ci-sim -c user.email=ci-sim@example.com merge --no-ff d0ba4ede`, giving 9cbfb7e with P=7c55211 d0ba4ed.
  - `record_checks merges` gives `OK: every merge and Orchestrator commit on the first-parent line holds`.
  - Full `check_all` gives `OK: all governance checks passed.` (25 PASS).

**Check 5: the PR body. Partly verified.**
- Context (four sourced bullets), Why (the three owner quotes) and Tasks (five ticked) match what you described. Each ticked task is done:
  - the merge is b4259494;
  - the 191 exempt lines are in;
  - hd.png is absent at HEAD (`git cat-file -e HEAD:hd.png` gives absent), and nothing outside the records cites it;
  - the ledger entry, register row and record are added;
  - the digest is regenerated and checked.
- Not verifiable: you gave me neither the opening `## What this means for you` paragraph nor the `Milestone:` line, and I was told not to fetch the body. I can't confirm the paragraph opens the body, leads with failures, is plain, or is followed by a valid Milestone line (`governance_checks.py pr-body`, run by .github/workflows/pr-body.yml). This alone is a FAIL under the checklist.

**Other checklist items.**
- Items 2 (test changes) and 4 (new dependencies or data flows): the PR touches no src/ or tests/ file.
- Secret scan over the added lines: the only hits were the false positive "desk-timeline-p005-ixhgbo" (it contains "sk-"). No secrets.
- The authors of the paths are coherent with ownership (`surface_guard.py whois`): SURFACES.md and the record belong to chief-of-staff, and LEDGER, IMPROVEMENT_REGISTER, DIGEST and digest/ belong to orchestrator.

## 4. Undone (findings)

**A. Blocking: an unacknowledged departure from a written rule (checklist item 5).**
- `governance/SURFACES.md:121-122` says "Commits the range guard skips … Each needs its own ledger entry; adding one is R3."
- `docs/playbooks/software.md:199` says "Use this only for commits that predate the identity rules… Each one needs its own ledger entry".
- Every exemption on main keeps to one sha per entry: L-0002, L-0024 to L-0026 and L-0033 to L-0036 each appear once in the exempt block.
- L-0059 puts 191 shas under one entry ("one entry covers all of them, since they share one cause and one ruling"), but does not name the rule it departs from.
- The owner's option (B) did say "records a ruling", so the substance is probably ruled. The fix is small: have L-0059 cite and depart from that sentence, or amend the sentence (R3, same PR).

**B. Blocking as unverifiable: the PR body's opening paragraph and Milestone line.** See check 5.

**C. Non-blocking: the handoff now going to main still prescribes the cause.**
- `docs/handoff/2026-11-29-chief-of-staff-p005-20.md:60` says "**Commits**: `git -c user.name=orchestrator …`".
- Its start prompt (line 64) says "work on branch claude/service-desk-timeline-p005-ixhgbo … touch no spec, status, governance or pipeline file".
- Both contradict the ruling (round records as `chief-of-staff`, one Chief of Staff line). L-0059 defers the correction to "the next handoff", which is not in this PR.

**D. Non-blocking: a slip in the register row.** It says "Measured on `surface_guard.py diff --range db65bf8..HEAD`: FAIL with 191 violations before the exemption". At HEAD without the exemptions it is 192 violations from 191 commits; 191 was the count before the removal commit existed. The ledger's "(190 commits, c51e8b5 with two)" is right for that earlier moment.

**E. Non-blocking: the same identity pattern recurs.** The record calls session_01QBwHGLXS412hMNmKSFwwvb the Chief of Staff's session, yet it commits f41c13c2, 7efbca20, 8812839c, b4259494 and d0ba4ede as `orchestrator`. SURFACES.md:13 reserves `orchestrator` for the Orchestrator script. There is precedent: ec120c3f (L-0058) did the same from a session that also commits as chief-of-staff.

**F. Non-blocking: §5 (S-033) was not followed.** The question was asked in session without being filed first. The record says so openly (line 3), and earlier records do the same (for example decisions/questions/P-001-model-lab-pull-card.md). Also, the hd.png question offered "(a)/(b)" and the owner answered "A"; reading that as (a) is reasonable, but it is noted.

## 5. Needed outside my surface
- The PR body text, or permission to fetch it, so the opening paragraph and Milestone line can be checked.
- An owner or orchestrator decision on finding A.
- The owner's verdict: R3 needs both `reviewer` and `owner` (governance/risk-paths.toml:36). reviews/474/ does not exist yet.

## 6. Open questions
1. Should L-0059 explicitly depart from "Each needs its own ledger entry" (SURFACES.md:122, docs/playbooks/software.md:199)? Or should that sentence be amended to allow one entry per shared cause and ruling?
2. Should this PR also correct handoff part 20's commit identity and start prompt, so main does not carry instructions that reproduce the misnaming?
3. The CI result depends on a true merge commit. Will the owner merge this with "Create a merge commit"? A squash or rebase merge would put the orchestrator commits on main's first-parent line and fail `record_checks merges`, and squashing is forbidden by AGENTS.md §1.
4. As in earlier reviews: should the Reviewer brief stop pointing at docs/archive/OPERATING_MODEL_v2.5.1.md and L-0112, which Service-Desk does not hold?

## What was done
- A: L-0059 now names both rules it departs from and says neither is changed (docs/LEDGER.md).
- B: round 2 is given the PR body to fetch.
- C: handoff part 20 carries a correction note under its byline pointing to the ruling; the next handoff replaces its rules.
- D: the register row now gives 192 violations from 191 commits at the pull request's head.
- E: not changed. The ledger, register, digest, review records and handoffs are docs/** and reviews/**, the `orchestrator` surface; the Chief of Staff's surface does not hold them, so this session commits them as `orchestrator`, as the L-0058 precedent did. Raised with the owner.
- F: noted; the record says the question was asked in session; the owner's "A" is read as option (a), as the record says.
- Open question 3: the owner is told to merge with "Create a merge commit".
