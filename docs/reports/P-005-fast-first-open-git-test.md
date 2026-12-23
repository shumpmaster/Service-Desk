# P-005: Git's own download, tested end to end as a phone would do it

## Short answer
**I would choose a combination: the small finished list first, and the Git download behind it in place of the index's second file.**

- **First rows: the index wins.** With both on bundled pages on 4G, the index takes 2.3 / 1.9 / 1.8 s and Git newest-first takes 3.8 / 3.8 / 4.4 s. On the weak line the index leads by 2 to 10 s.
- **Newest-first by Git is also not reliably right.** At 34 earlier points in the three histories, 8 windows had a wrong or missing row in the first 20. A stricter cut-off still left 6.
- **After the first rows: Git is far quicker on Service-Desk.** It draws the whole list from GitHub's own records in 19.5 s on 4G, against 90 s for the index route to confirm. The other two take 8 s, against 13.5 and 14.3 s.
- **Git can replace the 5.2 MB second file, at a cost.** For Service-Desk it is about 3 MB more, and lands about 10 s later on 4G. Rows are already readable by then.

**Two things could change this choice:**
- The index tester's 90 s is mostly call order. Putting the compare and branches first might fix it without Git. Nobody has timed that.
- Git needs new code on the phone: an unpacker and a history reader. If you want the smallest build, try the list file plus "compare first" before adding Git.

**Not tested:** the desk's own key, Cloudflare in between, a real iPhone or Safari, saving on the device, and leaving the page part-way.

## 1. Timings (measured)
**Setup**
- Chromium at 390x844, CPU 4 times slower, empty device, HTTP/2. "4G" is 9 Mbit/s and 170 ms. "Weak" is 1.5 Mbit/s and 300 ms. These match the index tester's.
- Figures are the median (lowest-highest) of 3 runs, in seconds. No page errors.
- The page is **bundled**, so compare it with the index tester's bundled row.
- The bytes are recorded packs. The Git packs came from GitHub, except the whole packs, which I made locally.
- GitHub's delays are set from my real fetches, 0.5 to 0.8 s each.

**First readable rows**

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| 4G, Git newest first | 3.8 (3.6-3.9) | 3.8 (3.8-4.3) | 4.4 (4.2-5.3) |
| 4G, Git whole, no window | 19.0 (18.7-19.2), n=2 | 7.3 (7.2-7.5) | 6.7 (6.3-7.3) |
| 4G, finished list, then Git | 2.8 (2.7-4.1) | 2.3 (2.3-2.9) | 2.0 (1.8-2.7) |
| 4G, index tester, bundled | 2.3 | 1.9 | 1.8 |
| Weak, Git newest first | 11.2 (11.2-11.7) | 11.3 (11.0-11.3) | 14.1 (14.0-14.7) |
| Weak, Git whole | 72.2 (68.5-76.6) | 30.7 (29.9-31.7) | 26.8 (25.9-28.6) |
| Weak, finished list, then Git | 9.6 (9.3-10.7) | 5.0 (4.8-5.1) | 4.5 (4.4-4.6) |
| Weak, index tester, bundled | 8.9 | 4.7 | 4.3 |

**Whole list drawn from Git**

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| 4G, newest first | 19.5 (19.3-19.5) | 8.0 (7.7-8.3) | 8.0 (7.9-9.2) |
| 4G, whole | 19.0 (18.7-19.2) | 7.3 (7.2-7.7) | 6.7 (6.3-7.4) |
| 4G, finished list, then Git | 29.5 (22.9-33.4) | 10.5 (10.0-12.4) | 9.2 (6.9-13.1) |
| 4G, index tester "confirmed current" | 90 | 13.5 | 14.3 |
| Weak, newest first | 65.6 (65.4-66.5) | 29.4 (29.4-30.0) | 26.9 (26.5-27.8) |
| Weak, whole | 72.2 (68.7-76.7) | 30.7 (29.9-31.7) | 26.8 (26.3-28.6) |
| Weak, finished list, then Git | 78.4 (74.7-80.5) | 32.9 (31.5-33.9) | 29.9 (28.3-30.9) |
| Weak, index tester "confirmed current" | 119 | 27 | 35 |

