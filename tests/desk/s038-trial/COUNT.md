# S-038, first step 1: the day's calls to Cloudflare

28 December 2026, on orch/P-005-after-640 at f7944b7c. Not product code.

**The plan's worst day leaves about 1,109 of 10,000 calls free, 1,029 if every move of main falls on one project. First step 1 is met.** The plan asks for at least 1,000 (specs/S-038.md, "The Builder's first steps").

**Two harsher days are under 1,000 already today, without S-038:** flipping through three projects' pages all day (949), and two screens left open for 24 hours (654).

**Not known: how many devices the owner uses.** No record found gives it. The owner's chart (L-0270) shows 47 calls in its range, which isn't a day. Counted here with three, as S-036 did.

## 1. Measured
The real scheduler (`createDesk`) on a fake clock, in tests/desk/ac14-budget.test.mjs and a copy of its day. The day: 5 made-up projects, 16 open hours over all devices, 10 openings each with an empty cache, 100 moves of main, 288 new pull request heads, each waited read failing.

| The day | Calls |
|---|---|
| As #631 counted it (reviews/631/reviewer.md:77) | 8,525 |
| One project's page open all 16 hours | 8,745 |
| 3 projects instead of 5, one page open | 7,384 |

## 2. Worked out: the plan's worst day

| | Calls |
|---|---|
| Measured, as above | 8,525 |
| S-036's small file, for 16 hours | 288 |
| Home's lists and the new records' file, once for each of three projects on three devices | 18 |
| *As counted for #637* | *8,831* |
| S-038: the new records' file at each of the 10 openings (some may be in the 18 already) | 10 |
| S-038: one more reading call at each opening, for changed specs and moved branches | 10 |
| S-038: the same after each move of main on the project shown | 20 |
| The list and the records at each opening with nothing held. They are today's; no earlier count held them | 20 |
| **Total, and free** | **8,891, and 1,109** |
| With all 100 moves on the project shown, 80 more | 8,971, and 1,029 |

S-038 adds 40 of these, 120 at most. S-047 saves none and adds none.

## 3. Harsher days, all worked out

| The day | Free today | Free with S-038 |
|---|---|---|
| One project's page open all day, its branch rounds counted | 1,111 | about 1,051; 971 with all moves on it |
| The portfolio's page open all day, its rounds counted | 1,027 | 1,027: it has no list |
| Flipping through three projects' pages every 10 minutes for 16 hours | **949** | about 889 |
| Two screens open for 24 hours, nothing moving (2 × 4,673) | **654** | about the same |

- The first three "today" figures leave out the 20 calls for the list and the records; the last column holds them.
- The Reviewer of #637 judged the flipping day harsher than the plan's count, and so no breach.
- **The made-up projects are small.** If all 10 openings were as large as the largest on record (13 reading calls), up to about 120 more would go. The plan's own day would then leave about 989.
- With the owner's three real projects, the worst day is about 7,750 calls: over 2,200 stay free.

10,000 is the desk's own margin. Cloudflare's free limit is 100,000 (specs/S-001.md:4906).
