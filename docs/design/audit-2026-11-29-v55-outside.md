*By the Design reviewer, at the owner's ruling on the workflows plan (decisions/questions/P-005-workflows-plan.md): an outside review of mockup v55 (docs/design/mockups/timeline-v55-craft.html) end to end, before the design is frozen as the build's reference. No verdict was asked for. Recorded verbatim by the Chief of Staff, session session_01QBwHGJBs25ZroWPVSoXVyx; its screenshots stayed outside the repository (the blockers' pictures are on the review page, https://claude.ai/artifact/DS2Qb7kVP4dvJhwXntEedS). The Chief of Staff opened the screenshots of B1, B2, B4, B6 and B8 and saw what they report.*

**Outside design review of mockup v55 (timeline-v55-craft.html), before the freeze. No verdict given, as asked.**

**1) In plain English**

Eight things should be fixed before v55 is frozen as the build's reference.

- **The Design gate is told two ways.** It is shown as open and waiting on the owner (home's first row, the Needs-you list, the project's list). Five other screens say the owner already ruled "proceed" on 13 November. Those screens are the Answered list (on the same Needs-you page), About this project, the Context view, the map's own line ("next: the Build gate") and the phase menu, which marks two gates as "next". Its waiting time also reads "1 h 12 min" on home but "since 13 Nov" in the list, and every count of what waits is built on it.
- **The "new since you looked" count disagrees.** The Design phase says 9 new; the bell and home say 7.
- **The Words sheet contradicts the card map.** v55 claims it is in the card map's words. It defines "strike" and "checks" differently from the card map, and its stop card definition contradicts the stop sheet itself.
- **One name per thing is still broken across many screens.** A spec is called a "plan" ("Start a fresh plan"). One session has three names. Roles appear that the glossary does not have (readiness reviewer, Definer, the orchestrator).
- **The waiting and unreadable states tell the owner "nothing for you" when the desk cannot know.** While a project is being checked, home still says nothing waits in it. An unreadable project's own page still reads "nothing for you", and its About sheet says both "Nothing waits on you" and "Unknown".
- **Two states were not updated for v55's bell and Needs-you tab.** With "Nothing waiting", the Needs-you tab still says 3 things wait, over an empty list. On "First open", the bell still reports 8 things since a last look that, by home's own welcome, never happened.
- **The magnifier is still a dead control.** It opens a field, but typing does nothing and no results screen is drawn.
- **The widget project's map has controls and text on top of each other.** The filter button covers the "now" point, the chip covers the fold handle, and a label is struck through by the main line.

Everything else is wrong-but-buildable or polish. There were no console errors on any screen, in light or dark. Nothing scrolls sideways at 360. All five projects open on the same page, and no "undefined" appears anywhere.

All screenshots are in /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/ (Playwright and Chromium, 393×852, scale 2, light and dark). The rest are listed in section 6.

**2) BLOCKERS**

**B1. The Design gate is both open and already ruled, and the counts depend on it.**
- **Where:**
  - Home > row 1.
  - Needs you > Waiting row 1, and Answered > Earlier.
  - The timeline > list > Design gate row.
  - About this project.
  - The Context view (hold the round button).
  - The map card's line.
  - The phase pill's menu.
  - Ahead > Build gate.
- **Seen:**
  - Home and Needs you: "A gate is open for your ruling … waiting 1 h 12 min".
  - The list: "Yours · open … waiting since 13 Nov".
  - The same Needs-you page, under Answered > Earlier: "You chose 'Proceed': the timeline work went from Discovery into Design · 13 Nov, 10:10 am".
  - About this project: "your proceed at the Design gate on 13 November".
  - The Context view: "Design gate you said proceed · 13 Nov, 10:10 am".
  - The map card: "next: the Build gate"; Ahead: "Build gate · Your next gate".
  - The phase menu: "Design gate · yours, next" and "Build gate · yours, next".
  - The gate sheet itself: "drawn open as it stood 13 Nov, before you said proceed".
  - A wait that began at 8:49 am on 13 Nov cannot be 1 h 12 min at 11:25 am on 14 Nov.
- **Why it blocks:** One screen contradicts others, and the counts (3 on home, the badge and the tab; 2 on the pill) include a thing the same page lists as answered. A builder cannot tell which is true.
- **Where it lives:** Example data, but the design's counts depend on it.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/01-home-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B1-gate-row-open-since-13nov.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B1-needs-answered-proceed-13nov.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i11-1.png (About)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/97-context-view.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i03-1.png (phase menu)
- **Smallest fix:** Move the open gate into "Other kinds of ask · examples", which counts nowhere, and set the counts to 2 (home, badge, tab) and 1 (pill). The alternative is to keep it counted and make it consistent: wait "since 13 Nov, 8:49 am"; hide the Proceed row in Answered, the Context-view "you said proceed", and About's "your proceed" line; make the Design gate, not the Build gate, "next".

