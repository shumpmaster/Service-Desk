Ruling: A — the criteria of S-021, the branch map leading the list (M11), are approved and the spec is frozen; its citations of S-020 are re-pinned to S-020's frozen lines first, with no change of meaning
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 6 December 2026, quoted verbatim below

Question: questions/P-005-s021-freeze.md, filed in pull request #532 and put to the owner in the Chief of Staff's session session_01QBwHGMJyUcbt3451YLzV8g on 6 December 2026, in chat, by the question tool.
Milestone: M11

## The owner's words, verbatim
Put as: "The branch map leading the list (M11, mockup v57) has passed its plan review and sits on the timeline's branch. Its criteria, decoded: tap an event on the map and the list opens what holds it and lands it at the centre, lit; slide a finger along the map and a blue line and caption pick the nearest event while the list follows, no coasting on release; up-down scrolling and the phone's own back swipe are never taken, and the project swipe never starts on the map; keys and screen readers step event by event and hear each one named; everything else is exactly as the timeline's build, whose tests must all still pass. Built only after M7 is accepted, within 1,000 lines. Its line references to the timeline's plan are re-pinned once that plan is frozen, with no change of meaning. Approve the criteria and freeze it? (filed as #532)" Options: "Approve and freeze (Recommended)"; "Change something first"; "Not yet".

"Approve and freeze (Recommended)"

## Read by the Chief of Staff as
- Option A of the filed question: S-021 draft 3's acceptance criteria AC1 to AC12 and joins J1 to J3 are approved as written, and the spec is frozen by its Definer once S-020 is frozen.
- Before the freezing commit, the Definer re-pins S-021's citations of specs/S-020.md (eleven, each a line number) to S-020's frozen text, and its notes that records were "not yet on main" or on a session branch to where they now are. The Chief of Staff confirms by the diff that no meaning changes (the owner's ruling on pace, lever 4, decisions/questions/P-005-pace.md); a change of meaning would come back to the owner.
- The freeze follows the order in part 41's handoff: the plan review's PASS (reviews/S-021/plan.md, on item/P-005 since 8a671701) is already there; the Definer's freezing commit on build/definer/S-021; merged into item/P-005 with a ledger entry naming this record; `v3_checks freeze --base origin/item/P-005`.
- The build still starts only after M7's first build is accepted (decisions/questions/P-005-map-leads.md).
