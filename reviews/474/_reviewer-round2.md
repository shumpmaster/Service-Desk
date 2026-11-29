Verdict: FAIL

The Reviewer's round 2 on PR #474 (R3), at d2dccedf, verbatim below. A fresh Reviewer, read-only, dispatched by the Chief of Staff in session session_01QBwHGLXS412hMNmKSFwwvb on 2026-11-29, given reviews/474/_reviewer-round1.md. What was done about each finding follows the return.

## The Reviewer's return

Verdict: FAIL

**Summary.** Findings A, C, D and E are now resolved or hold. The mechanics still hold at d2dccedf. Finding B is not resolved. GitHub's own `pr-body` check fails on the live body, because the "What this means for you" paragraph is 227 words and the limit is 150. The paragraph's first sentence, "Nothing failed.", is therefore false. This one finding blocks a PASS. Trimming the paragraph, and nothing else, makes the check pass.

**Checklist used.** `docs/archive/OPERATING_MODEL_v2.5.1.md` and L-0112 are still not in Service-Desk (`ls docs/archive/` gives "No such file or directory"). As in round 1, I used `/home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md:857-876` (Reviewer brief, items 1-7), together with AGENTS.md §1, §4 and §5.

## 1. Changed (by file)
Nothing. I made no edits, commits, clones or worktrees.
- I ran Python with `PYTHONDONTWRITEBYTECODE=1 -B`.
- I gave the PR payload to `pr-body` through process substitution (`<(...)`), so no file was written under /tmp or anywhere else.
- `git status --short | wc -l` gives 0.

## 2. Why
This is the R3 Reviewer's round 2 on PR #474, at head d2dccedf, against base origin/main 7c55211: an attempt to refute it.

## 3. Verified (command and output)

