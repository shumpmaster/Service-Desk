# The ready-made lists: operating notes

## What this means for you
A new phone would need many minutes to read a project's whole history from GitHub. So each project has a ready-made list, and your phone draws that first. The rows are grey until your phone has checked with GitHub for anything newer. Nothing here needs you day to day: your Chief of Staff watches the lists and tells you the same day if one was wrong.

For S-027 AC9 (specs/S-027.md). The rest of the timeline's notes (S-020 AC45) come with its handover.

## What the words on the page mean
| You see | It means |
|---|---|
| "As of 11:42 am, checking for anything newer", grey rows | This is the ready-made list, true at that time. Your phone is reading what came after it. |
| "Some steps here are still loading…" | Only the front of a long list is here: its newest steps, and those round each step that waits on you. The rest is on its way, and takes its place by itself. Every count on the page is already the whole list's. |
| "still loading", on home, the bell, a plan or the AI sessions | The same: what is missing comes with the rest of the list. Nothing is counted until then. |
| "Newest steps checked, back to 16 December. Those with a dashed circle are still being checked." | Service-Desk only, so far (S-038, S-055). The newest two weeks lose their grey before the older records have come. A dashed circle, by a step's time or under its icon, means that step is not checked yet. Among the newest it is one that something newer may have changed. The circle goes as soon as the step is checked, and the last ones go with the grey. A pull request's number ("#630") and the heading over its steps stay grey until everything is checked, over checked steps too, and may move between a step and a heading until then (S-056). So does what an opened step shows of others: its session, what is rolled up in it, and who recorded it. |
| "Older steps are still being checked" | From here down the rows are the ready-made list's, not checked yet. |
| "1 step was put right after the full check." | A step had lost its grey, and the full check then found it otherwise. The row is right now. It should never happen: your Chief of Staff counts it, and tells you the same day. |
| Rows no longer grey | Everything newer has been read in, and the list has not been withdrawn. |
| "As of 11:42 am. Can't check whether this list was withdrawn, so it stays grey." | The desk can't read the record that says which lists to distrust. The rows were true at that time; don't rely on them for what is newest. |
| "As of 11:42 am. Can't read Service-Desk's pull requests since 11:43 am, so it stays grey." | GitHub is not giving the desk that project's pull requests, so one merged since may be missing. The desk keeps asking, and the grey goes once it has them. |
| "Can't check for anything newer", beside Now | One of the two reasons above, or your phone has no connection. The line at the top of the page says which. |
| "Reading every record, which can take …" | No ready-made list could be used, so your phone is reading everything itself. It switches to a list if one arrives before it is done. |
| "3+", or "so far, may be more" | Three things are known to need you, and some projects are still being checked. What needs you always comes from GitHub, never from a ready-made list. |

**How long the grey lasts.** On a normal signal it should go within about 20 seconds, and 28 for Service-Desk. The desk makes at most 12 calls a minute while a page fills, and the pull requests' pages ride in the same calls as the check of main and its branches. If those calls run out, the rest goes about a minute later, as calls come free. On a very slow connection it takes as long as the files take to arrive: up to 4 minutes for Service-Desk at 0.4 Mbit/s. The desk gives a download up, and asks again, only once 30 seconds have passed with nothing of it arriving; time with the page hidden doesn't count. On an ordinary connection, grey for about two minutes, with no line saying why, is a fault: tell your Chief of Staff. The one exception is a project where very much waits on you, since that is read first: with 200 questions waiting in a trial, the grey lasted about two minutes.

**What counts as put right** (S-038 AC4, read so by the Definer and the Critic). A step was wrong if the full check, given only what the page had read when it last showed the step as checked, has it otherwise.
- **Nothing newer read since** (main, branches, pull requests, sessions): the line, the log and the count come in the draw that ends the grey.
- **Something newer read:** the step is right in that draw. The checked steps turn grey as soon as the page knows of it, and each keeps the last check that confirmed it. The page then builds the list once more, off its own thread, from what it knew at that check and by that check's clock. If the step was wrong, the line follows; if a push changed it, nothing is said.
- **It can't be told,** because something known then is gone, that second list fails, or the page is closed first: the log keeps the step under `put_right_open`, and the weekly report counts it apart, never as 0. With every list, refused or not, the steps of a branch that hasn't moved are judged by that same list's commits of it, as the phone's own reading holds only the branch's newest one. So the phone can't find a list that is wrong about a branch's commits; only the job's own check can. For the rest the phone reads for itself and may hold less than the list did, so a rightly checked step may stay there for good. A few open steps in the weekly report are then no fault; a step put right always is.
- **A lookup nobody noted** isn't looked for here. The tests that build each step from its own notes, the trial's cases and the job's check of each set do that.

