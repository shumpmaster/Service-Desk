# S-019 draft 8: the Definer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. Brief: docs/briefs/P-005-S-019-definer-8.md (L-0076). The commit is d8300c79 on build/definer/S-019, pushed as a backup. Its return follows unchanged.*

---

**S-019 draft 8 is committed as d8300c79 on build/definer/S-019, on top of bc2ee820.** I changed only `specs/S-019.md`: 67 lines added, 36 removed. The status stays `draft`. I did not push or merge, and I edited no test, case or library file.

## Six-part contract

**1. Changed.** All in `specs/S-019.md`; the full list of lines is at the end.
- **Moved (in "Locked checks whose meaning S-019 changes" and "Stand unchanged, by file"):**
  - the named `unseen` import on d3-j9-device-log.test.mjs:10 moves with :109-126; the rest of :10 stands, and the header comment :2-6 is named as tidied with it;
  - `unseen()` is now d3-lib.mjs:207-216, not :207-213;
  - d3-README.md:88's four moved tests (:110, :115, :120, :123) move with :41 and :80;
  - d3-README.md:164 (open point d3-19, which only the count reads, and which goes with S2) also moves. The search found it; no reviewer had listed it.
- **Noted, standing:** d3-README.md:27, :38, :43, :57, :148 and :153. Of these, :43, :148 and :153 were found by the search. The `loadCases` import at d3-ac38-limits.test.mjs:9 is named as left: still exported, unused once :16 goes, harmless.
- **Spec lines that lean on the count now carry a note.** Each says the count is the weekly count's own spec (L-0073) and that what rests on it waits for that spec. The lines are listed in the last section.
- **Reworded:**
  - J9's title line keeps "→ the unseen count" and now says that part is the weekly count's own spec's;
  - the preamble of "What changed from S-018" now says "as of draft 8" and "the next seven sections", and that those sections are a record, not a rule;
  - the header, "Plan review" and ruling F now say draft 8 after L-0076.
- **New section:** "What changed from S-019's draft 7" lists every line moved, noted, reworded or left.
- **Added:** no criterion, rule or check.

**2. Why.** The owner chose "Full sweep next session (Recommended)" (L-0076). This draft follows brief 8 and the draft 7 review's findings 1 to 5 and its two open questions.

