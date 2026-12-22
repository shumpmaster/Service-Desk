# P-005 ready-made index: the idea holds. First rows in about 2 to 3 s on 4G instead of 5 to 27 minutes

## Short answer
**What failed or stays open:**
- The list is readable in seconds. It stays grey, with "Checking for anything newer…", for another 10 to 15 s on two projects and about 85 to 90 s on Service-Desk.
- On a weak network, Service-Desk's rows take 7 to 13 s.
- An index that is wrong in content but right in form would not be noticed.
- Not tested: a real Action, a real Cloudflare deploy, a real iPhone.

**What works:** git alone gives everything a finished page read holds, except pull requests. The already built list is small enough to send first. The existing "kept list" drawing shows it with true words and the right as-of time.

## 1. Can it be made right? Yes (measured)
I made keep()'s shape from git in one pass. I compared it with the real scheduler, reader and `handle()`, run against a fake GitHub served from the clones.

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| Record files / commits / ledger versions | 1,670 / 4,834 / 47 | 353 / 1,589 / 7 | 359 / 1,119 / 43 |
| Today: minutes and GitHub requests (whole opening) | 27, 3,852 | 5, 825 | 5, 819 |
| Fields that differ | bookkeeping only | bookkeeping only | bookkeeping, plus one extra ledger text the desk's own read had left |
| List built from it | 6,711 events, 0 differ | 2,116, 0 differ | 1,717, 0 differ |

- **Bookkeeping** means `keptAt`, `version` and the time in `branches.at`. `built` must be made by running the desk's own code.
- **Form check:** 100 of 100 commits matched GitHub's real answer exactly. The branch entries match only my fake: GraphQL is refused in this session.
- **Git can't give:**
  - Pull requests. `built` needs them, and the job's own token can read them.
  - Runs. The page reads those itself.
- **Branch places** need nothing. They follow from the commits.

## 2. Size (gzipped; raw in brackets)

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| **list**: built events, sessions, levels, plans | 603 KB (6.6 MB) | 208 KB (2.2 MB) | 142 KB (1.8 MB) |
| **reads**: everything else | 5.2 MB (18.7 MB) | 1.6 MB (5.5 MB) | 2.9 MB (10.5 MB) |
| of which ledger versions | 633 KB | 6 KB | 1.67 MB |
| ledger with each line stored once | 34 KB | 5 KB | 59 KB |
| newest 300 events alone | 36 KB | 26 KB | 22 KB |

- **Best split:** `list` first, `reads` behind it. The phone then builds nothing for the first rows. `restore()` already accepts `built`.
- The first screen draws 20 rows, but its folds and counts come from every event. A smaller first file therefore needs page changes.
- `list` should also carry `intake/later-work.md`, because "Not milestones yet" reads it.

## 3. Time to make it (measured here, not on a runner)

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| Read side from nothing | 3.4 s | 0.3 s | 0.3 s |
| Read side from the previous index | 0.1 s (0.3 s median over 49 real pushes) | 0.2 s | 0.1 s |
| Build the list | 2.8 s | 0.2 s | 0.2 s |
| Gzip | 0.9 s | 0.3 s | 0.5 s |

Making it from nothing takes about 7 s at most, so the first version needs no update path. The updated index equalled the whole one. I infer about a minute per job with checkout.

## 4. Time to show it
Setup: Chromium at 390x844, CPU slowed 4 times, HTTP/2, empty device. Figures are the median (spread). First-row runs are n=5 (n=6 for Service-Desk on 4G); "confirmed" runs are n=3. "4G" is 9 Mbit/s with 170 ms delay.

**First readable rows, seconds**

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| 4G, index only, page loads as today | 4.4 (4.2-5.0) | 3.8 (3.7-4.0) | 3.5 (3.4-3.5) |
| 4G, plus list asked at once and modules preloaded | 2.7 (2.5-2.9) | 2.3 (2.1-2.3) | 2.1 (2.1-2.3) |
| 4G, plus code bundled and minified | 2.3 (2.1-2.5) | 1.9 (1.8-2.1) | 1.8 (1.8-1.8) |
| Weak, index only | 13.3 (13.3-13.5) | 8.8 (8.7-8.9) | 7.9 (7.8-7.9) |
| Weak, early list and preload | 11.3 (11.2-11.3) | 6.8 (6.8-6.9) | 6.4 (6.3-6.5) |
| Weak, bundled | 8.9 (8.8-9.1) | 4.7 (4.6-4.9) | 4.3 (4.3-4.6) |

