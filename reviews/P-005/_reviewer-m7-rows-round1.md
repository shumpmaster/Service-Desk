Verdict: FAIL
Outcome: An answered step's sheet is really drawn, but the desk can say "No longer on the list" of a question that still waits, pull requests and sprints read "not recorded" where GitHub holds the words, and an old event's address draws every row at once.

Reviewed: build/builder/S-020-rows, d7bb36b2..f16f7ada. Paths are in that tree. Nothing here came from memory. I did not open the Builder's return.

## Blocking findings

**B1. The desk says "No longer on the list" of a question that still waits, when a read is unfinished and the next one fails.**
- Reproduced through the live path (`deskWorld`, `pageOf`, `pageNode`):
  1. A read finds a new question, but the time it was added is not read yet, so the list is unfinished.
  2. The next read fails.
  3. The question's address opens a sheet reading "No longer on the list … No answer to it is on record. That is as the desk last read it, 11:59 am."
- The same happens on a first read that never finished, with nothing kept.
- **Cause:** src/public/timeline.js:384-388 leaves the project early while reads fail. It keeps the older waiting entries, or none, and never sets `unfinished`, but `paths` comes from the newer read. `listKnown` (src/lib/tl-page.js:435) then counts the list as known.
- A new question is exactly what a notice points at. This breaks AC24 and AC16 ("A failed read never empties the waiting list").
- The Builder's test covers "unfinished" and "failed" apart, never together. Removing the as-of words from the sheet also fails no test.

**B1b. The same sheet can give a stale "GitHub's own word".**
- For a pull request off the list it prints the word from the kept pull-request list (tl-page.js, `doneSheet`).
- That list is read again only when main moves or the day changes (src/lib/scheduler.js:1181-1190).
- So a pull request closed without merging can read "GitHub's own word for it: open.", with no time given. I reproduced the words on the model with a kept entry still saying open. The timing is from reading the code.

**B2. On the live desk every pull request row says "What it changed: not recorded", whatever GitHub holds. Only the checks' adapter shows the words.**
- src/public/timeline.js:126 hands the event reader `body: ''` for every pull request. The adapter hands it the real body.
- One made-up pull request with a Purpose section gave:

| | Title | What it changed | Milestone |
|---|---|---|---|
| Live path | not recorded | not recorded | not recorded |
| Same record with its body | "Open faster" | "The desk opens faster." | M1 |

- The empty body is older than this piece, but this piece now prints the false line on each pull request row.
- The desk already fetches `body` (src/lib/github.js:80) and drops it in `keptPull` (src/lib/pulls.js:303).
- The other four M7 builder branches I checked (events, actions, holds-up, core-names) have the same line.

**B3. An address at an old event draws the whole list at once (your question 4).**
- tl-page.js:397-399 stretches the window back to the event.
- With 2,500 made-up events and the oldest one's address: 2,500 rows, about 45,000 elements and 2.9 MB of markup. Base draws 20 rows.
- **AC11:** "loads earlier events in pages … and never all at once on opening" (specs/S-020.md:437).
- **S-025 AC5:** "Opening the page draws … only the rows in view … at most AC11's first page of event rows, at most 100", and AC11 "is read as what the page draws" (specs/S-025.md:75-87).
- J13 and AC48 ask for "an event at the pointer". They do not ask for every row after it.
- I see no conflict if the page draws a window around the event, but the design has no control for the later rows left out. If the Builder needs one, put that to the owner.

## Your four questions

**1. The answered step's sheet: yes, it is really drawn.**
- The page's own markup holds a dialog with the title, "Answered", "This is answered, so it no longer waits on you." and the answer's record.
- "Answered" needs the answer file on main as last read, so it stayed true when I made the read unfinished, failed or an hour old. The sheet is not drawn before a first good read, or when the project can't be drawn.
- "No longer on the list" is the unsafe half (B1, B1b).

