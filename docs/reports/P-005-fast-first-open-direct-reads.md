P-005 experiment: how fast the desk could be reading straight from GitHub. This was a throwaway test: nothing committed or pushed, and the Service-Desk checkout was not changed by me.

## Short answer
- **The wait is mostly self-set.** Today's reads would take about 5 minutes for Service-Desk at GitHub's own pace, not 24 to 40. That still uses about 88% of the shared key's hour.
- **The newest rows need very little.** With the whole commit list held, the newest 50 rows came out right in all three projects from 19 to 66 record files. I estimate about 5 seconds. Row numbers are the exception: they need everything read.
- **Best fallback for a missing index:** newest first by REST, then the rest by batched GraphQL. The research memo's 10 to 70 seconds looks reasonable for Model-Lab and Personal-Org-Operating-Model (POM). For Service-Desk I would say about 20 seconds to 3 minutes, because of a GitHub processor-time limit the memo's estimate does not price.
- **One new option could beat it:** Git's own download protocol, about 2 requests and 9 MB for all of Service-Desk's history and record texts. It works locally but is untested against GitHub, and it would need a plan change.

## Measured
**GitHub, through `gh api`.** About 330 requests, no 403 or 429. Each call started a new process, so these times lean slow.

| Read (Service-Desk) | At once | Requests | Total time | Per second | Typical answer |
|---|---|---|---|---|---|
| Blob | 1 / 6 / 24 | 12 / 42 / 72 | 4.8 / 3.0 / 2.1 s | 2.5 / 14 / 35 | 0.30 / 0.31 / 0.37 s |
| File history | 1 / 6 / 24 | 12 / 42 / 72 | 4.0 / 2.9 / 2.6 s | 3 / 14.5 / 28 | 0.29 / 0.31 / 0.41 s |
| Whole commit list, 49 pages | 12 | 49 | 2.6 s | 19 | 0.36 to 0.54 s (single pages) |
| Tree; one compare | 1 | 1 each | 0.42 s; 0.64 s | – | – |

**Sizes**

| | Service-Desk | Model-Lab | POM |
|---|---|---|---|
| Commits / record files / file histories needed | 4,834 / 1,754 / 1,670 | 1,589 / 377 / 354 | 1,119 / 360 / 360 |
| Record texts, raw / compressed | 12.2 / 3.7 MB | 4.7 / 1.4 MB | 3.5 / 1.1 MB |
| Ledger versions | 47 (2.8 MB) | 7 | 43 (6.2 MB) |
| GitHub's tarball | **158 MB, 12.8 s** | 7.5 MB, 1.7 s | 2.2 MB, 1.2 s |
| Git pack: all commits and trees, no file texts | 4.0 MB | 1.0 MB | 0.85 MB |
| Git pack: record texts and ledger versions | 4.8 MB | 1.7 MB | 1.4 MB |

The tarball is out for Service-Desk: `docs/` alone is 213 MB raw. Cloudflare could only pass it through, not unpack it. It is a cheap way to get all texts for the other two, but it holds no history.