**How far to trust these**
- **"Drawn" is not "confirmed".** I timed the whole list appearing. I did not time the grey going away. The desk would have to accept Git's answer as its confirmation. That is a product change, and the runs at work would still come from the API.
- **The combination's 4G runs were disturbed.** The same work took about two to three times its usual processor time there. Read those as upper limits. My estimate for a quiet machine is about 20 s on Service-Desk.
- **Other load.** The index tester's jobs overlapped some of my other runs too (load 1.6 to 5.8 on 4 cores). I discarded two much earlier, badly slowed runs.
- **The slowdown skips background workers.** Chromium slows only the main page. My worker imitates it by idling 3 times as long as it works. The index tester's worker was not slowed, so its confirm times are slightly flattered.
- **All Git runs include the reader fix in section 3.** Today's code would be slower on Service-Desk.
- **The missing Service-Desk run (n=2).** My script stopped before the rows were seen, and I then fixed it.
- **The deleted exp-index files.** My server served its pages from my own folder, and I checked after the deletion that it still returned pull requests. The combination ran on a new server using only my folder's data and the desk code copy.

## 2. Newest first by the same protocol
**What GitHub sent (measured, whole `git` command):**

| | Newest 40 deep | The rest | Whole |
|---|---|---|---|
| Service-Desk | 276 KB, 0.60 s | 3.57 MB, 0.94 s | 3.99 MB |
| Model-Lab | 394 KB, 0.51 s | 621 KB, 0.61 s | 1.00 MB |
| Personal-Org | 390 KB, 0.58 s | 444 KB, 0.55 s | 0.86 MB |

- **The rest follows almost without repeats.** In one check with a hand-built request, 797 of about 20,000 objects came twice.
- **Texts are extra and larger.** Everything together, with pull requests, is about 8.8 / 2.8 / 2.4 MB.
- **Smallest useful pack.** Commits alone (`tree:0`) are smaller, but do not say which files each commit added, so they are not enough. Commits plus folders without texts (`blob:none`) is the least that works. GitHub refuses combined filters.
- **The whole read is right.** All 6,711 / 2,116 / 1,717 events matched the desk's own result, with 0 different. That was checked in Node, not counted again in the browser.

**The newest window is not safe enough (this corrects what I first saw).** At today's heads it looked right. I then tried 34 earlier heads:

| | Windows | Bad row in first 20 | With a stricter cut-off |
|---|---|---|---|
| Service-Desk | 12 | 2 | 2 |
| Model-Lab | 13 | 3 | 1 |
| Personal-Org | 9 | 3 | 3 |

- The stricter cut-off also left only 13 to 40 rows in some windows.
- The errors I looked at were mostly branch rows and "spec is frozen/drafted" rows, which depend on older history.
- The browser runs used the looser cut-off.
- Further back in Personal-Org my test script crashed, so that is untested.

## 3. The event reader
- **Building only the newest window first does get rows up sooner.** It costs about 75 to 135 ms of processor time at full speed, against about 220 to 910 ms for the whole list. On 4G, Service-Desk's rows came at 3.8 s instead of 19.0 s. Most of that gain is less downloading.
- **One line causes much of Service-Desk's cost.** `headerField` in `/home/user/Service-Desk/src/lib/eventbase.js:334` splits a whole text (one is 2.17 MB) to read 12 lines, and does so for each event. Stopping at the 12th line cut the build from 3.3 s to 1.27 s with the same events. **I would make this fix whichever route wins.**

## 4. Later opens, and leaving part-way
**Catching up, real fetches from GitHub, without texts:**
- Service-Desk, 766 commits behind: 0.67 s, 897 KB.
- Personal-Org, 13 commits behind: 0.62 s, 21 KB.

**Local packs for Service-Desk:**
- 1 push behind: 3 KB.
- 20 pushes behind: 58 KB, plus 12 KB of texts.

**What this needs:** the phone must keep the history and folders. For Service-Desk that is about 4 MB, plus 4.7 MB of texts. The finished list alone cannot do these small catch-ups.

