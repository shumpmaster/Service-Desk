# S-038, first step 2: the listing run

27 December 2026. **RULE-38 has failed and no pass can come of this.** All cases were run once to the end to list every fault, with the rule unchanged. LIST-38.md and its checksums were frozen before it: only the stop differs from CASES-38.md.

**The machine restarted once,** at 02:12 UTC. Finished results stood and the run went on from there, with no script changed.

## 1. What came out
| | |
|---|---|
| Cases, points | 112 at 20 points; every case ran at one or more |
| Results | 1,890; a further 350 had nothing of their kind there |
| Confirmed | 1,285,849 of 1,557,664 steps |
| **Confirmed wrongly** | **98 steps, in 80 results, in 5 cases** |
| Read-back at 1144 and 1151 | Every note, answer and mark came back as written, and both gave the trial's results |

- **S-037's 63 all went wrong again** with every guard off, each at the very points it did then. With only the notes ignored, 52 did. The other 11 are held by the guards RULE-38 has beside the notes: those kept from RULE-3, and the 800 KB line.
- **Neither way: 43 of the 112 cases** never went wrong in either control, so they prove nothing. Six are new: 2a, 3a, 4, 5a, 7a and 8. All are in the list below.
- **Both cases with all in one push** were all grey at every point, by the 800 KB line. They say nothing of the notes.

**One kind of note left out,** beside the wrong steps above:

| Kind | Results wrong | Cases |
|---|---|---|
| spec | 209 | 18 |
| files | 153 | 14 |
| session | 134 | 9 |
| pull request | 92 | 8 |
| everything | 40 | 2 |
| commit | 32 | 3 |
| branch | 20 | 1 (new 5b) |

- **No kind is a gap,** but branch hangs on one case.
- **19 of the 34 single keys** broke nothing by themselves: `hs a d i t case spr li ls lc lr l rx bh in br up has head`. Those are gaps.

**A small gap in the read-back:** where an older pull request used the same branch, the list doesn't say so, though RULE-38 says it does. That was one `ph` key at each point. No result changed.

## 2. The wrong steps by cause
Lines are of Service-Desk 5cb63e43, unless a file of this folder is named.

### A. A merge whose second parent isn't on the phone: 19 steps
- **Case:** an old commit of main merged again by a pull request; 19 of the 19 points it ran at.
- **The read:** src/lib/pullcommits.js:42, `bySha.get(others[0]) || null`. It is reached from src/public/timeline.js:210-214 (`if (!m) continue`), before the reader proper begins. src/lib/events.js:277 then finds no head.
- **Class: looked for, not found, not noted.** The miss is dropped without a word.

### B. A branch the phone knows of and leaves out: 78 steps
- **Cases:** known only by a new pull request (20), the same but closed (20), put back at an old commit (38); all 20 points.
- **The read:** src/lib/events.js:337, "is there a branch of this name?". **It was noted,** as `b <name>`.
- **What failed is the answer.** The trial's phone leaves such a branch out before the reader starts (rule.mjs:149), so the reader hears "none". `unsure` on the next line knows better, but rule38.mjs:124 marks only the head commit and its session.
- **Class: asked and noted, but "known, not held" was told as "none".** So my first report was wrong to call A and B the same kind.

### C. A branch name given twice: 1 step
- **Case:** a branch rewritten, one deleted, new ones; Model-Lab 129 only.
- **What happened:** the case puts back the branch of an old pull request, and there that branch still stood. So the name was in the list twice, with two heads. The whole reading takes both, the phone the last one twice (rule.mjs:149).
- **Class: an input GitHub can't give.** The fault is the case's, in S-037's cases.mjs. It is counted as wrong all the same.

## 3. Would one keyed door have stopped them?
*By reading, not tried. "Door": every read goes through one place that notes the question itself, found or not.*

| Cause | Could it still happen? | The door that catches it |
|---|---|---|
| A | **No,** if the merges' own reading goes through it too | "The commit <sha>", asked for the second parent. The rule already treats such a key as not here |
| B | **Yes, with a door that only notes.** The question was noted already | "The branch <name>", but only if it can answer **three** ways: here it is, there is none, or *known but not held*. What the phone leaves out must be told to the door |
| C | Yes | None. The place that takes GitHub's list should refuse a name given twice |

**So the door ends the class of A, and the third answer that of B.** Nobody has to remember to note a read. Four things a door doesn't end:
- **Answers worked out ahead.** The merges, what each brought, and which commit placed another are worked out once, before any step exists. The door's note must travel with the result to each step that uses it. Otherwise A comes back in another form.
- **A record filed under too few of its keys.** The door then answers wrongly on both sides alike.
- **Reads of what isn't a record:** the clock, and the order of things where the first of several wins.
- **A read that can't have a key.** It stays "everything".

**Other places where a miss is dropped in silence today,** with no wrong step shown: pullcommits.js:30 and :104, eventbase.js:240, eventreader.js:125.

## 4. What a second trial through such a door would cost
**What must go through it:** the places READS.md lists, but for the few that ask of no record, and what a row draws from beside its step (its B1 to B6). In code:

