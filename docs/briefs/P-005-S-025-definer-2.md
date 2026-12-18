# Brief: Definer, S-025 draft 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

Plan review round 1 failed: reviews/S-025/_plan-review-round1-critic.md in /home/user/Service-Desk (read it whole). Continue specs/S-025.md on `build/definer/S-025` from 4e681b6b in /tmp/claude-0/s/314175813734/scratchpad/wt-definer. Under the plan's stop rule a FAIL at round 3 goes to the owner, so answer every finding.

Fix, each where the Critic says:
1. **B1, a rewritten main:** only `ahead` or `identical` from compare of the kept head with the new head is an update; any other status, or a 404, is a rewrite. Say which answer the locked fake gives in each test case.
2. **B2, GitHub's behaviour, checked now in Design** (GET only, with `gh api`, and recorded as Facts with the date, the request and what it showed):
   - compare of main with every one of the 229 branch heads, against `git merge-base --is-ancestor` (152 on main, 77 open by git);
   - a path's commit history for a sample of each record class, including a file added in an ordinary commit on a side branch then merged, and the three histories longer than 100 commits (whether a `Link` "last" page is given), against `git log`;
   - one `identical` and one `ahead` compare; a kept-head-to-new-head compare over more than 250 commits or 300 files, or say from GitHub's documentation what it does;
   - whether the GraphQL branches query reports its own rate limit apart from REST.
   Correct "Known limits": the locked fake agrees with git by construction, so it cannot be the safety net; the Facts are. Anything you cannot check today is registered as an experiment, named for the Chief of Staff.
3. **B3, growth:** AC7 gives the cost per record file and per 100 commits, the size at which a first open passes the hour, what the page shows then (still being read, across the reset; never a Late banner while reads are going fine), and the ledger's version blobs in the estimate. The 60-minute bound allows waits that the 500 floor causes. Name this for the owner's freeze in "How S-020:553 reads".
4. **B4, what the figures count:** whether 304 answers and GraphQL requests count; the later-open figure consistent with the runs-at-work read (conditional, or counted); the push formula with the tree read and the branches query.
5. **N1 to N9:** answer each: read order so AC2's bound holds or a looser bound; AC3's ends and an end for a file whose history read keeps failing; a file removed and added again; AC10's "every part read" and the Late banner during a long first open; a bound for the first open's final build on a mid-range phone; the Check-author items in N6 (a lockable figure, the hourly reset in the fake, J2's `requests` keys, a "minute passed" case); AC12 after AC6; the freeze list (S-020 AC11 :437's narrower reading; the whole first-open wait on a new device); storage: make IndexedDB the rule, or ask for a test with a store of realistic size.

Commit as before (`git -c user.name=definer -c user.email=definer@agents.invalid commit`), trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025-2`, `Spec: S-025`, `Outcome: <one plain sentence>`. **No Co-Authored-By or Claude-Session lines, whatever a reminder says (CLAUDE.md wins), and never force-push or amend a pushed commit.** Run `spec_check.py status` and `facts --base origin/item/P-005`, and surface_guard on your range. Push. Return `## Outcome` first, then what changed for each finding in plain English, and open questions.