**Leaving part-way (reasoned, not tested):**
- A finished piece can be kept. A piece cut off mid-download must be asked for again.
- Smaller steps limit that loss. Service-Desk in four steps (40, 120, 300, all) came to 4.19 MB, against 3.99 MB in one go (measured locally).
- I did not test saving to the phone, or how iOS treats a hidden page.

## 5. What the desk's server must do
**The request:** a POST to `https://github.com/<owner>/<repo>.git/git-upload-pack`, with the header `Git-Protocol: version=2`. The body is a short fixed-form list: the ids wanted, the ids held, the depth and the filter. Git's own server program accepted my hand-built request without any opening call. I did not send a hand-built one to GitHub.

**The key**
- GitHub documents that a **GitHub App** token needs the "Contents" permission for Git over HTTPS.
- Its personal-token page says tokens work for Git over HTTPS, but does not say so for fine-grained ones.
- **Try the desk's own key once before planning on this.**

**The 10 ms limit**
- Building the largest request (about 1,700 ids, 87 KB) took 0.9 ms median and 1.0 ms cold, in Node.
- The index tester measured 0.7 to 1.7 ms to pass its files through unread, and 0.4 ms for the Access check.
- I estimate it fits. It is not proven on Cloudflare.
- The phone must also strip GitHub's small framing from the bytes. That is not in my browser times.

**Checks that keep it to reading:**
1. Build the address only from the desk's own project list. My test refused another name.
2. Allow only `git-upload-pack`. Writing is a separate address (`git-receive-pack`) that is never built.
3. The server writes the request itself. The phone sends only an operation name and 40-character ids, with a cap on how many. My test refused an injected line.
4. Follow no redirects.
5. Keep today's Access and origin checks, and a read-only key as the second barrier.

## 6. What still comes from GitHub's API
- **Branch places:** not needed from the API. One real Git fetch gave 260 refs in 0.75 s, 111 KB.
- **Pull requests:** still needed. Service-Desk takes 3 pages at about 0.6 s each, one after another, alongside the download. Personal-Org was run with none.
- **Open pull requests:** about 0.2 s.
- **Runs and checks:** still needed. Not timed here.

## The two pairs you asked me to judge

| | Index | Git download | My choice |
|---|---|---|---|
| First rows | About 2 s on 4G, all 6,711 / 2,116 / 1,717 events right | About 4 s, sometimes wrong | **Index list** |
| What follows, Service-Desk on 4G | Confirmed at 90 s | Drawn from GitHub's records at 19.5 s | **Git** |
| Second file, Service-Desk | 5.2 MB. Seen landing at about 9 s on 4G, 47 s on weak | About 8.2 MB. 19 s on 4G, 66 to 78 s on weak | **Git**, on trust, not speed |

**Why Git for the second part:**
- It comes from GitHub at that moment, so it cannot be stale or altered separately.
- The phone works out each object's id itself, so a wrong text does not match.
- It needs no large file rebuilt and stored on every push.
- It would correct a wrong finished list, which the index alone believes for good.

**The weak line stays slow either way.** Service-Desk's rows take about 9 to 10 s even with the finished list. The index tester's newest-300 list (about 4 s) is the best lead there, but needs page changes.

**An untested shortcut:** ask Git only for the latest branch places. If they match the finished list's commit, the commits are current after one call of about half a second. Pull requests and runs would still need checking.

## Housekeeping
- Nothing committed or pushed, and no desk file changed.
- 26 of the 30 Git fetches used, and about 330 of the 400 API requests. No 403 or 429.
- Both my servers are stopped, including process 9492. Packs, pages and copies are deleted, and 2.6 MB remains.
- Rerunning needs the packs and pages made again.

Everything is in /tmp/claude-0/s/833008158648/scratchpad/exp-reads:
- `gitlib.js`, `gitworker.js`, `readkeep.js`: the phone's side
- `t/req.mjs`: the server's request and its checks
- `past.mjs`, `past1.log`, `past2.log`: the 34-window test
- `results2.jsonl`: every browser run counted above
- `fetches.log`: the Git fetches

**Sources:** https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation and https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens. Index figures are from /home/user/Service-Desk/docs/reports/P-005-fast-first-open-index-test.md. The 9 s landing is one I saw earlier in its raw results, not a median.