**B2. "New since you looked" counts disagree.**
- **Where:** The timeline > the Design phase heading; the bell; home's project tile.
- **Seen:** The Design phase reads "9 new since you looked", cut to "9 new sin…" at 393. The bell reads "The timeline · 7 new" and home reads "7 new since you looked". v55 says home's count now comes from the bell's.
- **Why it blocks:** Two screens contradict each other on the count v55 was built to unify, and the phase heading's words are also clipped.
- **Where it lives:** The design, in how the count is wired; the numbers themselves are example data.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B2-design-phase-9-new.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/10-bell-light-1.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/01-home-light-full.png
- **Smallest fix:** Read the phase heading's count from the bell's entries (7), and keep the part after " · " on one line or drop it under 400.

**B3. The Words sheet contradicts the card map and the mockup's own sheets.**
- **Where:** More > Words, and "?" on home (the same sheet).
- **Seen:**
  - **Strike:** "A stop counted against the project. What it costs is not recorded yet." The card map says: a mark in the team's track record that the spec writer's work was at fault; re-specify gives one, criteria-wrong and checks-wrong don't. The stop sheet's own body agrees with the card map, but its choice label says "counted against the project".
  - **Criteria, checks:** "The tests that prove a milestone is reached." The card map keeps tests and automatic checks apart as two different things.
  - **Stop card:** "after three failed spec reviews". The stop sheet says "after three failed rounds of a check", and the card map also has the session-budget stop.
  - **Missing roles:** "Who does the work" leaves out the builder, the test writer, the Researcher, the Source checker and the user stand-in. The builder and the user stand-in are named on screen.
- **Why it blocks:** It contradicts the card map, which v55 claims to follow ("the glossary in the spec words … library version 70"), and the decoded lines it explains would read wrong.
- **Where it lives:** The design.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/17-words-light-1.png to -5.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-00-3.png (stop sheet choices)
- **Smallest fix:** Copy the card map's glossary entries for strike, tests, automatic checks, stop and "Who works" into the Words sheet. Relabel the second stop choice "…a strike: the spec writer's work at fault".

**B4. One name per thing is broken on screen (card map glossary; the v52 claim).**
- **Where and what:**
  - **A spec called a plan:**
    - The stop card's choices read "Start a fresh plan" and "Start a fresh plan, counted against the project" (in the sheet and on the 6:07 am decision row).
    - The records title "The plan for the records work failed its third spec review" appears in the stop sheet, the M6 sheet and the reader.
    - About says "Work stopped: the plan failed its third spec review".
    - Answered: "a new spec replaces the first plan".
    - The sprints and map lanes are named "First plan / Second plan for the records work".
  - **One session, three names:** "Following the second spec through its reviews" (At work, sessions sheet), "Spec reviews" (session tag, home tile), and "Following the second plan through its checks" (Needs you > With the AI team).
  - **Roles not in the glossary:**
    - "by the readiness reviewer" (widget list), though the same event's sheet says "The Critic returned a fail".
    - "Definer pack" (Answered).
    - "Merged by the orchestrator" (operating model list).
    - "The gate Critic" (gate sheet).
- **Why it blocks:** It contradicts the card map, and the build would copy the labels.
- **Where it lives:** The design for the choice labels, row wording and role names; example data for the sprint names and session names.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-00-3.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B4-with-ai-team-plan-checks.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B4-needs-answered-criteria-wrong-definer.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/41-widget-light-scroll00.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/57-session-tag-bubble.png
- **Smallest fix:**
  - Choice labels to "Start a fresh spec" and "Start a fresh spec, as a strike".
  - Row titles to "spec"; sprint names to "First spec / Second spec".
  - One session name everywhere.
  - Roles: "the Critic", "the spec writer's pack", "the scheduler".

**B5. Checking and Can't-read still say "nothing waits" (checklist 4; library ProjectStates).**
- **Where:**
  - Home in the Checking state: the quiet line.
  - Model-Lab in the Can't-read state: the map card's line and About.
- **Seen:**
  - Checking: home still reads "Nothing waits on you in operating model, Model-Lab, portfolio" while portfolio is being checked.
  - Can't read: Model-Lab's own line, with a red dot, reads "77 merged · nothing for you · no plan yet". The library says it reads "Can't read since 9:14 am · tap for what to do".
  - Model-Lab's About sheet says "NEXT: Nothing waits on you" and, lower down, "What waits on you: Unknown while the desk can't read it".
