Verdict: FAIL
Outcome: On Service-Desk's real list every commit and merge is on the right lane, but when a map has only one branch the filter hides that branch's switch and gives no way to show it.

I judged S-030's own change only: build/builder/S-030 at 40bdfc2e over f070f46a (the build is 1e10dcb3), against specs/S-030.md.

## Blocking finding
**With exactly one lane on the map, its switch can never be shown (AC5).**
- **Cause:** `panelParts` in src/lib/tl-map.js draws every lane's switch hidden. The page shows those on the screen only inside `if (panel && panel.querySelector('[data-map-list]'))`. That "List all" button is drawn only when `here.length > 1`. So with one lane there is no button, and nothing removes `hidden`.
- **Seen on the desk's stand-in page:**

| Pull requests on the map | Switches | "List all" button |
|---|---|---|
| Two | main, 3.1.2 and 3.1.1, all shown | drawn |
| One | main shown, **3.1.1 hidden** | none |

- **When it happens:** at the first pull request of any new phase, and in a project with no plan and one recent branch. No phase of Service-Desk has one lane today (178, 47, 31 and 3).
- **It is a step back:** f070f46a always lists that switch.
- **Smallest mend:** `hidden: !st.listed && here.length > 1`. Please add a desk test with one lane that fails without it. The locked samples should have the case too, which is the Check author's.

## Your four points
**1. Lanes: right on real records.** I took the real list (75d446e0) and worked out each commit's pull request from git's history alone, without the desk's code.
- All 2,044 commit and merge marks are on the right lane; none is wrong.
- All 772 merges that `carriersOf` places agree with git.
- Every review filed under `reviews/<number>/` is on that number's lane.
- 173 marks stay on main without being merges: 116 decisions, 37 reviews, 19 stops and 1 gate. None of them links a pull request or a commit, so nothing is lost unsaid.
- Before and after the inner merges move there are the same 2,504 marks, the same counts for every cut and the same height (278 px). No two lanes overlap on a row.

Two record types don't follow AC1's letter. Neither blocks, as no such mark is on Service-Desk's map today:
- **A deployment or check that names a planned sprint's merge** goes on the sprint's lane. AC1 and J1 say main's line. It did so before S-030 as well. The Builder's test covers only a pull request that no plan names. Mend it, or have the Definer say that a sprint keeps it.
- **A commit status on a pull request's own commit** stays on main. Its address ends in `#status-…`, which `shaOf` doesn't read. AC1 puts a mark that names a commit of a pull request on its lane.

**2. Cost: more work, but bounded.** Service-Desk's real list in Node, two runs of each:

| | f070f46a | 40bdfc2e |
|---|---|---|
| A new list, once warm (median) | 99 to 100 ms | 116 to 139 ms |
| The next minute, same list | 1 ms | 1 ms |
| The map's markup | 1,276 KB | 1,412 KB |

- Working out the carriers took 19 ms, once for each new list. I found no new read of GitHub.
- A phone is slower than this, so AC6 must be measured before the merge.

**3. The row and the pointer: sound, by reading.**
- The pointer is kept on its line only when the map's growth would move it. It goes back at the owner's scroll, a tap that draws the page again, a landing or another page.
- A kept line that the card now covers is not used.
- **One small gap:** while the list is grey, or within 2 seconds of a drawing, a change in the window's size sends the pointer to the middle, and then `heldLate` can put it back at its old line. The next scroll corrects it, so the report's "a turn of the phone" isn't always true. It can wait.

**4. The seam for S-031: enough.**
- `mapBase`, `mapModel` and `mapNode` are still exported and still take what they did.
- S-031 moves the frame, and the lanes know nothing of it. The pointer still reads the band's and the tab bar's drawn edges, as S-031 expects.
- S-031's Builder must know that `keepCentre` holds one line for the whole page, and must clear it wherever they move the frame themselves.

## The two choices
- **"Draft" from GitHub's open list: right.** AC3 asks for GitHub's own word, and the desk already reads that list. Only a pull request recorded as "open" can become "draft".
- **The pointer stays until the next scroll: right.** It is what AC4 asks, and the locked checks' README says the same.

## Smaller points
- Once "List all" is pressed, the panel keeps listing every branch for the rest of that opening, even after it is closed. AC5 doesn't settle this. I would go back to the short list when the panel closes.
- The four changed desk tests follow AC3 and AC4: names are cut instead of hidden, and the number goes last.

## The draft for the owner
The first paragraph is plain and in the right form. Before it is filed:
1. Move the first Context bullet to Why. It is the owner's answer (L-0163), and AGENTS.md §4 puts answers there.
2. Fill in the opening times, which are still a placeholder.
3. Use one count. The draft says 298 of 551, counted on 23 December; the report's count from the newer list is 299.
4. Change "a tap on the handle folds the map away" to "folds it to one line", which is what it does.

## What I ran
All in a scratch copy, one at a time, now deleted. No browser and no suite.
- **Desk tests, all passing:** s030-lanes 10, s020-map 14, s020-map-2 9, s020-map-3 5, s027-jumps 19.
- **Trials:** the real list against git, the cost before and after, and the one-branch and two-branch pages.
- **The join:** a fresh one gives the same `src/joined.json`. The four served copies equal their sources.
- **The surface guard** passes for f070f46a..1e10dcb3.

I also wrote one temporary file into the shared scratchpad (`rv30.diff`) and removed it.

## Not checked
- AC6's times, the locked S-030 files, and S-027's locked files other than what the report gives. Those of S-027 matter most, because holding the row changed.
- Anything drawn: contrast, the arrow clear of the names, the chip beside the Needs you bar, Safari or a phone.
- Model-Lab's and Personal-Org-Operating-Model's real lists.
- s027-count parts 8 and 16 and s028-timing, which you have in hand. The Builder doesn't know whether the longer map adds to the panel's 106 to 109 ms. Compare f070f46a and this build on the quiet machine.

## Open questions
None for the owner. For the Definer: does a planned sprint keep the deployments and checks of its own merge on its lane?

After the one-lane mend I need only that change and its test to judge the code again.