**2. "What it is".**
- **Sprint: "not recorded" does not satisfy S-020 once the record exists.**
  - AC55 (:452): "until that record exists the place shows 'not recorded' … once the record exists, it shows the record's value (J17)".
  - AC55 (:453): "The line on what each project and sprint is … the batch 1 record for T12; until then the line reads 'not recorded'".
  - J17 (:721): "the Builder takes them from the batch's records when it lands".
  - S-020:553: until every part is read, a place is "never quiet, 'nothing waiting' or 'not recorded'".
  - The record has landed. AGENTS.md §4 asks for `## Purpose`, and 70 such headings are in the last 400 merges on Service-Desk's main.
- **J12 is not the reason.** S-020's J12 (:716) is the weekly value record. The limit the code comment cites is S-001's J12, "never the rest of the body" (specs/S-001.md:15930-15941). S-020:553 lets the desk read more, and src/lib/** is in its areas. If you read S-001's limit as still binding, that is a question for the owner, not a reason to show "not recorded".
- The locked test cannot catch this, because its sample, #465, is older than the form.
- **Project: "not recorded" is right today.** No plan on Service-Desk's, Model-Lab's or the operating model's main has a `purpose:` line; only the templates do. `purposeOf` will read one when it appears.

**3. The line under each phase heading: required by reference, not by a line of its own.**
- It is a sentence saying what the phase is (v56 :8638, :8758), not a drawn rule.
- AC55 names only "each project and sprint".
- AC53 (:450) says names follow PlainTitle, whose card says "A line on what each thing is, under each project, phase and sprint: the phase's in the operating model's words". AC9 (:435) draws the list by LevelRails, whose v44 note says the same.
- The words are fixed in v56 and need no record, and I found no line leaving it to a later milestone. I read it as an M7 gap. It was not in this piece's brief, so it does not block here.

**4.** See B3.

## Not blocking
- **N1.** The live page never scrolls to the event an address names. The row gets a class, but nothing brings it to the centre, and `restorePlace` leaves a new address at its top. So "an event at the pointer" (AC48, J13) is not met live. This is older than the piece, and it means B3's rows don't bring the owner to the event.
- **N2.** `deskWorld` gives no `hasEvent`, so an unknown event's address shows no "can't find" line on the live desk (AC48). Also older.
- **N3.** A project with several plans always reads "not recorded", even once a plan has a purpose. Service-Desk has two plans, so its line can never fill. The spec does not settle this.
- **N4.** From reading: a portfolio pull request that no longer waits opens no sheet and says nothing, since the desk keeps no portfolio events. The owner put those events in the next item.
- **N5.** From reading: an address naming the wrong kind for a step that still waits opens the project silently.

## What I ran
- **Desk suite:** no failures. My 1,700-second limit cut the first run after 1,466 passes. I ran the rest from `notify-entry` on: 574 passed, 1 skipped.
- **Locked files, base against head:** 145 results from 11 whole files and part of a twelfth, then 21 from S-018's "not recorded" file and S-025's page file. No test went from passing to failing.
  - Red check 0 now passes.
  - 81 lost the row and short-card complaints and stays red on another message.
  - 82 is left with the handover flag, spend, ceiling and usage.
  - 85 still crashes on the entry with no id.
- **Not compared:** S-025's reads file, and the end of S-024's reading test. The background limit stopped that run.
- **Do the Builder's tests fail when the fix is undone?** Yes for the timeline.js change, the done sheet, the unfinished and first-read guards, the row's line and the reach. No for the as-of words.
- **Other checks:** surface_guard OK, v3_checks scope OK, build in step (58 modules).

My worktrees are removed. The probes are `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp/probe.mjs` and `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp/big.mjs`; each takes a checkout's path.

## Open questions
1. Who fixes the dropped pull request body? One change in src/lib/pulls.js and src/public/timeline.js would serve both the pull request rows and the sprint line. The kept list's key would have to move on, so devices read it again.
2. Should the phase line join M7, or go to the owner as a named gap?
3. Which plan's purpose is the project's, where a repository has several?
4. The checklist my charter names is not in this repository. I found a copy in /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md, but read only the first 90 lines of its §12 and saw no reviewer checklist there. I used your brief, AGENTS.md and the charter. There is no pull request body in this range to check.

