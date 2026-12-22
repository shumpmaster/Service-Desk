# Memo: a near-instant first open for a long GitHub history

**Date:** 22 Dec 2026; every source was read that day. **Not yet source-checked.**

**Two cautions**
- Pages were read through a summarising fetch tool, so the Source checker should confirm quoted figures in the raw pages.
- This run was not fully blind. The session background included the owner's remark that 20 to 40 minutes is unacceptable. I read only section 5 of P-005.md, as the brief allowed.

**Marks:** [D] documented, [I] inferred, [T] only a test can settle. **Grades:** A = primary and firm; B = one page, or indirect; C = secondary.

## Short answer
Two approaches can show first rows in about 1 to 3 seconds [I, T]:
- **Newest-first live reads**, which need no new machinery.
- **A ready-made index**, which should also bring the full history in seconds.

Live batching should cut the full load to roughly 10 to 70 seconds [I, T]. An index needs a workflow with write access, and it can go stale. An orphan branch does not reliably stop storage growth on GitHub.

## 1. GitHub limits
- REST allows 5,000 requests an hour per user. GraphQL has a separate 5,000 points an hour. [D, A: 1, 2]
- Secondary limits [D, A: 1]:
  - 100 requests at once, REST and GraphQL together
  - 900 REST points a minute (a read costs 1)
  - 2,000 GraphQL points a minute (a query costs 1)
  - GitHub also advises making requests one after another [3]
- An authorised 304 costs nothing from the hourly allowance [D, A: 3]. It still takes a round trip [I].
- GraphQL cost is the number of connection requests divided by 100, minimum 1. [D, A: 2]
  - 100 aliased file histories should therefore cost about 1 point [I].
  - File texts are not connections, so they should add almost nothing [I].
- GraphQL ceilings [D, A: 2, 4]:
  - 500,000 nodes a call and 100 items a page
  - termination after 10 seconds, with extra points charged
  - a separate per-query resource cap that can return partial results
- The safe number of aliases per query is unpublished [T].
- GraphQL marks cut-off file text with `isTruncated`; I found no published threshold. [D, B: 5]
- File sizes: contents gives full features to 1 MB and raw only to 100 MB. Blobs go to 100 MB. [D, A: 6, 7]
- A tarball is one request plus a redirect; private links last five minutes. I found no published size limit. [D, B: 6, 8]
- Raw delivery with the key works through the contents or blob endpoints with the raw media type. Contents: read covers these, plus tarball, compare, commits and release assets. [D, A: 6, 7, 9]
- Compare returns 250 commits unless paged, and at most 300 changed files in total. [D, A: 10]

**What this means today [I]**
- 24 to 40 minutes over 3,400 to 4,150 reads is about 0.4 to 0.6 seconds each.
- One full load uses 68 to 83% of the hourly REST allowance.
- Even perfectly parallel, 900 points a minute sets a floor of about 4 to 5 minutes. Fewer, larger reads are needed, not just parallel ones.

## 2. GitHub Actions
- Standard runners are free for public repositories. Private ones share $12 a month of included compute on Free, or $18 on Pro. Usage is blocked beyond that if no payment method is on file. [D, A: 11]
- Linux costs $0.006 a minute (2-core) or $0.002 (1-core), and each job rounds up to a whole minute. [D, A: 12]
  - $12 therefore buys about 2,000 or 6,000 one-minute jobs, shared with all other private workflows [I].
- The workflow token reaches only its own repository and gets 1,000 REST requests an hour. [D, A: 1, 13]
  - Each repository needs its own index workflow [I].
  - A full clone supplies commits, dates and texts without API calls; only pull requests need the API [I].

| Written to | Read back with the read-only key | Catch |
|---|---|---|
| File or branch | Contents: read | Growth |
| Release asset | Contents: read; direct or redirected [9, 14] | Same-name upload fails until the old asset is deleted [14], leaving a brief gap [I] |
| Artifact | Actions: read; link lasts 1 minute [9, 15] | Expires; the key may need a new permission |
| GitHub Pages | Public web address | Public even from a private repository [16] |

- Pushes made with the workflow token do not start other workflows; dispatch events are the exception. [D, A: 17]
  - **Risk:** a merge made by a workflow using that token would not refresh a push-triggered index [I]. AGENTS.md describes an asks-merge workflow, so check which token it uses.