**Why the newest steps sometimes stay grey to the end** (S-038). Every step waits for the full check, as before S-038, when the phone can't be sure of any. The device's log gives the cause. The ones to expect:
- a record over 800 KB is new or changed;
- something newer reverts a commit that is older than the two weeks;
- over 100 pull requests changed since the list was made;
- **main's own line no longer leads to the list's commit** (L-0292). A merge names the line it was made on first, and the phone follows those names back from main's newest commit. They stop leading to the list when someone merges main into a branch and then puts that branch on main as it is, with no merge on GitHub. A plan may then have been frozen on another day than the list says. GitHub's merge button never does this. It lasts until the job has made the next list.
- the job's own proof of the list failed (below, "If a job fails").

**Known limits.**
- **The quick check of the newest steps is built for up to 400 branches** (S-038). GitHub gives them 100 a call. With 401 or more, the minute's 12 calls can run out before the check has all it needs. The grey then goes only after about two minutes: the desk asks again after one minute, while its first calls still count, and then not before the next. In a review with five pages of branches, 6 of 22 openings went that way. With 301 to 400 it can happen too, but only if the new records reach the phone long after the list, as on a very weak signal: the last calls are then spent before the check can ask, and the grey can go a minute later. In a trial of the desk's calls with made-up answers, 301 and 383 branches fitted the 12 calls when the new records came 3 or 8 seconds after the list, and not when they came 15 or 25 seconds after. In a review's real openings on a weak signal, with 301 and 340 branches, all grey was gone after 47 to 54 seconds, with no extra minute. Service-Desk had 261 branches on GitHub at the count the tests use.
- **With a ready-made list of version 2 or later** (S-036) every pull request is in it. **Without one** the phone reads the newest 300 in full (S-001 J12). Of an older one it sees whether it is open, and its merge on main. If an older one was renamed after its merge, or closed without merging, the page does not say so.
- **A phone that reads every record itself, with no list, shows less than one with a list,** because reading the rest would take tens of requests more. An open branch's row holds its newest commit alone. A spec's "frozen" step is dated by GitHub's shortened history of the file, so it may be missing or late. In Personal-Org-Operating-Model a pull request closed without merging has no row. The page does not say this.
- **The first freeze counts.** A spec frozen, reworded and frozen again has one "A spec is frozen" step, at the first commit on main whose text says frozen.
- **One step for each deploy run.** A run that made two deployments to a place shows the newest of them.

## Where the lists are
Each project's repository has a job, `desk-ready-list`, and a release of the same name that holds two to six files a set:
- `<version>-<commit>-list.json.gz`, the list;
- `<version>-<commit>-reads.json.gz`, the records;
- `<version>-<commit>-list.json.br`, the list packed tighter (S-037), for the phones that take the packed records;
- `<version>-<commit>-reads.json.br`, the same records packed tighter (S-033). An iPhone from iOS 18.4 on gets this one, about 56% of the size for Service-Desk; any other phone gets the one above. A project has it once its job's change for S-033 is merged.

**Records that pass 1.5 MB, packed, are cut in two** (S-038): so far only Service-Desk's. Then a set has two files more:
- `<version>-<commit>-new.json.gz` and `.br`: the records that reached main in the newest two weeks, in fewer days (three at least) where those are too heavy. They also hold the names of the steps they alone build right, and the notes that say what each of those steps rests on.
- `reads` then holds only the older records. Neither half can be used without the other for the full check.

**A long list starts with a head** (S-032): its newest 300 steps, and what else the page needs to draw them right. A phone draws it, grey, while the rest of the same file arrives. If the rest has not come and passed its checks after 90 seconds, the phone takes those rows away and reads every record itself. A list under 150 KB has no head, and needs none; from S-037 the limit is 200 KB as sent, packed. Service-Desk's job has made one since 21375b97, on main since 25 December 2026; it now runs the desk's code at f4de2f75, the merge of #630 (L-0216). The other two projects' jobs make none yet.

