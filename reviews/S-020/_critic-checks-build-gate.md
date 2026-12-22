Verdict: PASS
Outcome: All three corrections do what L-0100 licenses and still fail a list or Words sheet that breaks S-022 AC1/AC2 or v56; six findings, none blocking.

Scope and limits: the brief was read-only. I compared the checkout (/tmp/claude-0/s/249873984055/scratchpad/wt-critic-ca, build/check-author/S-018-fix at 4e2a94a9) against /tmp/claude-0/s/249873984055/scratchpad/wt-item, which I took to be the base. I could not run git or node, and src/ was removed, so no test was run by me. Whether the plan-order case now passes against the build is not confirmed here.

1. Each change against the licence (not blocking).
- d2-ac47-numbers.test.mjs: only the comment at :195 changed.
- d2-ac12-13-53-56-words.test.mjs: `enclosing` at :26-31 (still 6 lines, so later line numbers are unchanged), plus :123, :133, :135, :137 and :141.
- Every copy of the words test has the same five lines (S-020's at :112, :122, :124, :126 and :130; S-019's at the same lines).
- Both copies of the plan-order case changed (S-018 and S-024), and so did d2-README.md:103 and review-rubric-d2.md:37.
- All of this matches S-022 AC1/AC2 (specs/S-022.md:42-43), S-020 AC53 (:450) and v56 (:8664-8693, :12019-12048).
- Beyond the literal licence: S-019's copy (tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs:112, :122-130) was also changed. L-0100 (docs/LEDGER.md:1334) and the answer record (P-005-words-sheet.md:1) name only "S-020's and S-018's copies". It is the same test under the same ruling (the option as put said "corrects the test to v56's order and words"), and your brief names it. I suggest a ledger note so the record covers it.

2. Plan-order case (not blocking).
- The `Spec: S-014` trailer was added to a5bf98b8's `commit.message` only (cases/d2/S018-D2-levels-plan-order-altered.json:4668; S-024 copy :4678). `verification.payload` keeps the real message (:4679).
- The change is declared in `about` (:5) and `altered` (:4808; S-024 :4953).
- d2-README:28 lists `altered` as a case field and sets no one-change limit for d2. README.md:58's "one change" rule covers cases/j1, j2 and ac8 only. So this is within the case form, and within L-0100 (1).
- The S-024 copy keeps S-018's `altered` text as a prefix, followed by its own S-024 note, as s024-ledger.test.mjs:147-152 requires. S018-D2-levels.json itself is untouched.
- specs/S-014.md in the case reads `milestones: M4`, and P-003's plan ties M4 to Build (Build-2's why).
- It cannot pass by comparing nothing. :245 still needs at least one "plan order" comparison. :237-241 still need M10 and M9 rows, inside one phase, with M10 numbered first. The trailer names M4, so M9 and M10 stay not begun.
- Wording: `about` (:5) still opens "S018-D2-levels with one change" but now describes two.

3. The "under M4" check (not blocking).
- `enclosing` (d2-ac12…:26-31) now places an event by the number on its row: 3 or more parts means the milestone row with that number's first two parts.
- So if the owner's commit, or a host it is rolled into, carries an M4 number (3.x.n), :38 still fails.
- A one-part (project-level) or two-part (phase-level) number gives no milestone. That matches AC2, and the S-014 commit c67094e4 would then fail :34.
- Weak spot: if a row's number claims a milestone that is not drawn, the check returns null and passes silently. d2-ac47-numbers.test.mjs:141-144 catches such a row.

4. Words sheet (not blocking; three weak spots in the checks).
- The order Who does the work, Stop card, Strike, Tests, Automatic checks matches v56: PWGL :8665/:8679/:8681, and B3 :12041-12042. The old card-map order now fails at :136-137.
- "The workers are AI" and "an AI assistant (a Claude session)" are v56's :8666 words.
- Weak spot (a): the "Orchestrator" exemption at :123 (S-019/S-020 :112) only applies to an address ending in "words", but `places()` (:112-115) never includes the Words sheet. So the exemption never fires, and no test checks that the Words sheet names the Orchestrator only in the scheduler's entry. This was already true before the change. Only rubric D2-16 (review-rubric-d2.md:37) holds "and nowhere else".
- Weak spot (b): the roles check (:140-141) looks for each name anywhere in the whole sheet's text. In v56, "spec writer" appears in Strike's text (:12038), "test writer" in Tests' (:12041), "builder" in Test writer's (:12025), and "reviewer" (with "the" dropped) in "Plan reviewer" (:8670). So a sheet missing those entries would still pass. Most of this predates the change; dropping "the" was needed to match v56's names.
- Weak spot (c): the test title at :129 still reads "AI sessions … in the card map's order".

5. Copies kept alike (no issue).
- `HAND` is unchanged in s020-ledger.test.mjs:80 and s019-ledger.test.mjs:73.
- Every copy changed the same lines identically, so the comparison with S-018's current file (s020-ledger :82-100) finds nothing stray. No address outside `#/t/` was added (:104). Line numbers 153-155, 190, 193 and 223 still hold the same code.
- review-rubric-d2.md:37 (D2-16) matches the test: v56's order and words, L-0100, and the scheduler's bracketed Orchestrator.

6. Not verified here.
- Whether the build draws M9 and M10 as numbered rows inside a drawn Build phase, which the plan-order case now depends on.
- Whether the "Orchestrator" failure the owner was told about came from a place `places()` checks, such as #/more. If it did, the dead exemption in finding 4(a) would leave it red. Please confirm with a run of the S-018, S-019, S-020 and S-024 suites before the join.