**3. Verified.**
- After the edit I searched again and ran a script over the spec. Every remaining hit is in one of these:
  - the change-record sections, lines 21-337 (their preamble now says they are a record);
  - AC41 itself, lines 461-482 (its opening and last paragraph give it to the count's own spec);
  - the questions as draft 3 put them (their header now carries the note);
  - a line carrying the note, or the list of what moves.
- The only exceptions are lines that do not name the weekly count:
  - :768, a fact that one list can feed "the counts" in general, AC40's included;
  - :855, "unseen" as an ordinary word;
  - :1005, :1007 and :1011, the census's counts of files.
- In tests/acceptance/S-018/ every hit is classed as moved, noted or incidental, with nothing left over. Every hit left in a test file S-019 keeps as standing is outside the moved ranges.
- `spec_check.py status`: OK. `spec_check.py facts --base bc2ee820`: OK. `surface_guard.py diff --range bc2ee820..build/definer/S-019 --branch build/definer/S-019`: OK.
- The commit uses the definer identity and the brief's three trailers. Following the project's CLAUDE.md, I added no AI co-author line.

**4. Not done.** No push, no merge, no test run (only the spec changed). The test files themselves are unchanged: the moves are instructions to the Check author and to the count's own spec. That spec is not written.

**5. Needed outside my lane.**
- The Check author has to edit S-019's checks:
  - drop `unseen` from d3-j9:10 and tidy its header :2-6;
  - remove d3-lib.mjs:207-216, d3-ac38:16 and the d3-ac45:32-34 entry;
  - correct d3-README.md :41, :80, :88 and :164.
- The weekly count's own spec takes cases/d3-ac41/, d3-ac41-unseen-count.test.mjs, `unseen()`, the `unseen-count` contract and open point d3-19.
- One focused review by a fresh Critic.

**6. Open questions.**
- **d3-README.md:27** (the `unseen-count` kind's whole contract). Brief item 3 says to note it, so I did. By item 2's own rule it "describes" the count and would move. I made it noted; the reviewer may prefer it moved.
- **The J12 sample record** (cases/d3-j12, :10) holds two V8 lines whose `source` is a "-ac41.json" file. I classed it incidental: AC43's view test reads them as entries in J12's form and works out no figure. S-019's J12 itself holds no V8 line until the count's spec is built.

## First search (draft 7, bc2ee820)
Each term was searched case-insensitively over `specs/S-019.md` and `tests/acceptance/S-018/`: `grep -rniF -- "<term>"` for the plain terms, and Python regexes for the proximity terms. The script is /tmp/claude-0/s/177609107540/scratchpad/sweep/search.py.

Hits in the spec:

| Term | Matches | Lines |
|---|---|---|
| `unseen` | 24 | 15 |
| `unseen-count` | 10 | 9 |
| `unseen count` | 9 | 8 |
| `d3-ac41` | 10 | 7 |
| `AC41` | 124 | 66 |
| `weekly count` | 49 | 39 |
| `weekly alert count` | 0 | 0 |
| `AC41's count` | 21 | 16 |
| count near V8 | 24 | 18 |
| miss near alert | 0 | 0 |
| the count's other names ("both counts", "V7 and V8 counts", "the counts of AC40 and AC41", "AC41 lists", "cause (a)" to "cause (e)") | 19 | 11 |

Hits in tests/acceptance/S-018/ (these files are unchanged by draft 8):
- **`unseen`:** d3-README 3, d3-ac38 1, d3-ac41 test 10, d3-ac45 2, d3-j9 7, d3-lib 2; 22 case files, 1 each.
- **`unseen-count`:** README 2, ac38 1, ac41 test 1, j9 1, lib 1, cases/d3-ac41 1.
- **`unseen count`:** ac41 test 1, ac45 2, j9 1.
- **`d3-ac41`:** README 2, ac38 1, ac41 test 2, lib 2, cases/d3-ac41 1.
- **`AC41`:** README 9, ac38 1, ac41 test 10, ac45 1, j9 3, lib 3; cases d2/from-d3 9, d3-ac40 3, d3-ac40b 1, d3-ac41 3, d3-ac57b 1, d3-j12 1, d3-j4 24, d3-steps 2, j1 4.
- **`weekly count`:** cases only (d2, d3-ac40b, d3-j4, j1, j16).
- **`AC41's count`:** d3-lib 1.

## Second search (draft 8, d8300c79), same terms

| Term | Matches | Lines | In the spec |
|---|---|---|---|
| `unseen` | 139 | 73 | 46 |
| `unseen-count` | 21 | 19 | 13 |
| `unseen count` | 15 | 14 | 11 |
| `d3-ac41` | 20 | 17 | 12 |
| `AC41` | 356 | 167 | 182 |
| `weekly count` | 177 | 147 | 81 |
| `weekly alert count` | 1 | 1 | 1 (the new section's list of search terms) |
| `AC41's count` | 41 | 35 | 40 |
| count near V8 | 112 | 61 | 34 |
| miss near alert | 96 | 53 | 1 (the new section) |
| other names | 72 | 39 | 35 |

Test-file hits, by class:

| Class | File | Hits |
|---|---|---|
| moved | d3-ac41-unseen-count.test.mjs | 19 |
| moved | d3-j9-device-log.test.mjs | 9 |
| moved | d3-lib.mjs | 5 |
| moved | d3-ac45-notes.test.mjs | 2 |
| moved | d3-ac38-limits.test.mjs | 1 |
| moved | d3-README.md | 3 lines |
| noted | d3-README.md | 5 lines (plus :43, added after the script run) |
| moved | cases/d3-ac41/ | 4 |
| incidental | cases d2/ 41, d3-j4/ 73, j1/ 22, d3-ac40/ 3, d3-ac40b/ 4, d3-ac57b/ 2, d3-j12/ 1, d3-steps/ 2, j16/ 1 | — |
| unclassed | — | 0 |

## Classification table
Line numbers are draft 7's, then draft 8's.

**Spec**

| Line(s) | Text | Class |
|---|---|---|
| 5→5 | the mechanism: "give the counts for V7 and V8" | note (new; found by search) |
| 9→9 | preamble on the move to the count's spec | record; reworded for draft 8 |
| 22-61 (S-018 list, at :36, :37, :44, :52, :53, :58, :60) | change lines | record (the preamble says so); :23, :24, :52, :60 reworded; :57 new |
| 65-93→95-123 | draft 6 and draft 5 sections | record and list of moves; :67→97 range corrected; :92→122 sentence added |
| 98-188→128-218 | drafts 4 to 1 sections | record |
| 309→339 | Plan review | record; reworded |
| 372→402 | M8's reading: (2), (5), the handover in "the V7 and V8 counts" | note (extended) |
| 377→407 | AC22: "the counts of AC40 and AC41" | note (new) |
| 378→408 | AC23: exceptions (a) to (c), cause (d), the 5-minute miss, the filter's steps | note (new) |
| 415→445 | "the reports of misses" | note (new) |
| 423→453 | AC40's spell: "5 minutes (AC41)" | note (new) |
| 431→461 | AC41's opening, "the unseen count" | note (new); the AC41 body (:434→464, :452→482) is the count spec's section |
| 454→484, 456→486, 574→604, 624→654 | AC43, AC45, join row :180, J12 | note (already there) |
| 616→646 | J4: "the counts (D3)", "AC40 and AC41 take the whole list" | note (new) |
| 617→647 | J5: AC41 lists causes (a) to (d) | note (new; a note in the middle was already there) |
| 621→651 | J9: title and closing sentence | reworded (title says that part is the count's spec's; closing names :10 and :2-6) |
| 686, 687→716-718 | locked-check moves | moving list (rewritten; noted list added) |
| 700→731 | stand list | moving list (d3-j9 :10 and :2-6; d3-ac38 :9 left) |
| 715→746 | areas, retention | note (already there) |
| 737→768 | fact: one list feeds "the counts" | left: the counts in general, AC40's included |
| 789→820 | Known limit: AC40 and AC41 on a full clone | note (new; found by search) |
| 794→825 | Known limit: when the desk lists each kind | note (already there) |
| 796→827 | overlap: "AC41 lists them" | note (new; finding 4) |
| 808→839, 809→840 | flood; step lost | note (already there) |
| 810→841 | begun step stays "in the counts" | note (new; found by search) |
| 813→844 | handover "listed apart in both counts" | note (new; finding 4) |
| 815→846 | "listed as cause (c)" | note (new; finding 4) |
| 816→847, 817→848 | lawful resend; missing log | note (already there) |
| 824→855 | "unseen" as an ordinary word | incidental (plain word) |
| 837→868 | ruling 4A: "the V7 and V8 counts" | note (new) |
| 897→928 | rulings beside S-018: S points "to the M9 and M10 spec" | note (new: S2 goes with the count, as :933 says) |
| 898→929 | K10 and C1: "the counts still list every deploy" | note (new) |
| 902→933 | S2 | moving list (already there) |
| 909→940 | ruling 28: "and AC41" | note (new) |
| 910→941 | ruling 29 | note (already there) |
| 913→944 | ruling 32: "in AC40 and AC41" | note (new) |
| 921→952; 922, 923, 928→953, 954, 959 | questions as draft 3 put them | header note (new) covers them |
| 934→965, 938→969, 939→970 | the S rulings, F | note (already there); F reworded |
| 946→977 | open question 9: V8 misses, "no device log" | note (new) |
| 947→978 | open question 11: "count as not shown, AC41" | note (new) |
| census :1005, :1007, :1011 | "counts" of files | not the weekly count |

**tests/acceptance/S-018/**

| Line(s) | Text | Class |
|---|---|---|
| d3-ac41-unseen-count.test.mjs, all (:1-5, :9, :11, :22-72) | the count's test | moves (whole, since draft 6) |
| d3-j9-device-log.test.mjs:2, :5, :6 | header: "→ the unseen count", kind `unseen-count`, "AC41 case" | moves (tidied with :109-126) |
| d3-j9-device-log.test.mjs:10 | `import { …, unseen }` | moves (named import only) |
| d3-j9-device-log.test.mjs:109, :111, :115, :116, :121, :124 | count side | moves (:109-126) |
| d3-ac38-limits.test.mjs:16 | `['unseen-count', …loadCases('d3-ac41')]` | moves |
| d3-ac38-limits.test.mjs:9 | `loadCases` import (not a search hit) | left: still exported, unused, harmless |
| d3-ac45-notes.test.mjs:32, :34 | "the unseen count", `['unseen count','ac41']` | moves (:32-34) |
| d3-lib.mjs:207, :209, :210, :213 | `unseen()` | moves (:207-216) |
| d3-README.md:41, :80 | `cases/d3-ac41/`; AC41's row | moves |
| d3-README.md:88 | J9 row's :110, :115, :120, :123 | moves (its :35, :46, :55, :81 stand) |
| d3-README.md:164 | d3-19, AC41's "showed up late" cause | moves (found by search) |
| d3-README.md:27 | `unseen-count` kind contract | noted (per brief item 3; see open question) |
| d3-README.md:38 | d3-steps "used by J5, AC22, AC41 and J9" | noted |
| d3-README.md:43 | brief 3c: "P-001-dor-4 a gate in AC41's case" | noted (found by search) |
| d3-README.md:57 | "AC41's run and device logs" | noted |
| d3-README.md:148 | d3-3, AC41's due time beside J4's | noted (found by search) |
| d3-README.md:153 | d3-8, AC41's logs beside J5's and J9's | noted (found by search) |
| cases/d3-ac41/…three-weeks.json:2, :3, :431, :433 | the count's case | moves |
| cases/d2/ (… :96, :97, :107, :108, :386-400, :48-52) and from-d3 (:11, :120-153, :139, :140, :312, :323, :370, :402, :413) | copies of the plan ("none of it goes unseen (V8)"), ledger entries on other projects' weekly counts, S-012 question texts naming AC40 and AC41 | incidental: records that D2 and J4 tests read as records |
| cases/d3-j4/ (same lines as from-d3, plus :88, :89, :149-153, :370 across 13 files) | same copies | incidental: J4's records, not read as the count |
| cases/d3-ac40/ :55 (3 files); d3-ac40b/ :55, :889 | S-012 question text; "card fix's weekly count" | incidental: AC40's records |
| cases/d3-ac57b/ AC57B-gate.json:6, AC57B-question.json:6 | gate text "none unseen"; "BLAST RADIUS … AC41" | incidental: card text AC57 decodes |
| cases/d3-j12/ J12-sample-record.json:10 | sample V8 lines with source "-ac41.json" | incidental: AC43's view reads them as J12 entries and works out no figure |
| cases/d3-steps/ S018-D3-steps.json:4, :8 | the case's "about" and spec citation | incidental: J5 and J9 read only `steps` |
| cases/j1/ (:48-51, :67, :93-153, :202, :856, :922, :923, :1618, :150-155, :37, :43, :125, :135, :138, :141, :98) | ledger entries, reviews, specs copied as records; commit ids with "ac41" in the hex | incidental: J1's records and hashes |
| cases/j16/ J16-start-end.json:44 | handover "the weekly count rerun" | incidental: session record |

## Lines moved, noted or reworded in the spec (draft 8 numbers)
- **Moved:** :717 (now names d3-j9 :10 and :2-6, d3-lib :207-216, d3-README :88 and :164), :731 (stand list), :97 (range corrected in the record).
- **Noted, new:** :5, :402 (extended), :407, :408, :445, :453, :461, :646, :647, :718, :820, :827, :841, :844, :846, :868, :928, :929, :940, :944, :952, :977, :978, and :122 (sentence added).
- **Reworded:** :9, :22, :23, :24, :52, :57 (new line), :61, :65-93 (the new draft 7 section), :339, :651, :970.

## Files
- /tmp/claude-0/s/177609107540/scratchpad/wt-definer/specs/S-019.md
- /tmp/claude-0/s/177609107540/scratchpad/sweep/search.py
- /tmp/claude-0/s/177609107540/scratchpad/sweep/edit.py
- /tmp/claude-0/s/177609107540/scratchpad/sweep/S-019-d7.md (draft 7, kept to compare)
