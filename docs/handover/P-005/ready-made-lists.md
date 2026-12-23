# The ready-made lists: operating notes

## What this means for you
A new phone would need many minutes to read a project's whole history from GitHub. So each project has a ready-made list, and your phone draws that first. The rows are grey until your phone has checked with GitHub for anything newer. Nothing here needs you day to day: your Chief of Staff watches the lists and tells you the same day if one was wrong.

For S-027 AC9 (specs/S-027.md). The rest of the timeline's notes (S-020 AC45) come with its handover.

## What the words on the page mean
| You see | It means |
|---|---|
| "As of 11:42 am, checking for anything newer", grey rows | This is the ready-made list, true at that time. Your phone is reading what came after it. |
| Rows no longer grey | Everything newer has been read in, and the list has not been withdrawn. |
| "As of 11:42 am. Can't check whether this list was withdrawn, so it stays grey." | The desk can't read the record that says which lists to distrust. The rows were true at that time; don't rely on them for what is newest. |
| "As of 11:42 am. Can't read Service-Desk's pull requests since 11:43 am, so it stays grey." | GitHub is not giving the desk that project's pull requests, so one merged since may be missing. The desk keeps asking, and the grey goes once it has them. |
| "Can't check for anything newer", beside Now | One of the two reasons above, or your phone has no connection. The line at the top of the page says which. |
| "Reading every record, which can take …" | No ready-made list could be used, so your phone is reading everything itself. It switches to a list if one arrives before it is done. |
| "3+", or "so far, may be more" | Three things are known to need you, and some projects are still being checked. What needs you always comes from GitHub, never from a ready-made list. |

## Where the lists are
Each project's repository has a job, `desk-ready-list`, and a release of the same name that holds two files a set, named `<version>-<commit>-list.json.gz` and `<version>-<commit>-reads.json.gz`. The newest three sets of each of the two newest versions are kept. Making one is expected to take about a minute. The job runs after a push to main and, in Service-Desk and Model-Lab, also every 15 minutes, because the agents' own merges don't start it. When main has not moved since its set was made, the job makes nothing.

## For the Chief of Staff

### Make a list again
On the project's Actions page: `desk-ready-list`, then Run workflow, on main. A run started by hand also deletes the files the stop record withdraws.

**Running it does nothing while the release still holds a set of main's newest commit.** To have that same set made afresh, delete its two files from the release first. A set the stop record withdraws is never made again: the next list comes once main has moved.

### Withdraw a list
1. **Save a copy of its two files first,** if they are needed to find the fault.
2. Add it to `intake/desk-ready-list.json` on Service-Desk's main. Its version and its whole commit are in the files' names:
   `{ "stopped": [], "withdrawn": [ { "project": "<owner>/<repo>", "version": <n>, "commit": "<sha>" } ] }`
   Keep what the record already holds, and its form: one mistake in it counts as a record that can't be read.
3. Phones stop using it once they have read the record: the desk checks Service-Desk's main every minute while it is open.
4. Run the project's job by hand, to delete the files. GitHub keeps only one run waiting, and a newer one replaces it. So look afterwards that the files are gone, and run it again if they are not.
5. Tell the owner the same day what was wrong and which rows it touched.

**Never take an entry out of `withdrawn`.** A phone closed for months must still meet it.

### Stop and restart a project's lists
- **Stop:** put the project's `<owner>/<repo>` under `stopped`. Its job makes nothing, and no list that came from a set loses its grey, except on a page that had already confirmed it since the desk was opened. The page does not give this reason: it goes on saying "checking for anything newer".
- **Restart:** take the name out of `stopped`, then run the job by hand.
- **`"commit": "all"` is for good.** It withdraws every list of that version, and that version can never be used again. To restart, the desk needs a new version number in its code, and each project's job must point at that code: three workflow changes, each with the owner's approval.

### If the stop record is missing or can't be read
It counts as stopped for every project. Every job fails with "No list was made", and lists already on phones stay grey. Put the file back from Git's history.

### If a job fails
The desk sends no alert today. The project's older list stays in use and phones read more from GitHub, so opening gets slower but nothing on it is untrue. Look at the run on the project's Actions page.

### The weekly check
Once a week, every set on the three releases is made again as things stood when it was made, and compared whole. The rule is specs/_S-027-weekly-comparison.md (docs/LEDGER.md L-0142). Run it once for each project, with `gh` signed in and a full copy of the project and of Service-Desk:

`node src/tools/ready-weekly.mjs --project <owner>/<repo> --clone <the project's copy> --desk <Service-Desk's copy> --report <file>`

It only reads GitHub, and leaves both copies as they were. On 23 December 2026 it took 7 to 16 seconds and 10 to 12 calls a project. The last line says how it ended:

| It ends with | What to do |
|---|---|
| **PASSED** (0) | Every set is the same. Write down the date: this is the project's last clean check. |
| **NOT PASSED YET** (3) | The only differences rest on pull requests that changed after the set was made. Check each `CHECK` line by hand, as below. |
| **DIFFERENT** (1) | Withdraw every set made since the last clean check, unless you can show which are right. Check any `CHECK` lines too. |
| **NOT DONE** (2) | The check says nothing about the lists. The line gives the reason, such as GitHub's hourly limit. Run it again; it is not a pass. |

**Checking by hand:**
1. Open the pull request named in the line. The list gives the time of each change GitHub shows, but it can't say when the words changed. So always open "edited" on its description too, and look for a new title in its history.
2. Ask whether the set's value was right at the time the set was made. One changed while the job ran may rightly be held as before or as after.
3. A row's number can move because of a changed pull request elsewhere in the list. It is right if that pull request's own lines are.
4. Write down what you found for every line. One you can't show right is a difference.

Report every difference to the owner the same day, those shown right included. A set whose commit, or a branch's, GitHub no longer has also reads as different, which may be a false alarm.

This is the comparison alone. V9's sample and the record of the last clean check are the Chief of Staff's own weekly work (S-020 AC42).

### The server's processor time
Cloudflare's free plan allows 10 ms a call. While someone opens a project's page several times on a device that holds no list of it, run `npx wrangler pages deployment tail <deployment id> --project-name <project> --format json > tail.json`, then `node src/tools/ready-cpu.mjs tail.json`. It needs the Cloudflare sign-in. **Delete `tail.json` afterwards: it holds sign-in headers.** Cloudflare documents the figure for Workers; whether it gives it for Pages is not confirmed.
