# Brief: fresh Critics review S-018's locked checks, round 1, in three parts (P-005)

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026, for three fresh Critics side by side, one per part (.claude/agents/critic.md; governance/BRIEFS.toml `checks-to-critic`: "Check that the locked checks for specs/{spec}.md are sound and would catch a broken build."). Read-only. Return your verdict text for the Orchestrator to record verbatim in reviews/S-018/_critic-checks.md, then the six-part contract (AGENTS.md §2). Open with a plain-English paragraph for the owner. Write the verdict marker only at the start of its own line, `Verdict: PASS` or `Verdict: FAIL`, then `Outcome: <one plain sentence: why it passed or failed>` on the next line; never write the marker anywhere else, not even quoted.*

## What you review
The locked checks for specs/S-018.md (frozen), written by the Check author before any build, in /home/user/wt-review-S018 (a checkout of the review branch with src/, docs/handover/, docs/reports/, docs/briefs/ and tests/desk/ left out; the commit is named in your dispatch): tests/acceptance/S-018/ (README.md, d2-README.md, d3-README.md, the `*.test.mjs` files, the helpers, cases/) and checks/S-018/ (the rubrics). The checks run against an adapter the Builder will supply (tests/desk/S-018/adapter.mjs), which does not exist yet. The Chief of Staff's run of the whole set, with no adapter, is the check log at the path named in your dispatch (data): every failure but the ones it names says "does not exist yet".

Your part, by the spec's own criteria and joins:
- **Part 1 (the event record and M6):** AC1 to AC8, AC46, AC61; J1 (and its rows and census tests), J2, J8, J11, J16; the shared helpers (s018-lib.mjs), the adapter contract (README.md) and checks/S-018/review-rubric.md.
- **Part 2 (the timeline, D2; M7):** AC9 to AC17, AC47 to AC56; J3, J7, J13, J14, J15, J17; the `d2-` files, cases/d2/, d2-README.md and review-rubric-d2.md.
- **Part 3 (what needs the owner, the widget, limits, after graduation):** AC18 to AC26, AC57 to AC60, AC37, AC38, AC39 to AC45; J4, J5, J6, J9, J10, J12; the `d3-` files, cases/d3*/, d3-README.md and review-rubric-d3.md.

## How to review (the full pass for your part)
1. **Every criterion and join of your part has a check**, and each check holds what its spec line says: not less (a build that breaks the line would pass), not more (a build that meets the spec would fail), and not another reading where the spec is plain. Read the spec line for each; do not rely on a README's summary of it.
2. **Not vacuous**: each assertion can fail. Look for a check that passes when the adapter returns nothing, an empty list, or a field it never checks; a loop over cases that may be empty; an "if listed" that lets an omission through where the spec requires the thing to be listed.
3. **Real-on-real joins** (D-046): each `join-test: S-018/J<n>` test runs real records on each side. Each case names its source (repository, path or object id, commit). Sample one case in five against its source (`git -C /home/user/<repo> show <commit>:<path>`, or the GitHub object) and check that what the case expects is what the spec makes of that record. A case marked `altered` or a sample built on real ids is acceptable only where its README says no real record exists, and the alteration changes only what it says.
4. **The adapter contract** (README.md, and the d2/d3 extensions): every input and output form ties to a join sheet line; the extensions add, never change; nothing in it decides a build choice the spec leaves to the Builder's reading of src/ (spec "A reading of src/").
5. **The rubric lines**: each says what is looked at and what fails it, against the library component the criterion names; a criterion checked only by rubric is one that needs a screen judgement.
6. **The open points** in the READMEs: for each, say whether the check's interim reading is faithful to the spec, and whether it is a spec gap for the owner (the Chief of Staff routes those), not a check fault.
7. **Privacy**: no personal e-mail address in any case file.

A finding is **blocking** if a check would pass a build that breaks its criterion or join, would fail a build that meets the spec, rests on an invented record where a real one exists, or contradicts a ruling. Otherwise non-blocking. Name each finding with your part's prefix (C1-, C2- or C3-) and a letter (C1-A, C1-B …), with file and line, the spec line, and the fix (for the Check author) or the question (for the Chief of Staff).

**Round count**: this is round 1 of the locked checks' review. At most three rounds; a third failed round goes back to the owner.

## Do not read
src/, docs/handover/, docs/reports/, docs/briefs/ (except this file), tests/desk/, any -notes.md file, and anything under /tmp except the check log your dispatch names.

## Round 2 (added by the Chief of Staff, 3 December 2026)
This is **round 2** of the locked checks' review, by a fresh Critic per part. Round 1 failed all three parts; its verdicts are recorded verbatim in reviews/S-018/_critic-checks.md in your checkout (your pack's feedback file). Do both:
1. **Round 1's findings for your part**: check each blocking and non-blocking finding is fixed, and that each fix holds as a class across your part, not only where the finding pointed.
2. **The full pass again** (items 1 to 7 above), afresh, on the whole of your part as it now stands, including what was added.
Part 2 now uses part 3's `waiting-list` kind and copies of part 3's cases (cases/d2/from-d3/); judge part 2's use of them, not part 3's own checks, which are still being fixed. A FAIL here is round 2; a third failed round goes back to the owner.

