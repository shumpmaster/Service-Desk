Round 3 on build/builder/S-020-live-gaps is committed: ad1b4602..65a7cb9c, two commits, worktree clean. I am now on the assertions job; this message is round 3's return, because a handback would end my run.

1. Closed stays closed (68437fd5). A confirmed close stands unless a commit of main names that number, or the open list shows it again. Tested in v2.5 and v3.
   - The same mistake was in how I matched by head commit. A head that reached main now proves a merge only where a merge commit naming no number was made at exactly that head, and no other known pull request has the same head.
   - One that leaves the list at the moment another built on its commits merges: v2.5 shows "not recorded". v3 shows it as last read ("open") until the full pull request read says, then "closed" or "Merged". If that read fails, the page's "Can't read" line shows with it.
   - I looked in the timeline's code only and found no other place that takes a head commit on main as proof of a merge.
2. Checks (65a7cb9c). Your one sentence now shows for open and merged alike, in v2.5 and v3. "Not read yet" stays only until the first read of the runs. Runs matched by the head commit are listed as before.
3. Missing card's cost, to add to the round 2 return: its one history and at least one version at every later opening are S-023 AC2's reads, the desk's own. They are outside S-025's "later open, nothing changed" figure, which is the page's.

Verified: s020, s023, s025 and s026 desk tests, 471 pass, 0 fail. Undoing each of the three fixes (close stands, exact head, the checks' words) fails its test. surface_guard and v3_checks scope are OK. Not run: the whole suite, the locked files, the S-025 locked files.
