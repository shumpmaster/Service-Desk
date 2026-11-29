Ruling: (round 9, in progress) mockup v46 looks great so far; the background a tad lighter

Question: none filed. Put to the owner in the Chief of Staff's design session (session_01QBwHGLtK9q6QMZYqnjMV1m) on 27 November 2026, following round 8 (decisions/questions/P-005-design-round-8.md), on mockup v46 and the open items of docs/handoff/2026-11-27-chief-of-staff-p005-19.md. These are design-mockup answers, given in the session reserved for the mockups, and this record says so rather than filing a question after its answers.
Milestone: Design-5 (the design fits together), M7, M8

## The owner's words, verbatim
At the start of the session the Desk Element Library (https://claude.ai/artifact/UqdAH5E4nwtSJdxcATBp3W) and mockup v46 (https://claude.ai/artifact/NTBCigkbdJkUPujwtoBu6w) were watched; neither had comments.

Asked in chat: "What do you think of v46 as a whole? ... Does the top of the screen look right on your phone now?"
1. "It looks great so far, maybe just lighten the background up a tad?"

Read by the Chief of Staff as: v46 holds as a whole; the top of the screen is taken as right on the phone (no fault raised). The background, in light, is to be a little lighter; the colour field itself (round 8, answers 15 and 16) stays. Dark is not named and is left as it is. "A tad" is drawn as options before anything is built.

Shown live: https://claude.ai/artifact/EbMsTLRAtNLzFquCu24XEj (docs/design/mockups/options-r9-lighter/): v46 as it is, on home and a project's page, then A, the grey under the colour one step lighter (#f7f8fb), the colour as it is; B, the grey as it is, the colour about a third softer; C, a little of each (#f6f7fa; blue .18, lavender .17, mint .12), recommended; D, lighter still for range (#fafbfd; about half the colour). To be asked.

Asked in chat: "Which one: A, B, C or D? I'd go with C."
2. "C"

Carried out: the library first (version 62: Ground's tokens `ground` #f6f7fa and the fields at 18, 17 and 12% in light; the index's change note published with it), then mockup v47 (https://claude.ai/artifact/HxRB1vUVmJ5mZc6iRPV9Xe; docs/design/mockups/build-v47/), a layer over v46: in light the ground half a step lighter and its colour fields a little softer; dark unchanged.

The open items, in the order of docs/design/audit-2026-11-27-v46-screens.md. First, the Needs-you tab.

Shown live: https://claude.ai/artifact/Em83dGzLKTf7wJb3EahmEs (docs/design/mockups/options-r9-needs/): v47's Needs-you tab as it is (an older sheet for the first waiting thing only), light and dark; then A, one list: Waiting on you (home's rows), Sent, being recorded, Kicked back, one line for what is with the AI team, and Answered (last 24 hours open, older folded) in words, recommended; B, A with an In order / By project switch; C, the board's three lanes (Yours, With the team, Done); and sheets for the other kinds of ask: a question, a pull request to merge, a deploy to approve, and Start the next session (examples). The answered rows are real rulings from the mockup's days (13 and 14 November), not rounds 8 and 9, to keep the mockup's clock. Found on the way: since v45 (v43's priority list), coming back from a project page to home loses home's priority list (it falls back to the older grouped cards); to be fixed in the next layer. To be asked.

A comment on the Needs-you options page (https://claude.ai/artifact/Em83dGzLKTf7wJb3EahmEs, thread b9563f4d), on the pull-request sheet, sent to Claude:
3. "I like the earlier option you recommended. For this one, can you find a way to incorporate the actual checks instead of just “checks passed”"

Read by the Chief of Staff as: the Needs-you tab is option A (one list: waiting, being recorded, kicked back, with the AI team, answered), as recommended. On the sheet for a pull request to merge, the single line "Its checks passed" becomes the actual checks: each one named, with its result. How they are shown is drawn as options first, starting from the sheet as it is.

Shown live: https://claude.ai/artifact/8HLnfTGGtUbkAA1rZAnRP2 (docs/design/mockups/options-r9-pr-checks/): the pull-request sheet as it is ("Its checks passed"), then A, every check named in two groups, the automatic checks (the pull request's form, the rules, the build and tests, the signal to the desk; each with its result, time and code, tapping through to its run) and the AI reviews (each verdict with one line from its record), running or yours first, recommended; B, two summary lines unfolding into A's rows, the rules unfolding again into all 47 in plain words; C, the checks as a story in time order from the push to ready for you. Found in the records: the leak scan does not run on pull requests; the rules number 47; a change to the rules needs the owner's own verdict, so its rules check shows "46 of 47 passed, the last is yours". To be asked, with whether that last line should show.

Asked in chat: "1. A, B or C? 2. The last rule. Should "the last is yours" show, or fold into the Merge answer? ..."
4. "A and no"

Read by the Chief of Staff as: the pull-request sheet shows every check named, in two groups, option A. The rule that waits on the owner's own verdict does not show as a check waiting on the owner: the rules show as passed, and the Merge answer says that merging gives the owner's own say the rules ask for.

To be built, library first, then mockup v48 as a layer over v47: the Needs-you tab, option A (answer 3); the four sheets for the other kinds of ask, with the pull request's checks as option A (answers 3 and 4); and the fault found on the way (home's priority list lost on coming back from a project).

Carried out: the library first (version 63: NeedsTab, AskSheets and CheckList, new; notes on TabBar, PriorityList and KindSheet; the index's change note with it), then mockup v48 (https://claude.ai/artifact/3wzVaea9sUUou2dUZHii3X; docs/design/mockups/build-v48/), a layer over v47: the Needs-you tab as one list, option A, its badge counting only what home counts (2), with the four other kinds of ask in a section of their own marked as examples; a sheet for each of them; the pull request's checks named in two groups, option A, the rules shown as passed and the Merge answer saying merging gives the owner's own say; and home's priority list kept on coming back from a project (a fault since v45: a renamed row title stopped the list rebuilding). Found on the way: in the real records the owner's-verdict rule is met only after a merge, so the desk would read it as met by the merge (a records item).

The second screen the desk lacks: a gate open for the owner's ruling, and a reader for any record.

Shown live: https://claude.ai/artifact/8fUthnqJ5W9CevK6PKzBit (docs/design/mockups/options-r9-gate/): v48's gate sheet as it is (passed, no links) and a Records line as plain text; then, for the open gate (the timeline's Design gate as it stood on 13 November, after case 2; the open state an example), A, a sheet: the ask, the case's opening with Read the whole case, what the Critic says, the user representative (not needed: the owner is the user), each choice with what follows, Kill marked "Can't be undone", records as rows, recommended; B, a full page with the choices at the foot; C, a short sheet with the ask, the choices and one row per piece of evidence; with the gate row "Yours · open" in the list and first on home with its four choices. For the reader, A, one plain page for any record, its opening paragraph first, Open on GitHub at the foot, back to where it came from, recommended; B, a sheet stacked over the sheet. Found in the records: the owner answered "Linked" to "The gate document: shown inside the desk too, or only linked on GitHub?" (decisions/questions/P-001-design-lab-open.md, answer 9); both readers show records inside the desk, so this is put to the owner. To be asked, with whether Kill is rightly "Can't be undone" and whether home's gate row carries the four choices.

Asked in chat: "1. The open gate: A, B or C? 2. The reader: A or B? 3. Reading records inside the desk ... Do you want that now, or should records stay links only? 4. Kill is marked "Can't be undone" ... Is that right? 5. Home's gate row carries the four choices as buttons ... Keep that on home?"
5. "I approve all of your recommendations"

Read by the Chief of Staff as: 1, the open gate as option A (a sheet); 2, the reader as option A (one plain page, opening paragraph first, Open on GitHub, back); 3, records are read inside the desk, with GitHub one tap away, which sets aside P-001-design-lab-open answer 9 ("Linked") for the timeline design; 4, Kill is marked "Can't be undone"; 5, home's gate row carries the four choices as buttons. Said in the reply, for the owner to correct.

The third screen the desk lacks: a project with no plan, and the empty and can't-read states.

Shown live: https://claude.ai/artifact/2XTq9U7PYPJ5xyR7csEp1h (docs/design/mockups/options-r9-states/): a quiet project as v48 opens it (an older layout, "undefined" on every row: v30's layer reuses the name of the table of state words); then A, the same page as a planned project (top row with "No phases yet", the map card with a summary line and a branch map of main and its recent branches, a plain list of what happened, oldest first, with real state words), recommended; B, the summary line and the list only, no map; C, A with an empty plan block at the top. And one way each: home with nothing waiting; a project being read ("Checking…"); a project the desk cannot read ("Can't read since 9:14 am", Try again, Open on GitHub) on its page and on home; the first open, with no "new since you last looked" marks. Found in the records: none of the three quiet projects has a status file with a phase (Model-Lab's records show plans of its own, P-002). To be asked.

Carried out: the library first (version 64: GateOpen and RecordReader, new; notes on GateRow, KindSheet, NeedsTab and PriorityList; the index's change note with it), then mockup v49 (https://claude.ai/artifact/EZ97rpmD1ufjTEP6jt6nnJ; docs/design/mockups/build-v49/), a layer over v48: the open gate as a sheet, option A, shown as "Yours · open" in the list and first on home with its four choices (the open state an example; home, the badge and the tab say 3); one plain reader for any record, option A, opened from every Records row (nine records carry their real text; any other opens a short reader titled from its file).

Asked in chat: "1. A, B or C for a project with no plan? I recommend A, the same page as every other project. 2. Are the four states right as drawn? ... 3. Should the desk read the plans inside each project's repository?"
6. "I agree, only caveat is the branch map you drew up looks very different than the others"

Read by the Chief of Staff as: 1, a project with no plan is option A, the same page as every other project; 2, the four states as drawn (nothing waiting, checking, can't read, the first open); 3, the desk should read the plans inside each project's own repository (for Model-Lab, its P-002 records), a records item for the building session, added to the records request; until then the mockup keeps "No plan yet". The caveat: the branch map drawn for a project with no plan must look like the others: the same BranchMap drawing (lanes, stations, labels, card) as a planned project's map, with main and its recent branches and no phase or milestone lanes. Said in the reply, for the owner to correct.

Carried out: the library first (version 65: ProjectStates, new; notes on BranchMap, MapCard, ProjectSummary, PriorityList and DeskHome; the index's change note with it), then mockup v50 (https://claude.ai/artifact/JcbihG5gjpDtvXwNVmYCVD; docs/design/mockups/build-v50/), a layer over v49: operating model, Model-Lab and portfolio open the same page as The timeline, option A, their maps drawn by the mockup's own branch-map renderer from their real merges (no phase lanes, the phase pill "No phases yet", the list oldest first with Now at its end); the four states under More's "Mockup only" (Nothing waiting, Checking, Can't read, First open); the "undefined" state words fixed at their source (v30's `SL` renamed). Left for the owner: Model-Lab's and portfolio's records hold merges only, so each branch rises and drops back at every merge and their maps look busier than The timeline's.

Asked in chat, after v50: whether Model-Lab's busier map is acceptable for now, and whether Plan is one page across all projects or each project's own. Not yet answered. Instead, from a screenshot of v50's home on the owner's phone (the priority list, rows 1 to 3):
7. "Before we move forward, can you take a look at the descriptions here. I don't exactly know how to describe it, but the commentary, implications etc.... don't really read how I want them to. 

What I want is the broader implications of the steps within the projects.. 

On the first one, yes technically it holds up the design phase but that much is obvious if I don't approve the gate. 

What it doesn't really show or say is what approving it really yields?"

Read by the Chief of Staff as: each row's "why" line (today "Holds up the Design phase · the case and the Critic say proceed"; "Holds up the Discovery phase"; "Holds up 3 milestones") says only what waiting blocks, which is obvious. It should say what the owner's answer brings about: what approving (or each choice) yields for the project and the bigger picture. To be drawn as options, the rows as they are first.

Shown live: https://claude.ai/artifact/DrB5vkCyHfWWi6y1qhnsLm (docs/design/mockups/options-r9-yields/): v50's home list as it is; then A, the why line becomes one sentence of what the recommended choice brings ("Proceed starts Design: the records are tested to show they can carry the timeline (M6), and its plan comes back to you at the Build gate"), the old "holds up" words beneath in small grey, recommended; B, every choice with its outcome in one line each; C, two lines, "What this unlocks" and "Toward" (the project's goal). The same words on the gate sheet, the cards, the wait sheet and the Needs-you tab. Every sentence taken from the records (the gate case, the cards, the milestones), none an example. Found: no record holds what an answer brings in the project's terms; the widget brief's failure reasons are not on main. To be asked.

Asked in chat, nothing built ("Still not quite there, here don't go and build anything, first let's just walk through it. If I approve the design gate what does that mean to you?"; then "Okay but what idea? What is it that we have validated is worth designing? How did we validate it? What does that mean we're going to do next? And what direction does that mean the project is heading towards?"). The Chief of Staff answered each from docs/projects/P-005.md and docs/gates/P-005/design-gate-2-case.md: the idea; what Discovery established and what it left to Design (E1, E2); what Design does next; where the project heads (M7 to M10).
8. "All of these are spot on, 4 should also show where things are heading towards from a big picture perspective as well - just a simple statement "research showed x,y,z - building seems like it will proceed as planned" 

Or in some cases "data indicated you can't draw the conclusion you were looking to test, so we are going to re-examine our hypothesis" 

What I'm trying to solve with all of this is to open the black box that is all of my AI subagents. 

I don't know enough about the technical coding to make the decisions on that, but what I can comment on is what we are actually moving towards delivering - the concept, idea, strategy, mechanics, etc...."

Read by the Chief of Staff as: every step that reaches the owner should say, in plain words, the idea it serves, what has been established and what has not, what happens next, and where the project is heading, with a one-line outlook on the evidence so far ("research showed x, y, z; the build looks set to go as planned", or "the data can't support the conclusion we set out to test, so the hypothesis is being re-examined"). The aim is to open the black box of the AI team: the owner judges the concept, idea, strategy and mechanics, not the code. Walked through in chat before anything is drawn.

Asked in chat, nothing built: nine more kinds of event walked through the same four parts (research back, an experiment that did not settle its question, a plan rejected, a pull request to merge, a deploy, a question, a milestone reached, routine commits rolled up, a session's handover), with a three-way outlook (on plan, plan adjusted, rethinking).
9. "3 - the third check failed on the wording not the idea - I want to know what that wording that failed, and what we would propose changing it to. 

Other than that, I like it"

Read by the Chief of Staff as: the walk-through and the three-way outlook are accepted; where a step failed on its wording, the owner wants the wording that failed and the wording proposed in its place, in plain words. Answered in chat from reviews/S-011/plan.md, specs/S-011.md and specs/S-012.md (on item/P-005) and decisions/P-005/stop-5-notes.md.

Asked in chat: "Shall I now draw the options page for where this lives, short on home and the full four parts one tap in, with failed and proposed wording side by side wherever a step failed on its words?"
10. "Yeah I'm not worried about what was previously built, this is an example for me to work off of. 

This is the type of output I'm after across the board. 

Now can you take every event, make a map of what the cards might read like so I can begin to see what everyone would look like? Then have a fable 5.2 model review them, and see if we have any gaps. 

Not every card needs to be the same, if something isn't relevant it doesn't need to be recorded for the sake of recording. I just want to make sure every card has the full version of the "black box decoded" in plain English enough to really understand what's happening across any type of project"

Read by the Chief of Staff as: the stop-card walk-through (failed wording, proposed wording, loose ends, outlook) is the kind of output wanted for every event. Next: a map of every kind of event the desk shows, with what its card would read like, in plain words, each carrying only the parts that apply, across any type of project; then a review of the map for gaps by a separate reviewer on the model the owner named; gaps reported back. The real records behind the example are not the point.

Shown live: https://claude.ai/artifact/8TzLB8MSo32N172Lnm3ixD (docs/design/cards/): 72 kinds in 12 families, each with its home form and its full form, 61 examples from records and 19 marked EXAMPLE; then the gap review, recorded verbatim in docs/design/cards/REVIEW-gaps.md. Asked in chat: whether to fix everything the review found; add three optional parts (how sure and what would change it, what was challenged or tried, what it took); widen the outlooks to five (on plan, plan adjusted, rethinking, ended, can't say yet) with lateness and process faults as a separate mark and no outlook on small cards; and whether rethinking stays soft red or turns neutral.
11. "Yes proceed"

Read by the Chief of Staff as: all three approved. The colour of rethinking was not answered: the next version shows both in its legend for the owner to choose.

Carried out (answer 11): the card map revised (docs/design/cards/, version 2 of https://claude.ai/artifact/8TzLB8MSo32N172Lnm3ixD): every gap-review finding checked against the records (none found wrong) and applied; 98 kinds in 13 families, 108 examples (69 real, 1 a real point with example wording, 38 EXAMPLE); the three optional parts filled only from records; five outlooks (On plan, Plan adjusted, Rethinking, Ended, Can't say yet) with Late, Process fault and Steps waived as separate marks; no outlook on short cards; plain words first; a glossary the page's builder enforces. Rethinking drawn neutral, with soft red beside it in the legend for the owner to choose. The map's README lists what changed finding by finding.

Asked in chat, after version 2 of the card map: which colour for Rethinking (neutral grey or soft red), and whether to add the missing records to the request for the building session as items 21 onward.
12. "Yes perfect, please record it for the building session and additionally begin building the full mockup"

Read by the Chief of Staff as: the card map is approved; its record gaps go to docs/design/requests/2026-11-26-timeline-records.md as items 21 onward; the mockup is now built with these cards throughout (the library first, then the next version as a layer over v50). The colour of Rethinking is not answered; it stays neutral, as drawn, until the owner says otherwise.

Carried out (answer 12): the record gaps added to docs/design/requests/2026-11-26-timeline-records.md as items 21 to 30; the library first (version 66: DecodedCard, OutlookMark, ShortCard and RolledUp, new; notes on PriorityList, KindSheet, GateOpen, WaitSheet, NeedsTab, AskSheets, CheckList, ProjectSummary, KindRows, EventWeight and ProjectStates; the index's change note with it), then mockup v51 (https://claude.ai/artifact/GHd8XSybK9tbyAjJNi9dU8; docs/design/mockups/build-v51/), a layer over v50: every card decoded in plain words from the card map, kept to the mockup's clock; Rethinking stays neutral and appears only in the library, since no mockup event reads it. Left open for the owner: the list's older plain titles say "check of the plan" where the glossary says "spec review"; the parts' order on a card (the drawn cards put the wording and what was challenged before the choices); home's row 1 is about three lines taller.

Asked in chat, after v51: three small choices: the list's older titles' "check of the plan" against the glossary's "spec review"; the order of a card's parts (the wording and what was challenged before the choices, or the choices second); home's row 1 about three lines taller.
13. "Go with your reccomendation on those"

Read by the Chief of Staff as its recommendations: 1, the glossary wins, one name for one thing: "spec review" everywhere the owner reads it; 2, the parts keep the order as drawn (understand, then choose), since home's row already puts the choices first; 3, the taller row stays, since the yield line is what answer 7 asked for.

Carried out (answer 13): the library first (version 67: notes on PlainTitle, Glossary, KindRows and ProjectSummary; the index's change note with it), then mockup v52 (https://claude.ai/artifact/EUdt9L8nyT5o7gRYbQu8A6; docs/design/mockups/build-v52/), a layer over v51: the words on screen say spec review, the reviewer and spec stopped, as the glossary does (the records' keys keep their own words); the parts' order and home's taller first row kept.

Asked in chat, after v52: "should Plan be one page across all your projects, or each project's own plan page?" (the fourth screen of docs/design/audit-2026-11-27-v46-screens.md); and whether Model-Lab's busier map is fine for now.
14. "Project specific plans"

Read by the Chief of Staff as: the Plan tab shows each project's own plan, not one page across projects. To be drawn as options, the Plan tab as it is first. The map question is not answered and stays open.

Shown live: https://claude.ai/artifact/KCWkg3wo94qj4nCfNkCGTQ (docs/design/mockups/options-r9-plan/): v52's Plan tab as it is (greyed on home, lit but dead on a project's page); then, for The timeline, the widget and Model-Lab (no plan yet): A, what's ahead as a list (where the project stands with its outlook; each phase top down, each milestone a short card with what it delivers, done when, "No estimate yet" and its outlook where something has happened; gates between the phases, your next one in blue; Not milestones yet; Change the order), recommended; B, the project's decoded card first, then a shorter list; C, a phase strip with one phase's list under it. Every option keeps the P-001 rulings on estimates (an expectation, never a deadline), the owner's order, Not milestones yet and the Chief of Staff as estimator; all set aside "across projects" (P-001-spend-and-planning, question 2) by answer 14. Found: no estimate is on record for the timeline's or the widget's milestones; going home by the Desk tab from a project's page loses home's priority list (a v52 fault, to fix in the next layer). To be asked.

Asked in chat: "Which do you want: A, B or C? Is there anything you'd change on the milestone cards?"
15. "I'm torn on this slightly, generally speaking I feel like the plan shouldn't be a completely separate tab. I feel like it should be the intersection of completed, in progress and future work."

Read by the Chief of Staff as: not A, B or C as drawn. The plan is not a place of its own but one continuous view of a project's work: what is done, what is in progress and what is ahead, on the project's own page; the timeline carries on past Now into the planned milestones and gates. Talked through in chat before anything is drawn.

Talked through in chat: the project's page carries on past Now into "Ahead" (the rest of the current milestone, the next gate that is yours, each milestone to come in the owner's order with what it delivers, done when, a rough finish as an expectation and an outlook, the later phases, Not milestones yet), the map carrying on to the right with the planned milestones as v34's dashed rings, the summary line covering done, now and next; the Plan tab then removed (recommended) or turned into a jump to Ahead. Asked: "Is that the intersection you mean?"
16. "Yeah that's exactly what I mean"

Read by the Chief of Staff as: the plan is the project page's Ahead, below Now, and the map's right-hand side; to be drawn as options, the page as it is first, for The timeline, the widget and a project with no plan. Whether the Plan tab is removed or becomes a jump to Ahead is not answered: both are drawn.

Shown live: https://claude.ai/artifact/4NKTz7CubxV5zC8EfsVikQ (docs/design/mockups/options-r9-ahead/): v52's page as it is (it already lists Build's milestones below Now as "Not started", with no mark where the past ends, and since v44 the list reads newest first inside each sprint, a fault); then A, Ahead as a section below Now (a plain "Ahead" divider, the rest of the current milestone, your next gate in blue, each milestone to come with what it delivers, done when and "No estimate yet", the later phases, Not milestones yet, Change the order and the ask), the map switching past the divider to the plan ahead on v34's dashed rings, recommended; B, Ahead folded to one line per phase; for The timeline, the widget and Model-Lab; the Plan tab removed (recommended) or a jump to Ahead. The map card's line: "Design · spec stopped · next: the Build gate" ("the records" dropped to fit at 393). Fixed in the options' layer, for the next mockup: home's list lost on coming back from a project (v52's renamed title broke v41's lookup) and the list's order (oldest first again). To be asked.

Asked in chat: "So: A or B, and should the tab be removed or become a jump?" (recommended: A, the tab removed).
17. "I agree with your recommendations"

Read by the Chief of Staff as: option A of options-r9-ahead (Ahead as a section below Now, the map carrying on into the plan ahead), and the Plan tab removed (Desk, Needs you and the round Now button). The two fixes found on the way go into the same layer: home's list kept on coming back from a project, and the list oldest first again.

Carried out (answers 14 to 17): the library first (version 68: AheadSection, PlanAheadMap and AheadSheets, new; TabBar without the Plan tab; notes on MapCard, ProjectSummary, BranchMap, MilestoneMap, FixedCentre, ReadingOrder, RoundButton, TopPills, NeedsTab, DeskHome and PriorityList; the index's change note with it), then mockup v53 (https://claude.ai/artifact/R1PPdZBtjJ7LrkTa7799CS; docs/design/mockups/build-v53/), a layer over v52: option A, the Plan tab removed, and the fixes found on the options page (home's list on coming back, the list's order, the planned map's faint names). Ahead's line says no rough finish is estimated yet, since none is on record. Left open: the phase pill keeps saying Design while Ahead's Build section is in view; the map's filter button stays while the map shows the plan ahead.

Asked in chat, after v53: "What is your recommendation" (the owner's question), answered: sessions and handovers live inside each project, not a tab and not a Team screen (each session an item on the project's timeline, its start saying what it set out to do and its end a handover card; the "At work now" row opening the project's sessions, newest first, with Handover needed and why; "Start the next session" in Needs you), which for the timeline design sets aside P-001-cos-sessions-on-desk ("A. Team screen only (Recommended)", 17 October), asked to be confirmed; the phase pill keeps the current phase; the map's filter button hidden while the map shows the plan ahead.
18. "I agree with your recommendations"

Read by the Chief of Staff as: all three. For the timeline design, sessions live inside each project, setting aside P-001-cos-sessions-on-desk's "Team screen only" (the timeline has no Team screen). The pill stays; the filter button hides on the plan ahead (next layer). Sessions to be drawn as options, as they are first.

Shown live: https://claude.ai/artifact/LKKn3YcKoCVHXH1buqsxPv (docs/design/mockups/options-r9-sessions/): v53's sessions as they are (one session named at work where the records show two; no handover as a session's end; the operating model with no session marks); then A, each session an item on the project's list (its start: what it set out to do and the handover it started from; its end: a handover card with its outlook, got done, you ruled, still open, next starts with, it took, opening the whole handover in the reader and the session in Claude), At work now opening the project's sessions newest first, recommended; B, lighter, the tags as now and the handover cards inside the session list. The sessions, times, helpers, tokens and handoffs of 12 to 14 November are real; plain names, the handover flag and the Model-Lab handover in Needs you are examples; context use reads "not recorded". No handover truly needs the owner at the mockup's clock, so the counts stay. With it, answer 18's two small rulings (the pill unchanged; the filter button hidden on the plan ahead). Found: one session worked in two repositories; a session handed on part of its work and carried on (part 11); its helper lines are missing. To be asked.

Asked in chat: "A or B?"
19. "A"

Read by the Chief of Staff as: option A of options-r9-sessions: each session an item on the project's list, its start and its handover card; At work now opening the project's sessions newest first; the two small rulings of answer 18 in the same layer.

Carried out (answers 18 and 19): the library first (version 69: SessionItem and SessionList, new; notes on AtWork, SessionLink, SessionName, HandoverFlag, AskSheets, MapFilter, KindRows, RecordReader, TopPills, MapCard and ProjectStates; the index's change note with it), then mockup v54 (https://claude.ai/artifact/4k4qtRhWvnV5ZiaZA8KLDr; docs/design/mockups/build-v54/), a layer over v53: option A. The timeline's list carries four session starts and three handover cards among their sprints' events (the session behind parts 7 and 8 only in the session list, its sprint having no rows); At work now opens the project's sessions newest first; the operating model has its two sessions' starts and handovers and an "At work now · no AI session here" row; "Start the next session" stays an example counted nowhere, its sheet with the handover's parts; the pill unchanged; the filter button hidden while the map shows the plan ahead. Counts unchanged. Fixed on the way: with reduced motion, On this page could leave a start in an unopened sprint off screen; v44's one-clock pass read "10:00" without am or pm as UTC. Left open: the operating model's page opens with the map's window on no station until the first scroll (its first item is now a session start); some older library previews (SessionName and HandoverFlag in dark, AtWork's small grey text in light) measure below 4.5:1, from earlier rounds.
