# The cases of the second trial, and what they are for

Written and frozen on 27 December 2026, before the run.

## 1. The cases
**130 in all:** the first trial's 112, 14 new ones for the 19 keys, one for the key `kc`, two for the clock and one for the edge of the newest 300 pull requests.

**Two of the 112 are changed. Both gave GitHub's list of branches one name twice, which GitHub can't.**
- **"A branch rewritten, one deleted, new ones at an old and a new commit"** (cases.mjs). It brings back the branch of an old merged pull request at a new commit. It took the first such pull request, though a branch of that name might still stand. Now it takes the first whose branch doesn't. This is cause C, seen at Model-Lab 129.
- **"The branch of a recent merged pull request put back at an older commit"** (cases2.mjs). It puts back the branches of up to three pull requests. Two of them may have had the same branch; now that name is given once. I found this one by reading. The first trial never met it.

The other 110 are byte for byte the first trial's.

**The new cases have one form.** The old records are filed, twenty quiet days follow, and the list is made then, so the old records aren't here. After that comes the newer push.

## 2. The 19 keys that broke nothing when dropped
**14 have a case, 5 have none.** Each case has been seen to go wrong without its key alone, on a made-up project, and all but `up` on real history outside the trial's points too.

| Key | What it asks | The case that needs it |
|---|---|---|
| `a` | the commits that added or changed a file | A step of the log goes on by a file that is here. The commit that added it isn't, and is dated later. |
| `i` | the files of a piece of work | A step of the log goes on by a file of its piece that isn't here. |
| `li` | the log's lines of a piece | A step goes on by a later line of its piece, in a month that isn't here. |
| `ls` | the log's lines of one step | A step has ended by a line in a month that isn't here. |
| `lc` | the log's line of a card | A new card file whose line came long before it, in a month that isn't here. |
| `lr` | the log's lines that name a record | A new piece of research that an old month's line names. |
| `d` | the files of a review folder | A check filed in a folder whose earlier round isn't here. |
| `t` | files with the very same text | A copy of an old round, in a project with no log. Model-Lab and the third project only: the reader asks this nowhere else. |
| `case` | the ruling that names a gate's case | A view of a gate's case that an old graduation ruling names. |
| `spr` | the plan that names a pull request as a sprint | A verdict on a pull request that a finished plan, not here, names. |
| `br` | what a merge brought | A verdict on a pull request marked merged now, whose merge was made by hand long ago. |
| `head` | whether main's head is a sprint's merge | Main's head becomes the merge of a pull request that a finished plan, not here, names. This case showed a fault, mended before the freeze (found before RULE-39). |
| `up` | the ledger and the model's version | A ruling by proxy after the mark is in force. **On the made-up project only.** The page's read tells that moment only by a commit on main's own line that added both files. Neither Service-Desk nor Model-Lab has one, and the third project can't have the case. |
| `hs` | the sessions that name a handover | A new handover that an old session's lines name as the one it wrote. That session's file isn't here. *Corrected: RULE-39 said the phone has every session file. It holds only those of its days.* |

**None can be made for these five.** The reason is always that their answer can't be the third one by itself:

| Key | What it asks | Why no case can need it |
|---|---|---|
| `l` | one line of the log | It is asked only by the step made from that very line. With the line not here, there is no such step. |
| `rx` | the step that stands at a commit: a spec frozen, a fact filed | It is asked only of a commit that is here. The file that commit changed is then here too, but for a spec over 800 KB. *Corrected.* That stays safe in another way: the job then doesn't name the step, as the new records alone don't build it right, and one that is new or changed greys all (guard 3). |
| `bh` | the branches that stand at a commit | It is asked only of a commit that is here, and GitHub's list gives every branch with its head. |
| `in` | what brought a commit to main | A commit that is here has what brought it here too, as the new records are cut between main's own steps. Asked of one that isn't, it always comes beside `m`, that commit itself, which is the third answer then. |
| `has` | whether main holds any answer record, log or card | Main's tree tells the phone, whatever is here. A step that turns with it turns in the phone's own building, and then isn't the list's own. |

**How far that is checked:** by reading the code, and by all cases on the made-up project. In 13,064 noted steps there, with the first door's code (RULE-39), none of these was ever the third answer alone; `in` was so 5 times, always beside `m`. In the run a key is dropped alone in every case, so a wrong step without one of these would show here.

**Dropping them is safe, but they stay:** a key that is noted costs little, and a later change to the reader could make one needed.

## 3. The case for `kc`
`kc` is new with the door. A told round with no kept file could still get one when a folder's check stops being a cold reading.
- **The case:** an old folder's check changes so. Its rounds aren't here, and a recent verdict tells of them.
- `be`, also new, has none: it is always a true answer (RULE-40, part 1).

## 4. The clock
- **An old file dated ahead by a wrong clock** (the audit's case). A step of the log is an hour old, and its piece has an old file dated two hours ahead. Two and a half hours later that file counts. Without `now`, the step is confirmed "Stalled" and the whole reading has "Running".
- **A line of the log dated ahead,** in the month of the step. **It can't go wrong, and never counts as passed.** Only lines after a step's own count, and the months here hold every line after a step that is here. The audit found the same.

## 5. The edge of the newest 300
- **The case:** the oldest pull request the page keeps was closed, by GitHub, though an old merge names it. A recent verdict is on it. One more is opened, and the page then makes the old one up from that merge, with the merge's work.
- The base opens and closes 300 pull requests to put it at the edge, so the case can be made in both v3 projects. The third project keeps none and can't have it.

## 6. Which can be made where
| Case | Service-Desk | Model-Lab | Third project |
|---|---|---|---|
| `t` | no, it keeps a log | yes | yes |
| `br` | yes | yes | made, but never bites: a closed pull request isn't read there |
| `up` | made-up project only | | |
| The edge | yes | yes | no |

## 7. The cases changed for the second run
*Part 1's "byte for byte the first trial's" holds no longer for the cases named here.*

| What GitHub can't give | Mended how | Cases |
|---|---|---|
| Words that aren't the body's | One function, `said`, makes both | A pull request opened at an old commit; an old merged one renamed. All others that give a text use it too, with the same text as before |
| Closed before it was opened | It closes 20 seconds after it opens, as in the cases that had it right | The same first case; "third 2", "third 4", "a round that an older file already told in one line", "a finished project's plan is not here", "new 7b" |
| Open with no head commit | The helper makes one unsigned commit just before the opening, and its branch is in GitHub's list | The first case's second pull request; "new 3b", `spr`, `head`, the edge of the newest 300 |
| Opened on another day once merged | It keeps the list's day | "By hand: a verdict on main while its pull request is open", `head` |

"All of them in one push" takes these changes from the cases it is made of. The unsigned commit says nothing of who opened the pull request, so its words still do, as each case means.
