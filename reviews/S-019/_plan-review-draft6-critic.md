# S-019 plan review, the focused review of draft 6 (a7de3350): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Critic, read-only, from 04:26 UTC, in a checkout without docs/briefs/ and docs/reports/, on the brief docs/briefs/P-005-S-019-critic-6.md (L-0074). Its verdict is FAIL, so it goes back to the owner. Its return follows unchanged.*

---

Verdict: FAIL
Outcome: Draft 6 takes the count out of the criteria, joins, rulings, areas, facts and risks cleanly, and both new pieces of line evidence hold, but its locked-check list still keeps three tests unchanged that run or need the weekly count, so a frozen S-019 would lock checks that cannot pass without building the count it no longer builds.

I read my brief and the spec at /tmp/claude-0/s/639346606870/scratchpad/wt-s019e/specs/S-019.md: lines 1-82, 295-296, 342, 359, 365-373, 398, 401-443, 561, 603-611, 661-817 and 818-937. I also read these files in the checkout:
- tests/acceptance/S-018/d3-j9-device-log.test.mjs
- tests/acceptance/S-018/d3-ac38-limits.test.mjs
- tests/acceptance/S-018/d3-ac45-notes.test.mjs
- tests/acceptance/S-018/d3-README.md:36-43
- d3-lib.mjs, found by searching (lines 207-213)
- src/lib/github.js:30-129
- src/lib/configcheck.js:1-110
- src/config/projects.json
- .github/workflows/desk-notify.yml:106

And in /home/user/Service-Desk:
- reviews/S-019/_plan-review-draft5-critic.md
- reviews/S-019/_plan-review-confirm-critic.md
- decisions/questions/P-005-s019-count-stop.md
- decisions/questions/P-005-s019-freeze-gate.md

I changed no file.

## Findings

