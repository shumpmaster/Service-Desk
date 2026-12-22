Both jobs are done and committed: round 3 on S-020-live-gaps, and the assertions job. One problem needs you: S-020-live-gaps conflicts with the combined branch I have (last section).

**Assertions job: build/builder/S-020-small-failures, e1f35c21..643970b4 (one commit, tests only)**
- **What changed:** the shape was far wider than 11. 299 assertions in 53 desk test files compared a page element with null or with another element. Each now compares a boolean, and its message says what was expected or what should not be there. Where a test already had a message, I kept its words.
- **How I found them:** I searched every file in tests/desk/. I also ran the 120 test files that touch page elements with a recorder, to catch comparisons between two elements. I left `notEqual(element, null)` alone: it fails only on null, so it has no page to print.
- **They still fail when they should:** I negated each of the 299 in a scratch copy, under `--max-old-space-size=1500` and a timeout.
  - Each one failed with a message of 100 characters or fewer.
  - With all of them negated for real, every one of the 53 files failed, with at most 27 KB of output per file.
  - I negated the comparisons; I did not undo any product lines.
- **Checks:** the 53 changed files give 841 passes and 0 failures. surface_guard and the v3 scope check are OK. No product code or locked test was touched, and the node_modules link was not added.

**Round 3: build/builder/S-020-live-gaps, ad1b4602..65a7cb9c (two commits)**

I also sent this earlier by message.
- **Closed stays closed (68437fd5):** a confirmed close stands unless a commit of main names that number, or the open list shows it again. Tested in v2.5 and v3.
  - A head commit on main now proves a merge only in one case: a merge commit that names no number was made at exactly that head, and no other known pull request has the same head.
  - Closed at the same moment another one built on its commits merges: v2.5 shows "not recorded". v3 shows "open" until its own pull request read says closed or merged.
  - I looked for the same mistake in the timeline's code only, and found no other place.
- **Checks' words (65a7cb9c):** your one sentence shows for open and merged alike, in v2.5 and v3. "Not read yet" stays only until the first read of the runs. Matched runs are listed as before.
- **Missing card's cost:** its one history and at least one version at every later opening are S-023 AC2's reads. They are outside S-025's "nothing changed" figure.
- **Checks:** the s020, s023, s025 and s026 desk tests give 471 passes and 0 failures. Undoing each of the three fixes (close stands, exact head, the checks' words) fails its test. surface_guard and the v3 scope check are OK.

**Not run, either branch:** the whole suite, the locked files, and the S-025 locked files.

**Needed from you: the join**
- A trial merge of S-020-live-gaps with e1f35c21 conflicts in `events.js`, `recordevents.js`, `tl-page.js`, `tl-sheets.js` (each with its public copy) and `src/public/timeline.js`. Your own trial was clean, so it may have used a different base. I resolved nothing.
- A trial merge of the two branches shows the same nine files and no test file, so the assertions change adds no conflict of its own.

Nothing here came from memory. Scratch files are in /tmp/claude-0/s/833008158648/scratchpad. The worktrees are /tmp/claude-0/s/833008158648/scratchpad/b10 (clean) and /tmp/claude-0/s/833008158648/scratchpad/b12 (only the untracked link).
