Ruling: Short spec, then finish — the Definer writes a short spec settling the project page's reads; it is plan-reviewed and comes to the owner to freeze; the Builder then finishes piece 10 under it, and pieces 11 to 15 go ahead meanwhile where they do not depend on the page's reads
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 18 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2)
Milestone: M7

Question, as put: "Stop card (M7 piece 10, the project's page): its third review failed, so under the plan's stop rule it comes to you. Most of the page works, but two faults block. Record files (decisions, reviews, stop cards, handovers) show as about 855 undated rows next to Now on Service-Desk. Dating them needs a read of the commit that added each file, and the page doesn't make that read. And deciding whether an old branch is still open needs the whole commit history, which the read stops at 5,000 commits; Service-Desk passes that in one to two weeks, after which its page says 'Checking' for good. How should piece 10 go on?"

Options, as put:
  1. "Short spec, then finish (Recommended)": "The Definer writes a short spec settling the page's reads: dating record files, branches past the 5,000 cap, keeping reads on your device, drawing only what's shown. It goes through plan review and comes to you to freeze, then the Builder finishes piece 10. Pieces 11–15 go ahead meanwhile where they don't depend on the page's reads."
  2. "Take it as it is": "Piece 10 joins the timeline's branch now, with these faults recorded as known gaps to close before the Build gate. The live page shows undated rows and will stick at 'Checking' on Service-Desk within weeks."
  3. "Stop M7 here": "M7 stops for you to rethink the page. Pieces 11–15 wait."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-18 by the session's question tool, after the stop card was filed in #548 (questions/P-005-piece10-stop.md) and before #548 merged.

## The owner's words, verbatim
"Short spec, then finish (Recommended)"

## How it is carried out
- The Definer writes S-025, the project page's reads, under S-020; a Critic reviews the plan; its freeze comes to the owner.
- build/builder/S-020-page (225de94f) stays unmerged until S-025 is frozen and its checks are locked; the Builder then finishes piece 10 on it.
- Pieces 11 to 15 go ahead where they do not depend on the page's reads.