**"Unknown" on a frozen plan or a registered experiment.** Service-Desk's list, made by that code, carries each record's own word. Model-Lab's and Personal-Org-Operating-Model's don't yet: their jobs stay on older code until the next list version (L-0216). There a phone may show "Unknown" on such a step until it has built its own list, and again after it fetches a new one. This is known, not a new fault.

**Don't move a project's job to code that makes a head before that project's first rows have been measured with one** (L-0199). On a weak signal a head adds up to 45 KB, about a quarter of a second, before the first rows, and a list this small gains nothing from it: the whole list is already there when the page starts.
- **Model-Lab:** a little over the limit of 5.5 seconds either way (L-0201). With a head, about 5.7 to 5.9. Without one, as its job makes its list today, the median of 17 openings is 5.6, and of the ten on the last code that was measured, 5.55; the page before S-032 took 5.5. The owner accepted 5.55 for S-032's build (L-0203). That is for that build alone: the limit stays 5.5 for what comes after. Its job stays on its present code.
- **Personal-Org-Operating-Model:** the same rule holds for its job.
- **Either job may move** once its first rows with a head are inside the limit, or the owner changes the 150 KB from which a list gets a head.

**A set without its packed files is a good one:** phones get the others. It is not made again for that (L-0185).

The newest three sets of each of the two newest versions are kept. Making one is expected to take about a minute, and packing Service-Desk's records tighter about another. The job runs after a push to main. The agents' own merges are no such push, so:
- **Service-Desk:** the agents' merge starts the job itself. It also runs by itself every six hours, as a backstop.
- **Model-Lab:** it also runs by itself every 15 minutes.
- **Personal-Org-Operating-Model:** a push to main or a run by hand only.

When main has not moved since its set was made, the job makes no new set.

**The small file of checks and deploys** (S-036) stands on the same release: `<version>-checks-<run>.json.gz`. It holds each pull request's last checks, main's failed checks, and the deploys that have been decided. A phone asks for it when a project's page opens, at most once in 10 minutes for a project and 150 times a day in all. The key's line on the page says when it was read. If GitHub refuses the job one answer, no file is made and phones keep the one before. An answer that takes GitHub too long is asked for again in halves. It never says that something waits on you: that is always read live.

**The portfolio has no list.** Its page reads GitHub straight, only while it is open: every 5 minutes once it is read, or while a read of it fails. The first opening on a device can take 5 minutes, and says so. In `src/config/projects.json` it is the entry whose `model` is `none`, and it counts toward the 5 projects. If its repository's name changes, `src/public/early.js` names it too, and a test holds the two together.

## For the Chief of Staff

### Make a list again
On the project's Actions page: `desk-ready-list`, then Run workflow, on main. A run started by hand, or in Service-Desk by the agents' merge, also deletes the files the stop record withdraws.

**Running it does nothing while the release still holds a set of main's newest commit.** To have that same set made afresh, delete its files from the release first, the list before the others. A set the stop record withdraws is never made again: the next list comes once main has moved.

**If a set's new part (`<version>-<commit>-new.json.gz`, S-038) is lost from the release after it went up,** the job doesn't make the set again until main moves: it counts only the list and the old records. Phones then read the project themselves, which is slow but not wrong. To have it sooner, delete that set's plain list (`-list.json.gz`) and run the job by hand.

### Withdraw a list
1. **You must save a copy of its files before you file anything,** if they are still needed to find the fault. Once the withdrawal is on main, the next run started by hand or by the agents' merge deletes them, and that can be minutes later.
2. Add it to `intake/desk-ready-list.json` on Service-Desk's main. Its version and its whole commit are in the files' names:
   `{ "stopped": [], "withdrawn": [ { "project": "<owner>/<repo>", "version": <n>, "commit": "<sha>" } ] }`
   Keep what the record already holds, and its form: one mistake in it counts as a record that can't be read.
3. Phones stop using it once they have read the record: the desk checks Service-Desk's main every minute while it is open.
4. Run the project's job by hand, to delete the files, unless a merge by the agents has already done it.
   - **Then check that this run finished.** GitHub keeps only one run waiting, and an hourly run or one started by a failed check can push yours out of the queue. Those don't delete withdrawn files.
   - If your run shows as cancelled, or the files are still on the release, run it again. Phones obey the record meanwhile, so nothing wrong is shown.
5. Tell the owner the same day what was wrong and which rows it touched.

