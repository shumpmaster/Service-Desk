Verdict: PASS
Outcome: The glass trial can go to the owner. It shows the approved glass, stays on the preview, and never gave a wrong scrolling figure in my runs. It does sometimes reject a good run and blame the list, so tell the owner to simply try again.

Judged at 4bbe9251, for src/public/** only: glass-trial.html, .css and .js, which nothing else under src/public links to. The two files under src/tools are outside this review. I used Chromium on sample data, not an iPhone.

**The two changes since my last PASS**
- **21fe8969, wording: right.** It now reads "Then close this panel and scroll back up the list a few times: does it stutter?"
- **bca835e9, no figure without glass: works.** With Increase Contrast on, parts 2 and 5 both refuse and say why. Turning it on during a recording stops that run with the same reason.
- **The refusal does not fire wrongly.** With the setting off, a glass and a solid recording both finished over the same rows.
- **Reduce Transparency:** Safari does not report it, so the line "Both settings from part 3 must be off." is the only guard there.
- **The one-second limit on the swallowed tap:** read in the code, not tested.

**Finding, not blocking: "the list changed" when it had not** (checklist item 4)
- **What happened:** I ran part 2 seven times with nothing changed and saw the results. Five gave a figure and two were refused. In the refusal I traced, no row came or went.
- **Cause, as I read it:** when the desk redraws during a run, its code for keeping the reader's row in place (src/public/timeline.js:1095-1097, 1154-1156) works against the trial's own scrolling. The page grew from 7,748 to 8,369 px, and the trial rejected the run.
- **Why it does not block:** it gives no figure, never a false one, and later tries worked.
- **It may happen more on the real Service-Desk.** By the code, that row-keeping has no two-second limit while the list is still being read.
- **What to tell the owner:** start parts 2 and 5 only once the list is no longer grey. If the page says the list changed, delete the recordings as it asks and scroll again with both.
- **For the desk itself:** please check on an iPhone whether a real finger scroll meets the same thing during a redraw. It might explain the flicks that stopped short in my review of #613. I have not shown that it does.

**Carried from the earlier rounds**
- The glass on the bar, panel, tab bar and round button matches the mockup's values in light and dark.
- On any address but the preview or a local machine, the page stops before loading the desk.
- The top row's missing rim and the plain bell are left to S-028's real build.

**Not checked:** anything in Safari, which is what the trial is for, and the page behind the preview's sign-in.

I changed nothing in the repository, and my scratch folder is deleted.
