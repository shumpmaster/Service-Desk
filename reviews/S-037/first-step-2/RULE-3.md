# S-037 AC3: the third rule this trial runs under

This is the whole rule. It takes the place of RULE.md and RULE-2.md. Written and frozen on 26 December 2026 before the full run under it, and not changed after. Still a trial; nothing here is approved.

The reader is Service-Desk's own code at commit 5cb63e43, `src/lib/` and `src/public/timeline.js`, without S-036, which will change it.
- **Here:** in the new records, or read from GitHub because it is newer than the list.
- **Old:** on main and not here. A record over 800 KB, new or changed, counts as old.

## 0. When a step loses its grey early

Only if all of this holds:
- **Built and equal.** The phone built it from what is here. If the list has it, it is the list's own, field for field and in the same phase, milestone and sprint by name, and the job named it. For a session's start this takes in the session itself (ended or not, name, context, handover) and whether its rows are listed; for a handover, whether it is listed. Not compared: its number, and main's commit inside its addresses.
- **In the days covered.** Its time is on or after the first day of the new records.
- **Part 2** greys nothing it could rest on.
- **Part 3,** if the step is newer than the list, or its own record or pull request changed since: all it follows is here. A merge counts as changed when its pull request is.
- **Its host is confirmed too,** where it is folded into another step: it stands where that one stands.

## 1. The places the list's own reader follows

| # | The step's field | Comes from | In the code | Rule |
|---|---|---|---|---|
| 1 | Milestones of a commit or merge | The spec its `Spec:` line names; a merge's only where its pull request has no words | events.js `commitMilestones` | Spec here |
| 2 | Milestones of a pull request | The spec its merge commit's `Spec:` line names | events.js `specOfMerge` | Merge and spec here |
| 3 | Opener, support and session of a pull request | Its head commit; else the newest commit of the session its words link | events.js `viaCommit`, `agentsOf` | Head here, and that session all here; and no branch stands at a commit neither here nor in the list, where the opener comes from the words |
| 4 | Head and commits of a merged pull request | What its merge brought in | timeline.js `withMerges`, pullcommits.js `lineMerges` | Merge and its parents here |
| 5 | Title, time and milestones of a merge | Its pull request | events.js, merges | The pull request here |
| 6 | State, support and links of a branch | Its pull request and head commit | events.js, branches | Matched by commit; head here |
| 7 | What a commit is folded into | Its merge, a hand-back, a branch whose head it is, a record step | eventreader.js, pullcommits.js `rollsOf` | Its parents here |
| 8 | Piece of a pull request's verdict | The spec its pull request's commits name | recordevents.js `prSpec` | Those commits and specs here |
| 9 | Piece of a review or round | A spec named by its folder, file name (`s037`) or any heading | reviewrounds.js `pieceOf`, `specParts`, `otherDirRounds` | Every such spec here |
| 10 | A spec's fields, when two files have its number | The first of them in main's order | eventbase.js `specField` | Main's order kept; both here. One of them added, deleted or renamed while another is old greys the spec's steps |
| 11 | When a spec was drafted and frozen | All its older changes, those taken back included | recordevents.js `frozenBy`, `placedFile` | **Never early once main has anything newer** (part 2) |
| 12 | A card and its ruling | Each other, by name, and by the card's own `item: gate: card:` line | recordevents.js `cardOf` | Other half here; a new ruling stays grey while an old card of its piece is still open |
| 13 | A card's time, a research record's author, whether `_critic-checks` makes a step | The dispatch log | recordevents.js `cardLineOf`, `roleLine`; reviewrounds.js `logNames` | New ones stay grey while an older month's log isn't here |
| 14 | A log line's links and state | The record it names; later lines and files of its piece | recordevents.js `logEvents` | Record here; line not dated before the days here |
| 15 | What a cold reading is folded into, and its piece | The question, ruling or card its folder or name gives | reviewrounds.js `criticCheck` | That here |
| 16 | What a gate view is folded into | The gate's card, or the graduation ruling that names its case | recordevents.js `caseRuledOn` | Card here, and no old graduation ruling |
| 17 | Records of a review | Other files of its folder | recordevents.js, reviewrounds.js | No old file in its folder |
| 18 | Records of a round, and rounds told in one line | Any verdict file or ruling that tells of that round | summaryrounds.js `join` | One-line rounds never new. A new or changed round stays grey if its spec is one **the job names as told of by an old verdict file** |
| 19 | Whether a review makes a step at all | An experiment with its folder's name; another file with the same text | reviewrounds.js `registrations`, `seenText`; recordevents.js `ownerWordsEvents` | No such old file |
| 20 | Who wrote a record, and when | The commit that added it | eventbase.js `writtenBy` | That commit here |
| 21 | Who decided, on a ruling marked `Proxy:` | The ledger and the operating model's version | recordevents.js `uptakeIndex` | Always grey when new; the list's own too once either changes |
| 22 | A ledger ruling | The ledger's older versions | recordevents.js `ledgerFirstHeld` | Never early |
| 23 | Piece and support of a session's start | Every commit of that session and the files it added | sessionevents.js `bySession` | Session all here, and begun in these days |
| 24 | A handover's session, piece and support | Its writer's session | sessionevents.js | That session all here |
| 25 | Phase, milestone and sprint; a folded step's are its host's | The plans, and the pull requests they name | eventnumbers.js, eventreader.js `sprintsOf` | **Finished projects' plans are not here.** The job names their milestones and sprints; a new or changed step that names one stays grey |
| 26 | A commit's links and state | The pull requests that hold it; whether main does | events.js 150-152, 226, 238 | As 4 and 7 |
| 27 | Whether a step is a merge or a commit at all, for a squash | The pull request that names it as its merge | events.js 147 | As 5 |
| 28 | Who and when of a "drafted", "frozen" or "registered" step dated by a merge | That merge's pull request | recordevents.js 372-384 | As 4 and 5 |
| 29 | A branch known only through a pull request | All the commits its merge brought | events.js 340-350 | As 4 |
| 30 | A session start's links, and the session's handover | The handovers that name it | sessionevents.js 199 | As 23: a session with an old handover isn't all here |
| 31 | Piece of a round told in one line | The spec in that line | summaryrounds.js 241 | As 18: never new |

