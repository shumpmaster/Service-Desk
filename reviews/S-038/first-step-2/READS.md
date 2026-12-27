# Every place in the reader that goes over all files, commits, pull requests, branches or earlier steps

Reader: Service-Desk 5cb63e43, src/lib/ and src/public/timeline.js (tl). Read, not run. "Filed by" says which record puts itself under the key.

## Keys

| Key | The question | Filed by |
|---|---|---|
| `m <sha>` | the commit | the commit |
| `s <session>` | a session's commits, records, handovers, lines | commits by trailer; the record files those added; handovers by writer; session lines |
| `a <path>` | the commits that added or changed a file | commits, by the paths they add or change |
| `in <sha>` | what brought a commit to main | main's merges, for each commit they bring; a commit on main's own line, for itself |
| `br <merge>` | what a merge brought | the merge and those commits |
| `p <n>`, `pm <sha>`, `ph <branch>` | a pull request by number, by merge commit, by branch | pull requests; `p` also main's merges that name one |
| `b <name>`, `bh <sha>` | a branch by name, by the commit it stands at | branches |
| `f <path>`, `d <review folder>`, `i <item>` | a file; a folder's files; the files whose path names a piece of work | files, by path |
| `sp <spec no.>` | the spec files of a number, in main's order | files, by path |
| `t <fingerprint>` | files with the same words | files, by text |
| `card <item-gate-n>`, `gk <item-gate>` | a card by its ruling's name; a gate's cards | files in queue/ |
| `case <path>` | the graduation ruling that names a gate's case | decisions/questions/ |
| `x <id>` | an experiment registered under a name | experiments/ |
| `ms <code>`, `spr <n>` | the plans that name a milestone; a pull request as a sprint | docs/projects/ |
| `li <item>`, `ls <item route role>`, `lc <item-gate-n>`, `lr <path>` | log lines of a piece; of one step; of a card; that name a record | the log's lines, one by one |
| `kr <subject kind round>`, `tl <same>` | files that keep a round; lines that tell of it | reviews/; specs/, reviewer.md, decisions/questions/ |
| `rx <sha>` | the drafted, frozen, filed or registered steps a commit dates | specs/, library/, experiments/ |
| `hs <path>` | the session whose lines name a handover | session lines |
| `up` | when the "Proxy:" mark came into force | the ledger and the model's version |
| `has <folder>` | whether main has any file there | main's tree; touched only when the answer turns |
| `head` | whether main's head commit is a sprint's | main's head; touched only when the answer is or was yes |
| `*` | everything | anything newer |

## The places

