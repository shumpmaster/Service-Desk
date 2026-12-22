## Outcome
S-025 draft 2 answers all four blocking findings and N1 to N9. I checked GitHub's behaviour against git today with live GET requests, and it agreed every time: 230 of 230 branch placements and 52 of 52 file histories. The one thing I could not check is the GraphQL limit, because this session's GraphQL requests are refused (HTTP 403). It is registered as experiment P-005-E3 for you to have run. The work is committed as 1cf34cc3 on `build/definer/S-025` (base 4e681b6b) and pushed. `spec_check.py status` OK, `facts --base origin/item/P-005` OK (no spec frozen in range, so it checked none), `surface_guard` diff on 4e681b6b..HEAD OK. The commit has the requested identity and trailers, and no Co-Authored-By or Claude-Session line.

Files:
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md (draft 2)
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/_S-025-github-checks.md (new: every request and answer behind the Facts, in an underscore file like _S-018-census.md)
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/experiments/P-005-E3.md (new, registered but not frozen; its `frozen:` line is unset)

## What changed for each finding
- **B1, a rewritten main:** AC4 now decides by the status of the kept-head-to-new-head compare. `ahead` is an update and `identical` means nothing changed. `behind`, `diverged`, a 404 or anything else means main was rewritten: the kept commits, places and adding commits are dropped, and parsed records are kept. All five answers were seen live. The locked checks get three rewrite cases, and each says what the fake answers: `diverged`, `behind` and 404. The fake works out the status from git ancestry.
- **B2, GitHub's behaviour, checked today:**
  - **Branches:** I compared all 230 heads (the 229 plus build/definer/S-025, pushed at 01:38) with `git merge-base --is-ancestor`. Git's 152 on main all came back `behind`. Git's 78 open came back as 77 `diverged` and 1 `ahead`. One request was reset by the proxy and answered correctly when asked again.
  - **File histories:** 52 record-file histories matched `git log` as whole lists, in order. The sample covers every class, 41 files added in an ordinary commit on a side branch and then merged, the one merge-added file, and the 3 histories over 100 commits. For those 3, GitHub gives a `Link` `rel="last"` page, and its last commit is git's oldest.
  - **Compares:** I sampled `identical` and `ahead` answers. Above 250 commits the compare returns 250 commits with no Link header unless `per_page` is set; with it, it pages, and lists files on page 1 only. Above 300 files it stops at 300.
  - **A 304** does not count against the hour.
  - **Known limits** now says the fake agrees with git by construction, so the live Facts are the safety net. The Reviewer repeats the live check in Build, and a difference is a stop.
- **Branches no longer use compares (follows from B2, answers N1):** the page reads main's whole commit list first, with no cap, and places every branch from it: 1 request per 100 commits instead of 1 per branch. The GitHub-to-git agreement found under B2 still backs this. The build's `BRANCH_PAGES_MAX = 3` cap also goes; Service-Desk has 230 branches against its 300.
- **B3, growth:** AC7 now gives the costs:
  - about 2 requests per record file, 1 per 100 commits, 1 per 100 branches, and 1 per ledger version (those versions are now in the estimate);
  - about one extra read cycle per 75 record files.
  
  The new estimate is about 4,150 requests, 260 calls and 40 minutes. The hour is passed at about 175 more record files, roughly two weeks of work at the recent pace of about 100 to 130 files a week. Past that, the page waits for the hourly reset and keeps showing it is being read, with no Late banner. The 60-minute bound now applies only at 131984fa with the key used by nothing else. Floor waits are allowed, but a read cycle may not sit idle for any other reason. This is reading 9 for the owner's freeze and open question 3.
- **B4, what the figures count:** the spec now defines counted requests (non-304 REST answers plus every GraphQL request) and issued requests (everything sent, 304s included); the 30-per-call limit uses issued requests.
  - **Later open:** at most 3 + ⌈b/100⌉ counted requests in minutes 0 to 4, which is 6 today. The 3 are the first runs-at-work reads; later ones are conditional and answer 304. This fits the Reviewer's 33 runs-at-work reads in 10 minutes.
  - **Push:** ⌈n/100⌉ + t + 2k + m, where t is the tree read. The branches query runs on its own 5-minute round and is left out.
- **N1:** the read order is plan and spec headers, then the commit list, then branches, then record files. Every branch is placed in the page's first read cycle up to about 14,000 commits, and in its second up to about 29,000.
- **N2:** AC3 now lists three ends. A record file whose history read fails three times is drawn as "time not recorded" and read again at the next open (reading 4). Other failed reads are retried every cycle and show the can't-read state from the third failure.
- **N3:** for a file removed and added again, the adding commit is the oldest, the first add, whether from a first open or a kept read. Service-Desk has no such file today.
- **N4:** AC10's "every part read" now means the desk's own read of the project, not the page's list. So a long first open or a floor wait never brings the Late banner (reading 10).
- **N5:** the last read of a first open must be built and painted within 5 s, with no main-thread task over 500 ms.
- **N6:** the fake now models the hourly reset on a clock it shares with the adapter, plus ETags and 304s. J2's request keys are listed (head, tree, blob, history, commits, compare, branches, runs, ledger, other). There is a separate "minute passed" case. The capped read and floor cases have figures that can be locked, and grown-project and full-size store cases are added.
- **N7:** AC12 applies only once every part is read.
- **N8:** the S-020:437 reading is now freeze item 8. Open question 3 now gives the whole wait: about 40 minutes with no rows on a new device, 22 for the desk's own first read and 18 for the page, plus the growth.
- **N9:** the kept read now goes in IndexedDB as the rule, and the locked checks hand a full-size store to a later open.

## Open questions
1. **P-005-E3 needs a runner you name:** someone with the desk's read key and GraphQL access, before Build. AC7 counts the branches pages either way, so the criteria stand whatever the answer. Only its third outcome, no rate-limit headers on the GraphQL answer, comes back to you.
2. **The growth estimate is the item most likely to need an owner decision.** At the recent pace, a first open of Service-Desk's page passes the hour within about two weeks of work. The only cheaper read I found, GraphQL path histories, is unverified and would need an experiment and a new spec.
3. **Not checked for Model-Lab or Personal-Org-Operating-Model:** the live checks cover Service-Desk only. Their figures are estimates from the same costs.
