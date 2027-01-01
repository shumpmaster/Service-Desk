Verdict: PASS
Outcome: S-038, with S-053 to S-056, opens no new way in and sends nothing private out. A tampered or stale list is refused or stays grey, but for one limit named below, which needs write access to the release. No must-fix.

This is the separate security review of the whole change, by reading and a few small trials. It is for the code to be merged: ed90b89b on orch/S-038, whose src/ is the same as 13486e56. It was read from main at 7ecd6fdf.

# What was looked at, and on which commit

| Part | Read |
|---|---|
| src/, the first build | 7ecd6fdf to 2fb64f5e |
| src/, the branches' calls, the dashed circle, the packing time, the put-right line, the run-length limit | 2fb64f5e to 391a0715 |
| src/, numbers and headings grey to the end, "not read yet" in an opened record | 215d2ed9 to c5f573ee (215d2ed9 has the src/ of 391a0715) |
| src/, "not read yet" also where a read has failed | c5f573ee to 13486e56 |
| .github/workflows/desk-ready-list.yml | 7ecd6fdf to f82bff8e; unchanged since |
| Docs, reports and tests | 215d2ed9 to ed90b89b, for private words; the whole change by a search |

The reader's rewritten files (events, numbers, sessions, review rounds and the like) were searched for requests, storage and page-writing code, not read line by line.

# Must-fix

None.

# What was found

**1. The job that makes the list**
- It runs Git with lists of arguments and no shell. I found no way for a record's text to become a command.
- It prints names of projects, sizes, counts, days and fixed kinds of key. No record text.
- It proves the notes of each cut set before the set goes up (`lostIn`, src/tools/ready-cut.mjs). A set that fails goes up with no step named, so no phone checks a step early from it.
- Packed files are opened again and compared, byte for byte. When packing time runs out, fewer steps can be named, never more.

**2. The workflow**
- No permission, trigger or outside action moved, and `DESK_COMMIT`, the pinned code, is the same. It runs no text from a pull request.
- The second job, the only one that may write, still checks out nothing and takes only files whose names have the fixed form.
- The first job may only read. It now also reads whether the newest set failed its proof, and ends red while it did. The file's text can choose that result and nothing else: no output, command or other step.
- An empty or unreadable file is not taken as proved. Downloads of the set's files and unpacking stop after 60 seconds.

**3. How the phone trusts a list**
- Every record's text must match its Git fingerprint, and the set's files must be the ones main held.
- Everything stays grey where the notes can't be read, the proof failed, main's own line no longer leads to the list, or GitHub cut main's list of files short.
- A step is checked early only if the phone builds it itself and gets the same words as the list.
- A file can no longer make the page loop for ever: `weave` (src/lib/ready.js) refuses a count longer than what it holds.
- **The limit:** a list whose commits were changed to match its own false words can show a wrong step as checked. For a branch that hasn't moved, the full check uses that same list's commits, so the phone may never notice. Only the job's own check can. It needs the right to write to this repository's release. The handover says so (docs/handover/P-005/ready-made-lists.md:29).

**4. Requests, sign-in and keys**
- No new outside address, key or permission. Sign-in still comes first. src/lib/api.js, github.js and access.js are unchanged.
- The new part of a list comes through the address the desk already has for lists. The early check's reads go through the one it has for records, within the same limit of calls.

**5. What the phone keeps**
- The device's log gains which steps were put right and which are not settled. These are steps' ids, which can hold a repository's name, branch names and file paths. No titles or record text.
- The log stays on the phone, 200 lines at most. The desk sends it nowhere. The weekly report prints counts from it, not ids.

**6. Text on the page**
- Titles, numbers, branch names and handover lines reach the timeline as plain text, never as code (`domOf`, src/public/timeline.js:125).
- "Not read yet" is a fixed phrase, worked out from what the page already holds. It starts no read.

**7. Private words in public files: none found**
- Of the private project, the reports and tests give only counts and places in its history.
- All added lines were searched for commit titles and longer file names of the two other projects, from this machine's copies. No title matched. Eight file names did, all of a general kind that Service-Desk uses itself.

# The last change, c5f573ee to 13486e56

- An opened record now also says "not read yet" where a read was tried and failed, instead of "not recorded". That is the safer way round: it no longer claims that nothing is on record.
- Which sessions are still unread is now worked out once per drawing. The answer is the same.
- One fixed sentence has new words.
- Nothing is newly sent, stored, logged or asked for.

After 13486e56, only the ledger, the digests and tests changed. The tests' new lists give the private project's figures as counts alone.

# Lesser points, none of which blocks the merge

1. **Before `DESK_COMMIT` moves,** a test should cover the job's red end: a failed, a passed, an unreadable and an empty file, and a set with no new records. I have seen no such test.
2. **The device's log is not cleared at sign-out.** On a shared phone, names of private branches could remain.
3. **A wrong small file of checks** is carried into the next version. Every version's file must be deleted to end it, as the handover says.
4. **A phone many pushes behind** may take longer: `keepOthers` (src/lib/newest.js) draws the list again each time more steps fall out, with no limit on the rounds. It runs off the page's own thread, so the page doesn't freeze.
5. **The reader's mark, '38.1'** (src/lib/notes.js:16), must be raised with any later change to what the notes mean, once a list with this mark is published.
6. **The weekly comparison only notes it** when a set reaches back fewer days than it should. If that comes back week after week, the job is running out of time.
7. **The weekly comparison's report** still shows both values where two sets differ. So it must stay out of every public place, as the handover says.

# What was run

- **On 2fb64f5e:** four of the desk's tests (s038-newest 7 of 7, s038-log 6 of 6, s038-putright 18 of 18, s027-weekly 18 of 18). Also eight trials of a set changed on purpose, on a made-up project. They showed the limit in point 3 above. Emptied marks changed nothing while main had not moved; every other change left the step or the whole list grey.
- **On the workflow at d264e66b and 2eaeb053:** the real text of its steps, with stand-ins for GitHub. Odd file names, broken, empty and hostile files, and two versions side by side. The empty file was then taken as proved; that is mended since (4cae8e4c), and I read the mend but did not run it.
- **On ed90b89b:** Git and small searches only. All 76 files in src/public/lib are the same as their sources in src/lib.

# What was not checked

- Any test, build, timing or browser on ed90b89b, and any run on the real GitHub. The early check changed after the trials above, and they were not repeated.
- A changed set through the whole page up to the end of the full check. That the phone may never notice rests on the code and the handover.
- That the fingerprints in src/joined.json match the joined files. The build check must show it.
- Whether every step checked early is right. That is for the build review and its sets.
- The two other projects' own workflow files after 2eaeb053. They aren't part of this change.
- Some very long lines in the tests, and private words that are neither a commit title nor a file name, beyond what was read.
- The pull request's text. It was not given to me. It must open with a plain "What this means for you" paragraph.

# Open questions

None.

*Added by the orchestrator, 1 January 2027:* the test of the job's red end asked for in the lesser points above exists: tests/acceptance/S-038/s038-job.test.mjs, last run on 253c7d48, 21 of 21. The workflow and the test are the same since.
