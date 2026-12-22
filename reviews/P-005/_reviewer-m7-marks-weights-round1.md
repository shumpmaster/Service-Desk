Verdict: FAIL
Outcome: No decision is marked "Your decision" against the owner's ruling, but five decisions say "You chose:" over words that did not answer that question, and two more cut the owner's words short.

I judged fe833f8b against d18535ea on real records of both projects as read earlier today: 6,309 events in Service-Desk, and all of Model-Lab's. f60e8bb0 has since landed on the branch. I read only its code change ("not decided yet"), and it is right.

## Must be fixed: the quotation (point 2)
**1. "You chose:" over words that are not the answer.** `ownerWordsOf` (src/lib/tl-sheets.js) also takes a quotation from the record's `Proxy:` or `Recorded:` line.

| Record | What the row would say |
|---|---|
| decisions/Q-025/stop-1 and Q-027/stop-1 (`re-specify`) | You chose: "Merged, now I am giving you as my chief of staff permission to act on my behalf over the next 6hours…" |
| decisions/P-005/dor-fail-1 (`resubmit`) | You chose: "Honestly you can run autonomously…". The same line says this resubmit "is the Chief of Staff's" |
| decisions/P-001/dor-fail-1 (`resubmit`) | You chose: "You can be my proxy there." |
| decisions/P-003/dor-fail-2 (`resubmit`) | You chose: "Keep P-003's dor-fail-2 card held: don't resubmit until…" |

- decisions/Q-026/stop-2 is doubtful too. "Option 1" answered a different ruling, and the card's answer is `re-specify`.
- **Fix:** stop quoting from line 2. "Who decided" (specs/S-020.md:413) says the words after its mark are never read, because "Reading that prose would be a guess". That rule is about who decided, but the same guess fails here.
- **Cost:** 37 of Service-Desk's 137 quotations go and 100 stay. Model-Lab keeps all 31. Some of the 37 are true answers ("I accept M1"), but nothing in the form tells them apart.

**2. Two quotations are not whole.** The section "The owner's words, verbatim" holds a second statement that is dropped:
- decisions/questions/P-003-baseline-proof.md drops "Yes, record both".
- decisions/questions/owner-commit-links.md drops "I would like it to become an operating model default".
- **Fix:** quote only when the whole section, up to the next heading, is one quotation. The other 129 pass that test.

Add a test for each: a permission on line 2, and a section with a second statement.

## What holds
**1. Whose decision**
- Service-Desk has 427 "Your decision" and one "Waiting for your decision". Model-Lab has 66 "Your decision". There is no "Decided for you" and no "Who decided: not recorded".
- That is what "Who decided" (a) requires, by the owner's "Yours (Recommended)". I found no `Proxy:` record later than Service-Desk's first `Recorded:` one, so (b) changes nothing yet.
- **A known cost of that ruling:** in at least five of these records the Chief of Staff decided under a permission: the first four above, and P-001/dor-fail-2, which says it "answers this card on the owner's behalf". They still read "Your decision". S-020 accepts this risk at :909, so it is not this change's fault.
- Most quotations are the label of the option the owner tapped, for example "Fix both first (Recommended)". The record gives those as the owner's words, and v56 does the same, so they are right.

**3. "Record written by"**
- Every one of these events' sheets, handovers included, has exactly one such line.
- The writers are GitHub, the scheduler, a role or "not recorded", with one exception: 27 Service-Desk merges read "Record written by: the Claude". "Claude" is a commit's author name, not a role. The reader already gave this on rows before this change. It is not blocking, but fix it before M7 is accepted (AC3).

**4. The waiting mark**
- A pull request or deploy row takes its mark from the project's own part of home's list, so the two cannot disagree. Neither project had one waiting in these records, so only the Builder's made-up test shows it drawn.
- The one waiting card, P-004-dor-fail-1, is on both.

**5. states.js**
- Only timeline files import it, and "Yours · waiting" is nowhere left in src. The core screens are unchanged.

**Checks**
- The build passes.
- Desk timeline and states tests: 556, with 555 passing, none failing and one skipped.
- Locked files this can reach (S-018's J1, J2 and D2, S-020's D2, J4 and J13, S-023, S-024): four red, all on L-0126.
- No locked test, spec or governance file changed, and the three commits carry their trailers.

## Your two build choices
- **"Done" on a finished stop:** acceptable. EventWeight v44 says "Answered", and J2 lists that word too, but J3 draws the state's own word and its locked tests hold it. Have the Design reviewer confirm.
- **"Not decided yet":** right. It is true, where "not recorded" would suggest a gap in the records.

## Not covered
I did not judge sizes, spacing or the research icon in a browser. Those are the Design reviewer's.

## Open questions
None that block. When the owner next looks at M7, tell them that decisions made under their standing permission also read "Your decision".

I removed my worktree and temporary files, and changed no repository file. Nothing here came from memory.