**Never take an entry out of `withdrawn`.** A phone closed for months must still meet it.

### Replace a wrong small file
A wrong small file tells a wrong word on every phone that holds it, and the job carries its lines for old pull requests into the next one. So a new run alone doesn't mend it.
1. Save a copy of the wrong file, and note which lines differ.
2. On the project's `desk-ready-list` release, delete every file named `<version>-checks-….json.gz`, of every version. There are two of each at most, and the job goes on from an older version's where the newest has none. Leave the lists and their records: they are not at fault.
3. Run the project's job by hand. With no small file before it, it reads everything again. In Service-Desk that is close to the 40 requests a run may make, so a few of the oldest pull requests may be left for the next run, and the page says how many.
4. Run the weekly check for that project again. Phones take the new file within the hour, or when the project's page is next opened.
5. **If the new file is wrong too, the fault is in the desk's code.** Put the project under `stopped` (below): its lists go grey and its checks go from every phone, which is better than a wrong word. Give the Builder the lines that differ.
6. Tell the owner the same day what was wrong.

**Deleting the files alone is not enough.** A phone keeps the one it holds until a newer one lands or the project is stopped.

### Stop and restart a project's lists
- **Stop:** put the project's `<owner>/<repo>` under `stopped`. Its job makes nothing, phones drop its small file of checks, and no list that came from a set loses its grey, except on a page that had already confirmed it since the desk was opened. The page does not give this reason: it goes on saying "checking for anything newer".
- **Restart:** take the name out of `stopped`, then run the job by hand.
- **`"commit": "all"` is for good.** It withdraws every list of that version, and that version can never be used again. To restart, the desk needs a new version number in its code, and each project's job must point at that code: three workflow changes, each with the owner's approval.

### If the stop record is missing or can't be read
It counts as stopped for every project. Every job fails with "No list was made", and lists already on phones stay grey. Put the file back from Git's history.

### If a job fails
**First see whether a list went up all the same.** A red run means one of two things (S-038):
- **"The list was not made"**: no new list went up, and what follows holds.
- **"The new records failed their proof"**: the fresh list is up, and it is true. But no step loses its grey early from it: the grey goes all at once, as before S-038. Each later run is red too, until main moves and a set passes. Give the Builder the kind of key the run names: it is a fault in the desk's code. Nothing needs withdrawing.

The desk sends no alert today. When no list was made, the project's older list stays in use and phones read more from GitHub, so opening gets slower but nothing on it is untrue. Look at the run on the project's Actions page.

### What the job's summary may say of the packed records
None of these stops the job, and the set is good in each case.

| It says | What to do |
|---|---|
| "Level 11 took over 2 minutes for the set, so the records were packed at level 9." | Nothing for one run. The two minutes hold all the slow packing of a set, what is packed only to measure the new records too (S-038). That file is about an eighth larger, so Service-Desk's grey lasts some 3 seconds longer on a weak signal. If most runs say it, tell the owner. |
| "The packed new records of … are … KB, over the … KB they are cut to fit …" | They were measured under the limit and came out over it, which should not happen. The set is good, but the newest steps lose their grey later on a weak signal. If the next run says it too, it is a fault to look into. |
| "The packed records differ from today's file once opened …", "… could not be packed …" or "… could not be put up …" | Only the two older files went up. Phones get those, and the grey lasts as long as before S-033. If the next run says it too, it is a fault to look into. |
| "Time for the first piece" | Service-Desk's packed records have passed 5 MB, and the grey is nearing 60 seconds again on a weak signal. Propose the plan for the first piece now, if nobody has (S-033, "Kept for later"). The weekly check says it too. |

The weekly check may note: "The new records there reach back 9 days, and 14 in the set made again; they are compared at 9." The job's two minutes ran out while it measured, so it took fewer days. Nothing is wrong with the set. If most sets say it, tell the owner.

### What the job's summary may say of the head
None of these stops the job, and the list is good in each case. Without a head a phone shows its rows once the whole list has come, as before S-032.

| It says the list has no head, because | What to do |
|---|---|
| "its head does not draw what the whole list draws (…)" | The job draws the page from both and compares them before it puts a file up, and they differed. It is a fault in the desk's code: give the Builder the words in the brackets. |
| "making the head failed (…)" | The same. |
| "even the smallest head passes 200 KB" | Very much waits on you at once, or the newest steps are very large. If the next runs say it too, tell the owner: the list needs another way of being cut. |

