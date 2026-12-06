Ruling: the owner approves direction and critical decisions, not every action; levers 2 to 6 of the Chief of Staff's "how to move faster" list are adopted, lever 1 (a smaller first build) is not; four of the Builder's five contradictions take the Chief of Staff's proposed defaults, and the phone alerts are put to the owner
Recorded: the owner's own answer (the owner answered in the session, in a message of their own, verbatim; the Chief of Staff wrote it down)
Milestone: M7, M8

Question: none filed; a ruling the owner gave unasked (AGENTS.md §5), in the Chief of Staff's session session_01QBwHGL5kDnagwPsJbcZjoK on 4 December 2026, in answer to the Chief of Staff's list of ways to move faster, after pull request #501.

## What was put, in short
The Chief of Staff listed six levers: (1) build a smaller first version; (2) decide the five contradictions before the superseding spec is drafted, with proposed defaults: keep the old home's address and give the new home a new one, let the server code read more, bring the three extra waiting kinds into the list, treat the portfolio as a project, and put the phone alerts to the owner; (3) fix the session-lines check that fails on every pull request, so the asks-merge workflow can merge routine pull requests; (4) cap review rounds: after round two, small faults are fixed and confirmed by test runs, not another round; (5) standing leave for routine steps, such as pushes of reviewed work to item/P-005; (6) build in parallel the pieces nothing is in question on, before the Build gate.

## The owner's words, verbatim
"I want all of them but 1. I want to build the full thing, but I am fine with everything else you said. 

My original intention behind constantly being asked for approval was an involvement in the process for understanding- I am less concerned with that now. I want to approve on direction and critical decisions but not on every single action. 

As for number 2 on your list I agree with every proposal, and want you to put the phone alerts question in front of me so I can rule"

## What it means
- **Direction and critical decisions only.** The owner is asked about: a change of scope or direction; anything that changes the meaning of a frozen spec, or freezes one; milestone acceptance and the phase gates (the Build gate's ceiling included); spend, credentials and new services; anything irreversible; a stop rule's card; and the owner's verdicts CI requires (R3 paths, such as src/notify/**). Everything else the Chief of Staff decides, carries out and records, and reports in the session's closing message and handoff.
- **Lever 2.** In the superseding spec of M7 and M8 (decisions/questions/P-005-s018-build-stop.md): the core screens keep `#/` and `#/p/<name>` until M10, and the new home and project page take new addresses (J13); the desk's server code, src/lib/api.js and src/lib/github.js, may read the records J1 needs, inside the areas touched (the Builder's return, 3.4 item 4); the held loop, the merge to do by hand and the card that went missing join J4's list as kinds (3.4 item 2); the portfolio is read as a connected project (3.4 item 5), its settings change made through its risk path. The phone alerts (3.4 item 1) are put to the owner as their own question.
- **Lever 3.** Part 30's two session lines that fail `v3_checks sessions` are fixed by the operating model's route (a model rule change for a correction to an append-only session line), so routine records pull requests pass every check and the asks-merge workflow can merge them.
- **Lever 4.** A spec's plan review, or its checks' review, that fails at round two or later on small faults only (faults in lines just written, with no change of meaning) is fixed and confirmed by the stand-in runs and the diff, with no further round; a fault of meaning still goes to a fresh reviewer, and the stop rule at round three still holds.
- **Lever 5.** Standing leave to push reviewed work to item/P-005, and to open records pull requests, without asking each time.
- **Lever 6.** Before the Build gate, a Builder may build the pieces no contradiction touches (the S-018 adapter's frame, J2's states and colours, the reader of GitHub's own kinds), on build/builder/ branches, reviewed as usual; they count against the ceiling the owner sets at the Build gate, and a piece the superseding spec changes is reworked.
