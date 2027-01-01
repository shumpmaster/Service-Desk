# S-038 locked checks: the newest steps lose their grey first

Written by the check author from specs/S-038.md (frozen 27 December 2026), before any work existed. Locked: only a new spec changes them, but for what "Owed" names. S-037's checks that come here (reviews/S-038/_locked-table.md, kept at a4ca5d15) are taken up in these files, at version 3.

## How to run

`S018_CLONES=<folder> S038_BEFORE_DESK=<folder> node --test tests/acceptance/S-038/` from the repository root: each part in a process of its own, one after the other. One part: `node --test tests/acceptance/S-038/s038-page.test.mjs`. One of J2's cases: `S038_CASE="<name>"` before s038-newer.

- **S018_CLONES** holds the clones of the three projects and the portfolio, with every commit of main up to 27 December 2026, and the tips of the branches GitHub had on 26 December (s038-branches.txt); a fresh clone of each has them all. **The operating model and the portfolio are private:** cloning them takes access. This kit holds none of the names of the operating model's branches. Their list, a line `<name> <tip>` for each but main, sorted by bytes, lies beside the clones as `<S018_CLONES>/s038-branches-Personal-Org-Operating-Model.txt`; here are only its number and fingerprint (s038-branches.mjs). Missing or different, it stops the run, which says so.
- s038-meet needs Service-Desk's alone: main's 3d4c7f4f and eaed6a98, and the tips in s038-branches.txt. Newer commits and other branches do no harm, as it takes only those. A tip that is missing stops the run and is named: `git -C <clone> fetch origin <commit>`.
- **S038_BEFORE_DESK** is a copy of the desk's code as main has it when S-038's build starts, with S-047 and S-049 in it.

| File | What it proves | Red on today's desk because |
| --- | --- | --- |
| s038-maker.test.mjs | AC2, AC5 and `join-test: S-038/J1`: six files, what each holds, the notes and marks in the new records' file, the list the same cut or not, a failed set still goes up and says so | nothing is cut |
| s038-server.test.mjs | AC6 and J1: which file the server sends, and to a desk of which version | it knows no new records |
| s038-door.test.mjs | AC2, AC3 and AC5 through the command that only prints; J2's cases again, without a page; 9 of them must go wrong with notes and guards left out | there is no such command |
| s038-real.test.mjs | AC2 and AC5 on the three projects' own records; three points of Service-Desk's history; Model-Lab at 40, a spec frozen since; the notes' weight | the same |
| s038-newer.test.mjs | AC3 and `join-test: S-038/J2` on the page, without a browser: 79 cases, each opened twice | the maker cuts nothing |
| s038-early.test.mjs | AC3, AC5, AC6 and J1, without a browser: notes that are damaged or of another version, a failed set, something unread, the requests, the log's words, the minute's calls used up | the same |
| s038-job.test.mjs | AC5: the job's red end, once the set is up and at each later run; the kind named; the small file up all the same; nothing unreadable taken as proved | yes: the workflow is outside the Builder's lane |
| s038-page.test.mjs | AC4, AC6 and J1 in the browser: the words, one draw, the pointer's row, late, failed and damaged files; each card's heading grey to the end (S-056 AC1); the line of a step put right in sight at Now | the same; at 2fb64f5e the last two are red, at 65e8f15c green |
| s038-trial.test.mjs | AC5: the trials' own 147 cases, none wrong, and each that bit biting still; on real history before going live (`S038_HISTORY=1`) | no program runs them yet |
| s038-weekly.test.mjs | AC5: the weekly report | the same |
| s038-turns.test.mjs | the turns, without a browser, on made-up openings: S-049's rule on the two weak rows, how many rounds, and what the end says | it isn't red |
| s038-judge.test.mjs | the measuring's own, without a browser: which openings count, the known error, too few of them, and the turns' differences | it isn't red |
| s038-year.test.mjs | the measuring's own: what the year ahead counts, on a small page, with other steps than the head's confirmed first | it isn't red |
| s038-branches.test.mjs | the measuring's own, without a browser: the page is told of GitHub's branches alone, with a local one planted; with S018_CLONES, the three real projects' numbers too | it isn't red |
| s038-grey.test.mjs | the measuring's own: what counts as the last grey, and a worker started from the desk's address and as slow as the page | it isn't red: it tries our tools, not the desk |
| s038-early-cases.test.mjs | AC3, AC5, AC6: what GitHub never gives, a list given up for a newer one, main moving under the first check | written with the build under way, 30 December 2026, as are the six below |
| s038-again.test.mjs | AC3: a push known and not read turns every step grey again, and both lines go | the same |
| s038-part.test.mjs, s038-lost.test.mjs | AC3: a part of what is newer isn't read, after a push; and the page's worker lost at that moment (s038-lent.mjs lends one) | the same |
| s038-apart.test.mjs, s038-lists.test.mjs | S-037 AC4: a step confirmed wrongly gets the line, the log and the count, whatever has landed since and whatever becomes of its list; one changed since gets none | the same |
| s038-agree.test.mjs | AC3, The bounds and `join-test: S-038/J2`: what is newer could be read two ways, by the phone and by the job, and no step is confirmed on one's word alone | red at 7c5ef213 ("Where the phone and the job could go apart") |
| s038-number.test.mjs | AC3, points 1 and 4, and `join-test: S-038/J2`: a confirmed row stands under the pull request the full reading puts it under, or under none, whatever comes beside it (S-056 AC2: where the number stands isn't compared), and no step is confirmed before the one it is folded into | no: green at f8c738a6, a guard; its #998 case is red at cc6f9be8 ("The number, the fold and the sheet") |
| s038-sheet.test.mjs | AC3 by the ruling of 31 December, L-0305: what a sheet shows that rests on all the records stands grey until all is read. In a browser | red at cc6f9be8 |
| s038-meet.test.mjs | AC1, AC3, S-032 AC5: the old records, or the whole list after its first piece, end before, during and after each turn of the worker, on Service-Desk's own history | red at 4f298ce2 at 8 to 10 of 18 moments ("Two arrivals together") |
| s038-open.test.mjs | the log's note of a step still to be told apart, `put_right_open`, and the weekly count of them (the owner's yes: L-0295) | the same |
| s038-packing.test.mjs | S-037 AC5, S-027 AC9: all packing at the highest level, to measure or to keep, within two minutes together; the job within five | red at ab71bd78 for the set cut in two ("The maker's two minutes") |
| s038-rename.test.mjs | S-025 AC6 and S-039 AC1: a record goes and another comes in one push | red without a ready-made list, on main at 7ecd6fdf too; green with one |

## What the Builder provides

The plan leaves these names open, so the checks fix them.

