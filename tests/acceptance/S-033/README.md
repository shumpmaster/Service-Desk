# S-033 locked checks: slow downloads, and the records packed tighter

*Written by the Check author from specs/S-033.md (the desk's timeline, P-005), frozen 24 December 2026, with its join sheets, before any work exists. S-033 extends S-020, S-025, S-027 and S-032 and supersedes none. No locked check of theirs changes.*

*The files are called `s033d-*`: `s033-*` in tests/desk belongs to the operating model's S-033, another plan.*

Like S-027's, these checks open the real desk in a real browser and read the screen. Between the phone and the desk stands a line of our own (s033d-line.mjs), which sends each piece of a download when the check says, and writes down when the page lets a request go. Nothing here asks the desk's own code whether it is right.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-033/` from the repository root: each part in a process of its own, one after the other. One part: `node --test tests/acceptance/S-033/s033d-list.test.mjs`. It needs what S-027's need (tests/acceptance/S-027/README.md). No job runs them: the Builder, the Orchestrator and the Reviewer do.

| File | What it proves | Red on today's desk because | Takes |
| --- | --- | --- | --- |
| **Part 1** | | | |
| s033d-list.test.mjs | AC1 for the list; `join-test: S-033/J2` | a request ends 90 seconds after it was made, whatever has come | 85 s |
| s033d-records.test.mjs | AC1 for the records; `join-test: S-033/J2` | the same | 45 s |
| s033d-steady.test.mjs | AC1, Service-Desk's own records at 0.4 Mbit/s | the records are given up after 90 seconds, still arriving | 65 s |
| **Part 2** | | | |
| s033d-page.test.mjs | AC2 to AC4 on the phone; `join-test: S-033/J1` | the page never asks for the packed file | 27 s, red longer |
| s033d-server.test.mjs | AC4, which form the server sends; `join-test: S-033/J1` | the server refuses the new question | 2 s |
| s033d-maker.test.mjs | AC5 and AC6; `join-test: S-033/J1` | nothing is packed | 30 s |
| s033d-weekly.test.mjs | AC5 and AC6, the weekly check's own script over a release | the script reads the two gzipped files alone | 7 s |
| s033d-size.test.mjs | AC2's 60% and 70%, on the three projects' real records | nothing is packed | 60 s |
| s033d-job.test.mjs | the order, a run that dies, clearing, a withdrawn set; `join-test: S-033/J1` | the job knows two files, not three | 6 s |

**s033d-job stays red until Service-Desk's workflow change is in,** and that is the owner's to approve (.github/workflows is outside the Builder's lane). It runs the workflow's own steps with a stand-in for `gh`. `S033D_WORKFLOW=<file>` runs it on another project's workflow, for the other two approvals. It needs `jq` and Python's `yaml`.

The page's clock runs 6 times the wall's (4 in the last, 5 on the phone's checks of the packed file, 3 with an older server), timers and all, so nobody waits 90 real seconds. "30 seconds" is held as 28 to 37 on that clock: a second the machine loses counts as six. **On a busy machine run a red file alone before believing it.**

**These pass today, and must go on passing:** a connection lost half way ends the request then and there (records); a phone that can't open the packed file asks for today's (page); a phone that doesn't ask gets today's (server); a set with no packed file goes up as two files (job); the weekly check finds nothing in a true set, with a packed file or without (weekly).

## Measured, not tested

**AC2's times** are S-027 AC1's, measured once, on a machine doing nothing else: `S018_CLONES=<folder> S033D_PIN=<commit> node tests/acceptance/S-033/s033d-measure.mjs`, which takes S-027's options (tests/acceptance/S-027/README.md). It runs S-027's own locked measurement with two things added: the packed records on each release, at level 11, and an opener lent to the phone. It ends with 1 if a median misses, and says after each opening which form came and how long the opener took. `S033D_PIN` is Service-Desk's main at S-033's freeze; without it, S-027's commits are measured, two days smaller. The packed file goes on the release whatever the desk's maker does, so this measures the page and the server.

## What the Builder provides

The spec leaves these names open, so the checks fix them:

1. **The question:** `packed=1` beside `part=reads`, asked only by a page that can open Brotli. Any other value is refused with 400.
2. **The answer** says which of the two it is: `x-ready-packed: 1` for the packed file; none, or anything else, for today's. The other `x-ready-*` are that very file's own.
3. **The page opens it** with the browser's own `DecompressionStream('brotli')`, in the page or in a worker. That is also how it finds out whether it can: the constructor throws where it can't.
4. **The maker's third file** is `<version>-<commit>-reads.json.br`, in `--out` beside the two. It packs with Node's own `node:zlib`, in its own process or one it starts that inherits `NODE_OPTIONS`.
5. **What it says** may be printed or written to `GITHUB_STEP_SUMMARY`, and holds: "level 9" when it used it; "packed" and "differ" on one line when the packed file is left out; "Time for the first piece" (AC6). In a good run it says none of them.
6. **The weekly check** (src/tools/ready-weekly.mjs) finds a packed file that opens to another text, or won't open, as it finds any difference: "DIFFERENT", 1 at the end, no "PASSED". It says "Time for the first piece" on its screen, which alone is no difference. It reads GitHub through `gh api` as it does today; a new kind of question to GitHub would stop the check, which says so.
7. **`--against`** ends with 1 if a packed file is there and doesn't open to the text it should, passes if none is there, and gives AC6's sign too.

## How the words are read

- **Both places that ask.** The list is opened by its own address, where the script before the desk's code asks for it, and from home, where the desk's code does. Two more hold the desk's code back, so the early request is taken over half way: over a trickle, and in the middle of the 30 quiet seconds, which run on.
- **A trickle,** as J2 has it: a piece every 25 seconds, for 150 seconds. Today's slow reading must start 30 seconds in (26 to 42, as S-027's check has it), and the list must land on the request it began with and win.
- **"Made again as S-027 AC5 says."** For the records that is at once: within 6 seconds, as S-027's check has it. For the list, the 30 quiet seconds and the start of today's reading fall together, and AC5 says "at once" for the one and "once a minute" for the other. Either passes: again within 75 seconds.
- **Hidden:** the page is hidden 10 seconds after the last piece, for a minute. The request must still stand when it is shown again and end 30 seconds after that, not 20. It hears `visibilitychange` alone, as locking a phone may bring no more, and each place is tried twice: with the page's timers held till it shows (the event first, then the timers that fell due), and with them running on. S-027's own way of hiding a page sends pagehide and pageshow too and never holds a timer, so it isn't used here.
- **0.4 Mbit/s** is one line shared by all that comes down: the page's files and the desk's other answers packed as Cloudflare packs them, with no delay and no slowed processor, so a real phone takes longer. The clone is of 22 December, its records 6.7 MB; they are sent as slowly as the 7.0 MB of the freeze would come. **The limit is 4 minutes from the tap, by L-0184,** not the plan's 3½: with the records no longer thrown away and nothing else changed, today's desk takes 221 to 223 seconds, as its own other reads (1.9 MB) share the line.
- **"Can the phone open it" (AC2, AC4).** The test browser can't, so it is lent an opener (s033d-opener.mjs), laid over `DecompressionStream`. Node opens the bytes and hands them over as a file, neither slowed nor sent over the line: 0.2 seconds for Model-Lab's records on a slowed phone. A phone's own may take longer.
- **"No packed one again in that opening"** is held for the same project and for the next one opened. **"The set is refused":** its rows go, the next newest set takes their place, and the refused set's other file is never asked for.
- **"The same order" (AC3)** can't be seen but at one point: a file that both has the wrong fingerprint and won't open must be refused, as only the fingerprint coming first does. Each other check is held by a file that fails it alone.
- **"Over 2 minutes" (AC5):** the maker's own clock and timers run 40 times the wall's, and level 10 or 11 takes 5 seconds of it, in whichever of `node:zlib`'s ways it packs.
- **AC2's records** are the clones' of 22 December 2026, two days before the freeze. Shares then: 56.1%, 68.6% and 67.2%. **Model-Lab has 1.4 points to spare.** These commits are fixed, so it can't creep.
- **"5 MB" (AC6)** is 5,000,000 bytes: the sign at about 5.5 MB, none at about 4.6 MB, never for another project. "Until its plan is approved" has nothing a check could read.

## The proof

A right desk passes and a wrong one fails. Never set in a normal run:

- `S033D_DESK=right` puts S-027's stand-in desk in the place of src/, with S-033's rule laid over it (s033d-standin.mjs), and passes every check; for the maker it runs today's with a packing of our own behind it, and for the job it reads today's workflow with the smallest right change. `S033D_DESK=<fault>` is the same with one fault.
- `S033D_DESK=lifted` is today's own desk with its 90 seconds made 900, for s033d-steady.

Each fault was run on 24 December 2026 and failed the checks named; every other check of the same part, or for part 2 of the same file, passed.

| Fault | What is wrong | Fails |
| --- | --- | --- |
| `ninety` | a request ends 90 seconds after it was made (today's) | all but the lost connection |
| `ninety-early` | the same, only for the request made before the desk's code | every check of the list asked for as the page starts, and the two where the code comes late |
| `ninety-late` | the same, only for the requests the desk's code makes | the list from home, all five; the records, all but the lost connection; the steady line |
| `never` | nothing arriving never ends a request | nothing at all, a stop half way, the phone locked |
| `from-start` | no piece sets the 30 seconds back | the trickles, a stop half way |
| `first-piece` | only the first piece does | the same |
| `soon`, `late` | 20 seconds; 45 seconds | nothing at all, a stop half way, the phone locked |
| `hidden-counts` | time hidden counts | the phone locked, both ways |
| `hidden-resumes` | after hiding, the 30 seconds go on where they were | the phone locked, both ways |
| `clock-watcher` | hidden time is left out only by a timer that looks while the page is hidden | the phone locked, timers held |
| `pagehide-only` | only pagehide and pageshow are heard | the phone locked, both ways |
| `shown-only` | they start afresh when the page shows, but may run out while it is hidden | the phone locked, timers running |
| `taken-afresh` | they start afresh when the code takes the early request over | the code coming 20 seconds after the last piece |
| `taken-again` | the code makes the early request again | the trickles of the early request |
| `line-waits` | today's reading does not start while the list still arrives | the list's trickles |
| `slow-again` | the records are asked for again after 7 seconds | the records' stops and the lost connection |
| **The page** | | |
| `never-asks` | it never asks for the packed file (today's) | all but the guard |
| `blind` | it asks though it can't open it | the guard |
| `wont-refuse`, `wont-again`, `wont-loop` | after one that won't open: the set is refused; the next project is asked for packed; the same file is asked for again | the one that won't open |
| `opens-first` | it is opened before its fingerprint is checked | cut short on the way, and those that count what was opened or asked |
| `wrong-falls` | a wrong fingerprint falls back on today's file of the set | the two with a wrong fingerprint |
| `old-stuck` | the older server's 400 is taken for a lost request | the older server |
| `twice` | today's file is fetched as well | the first, and all that name what was asked |
| `no-sha`, `no-names`, `no-run`, `no-text`, `no-tree` | S-027's faults: that check is skipped | the file that fails that check |
| `grey-second`, `grey-newer`, `grey-stop` | S-027's faults: the grey doesn't wait for the records; what is newer; the stop record | the grey's checks of the same names (the first also most of the refusals) |
| **The server** | | |
| `any-uploader`, `no-record` | a packed file put up by anyone, or with no fingerprint on record, is sent | those checks |
| `unsaid` | nothing says which it is | all that expect the packed one |
| `encoded`, `stored` | `Content-Encoding: br`; no `no-store` | how it goes out |
| `unasked` | a phone that didn't ask gets it | the guard |
| `loose` | any value is yes | the one answer |
| `no-fall` | no packed file is a 404 | all seven that want today's file |
| **The maker** (`mk-`) | | |
| `none` | nothing is packed (today's) | all nine |
| `window`, `level` | a window of 4 MB; always level 9 | the first, and level 9's |
| `unopened`, `quiet`, `dies` | it isn't opened again; nothing is said; the job ends | the two that differ |
| `patient`, `still` | level 11 is waited for; level 9 is used and nothing said | level 9's |
| `against` | the weekly comparison passes over it | the weekly comparison |
| `no-sign`, `week-sign`, `soon-sign`, `any-sign` | no sign; none from the weekly comparison; at 4 MB; for any project | the sign's own three |
| **The weekly script** (`wk-`) | | |
| `none` | it passes over the packed file (today's) | the two that must be found, the sign |
| `no-sign` | no sign | the sign |
| `missing` | a set with no packed file is a different one | no packed file at all |
| **The job** (`job-`) | | |
| `list-first`, `packed-last` | the list goes up before the records; before the packed ones | the order, the lost run, the same set again, clearing; for the first also the two-file set |
| `at-once` | all three files in one command, which `gh` sends side by side: here the list lands first, the worst case | all but the withdrawn set |
| `records-first` | clearing takes the records away before the list | clearing, the withdrawn set |
| `no-label` | no run and time as its label | the order, the lost run |
| `old-kept` | clearing passes over packed files | clearing, the withdrawn set |
| `left-there` | an earlier run's packed file isn't taken away first | the lost run, the same set again |
| `must-pack` | a set of two files ends the job | the two-file set, clearing |

## Not covered here

- **S-032 AC6's 90 seconds** for a head's unchecked rows. No file has a head until S-032 is built, so there is nothing to draw and nothing to time. **S-032's own checks must hold those 90 seconds beside a file that is still arriving** (S-033 AC1's last sentence): the rows go, the slow reading starts, and the file goes on arriving and still wins when it lands.
- **S-027 AC4's 3 seconds and AC5's 30** are S-027's checks (set, refuse); they stand.
- **A real iPhone:** whether iOS keeps a download alive while the phone is locked. If it cuts it, that is a lost connection.
- **AC2's times** are measured, not tested (above). Nobody has measured them with the packed records on a built desk.
- **The first step's trial page,** which part 2's build takes away: whether the owner's iPhone opens the packed file is answered on the phone.
- **How often the weekly check is run,** and what the Chief of Staff does with what it finds: records, not code.
- **GitHub's and Cloudflare's machines:** what level 11 takes there, the server's processor time, and whether Cloudflare leaves the bytes alone. The spec has the Builder note the first two before the owner is asked.
- **Main's set isn't made again for want of its packed file:** ruled so in L-0185, on which no check rests. The plan touches it where it says that the job "must know the new name where it looks for a set" (specs/S-033.md:84), and L-0185 says how that is read.
- **The text of the workflow** beyond the job that writes to the release.
