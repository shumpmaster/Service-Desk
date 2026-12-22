Verdict: FAIL
Outcome: The merged-stays-"open" fault is fixed, but the same change can now turn a pull request that was closed without merging into "Merged".

I read 5f1b356a..ad1b4602 only, and sections 2 and 3 of the builder's return as you asked. My runs used the real `createDesk` and `deskWorld` on made-up repositories.

**1. BLOCKING, about one line to fix: a closed pull request is redrawn as merged (v2.5, Personal-Org-Operating-Model).**
- **Steps:** #3 is closed unmerged, and the desk confirms it and draws "closed". Then #4, built on #3's commits, merges.
- **Result:** #3 changes to "Merged", reconstructed, and stays so for that opening. In v3 the same steps end "closed", because the full pull request read corrects it.
- **Cause:** `settleLeft` (src/public/timeline.js) looks for a merge before it checks for a confirmed `CLOSED`.
- **Fix:** let a confirmed `CLOSED` stand. With that check added in memory, all 33 tests in s020-live-gaps.test.mjs still pass, so none covers this case; it needs one. The case is rare, but it is a false record.

**The rest of the section 2 table**
- **My earlier finding is fixed.** The branch's tests cover a merge, a squash, two merges naming one number, and a merge naming none. All give one row, "Merged", in both v2.5 and v3.
- **"Matched by its head commit" holds** while the pull request was still open: its head reached main. Finding 1 is the exception.
- **"Closed, once the next poll confirms" holds.** Any merge into main would have moved it.
- **A rebase merge** reads "not recorded" in v2.5, neither merged nor closed.
- **Closed just as main moved (v3)** reads "closed" after the full read.
- I saw no doubled row.

**2. A missing card's cost: within the plan.**
- **Which budget:** the commit list and branches are the page's own reads. They wait at S-026's raised floor and share the six calls a cycle. The history and versions are the desk's own, priced in the reserve, and are S-023 AC2's reads.
- **Size:** one card stops after the commit list and first branches read. With 80 record files present, it read none of them for the page.
- **Several cards add up slowly.** Twelve missing cards in one project cost 12 histories and 12 versions but one commit list. All three projects would be about 77 commit-list requests, by the builder's counts, plus branches. S-025's first-open estimate leaves about 350 spare under 4,500, and that estimate already includes the list.
- **One strict reading to note:** S-025's "later open, nothing changed" figure allows no history read. A missing card adds one history and at least one version at each opening. S-023 requires them and they are not the page's reads, so I don't count it as a breach, but the return should say so.

**3. The key and the checks line**
- **Key's return address: right.** It uses the same path as the other Words links, and its test closes back to the project's page.
- **"The desk does not read its checks" is not strictly true in v3. Not blocking, but fix the words.** The full pull request read brings each one's overall check result, and the core Timeline already draws it as ✓ or ✕ (`checksMark`, src/lib/feed.js). What the desk lacks is the named checks. Suggested: "The desk does not read its checks one by one, so they are not listed here. They are one tap away on GitHub." In v2.5 the present words are true.
- **Open pull requests have the opposite fault. Not blocking.** They still say "not read yet", but the poll reads runs only on main's head commit (src/lib/github.js, "Workflow runs on the head"), so for an ordinary open one "yet" never comes. The commit message's claim that checks are read by an open pull request's head is wrong for this lookup. The same new words would suit both.

**Checks:** surface_guard OK. The four changed lib files match their public copies. I did not run the suite, the locked files or the S-025 files. My worktree is removed.

**Still open from last round:** the S-025 logs I found covered 17 of 28 tests, and the builder did not run those files this time. A full run is still needed before the merge.