**Re-checks touched by d2dccedf.** d2dccedf changes only docs/IMPROVEMENT_REGISTER.md, docs/LEDGER.md (L-0059's decision line), the part-20 handoff and reviews/474/_reviewer-round1.md (`git show --stat d2dccedf`).
- `ledger_check.py check --base origin/main` gives `OK: docs/LEDGER.md has 55 well-formed entries; append-only since the base ref`. L-0059 was edited in place, but it is not on main, so append-only holds.
- `digest.py check` gives `OK: docs/DIGEST.md and 4 scope pack(s) match docs/LEDGER.md`, so the edit to L-0059 did not leave the digest stale.
- `surface_guard.py diff --range db65bf82..HEAD` gives `OK: 583 commit(s) … (143 merge(s) skipped, 191 exempt, 1 human)`. Over `origin/main..HEAD` it gives `OK: 449 commit(s) … 191 exempt, 0 human`.
- `surface_guard.py check` gives `OK: … 4305 file(s) each have exactly one owner`.
- `whois` gives `orchestrator` for reviews/474/_reviewer-round1.md and the part-20 handoff, so d2dccedf (authored by orchestrator) stays inside its surface.
- `check_all.sh . origin/main` exits 1. The only failing step is still `record_checks merges`, now `FAIL: 198 violation(s)` (197 in round 1). d2dccedf adds one more orchestrator commit without an `Item:` trailer on the branch's first-parent line, the same kind as the other 197. Every other step passes. I did not re-run the merge-ref simulation; round 1's reasoning covers this commit too.
- The checks are unchanged against the base: `git diff --quiet origin/main HEAD -- governance/checks/ governance/v3.toml .github/` gives "checks unchanged vs base".

**Item 1, finding A: resolved.**
- L-0059 now names both rules and quotes them exactly:
  - "Each needs its own ledger entry" (governance/SURFACES.md:122);
  - "Use this only for commits that predate the identity rules" (docs/playbooks/software.md:199).
- It says how this case differs from each: one entry covers every exempt commit, and these commits postdate the identity rules.
- It says neither rule is changed and that the next exemption keeps to them.
- The departure is within the owner's words in decisions/questions/P-005-combine-design.md:
  - Option (B) reads "Keep the history as it happened: the building side records **a ruling** that accepts the misnaming and lets this one pull request through". The owner answered "Go with your recs, and yes", which authorises one ruling exempting commits that postdate the rules.
  - For the removal commit, option (a) reads "Exempt the removal commit under the same ruling as the 190", and the owner answered "A".
- Minor, non-blocking:
  - software.md:199 also says "Each one needs its own ledger entry", but L-0059 attributes that rule to SURFACES.md only.
  - The PR paragraph mentions only the one-entry rule, not the "predate" rule.

**Item 2, finding B: FAIL (blocking).** I fetched the body over REST. GraphQL is blocked: `gh pr view` gives HTTP 403.
- `gh api repos/shumpmaster/Service-Desk/pulls/474 --jq '{draft,state,head:.head.sha,…}'` gives draft false, state open, head d2dccedf0a27…, base main, mergeable true.
- The body matches the text you supplied.
- `python3 -B governance/checks/governance_checks.py pr-body --event <(gh api …/pulls/474 --jq '{pull_request: .}')` gives:
  ```
  FAIL: pr-body: the 'What this means for you' paragraph has 227 words; it needs 15 to 150
  PR-body check FAILED (model S-020 AC7).
  exit 1
  ```
- `… --jq .body | awk 'NR==2' | wc -w` gives 227.
- GitHub agrees: `gh api …/commits/d2dccedf…/check-runs` gives `pr-body completed failure 2026-11-29T15:47:27Z`, then again at `15:47:45Z`. `build` and `governance` were `in_progress` when I looked.
- This is the only problem in the body. With the paragraph cut in memory to its first 140 words, the same check gives `OK: pr-body check passed`. The heading, the Milestone line, Context, Why, Tasks and the ending with no trailer-like lines all pass the check's form.
- "Nothing failed." breaks AGENTS.md §4, which says the paragraph starts with anything that failed. The pr-body check is red on GitHub, and it was red when the body was set (15:47:27).
- Each ticked task is done:
  - 395bc74b and 3b9a8447 are by chief-of-staff, so "committed as the Chief of Staff" holds.
  - L-0059 names both rules.
  - The handoff note is in place.
  - The other five tasks are as round 1 verified.
- Context bullet 2 ("191 violations on 190 commits") describes the moment before the removal commit, as L-0059 does. It is accurate for that moment but stale at head. Non-blocking.

**Item 3a, finding C: resolved.** The note sits at docs/handoff/2026-11-29-chief-of-staff-p005-20.md:5, just under the byline. It:
- cites decisions/questions/P-005-combine-design.md and L-0059;
- says the owner's round records are committed as `chief-of-staff`, which correctly covers only the round records, not the whole of line 62's commit rule;
- withdraws the start prompt's branch and its "touch no spec, status, governance or pipeline file" (line 66).

Non-blocking wording issue: "…committed as `chief-of-staff`, not `orchestrator`, as 'How the design work is done' below says" can be read as if that section says chief-of-staff. Better: "not `orchestrator` (which … below says)".

**Item 3b, finding D: resolved, numbers confirmed.** I ran the guard in memory with every L-0059 exemption removed (I monkeypatched `govlib.Surfaces.exempt_map` to drop lid "L-0059", then called `surface_guard.main()` with `diff --range db65bf82..HEAD`). It gives:
- `FAIL: 192 violation(s)`;
- 191 distinct commit ids, and only `c51e8b54bb0e` appears twice;
- 2 lines naming hd.png (c51e8b5 and 7efbca2);
- `grep -c " L-0059$" governance/SURFACES.md` gives 191.

So 192 violations from 191 commits: 190 round-record commits, c51e8b5 among them with two, plus the removal 7efbca2. With the exemptions, the guard gives OK with 191 exempt and no other violation. The register row is right.

**Item 4, finding E: the reason holds.**
- `whois` shows that docs/LEDGER.md, docs/IMPROVEMENT_REGISTER.md, docs/DIGEST.md, digest/p-005.md, the handoff and reviews/474/* are all `orchestrator`.
- Only governance/SURFACES.md and decisions/questions/* are `chief-of-staff`.
- One writer per path (AGENTS.md §1) means that committing those paths as `chief-of-staff` would fail the range guard.
- The tension with SURFACES.md:13 ("`orchestrator` is reserved for the Orchestrator script") is in how the map is designed, not in this PR. It has precedent (L-0058) and has been raised with the owner.

**Other checklist items.**
- Items 2 (test changes) and 4 (new dependencies or data flows): no src/ or tests/ file was touched.
- Item 5 (rulings): A is now acknowledged.
- Item 7 (surface): the guard passes, as above.

## 4. Undone (findings)
- **B, blocking.**
  - Cut the opening paragraph to 150 words or fewer.
  - Make it lead with the true failure state: the pr-body check is red until this edit, and the merge-commit-only check is red when run on the branch alone. "Nothing failed." must go.
  - Re-run the pr-body check on GitHub until it is green.
  - Consider saying that the ruling bends two written rules, not one, since the owner gives an R3 verdict on it.
- **Non-blocking.**
  - The handoff note's ambiguous "as … below says".
  - Context bullet 2's pre-removal count.
  - L-0059 attributes the one-entry rule only to SURFACES.md.

## 5. Needed outside my surface
- The body edit, by the PR's author.
- The owner's R3 verdict (governance/risk-paths.toml), recorded in reviews/474/.
- My verdict recorded verbatim in reviews/474/.

## 6. Open questions
1. After the body is fixed, can round 3 be limited to the body and the pr-body check run? No repository file needs to change for B.
2. Are the `build` and `governance` runs on d2dccedf green? They were in progress when I looked. The PR claims GitHub runs the desk's tests, so they should be confirmed before merge.
3. As before: should the Reviewer brief stop pointing at docs/archive/OPERATING_MODEL_v2.5.1.md and L-0112, which Service-Desk does not hold?

Relevant paths:
- /home/user/Service-Desk/docs/LEDGER.md (L-0059)
- /home/user/Service-Desk/governance/SURFACES.md:121-122
- /home/user/Service-Desk/docs/playbooks/software.md:199
- /home/user/Service-Desk/decisions/questions/P-005-combine-design.md
- /home/user/Service-Desk/docs/handoff/2026-11-29-chief-of-staff-p005-20.md:5
- /home/user/Service-Desk/docs/IMPROVEMENT_REGISTER.md (2026-11-29 row)
- /home/user/Service-Desk/reviews/474/_reviewer-round1.md
- /home/user/Service-Desk/.github/workflows/pr-body.yml
- /home/user/Service-Desk/governance/checks/governance_checks.py (PR_LEAD_WORDS)

## What was done
- B: the opening paragraph cut to 139 words. It now leads with what is red: the form check until this edit, the governance check until both verdicts are recorded, and the one check that fails on the branch alone. It says the ruling bends two written rules. Checked with `governance_checks.py pr-body` on the new body before it was set.
- Non-blocking: the handoff note now reads "not as `orchestrator` (which … below says)"; Context bullet 2 gives the count at head (192 violations from 191 commits); L-0059 attributes the one-entry rule to both files.
- Open question 2: on d2dccedf, `build` passed and `governance` failed only on `review_check pr 474`, the missing reviews/474/owner.md and reviews/474/reviewer.md; every other step passed, `record_checks merges` included.
