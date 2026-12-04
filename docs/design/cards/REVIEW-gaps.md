*The gap review the owner asked for (round 9, answer 10), by a separate reviewer on the model the owner named, given the map's files and the owner's words, not the Chief of Staff's conclusions. Recorded verbatim, 28 November 2026. The Chief of Staff checked findings 1 (decisions/P-003/stop-16.md and its notes) and 3's value-check arithmetic against the files; both hold.*

# Review of the event-card map (docs/design/cards/)

Read only; nothing was edited. I read all 72 kinds and 80 examples in `source/cards.json`, the README, the renderer (`source/page.py`), the routing table, the operating model, and spot-checked eight real cards against their records. I did not re-check every real card, and the item branches (where several reviews live) are not readable here.

Overall: the map is a strong base and mostly honest about its own gaps. The biggest problems are that it never shows disagreement or effort, a few outlooks say more than the evidence does, and some events the rules produce have no card.

## Findings, most important first

### 1. A closed project reads as "rethinking" when the work actually carries on, and an agent disagreement is hidden (`project-closed`, P-003)
- **What the card says:** "The item closes. Where the missing role goes is not recorded." Outlook: Rethinking.
- **What the record says** (`decisions/P-003/stop-16.md` and `stop-16-notes.md`):
  - Your ruling was that the card fix is built outside the pipeline in a working session, and the notes say "the fix is still wanted".
  - Triage said to send it back for a fourth round; the Chief of Staff wrote "I disagree" and recommended closing.
  - Triage "worked from a partial pack" and did not open the spec, the plan or the role cards.
  - Closing cannot be undone.
- **How it misleads:** you would think the card fix is dead and the idea in doubt. In fact it continues by another route, and you ruled on a point where two agents disagreed.
- **Fix:** say "closes in the pipeline; continues as a build outside it", make the outlook Plan adjusted, and add a line "Where the agents disagreed" giving each side and what each had read.

### 2. No card anywhere shows disagreement, confidence, effort, or what was tried and dropped
- **Verified by search:** the words "confidence", "disagree", "tokens", "budget", "usage" and "task" appear in no card.
- **What the records already hold:**
  - The operating model's decision card (§2) requires a recommendation "with confidence and what would change it", "what happens if the owner doesn't decide" and "who has checked it". The map's choices carry only what each brings.
  - Every item reaching you is meant to carry a critique digest: the challenges that mattered, how each was resolved, what was tested.
  - Real queue cards show effort ("sessions this stage: 4 of 12"), and the dispatch log holds start and end times per step.
  - Pull requests list their tasks, ticked or explained (§3); you asked to see "what it took to get there".
- **How it misleads:** `review-pass` says only "The reviewer passed it." You cannot tell whether it was tried hard or waved through, whether it took one go or five, or how sure the recommendation is.
- **Fix:** add three optional parts, used only where a record holds them:
  - "How sure, and what would change it" on any card with a recommendation.
  - "What was challenged or tried" (rounds, disagreements, abandoned routes).
  - "What it took" (sessions, rounds, elapsed time; cost shown as "not recorded" until it is).

### 3. Some outlooks are more confident than the evidence
- **`design-gate` (P-005):** the outlook says "Research showed results can be kept at $0". The same card says $0 is for public repositories and that you have two private ones. The memo says private cost "depends mostly on how often the copier runs", and the copying job is not yet approved.
- **`memo` (P-005):** "Research showed it can be done; the build looks set to go as planned", on a memo whose next step is the source check, and whose main claim the card itself calls "an opinion built on single-page facts".
- **`exp-pass` (P-001):** "The evidence supports the plan". The test is named for the CPU limit, and CPU was "not available". The registration allowed a pass without it, but the card never says the limit itself went unmeasured. Its home line also says "Research showed it" for an experiment.
- **`value-weekly` (EXAMPLE):** "all three targets met", with waits at 3 hours against a 5-hour baseline. The target is to halve them, so 40% down is not met.
- **`exp-fail` (EXAMPLE):** sales 37% under the pass mark reads "Same cart; a different price", with nothing on whether payback is still in reach.
- **Fix:** an outlook may only repeat what sits under Established, with its qualifiers. An unchecked memo reads "not yet checked".

