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

The page's clock runs 6 times the wall's (4 in the last), timers and all, so nobody waits 90 real seconds. "30 seconds" is held as 28 to 37 on that clock: a second the machine loses counts as six. **On a busy machine run a red file alone before believing it.**

**It passes today, and must go on passing:** in s033d-records, a connection lost half way ends the request then and there.

## How the words are read

- **Both places that ask.** The list is opened by its own address, where the script before the desk's code asks for it, and from home, where the desk's code does. Two more hold the desk's code back, so the early request is taken over half way: over a trickle, and in the middle of the 30 quiet seconds, which run on.
- **A trickle,** as J2 has it: a piece every 25 seconds, for 150 seconds. Today's slow reading must start 30 seconds in (26 to 42, as S-027's check has it), and the list must land on the request it began with and win.
- **"Made again as S-027 AC5 says."** For the records that is at once: within 6 seconds, as S-027's check has it. For the list, the 30 quiet seconds and the start of today's reading fall together, and AC5 says "at once" for the one and "once a minute" for the other. Either passes: again within 75 seconds.
- **Hidden:** the page is hidden 10 seconds after the last piece, for a minute. The request must still stand when it is shown again and end 30 seconds after that, not 20. It hears `visibilitychange` alone, as locking a phone may bring no more, and each place is tried twice: with the page's timers held till it shows (the event first, then the timers that fell due), and with them running on. S-027's own way of hiding a page sends pagehide and pageshow too and never holds a timer, so it isn't used here.
- **0.4 Mbit/s** is one line shared by all that comes down: the page's files and the desk's other answers packed as Cloudflare packs them, with no delay and no slowed processor, so a real phone takes longer. The clone is of 22 December, its records 6.7 MB; they are sent as slowly as the 7.0 MB of the freeze would come. **The limit is 4 minutes from the tap, by L-0184,** not the plan's 3½: with the records no longer thrown away and nothing else changed, today's desk takes 221 to 223 seconds, as its own other reads (1.9 MB) share the line.

## The proof

A right desk passes and a wrong one fails. Never set in a normal run:

- `S033D_DESK=right` puts S-027's stand-in desk in the place of src/, with S-033's rule laid over it (s033d-standin.mjs), and passes every check of part 1. `S033D_DESK=<fault>` is the same with one fault.
- `S033D_DESK=lifted` is today's own desk with its 90 seconds made 900, for s033d-steady.

Each fault was run on 24 December 2026 and failed the checks named; every other check of part 1 passed.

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

## Not covered here

- **S-032 AC6's 90 seconds** for a head's unchecked rows. No file has a head until S-032 is built, so there is nothing to draw and nothing to time. **S-032's own checks must hold those 90 seconds beside a file that is still arriving** (S-033 AC1's last sentence): the rows go, the slow reading starts, and the file goes on arriving and still wins when it lands.
- **S-027 AC4's 3 seconds and AC5's 30** are S-027's checks (set, refuse); they stand.
- **A real iPhone:** whether iOS keeps a download alive while the phone is locked. If it cuts it, that is a lost connection.