- **Why it blocks:** The state says quiet while the project is unread, and contradicts the library.
- **Where it lives:** The design.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-checking-light-full.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/71-cantread-modellab-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/72-cantread-about-light.png
- **Smallest fix:** Set the line's words per ProjectStates. In About, Next should read "Unknown while the desk can't read it". On home, take portfolio out of the "nothing waits" line while it is being checked ("Checking portfolio…").

**B6. The Nothing-waiting and First-open states were not updated for v55's bell and Needs-you tab (library BellSheet vs ProjectStates).**
- **Seen:**
  - **Nothing waiting:** The Needs-you tab still reads "3 things wait on you", with "WAITING ON YOU 3" over an empty list, and the pill still reads "The timeline 2".
  - **The bell in Nothing waiting:** The dot is removed, under ProjectStates' v50 rule, while the bell's label still says "New since you last looked: 8". BellSheet (v55) says the dot means new since you looked and nothing else.
  - **First open:** The bell still says "8 things happened … since 13 Nov, 11:00 pm, when you last looked", and the Design phase still shows "9 new since you looked". Home says there is no last look yet, and ProjectStates says no new marks on a first open.
- **Why it blocks:** The screens contradict each other, the library contradicts itself, and the bell's first-open state is not drawn.
- **Where it lives:** The design.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/75-nothingwaiting-needs-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/74-nothingwaiting-home-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/99-firstopen-bell.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/99-firstopen-timeline.png
- **Smallest fix:**
  - The Needs-you tab and the pill follow the state (0 and nothing).
  - Keep the bell's dot under BellSheet's rule and amend ProjectStates' note.
  - Draw the bell's first-open state ("Nothing to compare yet: this is your first look") and drop the phase's new count on a first open.

**B7. Search is a dead control.**
- **Where:** Home > magnifier.
- **Seen:** The field opens (17 px). Typing "widget" and pressing Enter change nothing, and no results state is drawn.
- **Why it blocks:** A visible control does nothing, and the build would have to invent its results screen.
- **Where it lives:** The design.
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/61-search-typed-widget.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/61-search-enter.png
- **Smallest fix:** Draw one results state (grouped: waiting, projects, events, rulings) and one "no matches" state, or take the magnifier out of the frozen reference.

**B8. Overlapping controls and text on the widget project's map.**
- **Where:** Home-screen widget > map card.
- **Seen:**
  - The "now" station (the readiness card) sits under the filter button, and its label "Readi…card" is hidden behind it.
  - The "1.8 A brief ready to rule on ×" chip sits on the fold handle and the gate flag.
  - "Readiness check failed,…" is struck through by main's lane line.
  - The Design-gate line has no caption.
  - Same in dark.
- **Why it blocks:** The text overlaps and is clipped, and the build would copy the layout.
- **Where it lives:** The design (the layout rule).
- **Screenshots:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/42-widget-map-crop-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/41-widget-light-scroll00.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-widget-dark-top.png
- **Smallest fix:**
  - Keep the filter button's corner out of the stations' area, as The timeline's map does.
  - Put the chip on its own row, clear of the handle.
  - Place the window's labels above or below main's lane, not on it.
  - Caption the gate line.

**3) MAJOR**

1. **Typeface: a ruling conflict for the owner, not for me to settle.**
   - The mockup sets the system font stack (-apple-system / SF Pro). The library says "the system font only".
   - The standing desk ruling P-001-redesign-type.md says IBM Plex Sans with Plex Mono for references and times.
   - In the design. Put to the owner before the build picks a font.
2. **The notifications switch shows the phone's ask again after "Don't Allow".** A phone does not ask again once refused. After Allow and then off, it says "Your phone asks first" again. In the design.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/14-more-notif-ask-light.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/15-more-notif-dont-light.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/16-more-notif-allow-light.png
3. **"Can't be undone" is missing on the card (checklist B34).**
   - Home row 1's Kill button carries no "Can't be undone" until tapped.
   - The readiness card's "Stop this project" is not marked, though the card map's glossary says closing can't be undone. The card map's own example omits it too.
   - In the design.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/01-home-light-top.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-home-light-06-1.png
4. **The Discovery strip draws 1.5, which is not reached, in the "ok" green.** All four segments are class "b ok". The phase reads "done" with "3 of 8 reached", and the phase menu says 38%. In the design (the strip colour rule).
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/41-timeline-light-scroll00.png
5. **The Late and Stopped feed banners do not fit the 11:25 clock.**
   - Late: "last read 6 minutes ago … so this is from 9:14 am".
   - Stopped: "Stopped since 9:07 am … 13 minutes".
   - Waits keep counting to 11:25 regardless.
   - Example data.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-latefeed-light.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-stoppedfeed-light.png
