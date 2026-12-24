Verdict: PASS
Outcome: All five points are closed at f13dc14c. With this, S-028's locked checks pass as a whole, with no blocking points left.

**The five**
1. **S-025's page test: closed.** Lines :76 and :80 now differ from main only in the new words. The extra check sits in s028-atwork.test.mjs:29, and it fails if its setting is missing, so it can't pass on nothing.
2. **A run and no session: closed, and your settling is right.** S-020 AC49 uses the sentence "with neither", and L-0163 replaces that sentence, not when it is used. The new case (:24) first makes sure a run is there and a session isn't. A page that says "No AI session at work" beside a run fails it. The title of the other case now says only what it tries.
3. **"Its own row": closed.** The README (:70) says a question rolled into its merge still has its own row once the merge is opened, as today.
4. **The outdated README line: closed.** It now speaks of a failed step only, and points to the real merge for a waiting one (:118).
5. **If the words change again: closed.** J15's two "never" checks (:41, :82) now look for "no AI session" in any case. That is a little wider than a plain swap. I read it as inside L-0164, since it corrects the same words in the same places and still forbids the old ones.

**Can wait**
- Your settling of point 2 is written only as a comment in the test. Add a line to the README's "Read here, not said in so many words", as you did for the other readings.
- In the new run case, a run's name is looked for anywhere on the page, not in the At work now part. It would pass if the name stood only in the list below.

**What the whole verdict rests on:** my earlier reviews of S-028's checks (last passed at 1196316d), my last reading at 8238eb72, and these five points. I did not read the other files again. I ran nothing and could not use Git, so the commit, and the red and green results, are your word and the README's. The points under "Only an iPhone shows" still need a real phone.

**D-050 flag:** I checked here how my own findings were closed, and the whole verdict leans on my own earlier passes. Three weak checks and one missing case got past me in those.
