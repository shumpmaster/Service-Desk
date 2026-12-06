Ruling: A — the Critic, the Builder and the design reviewer read the design folder's records and mockup v56's build notes and source, not its other mockup versions, build screenshots or reference pictures, so their bundles fit the 128 MB limit
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 6 December 2026, quoted verbatim below

Question: questions/P-005-build-packs.md, filed in pull request #523 and put to the owner in the Chief of Staff's session session_01QBwHGL5DyMHf5pPsVQw1QT on 6 December 2026, in chat, by the question tool.
Milestone: M7, M8

## The owner's words, verbatim
Put as: "The build hasn't started. The pipeline refused to start the Critic that checks the timeline's tests: its bundle of files is about 235 MB, over the 128 MB limit, because it still reads the whole design folder (old mockups and screenshots). It's the same fault you fixed for the gate Critic on Saturday, and the Builder (about 242 MB) and the design reviewer would be refused next. How should I fix it? (Filed as #523; a settings change needing the Reviewer's verdict and yours.)" Options: "A, narrow (Recommended)"; "B, raise the limit"; "C, archive first".

"A, narrow (Recommended)"

## Read by the Chief of Staff as
- governance/PACKS.toml: in [roles.critic], [roles.builder] and [roles.design-reviewer], `docs/design/**` (and, for the Builder, `docs/**`) becomes the gate Critic's list of the design folder's records, plus `docs/design/mockups/TIMELINE-CURRENT.md` and `docs/design/mockups/build-v56/**`. The Builder keeps every other folder of `docs/` by name. Nothing else changes.
- The question and option A said the bundles keep "the frozen v56 mockup". Its page, docs/design/mockups/timeline-v56-craft.html, is 1,158,308 bytes, over RUNNER.toml's 1 MiB `file_bytes`, so it has never been in any helper's bundle, before this change or after. Its build notes and the source of its last layer are in. The list does not name the page.
- Measured with the pipeline's own `session_runner.py pack` on item/P-005 at 207ce85e, with this change: the Critic's bundle 37.6 MB in 1,205 files, the Builder's 46.6 MB in 1,813 files, in the bytes the cap counts (40 and 51 MB on disk); neither is refused. The design reviewer is not a role the pipeline runs, so its list matters only where a session dispatches it.
- A change to governance/** is R3: it needs the Reviewer's verdict and the owner's, and the owner's merge. Once it is on main, the Critic's next session on the timeline's tests can start. If the pipeline raises a failure card first, it is answered `retry`.