- **Growth:** an orphan commit has no parents, so clones of that branch stay small [D/I: 18]. But GitHub says "Normally, we don't remove any unreachable data from repositories" [D, B: 19].
  - A 1 MB compressed file rewritten 50 times a day could approach 18 GB a year [I, worst case]. The recommended maximum is 10 GB [20].
  - Safer: closed chunks that never change, plus one small "newest" file, stored as plain text so git can compress differences [I].
- **Fast pushes:** a concurrency group runs one job and keeps one pending. Newer runs replace the pending one, and order is not guaranteed. [D, A: 21]
  - That suits an index if each run rebuilds from the current head [I].
  - GitHub recommends at most 6 pushes a minute per repository [20].

## 3. Cloudflare Pages Functions, Free
- Each call gets 50 outside requests, 10 ms of CPU, 128 MB of memory, and six connections waiting for headers. Network waiting is not CPU time. There is no response-size limit and no hard duration limit. [D, A: 22]
- The account gets 100,000 calls a day, shared with Workers. Static files are free. [D, A: 23]
- Bodies can be forwarded unread, which Cloudflare calls already efficient. [D, B: 24]
  - Pass data through and parse it on the phone. Unpacking 1,700 files in 10 ms is unrealistic [I].
  - Already-compressed bodies need `encodeBody: "manual"` [25].
- JSON is not cached by default; `no-store` prevents storage. [D, A: 26, 27]
  - To honour "Cloudflare holds no copies", set `no-store` on both the GitHub fetch and the reply, and avoid the Cache API, KV and bundled data files [I].

## 4. iPhone
- WebKit's code notifies a page that is about to be suspended, then allows at most 20 seconds before proceeding. [D from source code, B: 28]
  - No published promise covers fetches, so assume loading stops soon after leaving the app [I, T].
- Background Fetch and Background Sync are unsupported. [C: 29, 30]
  - A 24-minute load therefore needs the app kept open, or must save progress and resume [I].
- Quota is up to 60% of disk per site, the same for Home Screen apps. Data is "best effort" unless persistence is granted; Home Screen use is one factor in granting it. [D, A: 31]
- Safari deletes script-written storage after 7 days of use without interaction. Home Screen apps' own domain is exempt. [D, A: 32, 33]
  - Home Screen storage is separate from Safari's [33], so installing the app means another empty first open [I].
- In-page gzip decompression works from iOS 16.4. [D, A: 34, 35]

## 5. What well-regarded apps published
- **Slack, edge cache:** startup data fell 7x for a 1,500-user team and 44x for 32,000 users, by loading on demand. [A: 36]
- **Slack, lazy loading:** 10% faster overall and 65% in stress-test teams, with 42 messages a page. Prefetching too much can do "more harm than good". [A: 37]
- **Figma:** loading one page at a time made the slowest 5% of loads 33% faster. It warns of hidden dependencies and took six months to roll out. [A: 38]
- **Notion:** a local database made navigation 20% faster, but first slowed initial load and hurt slow devices. The fix was racing disk against network. [A: 39]
- **Linear:** outside write-ups describe a full snapshot, then changes only, with heavy tables loaded later. I found no first-party figures. [C: 40]
- **Placeholder rows:** skip them under 1 second, use them up to about 10, and show explicit progress beyond that. [B: 41]

## Ranked comparison
All times are estimates [I] until tested on a phone. All fit $0 if the Actions allowance holds.

| Rank | Approach | First rows | Everything | What could go wrong | Confidence |
|---|---|---|---|---|---|
| 1 | Chunked index per repository, plus live changes since its commit | 1–3 s | 2–10 s | Staleness, missed triggers, growth, a workflow with write access | High on mechanism, medium on times |
| 2 | Newest first live, then batched GraphQL and tarballs, saved on the phone | 1–3 s | 10–70 s | 10-second query limit, partial results, suspension midway | Medium |
| 3 | Newest first, older only on scroll | 1–3 s | Never, by design | Jumps, counts and search lack older data | High |
| 4 | Index as a release asset | 1–4 s | 2–10 s | Gap during replacement; avoids git growth | Medium |
| 5 | Index as an artifact | 2–5 s | 3–12 s | Expiry, extra permission, zip handling | Medium |
| 6 | Today's reads, in parallel | Seconds if newest first | 4–7 min | Uses most of the hourly allowance | High |
| Out | Cloudflare cache, KV or bundled data | Fastest | Fastest | Breaks the no-copies limit | High |
| Out | GitHub Pages | Fast | Fast | Public | High |