The step's own fields need nothing else. Names anywhere else (in a message, in a pull request's words, in a record's text) don't count.

**A plan is a finished project's** when every milestone of its own in section 3 is marked reached. Today: Service-Desk's P-001 and P-003. One changed in the days covered stays in. The reader opens docs/PROJECT.md for no step, so a change to it greys nothing.

**The specs told of by old verdict files:** every spec named anywhere in an old `reviews/<n>/reviewer.md`. That is more than those whose rounds it tells, and takes under 300 bytes, so it is both cheap and safe.

## 2. When something newer touches or names what is old

It counts when something newer: changes or deletes an old record; adds a file to a review folder that has old ones; adds a record whose other half is old (12, 15, 16, 19); adds a file whose adding commit is old; adds, deletes or renames a spec file while another of its number is old; names an old spec in a `Spec:` line; stands a pull request at an old commit; is a new or changed record over 800 KB; changes an old pull request; or names, in a commit's `Agent-Session:` line, a pull request's words, session lines or a handover, **a session that isn't all here**.

- **Then every step of the same spec, pull request, session, branch, question or piece of work stays grey,** and all folded with those. For a session named this way: that session's steps.
- **Sessions count like records.** A session is all here when the list ties no old commit and no old record to it.
- **A spec changed and changed back** shows in no comparison GitHub gives. So with anything newer on main, every "drafted" and "frozen" step stays grey, and so does a newer commit dated on or before the last day any spec was frozen on (for old specs the job gives that day), each with all folded with it.
- **All steps stay grey** when something newer reverts a commit that isn't here, as the list never says that commit's spec; when an old file tied to nothing changes; when an older month's log changes; when a new or changed plan names a milestone or sprint that a finished project's plan names too; or when over 100 pull requests changed.
- **A branch at a commit neither here nor in the list** isn't drawn. A pull request whose opener comes from the session its words link then stays grey. The build should use the head commits GitHub's list of branches already brings, and count such a commit's session as not all here.
- **The ledger apart:** its own steps are never confirmed early (22), and it is followed nowhere else but 21.

## 3. What the phone must know that isn't in the new records

**The job says it, inside the new records** (counted in their size): finished plans' milestones and sprints; the specs old verdict files name; the last day an old spec was frozen on; which specs here have every change here.

