Ruling: Pause it — the pipeline's workflow (orchestrator.yml) is turned off on GitHub until M7's pieces are done, then turned back on with the owner's yes; nothing else changes
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 7 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ)
Milestone: M7

Question, as put: "The pipeline restarted on its own at 01:21. You ruled it should stay stopped until M7's pieces are done. Before, it was only held because the main branch's checks were failing; once #541 merged they passed, and the half-hourly schedule picked M7 up again. Its next run checks the half-built M7: most locked tests fail (178 of 512 pass), so it will likely send the build back to its own Builder, a session of about $10–12 that can't finish it. Stop it?"

Options, as put:
  1. "Pause it (Recommended)": "I turn off the pipeline's workflow on GitHub (one switch, undone with one click or by me) until the pieces are done, then turn it back on with your yes. Nothing else changes."
  2. "Let it run": "It checks the half-built M7, fails, and starts its own Builder session (~$10–12). I report what it does."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-07 at about 01:55 UTC by the session's question tool. It was asked before a question file was filed, against the rule that a ruling is filed first: the next half-hourly run was due within minutes. This record stands in for both.

## The owner's words, verbatim
"Pause it (Recommended)"

## What happened and how it is carried out
- The schedule's run gha-47728521430-1 (01:21 UTC) found main's checks green after #541, recorded the check run's earlier error and dispatched the check run again (attempts 1; dispatch-log/2026-12.jsonl, status/P-005.toml at 52dca6dd).
- At about 01:56 UTC the Chief of Staff turned the workflow off (`PUT actions/workflows/orchestrator.yml/disable`; state `disabled_manually`) before the next run started. The latest run is still gha-47728521430-1.
- status/P-005.toml keeps stage 5, role checks, dispatched; when the pieces are done and the owner says yes, the workflow is turned back on and its next run picks that dispatch up.