6. **The three no-plan pages differ.**
   - Model-Lab has an Ahead section ("No plan on record yet", "Ask for its plan to be shown here"); operating model and portfolio have none.
   - Model-Lab's line runs in a different order ("77 merged · nothing for you · no plan yet").
   - Model-Lab shows no sessions and no At-work row, though Usage counts 18 Model-Lab sessions and Needs you holds a Model-Lab handover.
   - Design plus example data.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-ml-light-top.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-om-light-top.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/41-ml-light-scroll02.png
7. **More > Usage disagrees with the operating model page.** Usage says "the session that worked there on 13 Nov records no helpers". The page shows two sessions there on 13 Nov, one with "7 helpers, about 450k tokens". Example data.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/13-more-light-1.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/41-om-light-scroll03.png
8. **Can't-read home: the briefing is not qualified.** It still reads "3 things need you, in 2 projects" while one project can't be read and may hold more (checklist 4, in spirit). In the design.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-cantread-light-full.png
9. **Answered rows lead with option keys, not plain answers.** Examples: "You chose 'criteria-wrong'", "Definer pack · A" (the plain-words rule, PlainTitle). In the design.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B4-needs-answered-criteria-wrong-definer.png

**4) MINOR**

1. **Glass sheets show page text through them.** The sheets are 66–70% opaque with blur, so ghost text shows behind sheet text ("3", "ign?"). The grab handle sits over scrolled content ("holds no reading.").
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/13-more-dark-3.png
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/10-bell-light-1.png
2. **Refresh keeps nothing.** A refresh drops an open sheet and the project page (P-001-trial-view-notes-1, note 14). This is a mockup limitation; the ruling still binds the build.
3. **The round button on home** shows at 35% opacity, labelled "Jump to Now", and does nothing.
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/62-home-roundbtn.png
4. **Ahead > Not milestones yet** reads "Nothing is on record as not yet a milestone", then lists one item (W1 to W3).
5. **The Ahead map** captions "Build gate · yours" but not the Launch gate, whose row says "Yours: going live".
6. **Merge before answers (example data).** "Answers … merged" at 8:46 am, but answered at 8:47 am.
7. **Nothing-waiting home (example data).** The widget reads "its brief is being reworked" next to "Nobody is working on this".
8. **Project names** are in lower case ("operating model", "portfolio") beside "Model-Lab".
9. **The session bubble's date** wraps to "14 / Nov".
   - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/57-session-tag-bubble.png
10. **The tab's label for screen readers** keeps "Needs you, 3 waiting" in the Nothing-waiting state.
11. **The widget pill** truncates to "Home-s…" at 393 (allowed by v45; barely readable).

**5) Inventory: what I walked, screen by screen**

**Home (light and dark, and with a 59-point top inset)**
- **Works:** the title band, the live label, "?" (Words), the bell (Since you last looked), More (Settings and usage).
- **Dead end:** the magnifier (placeholder).
- **Priority rows:**
  - **Works:** the three rows, "Read the case and rule", "Decide what's next", Show on timeline.
  - **Placeholder:** Proceed, Hold, Recycle and Kill (they show a "mockup sends nothing" note).
- **Projects:**
  - **Works:** the tiles, the quiet group (unfolds three), About this mockup.
- **Round button:** dead end on home.

**The bell**
- **Works:** the 8 entries (a tap lands on the event after about 2 seconds, from home or another project), "Needs you" (goes to the tab), Mark as seen (clears the dot, home's line and the phase's count), close, scrim, Escape.
- **Placeholder:** the alerts line ("not recorded yet").

