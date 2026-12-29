# S-047's locked checks: each answer written once, and an unchanged file list not asked for again

Written by the Check author from specs/S-047.md (frozen 28 December 2026, L-0273) before any work exists, without reading src/. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-047/` from the repository root, Node 22, about five minutes, no browser and no network. It needs a full clone: today's desk (99db49d9) is taken from Git and used beside the new one.

| File | Holds |
| --- | --- |
| s047-answers | AC1: twenty kinds of board check and records call, answered byte for byte as at 99db49d9, the byte count too, in letters of one to four bytes; each answer written out once. AC5: the sign-in first, what a call may ask for, no request that writes, no more requests over four openings of home and of a project's page |
| s047-kept | J1, AC2: four openings with one asking; every project's list kept; its size; nothing drawn before the check answers or when it fails; main moved; a card gone since; pull requests in full; the "truncated" mark |
| s047-room | J1, AC2: no room, told at once or at the transaction's end; two tabs; a list damaged or of another form; one that comes late or never; the store at version 1, opened by the desk of 99db49d9 and by this one again |
| s047-time | AC3's second limit alone: Service-Desk's board check with an unchanged list, at most 5 ms of processor time, the middle of 15 runs |
| s047-measure.mjs | AC3 whole, by hand (below) |

"Says the same" is always the page's own words, against the same phone with its lists taken away, at the same moment.

## What the Builder provides
Names stay free but for these:
- **Where:** the database that holds the page's records, `desk-page-reads`, at version 1 with its one shelf. The plan's "own name" is the entry's key.
- **One entry for each project** holds the list, its commit (40 letters) and the commit's time, as text or as a number, with no field called `files`. Paths stand in it whole, as text, so not packed: the checks know a list by a file's name that only GitHub's list has.
- **Reading and writing** by the calls s047-store.mjs knows: get, getKey, getAll, getAllKeys, count, put, add, delete, clear, openCursor, without key ranges. A list is read by its own key, or the records wait with it.
- **The half second** is the page's `setTimeout`. A call may leave with `head` null then, as today's do.
- **Damaged** includes an empty list, and a commit that is none: the server answers such a check 400.
- **AC1 is seen at `JSON.stringify`,** the only writer it counts: what a call writes out and what then stands in its answer. A part written first and put in as a text isn't counted twice.

## AC3, measured by hand at the Build gate
`S018_CLONES=<folder> node tests/acceptance/S-047/s047-measure.mjs [--after <folder>] [--out <file>]`, about eight minutes, with nothing else heavy on the machine. It ends with 1 when a limit is missed. The folder holds clones of the three projects and the portfolio. It opens home and each project's page four times on the code before and after, main standing still, then plays each call again on its server alone, 5 times to warm and 15 times timed, before and after side by side in a shuffled order. A kind that seems slower by more than 1 ms is timed in two rounds more, and the middle round judges it. The time is the process's processor time (`process.cpuUsage`), unpacking GitHub's answers included. "No kind slower by more than 1 ms" compares the very same calls where both sides make them (the middle of the kind's), and the kind's middle call where not.

## Not checked here
- **AC4:** the owner's own pictures of the preview's Metrics page.
- **AC5's seconds:** S-037's measuring in a real browser, by hand: `S018_CLONES=<folder> node tests/acceptance/S-037/s037-measure.mjs`. Its limit for Model-Lab's first rows on a weak signal is 5.5; this build may take 6.0 (L-0273), so that row is read by eye.
- **A real browser's store:** the store here is a stand-in with a browser's rules. A real "no room" on an iPhone isn't tried.
- **The portfolio** is no project of the desk's here: its list is small and may be kept or asked for.
- **"Withdrawn just now"** as such: the card's "Done · last 24 h" row, its times and nine other pages must say what they say with no list kept.
- **Two tabs** are two openings interleaved on one store, not two live pages.
- **"This desk's form of before"** can't be named yet; another form is stood for by a record with `form`, `v` and `version` at 999.

## State on 99db49d9 (its src/ is the "today" of the plan)
| File | Green now, and must stay | Red now, and why |
| --- | --- | --- |
| s047-answers | 8: the same bytes, the marks, the byte count, the sign-in, what may be asked, nothing that writes, no more requests, the setting | 2: every answer is written out 2.0 times |
| s047-kept | 1: the setting | 11: the lists are asked for again at each opening, or "the phone keeps no list" |
| s047-room | none | 8: "the phone keeps no list" |
| s047-time | none | 1: 15 to 23 ms, the list being asked for |
| s047-measure.mjs | no kind slower | a fall of 0 (29 to 34 calls over 10 ms of about 288); the board check at 13 to 18 ms |

The plan's first measuring gave 29 of 261. The count moves with the machine and the openings' pace. Service-Desk's board check in twelve openings makes up the fall of 12 by itself; the rest comes from calls just over 10 ms, so run it on a quiet machine.

## Proof
`S047_DESK=<name>` lays the plan's kept list over the desk as it is (s047-standin.mjs), right or with one fault; `S047_SERVER=<name>` spoils the server's answers. Both are unset in a normal run.

Right (`S047_DESK=right`, on a copy whose server writes once): all green; s047-measure: a fall of 13 in one run and 16 in another, the board check at most 1.8 ms, no kind slower by more than 1 ms. Each fault turns checks red:

| `S047_DESK` | The fault | Red in |
| --- | --- | --- |
| early | draws from the kept list before the check answers | kept, room |
| stale | uses the kept list when main has moved | kept, room |
| seen | shows the kept list first, then the new one | kept, room |
| mixed | another commit than its list's | kept, room |
| loose | the list without its commit's time | kept, room |
| fat | GitHub's whole answer kept | kept |
| files | a field called `files` | kept, room |
| second | the store at version 2 | kept, room |
| noroom | the lists don't give way | kept, room |
| waits | no half-second limit | room |
| trusts | a damaged list is used | room |
| one | Service-Desk's list alone kept | kept |
| opened | only the opened page's project kept | kept, room |
| nopulls | pull requests not read in full | kept |
| untruncated | the "truncated" mark lost | kept |
| twice | each board check asked twice | answers |

| `S047_SERVER` | The fault | Red in answers |
| --- | --- | --- |
| letters | the byte count in letters | same bytes, count |
| order | another order of fields | same bytes |
| asks | one request more | same requests |
| slow | (s047-measure alone) 2 ms more in each records call | "no kind slower", in every round |

"No more requests" is compared request by request over the four openings together, the least of three phones against the most of three. The server's calls and the reads of files' texts may be 2 above, since how reads fall into calls moves with the machine's pace: one more call in a single opening isn't seen, one in each is.

**When a later plan changes an answer, or adds a request,** s047-answers and its comparison with 99db49d9 change with it, by that plan's own word.
