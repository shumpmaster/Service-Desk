# HandoverFlag

A yellow **"Handover needed"** tag on a session that must pass its work to a new one, with why (v44; the owner's round 8, answer 28: "handover required flags").

- **Why** is said beside it: its context (memory) nearly full ("context 91% used"), or ending with work open ("ending with work open: the second plan waits on your stop-card answer").
- **Where**: the session's at-work row and its sheet, its link bubble, and home's project line.
- **Home's priority list** takes a handover only when it needs you: once the session has ended and written its handover, starting the next session is yours ("Start the next session"). A session still at work is flagged but not listed.
- The waiting colours (StatusMark); a 20-point tag like the others.
- An example in the mockup: one session is flagged; no record carries the flag yet. The proposal: each session writes its context use and a `handover_required` flag with its reason in its session lines (docs/design/requests/2026-11-27-session-names-and-handover.md).
- **v45:** its words take the waiting tag's colour in dark (they were the light colour in both, too dark on dark); 7.0:1 in light, 7.4:1 in dark.
- **v54 (round 9, answer 18, “I agree with your recommendations”; answer 19, “A”):** the flag sits on the session at work in SessionList, with why ("ending with work open: the second spec waits on your stop-card answer"), still an example; the sheet's **Handover needed** says whether one waits on you. No session on record has ended with work open and no one after it, so none is counted (home 3, the badge 3, Needs you 3).
- **v55:** in dark the card's words read the library's text tokens and its dark fill follows `data-theme` as well as prefers-color-scheme, as HomeHeader's does: 4.5:1 or better.
