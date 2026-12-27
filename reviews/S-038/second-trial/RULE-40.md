# S-038, first step 2: the rule of the second throwaway trial

Written and frozen on 27 December 2026, before the run. It takes the place of RULE-39, which never ran: an audit found four faults in it (part 5). For this trial alone: nothing of it goes into the product. The plan is specs/S-038.md at e1a7606f. The reader is Service-Desk's own code at 5cb63e43, copied to `src/`. There it is handed one door and never the records.

**Words.** **Here** is in the new records, or read from GitHub because it is newer than the list. **Old** is on main and not here. The **first reader** is the untouched code; its reading of everything is the truth.

## 0. What the phone may know
**Only what a real one would.** The phone's code is handed two things and nothing else: the job's files, written out and read back, and GitHub's answers, each a request that is counted (`githubAt` in rule.mjs). TABLE-40.md lists every input, where a real phone gets it, and at which request. The whole reading is used in one place alone: to judge what was confirmed.

**Pull requests are read as the product reads them today:**
- **Service-Desk and Model-Lab (v3):** the newest 300 by the day they were opened, and GitHub's open list. Older ones are made up from the merges on main that name them.
- **The third project (v2.5):** the open list alone. All others are made up from their merges.
- **At the edge of the 300,** each new pull request pushes one out. Whether the page keeps a pull request is asked under its own key. Every number the edge passes counts as changed.
- **Making one up carries its notes:** its number, under which each merge that names it is filed.
- **S-036 AC6 would change this.** It has the list carry every pull request, in all three projects. This trial judges today's reading, as ruled. The first trial and the door's first rule judged a reading like AC6's.

**Session files:** the new records hold those that a commit of their days added or changed, whole, and they count in the size. Any other is "known, but not held".

## 1. The door (`src/lib/door.js`, `src/lib/filing.js`)
- **Every question goes by a key,** and the door notes it by itself on each step the asking place makes. A question outside any place, or of something the door doesn't know, stops the run.
- **An answer is one of three:**
  - the records;
  - none;
  - **known, but not held:** something on record answers, or may answer, that isn't here. Records may come with it, and still the third is noted.
- **A read with no key** is "everything" (`*`). Only through it does the reader get at all the records. Its answer on the phone is always the third.
- **What is worked out ahead carries its notes with it:** what merges brought, what brought each commit, the kept rounds, and steps that read earlier steps. Whoever asks for one takes all its notes.
- **What a row draws from beside its step** goes through the door too: its place, the session behind it, whether its rows are listed, the text it opens, the owner's own words, whether a merge went into main.
- **The four places that dropped a miss in silence** now get an answer:
  - a merge's second parent, when going over what the merge brought;
  - what a hand-back brought;
  - what brought a commit to main;
  - whether main holds the commit a branch stands at.
- **One code files the records,** for the job and for the phone alike.

**When the phone's door gives the third answer:**
- for files, by main's tree, which names every file with its fingerprint;
- for commits, pull requests and sessions, by the list, where it has a step of them; for a pull request by its branch (`ph`), only where the list's branch step links one that isn't here;
- for a branch that GitHub's list names and whose head isn't here: its name, its head and that head's session (cause B);
- else by the marks, 3 bytes for each key old records answer.
- **`now`,** when a time was left out for being later than now. The answer then turns with the clock, so on the phone it is always the third.
- A parent that main had before these records begin is a true answer and no miss, since that never changes (`be`). Its record is asked for under its own name, and that is a miss (cause A).

**The list of branches refuses a name given twice** (cause C), in the door and in the harness.

## 2. When a step loses its grey early
Only if all of this holds:
1. **The phone built it, and it is the list's own,** as the job named it. Everything the row shows that the reader gives is compared, as in RULE-38, 2.1. Not compared: its number, main's commit in its addresses, the line of what is folded in it.
2. **It is dated in the days the new records cover.**
3. **Nothing newer touches its notes.** A key is touched when something newer is filed under it, now or before it changed, or when a record that answered it changed or went. "Everything" is touched by any change at all. `now` is always touched.
4. **Or no answer it got on the phone was the third.** This is asked of a step with even one touched key, and of every step the list lacks.
5. **The step it is folded into is confirmed too.**

**What GitHub says changed is taken at its word.** A pull request "changed last" since the list counts as changed, whatever changed in it. The phone compares no words of old ones.

