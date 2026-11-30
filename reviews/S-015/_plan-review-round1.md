# S-015 plan review, round 1 (9ade9abf): the Critic's return, verbatim

*Recorded by the Orchestrator (session_01QBwHGLXXkhRcVUApAfRHXs), 29 November 2026. Route plan-fail (round 1 of 3): back to the Definer. "What was done" is at the foot.*

Verdict: FAIL

I tried to refute specs/S-015.md (all 332 lines) and checked it against the item's plan, E1 and E2, the owner's rulings, the sort, the outside review, v56 with its build notes, library 71, the card map and the join-up form. It fails on three blocking findings:
- It misstates the owner's ruling on the workflows plan, in a way that reverses the ruled order.
- It requires a screen element the frozen design does not draw, and no ruling allows it.
- One criterion contradicts itself, so no check can be written from it.

The join-up review also cannot pass yet, because experiment E2's result does not exist.

## Blocking findings

**B1. The workflows ruling is misquoted: the spec says "build beside batch 1", but the ruling says build after it.**
- The spec says:
  - specs/S-015.md:264: "That is the owner's accepted cost of building beside batch 1 (decisions/questions/P-005-workflows-plan.md:11)".
  - specs/S-015.md:285: "the owner ruled the order (build beside batch 1)".
- The cited line says the opposite. Only the writing happens side by side: "Second half, side by side in the two repositories: S-013 rewritten to the frozen design and the sort, then to the Critic; and the operating model's version 3.8, batch 1 only (…). Then the desk takes 3.8 and P-005 builds M7, then M8. To avoid: more design rounds before the sort, and building before 3.8's first batch." (decisions/questions/P-005-workflows-plan.md:11)
- Why it matters: the spec presents cards that mostly read "not recorded" as a cost the owner accepted. The ruling avoids that cost. The sort ruling's own reason for putting the cards in batch 1 is that otherwise "M8's cards would show 'not recorded'" (docs/design/requests/2026-11-29-sort.md:78; decisions/questions/P-005-sort.md:9, "I agree with your recommendations").
- Nothing in the brief (specs/S-015.md:328-330) or the stop rule (:303) carries the ruled order.
- Fix: quote the ruling as it reads, and say that Build starts once batch 1 is in force. AC55 and J17's "not recorded until the record exists" can stay as the safety rule.