### 4. Events the rules produce that have no card
Each of these is in the operating model or routing table:
- **The AI account runs out of usage.** Work pauses, and only after 24 hours does a failure card come (S-012 AC8, `usage_limit_hours = 24`). `failure-card` does not list this cause, and nothing shows the silent pause.
- **A stop card raised by the session budget** (12 sessions in a stage). It has no Triage trace behind it. `stop-card` is described only as "after three fails".
- **A question that defaults at its timeout.** The question template has DEFAULT and TIMEOUT fields, and the model records "(defaulted)" so a default is never read as your ruling. The `question` card shows neither the deadline nor the default.
- **A question withdrawn, or answered by the Chief of Staff from your intent** without reaching you.
- **Build passed as "nothing needed"** (route `freeze-nothing-needed`).
- **The launch review, pass or fail** (routes `launch-pass`, `launch-fail`), and the builder's work failing its own test run (`checks-run-fail`).
- **Milestone changes:** added, dropped, moved, or a standard one marked skipped. The model says dropping work needs your ruling "so nothing is dropped quietly"; only rewording has a card.
- **Discovery steps:** the risks named (pre-mortem), the right problem chosen, a research sub-project opened (your approval, own budget), a human expert consulted (your approval).
- **Launch steps:** operating team in place, monitoring confirmed, the handover package.
- **A fix coming back for a graduated product.** A defect goes straight to Build; an add-on starts a new Discovery. Both are folded into `project-started`, though they bring different things.
- **A record corrected** (the ledger has "corrections"), a library fact going out of date, a permission expiring or being withdrawn, the regular rule review, and the scorecard.
- **Rule alarms:** work that traces to no value target ("drift"), a checker run on the same model as the doer.
- **Non-software work:** the model's writing playbook is checked by "a reader test against the rubric". There is no card for it, and no card for a draft or a data analysis delivered. The non-software examples reuse software-shaped kinds.

### 5. "Passes" and "three fails" are merged in two kinds
- **`locked-checks`** ("Tests written before the work") has one example, and it is a third failed review. There is no card for the tests passing or for a first fail.
- **`plan-fail`** has one example, round 3 of 3. An ordinary first fail, which simply goes back to the writer, is never shown.
- **Fix:** split into pass, fail and third-fail, as was done for the brief and the build review.

### 6. The pill reads "Routine" on cards that are not routine
- **Verified in `page.py`:** any card with no outlook gets a grey "Routine" pill.
- **Where it lands:**
  - `dor-fail` (P-004): a failed brief waiting on you whose reason is not recorded.
  - `handover-needed`: a home card that needs your action.
  - `session-start`.
- **Also stale:** the P-004 card says "waiting 9 days". Its status file still reads waiting, and the map is dated 28 November against a 4 November card, so it is 24 days unless the card is meant as of 13 November. It carries no "as it stood" note.
- **Fix:** add a fourth outlook, "Can't say: not recorded", and compute waits from the date.

### 7. The three outlook kinds are stretched
- **"Plan adjusted" covers too much:**
  - a real change of approach (`exp-reframed`);
  - a delay (`cap` "Later, not changed", `ms-missed`);
  - a tool or process fault (`failure-card`, `locked-checks`);
  - a waived process (`launch-gate`).
- **One episode, two outlooks:** the P-005 stop card is "On plan", while the spec replaced by that same ruling (`spec-superseded`) and its Triage are "Plan adjusted".
- **"Rethinking" is used for ended projects** (`gate-kill`, `project-closed`), which are not being rethought.
- **The widget's question is "Rethinking"** with a line that describes an adjustment. The model sorts a failed test into idea failed, test flawed or wrong question; the card should say which.
- **Naming:** "On track" (`value-weekly`) and "Unchanged" (`delegation`) sit beside "On plan".
- **Fix:** keep the outlook about the idea and the deliverable only; show lateness and process faults as a separate mark; add "Ended".

### 8. Bare "On plan." on routine cards is recording for its own sake
- **Where:** about twenty short cards (`ruling`, `proxy`, `pr-merged`, `spec-frozen`, `rq-filed`, `live` and others) carry an outlook of just "On plan."
- **Why it matters:** a merged pull request establishes nothing about the plan, so the line is either empty or false assurance.
- **Fix:** drop the outlook from short cards, as `session-start` already does, or show the last evidenced outlook with its date.