## 3. The guards kept from RULE-3, and why a door can't take their place
A door answers what is asked of it, from what it knows. Each of these is about something never asked, never told or not a record.

| | Guard | Why the door can't replace it |
|---|---|---|
| 1 | **All stay grey** when something newer reverts a commit that isn't here | The reader never asks what a commit reverts, so there is no key to note. The plan asks for this guard (S-038:39). I know of no step it saves in today's reader. |
| 2 | **All stay grey** when over 100 pull requests changed | GitHub gives 100 to a page. The door can't tell what is filed in those it was never given. |
| 3 | **All stay grey** when a new or changed record is over 800 KB | Its text isn't read, so the keys its words give are unknown. Main's tree gives only its path. |
| 4 | **A step the list lacks counts as newer only if its own record is newer,** and never if the new records already made it at the list's commit | The job read everything and didn't make this step, so something old stands against it. That is known from the list alone. The door speaks only for the questions asked while the step was built. |
| 5 | **A newer commit dated no later than the last day a spec was frozen on stays grey** | It may have frozen a spec that was changed back since. No comparison GitHub gives shows that file, so the door would answer "none". |
| 6 | **A step that turns with time alone** ("Stalled") is taken as it stands at that moment, from the time the list gives | Time isn't a record. This guard greys nothing: it only says what to compare with. |

**No longer guards, as the door has them:** RULE-3's session rules, its same-words rule and the rest of its parts 1 and 2; and a ruling marked "Proxy:", by the key `up` for the ledger and the model's version.

**What the door doesn't hand,** all outside this trial's reading. It stops the run if one turns up: workflow runs, deployments, statuses, a commit's own list of files, records not got, and an earlier list's sessions. Left out of the copied reader for the same reason: pull requests that left GitHub's open list with nothing yet saying how.

**Two reads aren't noted, by design:** the order of the numbers, as no number is compared, and a held commit named as a parent, as a commit's name stands for the same commit for good.

## 4. The one run (`run40.mjs`), in this order
One Node process, no browser, one worker at a time.
1. **The list, word for word:** the door reader against the first reader, at the seven points of steps 2 to 4. It is checked again before every count, and for every case with a list of its own.
2. **Size at 1158 and 417,** as in RULE-38: 14 days of new records, fewer if over 1.5 MB, the session files counted.
3. **Points 1144 and 1151 at 1 push.**
4. **Reported only: 337, 357 and 1127 at 1 and at 5 pushes.** A wrong step stops the run here too.
5. **All cases at all 20 points** (KEYS-20.md), and the one that no project here can have, on the made-up project.
6. **The read-back:** the job's four files at 1144 and 1151 (list, new records, notes, marks) written out packed and read back. Both points are judged again from those files and GitHub's answers alone.

**It passes if**
- the list is the same word for word wherever it is checked;
- no step is confirmed wrongly;
- at least half of the newest two weeks' steps are confirmed at 1144 and at 1151 each;
- notes and marks are at most 90,000 bytes, and 200,000 with five times the marks, at 1158 and 417. The 200,000 also holds with five times the old answers beside the marks;
- at most 1 in 20 of the steps dated in the new records' days carries "everything", at 1158, 417, 1144 and 1151 each;
- the read-back loses nothing and gives the same results;
- no old key is told by nothing: neither a mark, nor the list, nor main's tree. Checked at every point and in the read-back.

**If the shares fall below the bounds because the phone holds fewer pull requests or session files, that is the result.**

