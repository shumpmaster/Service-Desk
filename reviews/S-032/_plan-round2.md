Verdict: FAIL
Outcome: The one-file way is better than draft 1, and all ten of my points are answered. Two new points block: frozen safety words the draft changes without naming, and a first step that can't be done as written.

**Must fix**
1. **Two frozen safety sentences change, and the table doesn't name them.** The draft names only S-027 AC5's first bullet (:43) and J2's version rule (:117).
   - **S-027 AC5's opening (:42):** "the owner never sees part of a refused list". With a head, they can.
   - **S-027 J2, "Checked" (:121):** the phone checks the bytes against the SHA-256, "then the names inside". The head turns that order round.
   - The draft's own stop rule halts the build if unnamed frozen words must change, so this would stop it.
   - **Also say two things:**
     - A head is not drawn if its set was already refused, or is named by a stop record already read. Today's code checks this only when the whole file lands (src/lib/readyset.js:196).
     - If the rest never comes, unchecked rows stay on the screen with no time limit (AC6). Question 1 tells the owner only about "2.5 seconds now, 20 in a year".
2. **The first step can't be done as written.** It wants a file with a head tried on a preview and on a real iPhone before the rest is built.
   - The desk's server passes on only files the job put up (src/lib/readyserve.js:58). The job runs only on main, with code at a commit the owner approves (.github/workflows/desk-ready-list.yml:28, :36).
   - So the trial needs that line moved to unfinished code, whose files then go on the live release. Question 1 mentions one workflow approval, "on its own", and no trial.
   - **Say** how the trial file gets there without touching the live release, or that no head is needed: today's 780 KB file may be enough to show whether an iPhone hands it over in pieces.
   - **Say** who holds the iPhone, what they do, and which approvals they will meet.
   - **Give the iPhone's pass mark.** "Only when it is all in" needs something to read off the phone, and "7 seconds on weak" needs a way to make a weak signal there.

**What you asked**
- **My ten points:** all answered.
- **Rows before the fingerprint:** the risk is small. The server still checks who put the file up, the rows are greyed, and they go if the check fails. It is a fair choice for the owner, once point 1 states it whole.
- **The gaps' words:** the places are right, and so is the rule for the pointer. See can-waits 1 and 2.
- **"No locked test should change":** likely true, and the first step proves it by running them. It is not evidence that the head is safe, because those lists are too small to get one. See can-wait 3.
- **The stop rule:** right in kind; its iPhone half can't be measured yet (point 2).
- **The two questions:** yes, about two minutes. Question 1 needs the additions from points 1 and 2. Question 2 is clear.

**Can wait**
1. "Steps from here are still loading…" misleads between two stretches, where rows follow below. "Some steps here are still loading…" is truer.
2. With no connection, nothing is loading. Give the line words for that, or say the page's one line covers it.
3. Name the S-027 refusal checks, and S-030's and S-031's greyed-map checks, that S-032's own tests must repeat on a list big enough to have a head. List sizes were measured for S-027's samples only. S-028's tests aren't named.
4. The facts say one test uses the real projects. With s027-pulls.test.mjs there are two.
5. When the file is asked for again, the server gives the newest set, which may be another commit. Say what then happens to the head already drawn, and add it to J2's awkward cases.
6. J1 says a set with no head is no difference to the weekly comparison. That comparison already remakes each set with the code that made it (src/tools/ready-weekly.mjs:371-379), so the exception isn't needed for a job not yet moved. It would hide a head that went missing. Report that instead.
7. The device's log keeps one time for the rows. Say it is the head's, and whether the whole list's time is kept.
8. S-027 J2's description of the first part (:116) also gains the head. Name it with the others.

**Not checked:** any time, size or sum by running; Safari's behaviour; the 30,423-row comparison, which the draft itself says was not rerun with the levels carried and did not compare lanes.

**D-050:** I passed the plans of S-027, S-030 and S-031, whose words this changes, and I reviewed draft 1.