**B2. AC26's weekly prefilled link is not drawn anywhere in v56, and no ruling allows it.**
- AC26 (specs/S-015.md:86): "once a week it offers a prefilled link that commits that week's log…".
- I searched timeline-v56-craft.html for the weekly log, the device log and `value/P-005`. The only match is a quoted answer at line 11411.
- AC60 (:90) closes More with "and nothing else", so the link has no place there either.
- Ruling 2A (decisions/questions/P-005-s015-rulings.md:9, :13) covers only the items its question listed as "things v56 never drew". This one was not listed.
- The spec's own build notes say that a criterion which needs v56 changed "is a blocker for the owner, not a build choice" (:196). As written, this would surface as a blocker in Build.
- Fix: before freeze, put to the owner where the link is drawn (in v56's existing parts, or as a v57 drawing), as ruling 2 did. The same ruling can settle two smaller gaps (non-blocking findings 7 and 8).

**B3. AC60 promises four parts in More but names three.**
- specs/S-015.md:90: "it holds four parts: Notifications, …; Usage, …; Words, …; and nothing else (AC56)."
- The design's fourth part is "Mockup only" (docs/design/library/components/MoreSheet/README.md:8), which AC56 (:74) forbids building.
- A locked check cannot be written from this as it stands. Fix: "three parts".

## Non-blocking findings (carry as risks or fix with the revision)
1. **Stale fact on the accent.** specs/S-015.md:253 still says "the build uses the system font with P-001-redesign-type's accent kept". That is the freeze's reading (decisions/questions/P-005-freeze.md:15), which ruling 1A has replaced. It contradicts AC5 (:42), the build notes (:197) and the rulings section (:309).
2. **E2's registration does not carry ruling 4A.**
   - experiments/P-005-E2.md:24 still stops the work for "a waiting step … with no record of its time and who", with no exception for the handover kind.
   - AC46 (specs/S-015.md:93) and ruling 4A say E2 goes on.
   - Fix the registration before the run; it is "fixed before the run".
3. **Plan line citations resolve on main, not on the item branch.**
   - The spec cites "draft 6" with main's line numbers. The item branch holds draft 5, which is two lines shorter.
   - For example: specs/S-015.md:25 cites "lines 128-130", which are lines 126-128 in /home/user/wt-definer-S015/docs/projects/P-005.md. M8 is cited as "plan line 74" (:77) but is line 72 there.
   - The milestone wording is the same in both copies. Name the branch or update the plan on item/P-005.
4. **AC38 (:101) lists what stays on the device but leaves out the begun-action state** that AC22's Sent and Kicked-back lanes need (:82).
5. **Three wordings for the first message of a new session:**
   - AC21 (:81): "the handover's opening";
   - J6 (:164): "the handover's start prompt";
   - AskSheets/README.md:9: "the handover as its first message".

   Pick one so the check is unambiguous.
6. **AC20 (:80) points to a form that does not exist.** It says the core screens' new deploy and handover rows are "drawn in the form the Design sets", but no design draws core-screen rows. Name the core screens' existing row form instead.
7. **AC42's export (:141) names no place.** If it is a tool in src/tools, say so. If it is on screen, it is undrawn, like B2.
8. **AC48's line "what could not be found" (:58) is undrawn.** It is small; fold it into B2's ruling.
9. **AC5 (:42) calls `status-wait` both "soft yellow" and "amber".** Use one word.
10. **The build-note tally is off by one.** :20 and :196 say four notes are held as criteria and two more by criteria. :219 adds a third held by a criterion (AC57).
11. **Two build notes rest on a record I may not read.** Lines :214-218 cite "handoff part 22", which is the writer's context and outside my pack, so I could not verify them. :217's 23-point claim also reads differently from build-v56/README.md:20.

## Checks that held
- **Header milestones.** M6, M7 and M8 (:7) are P-005's own, in docs/projects/P-005.md:70-72 on the item branch. No milestone belongs to another item's plan.
- **Traces.** Every criterion is a When/then scenario with a trace to V7, V8 or V9.
- **Rulings quoted faithfully** (apart from B1 and finding 1):
  - P-005-s015-rulings 1A to 6A, matching the record's lines 12-17;
  - the sort's four rulings (AC50, AC51, AC55);
  - the freeze 1A to 3A (AC17, AC56, the build notes);
  - P-001-board-bounce, "A, changed by the owner" (AC22);
  - stop-4's answers 1 to 6;
  - the s011 and s012 rulings.
- **The sort.** Every Model row (25) and Both row (9) of docs/design/requests/2026-11-29-sort.md:18-63 has a place in AC55, with "not recorded" or the design's own words. A1 to A4, T2, T25 and T27 are left undrawn rather than shown as "not recorded", which matches the design: EventBubble/README.md:6-7 shows its tags only where something applies, and the card map (cards/README.md:31) shows challenged-or-tried only where a record holds it.
- **No batch field names assumed.** J1's and J16's field names are the desk's own forms, and J17 takes batch 1's names only once it lands.
- **The black box decoded.**
  - AC57 follows DecodedCard/README.md:6, :11 and the card map's shape at cards/README.md:24-43.
  - "Can't be undone" covers the four closing choices (:62).
  - Short cards carry no outlook (ShortCard/README.md:6).
  - The handover's sheet is a short card (AskSheets/README.md:12).
- **The rest of v56's text holds:**
  - PriorityList's order (:7) is J4's `rank`;
  - NeedsTab's sections (:8) are AC58's, with the examples left out;
  - BellSheet's and ProjectStates' first-open, checking, can't-read and nothing-waiting words are AC50, AC14, AC16 and AC54;
  - search is out (B7, AC56) and the open gate is an uncounted example (B1).
- **Registrations.** E1 and E2 both name S-015 on line 3, and E1's line 28 carries 4A.

---

# Join-up review — Design, 2026-11-29 (the Critic's, for the plan review of S-015)

## Design: the agreed screens or views, side by side
Screens checked, all in docs/design/mockups/timeline-v56-craft.html with library version 71 (docs/design/library/):
- home (DeskHome, PriorityList, WaitGroup, ProjectLine);
- Needs you (NeedsTab) and its sheets (AskSheets, GateOpen, KindSheet, DecodedCard);
- a project's page (TopPills, MapCard, BranchMap, the list, AtWork, AheadSection);
- the bell (BellSheet), More (MoreSheet) and Words (Glossary);
- the four states (ProjectStates) and the record reader (RecordReader).

Also checked: the card map (docs/design/cards/README.md), notifications (J5) and the widget's copy (J10). The core screens beside them until M10 are not redrawn by v56.

| Check | Result (pass, or what differs and where) | Fix |
|---|---|---|
| One meaning per colour or status signal | **Non-blocking, carried as a risk.** The library says blue "means one thing: selected, or now" (library/README.md:158), but v56 also draws it for the next gate (AheadSection:7) and the recommended choice (DecodedCard:6, AskSheets:5). Yellow covers waiting on you, a failed review (Gauge:9) and Sent, being recorded (NeedsTab:9, a yellow clock, though the owner has already acted). Green means moving on gauges and the at-work dot (Gauge:9, AtWork v37), while an event under way is grey (StatusMark:6, AC5). Every state carries its word, and ruling 1A takes the design's colours. | None for freeze; the gate's case names these as risks. |
| One navigation | **Blocking (B2).** No drawn place offers AC26's weekly log link, and More is closed by AC60's "nothing else". AC42's export and AC48's not-found line are also undrawn (non-blocking). Otherwise the navigation passes: two tabs, the round Now button, Back, both pills, the bell, More, the ? and notices opening at the step's address (J13). Two non-blocking differences remain: home's round button does nothing in v56 (minor 3), and the spec defines no behaviour for it, leaving it to the Design reviewer (:206); the core screens keep their own navigation until M10. | The owner rules where the link is drawn; the M9 and M10 spec retires the old navigation. |
| Consistent type, spacing and codes | **Passes, with build notes.** One font, the system stack (AC17, freeze 2A). Codes follow the plain words in grey (PlainTitle). One clock. Minors 8, 9 and 11 and v56's undone items are build notes. | Build notes. |
| No two screens doing the same job | **Non-blocking, carried as a risk.** Home's list, Needs you's Waiting on you and each wait sheet show the same rows by design, all from J4. The bell stays apart from Needs you by design (BellSheet:9). Until M10 the core screens also list what waits, and gain deploy and handover rows in a form no design draws (AC20, finding 6). | Name the core screens' row form; the M9 and M10 spec retires the core screens. |
| Every screen's data available from the records, or listed as a needed change | **Open; this blocks closing Design, not the spec.** The needed changes are listed: all 25 Model and 9 Both rows are in AC55, and the T28 kinds are accepted as "not recorded" (sort ruling 3). Whether the rest is truly available is unverified until E2's result exists (docs/handover/experiments/P-005-E2-result.md does not exist). Deploys and commit statuses also wait on the owner adding two read permissions (AC38), and at-work sessions rely on session lines reaching main while a session runs (AC49). | E2's result (AC46, J11), the two permission clicks, and batch 1. |

Needed changes to the records: the sort's Model and Both rows, each through its own route (docs/design/requests/2026-11-29-sort.md:18-63, batch 1 at :67-72); the T28 kinds as "not recorded" by the owner's acceptance; and anything E2 finds missing, each put to the owner (M6).

**Result:** the join-up review does not pass at this round. Row 2 is blocking (B2), and row 5 stays open until E2's result exists, so Design cannot be marked done on this review. Rows 1 and 4 and row 2's other differences go into the gate's case as risks.

## Sign-off
The owner's ruling at the gate: decisions/P-005/criteria-<n>.md, at the Build gate.

---

D-050: no finding implicates an earlier check of mine. S-013's plan review was a different, earlier session, and the defects above are in text new to S-015, or in text carried from S-013 that only became a defect against the design frozen since.

## Open questions
1. Does the workflows ruling's order mean Build of M7 and M8 waits until batch 1 is in force? If so, should the brief and stop rule say so (B1)?
2. Where does the owner want the weekly device-log link drawn, and is AC42's export a tool or a screen (B2, finding 7)?
3. Row 5 of the join-up review: will the plan review that closes Design be run again once E2's result exists?
4. The spec's open questions 6 to 9 still go to the owner at the scenario card. None of them affects this verdict.

Files read:
- /home/user/wt-definer-S015/specs/S-015.md
- /home/user/wt-definer-S015/docs/projects/P-005.md
- /home/user/wt-definer-S015/experiments/P-005-E1.md
- /home/user/wt-definer-S015/experiments/P-005-E2.md
- /home/user/wt-definer-S015/reviews/S-013/plan.md
- /home/user/Service-Desk/decisions/questions/P-005-workflows-plan.md
- /home/user/Service-Desk/decisions/questions/P-005-s015-rulings.md
- /home/user/Service-Desk/decisions/questions/P-005-sort.md
- /home/user/Service-Desk/decisions/questions/P-005-freeze.md
- /home/user/Service-Desk/decisions/questions/P-001-redesign-type.md
- /home/user/Service-Desk/docs/design/requests/2026-11-29-sort.md
- /home/user/Service-Desk/docs/design/audit-2026-11-29-v55-outside.md
- /home/user/Service-Desk/docs/design/mockups/build-v56/README.md
- /home/user/Service-Desk/docs/design/mockups/timeline-v56-craft.html (searched, not read whole)
- /home/user/Service-Desk/docs/design/library/ (README and component cards)
- /home/user/Service-Desk/docs/design/cards/README.md
- /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md

## What was done
Route plan-fail, round 1 of 3: back to the Definer with this verdict. B2 and the Critic's open question 2 (with findings 7 and 8) need the owner's ruling first; it is put to the owner in the Chief of Staff's session, filed as questions/P-005-s015-undrawn.md. Open question 1: yes, by the workflows ruling's own words, Build waits until batch 1 is in force; the Definer quotes it so (B1).