**The controls,** reported for each point and each case, with the same code:
- every guard off and the notes ignored;
- the notes ignored, the guards kept;
- each group of keys left out, and each key alone, on both sides;
- for the cases, each guard of 1 to 5 left out alone.
- **A push that does nothing** (one commit with a file the desk doesn't read) is judged at each point, and for each case with a list of its own. The steps it gets wrong without a guard are taken off that control. With the rule, it must confirm nothing wrongly.
- **A case counts as passed only where it bites:** wrong without its own key alone, if it was made for a key, else wrong with every guard off or the notes ignored. Those that never bite are named beside the result, not counted in it (`sum40.py`).
- *Named in the report:* a case that goes wrong in no control, a key or guard nothing goes wrong without, and each of S-037's 63 cases that doesn't go wrong again.

**The first wrong step, missed bound or other list ends the run.** When a run is taken up again, every saved row is asked first whether it should have ended it. Nothing is mended and run again. A script that breaks before it gives a result may be mended; the results given stand, and the new checksum is written down and told.

## 5. Seen before the freeze
**This trial's points and cases aren't fresh.** The first trial judged 1144, 1151, all 20 case points and 112 of the cases, and the rule was changed after it.

**Under this rule none of its points was judged, with one exception:** made-up point 48, the only place for `up`. It was judged many times while the code was written. Its result is known: nothing wrong.

**What the audit of RULE-39 changed:**
- **The clock.** A time later than now was dropped without a note, and a step could be confirmed "Stalled" that the whole reading calls "Running". Now `now` is noted.
- **Pull requests** were read whole, as the product doesn't.
- **Session files** were all taken to be on the phone.
- **The read-back** counted a pull request's branch as told by any step of that branch, and a loss stopped nothing.
- "Everything" was touched only when main had moved. The phone compared the words of old pull requests. The controls had no do-nothing push. The packed files lacked the names of steps the new records make and the list lacks.

**Found while mending, on points outside this trial:**
- **A pull request read now still counted as "not held"** if the list had a step of it. That was needless grey, no wrong step.
- **The read-back told a folder as held** when it had only a README, at Model-Lab 40. The reader doesn't count that one. Now both ask the same code.

**What was tried:**
- **The list, word for word,** at Service-Desk 200, 700, 1000 and 1060, Model-Lab 40 and 121, the third project's 30 and 62.
- **One push at Service-Desk 1060, Model-Lab 121 and the third project's 62, five at Service-Desk 1000.** None wrong.
- **All cases on a small made-up project** (`toy/make.mjs`), read as v3 with a limit of 20 pull requests, with and without a dispatch log, and as v2.5. None wrong.
- **The key cases** at Service-Desk 700, Model-Lab 40 and the third project's 30, the cases about branches at Service-Desk 700. None wrong.
- **The whole runner** on the made-up project, with its points and places changed.

## 6. Not tested here
- The "waiting on you" tag and the dot for "new": neither comes from the reader.
- Old titles, words and deleted branches aren't on record. Nor is every day a pull request "changed last": I know when each was opened, merged, closed and last pushed to, but not when it was commented on. A real phone would grey a few more.
- A page whose open list lost a pull request that nothing explains yet.
- GitHub's answers come from a whole copy, so none comes late.
- The time it takes on a phone.

## 7. The second run
**Added on 27 December 2026, before the second run. Parts 0 to 6 are as they were for the first.** The rule's code, the door and the reader are byte for byte the same.

**The first run stopped and stays on record as stopped, not passed.** At Service-Desk 334 one step was confirmed wrongly. The case gave one open pull request two texts: its words said one milestone, its body another. Its results on real history don't count here. Only this run's do.

**So this trial's points are less fresh still.** The first run judged all of steps 1 to 4, point 237 and 35 cases at 334.

**What changed is the cases, for their whole class:**
- **Words come from the body** wherever a case gives a pull request a text. One function makes both, so no case can hold two.
- **Two more kinds of input GitHub can't give** turned up when every case was built, and one more by reading. All were mended before the freeze (KEYS-20.md, part 7).

**One check is new, and it stops the run.** It is asked of every list and every push, for every pull request, open or not:
- its words are its body's, its state fits its dates, one merged has a merge commit, an open one has a head commit;
- every commit named exists, and no number or branch name comes twice;
- by the push, no pull request has another opening day or branch than the list has, and one merged stays merged.

**Every case was built at all 20 points before the freeze,** and `up` on the made-up project, with inputs.mjs. It looks only at whether each input is one GitHub could give. No step was judged and no verdict printed.
- **First pass,** stopped early in Model-Lab: 12 of the 98 cases that could be made at its first point couldn't come from GitHub. The two causes were a day of closing before the opening, and an open pull request with no head.
- **After mending:** 2,211 built, none impossible. A further 370 had nothing of their kind there.
- **The points themselves** and the pushes after them, 35 in all: none impossible.

**Not mended, only counted:** an open pull request whose branch is missing from the list or stands at another commit. On GitHub a pull request from another copy of the repository can look like that. Both readings are given the same.

**The runner and the check were tried on the made-up project** (points 40, 30, 36, 37, 35, 44 and 48): 456 case results, none wrong. A list spoilt on purpose in eight ways was refused each time.
