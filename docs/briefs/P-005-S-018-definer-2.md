# Brief: the Definer writes S-018 draft 2, from round 1's findings GA to GI

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGHq66eAqwctpxeN1mK), 2 December 2026. Sent to the same Definer, resumed. Follows docs/briefs/P-005-S-018-definer.md.*

spec: specs/S-018.md (draft 2)   surface owner: definer
Branch: `build/definer/S-018`; first merge `orch/P-005-S018` into it (`--no-ff`, as definer) to see reviews/S-018/plan.md (round 1, FAIL) and the ledger entry L-0066. Same identity and trailers (`Agent-Session: session_01QBwHGHq66eAqwctpxeN1mK/definer-S018-2`). Do not push. In scope: specs/S-018.md only.
Return: the six-part contract; one line per finding GA to GI (S-018 line numbers); the class sweeps of items 2 and 3 with their results; the new counts of open questions 22, 23 and 27; AC61's check re-run with its output.

## Why
Round 1 failed on two blocking findings (GA, GB) and seven non-blocking (GC to GI): reviews/S-018/plan.md. Read them in full; where this brief and the review differ, the review's words govern. **S-018 now has one failed round of three.** The Chief of Staff checked GA and GB against the files: Model-Lab reviews/Q-002-to-Q-007/critic.md:3 reads "research questions"; Personal-Org-Operating-Model's .claude/agents/ holds reviewer.md and tools-builder.md only.

## What draft 2 must do
1. **GA to GI**, each as the review's fix says.
2. **GB's class: every role named in `who`, in every project.** GB is one case of a Service-Desk role applied to a project that does not have it. For every J1 source that sets `who` (or `on_behalf_of`) to a role by rule, check that role against each project's own roster (`.claude/agents/`, AGENTS.md, governance/SURFACES.md where it exists) in all four projects, and take the role from the project's own roster, or `not recorded` where the project names none; never from a heading's words. List each source, each project and the role it now gives.
3. **GA's class: every word test.** For every rule in J1 that tells a kind by words in a title, heading or name ((ix)(h), (xii), (xiii) and any other), state whether each word is matched whole or as a substring, and test every exception and its plural against every file the rule reads in all four projects. List any file whose kind changes.
4. **GF: open question 27, ready to put.** Say how a ruling recorded by a delegate rather than the owner (Personal-Org-Operating-Model docs/LEDGER.md `decided_by: delegate:…`) shows under each choice, with the counts at origin/main: ruling entries in all, the owner's, a delegate's (by delegate), other. Say what the design's "Who decided" and its By proxy row (:166) say about such a ruling, citing lines; where they do not settle it, put the delegate case as a choice within 27, without choosing.
5. **Open question 23** recounted after GB and GD; **22** after GC.
6. Correct the two lines that still call S-017's status line undone (it was changed in d15917d7). Add "What changed from draft 1", one line per change, each saying whether a criterion's meaning changed; set the Plan review section to "Round 1 FAIL (GA, GB; GC to GI non-blocking); draft 2 answers GA to GI." Re-run AC61's check.

## Must not
As before: no choice for the owner, no recommendations, no change to the design's rows or words, no prose read to decide who acted; count at origin/main of each repository.
