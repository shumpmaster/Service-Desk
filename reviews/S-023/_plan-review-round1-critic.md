Verdict: FAIL
Outcome: The draft picks, without asking the owner, when a gate or a question is due on the waiting list, and S-020 does not settle that choice.

**Scope of this check.** I read specs/S-023.md draft 1 at a2762e1c against specs/_TEMPLATE.md, AGENTS.md, my charter's plan-review duties, specs/S-020.md, specs/S-022.md, docs/projects/P-005.md and the locked files. I had no shell in this session, so I could not run git or `gh` (see "Facts verified").

## Ruling on the question asked (AC41)
Read as text, AC41 does not use J4's `due_at` field. Its count reads only AC40's waits, the device logs and the sealed notice lines, and it matches notices "whatever its changed_at" (S-020:523-526). But AC41 says what "the step's due time" is for V8: "The wait's start is the step's due time" (S-020:524). For a gate that start is the commit that brings the gate case to main (:513). For a question it is when the question file's pull request opened (:512).

The plan says the same. V7 counts a wait "from when the desk's rules show it" (docs/projects/P-005.md:139), and :146 measures that as "a gate, its case filed … a question, its file's pull request opened". V8 counts from "the time the desk's rules make them due" (:140).

Against that, S-020:409 defines "due" as the moment a step is first put on the waiting list. J4 lists gate cards from queue/ (:708). The locked steps sample dates gates and questions that way too (S018-D3-steps.json:98, :138, :154). One locked AC41 sample leans the other way: it gives P-005-dor-2's notice a `changed_at` equal to its AC40 start (S018-D3-AC41-three-weeks.json:263-270, :412-413).

So S-020 holds two readings and settles neither for gates and questions. Its locked README says so in d3-3 (tests/acceptance/S-018/d3-README.md:148: "J4's check accepts either"), and the build has already taken the other reading (28d99334, "A gate is due at the commit that holds its gate case", confirmed in the reflog). Picking one is a choice of meaning. The owner's answers ("Write S-023", "Add the words") ask that every waiting time come from a record, and both readings do. The choice therefore goes to the owner, as the draft's own rider at S-023:129 says it should if AC41 is read this way.

## Blocking
**B1. Due time of gates and questions: put it to the owner** (specs/S-023.md:26-27, :34, :54 item 1, :62 item 5, :125-129). "Open questions for the owner: None" with the choice under "Settled here" does not meet the brief's "keep every meaning of S-020".
- The question should offer two options:
  - (a) the commit that first puts the step on the list (this draft's choice);
  - (b) AC40's start, with the commit holding the question file as the fallback where no pull request carried it (Q-033 at 2981b9d). J4 cannot leave the time "not recorded".
- The question should also give what each option costs:
  - (b) needs the gate-case commit in every case that lists a gate. S018-D3-J4-sd-2026-11-13 holds f50d7eea only as a parent (:365), so that case may need completing as well.
  - Under AC41 as written, any gate whose card reaches main more than 5 minutes after its case (dor-2: 14 minutes) counts as a V8 miss, whichever option is chosen. The same holds for a question whose pull request merges more than 5 minutes after it opened.
- Routed to: Definer, through the Chief of Staff's card.
- Root cause: S-020/S-019 froze with :409 and AC41/V7 in conflict, and d3-3 recorded it. **Self-implication flag (D-050):** the Critic's earlier plan reviews of S-019 passed that text.

## Not blocking
- **N1** — :11 ("`due_at` is that time") and :114 ("V8's rule … which AC1 follows") state the disputed reading as settled. Whatever the owner rules, say that AC1 follows :409 and that V8's measure stays AC41's.
- **N2** — :114 says the two times differ "by minutes". For a question they can differ by as long as its pull request stays open, possibly days.
- **N3** — :25, the decision-card rule:
  - "Both records are read" does not fit a card that has no notes (P-004-dor-fail-1).
  - It leaves out AC40's rule that a card raised before the part of the dispatch log the desk reads is shown "at once" (S-020:511), and does not say which record dates such a card.
- **N4** — :29, :47: the build dates a deploy by the deployment's `created_at` (src/lib/tl-waiting.js:296-298), not its first `waiting` status as AC1 says. AC4 should name this build reading beside the gate and question ones.
- **N5** — :54, item 1: under AC1's gate rule, nothing needs ba691710 or the gate-case file. Say why they are added, or drop them, depending on B1's answer.
- **N6** — :4 says "One string is added to the frozen design", but no design file changes: the library holds no Late-banner words and mockup v56 is not edited. Say that, and that the Design reviewer checks AC14a as AC14's component with the new words. S-022 failed a round for not naming the design files its change touched (S-022:27).
- **N7** — :46 says S-022's checks run "as their copies under tests/acceptance/S-023/". S-022 edits tests/acceptance/S-018/ in place (S-022:91) and has no copies.
- **N8** — :64, item 7:
  - Neither owner answer covers it. :122 maps items 1-6 and 9, and :123 covers AC14a. Say that item 7 rests on the owner's freeze approval and name it in the case put to the owner.
  - The suggested lookahead "Can't read" runs on unflattened `r.text`, where the page may set ’. Use `Can[’']t read`.
  - The build's df745c0b ("the quiet line keeps its period") shows the build already put a full stop on the quiet line. S-020's own example has none (:451), and item 7 accepts either.
- **N9** — :65, item 8: today's `view` case (read_at {ok, failed}) has no field for when the desk opened, and cannot tell a kept read from one made this open. The loaders are locked (S-020/d2-lib.mjs), so S-023's hooks must carry the new optional field, not only its README.

## Facts verified
**Confirmed from locked records and the reflog:**
- ba691710 at 2026-11-12T23:22:15-06:00 and 5ceb3a58 at 08:14:25-06:00 (S018-D3-AC40B-sd-gates.json:49)
- 04b722ec at 14:50:17Z (S018-D3-J4-sd-2026-11-13.json:150-155)
- 2a09981a at 2026-11-04T20:54:17Z (same file, :213-224)
- deployment 6921141774: `preview`, created 2026-10-07T21:18:46Z (S018-D3-AC40B-sd-deploy.json:240-246)
- 8b6f2cdf and 2e68a77e (S018-D3-J4-sd-2026-11-12-failure.json:834-852)
- #452 and 99560d9e (d3-README.md:148; sd-2026-11-17.json:1168-1186)
- s020-j4-waiting.test.mjs:94-96, d3-lib.mjs:119 (cited as :117, two lines off), d2-lib.mjs:174, and the home test at :45-55
- S-020:440, :553, :803 and :806
- 28d99334's subject (.git/logs/refs/heads/build/builder/S-020-home:7)
- ab609184 is item/P-005 and the base of build/definer/S-023; 0d0a4d8c is build/definer/S-020 (FETCH_HEAD)

**Not verified (no shell; packed objects):**
- every first-parent position
- 984f4bc7, 3a78b9a1, 884ce48d and a6c41854
- `git ls-tree 821406df`
- the `git log --first-parent` result for status/P-004.toml
- deployment 8002602958 and its statuses

The Orchestrator should have these re-read with git and `gh` before the freeze.

**Plan-review checks that pass:** `milestones: M7` names section 3's M7 of docs/projects/P-005.md:73. AC14a's words match the owner's text exactly. Apart from those words, the draft adds no screen, word or colour.

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-023.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-020.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/docs/projects/P-005.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-018/d3-README.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/src/lib/tl-waiting.js