**Two more weak-network runs on Service-Desk, bundled:**
- Other calls held until the list lands: about 7 s.
- A 95 KB list of the newest 300 events: about 4 s.

**Whole list confirmed current, no longer grey, seconds (early list, preload)**

| | Service-Desk | Model-Lab | Personal-Org |
|---|---|---|---|
| 4G | 90 (85-91) | 13.5 (13.5-14.3) | 14.3 (10.5-15.0) |
| Weak | 119 (118-121) | 27 (27-27) | 35 (34-35) |
| Today in the browser, 4G, one run | not run (27 min above) | 315 | 309 |

**New limiting steps:**
- **First rows: loading the desk's own code.** It is 63 modules, 2.1 MB raw, about 690 KB gzipped, imported 6 levels deep. The empty shell alone takes 2.8 s on 4G and 6.5 s on weak today. On weak, Service-Desk's 603 KB list comes next.
- **A hidden wait.** Today a kept list draws only after the first poll and up to 6 blob calls, because `loadPage` triggers no redraw. The prototype redraws at once. This would speed up every reopening too.
- **Confirming.** Service-Desk's own first read (359 blobs, 47 histories) uses all 6 calls of a cycle, so the branches wait for the next minute. Two ways past it:
  - Put the page's compare and branches ahead of it.
  - Feed the desk's own read from the index. 215 of the 359 blobs are already in it.

## 5. Freshness and failure

| State | What the owner sees |
|---|---|
| 5 pushes behind (browser) | Rows at once, greyed, "Checking for anything newer…" |
| Missing, damaged, other version | Today's first open: "Checking…", no rows, nothing untrue |
| List good, second file bad | Rows drew, then vanished. The product should keep them |

**Catch-up by the existing compare:**
- 1 and 5 pushes behind: one compare request.
- 17 behind: 2 to 3 requests. 50 behind: 7 to 8, and up to 3 minutes.
- Service-Desk was read at 0 and 1 behind only. The other two were run up to 50 behind.
- Commits ended the same every time. At 17 and 50 behind, 2 to 6 events cited a different supporting commit, because the commit order differs. The built events otherwise came out in a different order, which I did not trace on screen.

**Three risks to "never untrue":**
1. **Time-dependent states.** One check read "Running" in the index and "Stalled" in a later full read. The kept list already has this weakness.
2. **A well-formed but wrong index is believed for good.** The compare only adds to it. It needs a maker version, and the phone checking each text against its sha.
3. **Who can write it.** Anyone with write access to the repository could alter the index, so it needs its own protection.

## 6. What the server can pass
CPU measured in Node on this machine, not on Cloudflare:

| File | Today's blob path, plain JSON | Gzip as base64 text | Passed through unread |
|---|---|---|---|
| Service-Desk list | 115 ms | 4.3 ms | 0.7 ms |
| Service-Desk reads | 383 ms | 42 ms | 1.7 ms |
| Personal-Org reads | 197 ms | 22 ms | 1.1 ms |

- **Today's path can't be used under a 10 ms limit.** `github.js` decodes the body to text, and `api.js` turns the whole answer into JSON twice, once only to count bytes (line 391). It would also corrupt raw gzip.
- Pass-through costs little beyond the Access check (0.4 ms). The phone unpacks the file.
- `callFunction` gives up after 30 s. Service-Desk's second file landed 47 s after opening on weak, so it needs a longer limit or smaller parts.
- GitHub's 100 MB raw limit and Cloudflare's limits come from the research report. I did not check them.

## Your four additions
**1. Storage growth** (50 real Service-Desk pushes, 14 days)

| Way | Stored as sent | If GitHub packs with deltas |
|---|---|---|
| One gzipped file set rewritten | 284 MB | the same |
| Plain text rewritten | 285 MB | 11.6 MB |
| Closed chunks plus newest | 46 MB | 6.1 MB |
| Chunks, with the index's own commit written as a mark | 12 MB (4.9 first, then 0.1 MB a push median) | not run |

