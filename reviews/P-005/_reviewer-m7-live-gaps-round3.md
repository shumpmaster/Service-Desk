Verdict: PASS
Outcome: A pull request closed without merging now stays closed when later work built on it merges, no true merge from last round is wrongly shown, and each checks sentence is true.

I read ad1b4602..65a7cb9c only, and ran my own steps through the real `createDesk` and `deskWorld` on made-up repositories.

**1. Closed and merged**
- **My closed-then-built-on steps:** #3 stays "closed" and #4 reads "Merged", in v2.5 and in v3.
- **True merges kept:** a merge named "(#3)", the older "Merge pull request #3" form, a merge naming no number, and a squash all read "Merged", one row each, in both. In v3 I made the full read fail, so this rests on main's commits alone.
- **What the narrower rule gives up:** a merge that names no number, made after a push the desk never saw. In v2.5 it now reads "not recorded". In v3 it reads "open" until the full read. That is honest, and none of the operating model's 69 merges lacks a number.
- **Not blocking: the "a commit names that number" exception can still make a false merge.** Close #3 unmerged, then put a direct commit on main titled "Undo what was tried (#3)": #3 turns "Merged". In v3 the full read should correct it; in v2.5 it lasts for that opening.
  - It has never come up: none of the three projects' main lines has a single-parent commit ending "(#n)".
  - The exception looks unneeded. The desk confirms a close only when main stood still, so it cannot have merged as it left. I would let a confirmed close stand until the open list shows it again. This can wait for a later change.

**2. The checks sentence: each state is true**
- **"Does not read its checks one by one"** holds for open and merged alike. The desk reads runs on main's head, not each pull request's, and v3 adds only an overall result.
- **"Not read yet"** shows only before the first read of the runs. If GitHub refuses that read, the sheet moves on to the first sentence.
- An open pull request whose head has runs the desk holds still lists them by name.

**3. "Open" in v3 until the full read: not wrong by S-020.** The desk can't yet tell, and that read is due as soon as main moves. If it fails, the page says the pull requests can't be read and since when, which is AC16's "shown as last read" (S-020:442, :553). Saying "closed" or "Merged" there would be a guess. One small point: that line says "some may not show here", and "or may be out of date" would cover this case too.

**Checks:** surface_guard OK. I did not repeat the desk tests or any locked file. This PASS covers these two commits only, so the full locked run on the joined trial, S-025's included, must still pass before the merge. My worktree is removed.