### 9. Codes lead where plain words should, and some jargon is never explained
- **Codes first, against the page's own rule:**
  - "S-011 failed three plan reviews: what next?" (the home line of your model card);
  - "S-011 replaced by S-012", "EXP-007 becomes EXP-008", "M6 begins", "Spec S-005 frozen", "Source check passed: Q-028", "Merged PR #58".
- **Unexplained terms:**
  - "strike" (five cards; no card says what a strike does);
  - "join-up rows", "item's branch" / "main", "depth 3", "read key", "preview";
  - "recommending the spec writer" (`triage`).
- **Choices that read the same:** "Re-scope" and "Drop" on the stop card both say "closes". The record does not distinguish them either.
- **Fix:** name the thing first ("The timeline's plan failed three reviews"); add one line for what a strike costs; say what differs between the two closing choices or mark it not recorded.

### 10. Condensing a choice dropped a cost to you (`question`, P-004)
- **The card:** "you switch Scriptable off in iCloud Backup for it."
- **The record:** people report this deletes the app's backed-up data, the switch can turn itself back on, and you check it daily.
- **Fix:** anything a choice asks of you, or risks for you, survives the shortening.
- **Related, `spend`:** the choice to buy has no price ("not recorded") and no recommendation, with "Don't buy" listed first. That is honest, but a spend ask without a price should say it cannot be decided yet.

### 11. The same thing under different names
- **"The brief"** is both the project's brief (`dor-pass`) and the weekly one-page status (`brief`, and `proxy`'s "listed in the brief").
- **Roles:** "spec writer" and "plan writer" (stop card, loose ends) are one role.
- **"Checks"** means both the tests written first (the choice "checks wrong") and the automatic checks on a pull request (`check-run`).
- **"Plan"** means the spec, the project plan, and "On plan".
- **Ending a project** has five words: kill, drop, stop, re-scope, close.
- **"The desk" and "the timeline"** are each both a product and a project.
- **Fix:** one word per thing, in a short glossary the cards are checked against.

### 12. Smaller honesty points
- **`ms-reworded`** is tagged "Real record" but its proposed wording is an example. It is noted in italics, but the tag is green.
- **`project-stop-rule` (EXAMPLE)** invents "deploy approvals had no record of who", while the map's own notes say GitHub records the deployment and its reviewer.
- **`stop-card` (P-005)** says the change costs "Nothing you'd miss". That is a judgement; the records I could read give only the two possible fixes. I could not check the spec text on the item branch, so I am unsure.
- **`build-gate` (Model-Lab)** shows choices on a card already ruled, without the "as it stood" note the other gate cards carry.

## What the map does well (keep)
- **The stop card (P-005) matches its records.** Failed wording, why, proposed wording, loose ends and each choice all agree with `stop-5-notes.md`. It is a sound template.
- **Real and example are separated,** and the counts are right (61 real, 19 example; 80 rendered).
- **Each kind says what records exist and what is missing.** That is the most useful part for deciding what agents must start recording.
- **"Not recorded" is shown instead of guessed.** The P-004 card with no reason, and "the cost is not recorded", are examples.
- **Parts are dropped with a stated reason** (the "skip" notes), and commits, check runs and helpers are rolled up instead of carded.
- **Gate cards say what each ruling brings** and which cannot be undone; the stop card says which choices are not on offer and why.
- **The user stand-in is labelled a simulation.** Triage's card keeps its admission that its own earlier passes missed the fault.
- **The two stop rules** (three fails, and the project's own) are kept apart and say so.
- **Your exact words are quoted** on rulings, with proxy marked as recorded, not decided.

Files: `/home/user/Service-Desk/docs/design/cards/README.md`, `/home/user/Service-Desk/docs/design/cards/source/cards.json`, `/home/user/Service-Desk/docs/design/cards/source/page.py`, `/home/user/Service-Desk/docs/design/cards/index.html`, `/home/user/Service-Desk/governance/ROUTING.toml`, `/home/user/Personal-Org-Operating-Model/OPERATING_MODEL.md`, `/home/user/Personal-Org-Operating-Model/specs/S-012*.md` (budget and usage-limit rules), `/home/user/Service-Desk/decisions/P-003/stop-16-notes.md`, `/home/user/Service-Desk/decisions/P-005/stop-5-notes.md`.
