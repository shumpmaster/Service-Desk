Verdict: PASS
Outcome: S-034's checks can be locked as they stand at b1bf05b8. No criterion is left without a check, none asks more than the frozen words, and I found no skip or weakening. Two things need a small test of the Builder's before the build is accepted, and one line of the plan about "Done" needs a reading first.

I judged this by reading. I ran nothing, so the 39 red, 12 green, 50 of 51 and 17 caught are your figures. Base path: scratch/ca34/. Check files are in tests/acceptance/S-034/.

**Blocking points:** none.

**Your questions**

*Does each criterion have a check that fails for the right reason?* Yes.
- **AC1:** five screens are compared word for word with the same pull request on an ordinary branch. The ordinary one must itself be on the screen (s034-list:22), so two wrong screens can't agree their way to green. The counts, its own row, the board's step and the phone notice are held too.
- **AC2:** s034-list:39-56 and s034-notice:22.
- **AC3:** s034-list:58-63 and s034-notice:27, for a verdict missing and for one asking for changes.
- **AC4:** s034-since, all of it, with L-0212's readings 1 and 3.
- **AC5:** all 22 releases to GitHub's own times, and the 20 others (s034-weekly:51-61).
- **AC6:** s034-ready.

*J1's awkward cases:* all held.
- A fork, another base branch, and #611's merge with no verdict are held on releases.
- Ready, draft, ready again is held on ordinary branches (s034-since:50, s034-weekly:56). That is enough, since there is one rule.
- #628's three moments are held, plus its merge.

*J2's awkward cases:* all held but half of one.
- "A draft the desk never saw" is held between two reads (s034-since:44).
- "While the phone was away" is not tried: no check closes and reopens the page. Today the desk keeps no open pull request's time on the device, so a reopened page asks afresh and nothing wrong follows. See can-wait 1.

*Does any check ask more than the plan?* No. The strict ones each rest on frozen words or L-0212: pages 1 and last only, one ask while `updated_at` stands, and 15 minutes after a refusal.

*Is the unsteady list check mended without hiding a fault?* Yes. Only "checked N s ago" loses its number, on both sides (s034-list:21). The word "checked", and every waiting time, count, link word and button word, is still compared.

*Are AC6's fingerprints sound?* Yes, for that base.
- The records, commit times, run number and moment are all fixed. The real maker makes the files.
- They are hashed unpacked, so Node's packing plays no part.
- The version is asserted separately.

*Any skip or weakening?* None. `S034_TRIAL` changes what a check reads only when it is set. Make sure neither the build's run nor CI sets it.

**The three not covered**

1. **S-026's price of 2: a test before the build is accepted.** The desk adds up its reserve kind by kind (src/lib/scheduler.js:1435-1460), so a new read left out of the sum shows nowhere. The Builder's own test will do: with one listed pull request's moves due, the reserve is 2 higher; once they are read, it is not. The Reviewer then takes the price out and sees that test go red.
2. **"Done" and "since you last looked": one small Builder's test, after the reading below.**
   - "Since you last looked" already has a test (tests/desk/j24-since.test.mjs:100, :115). It only has to stay unchanged and green.
   - The records' half of "Done" (src/lib/board.js:961) has no test that I found in tests/desk. It needs one with a merged `item/` pull request.
3. **The real week over every project: the Reviewer can hold it.**

**A reading needed before the Builder starts.** The plan says "Done" still leaves out merged `item/` pull requests (specs/S-034.md:65). That is true only of the rows made from the records. S-001 also moves to Done any card seen to stop waiting while the page is open, and any card marked on the device (specs/S-001.md:8968-8969, :8981-8984; src/lib/board.js:1244-1265). Neither has an `item/` exemption. Release pull requests now become such cards, so one merged while the board is open will show in Done, and a card only seen to go is gone again after a reload.
- **My advice:** record in the ledger that :65 means the records' rows alone, and that the other two treat a release like any pull request.
- Don't write a check that Done never shows one. It would force the Builder past S-001.

**Can wait**

1. If the Builder keeps the ready times on the device, he adds a test that closes the page, moves `updated_at`, reopens it and sees a new ask. `openDesk` already takes a `store` (s034-desk.mjs:26), but `deskWith` doesn't pass one on.
2. No check opens the bell's sheet, though AC1 names it. The plan asks only that it shows what it already shows, so the Reviewer can look.
3. The README says these files are never edited once locked, and also that AC6's fingerprints "are taken again" if a later plan changes the lists. Say how: by the Check author, under that later plan, from the code just before its change.
4. The checks accept "Waiting for you" as well as "Waiting on you" on the release's own row (s034-list:31, s034-phone:42). AC1 says "on". The row must still equal the ordinary one's, so a wrong word could come only from a change to both.

**Not checked:** I ran nothing. I did not compare the two JSON files with GitHub, beyond counting 22 release branches and 22 moves to ready in the week's file. I did not recompute the fingerprints, or look at the phone screens as pictures.

**D-050 flag:** I passed S-034's plan. The "Done" line at :65 was in it, and I missed that it holds only for the records' rows. That miss is mine, so a fresh Critic may want to judge the reading.
