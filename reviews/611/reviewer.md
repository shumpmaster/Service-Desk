Verdict: PASS
Outcome: Both blocking points are closed: odd names, messages and dates no longer give a wrong list or stop the maker, and the locked tests are out of this pull request.

This verdict is on **885c0f86** (item/P-005, base main 6ccaf353). It replaces my FAIL on 2bf35692. "Old" below means 2bf35692 and "new" means 885c0f86. GitHub's governance check on this commit is red only for the two missing verdicts, this one and the design reviewer's.

# The two blocking points

**1. The maker and hostile input: closed.** I ran the same reproductions on both versions, each on the Builder's fixed repository plus one commit.

| Case | Old | New |
| --- | --- | --- |
| File name with a double quote, backslash, tab or character 0x01 | the row's time is "not recorded" | the right time |
| Spec file name with a line break | the row is missing | there, with the right time |
| 0x1E in a message, on main or at a branch's head | stops | made, right number of commits |
| 0x1E or 0x1F in an author's name | stops | made |
| Forged commit inside a message | 12 commits where Git has 11 | 11 |
| Dispatch-log date at JavaScript's limit | stops | made |
| Message written to look like Git's list of changes; an empty message; names with accents, a leading colon or `*[a]?` | right | right |

Git's fields are now ended by a NUL and read by position (src/tools/ready-list.mjs, `logOf`, `commitsOf`, `changesOf`).

**2. The locked tests: closed.** tests/acceptance, .github and governance do not differ from main.

# The new way of reading changes gives the same history

- **Real records, old against new.** The lists of commits are identical, on main and over all refs.

| Project | Commits on main | Merges | Commit-and-parent pairs | File histories compared | Different |
| --- | --- | --- | --- | --- | --- |
| Service-Desk | 4,834 | 1,128 | 5,962 | 1,045 | 0 |
| Model-Lab | 1,589 | 207 | 1,796 | 942 | 0 |
| Personal-Org-Operating-Model | 1,119 | 146 | 1,265 | 560 | 0 |

- The histories include every deleted record file (.md or .jsonl). For 150 files in each project I also compared the new answer with plain `git log`: 0 different.
- **A made-up repository of 19 commits, against `git log`: 0 different.** It holds:
  - a rename, a file deleted and re-added twice, a mode change and an empty commit;
  - the same change made on two branches, and a merge that changes files itself;
  - a three-parent merge, a second first commit, and an "ours" merge.
- **Whole sets.** At three points in each project's history, old and new give the same bytes for both files.
- **Against the desk's own read:** 0 different over 7,054, 2,118 and 1,717 events (Service-Desk, Model-Lab, Personal-Org-Operating-Model).

# The other changes

- **Redirects** (src/lib/readyserve.js, `isStore`).
  - Followed, without the desk's key: https on githubusercontent.com and names under it.
  - Refused with 502 and never asked, 15 tries. They include look-alike names, `api.github.com`, a bare IP address, a user name, port 8443, a trailing dot, plain http, tricks with `#` and `\`, relative addresses and an empty one.
- **src/lib/recordevents.js.** The changed line runs only when a caller passes `turns`, and only the maker does. So the desk's own behaviour is unchanged. The src/public/lib copy matches, and the build check passes.
- **The job's text** (first-step/desk-ready-list.yml).
  - I ran its make and upload steps with a stand-in `gh`. Both files were made from the real Service-Desk copy. The second part went up first, each file labelled `41 2026-12-23T02:50:00Z`.
  - The server's code reads that label, and it equals the run and time inside both files.
  - With the project named as stopped, the make step ended well, made nothing and passed on no "made".
  - The commit it pins is still 40 zeros, to be set when the job is put to the owner.
- **The pull request's body.** It opens in plain words and is true. It now says that S-028's early draft and mockup come too, that merging does not approve that plan, and what the trial page does if it reaches the live desk. Each ticked task is done.

# Not blocking

1. **An oddly named record can still hold up the desk's own reading.** The desk's server refuses to look up the history of a file whose name has anything but letters, digits and `._@+-/` (src/lib/api.js:167, :180). The Builder's test notes that such a read never ends. I read the rule but did not run that case. It is already on main, this pull request does not change it, and no real record had such a name in the clones. It deserves a follow-up, because the slow reading is the fallback when there is no list.
2. **A log line dated later than its own commit** can still leave a step reading "Running" too long. This is the rest of my earlier point 5. No real record does it.
3. **Carried as follow-ups, as you said:** my earlier points 4, 6 and 8. Point 4, false alarms in the weekly comparison when a branch has moved, should be settled before that script is used.

# What I ran

| Run | Result |
| --- | --- |
| S-027 desk tests with the real copies | 26 passed, 0 failed, 0 skipped |
| All desk tests, my scratch copy | 8 failures, because I had left the design folder out to save disk. With it added, the files behind them passed: 86 of 86 |
| All desk tests, GitHub's own run on 885c0f86 | 2,283 passed, 0 failed |
| Locked s027-server at 95e4b3e8 | 8 of 8 passed |
| Locked s027-job at 95e4b3e8 | 7 of 9 passed. The two failures want the workflow in this repository and in the other two projects |
| The same with the job's text in place | 8 of 9 passed. The one left wants it on the other projects' main |
| surface_guard over the Builder's three commits | OK |

# What I could not check

- **The older locked suites on this commit.** I did not rerun S-018 to S-025. On 6b48cc5a their first 565 results matched main by name, and I stopped that run before its last tests. Since then, the only change in code the desk itself loads is the `turns` line above.
- **Real services.** No real release file, redirect host, label or uploader record, no Cloudflare processor time, and no iPhone. If GitHub's file store turns out to use a host outside githubusercontent.com, the trial page will say "File store failed".
- **The job on GitHub's machines,** including reading pull requests with its own token and the stop record from main. My pull request files came from GitHub's plain list, without files, commits or merge messages.

I changed nothing in the repository or in the pr611 checkout. My scratch stayed inside my own folder, measured 251 MB at its largest, and is removed.