- The mark matters because about 1,250 events name the head commit in their source, so they change on every push. With it, about 5 do.
- When GitHub repacks unreachable data is unknown.
- A release asset would add nothing to git. Upload the new one under its commit's name before deleting the old, so there is no gap. The redirect through Cloudflare is untested.

**2. Triggers**
- 46 of the last 50 pushes were made by asks-merge's token, so a push trigger alone would miss them.
- Governance runs that asks-merge starts by dispatch began 2 to 4 s after the merges I compared. **Do the same for the index job.**
- In the records, those dispatched runs' completion started no `workflow_run` job (0 of 18), so don't chain from governance.
- The 15-minute schedule really ran every 14.5 min median, 24.7 at most.
- Simulated share of time behind: 0.25 to 0.5% with dispatch, 2 to 3% with a schedule alone. At most 3 pushes fell in any 25 minutes, so one compare closes it.

**3. CPU:** see section 6.

**4. Public and private**
- Personal-Org's busiest month was 28 pushes, so about 28 billed minutes. A 15-minute schedule there would use about 2,900, so use push only. It has no asks-merge.
- The portfolio's page keeps no event list, so it needs no index.
- On the public repositories, the index holds only what is already public.

## Smallest set of product changes
1. **New `src/tools/` index maker** plus one workflow in each of the three repositories (push and dispatch; `contents: write`). The maker should run the desk's own reader and page code.
2. **asks-merge** dispatches it after a merge, as it does governance. That file belongs to the model.
3. **`src/functions/api/index.js`, `src/lib/api.js`, `src/lib/github.js`:** one Access-checked, pass-through read.
4. **`src/lib/scheduler.js`:**
   - ask for the index when the device holds no read;
   - draw it at once and hold the page's own reads until the second file lands;
   - then read the compare and branches first.
5. **`src/public/sandbox.js`:** fetch and unpack.
6. **`src/public/index.html`:** ask for the list early and preload the modules. This is the cheapest gain, 1.4 to 2 s on every open.
7. **Later:** bundle in `src/tools/build.mjs`. This reverses the "no build at deploy" rule, so it needs a ruling.

S-025's AC4, AC6 and AC7 would need rewording. I infer the owner's "Cloudflare keeps no copy" rule holds, with `no-store` on both sides.

**My recommendation:** changes 1 to 6. Store the index as a release asset if the redirect test passes, otherwise as marked chunks. That gives rows in about 2 to 3 s on 4G. On weak, expect 6 to 7 s for the two smaller projects and about 9 s for Service-Desk (measured 9.4 with its other calls held back).

## What surprised me
- The desk's own code, not the records, becomes the main wait.
- The built list is far smaller than the texts behind it.

## Not tested
- A real runner, a real Cloudflare deploy, a real iPhone or Safari, and leaving the app mid-load.
- The Access sign-in, which comes on top on a new phone.
- Release-asset fetches, and how GitHub repacks.
- Opening from home, or with runs at work; the fake returned none.

**Modelled, not measured:** GitHub's delay was set at 200 ms a request, 400 for a tree, 600 for GraphQL. The network and CPU slowing did not reach the page's background worker, so confirm times may be slightly low. Personal-Org's 4G confirm runs, and some Service-Desk ones, shared the machine with other work.

## Housekeeping
- Nothing was committed or pushed.
- I made about 14 plain REST reads: pull request lists, run lists, one commits page, a branch and a ledger. One GraphQL read was refused, and I did not work around it.
- My disk use briefly reached about 780 MB, over the 500 MB limit. I stopped that run and redid it smaller. It is now 2.8 MB.
- **Process 9492 (`node server2.mjs`) is still running, and I left it alone.** It isn't one of the processes I recorded starting. Its environment points to the sibling folder `exp-reads`, but it runs from my folder. I have deleted the page and index files there, so whoever owns it may need to restart it.

Scripts and raw results are in /tmp/claude-0/s/833008158648/scratchpad/exp-index:
- `index.mjs` (the maker), `build.mjs`, `drive.mjs`, `gh.mjs`, `patch.py` (the page changes), `run.cjs`, `replay2.mjs`
- `results.jsonl` (every browser run)

