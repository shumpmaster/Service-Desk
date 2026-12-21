## Outcome
S-024 draft 3 is committed as 5e51f16b on build/definer/S-024 and pushed. The spec is /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-024.md. It answers every round-2 finding:
- **B4:** item 10 now says how the ledger tells main's first-parent line, and every main-line rule uses that one test.
- **B5:** I swept every `read` case. The only short one is S018-J1-experiment-checks-and-x, which item 12 now completes on all four of its pinned rows.
- **N9, N10, N11:** done or carried to the Check author.

I ran no tests. I am a Definer and write no checks.

## Each finding and what was done

**B4 (item 10, "Main's first-parent line, as the ledger tells it").** I took the Chief of Staff's second option.
- **The test:** a commit is on the line when its sha is in `git rev-list --first-parent <case main>`, run in `$S018_CLONES/<repo>`.
- **Which commit:** the commit the case holds must list the path `added`, `renamed` or `copied`, and must be the first commit on the line whose tree holds the file. The exception is a case whose `altered` note names that commit or path; there the case's own records stand.
- **Cases that use that exception today:** the six merge-card cases (2730c0ce) and S018-J1-who-decided-b-after (5e79492d).
- **No clone:** an absent or shallow clone fails the ledger with `requireCopies`' message. A clone without the case's `main` fails naming the sha and the clone. The ledger never skips.
- **Portfolio:** it has no clone, so only a case's own `main` passes. That is the only portfolio commit any case uses (7ca0159c).
- **Rules it now covers:** every J4 adding-commit rule, the handover rule, table rule (x) rows (:99 to :187) in `read` cases, and "Who decided" (b).
- **Checked against today's cases:** every adding commit the `waiting-list` cases hold for queue/, questions/ and decisions notes files passes the test, apart from the commits their `altered` notes name.

**B5 (item 12, option (a)).** I swept 75 `read` cases (82 project reads) with a script over the case files and the clones. It covered the (x) rows, ledger rulings (:579) and "Who decided" (b).
- **Short:** only experiment-checks-and-x. Item 12 now adds five commits: 763f2a6f, bc3aa8b0 and 1fbd30b1 (as in draft 2), plus 9c6b1be1 (adds EXP-007, #300) and 81dee470 (adds the library fact). It also adds `files_at` at the three S-009 merges, corrects the `why`, and corrects the `about`. git and `gh api` GET confirm all five commits.
- **Do the three merges move :148 and :151? No.** Their diffs against their first parents list only specs/S-009.md of the case's paths. The two new commits do move them. Risks now names all four events' new commits as expected: :151 from 57c024b8 to 9c6b1be1, and :148 from feab1573 to 81dee470.
- **Not held but not short, left unchanged:** these miss a main-line commit, but no expectation in the case depends on it:
  - the spec files in five other J1 cases;
  - EXP-008's registration (4fc38784);
  - the ledger entries;
  - the `Proxy:` records. Each is either in a project read with no uptake record, so rule (a) applies, or in a read that already holds the chain through d4b8f1bd.

**N9:** J2's two status-file remnants are removed, and J2 now says a moment holds no status file.

**N10 and N11:** both are in the text, addressed to the Check author.
- N10 is in Risks: the before-and-after report must name every event from the five commits' 110 `files` entries.
- N11 is in item 10: item 12 creates no `altered` field, so the Check author may drop item 12 from the list allowed one.

**Preamble and Plan review:** both are updated.
- The change list by kind now says "one `why` and one `about` corrected", and notes that no `match`, `count` or `fields` changes.
- There is a new "Round 2" section in Plan review.
- The header, Facts (merge objects, first-parent positions, clones not shallow), J1's awkward cases, item 13, Owner's rulings, Open questions and the surface-owner brief (now "draft 3") are updated to match.

## Open questions
- **For the Chief of Staff (named in Risks, not changed):** S018-J1-ledger-rulings expects no event from Service-Desk's docs/LEDGER.md. That count of 0 holds only because the read lacks the main-line commits for the ledger's 6 `type: delegation` entries. Row :167 would draw them as events if the read held those commits. A later spec that completes that read must narrow the expectation to rulings.
- **Correcting `about`:** I chose to correct the case's `about`, because it names side-branch commits as the ones that added and froze the spec. If the Critic would rather leave `about` untouched, dropping that one bullet changes nothing else.