The weekly check finds a head that differs, one that should be there and isn't, and one that should not be. Where the job's own code can't make or prove a head, the weekly check says so as a difference, with the reason. A head left out for its size is only a note.

### Go back to a list without a head
Undo the desk's change (S-032): its page then takes the same files as before, head or none, so nothing on a release needs deleting.

### Go back to uncut records
Undo the desk's change (S-038) and put each project's job back to the code before it. Phones then take the sets of the version before: the release keeps the newest three of those too. Nothing needs deleting.

### Go back to two files
Undo the desk's change (S-033, part 2): phones then get the older files. If a project's job is put back as well, first delete its `-reads.json.br` files from the release by hand, since the old job doesn't clear them.

### The weekly check
Once a week, every set on the three releases is made again as things stood when it was made, and compared whole. The rule is specs/_S-027-weekly-comparison.md (docs/LEDGER.md L-0142). Run it once for each project, with `gh` signed in and a full copy of the project and of Service-Desk:

`node src/tools/ready-weekly.mjs --project <owner>/<repo> --clone <the project's copy> --desk <Service-Desk's copy> --report <file>`

With `--logs <folder>` it also reads the devices' logs (below).

It also opens each set's packed records and holds them against the records beside them. One that differs or won't open is a difference like any other.

**Of a set cut in two it compares both halves,** the names of the steps and the notes behind them (S-038). It then always says two counts, and both should be 0:
- **"confirmed steps would be put right":** steps the set names that the new records don't build right. A phone would have taken their grey off too early. The aim is 0: tell the owner the same day.
- **"sets failed their proof",** with the kind of key. See "If a job fails".

It also says when a set names under 9 in 10 of its newest steps. That is no fault: the others stay grey a little longer. If it goes on for a week, tell the Builder.

**The devices' logs** show how often the newest steps really lose their grey early. Each device keeps its last lines (200 at most) under the name `desk-device-log-v1` in the browser's storage. To count them, save each device's as one file ending in `.jsonl`, a line for each entry, in a folder outside every repository, and name it with `--logs <folder>`. The report then says how many openings confirmed no step early, with each cause, and how many steps were put right.

**Last, it reads the newest small file of checks again from GitHub** (S-036), every pull request's line of it, and says how many lines differ. A check run again since the file was made is counted as changed, not as a difference. A difference there alone withdraws no set, but the file must not stay up: replace it the same day (below). The job's own workflow file must name any extra workflow it counts as `--also <file>`, since the weekly check takes it from there.

It only reads GitHub, and leaves both copies as they were. On 23 December 2026 the sets took 7 to 29 seconds and 10 to 15 calls a project. The small file takes a call or two for each pull request and about three for each deploy, so expect several hundred calls for Service-Desk, of the 5,000 an hour. That part has not been run against GitHub yet.

**Personal-Org-Operating-Model is private.** What the check prints and its `--report` file hold that project's own words, so never put either in Service-Desk or Model-Lab, which are public. File there only how it ended and the counts.

The last line says how it ended:

| It ends with | What to do |
|---|---|
| **PASSED** (0) | Every set is the same, and the small file. Write down the date: this is the project's last clean check. |
| **NOT PASSED YET** (3) | The only differences rest on pull requests that changed after the set was made. Check each `CHECK` line by hand, as below. |
| **DIFFERENT** (1) | Withdraw every set made since the last clean check, unless you can show which are right. Check any `CHECK` lines too. |
| **NOT DONE** (2) | The check did not finish. The line gives the reason, such as GitHub's hourly limit, a copy of the wrong repository, or a job still putting its files up. It is not a pass, so run it again. **A difference listed above that line still stands:** act on it the same day. |

**Checking by hand:**
1. Open the pull request named in the line. The list gives the time of each change GitHub shows, but it can't say when the words changed. So always open "edited" on its description too, and look for a new title in its history.
2. Ask whether the set's value was right at the time the set was made. One changed while the job ran may rightly be held as before or as after.
3. A row's number or an order can move because of a changed pull request elsewhere in the list. It is right only if that pull request's own lines are right **and explain the move**: say which of its changes moved this row, and why to this place. If you can't, it is a difference. A new title moves no number by itself; a changed milestone can. A pull request that was only commented on moves nothing, and the check already counts a move beside one as a difference.
4. The line `list > built > key` is a fingerprint of what the list was made from. It is right only if the pull request's title, text, state or commits really changed after the set was made.
5. Write down what you found for every line. One you can't show right is a difference.