**The phone works it out:** the order of files (main's tree's own); the order of commits (from main's head, the latest next, as GitHub lists them); which branches main holds (their head is here). Checked on six pairs of used points: no commit and no file out of place.

**The build must read it from GitHub, one request each:** the text of each record new or changed; the history of each new record (who added it) and of each new or changed spec; the list of branches, one for each 100; each session file new or changed. Today's page reads the same. Beside them, as today: main's tree, the comparison of commits, and the pull requests changed last. The run counts them at every point.

**Not a real phone's:** the trial takes those answers from the whole copy, so it can't show a step going wrong because an answer is late or missing. The build must keep all grey until each is in.

## 4. What is measured

- **Thirty fresh Service-Desk points, at 1 and 5 pushes ahead,** drawn by fresh3.mjs with seed **31415927**, written down before the draw (mulberry32; one from each of thirty equal parts of the 430 pushes still free, none within two pushes of the 145 used so far; none free after push 967): 242, 270, 303, 308, 337, 377, 399, 409, 427, 457, 483, 521, 552, 564, 585, 608, 639, 654, 693, 702, 734, 754, 781, 796, 827, 841, 862, 906, 920, 940. Not looked at before the freeze.
- **Real history:** Service-Desk at 30 points spread evenly by push from 15 days after its start to 50 pushes before now, each at 0, 1, 5, 17 and 50 pushes ahead. Model-Lab and the operating model at 30 points for each distance (fewer where history is too short), from 4 days after their start. New records of 14 days, fewer if over 1.5 MB, never under 3. Those two again at 3 days.
- **Since 1 December:** Service-Desk, up to 30 points for each of 1, 5 and 17 pushes ahead.
- **Made-up cases:** all in cases.mjs and cases2.mjs, each alone; all but those with a list of their own in one go, and again without those that grey everything; two cuts at the window's edge. Service-Desk at 10 points (237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109) and the operating model at 5 (8, 24, 40, 55, 71), 14 days; Model-Lab at 5 (70, 85, 100, 114, 129), 3 days.
- **The bounds, on the old thirty and on the fresh thirty each by itself:** no wrong step; at least 9 in 10 of the newest two weeks' steps confirmed at the middle point, at 1 and at 5 pushes; all grey at no more than 3 of 30, at 1 and at 5 each; the new records under 1.5 MB.
- **Wrong:** a confirmed step that the full reading lacks, or has with any other word, mark, place or session.
- **Control:** the same with parts 2 and 3 off. It must go wrong. The stand-in commit at the window's edge is taken off its counts, never off the rule's.
- **Order:** fresh points and made-up cases first (lane.sh). Every lane ends at the first wrong step.

## 5. Before the freeze

- The cases and one real point of each project (Service-Desk 1109, Model-Lab 114 at 3 days, the operating model 55) were tried, for script errors and wrong steps. The shares were on the screen in part and weren't used.
- **One wrong step came up in the tries,** in the reviewer's fifth case: a commit folded into a merge whose milestone changed. That was a gap in the rule, not a slip: hence part 0's last line and 25's "a folded step's are its host's".
- **Known and not covered:** pull requests' titles and words are today's at every point, and deleted branches are missing, so only the made-up cases test those. A fault in the reader itself shows on neither side.

## 6. The frozen script (sha256)

    b9a9993da5e20fa0f52aa8d9e804f12a936e33086349747c9f3f15def976e44a  rule.mjs
    eba9c5bdcc107fb9493a734e11638fc44005943137e90450a0610e051e87a450  lib.mjs
    a983c6c5d60e877c8cc4aa073b4870b006d0f99511bedf48ad3cbffcf5147ba2  rl.mjs
    ff077eb14b70daa40e5e73ae91e5ceeb9206b88cf7d56776523038bef495bcca  run.mjs
    2769855b240979dc186eae9741b32cc43381f9ec9da0d32b4007409d74175cc7  cases.mjs
    e19724b411936c1c25681e21fc9bcacf939f2e65190726e5928adea95165b33f  cases2.mjs
    2bad4f175e7e1b02a4ccd395f4b700c999e5dceac465f805565ecb0fd0b695d9  runcases.mjs
    9d7cd48141c57fc25eb63ffb0b3b1d4c5d36387162c0cab2fadcbbbeb94ed473  fresh3.mjs
    0038ca37410d745d7aba230414eaa0f72a83d267c9ce60c8602f29bed7e433ca  fresh3.json
    62696aec7d1defce8b827b090b697f6030682f56f61ad962b60f840a4e9363b4  lane.sh
    df9dffb0d462d567030a6ae04f45dd036dd4f7d97ee555217d6d93d3efced462  sum3.py
    9dd37f2b25604b20f4f81a64ddb2f2c732eaa0999a7bad6080baecb95fe79a8f  pulls-Model-Lab.json
    32af3314f7830bcd11abe44ce773b56227fc8bdeba76ea90fa4cde5d9a467230  pulls-Personal-Org-Operating-Model.json
    b0a80fbb1cbf81d7d25a83ea8f4d5f06cb79913dc0f2d77d7ad704a964676f1c  pulls-Service-Desk.json