**Server processor time** (Node on this machine, against Cloudflare's 10 ms a call)

| Work | Time |
|---|---|
| Parse and trim one commit-list page | 1.2 to 1.7 ms, 5 ms when cold |
| Re-wrap 500 KB of texts | about 4 to 6 ms |
| Re-wrap 1 MB | 7.5 to 11 ms |
| Re-wrap 2 MB | 16 to 19 ms |

- So plan on about 5 list pages or 500 KB of text a call.
- 25 list pages in one call, which the 25-unit budget allows today, would be about 38 ms.
- `specs/S-001.md` (2.17 MB) alone takes about 17 ms through today's path. Passing bodies through unparsed avoids most of this.

## Reading far less: the adding commit without one request a file
- **Commit pages plus compares:** a compare names the added files, not which commit added them, and lists at most 300. It is good for finding candidates near the top, not for the whole history.
- **All commits plus all trees:** yes. Plain JavaScript over the 4 MB Git pack gave the same adding commit as `git log` for **all 2,384 files, 0 differences**.
  - Service-Desk took 0.4 s to unpack and 1.7 s to work out. The other two took about 0.2 s in all.
  - Through REST trees this would be thousands of requests, so it only makes sense by the Git protocol.
- **GraphQL aliases:** worked out only, below.

## Newest first
I ran the desk's real event reader on partial reads and compared the result with the full read. I compared kind, title, writer, who decided, state and outcome, plus position in the time order. All commits were held.

| Rows | Service-Desk: files / histories | Model-Lab | POM |
|---|---|---|---|
| Newest 20 | 7 / 7 (0 / 0 also worked) | 15 / 14 | 30 / 30 |
| Newest 50 | 11 / 11 | 66 / 62 | 36 / 36 |
| Newest 100 | 99 / 97 | 148 / 135 | 72 / 72 |

- These are the smallest windows I tried, not proven minimums. Each also needs the 49, 16 or 12 commit pages, 1 or 2 compares, the branches, the pull requests and 1 to 9 ledger versions.
- **Lists alone, no record files:** Service-Desk's newest 20 were right, but Model-Lab missed 6 of 20 and POM 11 of 20. "Lists first" is therefore not safe in general.
- **With only 1 to 5 commit pages, the list is wrong.** Commits show as their own rows before the merge that folds them is known (up to 53 extra in the top 100). Some branch writers were wrong too. Read the whole commit list first; it is cheap.
- **A usable drawing rule:** read a window back to a main-line commit, and draw only rows newer than that commit. I tried 15 to 35 windows a project. All were right except one POM window (2 of 315 rows wrong, at least one of them a "spec is frozen" row). The rule needs that case handled.
- **Known only at the end:**
  - Every row's number: nearly all top-100 numbers were wrong on a partial read.
  - Phase and milestone totals and states.
  - "Nothing earlier".
  - Milestone tags: a few POM rows were wrong with a partial commit list, and I did not recheck them with the full list.

This changes S-025 AC6, which draws nothing until all is read and lets no number move. Rows would need to show without numbers at first.

## Approaches compared (all estimates)
"Share" is of the 5,000 REST requests an hour, or the separate 5,000 GraphQL points, held by the one key that the live desk, the preview and the alert sender share.

| Approach | Project | Requests | Calls | First rows | Whole list | Share of the hour |
|---|---|---|---|---|---|---|
| Today | Service-Desk | about 4,400 | about 260 | 24 to 40 min | same | 88% |
| A. Same reads, cycle lifted | Service-Desk | about 4,400 | about 180 | about 5 min | about 5 min | 88% |
| | Model-Lab / POM, page's reads only | about 750 each | about 30 | about 50 s | about 50 s | 15% each |
| B. Newest first, REST (50 rows) | Service-Desk | about 85 | 12 to 15 | about 5 s | then as A | about 2% |
| | Model-Lab | about 155 | 10 to 12 | about 5 s | then as A | about 3% |
| | POM | about 100 | 8 to 10 | about 5 s | then as A | about 2% |
| C. B, then batched GraphQL | Service-Desk | about 140 REST + 75 queries | about 60 | about 5 s | **20 s to 3 min** | about 3% REST, 1.5% GraphQL |
| | Model-Lab | about 155 + 22 | about 25 | about 5 s | 10 to 30 s | about 3%, 0.5% |
| | POM | about 100 + 30 | about 30 | about 5 s | 10 to 30 s | about 2%, 0.6% |
| D. Git protocol | Service-Desk | 2 Git + about 15 | about 4 | 5 to 20 s | 5 to 20 s | near 0% |
| | Model-Lab / POM | 2 Git + about 10 | about 4 | 3 to 8 s | 3 to 8 s | near 0% |

**How A is bounded.** GitHub allows 900 REST points a minute, about 15 a second. One call at a time with six connections already reaches 14 a second, so more parallel calls gain nothing over a long read. Short bursts at 28 to 35 a second worked. All three projects together need about 5,900 requests, so they cannot all open fresh in one hour.

**The memo's GraphQL estimate, tested on the real records**
- **Histories (Service-Desk):** 1,670, at 50 a query, is 34 queries and 34 points. At 100 a query it is 17. 1,474 of them have a single commit and only 3 need a second page. Ask only for commit ids, since the commit list holds the rest; the answers then total about 235 KB, trivial to parse.
- **Texts (Service-Desk):** 20 to 25 queries, kept to about 500 KB each for the 10 ms limit, plus about 6 for ledger versions. Fetch the 2.17 MB spec by REST, because GraphQL may cut it off.
- **Points are not the limit; processor time is.** GitHub allows 60 seconds of GraphQL processor time a minute.
  - The 1,670 histories cost 44 s of processor time with local Git (26 ms each), so they only just fit.
  - At 100 ms each on GitHub they would take about 3 minutes, and a 100-history query would hit the 10-second stop. Start at 25 to 50 a query.
  - Model-Lab and POM cost about 2 s each and are safe.

## Ranking
1. **C, newest first then batched GraphQL.** Best fallback for a missing index. It stays with the two GitHub interfaces the desk already uses and spends about 3% of the hour.
2. **D, Git protocol.** Possibly the fastest whole list, and good enough to question whether an index is needed. It is third-party-untested, adds a new kind of read beyond S-020:553, and needs an unpacker written for the phone. Worth one approved test before the plan is fixed.
3. **B with A behind it.** No new query type, but about 5 minutes to finish and most of the hour's allowance.
4. **A alone.** Not good enough.
5. **Tarball.** Only for the two small projects' texts.

An index should still give first rows sooner than any of these. I did not test one.

## What surprised me
- Service-Desk's newest 100 rows are 71 merges and pull requests, 14 branches and 15 decisions. Record files matter little at the top there, and much more in the other two.
- A file history took no longer to answer than a blob.
- The desk's event reader took 2.7 s on this machine for Service-Desk's 7,197 events. That cost lands on the phone whichever way the data arrives, unless an index carries finished rows.

## What I could not test
- GraphQL: real times, partial results, and where text is cut off.
- The Git protocol against GitHub. Your limit was `gh api` only, so I ran it on a local copy: one fetch for history, one for all 1,690 texts. Whether the desk's key works for it, GitHub's speed and any separate limit are unknown.
- Real Cloudflare processor time, a real phone, or mobile network speed. The 900-a-minute limit was not provoked.
- My access allows 15,000 requests an hour, not the desk's 5,000. All shares above use 5,000.
- Workflow runs were left empty in the partial-read tests. Most of those tests held all pull requests; a run with only the newest 100 gave the same top rows.

The scripts and small results (2.2 MB) are in /tmp/claude-0/s/833008158648/scratchpad/exp-reads; the main ones are `timing.py`, `window.mjs`, `boundary.mjs`, `pack.mjs` and `cpu.mjs`. I removed the large temporary files. No fact here came from memory notes.

