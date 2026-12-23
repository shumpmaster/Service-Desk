Verdict: PASS
Outcome: 61d8f9a7 on build/builder/S-027-place does what I asked. A phone with no list yet never builds one from a part read, and it is not left empty for good. The 28-row list is true as the Builder told it. My 200-questions case also holds on 3768463e (last section).

**Blocking findings:** none.

**What held on 61d8f9a7**
- **Can "whole" be true for a part read? No, by reading the code.** It is the reader's own "every part read" answer at the current head: the lists, the ledger, and every record's adding commit and text. The one exception is not new: a record that failed three times is given up and counted as read. In my trial "whole" went false when the new commit was seen, and came back only once the held record was in.
- **Can it never come true and leave a new phone empty? Not because of this change.** If a list page keeps failing, or commits keep arriving faster than they are read, "whole" stays false. Such a read could not be shown before the guard either. The first ready-made list comes already built, so the guard does not touch it.
- **Pull requests refused:** the list is still built. My trial showed 24 rows, they stayed while a new commit's records were read, then 28.
- **Short project:** by reading only, "whole" comes true as soon as its few records are in.
- **A whole list kept from an earlier opening** can still be built. The new test covers it.
- **The new test does guard the rule.** With the guard line removed in my copy, that test fails and the other 17 pass. With it in place all 18 pass. It uses no timing.
- **The comment on a rewritten main** now says what the desk does.

**The 28-row list: true as told**
- The 28th row is the new commit itself, "More research".
- The list was built while the read at the old head was whole, not from a part read.
- It said "checking" and carried the older time, 13:00.
- Nothing in it was gone from the finished list of 30. The two rows added later were the new research records.
- Whether it shows 27 or 28 depends only on which answer lands first. I saw both.
- Until the new read is whole, some rows still give the old head's state. For example, "A quieter bell" says open, then Merged. The "checking" label covers that.
- In this case the list was already whole when built, so the trial does not show the guard at work. The new test does.

**200 questions on 3768463e, record failing and record given, page first and home first**

| Case | Questions known at 180 s | At 240 s | Most calls in a minute | List grey |
|---|---|---|---|---|
| Record fails, page first | 0 | 200 | 6 | stays grey |
| Record given, page first | 0 | 200 | 6 | gone at the first look |
| Record fails, home first | 0 | 200 | 6 | stays grey |
| Record given, home first | 0 | 200 | 6 | gone at the first look |

- A failing record no longer slows the questions. On 8ce945cf only 97 were known by 240 s.
- While failing, the record is asked for once a check: at 0, 60, 120, 180 and 240 s.
- So the PASS I gave 3768463e by reading now has this trial behind it.

**What I ran:** my own first-list trial (a few short runs), s027-unfinished.test.mjs with and without the guard, and the 200-questions trial. One process at a time, no browser, in my own copy, now deleted. The repository is unchanged.

**What I did not check**
- The full suite, a browser, or a real phone or GitHub, for either commit.
- On 3768463e: the test files s027-grey and s023-waiting-since as they stand, a record GitHub never answers, and a rate limit on the record alone. I still want these before the pull request.
- The two branches joined.

**Open questions:** none for the owner. For the join, two notes from my last round still stand:
- S-028's exemption for taps on the bar and panel must come before the line that clears `lost`.
- Each new `deskY` note needs `movedY` beside it.
