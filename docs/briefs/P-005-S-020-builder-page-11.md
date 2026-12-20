# Brief: Builder, piece 10 round 11: no time where no list is drawn (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0093 and L-0070.*

Round 10 (ba7d5160) passed the Design reviewer. The Reviewer passed B2 and the third condition in every case it tried. It failed one case that predates this round, B3, which is round 9's B1 seen at a later open. This is a small fault at round two or later. Under L-0070 it is confirmed by runs, not by another review round, so make your tests pin it exactly.

**B3.** A later open that draws no list still says "Can't read since 12:03 pm" and "So nothing from Service-Desk after 12:03 pm shows", with no list drawn and no Now row. The Reviewer's three cases:
- `nolistkept`: the first opening never read the list whole; the list fails at both opens.
- `partialkept`: page 2 of a two-page list fails at both opens.
- `laterrewritelistfail`: main is rewritten at the later open (the compare gives 404), and the new list read fails.

The causes it names:
- scheduler.js ~:691: a first opening sets `keptAt` to `lastSuccessAt` even when its list was never whole;
- ~:941: `at` falls back to `keptAt` whether or not the kept read is drawable;
- timeline.js ~:418 and tl-page.js ~:721 take `keptAt`/`listAt` without checking that a list is drawn.

**The rule (my call, as round 9's B1).** The block's time, its "after <time>" and the Now row name only a read that the drawn list holds. Where no list is drawn, the block says "Can't read" with no time and no "after <time>", and there is no Now row time. A kept read that was never whole gives no `keptAt`.

Make the smallest change that holds this. Keep the desk-read failure path exactly as built, and keep B1, Q2, B2 and the third condition exactly as they are now.

**Tests.** Add desk tests for the Reviewer's three cases, each over several minutes. Show that each would fail at ba7d5160. All existing tests must still pass.

**Where, identity and runs.**
- Work in wt-builder10 on build/builder/S-020-page (head ba7d5160). First merge item/P-005, now b1f0304f with piece 14, with `--no-ff`; resolve any conflict in timeline.js or tl-page.js keeping both pieces' behaviour, and say what you resolved.
- Commit with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-10k` and `Spec: S-025`. End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines. Never amend or force.
- Keep each src/lib file and its src/public/lib copy byte-identical.
- Run the locked runners at b1f0304f and your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. Run S-025 in a job of its own, and empty each TMPDIR only after its run has finished. Compare the set of results per test name.
- Run the desk tests, the build, `cmp` and `surface_guard.py diff --range b1f0304f..HEAD --branch build/builder/S-020-page`.

Do not read reviews/ or anything named *review*. Return the six-part contract.
