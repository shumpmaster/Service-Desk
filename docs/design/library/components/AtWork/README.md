# AtWork

Who is at work now, and on what. Chosen on 26 November 2026 (round 8, answers 10 and 12; item 5, option A).

- **Where**: one row right under what waits on the owner (the row the page opens on), so it costs the band no room (round 7 answers 21 and 22; MapFold).
- **The row**: a small blue dot that pulses (still with reduced motion), "At work now", who (a Chief of Staff session and its tag, such as CoS 14 Nov), what it set out to do, since when, and what the pipeline is doing.
- **Tapped**, a sheet (BottomSheet) lists the session, its helpers (running or finished) and the pipeline's last step.
- The one blue: the dot and the row's wash; no new colour.
- Records: the Chief of Staff's session lines (sessions/chief-of-staff/, start and what it set out to do, helpers); dispatch-log/ (the pipeline's last dispatch). Whether a pipeline run is under way right now is not on record: the desk would read GitHub's run status (docs/design/requests/2026-11-26-timeline-records.md).
- **v37 (look item 2A):** the dot is the soft green of moving (status-moving-dot), on a grey wash, not blue.
- **v44 (round 8, answer 28):** the row names the session (SessionName) and carries HandoverFlag with why; the Chief of Staff is called your lead AI assistant.
- **v54 (round 9, answer 18, “I agree with your recommendations”; answer 19, “A”):** the row opens the project's sessions, newest first (SessionList), not one session: on The timeline "The Chief of Staff · since 7:52 am · 2 sessions at work here · all sessions on this project" (the records show two at work). A quiet project gets its own row at Now, "At work now · no AI session here", its dot an empty ring, saying which session was last here. The row is drawn by v44's `snWork` over the first `.pp-work` it finds, so a second row (the quiet project's) carries `data-sn`, or its words are overwritten. For the timeline design this sets aside P-001-cos-sessions-on-desk (“A. Team screen only (Recommended)”, 17 October): the timeline has no Team screen.
- **v55:** the row's small line reads `text-2-on-field` (it was `text-3`, 2.2:1 on the blue wash in light): 4.5:1 or better.
- **L-0163 (S-028):** with no session at work, the row says "No AI session at work", and under it "Last one: the Chief of Staff, ended 10 Nov, 8:26 pm", in place of "At work now · no AI session here".
