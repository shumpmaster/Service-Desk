Verdict: PASS
Outcome: Both corrections do only what the owner allowed, nothing else either test checks was loosened, and the answered-step test still fails a desk that opens no sheet.

I established this by reading only; I ran no tests. I read the full diff, both S-020 tests, the case files, the stand-in desk's code, one of its saved results, the desk's page and waiting-list code, S-020 and v56. Paths are under `/tmp/claude-0/s/833008158648/scratchpad/c1` unless given in full. Nothing here came from memory.

## Correction 1: the Words test
**It does only what was allowed.**
- The new condition is at `tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:180`, with the same condition in S-019's `:180` and S-018's `:190`. It guards only the "Words sheet has no entry" line.
- It skips four exact kind-and-name pairs: question/Question, gate/Design gate, card/Failure card and deploy/Deploy. Stop card, Readiness card, Pull request and any renamed step are still looked for in Words.
- These checks are unchanged:
  - home, Needs you and the project page (`:165-171`);
  - the bell (`:172-174`);
  - both sheets (`:175-179`);
  - the handover (`:152-156`);
  - a sample of every kind (`:183`).
- v56 does lack the four names. I checked `timeline-v56-craft.html:8664-8693` and `:12019-12048`, and `Glossary/README.md:6-12`.
- The recorded failure (`/tmp/claude-0/s/833008158648/scratchpad/fails.json:385`) names those four and no others.

## Correction 2: the answered-step test
**It skips only entries with no id.**
- `s020-j13-addresses.test.mjs:164` (S-019 `:164`, S-018 `:152`) adds `x.match.id !== undefined`.
- S-024's copy of the case has three "gone" entries: the two answered questions, and one `{ "kind": "hold" }` with no id. Only the hold entry is dropped.
- S-018's original case has the same two questions and no hold entry, so nothing changes there.
- "At least two gone steps" (`:165`) still holds, and would fail if a question were dropped.

**It still catches an answered step whose address opens no sheet, in both forms the fault can take:**
- **The desk reports no sheet.** `:174` fails, and so does `:177` (the answer record must be shown).
- **The desk repeats the address's kind and id but draws nothing.** This is today's real fault. `overlayOf` returns null for a step off the list (`src/lib/tl-page.js:461-462`), while `tests/desk/S-018/view.mjs:154` still reports the sheet from the address. `:174` passes, and `:177` fails because no records are given. The return's after-message matches this.

## Open question 1: "Start the next session"
**It cannot bite at M7. It bites when M8's handovers are listed.**
- The Words line runs only for entries on the desk's waiting list. `src/lib/tl-waiting.js:13` says handovers are not built and are M8's piece. AC59, which lists them, sits under "D3; M8" (`specs/S-020.md:463`, `:476`).
- Once they are listed, it will bite. The test requires that handover, by that exact name (`:154-155`), and v56's Words has only "Handover needed". The author's saved result (`/tmp/claude-0/s/833008158648/scratchpad/ca1-tmp/m-good-frozen.tap:10`) shows this as the first complaint on an otherwise repaired desk.
- The author was right not to exempt it, since the owner's answer covers four names. The owner should be asked before M8's handover piece joins.

## Findings, none blocking
1. **The Words test stays red at M7 for another reason.**
   - With no handover listed, `:154` and `:183` both fail whatever else is right. The test therefore belongs on the owner's by-name list of later-work tests.
   - A listed red test could hide a new naming fault. The entry should allow only those two handover messages, not any failure of this test.
2. **The answered-step test rests on one check for today's form of the fault.**
   - `:174` can pass on the address alone. By the return's account, `:175` passes on unrelated "Done" rows of the project page.
   - `:177` accepts the answer's path anywhere on the page. If a later change draws that path on the project page, the test could pass with no sheet.
   - The correction did not cause this, and the owner allowed no more. The Reviewer of the desk fix should confirm the sheet itself is drawn. Tightening the test needs the owner.
3. **The frozen spec still says otherwise.**
   - `specs/S-020.md:450` and `:783` say the Words check reaches all six kinds.
   - The ruling says ledger entry L-0121 records the answer. That entry and `decisions/questions/P-005-m7-red-checks.md` are not on this branch. Both must be on item/P-005 when it joins, and L-0121 should name those two spec lines.
4. **Two header comments are out of date.** The S-020 words test's header (`:5`) still says Words is "checked for the six kinds S-018 named only". The S-019 copy probably says the same; I did not open its header. The comment at the changed line is correct.
5. **"Build gate" and "Launch gate" are also missing from v56's Words sheet.** They are valid names for a waiting step (`specs/S-020.md:708`). No case this test reads appears to list one, so nothing fails today. Put them in the same question to the owner as "Start the next session".

The rubric and README edits match the code change and loosen nothing else.

## Not established by me
- That the tests give the results claimed. I opened one saved result only, and read the stand-in's code for the other modes.
- That the ledger tests and surface guard pass. From reading, the address copies stay alike, and S-018's changed words line, 190, is on both hand-change lists (`s019-ledger.test.mjs:73`, `s020-ledger.test.mjs:80`).