**1. BLOCKING: three locked checks the spec says "stand unchanged" run or need AC41's count (S-019.md:686, against :439, :443, :673, :79).**
- **d3-j9-device-log.test.mjs:109-126.** These four tests ("The count's side of J9, on the AC41 case") each call `unseen()`. That is AC41's count, kind `unseen-count`, run on cases/d3-ac41 (d3-lib.mjs:207-213). The file's header calls J9 "the device log -> its weekly commit -> the unseen count".
- **d3-ac38-limits.test.mjs:16.** This runs the kind `unseen-count` on `loadCases('d3-ac41')[0]` and asserts that it ran.
- **d3-ac45-notes.test.mjs:32-34.** This requires the operating notes to say how to run "the unseen count" (`['unseen count', 'ac41']`). AC45 (:443) and the change list (:78) say that note goes with the count.
- Line :686 names all three in "Stand unchanged, by file". Line :673 says d3-ac41-unseen-count.test.mjs moves "whole" and that "S-019 builds no count". So either the moved test's case directory goes with it, and J9's and AC38's tests throw "cases/d3-ac41 holds no case", or it stays, and those tests run a count kind S-019 builds no code for. Either way the Build cannot pass them without building the count.
- The spec text has the same gap. J9 (:608) still joins the device log "→ the unseen count (V8; AC26, AC41)", says "AC41 reads every version of each file", and lists count-side cases in its own `join-test: S-018/J9`. Yet the list "What depends on the count, and what it shows without it" (:79) names J12, AC43, AC50 and AC60, and neither J9 nor AC38's count kind.
- The contract rows that go with them are untouched: d3-README.md:41 (`cases/d3-ac41/`, "AC41's whole test list and J9's awkward cases") and its row for AC41 at :80.
- This is focus item 1: something left in the spec still reads the count, and the locked-check list contradicts the removal. A likely fix, which only moves lines and adds no criterion:
  - Name d3-j9-device-log.test.mjs:109-126 as moving with the count (J9's count side), with the rest of the file standing.
  - Name d3-ac38-limits.test.mjs:16 (the `unseen-count` kind) as moving.
  - Name d3-ac45-notes.test.mjs:34's `unseen count` entry as moving, with :32's title.
  - Name d3-README.md:41 and :80 with them.
  - Add J9's count side and AC38's count kind to :79.
- Whether that is a small fault under the rounds rule (:814) is the Chief of Staff's call. By the freeze-gate ruling, this FAIL goes back to the owner.

**2. Non-blocking: the freeze lines still say "with no further review round", which L-0074 replaced (S-019.md:9, :296, :925).** The freeze-gate record says L-0074 "replaces L-0073's 'with no further review round'". Draft 6's header, "Plan review" and ruling F still describe a freeze confirmed only by the Chief of Staff's diff. Nothing in the criteria reads these lines, but the record of the freeze should say that one focused review gated it.

**3. Non-blocking: some lines still lean on AC41's count as if S-019 ran it, without the draft 6 note.**
- Risks: :794 (the flood risk, "AC41 lists each repeat"), :795, :802 and :803 ("A missing weekly device log hiding a miss: AC41 counts nothing as shown").
- M8's reading at :359, narrowing (2) and "AC41 counts such a step".
- The Known limit at :780 ("reported with the first week's count").
- The join row at :561.

Each mitigation rests on a count S-019 no longer builds, so each risk is not mitigated until the count's own spec is built. None contradicts AC41's rule, which stays as written (:439). A short "(the weekly count's own spec, L-0073)" on each, or one line in Risks, would make it plain.

## Focus item 1, the rest
- **The count's step, the 35-day keep and its reach are gone.**
  - The retention is back to 7 days in J5 (:604), the areas (:701) and the fact on today's job (:719). desk-notify.yml:106 reads `retention-days: 7`, so the citations are correct.
  - The flood risk says "7 days" again (:794).
  - "26 days", "35 days" and "count on log" now appear only in history and ruling lines (:84-97, :896, :919-920).
- **J12 (:611):** says plainly that no V8 line is appended, and the desk shows "not yet measured" by J12's own awkward case.
- **AC43 (:441):** says plainly that V8 shows "not yet measured" by AC43's own rule for a target with no entry. Its test is unchanged.
- **AC50 (:342) and AC60 (:372):** give the run's clear counts and "not recorded" for which steps, because the desk holds no key that opens the sealed lines.
- **AC45 (:443):** says plainly that the note goes with the count, but see finding 1 for its locked check.
- **AC41 (:421, :439):** builds no count, its rule is kept for the later spec, and the test sentence is declared not built here.
- **J5 (:604):** "opened as the weekly count's own spec (L-0073) says". The J5 test opens the sealed record only for the test.
- **Stop rule (:814):** no longer cites open question 29.
- **Rulings:** 29 (:896), the confirmation stop (:920) and S2 (:888) each carry to the later spec.
- **Locked-check list:** d3-ac41-unseen-count.test.mjs is moved (:673). The exception is finding 1.

## Focus item 2 (nothing added)
I found no new criterion, rule or check. The draft 6 sentences in AC41, AC43, AC45, J5, J12, the areas and the rulings each state what is removed and why. The "New checks" paragraph (:684) holds nothing new for the count.

## Focus item 3 (the two facts)
- **:713:** the line evidence supports it.
  - src/lib/github.js:38-41 sets `J1_REQUEST_LIMIT = 30`, with the optional `jobs` part "answered `null` when it would take the call past 30".
  - :98-123 is `urlsFor`, a fixed set of URL builders.
- **:717:** the line evidence supports it.
  - configcheck.js:6 has `MAX_PROJECTS = 5`, and :93 tests `c.projects.length` alone.
  - :16-26 fails any portfolio key other than `repo` and `defaultBranch`, "the portfolio is never a project". The same-repo check sits at :31-33, outside the cited range, but the cited docstring (:16-18) states it.
  - projects.json:18 is the top-level `portfolio`.

## Focus item 4 (earlier findings)
- **Draft 5 review, finding 1 (no age limit on a recount; no lasting memory of counted weeks):** moot, since AC41's "When it runs" is gone.
- **Draft 5 review, finding 2 (the 26-day arithmetic):** moot.
- **Draft 5 review, open questions (the repository's retention setting allowing 35 days; reading about 2,000 artifacts in one run; a cumulative counted record):** moot, since the retention is back to 7 and no count runs.
- **Confirmation review, finding 1 (the count running before the week's log can land):** moot.
- **Confirmation review, findings 2 and 3:** still done. The ruling on 28 says the deploy sending is "narrower than today's sender" (:895), and the kept questions are "superseded by its ruling and kept only as it was put, its 'Meanwhile' included" (:893, :907).

## Open questions
- Should cases/d3-ac41/ move with the count's test, or stay as a shared case? The answer decides whether J9's and AC38's tests fail by a missing case or by a missing count kind. It does not change finding 1.
- J9's text (:608) keeps "AC41 reads every version of each file" as a statement of how the count reads the logs. Is that meant to stay as the rule for the later spec, as AC41's does, with S-019 building only the log and its link? If so, J9 should say it in one line, as AC41 does at :439.
