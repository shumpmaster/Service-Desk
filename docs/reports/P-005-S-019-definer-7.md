# P-005: the Definer's return on S-019 draft 7 (brief docs/briefs/P-005-S-019-definer-7.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Commit bc2ee820 on build/definer/S-019. It follows unchanged.*

---

Draft 7 of S-019 is committed as bc2ee820 on build/definer/S-019, on top of a7de3350. The status stays `draft`, and it adds no criterion, rule or check: still 53 criteria, 17 joins and 53 traces, the same as at a7de3350. Nothing was pushed or merged.

I stashed the draft 6 freeze edits first, as the brief said (stash@{0}, "S-019 freeze edits (draft 6)"). That stash freezes at draft 6, so it should not be applied as it is: the freeze now comes at draft 7, after the focused review passes.

**1. Changed (by file)**
- /tmp/claude-0/s/639346606870/scratchpad/wt-definer/specs/S-019.md is the only file changed (30 insertions, 16 deletions).

**2. Why, one line per brief item**
- **Item 1 (finding 1):** a new line in the locked-check list moves these with the count to its own spec:
  - d3-j9-device-log.test.mjs:109-126 (J9's count side)
  - d3-ac38-limits.test.mjs:16 (the `unseen-count` kind)
  - d3-ac45-notes.test.mjs:32-34's `unseen count` entry
  - d3-README.md:41 and :80
  - The new line also answers the Critic's open question: cases/d3-ac41/ moves with them, and so does d3-lib.mjs:207-213 (`unseen()`). Once those parts go, nothing S-019 keeps reads either.
  - The three test files now read "but for" the moved part in "Stand unchanged".
  - J9 gets one closing sentence, as AC41's has: S-019 builds the device log and its weekly link only. The count's reading of the logs is the count's own spec's, kept in J9 as its rule.
  - J9's count side and AC38's count kind are added to "What depends on the count".
- **Item 2 (note 2):** the header, "Plan review" and ruling F now say one focused review gates the freeze (L-0074, L-0075). On a PASS it is recorded as reviews/S-019/plan.md and S-019 freezes at draft 7. Ruling F keeps the owner's earlier words and adds a sentence saying L-0074 replaced them.
- **Item 3 (note 3):** each line the Critic named now says briefly that the count it leans on is the weekly count's own spec (L-0073) and waits for it. Those lines are M8's reading, the join row, the Known limit and the four risks.
- **Item 4:** a new section, "What changed from S-019's draft 6", lists every line moved or reworded and says nothing is added. The header and "Plan review" now say draft 7, after L-0075.

**3. Verified**
- Counts at a7de3350 and at draft 7: `AC: 53 J: 17 traces: 53` both times.
- `spec_check.py status`: `OK: every spec has a valid status and every ledger spec reference resolves`
- `v3_checks.py ready`: `OK: the project document's Part 1 is complete, or no spec is frozen yet`
- `v3_checks.py trace`: `OK: every criterion of a frozen spec traces to a value target`
- `spec_check.py frozen --base origin/item/P-005`: `OK: no frozen spec changed since the base ref`
- The facts check, run directly on the file: `facts: []`

**4. Undone**
- The freeze, which comes after the focused review passes.
- `v3_checks joins` still fails for S-019/J1 to J17 because their tests are not written yet; those are the Tester's to write after the freeze.

**5. Needed outside my lane**
- After the freeze, the Check author or Tester moves the named test parts, cases/d3-ac41/ and `unseen()` to the count's own spec when it is written.
- The fresh Critic's review.
- On a PASS, reviews/S-019/plan.md, then a new freezing commit for draft 7.

**6. Open questions**
- One judgement for the reviewer: the new J9 line under "What changed from S-018" says "Meaning changes: J9's reading side is not built here". J9's rule itself is unchanged.

**Lines moved or reworded**
- Header (:9): now draft 7 after L-0075, and the freeze gated by one focused review (L-0074, L-0075).
- "What changed from S-018":
  - Header line: `draft` until the draft 7 review passes.
  - Plan review line: adds L-0074 and L-0075.
  - Locked-checks line: names the moved parts.
  - New J9 line (draft 7).
- New section "What changed from S-019's draft 6".
- "What depends on the count" (in the draft 5 change section): adds J9's count side and AC38's count kind.
- "Plan review": now "Draft 7"; the draft 6 sentence reworded; adds L-0074, the draft 6 review's FAIL and L-0075.
- M8's reading: one closing sentence on narrowings (2) and (5).
- Join row ":180 … A target is missed": "this row waits for it".
- J9: one closing sentence.
- Locked checks: a new line after d3-ac41-unseen-count's, and three "but for" changes in "Stand unchanged".
- Known limit (when the desk lists each kind): "the report waits for it".
- Risks: "The phone flooded", "A step lost …", "A lawful resend …" and "A missing weekly device log …", each given a sentence that it waits for the count's spec.
- Ruling F: a closing sentence on L-0074 and L-0075.
