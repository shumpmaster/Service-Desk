## Outcome

The spec means `due_at` to always be a time taken from a record. It never allows "not recorded". In six of the seven entries the locked case's read is missing the record, so those cases are incomplete. In the seventh, question:Q-033, the record is already in the read and the desk is wrong to show "not recorded". Completing the six reads keeps their meaning, but they are locked files (S-020:803), so the change has to come through a spec that extends S-020, as S-022 did (S-022:9). A draft is in answer 4. The AC14 words in your note would add words to the frozen design, so they need the owner's answer. I edited and committed nothing.

## 1. Does AC1 allow "not recorded" for `due_at`, or are the cases incomplete?

The cases are incomplete. The evidence:

- **The form gives no "not recorded" for `due_at`.** J4's form (S-020:708) gives `"due_at": "<RFC 3339>"`. In the same form, `holds_up` is written `{…} | "not recorded"`, and the portfolio card's `name` has its own "not recorded" rule (S-020:409, :708). Where J4 allows "not recorded" it says so, and for `due_at` it does not.
- **Other J4 rules need a time.** `rank` orders by "the earliest `due_at`" (:708) and has no place for an entry without one. `changed_at` "equals `due_at` when none has" (:708). The locked check tests/acceptance/S-020/d3-lib.mjs:117-119 follows this.
- **AC1 (:425) covers a field "that no record holds".** Every record in question here exists on GitHub. The read just doesn't hold it yet. J1 "The reads" (:553) lists the reads that fetch these records: "the commit that added each record file", deployments and their statuses. It also says what to show meanwhile: "Until every part a place needs has been read, that place shows ProjectStates' being-read state ("Checking <project>…", AC14) for it, never quiet, "nothing waiting" or "not recorded"". So showing "not recorded" for a record the read hasn't fetched is itself against the spec. AC1 is met by not guessing, and the spec's way to avoid a guess is to finish the read.

Each entry:

| Entry | Due-time rule in the spec | Verdict |
|---|---|---|
| P-005-dor-2 (sd-merge cases) | A gate is due at the main-line commit holding its gate case (AC40, :509ff; "due", :409) | Case incomplete: add that commit to the read |
| Older hold card (sd-missing-card, sd-missing-card-found) | J4 lists only "the newest hold card" (:708). The older card is listed only because, without its adding commit, the newest can't be told, so the read model flags every hold card (src/lib/tl-waiting.js:99-102) | Case incomplete: add the older card's adding commit. Then the older card isn't an entry at all |
| deploy:45202613953/1, deploy:37686411421/2 (deploy-waiting) | A deploy is due at the deployment's review request, "from the run's review history" (AC40). The record is the deployment's `waiting` status (d3-README:151, d3-6) | Case incomplete. The case is already `altered` and builds `pending_deployments`, so it should also hold, for each run attempt, a deployment with its `waiting` status, built the same way. `run_started_at` and `created_at` are neighbouring records, and using them would be a guess |
| question:Q-033 (po-q033-open) | See answer 2 | The case is complete. The read holds 2981b9d, which adds questions/Q-033-approve-s041.md, committed 2026-11-30T01:35:30Z, and the case hands that tree as main. The desk is wrong |
| status:P-004 (S020-J4-sd-missing-card) | Due at "the main-line commit whose status file first shows its item waiting on that card" (:708) | Case incomplete. See answer 3 |

## 2. A question added by a direct commit, with no pull request

Yes, it should be due at the main-line commit that holds its file, and the spec already says so. No change is needed for J4.