- Row 2 assumes about 130 calls: 60 commit pages, 20 to 35 history queries, a few tarballs, and pull-request pages.
- **Ranks 1 and 2 combine well.** Rank 2's newest-first path gives quick rows without an index, and is the fallback when an index is missing or stale. If 10 to 70 seconds behind visible rows is acceptable, rank 2 alone avoids the new writer.
- **What would change the order:** if batched history finishes in under about 10 seconds, the index loses most of its advantage.

## Tests that would settle it
1. Time GraphQL queries with 25, 50 and 100 aliased histories, noting points, errors and partial results.
2. Measure the index's real size, plain and compressed, and its phone time on weak signal.
3. Confirm a multi-megabyte pass-through stays under 10 ms of CPU.
4. Leave the app mid-load for 5, 30 and 120 seconds, then return.
5. Merge through each route in use and see whether the index workflow starts.

## Open questions
- Are the repositories public or private, and how much Actions allowance is already used?
- Does the project's trust level permit a workflow with `contents: write`? That permission covers the whole repository, not one branch [I].

## Proposed library entries (for the Source checker)
- **Fact, B, 12 months** (github, storage): GitHub normally keeps unreachable data, so orphan rewrites do not reliably free space. [19]
- **Fact, A, 6 months** (github, graphql): separate 5,000 points an hour; 500,000 nodes; 10-second termination; resource cap. [2, 4]
- **Fact, A, 12 months** (ios, storage): Home Screen apps' own domain is exempt from the 7-day deletion. [32, 33]
- **Fact, B, 6 months** (ios, lifecycle): WebKit's suspension grace is capped at 20 seconds. [28]
- **Pattern, B, 12 months** (performance, sync): show the newest slice first, load the rest behind it, and limit prefetching. [36, 37, 38]

These overlap existing entries and may only need refreshing: F-gh-01, F-gh-token-limits-02, F-gh-contents-read-01, F-gh-actions-included-01, F-gh-repo-size-01, F-cf-workers-01, F-cf-workers-02, L-F8.

## Sources (all read 22 Dec 2026)
1. https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
2. https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
3. https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api
4. https://blog.github.com/changelog/2025-09-01-graphql-api-resource-limits/
5. https://docs.github.com/en/graphql/reference/git
6. https://docs.github.com/en/rest/repos/contents
7. https://docs.github.com/en/rest/git/blobs
8. https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives
9. https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
10. https://docs.github.com/en/rest/commits/commits
11. https://docs.github.com/en/billing/concepts/product-billing/github-actions
12. https://docs.github.com/en/billing/reference/actions-runner-pricing
13. https://docs.github.com/en/actions/concepts/security/github_token
14. https://docs.github.com/en/rest/releases/assets
15. https://docs.github.com/en/rest/actions/artifacts
16. https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
17. https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow
18. https://git-scm.com/docs/git-checkout
19. https://blog.github.com/engineering/architecture-optimization/scaling-gits-garbage-collection/ (2022 post; may have changed)
20. https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits
21. https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
22. https://developers.cloudflare.com/workers/platform/limits/
23. https://developers.cloudflare.com/pages/functions/pricing/
24. https://developers.cloudflare.com/workers/runtime-apis/streams/
25. https://developers.cloudflare.com/workers/runtime-apis/response/
26. https://developers.cloudflare.com/cache/concepts/default-cache-behavior/
27. https://developers.cloudflare.com/cache/concepts/cache-control/ and https://developers.cloudflare.com/workers/runtime-apis/request/
28. https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebKit/UIProcess/ProcessThrottler.cpp
29. https://firt.dev/notes/pwa-ios/ (search extract only)
30. https://caniuse.com/wf-background-fetch and https://caniuse.com/background-sync (search extracts only)
31. https://webkit.org/blog/14403/updates-to-storage-policy/
32. https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
33. https://webkit.org/tracking-prevention/
34. https://webkit.org/blog/13966/webkit-features-in-safari-16-4/
35. https://caniuse.com/mdn-api_decompressionstream
36. https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/
37. https://slack.engineering/making-slack-faster-by-being-lazy/
38. https://www.figma.com/blog/speeding-up-file-load-times-one-page-at-a-time/
39. https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite
40. https://github.com/wzhudev/reverse-linear-sync-engine (search extract only) and https://performance.dev/how-is-linear-so-fast-a-technical-breakdown
41. https://www.nngroup.com/articles/skeleton-screens/

**Not found:** GitHub's `isTruncated` threshold, a tarball size or rate limit, keyed limits for raw.githubusercontent.com, an Apple or WebKit statement on fetches during suspension, and first-party Linear load figures.
