Verdict: FAIL
Outcome: The live timeline leaves out things M7 asks for: every check run and deploy, 228 or more older pull requests, all of the operating model's merged ones, and who opened many of the rest.

## In plain words
Three kinds of gap matter before the merge.
- **No checks or deploys.** The live list never shows a check run or a deploy, though the key draws both kinds.
- **Pull requests are missing or half blank.** Many show no author or session although the desk already holds the answer. That part can be fixed with no new GitHub reads.
- **Two silent blanks.** If the pull requests can't be read, the page looks complete without them. Home's two-week strip never has a dot.

I found no owner's ruling that accepts any of these. The rulings on the portfolio (L-0122) and recent review forms (L-0121) cover neither.

M7's "done when" (docs/projects/P-005.md:73) asks for "every recorded event by kind, state and who … reaches back through the whole life of the work … opens from each event to its code, pull request…".

## Gaps, worst first
Reviewed at 4680532f. "SD" is Service-Desk, "ML" Model-Lab, "OM" the operating model.

| # | What the owner misses | How often | Frozen line | Ruling | To close it | Class |
|---|---|---|---|---|---|---|
| 1 | **Check runs, commit statuses, deploys and their approvals.** No row, no failed check, no "who approved". | All of them, in every project. I couldn't count them: the GitHub login here is invalid. | M7 "every recorded event". J1 (S-020:554) "check: workflow runs and commit statuses"; the deploy line (:691). Card rows :616, :655, :656. AC4 draws both kinds. But S-025's "page's list" (Words) doesn't name them. | None accepts it. P-005-reading.md chose to read them, and handoff p005-25 says you added both key permissions. | Large; see "Closing gap 1". | **Owner** |
| 2 | **Older pull requests.** Only the newest 300 have rows. The merge still shows, with no link to its pull request. | SD: at least 228 of 528 merged (#241 and older). ML: none (125). | AC11 "back to the project's first record" (:437). The 300 cap is S-001's J12. | None | Read on: about 3 more requests per daily read, against S-001's cap. Or build rows from merge commits already held: no requests, marked "reconstructed" (AC2), opening time not recorded. pulls.js, scheduler.js or timeline.js. Small to medium. | **Fix now** from merge commits; lifting the cap needs a spec change |
| 3 | **The operating model's merged pull requests.** No rows, because `pullsDue` reads v3 projects only (scheduler.js, J12). | 69 of 69 | Same as 2, and "across all of the owner's projects" | None | About 1 request a day, or merge commits as in 2. Small. | **Fix now** |
| 4 | **A merged pull request's who, session, head commit and commits.** Who and session read "not recorded" though a commit names them. Commits don't link to their pull request, sprints lose their events, and reviews lose their piece of work. | Who and session missing: SD 144 of 300 (10 with the fix), ML 125 of 125 (5). Links to the head commit: none of 425. Commits with no pull request link: SD 2,936, ML 1,378, OM 971. Sprint events: SD 4 of 18, ML 3 of 27. Reviews with no piece: SD 139, OM 49. | AC1 (:425); J1's "Who acted" (:695); AC13 "links its records give are offered"; AC47 | None | **No requests.** The merge commit's second parent is the head, and the commits are already held. timeline.js, about 30 lines plus tests. | **Fix now** |
| 5 | **A failed read of the pull requests says nothing.** The page looks whole, with no pull request rows or an old list. | Each failure; retried after 5 to 60 minutes | S-020:553 "a part that cannot be read is AC16's can't-read state". S-025 AC3 names only the commit list, branches and compare. | None | No requests. One line on the page, not holding it back, since builder-8 says S-025's fake GitHub never answers this read. Small. | **Fix now** |
| 6 | **Home's strip never has a dot.** timeline.js hands home `events: []` for every project. | Always. SD had 50 merges in the last 14 days; ML and OM had none. | AC9 (:435) "its strip of the last two weeks' events that matter" | None. The Design reviewer noted it as non-blocking (_design-home-round1.md, item 8). L-0094 covers the bell only. | No requests for a project whose list the device holds: pass that list. Small. For an unopened project, the strip should say it isn't counted, as the bell does. | **Fix now** for lists held; the rest is the **owner's** |
| 7 | **"A fact is filed in the library" never shows.** | SD 210 of 210; ML and OM none | S-020:634 (row :148) and :581. S-025's list of record files leaves library/ out. | P-005-s025-adding-commit.md dates this row but doesn't say it may be missing. | 210 history reads, plus 210 file reads for titles. 420 would pass S-025's 4,500 limit (about 350 spare) and use room S-026 counts on. The design audit says 209 of 210 have no heading, so 210 requests may do. Medium. | **Owner** |
| 8 | **A card that went missing hides everything waiting in its project.** The page says "Checking" for good once the status file has changed twice, because the live page never passes the file's history. | Never yet: 0 cases in SD's main-line history | S-023 AC2 and AC3 (M7) "asked for in a further call" | None | 1 history and 1 or 2 file reads when it happens. scheduler.js and timeline.js. Small to medium. | Plain fault, but rare: fix now or record it |
| 9 | **"Not milestones yet" leaves out the desk's later-work list.** `pageFileClass` skips intake/later-work.md. | 4 items on SD | AC52 (:449) and AC55 | None | 1 request. One line. | **Fix now** |
| 10 | **Some records can't be opened in the desk.** The desk doesn't read gate cases or old question files for the list, so their rows are missing from Records. | Gate cases: ML 12 reviews, SD 1. Questions: OM 5 decisions. | AC13 (:439) "every record behind it" | None. S-020-actions covers gate cases only while they wait. | 1 or 2 requests a file. Small. | **Fix now**, or record it |
| 11 | **Commits on unmerged branches, other than the newest.** The branch shows, not the work on it. | In the local copies: SD 908 commits on 112 branches, ML 158 on 10, OM 17 on 5. These include the branch heads that do show. | S-025 AC2 draws a branch at its head. S-020:553 only says "may read" branches' commits. | None | At least 1 compare a branch, about 130 requests, and S-025 AC2 rules compares out for placing branches. Medium. | **Owner**; I'd leave it for later |
| 12 | **A merged pull request's named checks** (CheckList). Live has them only for open ones. | Every merged one | AC13 "its checks each named" | None | Comes with 1 | With 1 |
| 13 | **A deploy waiting on an older main commit** drops off the list once main moves. | Not counted | J4 (:708) and AC20, both M8 | The adapter's own note says M8 | 1 request a poll | **Later** (M8) |
| 14 | **When a waiting pull request last changed.** | Every one | J4's `changed_at`. No screen reads it; only M8's alerts do. | None | 1 request per open pull request | **Later** (M8) |

**Closing gap 1.**
- **Runs:** 1 request per 100, within GitHub's 90-day retention.
- **Statuses:** 1 request per commit, unless added to the pull request query.
- **Deployments:** 1 request per 100, then 1 each for statuses and 1 per run for approvals.
- **Spec:** S-025 AC7 allows only 3 + ⌈branches/100⌉ requests on an unchanged later open. So this needs a revision of S-025 and its locked checks, plus github.js, api.js, scheduler.js and timeline.js.
- **Cheap first step:** the runs on main's head are already held (`checkPages`) and could be shown with no new reads, but that is only part of the kind.

**For the builder's list:** "commits on merged branches" is not a gap where the merge kept its commits. S-025 reads every commit main holds, and no commit was missing in my comparison.

## What to ask the owner
1. **Checks and deploys:** before M7, or a named gap and the next item after it? I recommend the next item, because it reopens S-025.
2. **Library facts:** the same choice. I recommend the next item.
3. **Commits on unmerged branches, and the strip for projects not yet opened:** accept as built?

Fix 2 to 6 and 9 first. 3 to 6 and 9 are small; 2 is small by the merge-commit route.

## Evidence
- **Real records.** I ran the event reader on the three local copies (SD 85959e82, ML 32f1010, OM 811d01f) with adapter-style input, then with what `pageForm` and `form()` carry live.

| Project | Events, adapter-style | Events, live |
|---|---|---|
| SD | 6,834 | 6,396 (228 pull requests and 210 facts missing) |
| ML | 2,029 | 2,029 |
| OM | 1,646 | 1,577 |

- **Gap 4's fix.** Taking heads and commits from the merge commits restored the figures in the table and brought sprints back to 18 and 27.
- **Live path.** I ran the real `deskWorld` on made-up records:
  - A failed governance run the desk held made no event.
  - With the pull request read failed, the events were commits and a merge, every part was marked read, and nothing was marked failing.
  - Home drew 0 merge dots, and 1 when given the page's own events.
- **By reading only, not run:** 8, 9, 12, 13 and 14. In the code, `form()` returns `runs: []`, `pull_commits: {}` and `pulls: []`, and `pageForm` fills in only files and pull requests.

## Limits
- Pull requests were rebuilt from merge commits, so closed unmerged ones aren't counted. If GitHub's own bodies hold session links the merge messages lack, gap 4's who and session counts are too high.
- Lost branch rows for the pull requests in 2 and 3 are not counted.
- I ran no locked tests and not the S-025 runner.
- docs/archive/OPERATING_MODEL_v2.5.1.md is not in Service-Desk. The copy in Personal-Org-Operating-Model has the starter kit at §12, so I followed the charter and the brief. There is no pull request body to judge.
- My clone and scripts are removed, and I changed nothing in the repository. I used no memory, and there is nothing to save.

## Open questions
1. Does S-025's list of the page's parts narrow S-020's J1, or did it simply not mention runs, deploys, pull requests and library facts? Gaps 1, 5 and 7 turn on this.
2. May rows for older pull requests be built from merge commits and marked "reconstructed", or must S-001's cap of 300 be lifted?
