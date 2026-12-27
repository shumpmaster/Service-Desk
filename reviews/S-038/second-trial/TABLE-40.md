# What the trial's phone is given, and where a real one gets it

It goes with RULE-40.md. The phone's code (`phoneRecords`, `phoneBuild`, `newerOf` and `ruleFor`) gets two things: `set`, the job's files, and `gh`, GitHub's answers. The whole reading reaches only `judge`, `silent` and the controls, which hold it against the phone's.

## 1. From the job's files (`set`, made by `filesOf`, read by `setFrom`)
Each comes from the desk's own server, one request a file, and is made at one commit of main. S-037 J1 has the list and the new records. The notes and marks are what S-038 adds.

| What | The file | Used for |
|---|---|---|
| The list's commit and the time it was made | List | Where GitHub is asked from, what counts as newer |
| The list's steps, each with all the row shows | List | What the phone draws, and compares its own building with |
| When a step turns by time alone | List | "Running" to "Stalled" |
| The day the new records reach back to | New records | Which steps can be confirmed |
| Main's commits that reached it in those days, with the records each added or changed | New records | Building |
| Those records' texts, the specs those commits name, the plans still open, those months' logs. No spec over 800 KB | New records | Building |
| **Session files a commit of those days added or changed** | New records | Building. *Until now every session file was handed over.* |
| **Pull requests opened, merged, closed or open in those days, of those the page keeps** | New records | Building. *Until now of all.* |
| Open branches with their head commits | New records | Building, and which heads are known |
| What is said of the records left out: finished plans, their codes and sprints, specs older verdicts name, the last day an older spec was frozen, specs whose every change is here | New records | Notes that rest on them, guard 5 |
| The names of the steps the new records build right (S-037 AC5) | New records | Rule 2.1 |
| **The names of the steps they make and the list lacks** | New records | Guard 4. *Until now it was in no file.* |
| Each step's notes, and which records answered each key | Notes | Rule 2.3 |
| The marks | Marks | "Known, but not held" |

## 2. From GitHub (`gh`, made by `githubAt`)
| What | The request | How many |
|---|---|---|
| Main's head now | Its ref | 1 |
| Main's files with their fingerprints, at the list's commit and now | The tree, whole, for each commit | 2 |
| Main's commits since the list: message, times, parents | Compare the list's commit with main's head | 1, more past 250 commits |
| The text of each record or session file whose fingerprint changed | One blob each | One each |
| The commit that added a new record, and all commits of a new or changed spec | The commits of one path | One each |
| The branches: name and head's id | The list of branches | 1 for each 100 |
| **A branch's head the phone doesn't know:** message, times, parents | That commit | One each. *Until now it came with the list, which GitHub doesn't give.* |
| **Pull requests changed since the list** (v3) | Pull requests, all states, changed last first | 1. Over 100 changed: all stay grey |
| **The open pull requests** (third project) | The open list | 1 |

## 3. What the phone works out by itself
| What | From |
|---|---|
| The time now | Its own clock |
| Which records changed or went | The two trees |
| What a held record's keys were before it changed | Its old text in the new records |
| The order of the commits | Their times and parents |
| Which branches aren't main's | Their heads, held against the list's steps and the commits here |
| **Which pull requests the page keeps** (v3) | The numbers and opening days in the list's own steps, with those GitHub gives |
| **Which left the page or fell past its edge** | The same, before and after |
| **Which pull requests changed** | "Changed last" later than the list. No words or heads are compared |
| What of the old records a mark needn't say | The list's steps and main's tree |

## 4. Taken away, as no real phone has it
- The files of all sessions, old ones too.
- Every pull request, whatever the project, with its words and head as they were when the list was made.
- The branches' head commits, given with their names.
- What the job alone knew of the old records: which keys the list tells. The phone now works that out again from the list it read.
- The steps the new records make and the list lacks, from memory.

## 5. What this trial can't show
- **"Changed last" is put together from what is on record:** opened, merged, closed, last pushed to. A comment also moves it, and none is on record.
- **The edge rests on the list.** Its steps give the number and opening day of every pull request the page keeps, and none for one made up. The phone reads the edge from those.
- **How long the requests take.** Only their number is counted.