- **"Due" is defined by when the desk lists a step.** "A step is **due** at the moment the desk's rules first put it on the waiting list" (S-020:409).
- **The question rule lists a question from the commit that brings its file to main.** It lists a question exactly while main holds questions/<name>.md and no answer record (:708). So the first moment it is listed is the main-line commit holding its file, which is the same rule J4 uses for hold, merge and portfolio cards.
- **AC40's pull-request start does not apply here.** AC40 starts a question's wait at "its file's pull request's `created_at`" (:509ff), and AC41 takes a wait's start as the step's due time. A question with no pull request has no AC40 start, so AC41 gives it nothing, and :409 alone applies. Nothing in the spec makes its `due_at` "not recorded".
- **Questions that do have a pull request read two ways.** It could be the pull request's opening (AC40 and AC41) or the main-line commit (:409). The locked check accepts either (d3-README:148, open point d3-3, `due_choice`). The builder uses the pull request's `created_at` with no fallback (src/lib/tl-waiting.js:314), which is why Q-033 fails.
- **My recommendation is one rule for every question: the main-line commit holding its file.** That record is always on main. It is already among the times the locked check accepts. A "pull request if there is one, else the commit" rule would need a new read: which pull request carried the adding commit. J1 doesn't read that today (:553). AC40's own start stays as it is (it is E1's rule). A question with no pull request has no AC40 start, but that only matters to the wait count, and changing it would be the owner's call. J4 does not need it.
- **This settles a reading the spec already allows.** It changes no meaning, but it should be written down in the follow-on.

## 3. status:P-004: a record of when it started waiting, or a guess?

As the read stands, it is a guess. On the full history, it is the right answer.

- **What J4 asks for.** J4 asks for the commit that *first* shows the item waiting on that card (:708). The commit that brought the file to its present lines only proves the wait has held *since* then. Any later rewrite of a file that was already waiting would move that time later, even though the wait started earlier. A sessions count, for example, is a field the Orchestrator rewrites. Calling the last change "first" without seeing the version before it is an inference, and AC1 forbids that.
- **What the read lacks.** The read holds 2a09981a, marked only as `modified` for status/P-004.toml. It has no patch, and the file's version at the first parent (a6c41854) is not in it. The commit list is a hand-picked three, so it isn't the file's history either. 821406df's parent, 636e881, is absent.
- **What the full history shows.** I checked git here. At a6c41854 the file reads `state = "dispatched"`. 2a09981a changes it to `state = "waiting-owner"`, `gate = "dor-fail"`, `card = 1`. So 2026-11-04T20:54:17Z is the true start. The case's expected time is correct, and its `about` says so from a search outside the read.
- **The fix.** The case should hold that earlier version or the commit's patch. With it, 2a09981a becomes a record.

## 4. Draft spec words (a new spec that extends S-020 and S-022; the next free id is S-023)

Header: `milestones: M7`, `lineage: [S-020, S-022]`, work-type feature, extends S-020 and supersedes nothing. Problem: "J4's form requires `due_at` to be a time (S-020:708). Seven locked cases hand a read that lacks the record a due time comes from. S-020 says its locked files stand unchanged (S-020:803), so completing them, a change that keeps their meaning, comes through a spec that extends it."

> **AC1** [trace: V9 → AC1] — When the waiting list is made, then every entry's `due_at` is the time of a record the read holds. It is never "not recorded", never a time from a neighbouring record, and never the read's own time. By kind: a decision card, when S-009's rule first shows it (S-020:409, AC40); a gate card, the main-line commit holding its gate case (AC40); an owner question, the main-line commit holding its question file (S-020:409, the question rule, S-020:708), whether or not a pull request carried it; a pull request, the start of its current spell (AC40); a deploy, its deployment's review request, the deployment status `waiting` of that run attempt (AC40); a hold card, a merge card and a portfolio card, the main-line commit holding its card file (S-020:708); a missing card, as AC2 says; a handover, as S-020 AC59 says. AC40's wait count keeps its own starts, unchanged.
>
> **AC2** [trace: V9 → AC2] — When an item's status file shows it waiting on a card whose file is not on main, then its entry is due at the earliest main-line commit from which every later version of that status file, up to main's head, shows the item waiting on that card. The read has found it only when it holds the version of that status file at the commit's first parent (or the commit's patch for that file), and that version does not show the item waiting on that card. The latest commit to change the file is not the due time unless this holds.
>
> **AC3** [trace: V9 → AC3] — When the read does not yet hold the record AC1 or AC2 needs for an entry, then that read is not finished. J1's "The reads" applies (S-020:553): the record is asked for again in the next call, and the project shows "Checking <project>…" for it. The entry is never shown with "not recorded" for a record GitHub holds. Of several hold cards in queue/, the newest is chosen only once every one's adding commit is read (S-020:708); until then the read model's rule stands.
>
> **What changes in the locked checks** (the Check author, after the freeze; meaning kept):
> 1. S-020 cases/j4/ sd-merge-by-hand, sd-merge-conflict and sd-merge-merged: add the main-line commit holding P-005-dor-2's gate case.
> 2. S-020 cases/j4/ sd-missing-card and sd-missing-card-found: add queue/ci-hold-36132341d06c.md's adding commit. Then the newest hold card is ci-hold-5c01bb4f4ce3 and the older one is no entry. In sd-missing-card, also add status/P-004.toml as it stands at a6c41854 (or 2a09981a's patch for it), so that 2026-11-04T20:54:17Z is read and not inferred.
> 3. S-018 cases/d3-j4/S018-D3-J4-deploy-waiting.json: add, `altered` as its runs are (open point d3-6), for each of run 45202613953 attempt 1 and run 37686411421 attempt 2, a deployment to `production` and its `waiting` status, built from the real statuses the README names. `expect_waiting` is unchanged.
> 4. S-018 po-q033-open: no change. Its read holds 2981b9d. d3-README:148 (d3-3) gains one sentence: J4's `due_at` for a question is the main-line commit (S-023 AC1). `due_choice` may then name that time alone.
>
> Areas touched: tests/acceptance/S-018/cases/d3-j4/, tests/acceptance/S-018/d3-README.md and tests/acceptance/S-020/cases/j4/ (the Check author); src/lib/tl-waiting.js and the reads in src/lib/github.js (the Builder).

