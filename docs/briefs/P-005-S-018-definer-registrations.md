# Brief: the Definer re-points the experiment registrations E1 and E2 from S-017 to S-018, before S-018's freeze

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026. Sent to the same Definer, resumed, once S-018's plan review has passed. Follows docs/briefs/P-005-S-018-definer-4.md.*

spec: specs/S-018.md (J11)   surface owner: definer (experiments/**, governance/SURFACES.md)
Branch: `build/definer/S-018` in /home/user/wt-definer-S018; first merge `orch/P-005-S018` into it (`--no-ff`, as definer) to see the passing verdict. Same identity and trailers, with `Agent-Session: session_01QBwHGKTEFs33uZUc51nZ5x/definer-S018-reg`. Do not push. In scope: experiments/P-005-E1.md and experiments/P-005-E2.md only. Out of scope: specs/S-018.md and everything else.
Return: the six-part contract; each changed line before and after; J11's test (as S-018 J11 states it, "join-test: S-018/J11") run by hand on both files, with its result line by line.

## Why
S-018 J11 says the registrations name `spec: specs/S-017.md` on line 3, and E1's rule lines 13, 26, 28 and 30 cite S-017 by name; re-pointing them to S-018 is a change outside the spec's drafts, to be made before freeze and before E1 runs, as S-017 made it from S-016. J11's test fails until it is done.

## What to do
1. Line 3 of each registration: `spec: specs/S-018.md`, keeping the rest of the line (E1: `(J11, AC40)`; E2: `(J1, J11)`).
2. E1's rule (lines 13 to 30): each citation of S-017 becomes S-018, with the same criterion or section; change no rule's meaning. Where S-018 changed what a cited rule says (for example "Who decided" gained its rule (d) in draft 3), check E1's words still say what S-018 says, and report any difference without changing the rule's meaning; a difference in meaning goes back to the Chief of Staff, not into the file.
3. E2 has run: change only its line 3 and any line that cites S-017 as the spec it registers under; its result and run history stay as they are.

## Must not
Change a rule's meaning, E2's result or any file outside the two registrations; choose for the owner.
