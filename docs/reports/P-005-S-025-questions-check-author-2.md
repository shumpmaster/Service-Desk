Outcome: Question 1 is (b): listKey should not have held the Now row's time, and fixing that changes no spec's meaning. Question 2 is (a) on the reading: the frozen specs back laterOpenUnread's reading, and the build's early end of the greyed state is the work's matter. My locked test does not watch the greyed state or the as-of time, though, so once question 1's change is made it should pass on this case.

I edited and committed nothing, and I did not read src/, tests/desk/ or any Builder return. I read item/P-005 at 12ea1b75 in /tmp/claude-0/s/314175813734/scratchpad/wt-item, the Reviewer's round-5 verdict, the owner's ruling (decisions/questions/P-005-s025-checks-fix.md) and my earlier returns. I did not run the suite, because a run would show me the work's own output.

## 1. The Now row's time: (b), the test reaches past the spec

**What I meant listKey to hold.**
- It was meant to hold AC6's "Its rows keep their kept numbers and states until every part is read. Then the new list replaces it whole, in one draw" (specs/S-025.md:89), and item 3's "the kept rows and numbers unchanged until the read finishes".
- For that I keyed each row of the list by item, event, number and title. In round 4 I ended the rows at Now (s025-lib.mjs:267-272), following the Words' "from its first phase row to Now" (:19). That brought the Now row's title into the key, and with it its time. I did not mean to hold that time still.

**What the spec says.**
- AC5 (:75): "A minute's passing changes only the words that name times ('Read 1 min ago', 'Now · <time>')". That names Now's time as a word a minute is allowed to change.
- AC6 (:89) holds only the rows' "numbers and states", not the words that name times.
- AC10 and AC11 (:104-105) let the as-of time move as the desk's own reads finish, whatever the state of the page's list parts.

**What the test does.** The Reviewer's f1 probe shows the only change in the keyed rows at minute 1 is "Now · 8:00 pm" becoming "Now · 8:01 pm". As a result:
- `laterOpenUnread` takes minute 1 as "the change", so it stops checking the unread minutes there.
- `laterOpenErrors` then finds minute 1's rows unlike the last view's (s025-lib.mjs:304).

The test is counting a change the spec permits as the new list being drawn.

**The change, in one sentence.** `listKey` should key the Now row without the time in its title, for example as the bare "Now", so that the minute's passing AC5 allows is not counted as the list changing. Every other row should stay keyed by item, event, number and title. This changes no spec's meaning.

## 2. When the greyed state ends on a later open: (a), the test's reading holds

**What I meant laterOpenUnread to hold.** On a later open, a part of the list counts as unread until two things have both answered: the opening's first head read, which confirms or moves the kept commits, records and ledger (AC4 :59), and its first round's last branches page. The owner ruled on exactly this. The question put for "Correct the three" spoke of "a minute when everything has already been read again", and my return behind it said the counts are all 0 "once the poll has confirmed the kept head and the branches pages have answered".

**Which reading the frozen specs support: this one.**
- The Words (:19) list "the branches with their places" among the page's list parts. J1 hands over `unread.branches` as a part of its own (:177).
- A branch is drawn "from the branches read" (AC2 :38). On a later open those pages are read again in minutes 0 to 4, as "the page's read and not the desk's own" (AC7 :98; AC4 :66).
- Branches move without main's head moving, so a confirmed kept head does not confirm them. Until those pages answer, the branch part has not been read again.
- AC4 (:48) has the kept list greyed "while it reads what changed". AC6 (:87, :89) has it greyed "until every part is read".
- So ending the greyed state at minute 0 or 1, before the branches pages answer at minute 2, goes against AC4 and AC6. On that point the work must change.

**The as-of time is a different matter, and the build is right on it.**
- AC10 (:104) counts only the desk's own read and says: "The page's list parts are not among these parts: they are shown by the page's own being-read state (AC6)". AC11 (:105) takes its time "by AC10".
- So the time may move at minute 0 or 1, as built, and question 1's change allows that.
- That same sentence in AC10 is why the greyed state must carry what the time does not: how fresh the list parts are.
- I see no disagreement between frozen specs, or between a spec and the owner's ruling, so the owner does not need to choose.

**Whether the test passes once question 1's change is made.** It should pass on this case. My locked test does not watch the greyed state or the as-of time, so the early end of the greyed state does not by itself fail it. What it checks:
1. The kept list is drawn at minute 0.
2. `change` is the first minute whose keyed rows differ. Without Now's time, that becomes minute 3, when the Reviewer saw the rows change after the push.
3. "Not begun" and "No events yet" are forbidden in minutes 0, 1 and 2. `answered` = max(head at 0, branches at 2) = 2 gives minutes 0 and 1, and the move at 2, before the change at 3, adds minute 2.
4. Minute 3's rows must equal the last view's.

The only way it fails is if minute 1 or 2 draws one of the two phrases. The current run reports no phrase error at minute 0, and the Reviewer saw no row change other than Now's before minute 3, so I expect it to pass. I have not run it.

**What is not caught.** The early end of the greyed state is a breach of AC6 that my locked checks do not catch. It belongs to item 4's review checks ("AC6's drawing", the Design reviewer's measure, :148-ish item 4 in specs/S-025.md) and to the Reviewer. Locking it would take a new spec superseding my checks, not an edit to them.

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-025.md (:19, :38, :48, :59, :66, :75, :87-91, :98, :104-105, :177)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-lib.mjs (:267-273 listRows/listKey, :280-295 laterOpenUnread, :296-306 laterOpenErrors)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-page.test.mjs (:39-45)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/reviews/S-020-pieces/_reviewer-page-round5.md (F1, "Points the brief asked about", open questions 2-3)
- /home/user/Service-Desk/decisions/questions/P-005-s025-checks-fix.md (origin/main)
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/reports/P-005-S-025-questions-check-author.md and P-005-S-025-check-author-4.md
