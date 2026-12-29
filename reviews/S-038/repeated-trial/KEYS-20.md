# The kinds of key and the cases, for the trial on the joined code

28 December 2026, frozen before the run. reviews/S-038/second-trial/KEYS-20.md stands but for what follows.

## 1. The final kinds of key: 40
| About | Kinds |
|---|---|
| Sessions | `s`, `hs` |
| Files | `f`, `a`, `d`, `i`, `t`, **`vw`**, **`fw`**, `card`, `gk`, `case`, `x`, `ms`, `spr` |
| The log | `li`, `ls`, `lc`, `lr`, `l` |
| Rounds | `kr`, `kc`, `tl` |
| Specs | `rx`, `sp` |
| Pull requests | `p`, `pm`, `ph` |
| Branches | `b`, `bh`, **`bc`** |
| Commits | `m`, `in`, `br`, `be` |
| The rest | `*`, `up`, `has`, `head`, `now` |

**The three new ones:**
| Key | What it asks | Filed by | Its case |
|---|---|---|---|
| `bc <sha>` | the open branches whose own commits hold a commit | each open branch, for each commit it has and main hasn't | One more commit on a new, shorter branch, dated before the list. An older commit now belongs to that branch's row |
| `fw <path>` | the word a spec's or experiment's file held as main got it | the job's word for that file | An experiment taken out before the list comes back, and main had its first form before |
| `vw <words>` | the files with the very words of a verdict | review files with a line that is exactly `Verdict: PASS` or `Verdict: FAIL` | A copy of a verdict that isn't here: the whole reading makes no step of it |

`p` no longer asks whether the page keeps a pull request, since the list has them all.

## 2. Keys with no case that needs them
| Key | Why none can be made |
|---|---|
| **`ph`**, a pull request asked for by its branch | It is asked only while a branch's row is made. **The list always has that row already** where a pull request of that name exists, open or closed, as S-036 carries every one. A row the list has must come out the same on the phone, and its link names the pull request. So if the pull request isn't here the row differs, and stays grey without the key. Tried: an old merged pull request's branch, made again at a new commit |
| `l`, `bh`, `in`, `has`, `be` | As written in part 2 there. S-036 changes none of those reasons |

**`rx` leaves that list.** Its reason was that the file a commit changed is here, so the step is too. But the word that a spec was frozen by that commit now comes from the job, and for an old spec it isn't here.

## 3. The cases
**137 in all.** The 130 without the edge of the newest 300, and eight new:
- the three of part 1;
- **`rx`:** an old spec changed, then frozen, by newer commits, its day not given;
- a recent spec frozen, its day not given, and changed once more;
- a library fact that names a research memo that isn't here;
- a round of S-036's own kind, in a folder whose final verdict isn't here;
- a session whose last work is a commit on a branch, dated before the list.

`up` runs on the made-up project alone, as before. So do all others now, beside the 20 points, since the tests at every change will use that project (specs/S-038.md AC5).

**Each new key's case was seen to go wrong without its key alone** on the made-up project.

## 4. Which cases bite
Two lists come out of the run, one for the made-up project and one for real history (sum40.py).

## 5. Added after the run, 29 December 2026: `*`
**Nothing above changed. But FROZEN.sha holds this file's checksum from before this part,** as the run was made with it. The audit asked for the reason.

**Why no case needs `*`:** in the run three reads noted it, and none could go wrong for want of it.

| Read | Why a step stays right without `*` |
|---|---|
| The commit that froze a spec, on every spec's steps | It is the first version on main's line that said frozen. A change changed back never moves it. **A merge whose first parent is a branch can,** since it changes main's own line. The step then stays grey through its `in` note, not through `*` or `fz` (the audit's own case, for the Check author to lock). A spec frozen since has changed, and its step notes the file (`f`) and its commits (`a`) too |
| The names of a question's files, on the owner's words | The phone has every name in main's tree, so it makes the step right, and what differs from the list stays grey by itself |
| The ledger and its versions, on each ruling made from it | The phone never has the ledger. It builds no such step, so it confirms none |

**"A spec changed and changed back shows in no comparison",** as the reader's own comment has it, is true, and was a good reason before S-036. Since then the job names the commit, so a change changed back moves nothing (RESULTS.md part 6).

**Where it stays:** a spec that says frozen without the job's word, a ledger entry that stands in no version the job read, and a commit named by a shortened id. No list in the trials has a step of these kinds. It is kept as the safe answer, not as a tested one.

**So these reads can have keys,** and a second trial gives them: everything/RESULTS-EVERYTHING.md.