Whether item 4 needs the owner: it settles J4's due time as S-020:409 already defines it, so I'd treat it as a clarification for the plan review, not an owner question. If the Critic reads AC41's "the wait's start is the step's due time" as binding J4 to the pull request's `created_at` for questions, then the choice is the owner's: pull request where there is one, or the main-line commit for all.

## AC14: the Late banner when no read has worked since the desk opened

**AC14 (S-020:440) already covers most of this.** "The last read" means the last successful read, whenever it was. A device keeps the records it has read, by the owner's answer to open question 30 (AC38, S-020:1029). So when a kept read exists, the desk should show AC14's own words with that read's real time. It should not say "nothing here is known yet", because the kept data is on screen, greyed, under "Checking…".

**New words are needed only when the device has never read anything** (its first open) and nothing has worked for more than 4 minutes. AC14's words would be false then: there is no last read and no "from <time>".

**I would add them, but not on my own authority.** They are a new string on a frozen design, and S-022 AC13 says "No screen, word, component or colour is added". They need an owner card, offering:

> **AC14a** [trace: V8 → AC14a] — When the device holds no successful read of any project and none has worked for more than 4 minutes since the desk opened, while it is open and visible, then every page shows the Late banner (the same component and colour as AC14's) with the words "Late: no read has worked in the <n> minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." Here <n> is whole minutes since the desk opened. Every project keeps its "Checking <project>…" state (AC14). When the device holds an earlier read, AC14's own words apply, with that read's time.

The recommended option is to add AC14a. The alternative is to keep AC14's words alone and show no banner on a first open, leaving only "Checking…".

## Files read
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/specs/S-020.md (lines 409, 425, 440, 509-520, 553, 708, 803, 1029)
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/specs/S-022.md (lines 1-12, 30-111, 178-202)
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/tests/acceptance/S-020/d3-lib.mjs:104-129
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/tests/acceptance/S-018/d3-README.md:148-151
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/tests/acceptance/S-020/cases/j4/S020-J4-sd-missing-card.json, S020-J4-sd-missing-card-found.json, S020-J4-sd-merge-by-hand.json
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-deploy-waiting.json, S018-D3-J4-po-q033-open.json, S018-D3-J4-sd-2026-11-17.json
- /tmp/claude-0/s/954784658202/scratchpad/wt-item/src/lib/tl-waiting.js:99-102, :298, :314
- git: commit 2a09981a and status/P-004.toml at a6c41854
