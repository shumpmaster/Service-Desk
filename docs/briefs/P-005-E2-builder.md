# Brief: the Builder runs experiment E2, whether the records can carry the timeline (M6)

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026. The record of what the Builder was told (docs/briefs/README.md).*

spec: specs/S-015.md on item/P-005 (J1, J4, J11, AC46)   registration: experiments/P-005-E2.md on item/P-005   surface owner: builder   budget: one pass, reads only
Branch: `build/builder/P-005-E2`, from `origin/item/P-005` (3a9431d1), in the worktree /home/user/wt-builder-e2 (`git worktree add /home/user/wt-builder-e2 -b build/builder/P-005-E2 origin/item/P-005`). Commit as `builder <builder@agents.invalid>` with the trailer paragraph `Agent-Session: session_01QBwHGMCJ91mJezvW6zAsTf/builder-E2` and `Spec: S-015`. No model names anywhere. Do not push, merge or touch another branch.
In scope: docs/handover/experiments/P-005-E2-result.md (new), in the registration's "Output (fixed form)" and nothing else.   Out of scope: every other file, the registration included.
Return: the six-part contract (changed · why · verified · undone · needed outside your surface · open questions), with the item picked and how, the table's counts of carried, reconstructed and not recorded cells, any waiting kind or of the eleven kinds with no record of its time and who (the stop rule), and your token use.

## Why
E2 is registered and has not run; S-015's Build gate needs its result (AC46, M6), and the owner ordered it run this session.

## What to do
Run experiments/P-005-E2.md exactly as registered: pick the item by its rule and name it, with how the rule picked it, before reading further; then its Method's steps 1 to 3; then write its output.

## How to read, since the desk's read key is not in this container
- Read the four connected repositories from the local clones (/home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio; `git fetch` first) and GitHub's objects with the GitHub connector's read methods only (pull requests, their reviews and commits, workflow runs, commit statuses). Never use a method that writes.
- For each source, name the read-key permission it needs (Contents, Metadata, Pull requests, Actions, Commit statuses, Deployments). Where this session can read a record the key could read, mark the cell as the registration says. Where no read method here reaches a record (for example deployments and their reviews), say so in the cell's note, and do not mark a field `not recorded` for that reason alone: mark it `not read here: <why>` and list it under open questions.
- Step 3's question whether a commit status reads on the private operating-model repository once the permission is added can only be answered with the key itself, after the owner adds the two permissions: write `not run with the key` and why.

## Must not
Change any record, spec, registration, design file, status, ledger or decision file. Run anything that writes to GitHub. Read anything outside the four repositories. Where the registration and the records disagree, report it; do not fix the registration.
