# SessionLink

Where an event happened, one tap away. Chosen by the owner on 24 November 2026 (decisions/questions/P-005-design-round-7.md: answer 2, "structure the desk with links back to the Claude sessions where the things happened"; answer 4, "provide links back to the Claude conversation when available, then when not to the GitHub agent run result or whatever is available there"; answer 5).

- **One tag per event**, on its first line beside Why: **Claude** (with a blue dot) whenever a conversation stands behind the event, otherwise **Run**, otherwise **PR**.
- **Claude first.** The session that did it; for a pipeline step, which runs on its own on GitHub, the Chief of Staff session at work on the project when it ran (matched by time from the session lines); for the owner's merge, the session that prepared it.
- **The bubble** says what that session set out to do, when it started and ended, and what else on the page it touched; its button opens the conversation, and the run or pull request is a quieter link beside it.
- The links are real: sessions from the commits' `Agent-Session:` trailers and `sessions/chief-of-staff/`; runs and pull requests from GitHub. A pipeline run is a log, not a conversation.
- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use.
- **v33 (round 8):** the bubble leads with **Open in Claude** and the run or pull request beside it, then what the session did (F3). Every tag is 20 high, radius 6, 12 text, on one baseline; Claude is a quiet grey fill, Why keeps its outline (L6; R5 answer 10).
- **v34 (round 8, answer 6):** each tag names its session, such as "CoS 14 Nov" for a Chief of Staff session started that day; Run and PR stay as they are (item 9).
- **v36 (round 8, answer 12):** the bubble also says what the session used: its helpers and their tokens, and a context meter (item 8). Only helpers' tokens are on record; a session's own tokens and context peak are blank in every end line, so the meter is an example (docs/design/requests/2026-11-26-timeline-records.md).
- **v44 (round 8, answer 28):** the tag reads the session's short name and the day it began (SessionName); the bubble names the session in full and shows HandoverFlag when it is set.
- **v54 (round 9, answer 18, “I agree with your recommendations”; answer 19, “A”):** the tags on events and their bubble stay; each session's start and handover are now items on the list at their times (SessionItem), and its bubble's session is the same as the list's (SessionList).
