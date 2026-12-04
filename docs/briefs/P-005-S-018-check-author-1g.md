# Brief: the Check author resolves a conflict between parts 1 and 2 on plain titles and outcomes (S-018)

*Written by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. Sent to part 1's Check author, resumed. Follows docs/briefs/P-005-S-018-check-author.md and -1f.md; every rule there holds, and you still must not open docs/handover/**.*

Part 2's checks now expect an event's `plain_title` and `outcome` from the batch 1 record for T11 where a record holds it, and part 1's AC1 test (s018-ac1-8-event-record.test.mjs:37) requires both to be "not recorded" in every case. A correct build cannot pass both. The Chief of Staff checked the facts:
- J1 (spec line 266): `"plain_title": "<from the batch 1 record for T11>" | "not recorded"`, and the same for `outcome`; spec line 170: "the batch 1 record for T11. Until it exists the title is the record's own subject or title … and the outcome line reads 'not recorded'."
- Service-Desk AGENTS.md §4, "Titles, outcomes and purposes (model 3.8 batch 1, model ledger L-0164)": an agent commit's subject is its plain title, and its trailer paragraph adds `Outcome: <one plain sentence>`. The desk took 3.8's forms with 3.9 by L-0062 on main (d4b8f1bd). Agent commits carry the `Outcome:` trailer since then (and some earlier).
- Your own cases hold such commits (S018-J1-check and the J2 run cases, as part 2's author reports).

So the batch 1 record for T11 exists for those commits. Change AC1's test at :37 so that, per event, `plain_title` and `outcome` are what the batch 1 record gives where the event's record holds it (a commit's subject and its `Outcome:` trailer, as AGENTS.md §4 defines them), and "not recorded" where it holds none; and set those expectations in every case of yours whose record holds one. State the reading in the README (which records count as T11's, and from when), as one reading for the Critic to judge. Change nothing else. Give a fake that the old test passed and the new one fails, and one the old test failed and the new one passes.

Same branch (build/check-author/S-018), same identity, `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1g`. Return the six-part contract.