Report every difference to the owner the same day, those shown right included. A set whose commit, or a branch's, GitHub no longer has also reads as different, which may be a false alarm.

The record of the last clean check is kept by hand.

**Then the sample, checked by a person (V9).** The check above makes each set again with the desk's own code, so it can't see a fault in that code. The sample can (S-020 AC42). It lists 20 of the week's events and every step that waited on the owner in it, each with every field the timeline shows and a link to the record it names. The Chief of Staff makes it; someone who did not build the timeline checks it.

1. Have a full copy of each of the four repositories in one folder, under its own name (`Service-Desk`, `Personal-Org-Operating-Model`, `Model-Lab`, `portfolio`), and `gh` signed in.
2. Run it with any day of the week you want, Monday to Sunday in Chicago time, and a folder outside every repository:

   `node src/tools/weekly-sample.mjs --week <YYYY-MM-DD> --clones <the folder of copies> --out <a folder>`

   It only reads GitHub, and leaves the copies as they were. On 23 December 2026 it took about a minute and 66 calls. It ends with **DONE** (0), or with **NOT DONE** (2) and the reason, and then it writes no file: run it again.
3. It writes two plain text files. **The one with PRIVATE in its name holds the rows of the projects GitHub does not call public. Never put it, or words from it, in Service-Desk or Model-Lab.** File there only its counts.
4. Give both files to the reviewer. For each row they open the record it names and compare each field. "not recorded" is right only where no record says. They write down every field that differs, and any step they know waited on the owner that is not listed.
5. **For each merged pull request in the sample, also look at the map on the desk** (S-030). Open the project's page, go to that step, and check two things: the pull request has its own line above main, and the merge its line comes down to is the one GitHub shows. One that belongs to no milestone has no line; the filter's panel counts those. A wrong or missing line counts under V9.
6. Count for V9 what the plan counts: a wrong kind, state, who or time; an event no record supports; a reconstructed step not marked as one; a value shown where the records say nothing. The target is 0 over the first 30 days. The Chief of Staff reports each miss to the owner the same week, and any other field that differs beside it.

**How the 20 are drawn:** by a seed named in the file, the week's Monday unless you give `--seed <words>`. The same seed and records draw the same events. Each turn goes to the project with the fewest drawn, then to the kind with the fewest, so a small project's events are likelier to be drawn than a large one's. The file says how many there were to choose from.

**What it can't show:** it is what today's code shows for that week's records, not a picture of the phone that week, and a pull request's words are today's. The file lists the rest.

### The server's processor time
Cloudflare's free plan allows 10 ms a call. While someone opens a project's page several times on a device that holds no list of it, run `npx wrangler pages deployment tail <deployment id> --project-name <project> --format json > tail.json`, then `node src/tools/ready-cpu.mjs tail.json`. It needs the Cloudflare sign-in. **Delete `tail.json` afterwards: it holds sign-in headers.** Cloudflare documents the figure for Workers; whether it gives it for Pages is not confirmed.

### The file list each phone keeps
Since S-047 a phone keeps each project's list of files from GitHub, so opening the desk doesn't fetch it again while main stands still. It is no ready-made list: the phone makes it itself, and nothing is drawn from it until that opening's check says that main is where the list was made.

- **Where it is:** in the phone's `desk-page-reads` store, beside the page's records, under `<project>#tree-v1`. There is one for each project, and one for the portfolio (`portfolio#tree-v1`) once its page has been opened. Home's own read of the portfolio keeps none.
- **Signing out doesn't clear what a phone keeps,** these lists included. That is as before S-047.
- **When the phone is short of room**, the kept lists are deleted so that the page's records can be saved. No message shows; the next opening fetches the lists again.
- **When a list is damaged, or takes more than half a second to read,** the phone fetches it again.
- **Every time main moves, the whole list is fetched again.**
- **To undo it,** put the desk's earlier code back. The older code ignores the kept lists, so nothing has to be cleared from a phone, but for a phone with no room left: the older code can't delete the lists, so it can't save the page's records there and reads them again at each opening. Clearing the site's data on that phone mends it.
- **If the kept form ever changes,** give it a new number in `src/lib/store.js` and `src/lib/records.js`, and delete the old name.
