Ruling: In pieces, here — the timeline's first build (M7, spec S-020) is built in pieces by Builder helpers in the Chief of Staff's sessions, as M6 was, each piece run against the full locked tests and reviewed before it joins item/P-005; the check run's size limit is fixed alongside as a rule change
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 6 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ)
Milestone: M7

Question, as put: "The timeline's first build (M7) did not start. The pipeline's Builder ran for 8 minutes and changed nothing, on purpose: the job is far bigger than one session, and its working copy lacked what the tests need (the other three repositories, the older plan and the experiment record). The check run after it never ran either, because its working copy is about 180 MB, over the 128 MB limit, mostly the mockup pages. The pipeline has stopped. None of this is a fault in the plan or the tests. How should M7 be built? (Card: questions/P-005-m7-build-route.md, #539)"

Options, as put:
  1. "In pieces, here (Recommended)": "As M6 was built: Builder helpers in these sessions build it in five or six pieces, each run against the full tests and reviewed before it joins the timeline's branch. Alongside, I fix the check run's size limit (a rule change for your verdict), so the pipeline judges the whole build at the end. About $10 to $12 per Builder session plus reviews; about two days."
  2. "Fix the pipeline first": "I write a fix plan for the pipeline's four faults (its working copy, the repository copies, the size limit, splitting large builds), bring it to you for its freeze, have it built, then let the pipeline build M7 by itself. Days before M7 starts."
  3. "Not yet": "Nothing moves on M7 until you say."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-06 by the session's question tool, after the question file was filed (#539, merged).

## The owner's words, verbatim
"In pieces, here (Recommended)"

## How it is carried out
- The Builder is briefed piece by piece (docs/briefs/), working on build/builder/S-020-<piece> with the four repository copies at full history, specs/S-018.md, specs/_S-018-census.md and experiments/P-005-E1.md in its checkout; the first piece is the event numbering (AC47) and the reading of session lines.
- Each piece: the full locked suite (tests/acceptance/S-020/) run before and after, the Reviewer's and the Design reviewer's verdicts recorded verbatim, then a `--no-ff` merge into item/P-005.
- The check run's size limit is fixed in a pull request of its own (R3: a Reviewer's verdict, then the owner's).
- The pipeline stays stopped at M7's build until the pieces are done; it is restarted, with the owner's yes, for its own check run and review of the whole build.