| # | Where | Goes over | Key |
|---|---|---|---|
| 1 | eventbase:188-192, events:135-141 | all commits, building the index | none: it is the index the keys stand on |
| 2 | eventbase:193, events:142 `get`, `byPrefix` | all commits, by a name's start | `m`. In real data always the whole name |
| 3 | eventbase:196-202 main's line; :227-254 `place` | main's whole history | `in` |
| 4 | eventbase:209-217 `touching`; :263-317 `placedFile`, `placedChanges`, `addedBy`, `lastChange`, `changes`, `mainLineIndex` | all commits' files | `a`, and `in` for each commit found |
| 5 | eventbase:274 `holdsFileLists` | all commits | none: always "no" in a page's read |
| 6 | eventbase:357 `specField` | all files | `sp` |
| 7 | events:145-151 the merged pull requests, whose commits, which hold a commit | all pull requests | `pm`; `in` with `pm` |
| 8 | events:152, :226 main holds a commit | main's commits | `in` |
| 9 | events:222, :243 | all commits, one step each | its own `m` |
| 10 | events:272, :281 `agentsOf().find` | all commits, for the session a body links | `s` |
| 11 | events:273-304 a pull request's head and commits | its commits | `m`, `br` |
| 12 | events:319 a branch's pull request | all pull requests | `ph` |
| 13 | events:335-353 branches known only by a pull request | all pull requests and branch names | `b`, `ph`, `br` |
| 14 | events:349 on: runs, deploys, statuses | none in this reader's form | (S-036 will add them) |
| 15 | recordevents:93 `readLog`, :203-206 `cardLineOf` | all log lines | `lc` |
| 16 | recordevents:128, :140 `uptakeIndex` | main's line and the ledger's versions | `up`, asked only by a ruling marked "Proxy:" |
| 17 | recordevents:207-242 card and ruling; :247 `cards.has` | all files | `f`, `card` |
| 18 | recordevents:290, :293; reviewrounds:164, :166 | all files, "is there any" | `has` |
| 19 | recordevents:447-454 `seen`; reviewrounds:235 `seenText` | all files with the same words | `t`. Never asked in Service-Desk: only where main has no decisions/ or no log |
| 20 | recordevents:467 the questions an answer links | all known paths | `q <number>`, only where main has no decisions/ |
| 21 | recordevents:491, :512 the ledger's rulings | main's line, the ledger's versions | `*`, only where main has no decisions/ |
| 22 | recordevents:555 `nextForItem` | the log after a line | `li` |
| 23 | recordevents:608-616, :618-632 a step with no ending | the log after a line; all files of its piece | `ls`, `li`, `i`; and the clock, kept as in RULE-3 |
| 24 | recordevents:702, :260-285 `caseRuledOn` | earlier steps; graduation rulings | `gk` and that step's notes; `case` |
| 25 | recordevents:705; reviewrounds:329, :337 | all files of a folder | `d`, `f` |
| 26 | recordevents:725 `prSpec` | a pull request's commits | `p`, `br`, `sp` |
| 27 | recordevents:744; reviewrounds:163 `logNames` | all log lines | `lr` |
| 28 | recordevents:365 `mergePulls` | all pull requests | `pm` |
| 29 | recordevents:308-330 `frozenBy`, :391 `wordThen` | a spec's every change | **`*`**: a spec changed and changed back shows in no comparison |
| 30 | reviewrounds:167 `registrations` | all experiments | `x` |
| 31 | reviewrounds:210-213 a cold reading's question or card | earlier steps | `f` for its three names, and that step's notes |
| 32 | summaryrounds:80 `coldDirs`, :181-190 `keptRounds` | all review files | `kr`, `f` of the folder's critic.md |
| 33 | summaryrounds:195-203 `join`: a told line goes into a round's Records | earlier steps | `tl`, on the round's own step |
| 34 | summaryrounds:205-243 told rounds with no kept one | all files; earlier steps | `kr`, and the ruling's notes |
| 35 | sessionevents:102-117 handovers, `bySession` | all handovers, all commits | `s` |
| 36 | sessionevents:119, :193-211, :257-287 a handover, and what is listed | all session files; all steps of a session | `s`, and its start's notes |
| 37 | eventnumbers:37, :54 the plans | all plans | `ms`, `spr` |
| 38 | eventnumbers:82-91, :103-170 the order | all steps | none: only the number, not compared |
| 39 | eventnumbers:114-121; eventreader:40-54 the sprint that holds a step | all steps, sprints, their commits | its host's notes; `spr` for each pull request it names; `in`, `pm` for each commit it names; `head` |
| 40 | eventreader:64-72 a commit into a record step | all steps | `rx`, and its host's notes |
| 41 | eventreader:75-83 `offMainOf` | all merges | `in` |
| 42 | eventreader:91-107, pullcommits:15-134 `lineMerges`, `rollsOf` | main's whole line, all merged pull requests | `in`, `br`, `pm`, and its host's notes |
| 43 | eventreader:115-136 a branch's head into its branch | all branches, all of main | `bh`, `in`, and its host's notes |
| 44 | tl:191-203 `settleLeft`, :210-218 `withMerges`, :226-236 `pullsPast` | main's merges, the pull requests | `p`, `br` |
| 45 | tl:288-307 `sessionFiles` | all session files | `s` |

## What a row draws from beside its step

| # | Where | What | Judged in the trial |
|---|---|---|---|
| B1 | tl-sheets:696-742, tl-page:1399-1407, :1417 | a handover's session: "It took", outlook, marks, decoded lines, name. It is found by the handover's own session, else by any session whose lines name the file | Yes: `s`, `hs` |
| B2 | tl-sheets:705, :713, :717 | the text of the handover **that session wrote last**, which may be another file | Yes: `f` of that file |
| B3 | eventreader:75-83, tl-page:1291 | whether a merge went into main | Yes: `in` |
| B4 | tl-page:1445-1455 | the session behind a session's start | Yes: `s` |
| B5 | **new:** tl-sheets:153-160, tl-page:1416 | **the owner's own words, quoted on a decision's row, read from the record's text** | Yes: `f` |
| B6 | sessionevents:278-287, tl-page:186 | whether a session's rows are listed at all | Yes: `s` |
| B7 | **new:** tl-page:1266-1271, :630, :1332-1340 | **the "waiting on you" tag, state and colour, from the desk's own list of what waits** | No: that list isn't the reader's and isn't in the new records |
| B8 | tl-page:1409 | the dot of a new row | No: kept on the device |
| B9 | tl-page:203-240 | the headings over a row: a milestone's title from its plan, a sprint's from its pull request | By name only, as `_place` |
