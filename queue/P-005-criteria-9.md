# Decision card — P-005 criteria-9

item: P-005   kind: project   gate: criteria   card: 9   route: gate-view
answer: write `decisions/P-005/criteria-9.md`, first line `Decision: <word>` (one of the words below).
Milestone: M7, M8

## 1. The decision
The Build gate: the plan review passed. The case for freezing the criteria and moving into Build is in the gate document. Proceed, hold, recycle or kill?
The Build gate, case 2.

## 2. Why it's yours
Route `gate-view` of governance/ROUTING.toml (model S-012) sends this card to the owner. The plan review passed; the acceptance criteria need the owner's approval.

## 3. Background
- stage 3, role critic-gate, last verdict none
- plan round 0, build round 0, confirm used: no
- sessions this stage: 0 of 12
- spec: S-019 (supersedes S-010, S-011, S-012, S-013, S-015, S-016, S-017, S-018)

## 4. Options
- `proceed` — the Build gate is passed: the Definer freezes the spec (stage 3, definer-freeze), as `approve` does; with a line `Nothing needed: Build`, on a case holding "Nothing needed in Build", the frozen return then passes Build with nothing needed (a `Proxy:` or `Recorded:` line is refused with it; line 2 stays empty).
- `hold` — not yet: nothing moves; the Chief of Staff updates the case under the next number, the Critic reads it again, and a fresh card follows (needs a `Reason:` line).
- `recycle` — back into Design (`Into: Design`: the Definer, stage 3, same spec) or Discovery (`Into: Discovery`: stage 2, then a dor-fail card), as its next iteration, with a `Reason:` line; rounds reset.
- `kill` — the project is closed (kill). A `Proxy:` or `Recorded:` line is refused on this word.
Also accepted, as before:
- `approve` — the Definer freezes the spec (stage 3, definer-freeze).
- `revise` — back to the Definer (stage 3).
- `stop` — closed (stop). A `Proxy:` or `Recorded:` line is refused on this word.

## 5. Recommendation
The Critic: **The Critic's recommendation:** proceed. The plan passed review, and the tests passed at round 3 after 16 faults, four blocking, were fixed [reviews/S-019/_critic-checks.md:16, :103, :111, :117]. The spec carries a stop rule and a ceiling the owner sets at this gate [specs/S-019.md:872]. The findings below are for correction or for the owner's attention. None changes what the owner is asked to rule, but items 1 and 2 of the citation check should be made plain to the owner before the ruling.
The user representative: not needed. The brief records that the owner is the user (docs/projects/P-005.md, section 9).
The proposer's recommendation is in section 1 of the case. The Chief of Staff's part: `decisions/P-005/criteria-9-notes.md`.

## 6. If you don't decide
Nothing moves: the item waits on this card. Waiting never counts as stalled and never uses the budget (model S-012 AC6).

## 7. Who has checked it
- the case: `docs/gates/P-005/build-gate-2-case.md` (default branch)
- the Critic's view: `reviews/P-005/_build-gate-2-critic.md` (branch item/P-005)
- the plan review, with Design's join-up review: `reviews/S-019/plan.md` (branch item/P-005)
- the recorded return: `reviews/P-005/_build-gate-2-critic.md`
- the status file: `status/P-005.toml`
- the spec: S-019

## Context
- stage 3, role critic-gate, last verdict none (source: status/P-005.toml)
- plan round 0, build round 0 (source: status/P-005.toml)
- the spec, S-019 (source: specs/S-019.md)
- the Build gate's case 2 (source: docs/gates/P-005/build-gate-2-case.md)
