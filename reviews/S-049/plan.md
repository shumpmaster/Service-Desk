Verdict: PASS
Outcome: The plan matches what the owner chose from pictures (L-0274), can be tested as written, and names the older rules and locked tests it changes.

File: specs/S-049.md, draft 2 at 6caaf652, which I passed, with two small additions of mine at 5143ec83, the text the owner approved (kept on the working branch claude/happy-hypatia-m52noj). The owner's approval: L-0275. The freeze was made again at 239850bc, after this review was filed, because the gate wants the review first; between the first freeze, 88d077f3, and this one `git diff` shows the text unchanged.

**Must-fix points:** none left.

**The rounds in brief**

1. **Draft 1: FAIL.** The scope was right: one plan and one merge for the ring and the folding. Four points failed:
   - The folded line promised the days of a part's first and last event at once. Until the whole list is in, the phone doesn't hold them.
   - A locked test that must change wasn't named: S-035's check of the keyboard's stops. Some readers of the old arrow were missing too.
   - A folded phase showed its number of events, where the owner had been shown its number of milestones.
   - The owner was asked once more to set aside Model-Lab's 5.5 seconds for one build.
2. **Draft 2: PASS.**
   - The days now wait for the whole list, and the list file doesn't change.
   - The tests are named.
   - A phase counts its milestones, as in the picture.
   - Question 2 asks once for 6.0 seconds as the limit, S-038 included, until a plan makes those rows faster. No build may be slower there than the code before it.
   - Also added: what happens near the top or end of the page, and when a part above the step read is folded; two awkward cases, a reload after a jump and a waiting step whose row isn't in the list yet; that the bar doesn't change the map's blue window; and the picture of a step with no dot.

**What stays unproven**
- **How it feels under a finger and on an iPhone.** The ring was tried only with a page scrolled by script. The bar and the folded lines are only drawn.
- **That the ring is always clear to see.** The pictures were measured, but not every ground, nor the greyed map. AC3's check measures it, light and dark.
- **That the page is as quick as before,** above all on a phone that remembers every part unfolded. AC10's timing shows it.
- **That no other locked test must change.** The list was found by reading. Any test not named that turns red stops the work.
- **How often a step has no dot.** The share, about a quarter of the newest 1,000 steps, was counted once by a script that isn't on main.

**For those who carry it out**
- The ring is built and proved first. If the folding uses up its rounds, the ring lands alone and the folding goes back to the owner.
- Nothing that waits on the owner may be folded away without its amber words. A waiting step whose row isn't in the list yet is counted by the Needs you button only.
- S-038's Builder and Check author read this plan too. Its limit for Model-Lab's first rows on a weak signal follows the owner's answer to question 2.

**Not checked:** I read only and ran nothing. I looked at the filed pictures, all in light. I searched the locked tests older than S-027 only for the names used.

**D-050 flag:** I passed several of the plans this changes, S-027 and S-036 among them.
