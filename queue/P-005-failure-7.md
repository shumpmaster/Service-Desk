# Decision card — P-005 failure-7

item: P-005   kind: project   gate: failure   card: 7   route: attempts
answer: write `decisions/P-005/failure-7.md`, first line `Decision: <word>` (one of the words below).
Milestone: M7, M8

## 1. The decision
The work could not go on. What happens next?

## 2. Why it's yours
Route `attempts` of governance/ROUTING.toml (model S-012) sends this card to the owner. Two attempts in a row ended without a return (the last: error).

## 3. Background
- stage 3, role critic-gate, last verdict none
- plan round 0, build round 0, confirm used: no
- sessions this stage: 0 of 12
- spec: S-019 (supersedes S-010, S-011, S-012, S-013, S-015, S-016, S-017, S-018)
- `retry` returns to stage 3, role critic-gate

## 4. Options
- `retry` — back to where the work stopped.
- `re-specify` — a new spec superseding the current one, back to the Definer (stage 3), who also marks the old spec superseded, with a ledger entry from the Orchestrator (model S-013 AC7), rounds reset; a strike (research: back to the Researcher, rounds reset).
- `drop` — closed (drop). A `Proxy:` or `Recorded:` line is refused on this word.

## 5. Recommendation
The Chief of Staff's part: `decisions/P-005/failure-7-notes.md`.

## 6. If you don't decide
Nothing moves: the item waits on this card. Waiting never counts as stalled and never uses the budget (model S-012 AC6).

## 7. Who has checked it
- the status file: `status/P-005.toml`
- the spec: S-019

## Context
- stage 3, role critic-gate, last verdict none (source: status/P-005.toml)
- plan round 0, build round 0 (source: status/P-005.toml)
- the spec, S-019 (source: specs/S-019.md)
