# For the building session: the records the timeline design now assumes

*Written by the Chief of Staff's design session (session_01QBwHGLabYiZK6jrjfzcfBm) on 26 November 2026, for the session that owns the pipeline, the records and the operating model. The design session changes no spec, status, governance or pipeline file. This note lists what the timeline mockups (v17 to v36) draw from records that do not exist yet, so the building session can decide how, and whether, to keep them. It sits beside docs/design/requests/2026-11-15-agent-action-records.md (each agent's actions in plain English), which still stands.*

## What this means for the owner
The timeline you have ruled on draws some things the records do not hold yet. In the mockups they are examples, marked so. For the desk to show them for real, the pipeline has to start keeping ten kinds of record (sixteen with the plain-words and session items added on 27 November; thirty-four with the round 9 items, 18 to 34, the largest being item 21: every card in plain words). Some need nothing more than a field filled in. Others are new: an answer you give from the desk, the run under way right now, and when you last looked. Each item below says what it is, where the design uses it, what exists today and what is missing. Nothing here is decided until the building session takes it up and puts any ruling it needs to you.

## The records

1. **When each milestone and sprint began, or is meant to begin.**
   - Used for: the order of the list, top down by when work began or is meant to (v26, R6 answers 13 and 14); a phase with no events showing its planned milestones on the map (v34, round 8 answer 6, item 6).
   - Today: no record carries a milestone's or sprint's start, or a planned start. The mockups' start times are examples.

2. **Which event needs which, and why each happened.**
   - Used for: Needs and Then unlocks on an event, the chain on the map (v17, v21); the Why sentence on each event (v19, v21).
   - Today: no record says which event needs which, or why an event happened. Every requirement and reason drawn is an example.

3. **The Claude session behind each pipeline run.**
   - Used for: each event's link back to the conversation behind it, Claude first, then the run or pull request (v27, R7 answers 2 and 4), and the session's name on the tag (v34, item 9).
   - Today: the pipeline's steps run headless in GitHub Actions (`gha-<run>` trailers); the mockups match each run to the Chief of Staff session at work then, by the session lines' start and end. No record joins them.

