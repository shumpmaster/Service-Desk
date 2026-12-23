Verdict: FAIL
Outcome: The bar, the panel, the cards and the glass read right against the plan. But a question that waits on the owner is not coloured in its project's list, and AC7 says it must be. Two smaller faults should go in the same round.

This covers S-028's own change up to 842117cb, by reading and light Node tests. No browser and no locked S-028 file.

## Blocking
**1. A waiting question's row has no amber (AC7, J2).** AC7 colours "any row whose step is on the waiting list". `rowColour` (`src/lib/tl-page.js`) knows only an event's own waiting state, plus pull requests and deploys through `asListed`.
- A question's row is the commit that filed it, and that commit reads "done". The waiting list names it in the entry's `event`, which neither function reads.
- **Seen on real sample records:** for `question:Q-033-approve-s041`, Show on timeline puts that commit at the pointer, with no amber. Gates, stops, decision cards and pull requests were all amber.
- **By reading, the same holds** for a hold, a hand merge and a missing card, since their `event` is a commit too.
- The plan expects it: "A commit's row, which has no mark, keeps its tag."
- **Mend:** colour a row amber when its id is the `event` of an entry that waits, and count it in the rolled-up line's "1 waiting on you". Such a commit has no waiting tag today, so the row also needs its words: colour may never be the only sign.
- The locked rows check names a gate, a stop and a pull request as amber, but no question. The Check author should add one.

## Mend in the same round
**2. Focus is lost when the last step goes while the panel is open (AC5).** The bar is gone by then, so on closing, focus stays on the hidden panel's heading. I saw this in the stand-in page. Send it to home's line, or to the Needs you tab.

**3. "1 new" can be untrue.** A step found and answered while the desk was hidden is still told as "1 new" when it is shown again. I saw this too. Tell only steps that still wait.

## Settle before the merge
- **A card's top line may take two lines (AC1: "on one line").** It is allowed to wrap. By a stand-in font's widths, a "Personal-Org-Operating-Model" card needs 273 to 326 px. There is room for 282 on a 390 px screen and 262 on a 360 px one. The locked check looks only for Service-Desk and Model-Lab. Please measure it in the browser. If it wraps, it breaks AC1.
- **The notes say "a red one failed"** (`docs/handover/P-005/needs-you-bar.md`). Only a check or a deploy turns red. The table below it says it right.

## The criteria

| | By reading |
|---|---|
| AC1 cards | Holds, but for the top line. No line is drawn for what an answer brings; it needs adding once that is recorded |
| AC2 bar | Holds: sizes, place, count and name |
| AC3 comes and goes | Holds, but for point 3. The bar is also gone over the sheet of a step already answered; the table keeps it over "every other sheet". Small |
| AC4 panel | Holds: Back, Escape, swipe, a sheet over it, reload |
| AC5 comfort | Holds, but for point 2 |
| AC6 home and project page | Holds |
| AC7 rows | Fails, point 1. Red is right, `owner-verdict` included |
| AC8 glass | Values equal the plan's, light and dark. Four pieces blur at most |

## Your hardest points
- **Keyboard and screen reader:** the panel is a dialog, focus goes to its heading, and Tab stays inside. A sheet over it returns focus to its card. The bar comes next after the tab bar.
- **Motion and transparency:** every slide is only under "no preference". The glass turns solid for more contrast, for reduced transparency, and where a browser cannot blur.
- **Scrolling:** I found nothing heavy. The bar is redrawn only when it changes, and the listener that can block scrolling is on only while the panel is open. The iPhone recording must still decide.
- **The joined rule in `mayDraw`:** right. A list read whole in this opening stays while newer work is read. After a rewritten main, the list built before is drawn, never a half-read one.
- **Older tests:** each change follows S-028's words, and none is merely loosened. The locked AC12 test still wants the line wherever something is held up.
- **The ready-made list's version:** untouched, as is what makes its events.
- **6793bce1 and 842117cb:** right. The trial's three files are gone and nothing names them. The light glass values only moved.

## What I ran
- **At 4b3d27af:** 16 desk test files, one at a time. 219 passed and one failed.
- **At 842117cb:** five of them again (`s028-float`, `s028-rows`, `s020-home`, `s020-shell`, `s020-needs`), 69 passed, and the build passed.
- **The one failure is not S-028's.** `s027-unfinished`, "with no connection a whole list…", failed now and then with the machine at load 7 to 9. It fails on a99b2bfd too: 2 of 14 there, on whether the set was kept yet. It could turn a GitHub run red, so steady it.
- **Merges:** clean with the library's dde63c90.
- **The scope guard fails** on this range with 6 violations. Those I saw were the Check author's commits on the Builder's branch. Bring those in by their own merge.

## Not checked
- The whole desk suite, the other governance checks, and the locked files of S-027 and S-028.
- Contrast on the glass and on coloured rows, touch areas, and the times of 100 and 600 ms.
- An iPhone, Safari or VoiceOver. AC8's scrolling recordings and the plan's first step on a real phone are still to do.

My copies are deleted. An untracked `src/node_modules` in that worktree was there before I began. Nothing of mine is running, and nothing here came from memory.

**Open questions:** if the plan's writer meant a question's filing commit to stay uncoloured, AC7's words must change, and that needs the owner. As written, I read them as amber.