## Round 3, the last (added by the Chief of Staff, 3 December 2026)
This is **round 3**, the last the review allows, by a fresh Critic. Rounds 1 and 2 are recorded verbatim in reviews/S-018/_critic-checks.md in your checkout. Do as round 2 asks: check every earlier finding for your part is fixed as a class, then the full pass afresh. Hold blocking to the bar above, neither softer nor harder. A FAIL here goes to the owner with a stop card, so say plainly for each blocking finding what a broken or correct build would do, and whether its fix is small.

## Round 4, focused, by the owner's ruling (added by the Chief of Staff, 3 December 2026)
Round 3 failed parts 1 and 2 and passed part 3. The owner ruled (decisions/questions/P-005-s018-checks-stop.md; in your checkout if present, else as quoted here): "Fix, one focused review (Recommended)"; "Required in both parts (Recommended)"; "Allow altered cases (Recommended)". This round 4 is **focused**: a fresh Critic per part checks only that round 3's blocking findings for its part are fixed as a class, and that the fixes break nothing they touch. Part 1: C1-R (and C1-T if changed). Part 2: C2-AE, C2-AF, C2-AG (and any of C2-AH to C2-AK and C3-AG changed). Do not do the full pass again, and do not raise findings on lines the fixes did not touch.

**The owner's T11 reading, which both parts must hold, required, not just allowed:**
- a commit: its subject as `plain_title` and its `Outcome:` sentence as `outcome`, where its last paragraph carries both `Agent-Session:` and `Outcome:`;
- a pull request: its title as `plain_title` and its outcome sentence (AGENTS.md §4) as `outcome`, where its body carries its own `## Purpose` section;
- a verdict file: its `Outcome:` line after `Verdict:` as its review event's `outcome`; `plain_title` "not recorded";
- anything else: both "not recorded".
- The Chief of Staff's settlings: the form counts only on records made after the desk took it (L-0062, d4b8f1bd); a commit is matched by a sha of 7 characters or more.
Check that parts 1 and 2 give the same value on every record both read. A blocking finding here means a check that, after the fix, still passes a build that breaks the reading above or the finding's criterion, or fails one that meets it. A FAIL goes back to the owner.
- The settling made precise (Chief of Staff, after brief 1h): "made after the desk took the form" means made at or after 2026-12-01T02:20:43Z in Service-Desk, when ledger entry L-0062 was written (6fa6c955, in pull request #490, brought to main by d4b8f1bd); "made" is a commit's committer time, a pull request's created_at, or a verdict file's adding-commit time; records in other projects are "not recorded". So reviews/490/reviewer.md (added by ff94249b at 02:31Z) gives its outcome.

## Round 5, a line-only re-check, by the owner's second ruling (added by the Chief of Staff, 3 December 2026)
Round 4 (focused) failed parts 1 and 2 on faults in part 2's new lines: C1-V / C2-AL (the project matched only as "owner/repo"), C2-AM (a `Spec:` line on a commit's title line in an altered case), C2-AN (the "another project" check ran on a record without the form). The owner ruled (ruling-checks-stop-2.md): "Fix, re-check those lines (Recommended)". One fresh Critic checks **only** the lines these fixes changed: part 2's d2-t11.mjs, the T11 part of d2-j17-not-recorded.test.mjs, cases/d2/S018-D2-t11-forms.json and S018-D2-first-record-altered.json, and part 1's new cases/j1/S018-J1-other-project-forms.json with README open point 17; also the at-will changes C2-AO, C2-AP and C1-X in those files. Confirm each fault is fixed as a class, that parts 1 and 2 give the same plain_title and outcome on every record both read under the owner's reading (above), and that the changes break nothing they touch. Do not raise findings on untouched lines. A FAIL goes back to the owner.

## Round 6, a line-only re-check, by the owner's third ruling (added by the Chief of Staff, 3 December 2026)
After round 5 passed, a consistent stand-in desk writing each project by its short name ("Service-Desk") failed eight part 2 tests that took the project from the case file instead of from the desk. The owner ruled (ruling-checks-stop-3.md): "Fix the eight, re-check (Recommended)": the contract keeps the spec's "<repo>"; a desk may write "Service-Desk" or "shumpmaster/Service-Desk". One fresh Critic checks **only** the lines brief 2f changed: d2-lib.mjs's new helpers (repoName, sameRepo, deskProject, deskKey), and their use in d2-ac9-14-16-54-home.test.mjs, d2-j13-addresses.test.mjs, d2-j14-last-look.test.mjs, d2-j15-at-work.test.mjs, d2-j17-not-recorded.test.mjs, d2-j3-screens.test.mjs, plus d2-README D2-2. Confirm each test now accepts either form and still fails a desk that breaks its criterion, that no other d2 test compares a case file's project name against the desk's output, and that nothing touched is weakened. Do not raise findings on untouched lines. A FAIL goes back to the owner.
