## Outcome
I wrote S-025 draft 4 and pushed it as d9a410e7 on `build/definer/S-025`. It makes the blocking fix from round 3: on a first open, all of the page's reads are pinned to main's head at the moment the page is first shown. With that, the locked case "A push during a first open" passes whatever order the desk makes its calls in. The draft also answers the five non-blocking findings (N1 to N5) and changes nothing else.

Spec: /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md. It is one commit on top of 9d1463cf, with the trailers the brief asked for and no Co-Authored-By or Claude-Session lines.

Checks run:
- `spec_check.py status`: OK.
- `spec_check.py facts --base origin/item/P-005`: OK, with 0 specs frozen since the base.
- `surface_guard.py diff --range 9d1463cf..HEAD --branch build/definer/S-025`: OK, 1 commit.

## What changed, finding by finding
- **B1 (when a first open's reads start).** AC4 now says a first open's page reads all use the head the desk's poll holds at `page_shown_at`, or the first head it reads after that if it holds none yet. This applies whether or not any page read has started when main moves, and however many of a cycle's calls the desk's own reads take first. A rewritten main's reads are likewise pinned to the head where the rewrite was found.
  - I added one rule the case needs: if the poll finds more than one new head before a compare is made, each head is compared with the one before it, in the order found. Without this, a build could make a single compare from e88db7f8 straight to 131984fa.
  - The locked case now says the page is shown from minute 0, so its reads are pinned to e88db7f8 whatever calls happened before minute 10. It holds for any call order.
  - The second case, with only the minute-10 move, now also asserts `sha=e88db7f8` on every commit-list page and a single compare. That catches a build that drops its reads when main moves.
  - J2 now says that `page_shown_at` is the moment the reads are pinned.
- **N1 ("made again" and the ledger).** "Made again" now means the same path, blob or commit-list page at the same sha. J2's read kinds now say that docs/LEDGER.md's history reads and version blob reads are logged as `ledger`, never `history` or `blob`. The case says outright that the new ledger history read at 131984fa, needed because of fd1bc131, is not a repeat.
- **N2 (when the kept adding commit and the oldest commit from the new head differ).** AC4 now says the page shows the kept one, which is the commit that first brought the file into main, and makes no history read for it. A new Known limits entry explains the case: a later first open could date such a file differently on another device.
  - A new locked-check item tells the Check author to confirm with git, before locking, that no record file's oldest commit differs across each locked range: e88db7f8, ede68a51 and b9a001ee, each against 131984fa, plus e88db7f8 against ede68a51. Any file that differs is a stop back to the Definer.
  - I ran this myself over every file in the tree, not only record files, and recorded it as a new Fact. Zero files differ: e88db7f8 (4,658 files), ede68a51 (4,681) and b9a001ee (4,595), each against 131984fa. I did not run e88db7f8 against ede68a51 directly. It follows from the two runs against 131984fa for files still in the tree there.
- **N3 (baseline for the push figure).** The case measures each move against a first open at e88db7f8 with no move, in the same harness with the same key, floor and reset. AC7's push-figure bullet names the same baseline.
- **N4 (the freeze list).**
  - New open question 4 puts the two design removals to the owner: the list's own second "Checking" line, and At work now's "Checking" while the page's line already says it.
  - New open question 5 puts E3 to the owner: Build waits for it, and its third or fourth outcome stops the work.
  - New reading 11, next to reading 10, covers S-023:59. It reads "not finished" as the desk's own read not finished, with the due-entry records part of that read.
- **N5 (the capped-read case).** The 12,000 scratch commits now touch no record file: each changes only a file no `pageFileClass` pattern picks, or nothing. Only the commit list grows, by about 120 pages.

I also updated the draft note at the top and the brief section's "draft 3" to "draft 4".

## Open questions
- For the owner, at the freeze: open questions 1 to 5 in the spec. The first three are unchanged; 4 (the two removals) and 5 (E3) are new.
- For the Critic: the rule that several new heads are compared in turn is the one addition beyond the brief's wording. I made it so the case's two-compare assertion is decided by the spec and not by how a build happens to behave. It costs nothing extra in the case's ranges.
