Ruling: A — the gate Critic reads only the design folder's text records (its top-level notes, the element library, the card map, the agreed screens, the audits and the requests), not its mockup versions, build screenshots or reference pictures, so its bundle fits the 128 MB limit
Recorded: the owner's own answer, typed in chat in the Chief of Staff's session on 6 December 2026, quoted verbatim below

Question: put in chat in the Chief of Staff's session session_01QBwHGNAn8wAK93LPD4yrVV on 6 December 2026, before its question file was filed; the owner answered first, so no question file was filed (AGENTS.md section 5: a ruling given unasked is recorded with no question file).
Milestone: M7, M8

## The owner's words, verbatim
Put as: "What's wrong: the pipeline hands the gate Critic a bundle of files to read, and that bundle is now over the 128 MB limit you set in November. The design folder alone has grown to about 188 MB, mostly old mockup versions and build screenshots. The pipeline refuses the session before any Critic starts, so every new run fails the same way. After two refusals in a row it raises a failure card, which you'd answer "retry" once this is fixed. The fix is yours to approve, because it changes the pipeline's own settings, the highest-risk class. I've written it up as a question with three options: A, narrow (my recommendation): the gate Critic reads only the useful parts of the design folder: the element library, the card map, the agreed screens and the design audits, about 4 MB. It leaves out the old mockups, screenshots and reference pictures. The gate's case cites nothing in the design folder, and this keeps working as the design grows. B, raise the limit to 256 MB: larger, slower bundles, and the folder will outgrow this too. C, archive the design folder first: the gate waits for that separate piece of work."

"Go with A for sure"

## Read by the Chief of Staff as
- governance/PACKS.toml, `[roles.critic-gate]` may_read: `docs/design/**` becomes `docs/design/*` (the folder's top-level notes), `docs/design/library/**`, `docs/design/cards/**`, `docs/design/screens/**`, `docs/design/audits/**` and `docs/design/requests/**`. Nothing else changes. The limit in governance/RUNNER.toml stays at 128 MiB.
- Measured against item/P-005 at f3f51e69: the gate Critic's whole bundle comes to 1,648 files and about 29 MiB, none over the 1 MiB per-file limit.
- The change is R3 (governance/**): the Reviewer's verdict and the owner's, then the owner's merge. Once merged, the failure card the pipeline raises after its second refusal (or the next run, if none is raised) is answered `retry`, and the gate Critic runs on the Build gate's case.
- Not changed here: the spec writer's Critic (`[roles.critic]`) and the design reviewer still may read the whole design folder and will meet the same limit when the pipeline next runs them. That is a separate question, put when it comes.
