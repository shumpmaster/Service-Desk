Ruling: combine the design line and the building line; keep the design commits' history and exempt the misnamed ones; one Chief of Staff session line from here on

Question: none filed. Put to the owner in the Chief of Staff's session session_01QBwHGLXS412hMNmKSFwwvb on 29 November 2026, in chat, after the owner asked for the two lines of work to be combined. This record says so rather than filing a question after its answer.
Milestone: none (it joins two lines of work and corrects a commit identity; it serves no milestone itself)

## The owner's words, verbatim
The owner, unasked, before the questions:
1. "Here is what I need. I know I had a parallel set of work being done on the timeline. 

But I paused that because I knew we would have significant changes coming, to multiple things - not just design. 

I need the two separate sessions to combine. And then we need to establish workflows for all of the model changes, desk changes etc - then we will do the building of the desk visual"

Asked in chat, with these facts: the design sessions' work (mockups v1 to v55, the library, the card map, round records 3 to 9) sits on claude/service-desk-timeline-p005-ixhgbo and never reached main; the building sessions' work (P-003, P-005 to stop card 6) is on main; the two split on 17 November at db65bf8 and changed no file in common; the range guard fails the design line on 190 commits that wrote the owner's round records (decisions/questions/P-005-design-round-3.md to -9.md) as `orchestrator`, where that folder is the Chief of Staff's, because the design handoffs said to commit as `orchestrator`; and one stray screenshot, hd.png, sits at the root. The three questions, condensed (the full text is in the session):
- 1. The 191 misnamed commits. (A) Rename the author on those commits to the Chief of Staff before merging: contents identical, but the branch's history is rewritten and every commit gets a new id. (B) Keep the history as it happened: the building side records a ruling that accepts the misnaming and lets this one pull request through. I recommend (B): the record stays honest and nothing is rewritten.
- 2. May I now touch pipeline and governance files? This session's start prompt said not to. Combining, and (B) in particular, needs it, so I need your go-ahead to work as the building side's Chief of Staff for this.
- 3. From here on, one Chief of Staff session line for design and building, or two with a handoff between them? I recommend one: that's what "combine" sounds like, and it ends work happening twice.

2. "Go with your recs, and yes"

Asked in chat, after hd.png's removal (7efbca2) failed the range guard (the removal touches a path no surface owns) and the session's permission check stopped the Chief of Staff from exempting its own commit unasked: "(a) Exempt the removal commit under the same ruling as the 190. I recommend this. (b) Keep the screenshot and name an owner for it in the ownership map. That's also a governance change."
3. "A"

## Read by the Chief of Staff as
1. (B): the 190 commits keep their history; each is listed in governance/SURFACES.md's exempt block under one ledger entry, L-0059, and the range guard skips them from now on. (The count said in chat, 191, was the guard's violation count; one commit carried two, so there are 190 commits.) hd.png: see answer 3.
2. Yes: this session works as the Chief of Staff on the building side too, for the combine and what follows.
3. One Chief of Staff session line for the design and the building of the desk; the design sessions' separate start prompt ends with this session's handoff. From here on the owner's round records under decisions/questions/ are committed as `chief-of-staff`.
4. Answer 3: hd.png, a round-4 phone screenshot nothing cites, is removed, and the removing commit is exempt under L-0059 too.
Also, from the owner's first words: the combined line goes to main in one pull request for the owner to merge; then the Chief of Staff drafts the workflows (operating model changes, desk changes, design) as a page for the owner to read before anything is built; then the desk's look is built.

## Carried out
- hd.png removed (7efbca2), that commit exempt under L-0059 (answer 3).
- Main merged into the design branch with a merge commit (b425949), no conflicts.
- The exempt lines and L-0059, with its improvement-register row, in the same pull request.