| Where | Lines that touch records today |
|---|---|
| recordevents.js | 84 |
| events.js | 34 |
| eventreader.js | 32 |
| eventbase.js | 25 |
| sessionevents.js | 24 |
| summaryrounds.js | 22 |
| reviewrounds.js, pullcommits.js | 19 each |
| eventnumbers.js | 14 |
| **Together** | **273 of 3,210** |

- **Counted by a search for the names of the records' collections,** so give or take a fifth. This trial's hand-put notes changed 69 lines.
- **Beside those:** four functions of src/public/timeline.js (`settleLeft`, `withMerges`, `pullsPast`, `sessionFiles`), and `handoverOf` and `ownerWordsOf` in tl-sheets.js. By my estimate 40 to 60 lines.
- **The door itself:** my estimate is 150 to 250 lines. The filing code (filing.mjs, 144 lines) can be its base, so one code files and answers.
- **The hard part** isn't the number of lines but the four places that work out answers ahead: the merges, the placing of commits, the kept rounds, and steps that read earlier steps.
- **The runs:** the cases took about 55 minutes here, 24 December and the sizes a few more.

**Can it stay a scratch copy? Yes.** This trial's copy of the reader was one, and the product wasn't touched. Three checks can make it honest there:
1. The changed copy makes the first reader's list, word for word, at every point.
2. The reader is given the door alone, never the records. Then a read that goes round it breaks the run instead of passing unseen.
3. These 112 cases, with C's mended by whoever owns the cases, and the notes ignored as a control.

**What it wouldn't show:** how the real page fills the door, from GitHub's answers and with some of them late. Here a whole copy stands in for GitHub.

## 5. The cases that went wrong in neither control
- a revert of an old commit: ran at 19
- a revert of a recent commit: ran at 20
- an old verdict changed: ran at 19
- an old verdict deleted: ran at 19
- an old spec deleted: ran at 16
- an old ruling changed: ran at 14
- a commit that names the spec left out for its size: ran at 9
- an old card ruled today, its ruling absent before: ran at 9
- a ruling by proxy: ran at 20
- a deleted file added again: ran at 20
- an old file deleted long ago added again: ran at 18
- a ledger entry put in the middle: ran at 20
- a ledger entry about last week, at the end: ran at 20
- a long branch of old commits merged today: ran at 20
- a long branch merged inside a build branch, by hand: ran at 20
- a pull request opened, merged, closed and renamed since: ran at 20
- an old merged pull request renamed: ran at 19
- an old closed pull request opened again: ran at 9
- a new month's dispatch log: ran at 10
- a new piece of research on an old question: ran at 14
- the plan's milestones changed: ran at 10
- a recent spec moved to another milestone: ran at 12
- a second spec file with an old one's number: ran at 20
- opener: words of recent pull requests changed to name an old session: ran at 19
- session: the lines of a recent session name an old one's work: ran at 19
- card and research told by an older log: ran at 3
- gate: a view of the case an older graduation ruling names: ran at 2
- who decided: the operating model's version and the ledger change: ran at 20
- size: a new record over 800 KB: ran at 20
- size: a record over 800 KB changed: ran at 9
- log: a line dated long ago: ran at 10
- sprint: a plan names an old pull request as a sprint: ran at 9
- an experiment’s check in a folder of its id, the experiment changed: ran at 13
- size: a new record over 800 KB, with steps that name it: ran at 20
- branch: a new pull request from a branch at an old commit of main: ran at 19
- days: a new branch with commits far older than the days here, merged today: ran at 20
- sessions: a session of these days whose handover is written since, and one whose lines grow: ran at 20
- new 2a: a handover on record, and its session's end line lands later, with its times and snapshot: ran at 20
- new 3a: a pull request merged into another branch than main, and that branch merged to main later: ran at 20
- new 4: a merge takes a commit out of a branch's fold: ran at 20
- new 5a: a branch deleted and one rewritten, their commits held by nothing else: ran at 20
- new 7a: a round names a spec no file was here for, and the spec arrives: ran at 20
- new 8: a session at work passes 24 hours between the list and the opening: ran at 20

**Wrong only with every guard off,** so held by the guards beside the notes:
- an old spec moved to another piece and milestone
- an old spec frozen today
- an old spec frozen, its day not given
- a review file that gains a round
- size: S-001 changed
- size: S-001 changed, header too, with steps that name it
- size: one commit touches S-001 and other records
- card: a ruled card's own file changed to name another ruling
- all of them in one push after another
- all of them but those that grey everything
- third 1c: an old spec frozen on a day still to come, changed and changed back
- new 3b: an old commit, put on another branch by a squash and long on main through it, is given as a pull request merged now

## 6. The files
results/list.tsv has every result of Service-Desk and Model-Lab, results/list-wrong.jsonl their wrong steps, results/readback.jsonl the read-back. sumlist.py makes the tables. Of the third project there are only these counts: 415 results, 19 of them wrong, all of causes A and B.