4. **Each milestone's criteria, and which pass.**
   - Used for: a milestone's gauge, criteria met of its criteria (v32, R7 answers 25 and 26); the dashed empty ring where none are on record (v34, item 11); a gate's sheet listing what it waits for (v35).
   - Today: only M6 has a count from a spec (S-011's 38 acceptance criteria, none passing). Design-5, Design-3 and Design-6 say what they would count.

5. **Each place on the desk having its own address.**
   - Used for: a session linking back to the exact place on the desk (R7 answer 4's way back); the Context view's links.
   - Today: the desk has no addresses below the project.

6. **An answer given from the desk.**
   - Used for: the stop card's Answer and its choices (v35, round 8 answer 9); a question's Answer in the list of what waits on you (v36, round 8 answer 12, item 4).
   - Today: the owner answers in a Claude session or on GitHub. No record says the desk can record an answer; every Answer button in the mockups is an example that sends nothing.

7. **The pipeline at work right now.**
   - Used for: the At work now row and its sheet (v36, item 5).
   - Today: the Chief of Staff's start and what it set out to do are in its session lines (sessions/chief-of-staff/), and the pipeline's last dispatch is in dispatch-log/. Nothing records that a run is under way right now; the desk would read GitHub's run status.

8. **When the owner last looked.**
   - Used for: the blue dot on what is new since you last looked, and the count on the phase heading (v36, item 6; P-001-design-discovery answer 8).
   - Today: nothing records it. It may belong on the phone rather than in the repository. The time in the mockup (13 Nov, 11:00 pm) is an example.

9. **A session's own tokens and context.**
   - Used for: what a session used, in its link bubble: its helpers and their tokens, and a context meter (v36, item 8; P-001-usage-and-context ruling B).
   - Today: helpers' tokens are recorded in 174 of 184 helper lines. Every session's end line has fields for its own tokens, its context window and its context peak, but they are blank in all 49. The context meter is an example.

10. **A pipeline run's tokens.**
    - Used for: the same bubble, for an event a pipeline run did (v36, item 8).
    - Today: a run keeps only its model and turn limit (reviews/*/_control/*.json), not its tokens.

11. **A plain title and a plain outcome for each event.** *(added 27 November, v44)*
    - Used for: every event's title, plain first ("Check 2 of the plan failed: two wordings still clashed"), its codes after it in grey (round 8, answers 27 and 28; the plain-words test, docs/design/audit-2026-11-27-v43-plain-words.md, section 5). Reviews: the one-line reason for a pass or a fail. Merges: what the merge brought. Checks: which checks.
    - Today: titles come from commit and pull request subjects ("First draft", "Merged PR #445"). The mockup's plain titles are written from words already on the page, not from a record.

12. **A plain name and a one-line purpose for each project and sprint.**
    - Used for: the "what this is" line under each project (home and its page) and each sprint (v44, approach B).
    - Today: no record carries either. The lines drawn are examples. A phase's line is fixed copy from the operating model and needs no record.

13. **Plain labels for a card's choices, and what each costs.**
    - Used for: a stop card's or a gate's choices as actions ("Start a fresh plan"), with the system's key beneath; a decision shown as "You chose: …" with the option beneath (v44, approach E and question 2).
    - Today: the cards hold keys and one line each, in the system's words (criteria-wrong, re-specify). Nothing records what a strike costs, how re-scope differs from drop, or a line for the Launch gate's Hold, Recycle and Kill.

14. **One kind and one name for each thing that waits.**
    - Used for: home's priority list, the wait sheet and the project row naming the same thing (v44 fixed the widget's waiting item, which had three names).
    - Today: the widget's card is filed as a gate in the plan, a review on home and a card in its file; the mockup now calls it the Readiness card (1.8.1.3) everywhere.

15. **A session's plain name, its context use and whether it must hand over.**
    - Used for: the session's name wherever the desk names a session, in place of "CoS 14 Nov" (SessionName), and the "Handover needed" flag with why (HandoverFlag) (v44, round 8, answer 28).
    - Today: none is recorded; the session lines hold a working note ("doing") and blank context fields. Proposed in docs/design/requests/2026-11-27-session-names-and-handover.md.

16. **Each sprint's or pull request's branch.**
    - Used for: the branch toggle in the map's filter (v44, round 8, answer 28): main and each branch in the phase, named plainly, each with a switch.
    - Today: commits and merges carry their branch (`br`), but no record says which branch a sprint or a pull request lives on. The mockup takes the map's lanes as the branches and marks the names as examples.

17. **A project's purpose and a snapshot of where it stands.**
    - Used for: the project summary (round 8, answer 31; options in docs/design/mockups/options-r8-summary/): one sentence on what the project is for, a one-line "where it stands", and a short snapshot (where it stands, what is being worked on and toward what, what waits on the owner, what comes next).
    - Today: no record holds any of them; the mockup writes them from the page and status/P-005.toml and marks them as examples.
    - Proposed: the purpose written once when the project starts, from its brief; the one line written by the pipeline with each change of state (stage, gate, stop, the spec in work); the snapshot written by the Chief of Staff at the end of each session and by the pipeline at each gate or stop.

18. **Each project's plan, read from its own repository.**
    - Used for: a project's page (round 9, answer 6; docs/design/mockups/options-r9-states/): the owner agreed the desk should read the plans inside each project's repository, so a project such as Model-Lab, whose plans live in its own records (P-002), shows them instead of "No plan yet".
    - Today: the desk reads a phase only from a status file; none of the operating model, Model-Lab or portfolio has one with a phase (Model-Lab's status/ holds a README only).
    - Proposed: each project keeps its plan where the desk can read it (a status file in the shared form, or a pointer to its own plan records).

19. **A rule met by the owner's own merge.**
    - Used for: the pull request's checks (round 9, answers 3 and 4; v48): the rules show as passed, and the Merge answer says merging gives the owner's own say.
    - Today: the governance rule that wants the owner's verdict on a change to the rules (review_check.owner) fails until reviews/<PR>/owner.md exists, which is written after the merge, so the real run says 46 of 47.
    - Proposed: the check result says the rule waits on the owner's merge, so the desk can read it as met by the merge rather than as a failure.

20. **When the desk last read each project, and why it could not.**
    - Used for: "Checking…" and "Can't read since …" (round 9, answer 6), with Try again.
    - Today: no record keeps a read's time or its failure.

21. **Each step's card in plain words: the idea, what is established, what is next, where it heads, and an outlook.** *(added 28 November, round 9, answers 7 to 12)*
    - Used for: every card on the desk (docs/design/cards/, the card map the owner approved: "Yes perfect"): the idea the step serves; what it established and what it left open; what happens next; where the project is heading; and one outlook of five (On plan, Plan adjusted, Rethinking, Ended, Can't say yet), with Late, Process fault and Steps waived as separate marks. The owner: "What I'm trying to solve with all of this is to open the black box that is all of my AI subagents."
    - Today: these exist only as prose, where at all (gate cases, the Chief of Staff's notes, reviews); no record holds them as fields, and no step writes an outlook.
    - Proposed: the agent that finishes a step writes these lines in its record; the Chief of Staff checks them at each session's end. An outlook may only repeat what the record establishes, with its qualifiers.

22. **The wording that failed, the wording proposed, what it means and what it costs.**
    - Used for: any card where work failed on its words (a spec review, a source check, a memo, a stop card): the failed wording quoted, why it failed in plain words, the wording proposed, and what the change costs the owner (round 9, answer 9; the card map's stop card and Model-Lab's Q-017 source check).
    - Today: in review and notes prose only; the reviews of S-011 and S-012 sit on the project's working branch.

23. **What each choice brings, and what it asks of or risks for the owner.** *(extends item 13)*
    - Used for: every card with choices (round 9, answer 7: "What it doesn't really show or say is what approving it really yields?").
    - Today: a card's Options give the mechanics only ("back to the Definer (stage 3), rounds reset"); costs and risks to the owner survive only in the notes (the P-004 question's iCloud Backup risk).

24. **How sure the recommender is, and what would change it.**
    - Used for: any card with a recommendation. The operating model's decision card already asks for it (§2, "with confidence and what would change it").
    - Today: written on few cards (the P-004 question: "medium"); most carry none.

25. **What was challenged or tried: disagreements between agents, rounds, and routes dropped.**
    - Used for: cards where agents disagreed or work took several rounds (P-003's close: Triage recommended a fourth round from a partial set of files; the Chief of Staff disagreed).
    - Today: in notes and Triage returns as prose; critique digests are not read by the desk.

26. **What a step took: sessions, rounds, time, and cost.**
    - Used for: "What it took" on any card (P-003: 9 days, 71 AI sessions, 16 cards to the owner).
    - Today: sessions and times can be worked out from dispatch-log/; cost is not recorded anywhere (see items 9 and 10).

27. **The records the desk can't read because they sit on working branches.**
    - Used for: the Critic's view of a gate, Triage's return, spec reviews, and P-004's reason for failing its readiness check.
    - Today: these sit on item/P-xxx branches; the desk reads main. P-004's readiness-fail reason (reviews/P-004/_critic-dor.md) is not on main at all.

28. **Steps that happen but have no record of their own.**
    - Used for: cards in the card map marked "not recorded": a product going live; the join-up review done; a milestone started, moved, added or dropped; a session's handover needed; a standing permission added or ended; a rollback; an incident; a record corrected; work paused at the usage limit; a stop from the session budget; work that traces to no target; a question's deadline, its default and its withdrawal; which route returning work took; the card fix's build outside the pipeline (P-003).
    - Today: none is recorded as an event; some are rules with no record yet (usage limit, budget stop), some are in prose only.

29. **Records that exist but do not join their step.**
    - Used for: milestones and research shown against what they serve.
    - Today: the timeline reads Discovery-3 as not reached although its records exist (gate case 2, appendix); Q-028 names no milestone.

30. **The weekly value report and the log of when the timeline was open.**
    - Used for: the weekly value check card and a missed target (P-005 §6, V7 to V9).
    - Today: no weekly value report has been filed, and V8's device log is not kept.

31. **What each project's plan holds ahead, in a form the desk can read.** *(added 29 November, round 9, answers 14 to 17)*
    - Used for: Ahead, below Now on each project's page, and the map's plan ahead (options-r9-ahead/, option A, the owner: "I agree with your recommendations"): each milestone to come with a plain line on what it delivers, its done-when, a rough finish and what it needs; the owner's own order; "Not milestones yet" per project; the steps planned next inside the current milestone.
    - Today: rough estimates exist only for the desk's own milestones (intake/estimates.jsonl, six lines of 19 October), none for P-005's or P-004's; the owner's order is read from docs/planning/, which does not exist; "Not milestones yet" is one list for the desk (intake/later-work.md), which M9 takes in; no record links milestone to milestone (item 2 covers events); no plain "what it delivers" line per milestone (items 12 and 21 cover projects and cards); the rest of the current milestone is only partly covered by items 1 and 2.
    - Proposed: the Chief of Staff's estimate per milestone, when it is planned and again as work moves (the owner's ruling of 18 October, P-001-m3a-estimator); the owner's order and the not-yet list kept per project; a "delivers" and a "needs" line on each milestone in the plan.

32. **Which project each session worked on, which handover it started from, and what it handed on.** *(added 29 November, round 9, answers 18 and 19)*
    - Used for: sessions as items on each project's timeline (options-r9-sessions/, option A, the owner: "A"): a session's start, what it set out to do and the handover it started from; its end as a handover card with its parts (got done, your rulings, still open, next starts with, outlook, what it took).
    - Today: a session's lines do not say which repository or project it worked in (one session worked in two, matched by time); which handover a session started from is only in its "doing" line, and only sometimes; a session that hands on part of its work and carries on (part 11) is not marked; one session's helper lines are missing though its handover counts seven; a handover's parts are prose headings, not fields (see items 21 and 26).

33. **The alerts the desk sends to the phone.** *(added 29 November, round 9, answer 20)*
    - Used for: the bell's sheet "Since you last looked" (options-r9-bell/, option A, the owner: "Go with all of your recommendations"), its line on the alerts sent; More's Notifications part, what sends an alert.
    - Today: no record of a notification sent was found; when the owner last looked is item 8.
    - Proposed: one line per alert sent: when, to which device, about which event, and whether it was opened.

34. **What the work costs, per vendor per month.** *(added 29 November, round 9, answer 20)*
    - Used for: More's Usage part (options-r9-bell/, option A): spend against the ceiling and its 80% alert, shown only once spend is recorded ("Absolutely no fake numbers", P-001-design-lab-1).
    - Today: cost is recorded nowhere (item 26); AGENTS.md's spend ceiling is still the template's placeholder, which needs a ruling from the owner, not a record; Model-Lab's helper lines miss tokens for 67 of 339 helpers (item 9 counts Service-Desk only). Actions minutes need no record: the desk reads them live from GitHub.
    - Proposed: a spend line per vendor per month, and item 9 widened to every repository's helper lines.

## Open for the building session to settle
- Which of these the pipeline should keep, and where each lives so the desk can read it.
- Which need a ruling from the owner first: an answer recorded from the desk (6) changes how rulings reach the repository; when the owner last looked (8) may belong only on the phone.
- Whether the numbers and the order can be worked out from records already kept (1), rather than stored.

## The pictures
The current mockup and what each version adds: docs/design/mockups/TIMELINE-CURRENT.md. The options behind items 6 to 10: docs/design/mockups/options-r8-kinds/ and options-r8-purpose/ (each README lists its records).
