*Draft 1 of S-033 (0d001d13), kept for the lasting change that is planned after M7. It failed its review: read _plan-round1.md with it. Not a frozen text.*

# Spec S-033 — The grey goes in under half the time on a weak signal

status: draft   workstream: P-005 (the desk's timeline)
work-type: feature   design_id: P-005   lineage: [S-020, S-025, S-027, S-030, S-031, S-032]   (extends them, supersedes none; all of theirs stands but for the words named in "What this changes")
mechanism: The records' file gets a small first piece at its front: the last two weeks' commits and records, and what little of the older ones the newest steps need. The phone joins what is newer to the ready-made list with that piece alone, and the grey goes. The other records follow, and the phone then checks every step by its full reading, as it does today.
problem: On 24 December 2026 Service-Desk's grey took 60.3 seconds to go on a weak signal, against S-027 AC1's limit of 60. 46 of them were one download, the records, which grows every day.
milestones: M7

*Draft 1. The owner asked for this plan next (L-0180, 2A). **Built after S-032.** It uses S-032's way of reading a file while it arrives, so it needs the same Yes from the owner's iPhone. Code is cited as at 8cd5659b.*

**Words.** The **list**, the **records** and the **head** are as in S-032. The **piece** is the new front of the records' file. **Greyed**, *measured*, *modelled* and *estimated* are as in S-027; *worked out* is a sum on measured figures.

## What the records' file holds
Service-Desk's, made at 75d446e0: 6.95 MB packed, 22 MB unpacked. Each kind below was packed by itself, so the sum differs a little.

| What | Packed | Needed for the grey to go? |
| --- | --- | --- |
| Review files, 1,062 | 2,440 KB | Only those that are new, and the last days' |
| Specs, 23 | 1,790 KB | Their first 12 lines (59 KB), and new ones |
| Commits, 5,925 | 870 KB | The last days' (130 KB for two weeks) |
| Answers and decisions, 494 | 310 KB | The last days' |
| Handovers, 121; research, 77 | 475 KB | The last days' |
| Plans, ledger, dispatch log, the rest | about 270 KB | The plans, the ledger and the log |
| Every file's name and fingerprint; branches; ledger versions | about 210 KB | Yes |

Today the draw that ends the grey builds all 7,300 steps again from every text, though newer work truly changes a handful. In the last half day before that list, 178 commits and 73 files changed only 3 older steps. **That is why it waits for everything.** Once a card is open it needs one or two texts, not the file.

**What grows:** all of it but the branches; commits and reviews most. On average 82 KB a day since 30 September, about 37 MB in a year. The last days were far busier.

## The choice
Service-Desk's grey on a weak signal, *worked out* from the 60.3 seconds measured.

| Way | Now | In a year | What it costs |
| --- | --- | --- | --- |
| Today | 60 s | about 5 minutes | nothing |
| Pack the records tighter (Brotli: 3.9 MB) | about 40 s | about 3 minutes | nothing in safety; a second form of the file |
| Send long texts shortened first (3.1 MB) | about 35 s | about 2½ minutes | shortened texts can't be checked until the rest is in |
| **A first piece of the last two weeks (1.15 MB)** | **about 23 s** | **about 50 s** | **most older texts are checked after the grey goes, not before** |
| Leave old texts out; ask when a card opens | as the piece | as the piece | needs the piece too; and nothing would ever check the older steps on the phone |
| Send only what is new since the phone's own copy | no gain | no gain | a phone that holds a list does this today; a new phone holds none |

**Chosen: the first piece.** Only it stops the wait growing with the records. It adds no file, no permission, no request and no money. Old and new desks read old and new files alike.

## Acceptance criteria (scenarios; owner-approved)
- **AC1** [trace: V8 → AC1] — When a signed-in device that has never held a project's list opens its page, then the grey goes within these times of the tap:

  | | Normal signal | Weak signal |
  | --- | --- | --- |
  | Service-Desk | 20 s, as now | **35 s** (S-027: 60) |
  | The other two projects | 20 s, as now | 40 s, as now, and no later than on the desk before this |

  - Measured as S-027 AC1 says, medians of five, pull requests in the list, at the size it has at the freeze. S-032's times for the rows still hold.
- **AC2** [trace: V8 → AC2] — When a project has grown by a year, then the grey still goes within 60 seconds on a weak signal:
  - Tested on Service-Desk's list and records made five times as long: steps, commits, files, specs, plans, ledger and branches alike.
  - **The piece is never over 2.5 MB as sent.** Where two weeks would pass that, it holds fewer days, never under three. If it still passes, or if the records' file is under 1 MB, the file has no piece, the job's summary says so, and the page waits as today.
- **AC3** [trace: V9 → AC3] — When the grey goes, then all of this is done, and never sooner:
  - **The piece is whole.** Its fingerprint matches the one in the list's file, which has itself passed S-027 J2's check.
  - **Every full text in it** matches its own Git fingerprint, and **every current file's** path and fingerprint, old ones too, match main's tree, read from GitHub.
  - **Everything newer** on main, in its branches and in its pull requests is read in, and the stop record is read, as S-027 AC2 says.
  - **What is newer is joined to the list:** each new step is added, each step the newer work touches is replaced, a step whose commit, branch or file is gone goes, and every number is worked out again. The result is the list the full reading would give, step for step, in every field, with its sessions, folds and lanes. S-030's inner merges move to their lanes in this same draw.
- **AC4** [trace: V9 → AC4] — When the piece can't be sure of that, then the page waits for all the records, greyed, as today:
  - the list is over 20 pushes, or over 300 commits, behind main;
  - newer work changes or removes a record older than the piece, other than a plan, a spec, the ledger or the dispatch log;
  - the piece is missing or fails a check, or what is newer can't be read whole.
- **AC5** [trace: V9 → AC5] — When the rest of the records lands (about 45 seconds later now on weak, some minutes in a year), then every check of S-027 J2 is made on it, and the phone builds every step from the full texts:
  - **The same:** nothing on the screen moves, and no word is said.
  - **Some steps differ:** they are put right in one draw, the row at the pointer staying where it is, and one line says "2 steps were put right after a full check." It stays until the page is left.
  - **A check fails:** S-027 AC5 stands. The rows go and the next newest set is tried, though the grey had gone.
  - **It hasn't landed:** it is asked for again as S-027 AC5 says. The page's one line reads "Older records are still loading" until it has. A page closed before then opens next time with its rows at once, greyed, as S-027 AC7 says.
- **AC6** [trace: V7 → AC6] — When the owner opens a card whose text isn't there yet, then the card shows at once from the list, and that one text is asked of GitHub (one request a text) and shown when it comes. Until then the place reads "Still loading". With no connection it reads "Hasn't loaded." Nothing is called missing or "not recorded" for being late. What waits on the owner never comes from the file, as today.
- **AC7** [trace: V8 → AC7] — When a part of the file is slow but still coming, then the page doesn't give up on it: a request ends only after 30 seconds in which nothing of it arrives. Today it ends after 90 seconds in all. On a weak signal the records would pass that in about two months, and then never land.
- **AC8** [trace: V9 → AC8] — When the job makes a set, then it proves the piece before it puts it up:
  - It takes main as it stood 1 push and 5 pushes ago, makes the list and the piece of each, joins what came since, and compares with today's full list. One step unlike, and the file has no piece and the summary says which.
  - S-027 AC9's weekly comparison checks the piece like the rest of the file, and reports one that should be there and isn't. AC9's log of the grey's time is how the owner's own phone tells whether this worked.

## What this changes
The freeze is the owner's approval. **No locked test should change:** their sample records are under 1 MB and get no piece. Those run on the real projects' copies do; the Builder proves they pass as they stand. If one doesn't, stop.

| Frozen words | The new words |
| --- | --- |
| **S-027 AC1** (specs/S-027.md:23): the grey goes in "60 s Service-Desk" on weak | "35 s Service-Desk"; and S-032 AC1's setting apart of the 60 ends |
| **S-027 AC2** (:32): "the second part has landed and passed J2's checks" | "the second part, or its first piece where S-033 AC4 allows it, has landed and passed its checks" |
| **S-027 AC2** (:34): "What is newer joins in one draw" | It adds: "What the full check then puts right joins in one more (S-033 AC5)" |
| **S-027 AC5** (:44): "Refused later, its rows taken away" | It adds: "also after the grey has gone" |
| **S-027 AC8** (:61), requests | It adds: "and 1 for each text the owner opens before the records are in" |
| **S-027 J2** (:116), "Second part" | It adds: "and, at the front of one of 1 MB or more, its first piece (S-033 J1)" |
| **S-027 J2** (:117): the version "rises with any change to what a set holds or means" | It adds, beside S-032's words for the head: "nor for the piece, which any desk may ignore" |
| **S-027 J2** (:119): "A part may take 90 seconds, not today's 30" | "A part may take as long as it keeps arriving; 30 seconds with nothing ends it" |
| **S-027 J2, "Checked"** (:121) | It adds: "The piece is checked first, against the fingerprint the list's file gives (S-033 AC3)" |
| **S-027 J2's table** (:127): "Current files and their texts: main's tree and the fingerprint, before the grey goes" | "Current files' names and fingerprints, and the piece's full texts: before the grey goes. The older texts, and all of a spec whose first 12 lines the piece holds: when the rest lands" |
| **S-030 AC2** (specs/S-030.md:22): "A new phone holds these only with the second part" | "… only with the second part, whose first piece says which pull request carried each merge" |

S-032's 90 seconds for unchecked rows of a head stand.

## Join sheets
- **J1 —** the job → the records' file and the list's → the phone. The file is one gzipped JSON object, as today, with one line break, right after the piece. Closed with a brace, the first line is JSON by itself (S-032 J1's way).
  - **The piece:** the names S-027 J2 gives every file; main's and the branches' commits of the last 14 days, by the day they reached main; the records those added or changed, whole, under their fingerprints; the plans, the ledger with its versions, and the dispatch log; the first 12 lines of each older spec; every current file's path and fingerprint; the branches; and for each merge in the list, the number of the pull request that carried it to main.
  - **The rest of the file** is the records exactly as today, complete, so the piece is sent twice over. One function makes the piece from it, for the job, the weekly comparison and the tests.
  - **The list's file** gains one short field, the piece's SHA-256.
  - Awkward cases: no line break; a piece cut off; one that doesn't match; an older desk; a set with a piece but no field, and the other way round; a spec changed since; the whole file arriving at once.
  - A test marked `join-test: S-033/J1` covers it.
- **J2 —** the list, the piece and what is newer → the joined list → the full reading's list. Awkward cases: a branch of old commits merged since; a commit at the piece's oldest edge; a question answered since; a gate's card and its answer; a verdict corrected; a file removed or renamed; an entry added in the middle of the ledger; a spec frozen since; two pushes in a minute; a push between the grey's end and the rest landing; a card open as the rest lands. A test marked `join-test: S-033/J2` covers it.

## Areas touched
src/lib/**, src/public/**, src/tools/**, src/joined.json, tests/desk/**, tests/acceptance/S-033/**, docs/handover/P-005/ready-made-lists.md

*Outside the Builder's lane:* **one line in each project's job,** the commit whose code makes the list (.github/workflows/desk-ready-list.yml:36), put to the owner on its own. Service-Desk's may be the same change as S-032's, if that one hasn't been made yet. Until a project's line moves, its page waits as today.

**The first step, before anything on the page.** The Builder writes the join and runs it over at least 30 earlier points in the three projects, 1 and 5 pushes behind, against the full reading. Every step must be the same, or the point must fall under AC4, and at most 1 point in 10 may. If not, stop and return the figures. No approval is needed for it.

## Facts relied on (each with evidence)
- **The grey today:** on weak 60.3 s, 60.1 to 60.7, the records' download 45.9 of 60.7 in the one opening looked into; on normal 17.5 to 18.6. The other two: 22.3 and 20.4 on weak. — *measured* (reviews/S-030/_build-report.md:13-18).
- **What the file holds** — *measured* on the project's own release at 75d446e0, `gh api repos/<owner>/<repo>/releases/tags/desk-ready-list`: the sizes in the table; 1,863 texts and 5,925 commits.
- **Why it waits for all:** the draw that ends the grey hands every text and commit to the event reader (src/public/timeline.js:540-558), and the page counts its read as done only with every file's text held (src/lib/scheduler.js:3961-3970).
- **The piece's size** — *measured* on a trial copy: 1.07 and 1.15 MB for Service-Desk at two points with 14 days, 0.82 and 0.86 with 3, 1.7 and 1.8 with 30. Model-Lab 0.52 MB of 1.7; Personal-Org-Operating-Model 0.20 of 1.4. In its busiest weeks Model-Lab's piece was 1.35 of 1.55 MB, so it gained little there. (`node s033e.mjs Service-Desk 75d446e0 0 1,5 3,14,30`, a trial script, not on main.)
- **The join can give the same list** — *measured* on the same trial copy, every field but the number compared, pull requests and session files left out:
  - Between two real sets half a day apart, 178 newer commits and 73 changed files: 7,327 steps, one too many, the numbers the same. The extra was a commit at the piece's edge; the rule was then mended.
  - Service-Desk at 4 earlier points, 1 and 5 pushes behind: 8 of 8 the same.
  - The other two projects, 1 and 17 behind: 5 of 8 the same, the others 1, 2 and 4 steps unlike: a fold, ledger lines whose place had moved, and specs added twice. The trial's own rough rule does this, and the Builder's must not.
  - Service-Desk 17 and 50 behind, with over 1,000 commits arriving, many from a long branch: 22 and 18 unlike of 7,331. Hence AC4's 300 commits. (`node s033e.mjs`, `node s033d.mjs`, trial scripts, not on main.)
- **The seconds** — *worked out*: each MB of the records took 6.6 s in the 60.7-second opening. So the piece takes about 7.6, after the whole list's 9 (S-032), and the 6 or so that follow the download today stay. A year on: the list about 26 s, the piece at most 16, and the rest a little longer, which makes about 50. The list is then the larger share. (specs/S-032.md:18-21; reviews/S-030/_build-report.md:16.)
- **Other packings** — *measured* on the same file: Brotli at its tightest 3.91 MB; texts shortened to their headings and verdict lines 3.09 MB, with 7,327 of 7,327 steps there but some milestones lost. (`node s033b.mjs`, `node s033c.mjs`, trial scripts, not on main.)
- **The 90 seconds:** src/lib/readyset.js:7. At the pace measured, 90 seconds carry 13.6 MB. With the piece the file is 8.1 MB, and it gains about 82 KB a day — *worked out*.
- **Growth:** the project's first commit was on 30 September 2026, and the file was 6.95 MB 85 days on. A year on is a straight line. (`git log --reverse --format=%ci`.) It was 5.2 MB on 22 December (specs/S-027.md:164), so busy days add far more than the average.
- **A phone that holds a list** asks for neither file while it may use its own (specs/S-027.md:40).
- Known limits: nothing here was tried in a browser or on a phone; the year's times are sums; the joins were tried without pull requests, and with each project's real records only up to 24 December 2026. (specs/S-027.md:26-28, how AC1 is measured.)

## What stays out
- **The records' own size on the phone.** In a year they'd be about 115 MB unpacked, which a phone may refuse to hold. Before the file passes 15 MB, about three months on, a further plan should leave old texts out and fetch each when it is opened. The piece is what makes that possible.
- **Shortening the list itself,** the larger share of the wait in a year. **Tighter packing,** which could be added to either file later. **A phone's later openings,** which use its own copy.

## Risks and mitigations
- **A step could be wrong for the time between the grey's end and the full check.** The job tries the join on that project's own history each time (AC8), the page falls back when unsure (AC4), and the full check puts right what is left and says so (AC5).
- **Someone who can write to the project** could show a wrong older step in that time. Today they could too, for longer: the built steps rest on the weekly comparison (specs/S-027.md:130).

## Stop rule, rollback, cost
stop rule: plan rounds and build rounds, three each. Work also stops if S-032's iPhone answer is No, the first step fails, AC1's or AC2's times or sizes can't be met, or frozen words or a locked test not named above must change.   rollback: undo this merge; the old desk reads the files as they are.   cost: $0 a month of new spend. Each set stored grows from 7.8 to about 9 MB, three kept, in GitHub's free release storage. Each job takes about half a minute longer (*estimated*). The build is inside M7's ceiling.

## Open questions for the owner
1. **May the grey go once the last two weeks are checked, with the older records checked just after?** A yes also approves the changed words in "What this changes".
   - **What you gain:** on a weak signal Service-Desk's grey goes in about 23 seconds, not 60. In a year it's about 50 seconds, not about 5 minutes. The limit you hold us to drops from 60 to 35.
   - **What you give up:** today every record is checked before the grey goes. With this, for about 45 seconds more on a weak signal, and some minutes in a year, older steps rest on the job that made the list. If the full check then finds one wrong, it is put right in front of you and one line says so. If a file fails its check, the rows go and the next list is tried. An older card you open in that time may say "Still loading" for a moment.
   - **What doesn't change:** what needs you is always read from GitHub itself, never from the file.
   - **What isn't known:** the times are sums, not yet tried on a phone, and they count on your iPhone's Yes in the trial page of S-032. In a trial on Service-Desk's own history the quick way gave exactly the full list 8 times in 8 just after a merge. In the other two projects a few steps were off, so the Builder must first get them all right, and stops if it can't.
   - Later you'd approve one workflow line in each of the three projects.
   - **A. Yes (recommended). B. No:** every record is checked first, as today: 60 seconds now, growing by about half a second a day.

---

## Brief for the surface owner
spec: specs/S-033.md (draft)   surface owner: check-author, then builder   budget: inside M7's ceiling
Locked checks (read-only): tests/acceptance/S-033/**, and all others as they stand   In scope: the areas touched   Out of scope: everything else
Return: the six-part contract.
