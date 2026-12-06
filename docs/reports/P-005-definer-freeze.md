I've frozen S-020 at draft 4 (`status: frozen   frozen_at: 2026-12-06`), but nothing is committed: this folder is not a git repository, so the freezing commit still has to be made.

## 1 What I changed
Only `specs/S-020.md`:
- **Status line:** now `status: frozen   frozen_at: 2026-12-06`, in the same form S-018 and S-019 use.
- **Citations (review note 1):** in "The three checks stop card 11 found wrong", item 1, the three citations that pointed at line numbers of `reviews/S-020/plan.md` now cite the records themselves:
  - `tests/acceptance/S-019/README.md:118`
  - the `cases/d3-ac40` files
  - `tests/acceptance/S-018/d3-ac40-wait-count.test.mjs:16` and `:26`
- **Stale wording (review note 2):** removed "the README is not in the Definer's pack" from item 1.
- **Open question 38:** added that the spec freezes without deciding the notes' item 4. The notes are still not in my pack; those points change no criterion, and routing them is the Chief of Staff's.
- **"Plan review":** records round 3's PASS and the freeze. The note on S-018 now says "draft 4, frozen", and the brief for the surface owner names the frozen spec.
- **New section "What changed from S-020's draft 3":** one line for each of the four review notes, the review's two open questions, open question 38 and the freeze.

No criterion, join, area, fact, risk or owner's ruling changed.

## 2 Why
- Round 3 of the plan review passed (`reviews/S-020/plan.md`), so the freeze gate (D-043) has the reviewer's PASS it needs.
- Under stop card 11 ("checks-wrong"), the criteria are S-019's, unchanged.
- The owner's ruling on S-021 (`decisions/questions/P-005-s021-freeze.md`) expects S-020 to be frozen before S-021's citations are re-pinned to its lines.
- Notes 1 and 2 were wording fixes with no change of meaning. Notes 3 and 4 needed no change: note 3 is for the review of the checks, and note 4's paragraphs are S-019's text, kept word for word.

## 3 What I verified
- **S-019 comparison:** the review said it had not compared the criteria and join text with S-019. I extracted four sections from both specs and diffed them. All four are identical: Acceptance criteria (143 lines), Join sheets (188), Areas touched (15) and Facts relied on (83). This is recorded in the freeze line.
- **No line citations of the review file left:** `grep -c 'reviews/S-020/plan.md:[0-9]'` → 0.
- **Only the intended lines changed:** a diff against my backup shows changes at lines 3, 19, 31–40 (the new section), 399, 794, 1056 and 1387.
- **E1:** `experiments/P-005-E1.md` already names `specs/S-020.md` (line 3, and its amendment of 6 December).

## 4 What is undone
- **No commit.** Committing to `build/definer/S-020` as `definer <definer@agents.invalid>`, with the `Agent-Session:` and `Spec: S-020` trailers, still has to happen.
- **Line numbers:** the new 11-line section moves every line after line 30, including the criteria. Nothing inside S-020 or the registrations cites S-020 by line number, but S-021 does.
- **Item 4 of stop card 11's notes** is still not decided.

## 5 Needed outside my lane
- **Orchestrator / Chief of Staff:**
  - make the freezing commit, merge it into `item/P-005` with a ledger entry, and run `v3_checks freeze`
  - re-pin S-021's eleven citations of S-020 to the frozen lines
  - route the non-blocking points in item 4 of stop card 11's notes (`decisions/P-005/stop-11-notes.md`, not in my pack), for example into the Check author's brief
- **Check author / review of the checks:**
  - state one form for `S018_CLONES` in the tests
  - confirm the pattern `^PF origin/main queue/[^/]+: no group$` hides no stray non-card file
  - confirm `src/lib/records.js:21` (this one is the Builder's)

## 6 Open questions
- No owner record specifically authorises freezing S-020. I froze it on the plan review's PASS, the criteria being unchanged from S-019 (whose freeze needed no further question), and on the S-021 ruling's expectation. If the Chief of Staff wants an explicit owner ruling first, the status line goes back to `draft`.
- Nothing in `tests/` is in my pack, so the README, cases and test lines now cited directly are the Critic's reading, not mine.