1. **The third part** is `new`: `part=new` in the question, `<version>-<commit>-new.json.gz` and `.br` in the set. The version is 3.
2. **`READY_NEW_RECORDS_MOST`**, in bytes, sets the 1.5 MB for the tests. The checks use it in all three projects: the other two are under the limit, so only so can their cut, their notes and their proof be seen.
3. **In the new records' file:** `from` (the day it reaches back to), `right` (the ids of the steps it builds right), `notes`, `marks` (Base64, 3 bytes a key), `reader` (which version of the reader wrote the notes; any value, changed when the notes' meaning changes), and, only in a set that failed its proof, `unproved` (the kind of key). A set not cut has none of these.
4. **What the maker says of a failed set,** printed or in `GITHUB_STEP_SUMMARY`: that it failed its proof, and on which kind of key. It still ends with 0, so the set goes up.
5. **`READY_LEAVE_OUT=<kind>`**, for the tests alone: the maker leaves that kind out of what the phone gets, and the set must fail its proof. The job never sets it.
6. **`data-checked`** on a row (`data-event`) that has lost its grey while the rest is still being checked. It goes with the last grey. The browser check holds it against how the row is really drawn.
7. **The device's log,** in its "list" line: `none_early`, a few words with the cause, where a set was cut and no step was confirmed early; `put_right`, a list of the ids put right; `put_right_open`, a list of the ids still to be told apart (L-0295). None stands otherwise.
8. **The weekly report:** "N sets failed their proof" ("1 set failed its proof"), with the kinds; and with `--logs <folder of the devices' logs, .jsonl>`, "N of M openings had no step confirmed early", with how often each cause came, and "N steps put right".

**One older test sets a limit here.** S-027/s027-keep.test.mjs:30 allows the log's line today's fields alone, and the plan doesn't name it. Its set isn't cut, so it stays green as long as the two new fields appear only as in 7.

## The command that only prints

`src/tools/ready-prove.mjs` gives the checks a way to the door. It prints facts; every judgement is made in s038-door.mjs. **It must never run in the job or on the server.** It lies inside the plan's areas; the Orchestrator agreed to it and its name.

`node src/tools/ready-prove.mjs <mode> --out <file> [--project <owner/name> --clone <folder> --commit <id> --pulls <file> --now <time>] …`. `--pulls` is what ready-list.mjs takes; without `--commit` it is main. It writes one JSON file, ends with 0, and asks nothing of the network.

| Mode | Gives |
| --- | --- |
| `kinds` | `{ kinds }`: every kind of key, `*` for "everything" among them. They must be those of s038-kinds.mjs |
| `whole` | `{ steps: [{ id, recorded_at, row }] }`, from all the records |
| `rebuild` | `{ steps: [{ id, recorded_at, row, named, failed, everything, notes }] }` for the newest two weeks, each built with a door that answers only its own notes. `named`: whether the job names the step; one it can't name has no notes sent and stays grey (L-0284), and nothing more is asked of it here. `failed`: the question that isn't in them, or null. `everything`: whether `*` is among them. `notes`: `[{ kind, key, answer, records }]`, the answer "records", "none" or "known, not held" |
| `rebuild --leave-out <kind>` | the same with that kind left out of the notes |
| `rebuild --ask unknown` or `outside` | puts one question of the kind `no-such-kind`, or one outside any step. It must stop, end otherwise than with 0, and name the kind, or say "outside", with no word of a record |
| `phone --set <folder>` | `{ steps: [{ id, row, in_list, confirmed }], untouched: [{ id, row }], all_grey, asked }`: the phone's own code, given the set's files and GitHub's answers made up from the clone. `untouched`: each step the job named whose notes nothing newer touches, whether or not the phone could build it, with its row as the list has it. `all_grey`: the cause, or null. `asked`: `[{ what }]`, each one of main, tree, compare, text, commits of a path, branches, commit, pulls changed, pulls open |
| `phone … --ignore notes` | the same phone with every guard off and its notes ignored |
| `rebuild --forget steps` or `ahead` | a fault planted: a step doesn't take on the notes of another step it read, or of what was worked out ahead |
| `phone … --forget former` or `freeze` | a fault planted: the words a changed file held before are forgotten; or the versions since the list of a spec frozen with its day not given aren't read |
| `phone … --leave-out <kind>` | the same phone with that kind missing from the notes |
| `keys --set <folder>` | `{ answered, untold: [{ kind, key }], read_back: { notes, answers, marks }, marks, packed }`: how many keys the old records answer; those told by no mark, nor the list, nor main's tree; whether each came back as written; how many marks; the bytes that notes and marks add, packed |

**In `rebuild` each step is built alone.** Nothing kept from another step's building, or worked out ahead, may be used: what a step takes from there is asked again through the door, and its own notes must answer it. Otherwise this check sees nothing.

**`--forget` plants a fault in the reader or the door for the checks alone,** in the command's own process. Neither the job nor the page may be able to set it.

