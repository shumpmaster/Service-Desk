Verdict: PASS

Outcome: The three passages from round 3 and the one "can wait" line are in draft 7 of specs/S-028.md, where I meant them, and nothing around them contradicts them. I have no must-fix left on the plan's words. **One condition of the freeze is still open:** S-027's step helper (:122, :128-132). S-028 should not be frozen until its four points are checked against the Check author's committed tests, and any locked test that must change is listed.

This is the one short check the owner allowed beyond the plan's three rounds (L-0138). It covers only those corrections; the rest of the plan stands on my round 3 reading (reviews/S-028/_plan-review-round3-critic.md).

**D-050:** the wording checked here is my own from round 3, so this confirms that it landed and fits. It is not an independent reading of it.

## What I confirmed
- **The owner's own verdicts, "To know" (:179):** word for word. It now says that in M7's list no review or verdict turns a row red. It also says a pull request's checks could later show red for a missing or failing verdict, the owner's included.
- **The same point in the risks (:167):** word for word, citing governance/checks/review_check.py:346-348. The sentences after it still follow.
- **Why `owner-verdict` is never red (:66):** word for word. It now says that the status can also mark a real fault, which is left uncoloured too.
- **The waiting-list exception (:69):** "unless its step is on the waiting list" is in. It agrees with the amber rule (:64) and with J2's order (:136).
- **The lines around them agree:** :65, :67, :68, :136, :154 to :156, :166 and :175. Line 67 says checks and deploys "start to colour when those are read"; :167 and :179 add that the next item must settle the two gaps first. The two fit together.
- **The header (:9)** names draft 7, round 3 and L-0138 correctly.

## Still open, apart from this verdict
- **S-027's step helper,** as above.
- **To carry into the item after M7 (L-0123):** a pull request's checks run that is red only because a verdict is missing or says FAIL, and whether a deploy the owner refuses is recorded as failed. Neither can show in M7.

## What I could not check
- I had no Git, so I did not confirm the commit id or compare draft 7 with draft 6 line by line. I read :3-9, :62-77 and :120-188 in full; a change elsewhere would not have been seen.
- S-027's step tests against the four points at :129-132.
- Whether L-0137 and L-0138 are on the branch that will be frozen. I read both in Service-Desk's own ledger, and :154 cites its line 1893.
- I ran no tests and tried nothing on an iPhone. Nothing here came from memory notes.

