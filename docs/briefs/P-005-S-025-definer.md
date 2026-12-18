# Brief: Definer, S-025 (P-005, M7): the project page's reads

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Owner's answer to the piece 10 stop card, verbatim: "Short spec, then finish (Recommended)" (card questions/P-005-piece10-stop.md, #548; the answer record will land as decisions/questions/P-005-piece10-stop.md).

Write specs/S-025.md on `build/definer/S-025`, branched from origin/item/P-005 (1ba2efd9), in the worktree /tmp/claude-0/s/314175813734/scratchpad/wt-definer. It extends S-020 (and S-023 where its reads are concerned), supersedes none, milestone M7, status draft. Keep every meaning of S-020, S-022, S-023 and S-024 that the page does not need changed; where S-020:553 must be read more narrowly or sized, say exactly which words and why, for the owner's freeze.

Read whole, in /home/user/Service-Desk: the three rounds' briefs (docs/briefs/P-005-S-020-builder-page.md, -page-2.md, -page-3.md), and the six review verdicts (reviews/S-020-pieces/_reviewer-page-round1.md to -round3.md and _design-page-round1.md to -round3.md). You may read the Builder's code on build/builder/S-020-page (225de94f) to learn what exists; do not read the Builder's returns (docs/reports/).

Settle, each as a criterion with a check that can be locked:
1. **Dating a record file.** How the page gets the commit that added each record file (decisions, reviews, stop cards, handovers, research, the ledger, the dispatch log) within budget, or what it draws until it has it. Today Service-Desk has about 1,550 such files. "Checking" for good and an undated row next to Now are both ruled out.
2. **Branches the read cannot place.** A rule that does not depend on how long the history is (for example GitHub's compare of a branch against main, or the pull requests already read), and what a branch the read still cannot place counts as. The 5,000-commit cap must not turn into "Checking" for good.
3. **Keeping reads on the device.** Which page reads a device keeps between openings (S-023 Risks, AC38), how they are refreshed, so that only a device's first open costs the first-open figures.
4. **Drawing only what is shown.** How much the page reads and builds before its first draw, so a mid-range phone draws within a stated time; no full rebuild every minute.
5. **Unread parts on the page while records land.** A milestone never says "Not begun · No events yet" or renumbers while its records are unread; one "Checking" line per screen.
6. **The request budget.** First open, later openings and a push to main while the page is shown, in calls and GitHub requests, measured against S-020:553.
7. **Carried open questions,** each answered or named as open: open sessions not placed in a project (AC49 vs AC51); the Design reviewer's three piece 9 questions (the state before 4 minutes on a first open; "Live · as of" counting an unfinished read; the can't-read block's time); a plan with no event in a phase yet (the pill naming the plan's first phase).

Name every record you cite with its sha or path, checked against git today. Add no screen, word or colour beyond what these need, and name any you add.

Commit as definer (`git -c user.name=definer -c user.email=definer@agents.invalid commit`), trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025`, `Spec: S-025`, `Outcome: <one plain sentence>`. Run `python3 governance/checks/spec_check.py facts` and `status` on your spec before you return. Push the branch. Return `## Outcome` first, then what each part says in plain English, and open questions.
