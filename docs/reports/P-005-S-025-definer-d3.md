## Outcome
I wrote S-025 draft 3 and pushed it to `build/definer/S-025` at 9d1463cf, on top of 1cf34cc3. It answers the round 2 Critic's three blocking findings and five other findings, and changes nothing else. I read GitHub's commit list for main at 131984fa to its end, and it is the same as git's: the same 4,680 commits, in the same order. All three checks passed: `spec_check.py status`, `spec_check.py facts --base origin/item/P-005`, and `surface_guard.py diff --range 1cf34cc3..HEAD --branch build/definer/S-025` (1 commit, no problems). The next step is plan review round 3, and a FAIL there goes to the owner.

## What changed, finding by finding
- **B1 (a push during a first open):** AC4 has a new bullet, "A head move while the page's reads are under way."
  - Every read stays on the head it started at. The commit list's pages are asked as `commits?sha=<that sha>`, never `main`, and path histories and blobs are asked by sha too.
  - When main's head moves, no read restarts and nothing already read is dropped. In its next call the page makes AC4's compare of the head its reads started at with the new head:
    - `ahead`: the new commits and files are added.
    - `identical`: nothing changes.
    - Any other answer means main was rewritten, and only then are those parts dropped and read again. The parsed records are kept either way.
  - This replaces the build's drop of every page read when the head moves (scheduler.js:686). AC7's first-open bullet now says a push adds at most the push figure, and every part is still read within the 60 minutes, or within 60 minutes after the reset if the reads waited at the floor.
  - New locked case, "A push during a first open":
    - It uses the floor case's key (2,000 remaining, reset 30 minutes away). The first open starts at e88db7f8 (131984fa~10). The head moves at minute 10 to ede68a51 (131984fa~5), then in the first cycle after the reset to 131984fa.
    - Every part must be read within 60 minutes after the reset. No blob, history or commit-list request may be repeated, except the blob of a file a compare names as changed. Every commit-list page must ask for `sha=e88db7f8…`. The finished result must match a first open at 131984fa.
    - A second case moves the head once, at minute 10, with the key used by nothing else, and must read every part within 60 minutes.
  - J2's list of awkward cases now includes this one.
- **B2 (AC2's limit):** AC2's limit is now an order. On a first open, or when a rewritten main is read again, the page reads the commit list to its end, then the branches to their end, then the plan and spec headers, then the record files. No blob, history or ledger read for the page is made before the last commit-list page and the last branches page have answered.
  - The plan and spec headers now come after the two lists rather than first. Nothing is drawn until every part is read anyway (AC6), so this changes nothing on screen.
  - I removed the "about 140 pages a cycle, 14,000 / 29,000 commits" sizing, because it assumed the page had all 6 calls.
  - J2's log gets a `page: { <read kind>: n }` field, so a test can check the order from the log, call by call. The "Branches" and "A capped read" checks now test that order.
- **B3 (the commit list against git):** I read `commits?sha=131984fa…&per_page=100` to its end with `gh api` (GET only): 47 pages, 48 requests.
  - It gave 4,680 different commits. As a set it is exactly `git rev-list 131984fa` (nothing on one side only), and it is in the same order too.
  - This is recorded in specs/_S-025-github-checks.md (new section 6), in a new Facts bullet, and in the definition of "the commits main holds".
  - Checks item 4 now has the Build Reviewer repeat this comparison next to the 50 path histories. It replaces the compare of main with every branch head. The stop rule and Known limits say the same.
- **N1:** The push figure is now ⌈n/100⌉ + t + 2k + m + ℓ, where m leaves out the ledger. ℓ is 0 if the compare doesn't name docs/LEDGER.md, and otherwise 1 + v: one history read plus one blob for each of its v first-parent versions in the range. AC4's update rule says the same. The push check counts ℓ from `git log --first-parent`, and one push case uses a range with two ledger versions: b9a001ee to 131984fa, holding 70007a08 and fd1bc131.
- **N2:** E3 has a new outcome: "Anything not named above … goes to the Chief of Staff before Build." It also now says the fake GitHub follows E3's result. Checks item 1 no longer assumes `x-ratelimit-resource: graphql`, and the Check author builds that part of the fake only once E3's result is in. The stop rule now names E3's third or fourth outcome.
- **N3:** "About two weeks" is now "one and a half to two weeks" in reading 9, Risks and open question 3.
- **N4:** One request, `compare/818df643...131984fa?per_page=100`, answered `ahead`, 1,862 commits in all, 100 on the page, 300 files, and a `Link` header to page 19. So the 300-file cap holds with `per_page=100`. Added to the Facts and to section 3 of the checks file.
- **N5:** The branches query is the page's read, not the desk's own. In the build it is made only among the page's reads (`pageDue` and `pageState`, scheduler.js:640 and :680–710 at 225de94f). This is stated in Words ("The desk's own read"), in AC7's later-open figure (counted there once), and in the Facts.

## Open questions
- None new for the owner. The three in the spec stand.
- For the Critic: B1's locked case starts the first open at 131984fa~10 rather than at 131984fa, so that its head moves end at 131984fa. Its bound is the floor case's "60 minutes after the reset", not the plain first open's 60 minutes.

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/_S-025-github-checks.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-definer/experiments/P-005-E3.md