**More**
- **Works:**
  - **Notifications:** the switch, the phone's ask, Allow and Don't Allow; flawed, see MAJOR 2.
  - **Usage:** works.
  - **Words:** works (the sheet's content is wrong, see B3).
  - **Mockup only:** Live, Late and Stopped feeds; Nothing waiting, Checking, Can't read and First open.

**Needs you tab**
- **Works:**
  - Waiting (3).
  - Other kinds of ask: the Question sheet (answer box 16 px; "Send your words"), the Pull request sheet (checks named), the Deploy sheet, and Start the next session.
  - Sent, being recorded; Kicked back.
  - With the AI team (unfolds).
  - Answered (sheet), Earlier (unfolds).
- **Placeholder:** Kicked back > Try again.

**The timeline (project page)**
- **Works:**
  - Back, the project pill (switch to portfolio checked), the phase pill (menu; picking Build jumps to Ahead), the map line (About).
  - The filter (six cuts, branches), the chip, the fold handle.
  - Phase, milestone and sprint folds; Show 4 milestones.
  - The gate row (gate sheet), Why bubble, session tag bubble, rolled-up "Show".
  - The stop card sheet, reader (from a Records row), At work now (sessions sheet).
  - Ahead: the M6 sheet, Build gate sheet, Change the order, Ask for a milestone (text box).
  - Round button: tap goes to Now; hold opens the Context view.
- **Placeholder:** the answer buttons inside sheets ("mockup sends nothing").

**Home-screen widget**
- **Works:** the page, the readiness card sheet, Ahead.
- **Fault:** the map overlaps (B8).

**operating model, Model-Lab, portfolio**
- **Works:** each opens on the same page as the planned projects, with its map, "What happened lately", session items and handover cards (operating model), Now; Model-Lab's Ahead (no plan on record).
- **Inconsistent:** the pages differ from one another (MAJOR 6).

**States**
- **Works:** Late feed, Stopped feed (wrong times, MAJOR 5), Checking on the portfolio page, Can't read on home (its own line with Try again and Open on GitHub).
- **Contradictory:**
  - Checking on home (B5).
  - Can't read on Model-Lab's page and About (B5).
  - Nothing waiting on Needs you, the pill and the bell (B6).
  - First open on the bell and the phase (B6).

**Checks**
- **Console:** no errors on any screen.
- **Width:** no sideways scroll at 360.
- **Contrast:** no visible text measured under 4.5:1 in light or dark on home, the bell, More, the project page or the stop sheet. The only hits were hidden, zero-opacity text.
- **59-point top inset:** the home band, the bell sheet, the project's top row (at y 65) and the reader bar all sit clear.

**6) Screenshots**

All in /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/. The ones cited above:
- **Blocker evidence:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B1-gate-row-open-since-13nov.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B1-needs-answered-proceed-13nov.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B2-design-phase-9-new.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B4-needs-answered-criteria-wrong-definer.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/B4-with-ai-team-plan-checks.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/42-widget-map-crop-light.png
- **Home:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/01-home-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/01-home-light-full.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/02-home-dark-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/30-home-quiet-unfolded-light.png
- **Bell:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/10-bell-light-1.png and -2.png, and the dark pair
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/11-bell-after-seen-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/92-bell-land-0-b.png
- **More:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/13-more-light-1.png to -3.png, and the dark set
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/14-more-notif-ask-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/15-more-notif-dont-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/16-more-notif-allow-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/17-words-light-1.png to -5.png
- **States:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-latefeed-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-stoppedfeed-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-nothingwaiting-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-checking-light-full.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-cantread-light-full.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/20-state-firstopen-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/70-checking-portfolio-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/71-cantread-modellab-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/72-cantread-about-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/73-cantread-tryagain-after-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/74-nothingwaiting-home-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/75-nothingwaiting-needs-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/76-nothingwaiting-timeline-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/99-firstopen-bell.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/99-firstopen-timeline.png
  - Dark versions of 70 to 76 have the same names with "-dark".
- **Project pages (each in light and dark, with full scroll sets 41-*-scrollNN):**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-timeline-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-widget-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-om-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-ml-light-top.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/40-pf-light-top.png
- **Sheets:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i02-1.png (project menu)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i03-1.png (phase menu)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i11-1.png (About)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i12-1.png (filter)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/50-tl-light-i29-1.png (gate)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-00-1.png (stop card)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-01-1.png (sessions)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-02-1.png (M6)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-03-1.png (Build gate)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-04-1.png (Change the order)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-tl-light-05-1.png (Ask)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/60-home-light-06-1.png (readiness card)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/64-needs-light-00-1.png to 64-needs-light-03-1.png (question, pull request, deploy, next session)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/64-needs-light-06-1.png (answered)
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/56-why-after.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/57-session-tag-bubble.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/97-context-view.png
- **Needs you tab:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/63-needs-light-00.png onward
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/63-needs-dark-00.png onward
- **Search and round button:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/61-search-typed-widget.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/62-home-roundbtn.png
- **59-point top inset:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/80-sat59-home-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/80-sat59-home-scrolled-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/81-sat59-bell-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/82-sat59-timeline-light.png
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/83-sat59-reader-light.png
- **360 wide:**
  - /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/review-v55/95-w360-home.png, and 95-w360-*.png for each project and Needs you

No repository file was changed; my scripts are in /tmp/claude-0/-home-user/b8198093-8114-5e6a-adf3-7f0a2194fb8f/scratchpad/scripts/.