**`row`** holds all that AC3 compares: `words` (all the row shows and all the step holds, its links among them, but its number, main's commit in addresses, and the list's own commit in a list's row, the line of what is folded in it, what waits, and the dot), `phase`, `milestone` and `sprint` (by name), `listed`, `session`, `into_main`, `folded_into`, `times`, `state`. Each stands in every row, null where there is none.

## Six of S-037's cases that stopped biting

They went wrong without the rule in S-037's trial, and not in the repeated one. The reasons are the Builder's, tried and not guessed (reviews/S-038/repeated-trial/RESULTS.md part 6, and KEYS-20.md):

| Case | Why |
| --- | --- |
| third 1a, 1b, 1c: a spec frozen, changed and changed back | S-036 takes the commit that froze a spec from the job. Main only grows, so a change changed back doesn't move it |
| a recent spec frozen, its day not given | The same. Where a new step does arise, at Model-Lab 40, the phone makes it right by reading the versions since; s038-real locks it there |
| opener: an open pull request, its head unsigned, that names an old session | The case had stopped testing its subject. Mended it bites again, and is on the lists |
| a branch rewritten, one deleted, new ones at an old and a new commit | It bit only while it gave one branch name twice |

## Five settings of ours that couldn't bite

The Builder's first run showed them, 29 December 2026. In each the check was set wrongly; none shows a fault in the reader. **Four of the old cases stay among J2's as they were, and only leave the lists of those that must bite.** The Reviewer has passed the reasons (30 December 2026).

| Case | Why it can't bite | What bites in its place |
| --- | --- | --- |
| An old spec that recent steps name, given another milestone | A changed record's text is always read, so the steps come out as in full, differ from the list and stay grey | The spec moves to a finished project's milestone, and the commit names the spec. The milestone's name stands in a plan that isn't here |
| A question asked in November answered now | The same | The question was read cold in November, in two kept rounds that aren't here, and the answer tells of both. Without the notes the telling makes a step the full reading doesn't have |
| An old spec changed, then frozen, its day not given | It was frozen before, so nothing moves | A spec never frozen, as in the trial's own case |
| A finished plan no longer names a pull request (for `--forget former`) | The step that rests on it can't be built from the new records alone, so it is grey anyway | Three plans name #613. The first by path isn't here and places it just as the open one does, so the step is named. Once the first gives it up, the second, not here either, places it elsewhere. Only the first's former words tell |
| A memo dated tomorrow (for the kind `now`) | It belongs to no piece of work, so no step asks | A ruling of tomorrow on a piece whose last line of the log reads "Stalled" till then |

**One line of the last check is gone, as it was wrong:** that a step dated later than now isn't drawn. The desk's full reading draws it today, and the plan has the list stay word for word. What is left out is its bearing on the other step.

## Four more settings, 30 December 2026

Again the checks were set wrongly. Each was looked at on the desk's code before the build.

| Check | What was wrong, as seen there | Now |
| --- | --- | --- |
| s038-real, Model-Lab at 40 | The project is two and a half days old at that point, and three days are the least the new records hold. So by the plan its set stays uncut | A made-up commit of two months before is laid under its first, so there is something old to cut off. Two cases on the small project test the same: a recent draft frozen, its day not given |
| s038-newer and s038-early, the steps once all is in | The full reading was taken from an opening whose set lacked its new records. **Today's desk, with an older list, ends just as with one made at that moment:** in 74 of 75 cases, whether the old records come at once or late. With no list at all six cases differ: an open pull request loses its "reconstructed", a spec reads "Unknown" and its frozen step is missing | The full reading is the page with a list made of all the records at that moment. The merge case may keep the one leftover named under "Owed" |
| s038-early, the requests | Today's desk asks for five files' histories with nothing newer: its questions, answers and cards | Those five may be asked for, once each; then one more for each changed spec, and no other |
| s038-page, the step put right | The damage took the milestone's name and left the step's number, which places it under that milestone. A list without the milestone has neither | The number goes too |

**So a red "once all is in" now means a fault of the build:** the finished page has lost what today's has with the same list.

## The trial's cases

The plan has all the trial's made-up cases run at every change to the reader. They are the trial Builder's code, so they come over with the build, and the checks hold what they show against the trial's own lists (s038-trial.mjs, taken by script from reviews/S-038/repeated-trial/, its BITES.md and the later trial in its everything/).

`node tests/desk/S-038/cases.mjs --on made-up|history --out <file> [--clones <folder>]` runs all 147 by their names in those reports, and one of the Builder's own (below), each in the ways the trial ran it, and writes `{ cases: [{ name, at, confirmed, wrong, without: { guards, notes, key: { <kind>: n } }, otherwise: { rule, key: { <kind>: n } } }] }`. It ends with 0 and asks nothing of the network.

- `at` is `made-up`, or the project and point: `SD 1012`, `ML 100`, `PO` and its number. A case that can't be made at a place is `{ name, at, none: true }`; on the small project those are the 19 of `NONE`, no more and no fewer. On real history `UNMADE` names them, case by case and place by place.
- `confirmed` and `wrong`: how many steps lost their grey under the whole rule, and how many of those wrongly.
- `without`: how many go wrong with every guard off, with the notes ignored, and without the case's own kind of key alone. What goes wrong after a push that does nothing is taken off, as in the trial.
- `otherwise`: how many steps nothing newer touches by their notes and that the full reading has otherwise, confirmed or not: `rule` with all the notes, which must be 0 in every case, and `key` without the case's own kind. The three `q` cases must show it at one of the third project's points or more; no step goes wrong there, for none is confirmed early.

78 cases must bite on the made-up project, each there. On real history 89 must, **each at half of the places it was measured at, rounded up, one at least.** Only those places count, each by name; a new one is printed and makes up for none. The one mended case below keeps its 3 of 4. The measure is the product's own reader, on 31 December 2026 (4ecf48eb): of the places the trial before gave, those that held; the third project's are named from the whole run of 1 January 2027 (ed90b89b). So are all 20 of the two `key fz` lines, which the trial before had run at two of them alone; each must go wrong at 10. Places lost are printed; under half it is red.
- **Skipped is red** (L-0310): each case must be run at each of the 20 points, and made wherever it was made in that run. One of `UNMADE` that can be made now is printed.
- **Red without a fault** it can be when the clones change: "the branch of a recent merged pull request put back at an older commit" can't be made where the clone holds that branch. A clone with more branches than on 1 January 2027 may turn it red; look at the clone first.
- **Why not at each place:** the first counts came from throwaway code on other clones. 24 of them asked for the notes where only the guards had been shown. Three cases need session files, which the third project doesn't have. And one can't be made where the clone still holds the branch it puts back.
- **Each kind of key is held on real history too:** 19 by a case of their own, 13 by a case that goes wrong for want of that kind alone (`ALONE`). `gk` was seen at one place only and `kr` at two, one in each of two cases. `up` bites on the made-up project alone, `q` is held by the three `q` cases, and the others have their reasons (s038-kinds.mjs).
- **Six cases are held twice** (`GUARDED`): with the notes ignored, at the few places that shows, and with every guard off.
- **What no list shows:** which single guard is needed. 13 cases go wrong only with every guard off.
- `S038_KEEP=<folder>` keeps the run's figures, which are otherwise deleted.

**148 cases, not 147:** the 147 are the trial's own, in the reports the owner was given. The Builder added one on 30 December 2026 (a5d947f9), after them, when the reader began to read only the newest hundred commits and the first of a spec with over 200: "key fz: an old frozen spec with over 200 commits is thawed and frozen again in one push". It can be made at every place and has gone wrong at none, so it stands with those that never bit, and a skip of it is red.

The 56 that never bit must run where they can be made and are wrong nowhere, but prove nothing. **Two cases must be mended as they come over:**
- **The opener's** ("opener: an open pull request, its head unsigned, that names an old session") makes its head commit before the pull request is opened. Made after, S-036 finds no commit it was opened at and never looks at the session its words name, so the case tests nothing. With the mend it goes wrong without the rule at 7 of the 8 places it can be made at, and it must: on the small project, and at 3 at least of Service-Desk 625 and 1012 and Model-Lab 85 and 129.
- **"A branch rewritten"** gives no branch name twice. GitHub never does. Ours can't: its branches are read from Git.

**The program judges nothing; that its numbers are true is for the Reviewer.**

## Two arrivals together

s038-meet.test.mjs, without a browser, about 11 minutes, and 15 or more where it is red. It holds the page to this: the grey goes though a file ends in the middle of the worker's turn.

- **The setting:** Service-Desk's list made at #631, main at #632, nothing on the phone. The small sample didn't show the fault in over 130 openings, so it takes the real history. The small checks file isn't there, and the fault shows without it.
- **The branches are GitHub's own,** 261 with main, by name and commit (s038-branches.txt). Until 30 December the check took whatever the clone held, so a clone with 474 stayed grey where one with 264 didn't. That was a real fault of the desk's, and has its own case now.
- **With 301 branches** the grey goes within the minute, in each of five openings with nothing held back. The page asks for branches 100 at a time, so 301 is the first number that takes a fourth page. At 65e8f15c it was still grey in 11 of 13 such openings, and in neither of 2 with 300. The Builder saw it in 2 of 3; at that rate five green in a row would be luck once in 240. The added branches stand on older commits of main and bring no step.
- **"During" is made certain.** The file's last bytes are held on GitHub's side. What the worker says is held back until the file is in, and for 0.3 to 4 seconds more.
- **Still grey** means 50 seconds after everything was in. The next check of GitHub comes after 60, and could hide the fault. One opening was followed for 150 seconds on 30 December 2026: still grey at 4f298ce2.
- **The moments that bite at 4f298ce2,** in three runs on 30 December 2026. Pieces of work are counted from the page's opening; the second builds the newest steps with what is newer. Seven moments bit each time, four in some runs, as the machine's own pace decides. 8 to 10 of the 18 were red in a run.

| What ends | When | The worker's words | 4f298ce2 |
| --- | --- | --- | --- |
| The old records | as piece 1 is given | from piece 2 on, 4 s after | still grey each time |
| | as piece 2 is given | 2 and 4 s after | still grey each time |
| | as piece 2 is given | 0.3 and 1.3 s after | still grey in some runs |
| | 1.5 s into piece 2 | 4 s after | still grey each time |
| | as piece 2 is done | not held | still grey in one run |
| The whole list | as piece 2 is given | 0.3, 1 and 3 s after | still grey each time |
| | as piece 1 is given | 0.3 s after | still grey in one run |
| Either | the other 7 moments | | gone each time |

- **What lets go** is a timer from the file's end, never a wait for the worker's rest: held words count as work, so that wait has no end.
- **What is compared,** with a list made of all the records at #632:
  - The finished page's twenty rows, by their words.
  - Each step confirmed on the way, by its words and place, at each look. A page still being checked draws older steps too, so the full reading's newest sixty rows are taken, not its twenty.
  - Of the newest twenty, the first four confirmed have their record opened on the way too, and again at the end. **The other sixteen only at the end:** a wrong source there that is right again by then goes unseen. On the way the step's number in the list isn't compared (AC3, first point).
  - Each such step's record, opened as soon as an older one is confirmed and for all at the end: its words, its links, and in them the state and the sources that the full list's own data gives.
- **A wrong step is planted for real** among rows 21 to 60: the list and the new records both have other words for it, so the page confirms it. Changed in the list alone it is never confirmed, as the page's own building differs. The page draws its newest twenty rows on the way, so the check taps "Earlier" twice while the old records are still out; at the end it holds all sixty rows, not twenty. The wrong state and the wrong source are planted in what the opening gave.
- **The page keeps a row whose record was opened.** So the older steps this check opens may stand beside the twenty at the end; they are held to the sixty.

- **Some openings confirm nothing on the way,** as everything comes at once: 5 of the 18 at 65e8f15c. They show only that the grey goes. Each part must have at least one opening with confirmed steps on the way, or it stops and says so.
- **Each opening prints** how many steps were confirmed on the way, when the grey went or that it hadn't, and what the page asked for last.

## The maker's two minutes, 31 December 2026

s038-packing.test.mjs, no browser, about a minute and a half. Every packing is written down as the maker runs, whatever process it is in, by the maker's own clock, which runs 40 times the wall's (s038-zlib.mjs).

- **Asked,** on a slow machine (200 s more for each packing at level 11) and a middling one (60 s), with the records whole and cut in two: level 11 takes two minutes in all, measuring included, and none goes on after that; the job ends within five minutes, with every file made and level 9 named.
- **At ab71bd78** the cut set is red on both. The maker packs all the records once at 11 to measure them, with nothing to stop it, and then gives the kept files two minutes of their own.
- **What counts is the sum,** not when a packing begins. A maker that stops its measuring at 110 s may use the last 10.
- **A busy machine:** half a second lost in stopping a packing is 20 s on that clock. A right maker takes 114 to 121 s, and 20 s of room are left. The loss only ever adds, so a run that is over by less than 60 s is made again, three times in all, and one within the time is enough. A maker that is over by itself is over each time. So 27 s and more of measuring beside the two minutes are found each time; between 20 and 27 it is chance, and less goes unseen.
- **The five minutes:** only the packing at level 11 is slowed on purpose. The maker's other work counts ten times the wall's, not 40, or a busy machine would turn a right maker red. It took 45 to 55 s of the 40-fold clock in quiet and up to 425 with six spinning programs beside it on four processors. There the maker once stopped a packing at 9 too; such a run is also made again.
- **A packing that was stopped** can't write its end. It counts until its process or thread is over, which the maker's own process writes down.
- **`S038_PACK_PLANT=right`** makes the maker measure at 9 at most, and the cut set is then green. `late60` packs at 11 as the job ends, after the time is over, and is found on both machines. `own30` and `own50` measure at 11 for so many seconds uncounted, and are found three times of three. Not 25: with a right maker at 114 s that makes 139, under the 140 allowed. All are laid beside whatever the maker does, so they still bite when it packs otherwise.
- **S-037/s037-maker's own check** of the two minutes stays as it is. It counts every packing at 9, a measuring one too, as the end of the time.

## The job's red end, 30 December 2026

`S038_WORKFLOW=<file> node --test tests/acceptance/S-038/s038-job.test.mjs`, about three minutes, no browser and no network; without the name it reads this repository's own workflow. It needs `jq` and Python's `yaml`, and a maker that writes `unproved`.

- **The whole job runs, both halves,** each step in turn as GitHub runs it, conditions included (s038-job.mjs). `gh` and the desk's tools are stand-ins (s038-job-hand.mjs) that end the run at anything they don't know. The sets are the real maker's: one passed, one with a kind of key left out, the next commit's, and one not cut.
- **Fourteen faults** are planted in a small right job written here, not in the real one, so nothing rests on the real file's text. Each must be seen by exactly the demands listed beside it.
- **A maker that says nothing at all** may end green, as where the stop record stops it, if its set isn't put up then.
- **The small file waits for the first list,** so the cases that need it start with a set on the release.

## The final run, in order

Nothing else may run on the machine. First, two checkouts, main's and the finished commit's, each with this folder in it, joined as a deploy joins them, and with small files of its own version (s038-small.mjs). The commands are run from a third, of the finished commit.

**Then the ready-made files are weighed,** by the command below with `--sizes` and without `--keep`, on Service-Desk/weak/slowed/1. For the finished commit it must print about **592, 1371 and 2936 KB** for list.br, new.br and reads.br, and it ends with 1 when one is off by over 2 in 100: a busy machine makes larger files, as the maker has two minutes. Each part weighs them again at each start, and refuses others than its rounds were made with.

Then one command for each part, in this order, so that what is likeliest to stop the work comes first:

`S018_CLONES=<clones> [S038_YEAR=yes] node tests/acceptance/S-038/s038-turns.mjs --plan <part> --keep <file of its own> --out <file> --side main=<checkout>:<small files> --side s038=<checkout>:<small files>`

| | Part | Rounds | Minutes, by estimate |
| --- | --- | --- | --- |
| 1 | `S038_YEAR=yes`, Service-Desk/weak/slowed/5 | 5 | 21 |
| 2 | Service-Desk/normal/slowed/5 | 5 | 11 |
| 3 | Service-Desk/weak/slowed/5 | 5 | 15 |
| 4 | Model-Lab/normal/slowed/5 | 5 | 6 |
| 5 | Personal-Org-Operating-Model/normal/slowed/5 | 5 | 6 |
| 6 | Model-Lab/weak/slowed/16 | 16, or on to 64 | 23 to 80 |
| 7 | Personal-Org-Operating-Model/weak/slowed/16 | 16, or on to 64 | 23 to 80 |

- **Parts 6 and 7 need 16 rounds, not five:** their first rows go by turns alone (L-0286). Their other times come from the same rounds.
- **It ends with** 0 where all is met, 1 for a miss or no proof, 2 where 64 rounds can't tell. Part 1 is read by its last words (S-055 AC2).
- **Stopped,** by a time limit, a restart or by hand: give the same command again. The round under way is lost, 1 to 3 minutes, and the start is made again, 3 to 5. A finished part runs no round again. No part is begun anew for a better figure.
- **What a stopped start saw stays.** First rows that never showed are a miss in a lost round too, and what else an opening of a lost round took is printed. A side of this work that ended by itself is a fault at every later start, which ends with 1. The same of main's side is printed and doesn't count.
- **Leave alone, from the first part's start to its end:** the three checkouts, the clones (no fetch either), and the settings. A change in any refuses the rounds kept.

## The dashed circle, 30 December 2026 (specs/S-055.md)

- **The sentence** is now "Those with a dashed circle are still being checked." It stands in s038-calls, s038-desk, s038-standin-page, s038-world and s038-early-cases.test.
- **The circle is `data-still`** (S-055/README.md). The look of a row leaves it out (s038-world.mjs), so the grey is still judged by itself. The end of all the grey counts it (s038-grey.mjs): one left behind is a fault.
- **Proof:** a page with the circle and without the grey (`S038_PAGE=ungreyed`) turns s038-page's "drawn as checked, and not marked" red. That is line 85 of the version the plan cites. With `S038_PAGE=right`, 22 of 23 are green, the 23rd red by design as before.
- **Two mends to the stand-in page:** it clears a heading with its pull request's row, and it takes a set altered on purpose (`sound: true`) for a good one.

## Two mends to s038-page, 30 December 2026

- **Until S-056. A card's heading goes with its pull request's row** (AC3), not with the card's first row, which is often the branch's. **It goes with that row wherever it stands in the list, on this card or another, and stays grey while the list has no such step** (31 December 2026; until then such a card was judged by its first row, which let a heading stand checked with an old title). A case of its own holds it: #641, with its row on one card and its reviews on another, renamed after the list was made, and #698, which GitHub doesn't have. It is red on dd418c54, for both headings. The stand-in page passes it, on main's src (7ecd6fdf) from before the build, and fails it with `S038_PAGE=first`, the old way. Two real cards hold it: the job doesn't name #651's branch, nor #652's pull request, so each card has one grey and one confirmed step. The notes stand in the order of `right`, so an unnamed step keeps its place there under the name of no step; taken out, it would shift every note after it, and all stays grey.
- **Since S-056 (frozen 31 December 2026) every heading is grey till all is checked,** and both cases ask that. The first is red at f8c738a6, for #651 and #641; the second is green there, as the old rule had those two headings grey as well. Both are green on the stand-in page; its faults `heads` and `first`, the two old ways, turn the first red.
- **"1 step was put right after the full check." must be in sight** while the page stands at Now, whole and with nothing painted over it (S-037 AC4). A link's tap area that reaches over it paints nothing, so it doesn't count: the check first took one for a cover, on 65e8f15c. The same words planted at the top of the list are found out of sight, planted on the screen in sight, and there with a white sheet over them out of sight.

## The 15 seconds of a second reading

`SECOND_READING` (s038-apart.mjs) is the most seconds from the last grey to the line "put right", where a second reading must tell. The Builder measured it on 30 December 2026, on a weak signal: 7.0, 6.1 and 7.5 seconds alone on the machine, and 12.3 with a list being built beside it. **No check here holds a phone to it.** The checks go by the page's own clock, on this machine; the page itself gives up after 60 seconds.

## Measured, not tested

Alone on the machine, at the Build gate. All need S018_CLONES.

- **s038-share.mjs:** AC1's share, 1 and 5 pushes after #631's list.
- **s038-measure.mjs:** AC1's times at 1 push. `S038_PUSHES=5` for 5 pushes: a report, not called AC1's. `--year` for the year ahead: 30 s on weak for 9 in 10 of the newest steps **the head holds** (S-037 AC2), not of the newest two weeks (s038-year.mjs). The older steps the head carries round what waits on the owner aren't newest: they are left out, and every report says so. The page shows only of drawn rows whether they are confirmed, 20 of 305 in the first opening: where 9 in 10 of those come too late the run says MISSED, though of the 305 that is no proof, and ones in time prove nothing of the rest, so it then says NOT PROVEN. Both end with 1. **The 30 seconds alone don't stop S-038's merge (S-055 AC2).** The last words name all that was judged, and what isn't excused: the first rows over 7 s (S-032 AC2), rows, a whole list or an end of the grey that never come in any opening, and a run that isn't true or is too short. Say `--signal weak`: there is no limit on normal, and a run with it ends with 1. Each opening says how many, when the first was confirmed, and how many before the whole list landed. The page is told of exactly the branches GitHub had (261, 81 and 74 with main; s038-branches.mjs), and each opening prints how many it was told of. Any other number, or one that can't be read, makes it void. **Model-Lab's and the operating model's first rows on weak can't be proven with it,** and such a run says so and ends with 1.
- **Those two rows go by turns** (s038-turns.mjs, s038-slower.mjs). L-0282 took away their 6.0 and 5.5 seconds: they must be no slower than the code before, timed in turns on one day. S-049's rule judges that (L-0286), read out of its locked script as S-051 reads it:
  - 16 rounds, and on to 32, 48 and 64 while they can't tell. One opening of each goes first, uncounted.
  - Any slowdown the turns can show is a miss. A pass rules out more than 0.15 s, with the known error added.
  - "Can't tell" at 64 ends with 2. It is no pass, goes to the owner, and isn't run again for a better answer.
  - The measured difference goes into the report, passed or not.
  - **One departure from S-049:** its rule leaves no round out, and here a round that ran beside other work is thrown away and run again. The choice is made by what else ran, for the whole round, never by its times. The middle difference of the thrown-away rounds stands beside the result; where it differs clearly from the kept ones', that goes into the report to the owner.
- **s038-small.mjs** makes the small files that the timed set needs (`S038_SMALL`), of its own day and version, with the job's own code from what GitHub said on 26 December. The measurement stops where a file is of another version, or made more than half a day from the set. Its first lines say what is recorded and what is made up.
- **The end of all the grey is the list's** (s038-grey.mjs). Every `.reading` counts but what stands in "At work now", whose dot tells of the desk's own reading of GitHub and may go on for minutes. It is taken only once no step or fold's line changes its look any more, so a grey by another name moves the end and is named.
- **The desk's worker runs, and as slowly as the page** (s038-worker.mjs, s038-slow.mjs). It comes from the desk's own address with the lent opener put before it, some kilobytes more than a phone loads. Chromium slows no worker, so Linux holds its thread back to one part in four, as Chromium does the page's. Before the first opening a fixed piece of work is timed in both. **Where the machine can't do that, or a worker ran at full speed, the run says "NOT A WEAK PHONE'S TIMES" and ends with 1.** It needs a process that may write `/sys/fs/cgroup/cpu`. The kernel's shortest turn is 1 ms in 4, so short bursts are held back a little too little, never too much; each line says by how much its times can be too good at the most.
- **The code must be joined as a deploy joins it:** in a copy that is thrown away, `node src/tools/join.mjs --write --tool .github/deploy-tools/node_modules/esbuild`. As many files, Service-Desk's first rows on weak came about a second later (30 December). A run on code that isn't joined says so and ends with 1.
- **s038-turns.mjs** times two or more joined checkouts in turns, main's first, and throws away a round that ran beside other work. Main's own misses are printed and don't count; its void openings do. **First rows that never show in any opening of this work are a miss,** in the uncounted first one and in a thrown-away round too, in all three projects; in main's the setting is broken and the run stops. Its first lines name the commit each checkout stands at. `--try` never ends with 0. **`--keep <file>`** keeps each opening as it is made (s038-kept.mjs): the same command again goes on after the last round. It refuses another part; other code, small files or tests/acceptance of a side; another tests/acceptance where the command is run from; other clones, settings (S0…) or Node; and a file begun more than a day ago, as turns are of one day (L-0282). Only one run at a time can write in a file.
- **Where the time goes** (s038-marks.mjs), a line for each opening: when the list came, was read and was drawn, the other answers, the worker's messages and the page's long tasks. A record only. `S038_NO_MARKS=1` leaves it out.
- The five pushes after that list all exist and none changes a record over 800 KB, so #631 stands (s038-points.mjs).

## How the words are read

- **"In the list, 'Older steps are still being checked' stands at that day":** once, between the last older step and the first newer one of one run of days. S-041's order gives the list more than one run.
- **"One request more"** is counted on the desk's own server, S-036's small file apart.
- **The new records missing from the release:** the page says nothing of the newest steps and never that all is checked in the 25 seconds after.
- **A sprint's heading** is compared by name, as AC3 says, so an old pull request renamed can grey a step.

## Three measuring faults, 30 December 2026

The Builder reported them, and each was looked into anew. No limit moved.

| What | Before | Now |
| --- | --- | --- |
| The end of all the grey | No `.reading` anywhere on the page, so "At work now" was waited for | The list's, the map's and the page's |
| The worker | S-037's opener starts it from a "blob:" address, which the page's rule on scripts refuses. The page built everything itself | From the desk's own address, held back like the page. The page's checks run so too |
| The small files | Made for S-037's runs: version 2, of 22 December, and by a script with drawn numbers, not by the job's code | Version 3, of 26 December, by the job's code |

**Two more points of the same day:**
- **The minute's calls** (s038-early). As many questions wait as fill the twelve calls, the comparison with GitHub among them. Nothing is left to ask, so the newest steps must be confirmed before the next minute. A small phone that asks for a free call first goes red in the same file. Where the comparison itself doesn't fit in the twelve, S-027 AC4 puts what waits before it, and nothing is judged.
- **A spec frozen already in the list, thawed and frozen again** keeps the day it was first frozen. Two cases more have that, for an old and a recent spec frozen by a commit, and each such case now makes sure that the list shows the frozen step. For the two old ones no line of the plan keeps the newer commits grey, so that was taken out of "an old spec changed, then frozen by newer commits"; a commit confirmed otherwise than in full still turns it red. For a spec never frozen before it stays asked.

**Every timing with S-033's or S-037's opener has the second fault:** those of S-033, S-037, S-036's joined code, S-049 and S-051. The locked files stay as they are. On joined code it did little for the first rows and the list: Service-Desk on weak, three rounds of main, refused and slowed: 6.73 and 6.73 s, 9.07 and 9.14.

**Two checks of s038-early asked more than the plan does,** seen on the finished code the same day:
- **Neither file of the new records on the release:** it also asked that the phone had asked for them. AC6 says what the owner sees then, all the grey going at once, and not whether the phone asks. That demand is gone. What is seen stays asked, and so does the cause in the device's log (AC5: it notes each opening where no step was confirmed early).
- **One request more for each changed spec:** it was counted with the new and the old records coming as they liked. With the old ones in first, no history is needed. Now the old ones wait. It asks for at most one request for each changed spec, and no other; and that at least one was made, or nothing was tried.

**Four mends in the timing tools, after the review of fdfc5ce1:**
- **Void openings never count.** A run or a turn on code that isn't joined, without the small file, with no worker, with one that failed or never answered, with one at full speed, or with a proof outside 0.8 to 1.25 is VOID. It is left out of the medians, named, and the run ends with 1. s038-judge.mjs judges for s038-measure and s038-turns alike; s038-judge.test.mjs tries it without a browser.
- **The known error counts against the limit.** A median within it is "NOT PROVEN", and red.
- **Fewer than five true openings** are no proof, and red.
- **The worker's time by the page's** stands beside the medians.

Of the lesser points: `asread` counts as grey; a look that still changes within the 1.2 s of a fade adds to the known error of "all confirmed"; a thirteenth call inside the minute is red; the cases of a spec frozen again check in the full reading that it keeps its first day, and that no spec was frozen on or after the newer commits' day. **Not mended:** a grey by another name is found on steps and their folds only, not on headings or the map.

**After the review of cb735ca8:** the two weak rows go by turns, above; `S038_PIECES=1` is void; 5 pushes aren't called AC1's; main's own misses don't count in the turns. **After that of 318c8e66:** first rows that never show count wherever they happen; the thrown-away rounds' difference and the commits are printed.

**Dropped or loosened on 30 December, all in one place:** that the phone asks for the new records when they aren't there; that the newer commits stay grey where a frozen spec is thawed and frozen again; and one request for each changed spec became at most one each, at least one in all ("stay within", AC6).

## The proof

Each check was run against stand-ins, right and faulty: s038-standin.mjs (which steps lose their grey, for s038-newer), s038-standin-maker.mjs, s038-standin-prove.mjs and s038-standin-page.mjs. Their first lines say how. **s038-newer runs with `S038_STANDIN` alone, without `S038_MAKER`:** today's page doesn't read the list that stand-in maker makes, so wrong phones would pass. With both set it now stops and says so. **s038-blind.mjs** is what s038-standin-prove.mjs takes for a phone that ignores its notes: today's reader without the records a phone hasn't got, each step still held against the list. The stand-in before it confirmed everything, and so hid four of the five settings above. With this one those four are quiet, as the Builder saw.

Run on 28 and 29 December 2026, on the desk's code before the build (src/ of f7944b7c):

| Checks | A right stand-in | Faulty ones |
| --- | --- | --- |
| s038-newer | 77 of 77 | `ignore` 24 of the first 59 red, 3 of the next 5, and the merge case (the four `q` cases can't show here), and most of the newest; the two of a recent draft show only in s038-door; `guards` 9 red; `old` 59 red; `none` red wherever a share is asked |
| s038-maker | 19 of 20 in one run; the last, mended in the stand-in, passes alone | each of 16 caught |
| s038-door | 106 of 107. The red one is "goes wrong: an open pull request, its head unsigned…": this stand-in draws a new row from the full reading, so it can't get one wrong | each of 13 caught, `forgetful` (the plants and the `q` cases show nothing) `untold-touch` (a step called untouched that reads otherwise) `clockless` (no step notes what is dated ahead), `unled` and `asks-more` (L-0292's guard missing, or asking GitHub for more). The Reviewer tried the first 13 again with the blind phone |
| s038-page | 22 of 23, twice, each in one run | each of 11 caught, and nothing else red |
| s038-trial | all, on real history too | each of 9 caught |
| s038-real | all three checks in the two smaller projects, and the first in Service-Desk; the rest runs out of time, as the stand-in is slow on its size. Model-Lab at 40, both cases | `forgetful` caught in both; the others not tried |

s038-page's 23rd, the step put right, is red by design with this stand-in. **"The old records fail to come"** was red for a while: the stand-in took a refusal for the records' arrival and stopped drawing the words. The check was right.

**One red run** of the never-frozen case said "the steps once all is in" differ. That case is one of the six where a reading without a list comes out poorer, so one of its two openings probably read without the list. It hasn't come back since.

s038-share ends at once today, as it should: "the maker cut nothing". s038-measure runs. Its times are for the finished code alone on the machine.

**Older checks, on the same code:** S-033/s033d-job 6 of 8 red, S-033/s033d-size red for Service-Desk alone, both because nothing is cut and version 3's names aren't known. **S-033/s033d-steady is red before the build,** in the version before this change as well: the grey goes after 254 to 276 seconds, not within 240 (L-0184), on f7944b7c. Its other check, that the records land, is green. **S-018/d3-j9-device-log proves nothing about the log** until its adapter is mended: it is red in all 8 with or without the changed line, and on main (1767cb4a) too, for the adapter gives no lines ("result.lines is not a list"). What the log's "list" line may hold, and nothing else, is judged here instead, in s038-early and s038-page.

**s038-early's four on L-0292's line and the missing new records** were tried on today's desk on 30 December 2026, with the lines taken out that ask for the new records and the log's cause, as that desk has neither: all pass. One request more, and a page that waits for ever, each go red.

**What no stand-in shows:** s038-early, s038-real, the weekly report's new lines, and in s038-page the step put right with the log's name for it. They need the Builder's own code; that they fail for the right reason is all that is known. The step put right is s038-page's 23rd check, red by design with this stand-in.

## Owed

- **Two older faults, on the later list** (the coordinator's ruling, 30 December 2026). Both are there before this build, at c148c54d, and with a list that isn't cut, so by AC6 these checks don't hold S-038 to them:
  - **What GitHub fails to give for some minutes stays out of the finished list.** The grey goes all the same, and the list isn't put right once GitHub answers again: 1 step otherwise than in the full reading for a branch's comparison, 4 for a record's text, four minutes later. The check prints both numbers and is red if a cut list ends with more than an uncut one, or with other steps.
  - **The page's read and the desk's own ask apart for the same failed thing** within one check of GitHub. "Asked for again too soon" is therefore counted for each of them. The calls in a minute are counted together.
- **A missing note, a push, and the changed step still shown as checked:** no check here has it. A set made with `READY_LEAVE_OUT` holds no notes at all. Tried at 4d51dda2, with a push to a spec that six confirmed steps answer from: such sets for the kinds one at a time; pairs of kinds taken from the steps' notes, as far as their numbering can be read from the file alone; and every step's own notes taken out. The page greyed those six steps each time, so the setting can't be made from outside. The Builder's own test has to show it, and the Reviewer looks at that.
- **A step that is gone stays on the finished page.** Seen on today's desk with the merge case: a spec's frozen step, gone from the full reading, still stands at its old address and date once everything is read and the grey is off. With no published list, or one cut from the new main, it is right. The spec's new frozen step and the commit that froze it are missing there. The case holds that neither step is confirmed early, and that the finished page differs from the full reading in those three things and no other. Whether they may stay so wants a ruling.
- **That our own cases bite.** The 9 in s038-bites.mjs are each like one that bit in the trial, but on our small project only the Builder's code can show it. One that doesn't bite on the first run comes back to the Check author. The first list held 16; those the trial shows not to bite, or has no like of, are out.
- **That the planted faults show.** The trial's audit planted three and its cases saw none. The checks now plant them on every run, with `--forget`, and must go red. For the first two that is AC5's own test, each step from its notes alone. For the third, a changed file's former words, it is one case: the first of three plans gives up a pull request as its sprint. The full reading moves two recent steps there. **It can still be quiet for a good reason:** if a step's notes name each record that answered, a change to that record touches them without its former words. Then the rule is a second lock, and the case leaves with that reason, reviewed. That each plant shows is seen only with the Builder's code; one that doesn't comes back to the Check author, and its rule is unguarded till then.
- **Kinds of key no case shows to be needed:** `l`, `ph`, `bh`, `in`, `be`, `has`, `*` and `fz`. Each has its reason in writing (s038-kinds.mjs says where). `*` is kept as the safe answer and is untried: no list in the trials has a step that asks it. `fz` does show when each step is built from its notes alone, and s038-door and s038-real ask that wherever a step has it. `q` is needed: without it a decision nothing newer touches reads otherwise in full (_audit-round2.md). Four cases in s038-door hold that, one of them the audit's own; its row looks the same, only its links change, so the page's checks can't see it.
- **Main's own line can move:** a merge whose first parent is a branch takes the commit that froze a spec off it, and the spec's step goes from the full reading. One case has that. **By L-0292 every step then stays grey,** with its own cause in `all_grey` and in the device's log, and GitHub is asked for no more than after the same work merged the ordinary way, which must free its steps. So the merge case shows that guard at work and says nothing of `in`. Two more cases in s038-early keep the phone from following the line: too long for what GitHub's lists give, and one commit missing from it. There the log must name a cause; it isn't held to be L-0292's own, for a list that isn't whole may stop the phone sooner.
- **Rulings made from the ledger stay grey till the full check,** in the third project: the phone never has the ledger. AC2's limit of 1 in 20 is met there now, by the letter; these checks don't show the rest.
- **The four sets of 30 points and the reader's own time:** the trial's harness runs these; nothing here does. **The repeat runs with L-0292's guard in, and counts a point it keeps grey as all grey in the 3 in 30.** Such points aren't named and set apart, as those over 800 KB are. The Builder runs the repeat, and the Orchestrator confirms this before the merge.

## Where the phone and the job could go apart

s038-agree.test.mjs, 31 December 2026, after an audit's list, written blind to the mend. No browser, no clones, under two minutes. Nine cases on the small project, each in two ways: on the desk's own page, and through the command that only prints.

- **Two full readings.** The job's is what its next list shows, before the page has read anything itself; the page's own is what stands once all grey is gone. A step confirmed early is held to both, its row and, for the branch a case is about, its sheet's addresses in their order. Grey is no fault. What a handover says comes from its record, and until the old records are in the page says "not read yet" there (since c5f573ee). So the job's handovers are read in a second opening, with its set's records in and every question to GitHub unanswered (1 January 2027). Until then "Got done" was held to the page's own reading only; now it is held to the job's too. Each case shows that a handover with another "You ruled" or "Got done", or confirmed with "not read yet", is found.
- **They are held to each other for a branch's commits only.** In the other cases the page's own reading went otherwise than the job's before S-038 too (tried on 7ecd6fdf, all of them), and with a colon in a session file's name its check never ended. The run's output tells it; S-038 isn't held to it.
- **GitHub's order of a comparison is Git's plain `rev-list --reverse`.** Asked on 31 December for five of Service-Desk's branches with merges in them, 64 to 136 commits, 32 to 63 of them of the same second as another: the same each time, and never `--topo-order`, `--date-order` or `--author-date-order`. S-025's stand-in, which every page check here rests on, answers in that order already, so no older check disagrees with GitHub in this. The case asserts it.
- **Two things S-027's stand-in doesn't know** are laid over it in s038-agree.mjs: `baseRefName` is heeded, so a pull request moved to another base goes from GitHub's list; and a comparison of two ends with no commit in common is a 404. That 404 is taken from the audit, not asked of GitHub: no branch of Service-Desk in the clone of 31 December is without a commit in common with main.

| Case, at 7c5ef213 | On the page | The command that only prints |
| --- | --- | --- |
| a session file with a colon in its name | green: all stays grey | **red** |
| a new branch with a merge inside it | **red:** its sheet | green |
| the same, its commits two to a second | **red:** its "who", session and sheet | green |
| a branch in the list that gains a merge | **red:** grey early, but the two full readings go apart | green |
| a frozen spec filed on two branches, the older second | **red:** a step the job hasn't | **red** |
| the same, a draft second | **red:** "draft" for "frozen" | **red** |
| an experiment, the same way | **red:** "Unknown" for "frozen" | **red** |
| an open pull request moved to another base and merged there | **red:** "open" for "Unknown", and its link | **red** |
| a new branch with no history in common with main | **red:** one commit for three | green |

**The four green ones of the command prove little.** It does compare a branch's commits, but against a GitHub made up from the clone, which by the audit gives a comparison in `--topo-order` and no such 404. For those four only the page's case bites.

### Three cases more, 31 December 2026

From the Reviewer's reading of S-056's build (89409223), in s038-agree too. The first two hold S-056 AC2, "for a session's start or handover, which phase, milestone or sprint it stands under, or none".

| Case | On the page at 89409223 | The command that only prints |
| --- | --- | --- |
| **a handover:** its session made a commit for one spec, and 24 days later, past the new records, one for another; both in M1. Then a push moves the first spec to M2 | **red:** checked under M1; in full at the project's own level | green |
| **a session's start,** its line filed yesterday, after the first of those two commits | **red** in the same way, and its handover with it | green |
| **a verdict** in the list whose pull request gains a commit that names an old spec, and is merged: in full its row says "reconstructed" | green: it stays grey. A guard | green |

- **The session's file must change inside the new records,** by its end line, and another session makes the move. Otherwise the handover waits for other reasons, and the case shows nothing.
- **A session's start that lies as far back as its first piece of work** is older than the new records, so it can't be checked early. Hence the start filed late.
- **Two more of the handover's, where the session's start line names no project** (from the Reviewer's records on f26de188): the start filed early, and filed late. Then the session's commits place it, by the records they add that name an item. **Both are red at 63f4e1c5,** which has the mend for the first two: checked under M1, in full at the project's own level. The command that only prints passes, so only the page shows it.
- **Here the handover's file name must end in the item's number,** as in "-p001-31.md", which 116 of the 121 on record have. Under the other name, "-p001-01long.md", it stays grey and the case shows nothing. The first two cases come out the same under either name, red at 89409223 and green at 63f4e1c5, so they stand as they were.
- **s038-newer's "a verdict whose pull request had no spec, and gains a commit that names an old one" no longer demands grey** (the owner's yes, L-0307, 31 December 2026). It is still held to nothing wrong. There the pull request stays open; then the verdict takes nothing from the spec, and the page may check it early. The third case above is the one in which its words do rest on the spec, and it must wait there.

## The number, the fold and the sheet

31 December 2026, after the Reviewer's reading of cc6f9be8, written blind to the mend.

**s038-number.test.mjs**, no browser, about two minutes. Seven cases on the small project, each on the desk's page and through the command that only prints. Every look at the page until the old records are in is held to the page's own end and to the job's full reading.

**Changed with specs/S-056.md.** What is compared is which pull request a confirmed row stands under, or that it stands under none. Whether the row or a heading says the number, and the heading's title, no longer are: they are grey to the end (tests/acceptance/S-056). Planted on every run: another number, one that comes late and one that goes must be found; a number that only moves, and a heading with other words, must not.

| Case | Before S-056, at cc6f9be8 | Now, at f8c738a6 |
| --- | --- | --- |
| a grey review comes beside a merge of its pull request, in which two steps are folded | **red:** the merge is grey, both steps confirmed; the command too | green; the fold is what it holds |
| a pull request with a row on each side of "Older steps are still being checked", one below it | **red:** #603 goes from the row to a heading | green; only the place moves, which is allowed now |
| the same, two rows below it | green | green |
| a handover filed on two branches, the older second, comes between two rows of one pull request | **red** by the job's list alone | green; only the place moves |
| a spec whose pull request is known only through a merge that is still grey, and that GitHub gives to #650 after the list is made | wasn't there | green: the spec stays grey |
| a spec the list lacks, put back since, known only through that same merge | wasn't there | green: the page shows no such row until the old records come, then a grey one |
| a new spec brought by pull request #998, which has no description and whose merge names an old spec the phone lacks, so that the merge waits | wasn't there; run since: **red**, both rows of the spec checked with no number | green: the page shows neither merge nor spec until the old records come |

- **The fifth and the sixth are guards,** not seen red on any build. In the fifth, nothing the spec's own rows say changes, only the number; with nothing newer the same rows are confirmed, so it does turn on the number.
- **In the sixth the finished page and the job differ** on the spec's second row, "A spec is frozen": the page puts it at the commit that put the file back, with no number, the job at the merge, with #650. The test prints it and doesn't hold it, as with the handover.
- **s038-desk.mjs leaves the number out of a row's words** by its name in the page, `prn`. "#630" in a title is still compared.
- A card is known by the `cd` on its rows and a heading by its `tl-chd`, as the page names them today.

**s038-sheet.test.mjs**, one browser, about half a minute. **What it holds isn't in the plan's words but in a ruling of 31 December 2026, L-0305,** given by the Orchestrator under AC3: nothing unchecked looks checked. The plan names only the row. The ruling adds the session's part of an opened sheet (its name, "Set out to", "It took"), "Rolled up", "Show N more steps", the sessions sheet and the reader's word on who recorded it. Grey is the colour the word "Show" on a fold's line has at that moment.

- **Red at cc6f9be8:** the session's name and "Set out to:" on a commit's sheet, on a session's start's and on the sessions sheet; and the titles under "Rolled up".
- **Never red by colour:** what the session set out to do, "It took", the count under "Rolled up", "Show 12 more steps" and "Written by …" are drawn in that same grey at all times, also once all is read. There the check only holds that they don't grow darker while anything is checked, and that their words stay.
- On the sessions sheet the line of when it began or ended, and "Checking …", do change as the check ends, as before; they aren't held.

## Clones for three older checks, 31 December 2026

S-027/s027-pulls, S-032/s032-year and S-033/s033d-size take every branch of Service-Desk that `S018_CLONES` holds, the clone's own local ones too. **Give them a clone with GitHub's own branches only,** made fresh, with no local branch but main. GitHub had about 260 then. Runs of S-038's build (215d2ed9; s033d-size on 79e1dcb0) and of main (7ecd6fdf), on a busy machine:

| Check, its limit | 261 branches: build | main | 210 local ones more: build | main |
| --- | --- | --- | --- | --- |
| s027-pulls, the grey gone in 20 s | 12.9, 15.2, 12.4 | 13.7, 18.9, 10.2 | 31.9, 24.2, 33.2, 22.6, 21.9: **red** | 17.9, 21.1, 17.1, 17.0: one of four **red** |
| s032-year AC1, 94 KB more | green | green | 163: **red** | 163: **red** |
| s032-year AC2, a head of 200 KB | 162 KB, but **red** on its setting | **red** on its setting | 319: **red** | 319: **red** |
| s033d-size, at most 60% packed | 56.6% | not run with this version | 17.4%, which proves little | not run with this version |

- **No limit is loosened.** With many branches s027-pulls is slower on S-038's build than on main.
- **s032-year's AC2 is red on main too with every clone tried.** With GitHub's branches its setting fails: it makes ten old rows wait, picked by their place in the list, and today none of the ten has a number on a phase's map. The list has 9,571 steps now and had 8,002 when the check was written, so most likely other rows are picked. S-038 doesn't name that check, so it stays as it is.

## Older checks changed, for the owner's approval of the merge

Only those the plan names ("Locked tests that must change"):

| File | What changed |
| --- | --- |
| S-033/s033d-job.test.mjs | six files: old records, new records, list |
| S-033/s033d-size.test.mjs | Service-Desk's records are two files, counted together; the new ones under 1.5 MB. The maker is given its pull requests, as s038-real gives them: with GitHub's open list alone it cuts nothing |
| S-033/s033d-steady.test.mjs | ends at the last grey, not the first; one request for the new records |
| S-027/s027-set.mjs, s027-github.mjs | the sample sets carry the new records where there are any |
| S-037/s037-maker.test.mjs | J1: version 3 for 2, and a second set, its records cut in two, of six files; the four files of a set not cut stay asked for |
| S-018/d3-j9-device-log.test.mjs:40 | the log's "list" line may hold `none_early` and `put_right` |

tests/desk's check that the version rises is the Builder's.
