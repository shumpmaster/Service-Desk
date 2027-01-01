# Ledger

*Append-only. Every ruling, predeclaration, reading, kill, incident and delegation is a new entry
at the bottom. A mistake is corrected by a new entry that says what was wrong, never by editing.
CI proves the old file is a byte-for-byte prefix of the new one and that IDs are unique.*

*Entries hold facts at the time of writing only. Whether an entry is still active is computed
into docs/DIGEST.md, never written back here. The title states the outcome. Write for a reader
who wasn't in the conversation: no "as discussed".*

*Fields: date · type (ruling | predeclaration | reading | kill | incident | postmortem |
delegation | defaulted | tier-change | rule-experiment | correction) · supersedes · scope ·
expires · asked · decision · licenses_next · options_considered · decided_by · proposed_by ·
reversibility.*

*Before your first commit, set L-0001's date to your start date.*

## L-0001 — Project founded under the AI Build Operating Model at tier T1
date: 2026-09-30
type: ruling
supersedes: []
scope: project
expires: never
asked: Stand the project up under a governed operating model from day one.
decision: Adopt the AI Build Operating Model at the version in governance/OPERATING_MODEL_VERSION, at tier T1. AGENTS.md is the charter.
licenses_next: Writing MISSION.md and SCOPE.md, then opening the first sprint.
decided_by: owner
proposed_by: orchestrator
reversibility: reversible

## L-0002 — The founding import is exempt from the range guard
date: 2026-09-30
type: ruling
supersedes: []
scope: project
expires: never
asked: The project was founded in one commit (c1c9a56) holding the whole v3 template, authored by the orchestrator, which touches every surface. Exempt it from the range guard?
decision: Exempt c1c9a56491d34565b931a6a8f6f41fab2caa855e (governance/SURFACES.md exempt block). It is the generated template, unchanged apart from the owner line, the founding date and the README title; the owner approves by merging the founding pull request.
holdouts: changed
licenses_next: The owner's GitHub setup (docs/SETUP.md), then the intent capture in docs/PROJECT.md.
decided_by: owner (merges the founding pull request)
proposed_by: orchestrator
reversibility: reversible

## L-0003 — P-001 is built from its draft spec, outside the freeze rule
date: 2026-10-07
type: ruling
supersedes: []
scope: P-001 (specs/S-001.md)
expires: never
asked: AGENTS.md §1 says specs are frozen before build or measurement. P-001's pipeline closed with re-scope (decisions/P-001/stop-6.md), and the owner chose to build the Service Desk outside the pipeline from the approved brief and the draft spec. May the Builder build from specs/S-001.md while it stays status: draft?
decision: Yes, for S-001 only, until P-001 launches (S-001 AC28) or is stopped. The owner's ruling is decisions/questions/P-001-build-path.md, question 0. The Builder builds S-001 from the draft merged in PR #36 (bf1f6c6), in milestones M1 to M3. The Reviewer checks each milestone's pull request against the spec, and the owner merges it. There are no locked acceptance tests or Critic gate for S-001. The Builder's own tests in tests/desk/ and the Reviewer stand in for them, and the experiments EXP-001 to EXP-004 run during Build. Every Builder commit carries Spec: S-001 and stays within the spec's Areas touched, which CI's v3_checks scope enforces. This is S-001's setup task CS8.
licenses_next: The Builder's M1 branch (build/builder/m1-status-page).
options_considered: Freeze S-001 through the full pipeline first (the owner declined: three Define plan-review rounds had already failed); build with no spec (refused, as the Reviewer needs something to judge against).
decided_by: owner
proposed_by: orchestrator
reversibility: reversible

## L-0004 — Service-Desk is a public repository, so deploys can wait on the owner's approval
date: 2026-10-07
type: ruling
supersedes: []
scope: project
expires: never
asked: S-001's deploy design (Reviewer round 3, R3-B1) needs GitHub environments whose required reviewer is the owner, so that no deploy runs without the owner's approval. GitHub offers required reviewers on a personal account's private repositories only with Enterprise. Make the repository public, stay private with a weaker after-the-fact gate (needing a spec amendment and another review), or buy Enterprise?
decision: Make Service-Desk public. The owner changed the visibility on 2026-10-07, after a scan of all 406 commits on all 57 branches. gitleaks 8.30.1 found no secrets (its 347 hits were all file hashes in review control records), and searches found no tokens, private keys, phone numbers or IP addresses. The owner accepted that his commit email, already in his own commits and in governance/SURFACES.md, becomes public. Workflow logs and one-day artifacts become public too. Secrets stay in GitHub environments and Cloudflare. The owner reports setting up the environments `preview` and `production` with the owner as required reviewer, deployment branch main only, and the Cloudflare secrets. Recommended at the same time: interaction limits set to prior contributors (GitHub caps this at six months, so it needs renewing), and approval required for all external contributors' fork workflows.
licenses_next: S-001's deploys as designed (desk-deploy.yml).
options_considered: Stay private and deploy without approval, checked after the fact at each milestone (a spec change that the Reviewer had already rejected once); GitHub Enterprise (a monthly cost per user for one gate).
decided_by: owner
proposed_by: orchestrator
reversibility: reversible (the visibility can be set back to private; what was public meanwhile may have been copied)

## L-0005 — Model S-020 adopted: sessions record usage, PRs lead with what they mean, a discovery form for the Researcher
date: 2026-10-08
type: ruling
supersedes: []
scope: project
expires: never
asked: The model's S-020 (frozen under the model's L-0125, built and merged as the model's PR #21) is approved by the owner. Adopt it here as its "Adoption by Service-Desk" section says?
decision: Adopted. governance/checks/session_runner.py, orchestrator_git.py and governance_checks.py are copied from the model at its PR #21 merge (each was identical to the model's 677fe5a copy before). Also copied: .github/workflows/pr-body.yml (a non-blocking red check on PR bodies); the Researcher's PACKS.toml line and research/_DISCOVERY.md; the Researcher's and Source checker's discovery-map duties; and AGENTS.md's two rules (PRs lead with "What this means for you"; a stopping point before compaction). Sessions now run with stream-json and their outcome lines carry `usage`. Nothing stops a session for its context; `would_have_stopped` only records it (the owner's ruling). Still to do: S-001's J10 revision and the desk's reading of the new names (a Definer and Builder change); one real session's `usage` checked at the pinned CLI version; the scrub proof run once by hand, since its wrapper changed (model S-015 AC12).
licenses_next: The live checks above; then the J10 revision.
decided_by: owner ("Go with reccomendations" on S-020's questions, 2026-10-08; merged the model's PR #21)
proposed_by: orchestrator
reversibility: reversible

## L-0006 — S-001 J10: how the desk shows missing and impossible usage figures; S-020's live usage check
date: 2026-10-08
type: ruling
supersedes: []
scope: project
expires: never
asked: Reviews of the J10 revision (PR #49) and the desk build (PR #52) asked for rulings on how the Agents view shows usage figures that are null, impossible or of the wrong kind, and whether it shows the cost estimate. S-020's adoption (L-0005) also asked for one real session's `usage` checked at the pinned CLI version.
decision: (1) A null figure shows "not available" everywhere, including the threshold percentage, "would have stopped" and the compaction count (PR #49 B1). (2) The drill-down shows `cost_usd_estimate` as "estimate $x.xx", never as a charge (PR #49 N3). (3) A negative or non-finite figure, or a non-integer whole-number figure, is the wrong kind: named in notes, that key "not recorded", the rest of the line still shown; a percentage with a zero divisor is "not available" (PR #52 B2; written into J10 and AC23 by PR #54). (4) Live check: the first sessions after adoption (Q-011 source checker and Q-012 researcher, dispatched 2026-10-08T16:59:31Z, status/outcomes.jsonl lines 98-99) carry `usage` with non-null token totals, turns, duration, context_window (1,000,000) and context_peak at the pinned 2.1.284; `autocompact_threshold`, `compactions` and `would_have_stopped` are null, because 2.1.284 emits no `autocompact_state` event. They stay null, shown "not available", until a newer CLI version is pinned and proven (S-020's stated outcome). (5) The scrub proof, run by hand after adoption (runs 37811975653, 37812997822, 37813311322 on runner image 20261004), passed every token check but failed "off: Read of the parent's environ (no call with a result)"; the fix is the model's S-021 (its L-0128), to be adopted here before a passing run sets proven_image_version.
licenses_next: Merging PR #54 then PR #52 (the desk reads the frozen usage form); adopting model S-021, then the proof run.
decided_by: owner (merges this pull request; items 1 to 3 proposed by the Orchestrator under the owner's standing "Go with reccomendations", 2026-10-08)
proposed_by: orchestrator
reversibility: reversible

## L-0007 — Scrub proof deferred; it must pass before P-001 closes
date: 2026-10-08
type: ruling
supersedes: []
scope: project
expires: never
asked: After adopting model S-021 (PR #56), the scrub proof was run by hand twice (runs 37843142513 and 37843333910, model sonnet, runner image 20261004). Every token check passed, the commands-on session passed every check (it read parent-pid.txt and its Read of the recorded parent's environ was blocked), but the commands-off session made no tool calls in either run, so its two Read checks had nothing to judge. A full pass needs a further model change. Fix it now, or defer?
decision: Deferred. RUNNER.toml stays as it is: session_commands "on", proven_image_version 202609, so on today's 202610 image pipeline builder sessions run with commands forced off (S-016 AC2). Nothing current is blocked: the desk (P-001) is built outside the pipeline, and the pipeline's open items are research, which uses no commands. Condition (the owner's): the proof must pass, and RUNNER.toml record the proven image, before P-001 is closed out (M3's close), and before the operating model is run on a new project.
licenses_next: The design milestone and M3 proceed; a model change making the commands-off session's Reads reliable, then a passing proof run here, before P-001's close-out.
decided_by: owner ("deferring them means we can get the service desk stood up. But we would need to ensure it's added before the project is closed out and I want to operate my operating model on new projects.", 2026-10-08)
proposed_by: orchestrator
reversibility: reversible

## L-0008 — Model v3.3.0 adopted: six phases with milestones, three gates, the user representative (not needed here), plain English first
date: 2026-10-13
type: ruling
supersedes: []
scope: project
expires: never
asked: The model's S-023 to S-026 are merged there (VERSION 3.3.0, its PR #28, c8d31c4). Bring Service Desk to v3.3 in one pull request, with its graduation ruling record's rule and form now and the record itself only at its Launch gate, its own milestones reworded as achievements and checked by the Critic, and the pronoun fixes in a second pull request?
decision: Adopted from the model at c8d31c4. Copied byte for byte: eight tools in governance/checks/, ROUTING.toml, RUNNER.toml, BRIEFS.toml, the orchestrator workflow, the intake forms, the spec and handover forms, seven agent cards (user-rep among them, never dispatched here), the gate, profile and join-up forms, the software playbook, status/README.md, and research/_GROUNDWORK.md (renamed from _DISCOVERY.md). Merged, keeping this project's own changes: PACKS.toml, SURFACES.md, decisions/README.md (with the graduation record's rule and form), the critic card and docs/SETUP.md. AGENTS.md takes "Plain English first"; the definition of ready is re-copied word for word; OPERATING_MODEL_VERSION reads 3.3.0. docs/PROJECT.md gains section 9 ("The owner is the user.") and nine project milestones in section 3 (M1, M2, M2B, MD1, MD2, MD3, M3A, M3B, M3C), worded by the owner's rulings (decisions/questions/P-001-milestones-adoption.md, P-001-milestones-ruling-2.md, and P-001-milestones-ruling-3.md, which puts M2's "done when" back to the owner's own words after the review found it widened) after the Critic failed the first draft (P-001-milestones-adoption-critic-1.md) and passed the second and third (-critic-2.md, -critic-3.md); S-001's header names them. No graduation record is written: it is written at the Launch gate, after go-live. Still to do: the pronoun fixes (the second pull request); PR #64's two review notes, which the owner adds with this pull request; the Critic's non-blocking points for the owner (M3B's scope in section 1, the old repository's archiving, the milestones' order, a Discovery milestone).
licenses_next: The pronoun pull request (S-001 directly, EXP-005 by a superseding entry, L-0009); then Design i2's MD2 and MD3 under the new phases.
decided_by: owner (multiple-choice answers in the session, 2026-10-13, recorded in decisions/questions/P-001-v33-sync.md, P-001-milestones-ruling-2.md and P-001-milestones-ruling-3.md; merges this pull request)
proposed_by: orchestrator
reversibility: reversible

## L-0009 — EXP-005's wording refers to the owner without gendered pronouns; the pronoun fixes land
date: 2026-10-14
type: ruling
supersedes: []
scope: project
expires: never
asked: The second pull request agreed on 2026-10-13 ("Two PRs (Recommended)", decisions/questions/P-001-v33-sync.md:7): S-001's wording directly (it is a draft), research/_GROUNDWORK.md:7 to match the model's form after its S-028, and EXP-005, which is frozen, by this entry rather than an edit?
decision: EXP-005 (experiments/EXP-005-md-glance-test.md) stays frozen and unedited. Wherever it says "he", "him" or "his" for the person running the glance test (lines 23, 24, 31, 32, 33, 36, 47, 48 and 49), read "the owner", "they" or "their": the test, its steps and its scoring do not change. S-001 and research/_GROUNDWORK.md:7 are reworded in place. governance/standards/definition-of-ready.md keeps the model's wording until the next model sync (R3).
licenses_next: The next model sync (v3.3.2), which copies the definition of ready's reworded line.
decided_by: owner ("Two PRs (Recommended)", 2026-10-13, decisions/questions/P-001-v33-sync.md:7)
proposed_by: orchestrator
reversibility: reversible


## L-0010 — Overnight delegation: the Orchestrator merges records-only pull requests until the owner is back
date: 2026-10-14
type: delegation
supersedes: []
scope: project
expires: 2026-10-15
asked: While the owner sleeps, may the Orchestrator merge low-risk pull requests itself?
decision: Yes, for records-only pull requests (risk class R0) with CI green and any required review passed; each one is listed for the owner in the morning. Code (R1 here), R2, R3, every deploy and every choice that is the owner's (the design pick, gate approvals, owner verdicts) wait for the owner. The record of the question and the option texts: decisions/questions/P-001-overnight-merges.md. PR #67 was merged under it.
licenses_next: Merging the records-only pull requests prepared overnight, the S-001 design revision among them.
options_considered: "Merge nothing"; "Full authority".
decided_by: owner ("Merge low-risk only (Recommended)", 2026-10-14, decisions/questions/P-001-overnight-merges.md)
proposed_by: orchestrator
reversibility: reversible

## L-0011 — Model v3.3.2 adopted: S-029's tool fixes and the last owner-pronoun line
date: 2026-10-14
type: ruling
supersedes: []
scope: project
expires: never
asked: The model is at v3.3.2 (its PRs #29 to #31: S-028, S-029 and S-030, 7fe41d1). Bring Service Desk to it, as said on 2026-10-14 when PR #67 opened: the follow-up fixes, the stop rule, and the definition of ready's owner line?
decision: Copied byte for byte from the model at 7fe41d1: governance/checks/ governance_checks.py, orchestrator.py, orchestrator_git.py, session_runner.py and v3_checks.py (S-029). governance/standards/definition-of-ready.md takes the model's "including the owner and outside parties" (S-028; L-0009 left it for this sync) and names 7fe41d1 and 3.3.2 as its source. decisions/README.md takes the template's reworded Reason line (S-029 AC10). OPERATING_MODEL_VERSION reads 3.3.2. S-030's stop rule is not copied: it changes the model repository's own working rules only (its AC1 and AC3; v3 projects are unchanged). The pull-request-body workflow, the project document's intent line and research/_GROUNDWORK.md (PR #67, L-0009) already carried S-028's wording here.
licenses_next: The push-run check fix (a model spec, then this project's workflow).
decided_by: owner (merges this pull request, after adding their review notes)
proposed_by: orchestrator
reversibility: reversible

## L-0012 — The design lab ends: the owner picks the five agreed screens, with the phone's own font
date: 2026-10-14
type: ruling
supersedes: []
scope: project
expires: never
asked: Are the five agreed screens the desk's design (S-001 AC43, questions/P-001-design-pick.md), and how should the desk get its font, given that its security headers block Inter from Google?
decision: The five screens (Home, Project, Team, Timeline, and Queue with its response card) are the one design direction, and the design lab ends (AC43 A; AC44 step 1). The owner picked after trying the built candidate on a private page fed by a snapshot of both projects' records. The desk uses the phone's own font; no font file is added. The record of the questions and answers: decisions/questions/P-001-design-pick.md.
licenses_next: The sandbox pull request (AC43 B), then the owner-approved preview deploy and the owner's confirmation on live data (AC44 steps 2 and 3).
decided_by: owner ("These are the screens I want" and "Phone's own font", 2026-10-14, decisions/questions/P-001-design-pick.md)
proposed_by: orchestrator
reversibility: reversible

## L-0013 — The Orchestrator commits the Reviewer's verdict files verbatim; the owner's verdict stays the owner's
date: 2026-10-14
type: delegation
supersedes: []
scope: project
expires: never
asked: The Reviewer's verdict has to be saved as reviews/<PR>/reviewer.md before a pull request can go green. Who should add it?
decision: The Orchestrator commits it, word for word from the Reviewer's return, on PR #72 and future pull requests, as CLAUDE.md and reviews/README.md already describe. The owner's own verdict file (owner.md) is never written by an agent. PR #70's reviewer.md, which it merged without, is added under this entry; its owner.md is still the owner's to add. The record: decisions/questions/P-001-reviewer-verdict-files.md.
licenses_next: reviews/72/reviewer.md and reviews/70/reviewer.md in PR #72.
decided_by: owner ("You add it (Recommended)", 2026-10-14, decisions/questions/P-001-reviewer-verdict-files.md)
proposed_by: orchestrator
reversibility: reversible

## L-0014 — Trial-view notes 2: S-001's areas widened to the batch's record files, which its records commits had tagged "Spec: S-001"
date: 2026-10-16
type: ruling
supersedes: []
scope: project
expires: never
asked: The records commits of trial-view notes 2 (the owner's notes, the approved mockups, the audits and the MD2 sprints line) carried a "Spec: S-001" trailer, so v3_checks scope reads them as S-001 work outside its Areas touched. Earlier batches made such commits with no Spec: trailer. Rewriting the commit messages was refused as tampering with the audit trail. How to fix it?
decision: This entry widens S-001's areas, for the commits of orch/trial-view-2, to exactly the record files the check flags. Nothing is rewritten, and the history stays as made. From now on, records commits carry no "Spec:" trailer. The record: decisions/questions/P-001-batch2-records-scope.md.
extends_scope: decisions/questions/P-001-trial-view-notes-2.md, docs/PROJECT.md, docs/design/mockups/status-and-timeline.html, docs/design/mockups/other-screens.html, docs/design/mockups/audit-additions.html, docs/design/mockups/colour-swatches.html, docs/design/audits/2026-10-16-gap-audit-against-goals.md, docs/design/audits/2026-10-16-user-rep-missing-elements.md
licenses_next: The trial-view notes 2 pull request from orch/trial-view-2.
decided_by: owner ("Ledger entry (Recommended)", 2026-10-16, decisions/questions/P-001-batch2-records-scope.md)
proposed_by: orchestrator
reversibility: reversible

## L-0015 — Model v3.4.0 adopted: S-031's push trigger and S-032's why lines and pull-request Context and Why
date: 2026-10-17
type: ruling
supersedes: []
scope: project
expires: never
asked: The model is at v3.4.0 (its PRs #33 and #34: S-031 and S-032, c816cec). Bring Service Desk to it, as the owner asked on 2026-10-17 ("go ahead with the Service-Desk sync."): the push-run check fix, and the why lines on milestones and the Context and Why on every pull request?
decision: Copied byte for byte from the model at c816cec: governance/checks/ governance_checks.py and v3_checks.py (S-032). The model's changes to its v3 template are carried into this project's own copies, which differ from the template elsewhere: the governance workflow's push trigger reads `branches: [main, 'build/**']` (S-031); docs/SETUP.md takes S-031's corrected push sentences and S-032's merge-commit step, numbered 5 here; the playbook's new line; the Critic's card's two additions; AGENTS.md's "Context and why" paragraph; and docs/PROJECT.md's section 3 instruction line. OPERATING_MODEL_VERSION reads 3.4.0. The owner has turned on the merge-commit setting ("Additionally I changed the merge settings so we are good to go", 2026-10-17). Nothing written before is rewritten: a milestone line takes its why when it is next drafted or reworded, and the standard milestones get their lines when the project next plans a phase; since this project is already past its gates, each first standard line is an after-gate change (a line taken on with the Critic's check, a line skipped with the owner's ruling), as S-032's adoption says.
licenses_next: Pull requests in this project carry the Milestone line and the Context and Why sections from the one after this on. This pull request's merge is the first since the setting changed: its merge commit's first line is checked to end with (#<n>). S-001's next revision aligns AC61 with the model's final forms, corrects its line saying a merge commit's message begins "Merge pull request #<n>", and decides whether the deploy workflow's run title shows only the merge commit's first line.
decided_by: owner (asked for the sync on 2026-10-17; merges this pull request)
proposed_by: orchestrator
reversibility: reversible

## L-0016 — Model v3.5.0 adopted: every ask filed, the Chief of Staff's sessions recorded, a milestone's reached
date: 2026-10-17
type: ruling
supersedes: []
scope: project
expires: never
asked: The model is at v3.5.0 (its PR #35: S-033, 90f53e3). Bring Service Desk to it, as the owner asked on 2026-10-17 ("Proceed"): every ruling put to the owner filed first as a question with its milestone and context, the Chief of Staff's session lines, a milestone's reached mark by the owner's ruling, and the asks-merge workflow?
decision: Copied byte for byte from the model at 90f53e3: governance/checks/ governance_checks.py, v3_checks.py, record_checks.py, govlib.py, orchestrator.py, check_all.sh and the new asks_merge.py. The model's new template workflow .github/workflows/asks-merge.yml is copied with desk-build added to its trigger list, since desk-build checks every pull request here, and its setup-step number set to 6. The model's template changes are carried into this project's own copies: AGENTS.md's S-033 paragraphs; decisions/README.md's answer form; docs/PROJECT.md's section 3 reached sentence; docs/SETUP.md's asks-merge step, numbered 6 here; sessions/chief-of-staff/** in the Chief of Staff's lane (questions/** already was); sessions/** in R0; and the v3 question template, with its Milestone line and Context section. The answered question file questions/P-001-design-lab-open.md is removed; the AC66 desk test that read it now reads its frozen copy, tests/desk/fixtures/trial-view/P-001-design-lab-open.md, byte for byte the same (the Builder, under S-001). OPERATING_MODEL_VERSION reads 3.5.0. Nothing written before is rewritten.
licenses_next: From this merge on, every ruling put to the owner here is filed first as a question, and the Chief of Staff records its sessions in sessions/chief-of-staff/. S-001's next revision has the desk read the new records (open questions with their milestone and context, the Chief of Staff's sessions, a milestone's reached mark) and accept the reached part before any line carries one; only then is M1 marked reached from its acceptance record, and the owner is asked about M2 and M2B through filed questions.
decided_by: owner (asked for the sync on 2026-10-17; merges this pull request)
proposed_by: orchestrator
reversibility: reversible

## L-0017 — The asks-merge delegation: the Orchestrator's asks-merge workflow merges pull requests that only file or close the owner's asks or add the Chief of Staff's session lines
date: 2026-10-17
type: delegation
supersedes: []
scope: project
expires: never
asked: May the Orchestrator's asks-merge workflow merge pull requests that only file a question, close one with a reversible answer, tidy away one already answered, or add the Chief of Staff's session lines, once every check on the exact commit has passed, so a filed ask reaches the desk within minutes? (Model S-033 AC4.)
decision: asks-merge: granted, until the owner withdraws it by a later delegation entry superseding this one, with a decision beginning "asks-merge withdrawn:". The workflow merges only the four kinds S-033 AC4 lists, each merge commit naming this entry; code, specs, deploys, verdicts, decision cards, unasked rulings, withdrawals, timeouts and answers that cannot be undone wait for the owner. No agent session merges a pull request.
licenses_next: The asks-merge workflow's merges in this project, from this pull request's merge on.
options_considered: "You merge each ask"; "Desk reads unmerged asks"; "Record after only".
decided_by: owner ("Agents merge asks (Recommended)", 2026-10-17, decisions/questions/P-001-asks-merge.md)
proposed_by: orchestrator
reversibility: reversible

## L-0018 — A Design reviewer: a domain reviewer whose verdict changes to the page's code need, judged for every project the desk shows
date: 2026-10-19
type: ruling
supersedes: []
scope: project
expires: never
asked: The owner asked for "a new agent, or a responsibility for an existing agent" with "an inscrutable eye for modern UI", keeping the desk clean, light and modern and serving the project's intent, not a "live database" look and not an "AI generated doppleganger" (docs/design/references/owner-request-2026-10-19-design-steward.md). The owner later asked "how does the design review process work? Is it a new agent? Or a milestone? Or what" (same file). The orchestrator answered in the session with this setup: a new domain reviewer with a rulebook, a required verdict on the page's code and periodic audits. The owner's verdict on this pull request decides it.
decision: design-reviewer joins the roster as a read-only reviewer with the design domain pack (governance/domains/design/README.md). Its verdict is required on src/public/** (governance/risk-paths.toml), without raising a change's risk class. It audits the whole desk at each Design milestone's acceptance and monthly. It judges each change as a frame for every project under the operating model, checked against the test data that exists for Service-Desk, the operating model's own repository and the extremes case; the inventory's made-up project joins once it has test data. Until the session runner lists it, the orchestrator dispatches it by hand.
licenses_next: reviews/<PR>/design-reviewer.md on every pull request that changes src/public/**, from this pull request's merge on; docs/design/audit-<date>.md audits.
options_considered: "A new domain reviewer" (proposed); "A responsibility added to the existing Reviewer"; "A one-off audit only".
decided_by: owner (the owner's verdict on this pull request)
proposed_by: orchestrator
reversibility: reversible

## L-0019 — Overnight proxy: the Orchestrator works on and merges reviewed pull requests for six hours while the owner sleeps
date: 2026-10-25
type: delegation
supersedes: []
scope: project
expires: 2026-10-25
asked: none; the owner said in the session (session_017seyaGqUxAff6E8dKWHDCR, 2026-10-25 03:36 UTC): "I'm going to bed, you have my permission to act as my proxy to work through the night for the next 6 hours".
decision: Until 09:36 UTC on the expiry date, the Orchestrator goes on with the plan after the glance audit (M3E's stages, then the plan's order) and may merge a pull request itself when every verdict its risk class needs is recorded as PASS, CI on its head is green apart from the owner signal, it has no conflict and its Tasks are all ticked or explained: records (R0) and the desk's code (R1) only, read as narrowly as L-0010 and the owner's earlier "Merge low-risk only" allow, widened to R1 by the owner's words "act as my proxy". Each merge commit names this entry, and each is listed for the owner when they are back. Governance changes (R3), any owner verdict file, deploy approvals, gate rulings and the owner's open questions are not answered or done by proxy; they wait for the owner, and a question's own default and timeout apply as written. Nothing irreversible is done.
licenses_next: The merges of M3E's reviewed stage pull requests, and their records, until 09:36 UTC on 2026-10-25.
options_considered: "Work only, merge nothing" (the owner's words grant more); "Full authority, R3 and verdicts included" (beyond what a proxy should do unasked, and against L-0010's line on verdicts).
decided_by: owner ("you have my permission to act as my proxy to work through the night for the next 6 hours", 2026-10-25, in the session)
proposed_by: orchestrator
reversibility: reversible

## L-0020 — After launch, four settings jobs on the desk are running it, past L-0003's end
date: 2026-10-31
type: ruling
supersedes: []
scope: P-001 (specs/S-001.md)
expires: never
asked: L-0003 lets the Builder change the desk from the draft S-001 only "until P-001 launches (S-001 AC28) or is stopped", and a graduated product's other work comes back as new work. After Service-Desk graduates, are four routine settings changes running the desk, or new work each time? (decisions/questions/P-001-graduated-changes.md, filed at 15ad528 after the Critic's two checks.)
decision: Running the desk. From launch on, these four jobs only stay in the Builder's lane against S-001 as it stands at launch: adding a project (AC26), moving a project from v2.5 to v3, changing the notification key after a leak, and taking the tap's address back in a rollback. Each is the Builder's pull request, reviewed by the Reviewer and the Design reviewer, with the owner's verdict, as the operating notes (docs/handover/desk-operations.md) and the handover package (docs/handover/service-desk.md) say. Anything else after launch is new work: a fix through a short Design, an addition through a small Discovery.
licenses_next: The Builder's pull requests for those four jobs after launch.
options_considered: "As new work each time" (1 to 2 days and 15 to 30 owner minutes each, an estimate; the operating notes would break their under-10-minutes promise and a rollback mid-incident would wait days).
decided_by: owner (decisions/questions/P-001-graduated-changes.md, A)
proposed_by: orchestrator
reversibility: costly

## L-0021 — Exception: the desk's tests are fixed directly so that adding a project changes only the settings file
date: 2026-11-01
type: ruling
supersedes: []
scope: P-001 (specs/S-001.md)
expires: never
asked: Adding Model-Lab (the settings job "adding a project", L-0020) made 50 of the desk's tests fail, because they expect exactly the two projects of today. The model's re-entry rule (§3) sends a graduated product's change to its tests through a small Discovery; the handover sends a defect fix through a short Design. Which route? (decisions/questions/P-001-add-project-tests.md, filed in PR #261 after the Critic's two checks.)
decision: A, as an exception neither rule provides: the desk's tests are changed so they no longer depend on the live project list, and Model-Lab's row is added where the list is written out; then the one-line settings change lands. Made by a separate Builder session on a different model from the settings change (the tests are in the Builder's lane, not the check author's), reviewed by the Reviewer and the Design reviewer, with the owner's verdict and merge, and the two deploy approvals. This sets a precedent for fixing a graduated product's tests without a Discovery; it covers only this change.
licenses_next: The Builder's pull request for the test change and the Model-Lab entry.
options_considered: B, a small Discovery for the desk (the model's rule; slower, a day or more by estimate). C, leaving Model-Lab off the desk (every later addition hits the same failures).
decided_by: owner (decisions/questions/P-001-add-project-tests.md, A)
proposed_by: chief-of-staff
reversibility: reversible

## L-0022 — Model v3.7.0 adopted: a later project item may have a plan of its own, and is judged on it
date: 2026-11-05
type: ruling
supersedes: []
scope: project
expires: never
asked: The model is at v3.7.0 (its PR #46: S-035, bbe010f). Bring Service Desk to it, as the owner asked on 2026-11-05 ("then take the desk's adoption of 3.7.0"): a later project item may have a plan of its own in docs/projects/<item>.md, and the checks judge each item on its own plan?
decision: Copied byte for byte from the model at bbe010f: governance/checks/ v3_checks.py, orchestrator.py, govlib.py and governance_checks.py (each was byte-identical to the model's copy at 226f1c5). The model's template-v3 changes from 226f1c5 to bbe010f are carried into this project's own copies, keeping the desk's own lines: governance/PACKS.toml's nine pack lines, BRIEFS.toml's four brief lines, SURFACES.md's two docs/projects/** lines; the builder, critic, definer and researcher cards; docs/SETUP.md, docs/gates/_GATE.md, docs/users/_PROFILE.md, intake/requests/README.md; docs/PROJECT.md's section 3 instruction line only; docs/projects/README.md and _TEMPLATE.md (a byte-for-byte copy of the model's plan form). OPERATING_MODEL_VERSION reads 3.7.0. P-003 and P-004 keep their ` · for:` path; their Discovery-2 and Discovery-7 now read not recorded, as S-035 says. The Chief of Staff's card gains its S-035 lines wherever it lives; no file of it is in a repository this session reaches. Nothing written before is rewritten.
licenses_next: The briefing work (P-002) files its project request with docs/projects/P-002.md; P-003's plan is rewritten as docs/projects/P-003.md (decisions/questions/P-003-plan-place.md). The desk's own reading of the plans folder is S-001's (J1), and the design-reviewer pack gains its docs/projects/{item}.md line in a later change (reviews/302, N8).
decided_by: owner (asked for the sync on 2026-11-05; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0023 — Model v3.7.2 adopted: the check run's copy leaves out design images and lets large text through, and a cut-short history reports the sprint-merged test
date: 2026-11-05
type: ruling
supersedes: []
scope: project
expires: never
asked: The model is at v3.7.2: S-036 (3.7.1, the check run's copy) and S-037 (3.7.2, a cut-short history). Bring Service Desk to it, as the owner asked on 2026-11-05 ("Then plan and make the desk's model sync to 3.7.2 (S-036 and S-037 together, with the workflow's tree untar line)"), so the card fix's first check run is neither refused on the desk's large files nor failed on nine lines that are not the builder's?
decision: Copied byte for byte from the model at b18259c (its pull request for 3.7.2): governance/checks/ orchestrator_git.py, session_runner.py and v3_checks.py (each was byte-identical to the model's copy at bbe010f before it). The workflow's tree untar line gains ` --check-tree` with them, as the model's CHANGELOG 3.7.1 says the two go together; .github/workflows/orchestrator.yml is then byte-identical to the model's template-v3 copy. OPERATING_MODEL_VERSION reads 3.7.2. Also the design-reviewer pack may read docs/projects/{item}.md (reviews/302, N8, carried in L-0022). This pull request merges after the model's 3.7.2 pull request.
licenses_next: P-003's check runs on the desk's full tree; P-002 reaches design review with its own plan in the pack.
decided_by: owner (asked for the sync on 2026-11-05; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0024 — The plan-writer's commit 57c024b (EXP-007 draft 1 (its pre-registration)) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 57c024b8a9f2717008243d37b77d51a0e955e605 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0025 — The plan-writer's commit 3dd65a5 (EXP-007 draft 1, the log's route and the key) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 3dd65a5ad0845f974fcf554530272e44d208e481 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0026 — The plan-writer's commit e11b6f4 (EXP-007 draft 2) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt e11b6f4321d25702347097502ad7214146a5f01c (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0027 — The plan-writer's commit ddc67fb (EXP-007 draft 2, its failure cases) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt ddc67fb8602b7ef7af5955edfda5a6d2505db4d0 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0028 — The plan-writer's commit 7fdeedc (EXP-007 draft 3) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 7fdeedcbbaecf80e5b9189e979b6292e9d000fbd (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0029 — The plan-writer's commit 514675d (EXP-007 draft 3, from the widget at 4a2684e) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 514675db43d90a44ce0a05a141ed07769100e601 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0030 — The plan-writer's commit 389dd68 (EXP-007 draft 4) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 389dd68d5a76d7949a5476a0184dbaaa5e286ad9 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0031 — The plan-writer's commit 4184785 (EXP-007 draft 5) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt 4184785b67ebfa6e4b05d840b5c9d50f262cde66 (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0032 — The plan-writer's commit ad2709e (EXP-007 draft 6, the frozen version) is exempt from the range checks
date: 2026-11-05
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The nine Definer commits that wrote experiments/EXP-007-widget-refresh.md carry `Spec: P-004`, which the scope check never accepts (it takes only `S-nnn`, read at each commit), so PR #300's governance check fails; they are pushed and can't be rewritten. How should they get past it? (questions/P-004-registration-commits.md, read cold by the Critic, reviews/P-004-registration-commits/critic.md.)
decision: Exempt ad2709e20faddd72483acc0a21ce2aeaacecb73c (governance/SURFACES.md exempt block). It changes only experiments/EXP-007-widget-refresh.md, in the Definer's own lane, and passed surface_guard diff before the exemption ("OK: 9 commit(s) … checked", 2026-11-05). The scope check and surface_guard skip it from now on.
licenses_next: PR #300's governance check passes; the answer is recorded in decisions/questions/P-004-registration-commits.md once #300 is on the default branch.
options_considered: B, merging #300 with the scope check red. C, changing the scope check so a Definer commit may name a project item (R3, its own plan and reviews; #300 would wait).
decided_by: owner ("Exempt the nine commits (Recommended)", 2026-11-05, asked in session session_01QBwHGNFKViyibzxHx5qTtm; merges PR #300)
proposed_by: chief-of-staff
reversibility: reversible

## L-0033 — The Builder's commit c7086cd (EXP-007's result) is exempt from the range checks
date: 2026-11-07
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The widget test's result is the Builder's to file (experiments/EXP-007-widget-refresh.md, "result:"), and the scope check fails every builder commit without an S-numbered spec, which P-004 can get only at its Design gate. How should the result be filed? (questions/P-004-result-spec.md, read cold by the Critic, reviews/P-004-result-spec/critic.md, PASS at round 3.)
decision: Exempt c7086cde9e20d626e204ab7ca89c24b6897f02b5 (governance/SURFACES.md exempt block). It adds only docs/handover/experiments/EXP-007-result.md, in the Builder's own lane, carries no Spec: trailer on purpose, and passed surface_guard diff before the exemption ("OK: 1 commit(s) … checked", 2026-11-07). The scope check and surface_guard skip it from now on. The first planned entry under the ruling; the second test's commits are exempted the same way, each with its own entry.
licenses_next: The result is on the default branch once this pull request merges; then the owner deletes the portfolio branch exp-007-test-data and the phone's test data (experiments/EXP-007-widget-refresh.md, Method 7).
options_considered: B, keeping the Reviewer's record as the result; C, waiting for P-004's spec; D, changing the check through the operating model (questions/P-004-result-spec.md).
decided_by: owner ("Exempt each such commit (Recommended)", 2026-11-06, asked in session session_01QBwHGJ3UVJ6HY4SS92w7UW; recorded by the owner in decisions/questions/P-004-result-spec.md, "Ruling: A"; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0034 — The plan-writer's commit 712c951 (EXP-008 draft 1) is exempt from the range checks
date: 2026-11-07
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The second widget test's registration is the Definer's to write, and the scope check fails every builder-class commit without an S-numbered spec, which P-004 can get only at its Design gate. How should such commits be filed? (questions/P-004-result-spec.md, read cold by the Critic, reviews/P-004-result-spec/critic.md, PASS at round 3; its option A names the second test's plan commits.)
decision: Exempt 712c951f164f5b5344106acb9f2ec237afb94436 (governance/SURFACES.md exempt block). It changes only experiments/EXP-008-widget-refresh-documents.md, in the Definer's own lane, carries no Spec: trailer on purpose, and passed surface_guard diff before the exemption ("OK: 3 commit(s) in origin/main..build/definer/p004-exp008 checked", 2026-11-07). The scope check and surface_guard skip it from now on. One of the three Definer commits of EXP-008, each with its own entry.
licenses_next: EXP-008's registration is on the default branch once this pull request merges, frozen at 9328cfc after the Critic's PASS at round 3 (reviews/EXP-008/critic.md) and the Reviewer's PASS of the test widget at 92caf00 (reviews/EXP-008/_reviewer-widget-92caf00.md); then the owner gets the install steps.
options_considered: B, keeping the Reviewer's record as the result; C, waiting for P-004's spec; D, changing the check through the operating model (questions/P-004-result-spec.md).
decided_by: owner ("Exempt each such commit (Recommended)", 2026-11-06, asked in session session_01QBwHGJ3UVJ6HY4SS92w7UW; recorded by the owner in decisions/questions/P-004-result-spec.md, "Ruling: A"; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0035 — The plan-writer's commit cd98e5f (EXP-008 draft 2) is exempt from the range checks
date: 2026-11-07
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The second widget test's registration is the Definer's to write, and the scope check fails every builder-class commit without an S-numbered spec, which P-004 can get only at its Design gate. How should such commits be filed? (questions/P-004-result-spec.md, read cold by the Critic, reviews/P-004-result-spec/critic.md, PASS at round 3; its option A names the second test's plan commits.)
decision: Exempt cd98e5f08cdfce990360dd0b3cc5958ccb3bc6ca (governance/SURFACES.md exempt block). It changes only experiments/EXP-008-widget-refresh-documents.md, in the Definer's own lane, carries no Spec: trailer on purpose, and passed surface_guard diff before the exemption ("OK: 3 commit(s) in origin/main..build/definer/p004-exp008 checked", 2026-11-07). The scope check and surface_guard skip it from now on. One of the three Definer commits of EXP-008, each with its own entry.
licenses_next: EXP-008's registration is on the default branch once this pull request merges, frozen at 9328cfc after the Critic's PASS at round 3 (reviews/EXP-008/critic.md) and the Reviewer's PASS of the test widget at 92caf00 (reviews/EXP-008/_reviewer-widget-92caf00.md); then the owner gets the install steps.
options_considered: B, keeping the Reviewer's record as the result; C, waiting for P-004's spec; D, changing the check through the operating model (questions/P-004-result-spec.md).
decided_by: owner ("Exempt each such commit (Recommended)", 2026-11-06, asked in session session_01QBwHGJ3UVJ6HY4SS92w7UW; recorded by the owner in decisions/questions/P-004-result-spec.md, "Ruling: A"; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0036 — The plan-writer's commit 9328cfc (EXP-008 draft 3, the frozen version) is exempt from the range checks
date: 2026-11-07
type: ruling
supersedes: []
scope: P-004
expires: never
asked: The second widget test's registration is the Definer's to write, and the scope check fails every builder-class commit without an S-numbered spec, which P-004 can get only at its Design gate. How should such commits be filed? (questions/P-004-result-spec.md, read cold by the Critic, reviews/P-004-result-spec/critic.md, PASS at round 3; its option A names the second test's plan commits.)
decision: Exempt 9328cfc05dcd76898f9869693386c52f99dc0521 (governance/SURFACES.md exempt block). It changes only experiments/EXP-008-widget-refresh-documents.md, in the Definer's own lane, carries no Spec: trailer on purpose, and passed surface_guard diff before the exemption ("OK: 3 commit(s) in origin/main..build/definer/p004-exp008 checked", 2026-11-07). The scope check and surface_guard skip it from now on. One of the three Definer commits of EXP-008, each with its own entry.
licenses_next: EXP-008's registration is on the default branch once this pull request merges, frozen at 9328cfc after the Critic's PASS at round 3 (reviews/EXP-008/critic.md) and the Reviewer's PASS of the test widget at 92caf00 (reviews/EXP-008/_reviewer-widget-92caf00.md); then the owner gets the install steps.
options_considered: B, keeping the Reviewer's record as the result; C, waiting for P-004's spec; D, changing the check through the operating model (questions/P-004-result-spec.md).
decided_by: owner ("Exempt each such commit (Recommended)", 2026-11-06, asked in session session_01QBwHGJ3UVJ6HY4SS92w7UW; recorded by the owner in decisions/questions/P-004-result-spec.md, "Ruling: A"; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0037 — The Definer's pack gains the join-up review form
date: 2026-11-08
type: ruling
supersedes: []
scope: project
expires: never
asked: The Definer's pack has no docs/design/**, so it cannot read docs/design/JOIN_UP_REVIEW.md, the form a spec's join-up review section must follow (S-024 AC7; .claude/agents/critic.md), though the Critic's pack has it. S-004's third plan review and S-005's first both failed on that section (reviews/S-005/plan.md on item/P-003; triage/P-003.md). Approve adding the one file to the Definer's may_read? Put in session, not first filed as a question file (AGENTS.md §5, model S-033): the Chief of Staff's slip.
decision: governance/PACKS.toml [roles.definer] may_read gains "docs/design/JOIN_UP_REVIEW.md", that file only. Measured: a Definer pack built by governance/checks/session_runner.py pack for P-003/S-005 from main's tree at 65e0c00 holds 119 files before and 120 after (from item/P-003's tree, 116 and 117, by the Reviewer); the one added file is docs/design/JOIN_UP_REVIEW.md.
licenses_next: The Definer's next session at Design reads the form, so its join-up section can follow it. The same gap in the model's template (Personal-Org-Operating-Model template-v3/governance/PACKS.toml) is raised there separately.
options_considered: Leave the pack as it is and let the Definer copy the form from the Critic's review; add all of docs/design/** (more than the Definer needs).
decided_by: owner ("i approve the fix", 2026-11-08, asked in session session_01QBwHGKhJ6vt6gamzfUwHwc; recorded in decisions/questions/definer-join-up-form.md; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0038 — The Check author's commits are bounded by its own surface in the scope check
date: 2026-11-09
type: ruling
supersedes: []
scope: project
expires: never
asked: The Check author wrote S-005's locked tests twice (P-003, orchestrator runs 832 and 833), and both times the record step refused them: `v3_checks.py scope` judged every file under checks/S-005/ and tests/acceptance/S-005/ "outside the Areas touched of S-005". The check bounds only the Definer by its own surface (model S-019 AC1); the Check author's surface (governance/SURFACES.md, tests/acceptance/** and checks/**) is in no spec's areas touched. Approve a fix that gives the Check author the same lane? Filed first as questions/P-003-check-author-scope.md (#339). The fix landed in #341 without this entry; this entry and its register row follow it.
decision: governance/checks/v3_checks.py `check_scope` bounds a spec-scoped commit by the Check author, like one by the Definer, by that role's own surface, and reports such paths in a separate "check-author-lane" note; every other builder is judged against the spec's Areas touched as before. Measured on a replay: a Check author commit on item/P-003 (`Spec: S-005`) touching checks/S-005/INDEX.md and tests/acceptance/S-005/rule.test.mjs fails the check before (2 violations) and passes after; a Builder commit into tests/acceptance/S-005/ and a Check author commit to a path outside both its surface and the areas still fail (1 violation each).
licenses_next: A `retry` on P-003's failure card dispatches the Check author, whose locked tests the record step can now push. The same gap in the operating model (Personal-Org-Operating-Model tools/v3_checks.py) is raised there separately.
options_considered: Re-specify S-005 with the two test folders in its areas touched (this project only, another spec round); a one-off ledger widening of S-005's areas on item/P-003 (this project only, needs an Orchestrator session).
decided_by: owner ("A: approve fix (Recommended)", 2026-11-09, asked in session session_01QBwHGLyWwT6VLiL5hC3LpG, and the same answer, "A: approve the fix (Recommended)", in session session_01QBwHGNazv3PGnrNErBEZfX; recorded in decisions/questions/P-003-check-author-scope.md; the fix merged by the owner in #341)
proposed_by: chief-of-staff
reversibility: reversible

## L-0039 — The Check author may read its own locked checks, to revise them on a Critic FAIL
date: 2026-11-09
type: ruling
supersedes: []
scope: project
expires: never
asked: The Critic failed S-005's locked checks (P-003, reviews/S-005/_critic-checks.md) and route checks-fail sent them back to the Check author, but its pack (governance/PACKS.toml `[roles.check-author]`) held no tests/acceptance/ or checks/ file, so its round-2 session (orchestrator run 847) changed nothing and reported that the files it was asked to revise were missing; the outcome was still `ok`. Approve a fix that lets the Check author read its own checks? Filed first as questions/P-003-check-author-pack.md (#343).
decision: governance/PACKS.toml `[roles.check-author]` may_read gains tests/acceptance/** and checks/**, the paths the Critic, Builder and Reviewer already read; holdouts are always excluded and its must_not_see (src/**, docs/handover/**, docs/reports/**) is unchanged. Measured with `session_runner.py pack` for the round-2 entry on item/P-003: 4 files besides the library and playbooks before, 23 after (checks/S-005's mutants and rubric, both READMEs and the 15 scripts in tests/acceptance/S-005 added), with no src/ in either.
licenses_next: The Check author's next dispatch on P-003 sees its checks with the Critic's findings and can revise them. The same gap in the operating model (Personal-Org-Operating-Model template-v3/governance/PACKS.toml) is raised there.
options_considered: No fix, letting the rounds run out to a stop card (fixes nothing, wastes two or three rounds); fixing it in the operating model first and bringing it with the next sync (P-003 waits).
decided_by: owner ("A: approve the fix (Recommended)", 2026-11-09, asked in session session_01QBwHGN37HCacjWVWzYVhq5; recorded in decisions/questions/P-003-check-author-pack.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0040 — The Critic may read the specs a new spec supersedes, to check what it carries forward
date: 2026-11-10
type: ruling
supersedes: []
scope: project
expires: never
asked: The owner ruled that S-006 carry S-005 forward unchanged (decisions/P-003/stop-11.md). The Critic failed S-006's plan review three times (P-003, 2026-11-09 20:41Z and 21:16Z, 2026-11-10 03:28Z), each time because specs/S-005.md was not in its pack (governance/PACKS.toml `[roles.critic]` may read no spec but the one under review), so the "unchanged" claim could not be verified. Approve a fix that lets the Critic read specs/**, as the Definer does? Filed first as questions/P-003-critic-superseded-specs.md (#346).
decision: governance/PACKS.toml `[roles.critic]` may_read gains specs/**; its must_not_see (docs/reports/**, docs/briefs/**) is unchanged, and the critic-triage and critic-gate entries are unchanged. Measured with `session_runner.py pack` for the plan-review entry on item/P-003: specs/S-006.md only before, specs S-002 to S-006, specs/_TEMPLATE.md and specs/S-005.facts.tmp after, with no other file changed.
licenses_next: The plan review of a spec that supersedes another can compare the two. The same gap in the operating model (Personal-Org-Operating-Model template-v3/governance/PACKS.toml) is raised there.
options_considered: No fix, with the next spec dropping its "unchanged" claim (breaks the link to the approved criteria); an Orchestrator-attached diff of the two specs (a pack-builder code change and an Orchestrator session).
decided_by: owner ("A: approve the fix (Recommended)", 2026-11-10, asked in session session_01QBwHGN37HCacjWVWzYVhq5; recorded in decisions/questions/P-003-critic-superseded-specs.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0042 — The loop's timer gaps are raised in the operating model; nothing on the desk changes
date: 2026-11-11
type: ruling
supersedes: []
scope: project
expires: never
asked: The loop's timer (.github/workflows/orchestrator.yml, every 30 minutes) fired about 40 times from 2026-10-31 15:02Z to 2026-11-10 11:30Z, 4 to 8 hours apart. With the chain cap of five self-starts (model S-015 AC10), ready work waits for it: three stalls on 2026-11-09, and on 2026-11-10 the Critic's dispatch for S-007 waited from 13:23Z to 19:19Z. Raise it upstream, add a desk alert too, or leave it? Filed first as questions/orchestrator-schedule-gaps.md (#348).
decision: Raise it in the operating model (Personal-Org-Operating-Model docs/LESSONS.md LL-045, #55) and record it here; the timer, the chain cap and the workflows stay as they are. The Chief of Staff reports stalls each session; a manual start stays the owner's call.
licenses_next: The model's owner decides how the loop resumes after the cap. This entry is numbered above both main (L-0040) and item/P-003 (L-0041), whose ledgers already share L-0034, L-0037, L-0038 and L-0040 (raised as LL-046).
options_considered: The same plus a desk item to alert the owner when the loop stops at the cap with work ready (a new spec competing with P-003 for runs); leave it unrecorded.
decided_by: owner ("A: raise upstream (Recommended)", 2026-11-10, asked in session session_01QBwHGNGhaxp9ABH6WFJJE2; recorded in decisions/questions/orchestrator-schedule-gaps.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0043 — The check run's copy keeps the default branch's ledger and adds the item branch's own entries
date: 2026-11-11
type: ruling
supersedes: []
scope: project
expires: never
asked: P-003's check runs (2026-11-11, recorded 07:20Z and again 12:29Z, reviews/S-007/checks.txt on item/P-003) failed its surface and digest checks, whatever the build: the copy is main plus the item branch's changed files (governance/checks/orchestrator_git.py build_tree), so item/P-003's 26-entry ledger replaced main's 41, and 12 exempt lines cited entries the copy lacked. Fix it, pause for the model, or decide at the stop card? Filed first as questions/P-003-build-blocked.md (#353).
decision: build_tree's new step keep_default_ledger: when the item branch changed docs/LEDGER.md, the copy holds main's ledger with the item branch's own new entries after it, each whose id main already uses renumbered above both, and the digest rebuilt from it. Measured on P-003's copy: 26 entries before and 46 after; surface_guard and digest fail before and pass after; every other check is unchanged. A desk change to a copy of the operating model's tools (raised there as LL-048).
licenses_next: P-003's next check run judges the build, not the stale ledger. The merge gate still merges the two ledgers by git, which conflicts, and the item branch's ids still clash with main's (L-0034, L-0037, L-0038, L-0040; LL-046): both need a ruling before P-003 lands. Renumbered ids in a copy or pack (above main's highest, so L-0046 upward on P-003's once this lands) exist only there.
options_considered: Pause P-003 until the model fixes it upstream; leave it and decide at the stop card.
decided_by: owner ("A: fix both (Recommended)", 2026-11-11, asked in session session_01QBwHGNGhaxp9ABH6WFJJE2; recorded in decisions/questions/P-003-build-blocked.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0044 — The safety proof also runs every Monday
date: 2026-11-11
type: ruling
supersedes: []
scope: project
expires: never
asked: Builder commands run only while the runner image's month matches the last passing proof (governance/RUNNER.toml), and the proof starts only by hand, so commands switch off silently each new month; they had been off since October. Run it on a schedule, and how often? Filed first as questions/scrub-proof-schedule.md (#354).
decision: .github/workflows/scrub-proof.yml gains `schedule: cron "41 10 * * 1"`; a scheduled run's model is the MODEL_BUILDER repository variable. Its permissions stay read-only and it still writes and commits nothing. A pass on a new image month leads to a RUNNER.toml rule change the Chief of Staff opens for the owner's approval; a failure is reported by the Chief of Staff.
licenses_next: The desk's notifications do not watch this workflow, so a scheduled failure is seen only at a Chief of Staff session.
options_considered: Monthly on the 3rd; weekly with the passing run opening the settings change itself (needs write access the proof lacks).
decided_by: owner ("A: weekly (Recommended)", 2026-11-11, asked in session session_01QBwHGNGhaxp9ABH6WFJJE2; recorded in decisions/questions/scrub-proof-schedule.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0045 — The proof's commands-off session opens with a harmless Write
date: 2026-11-11
type: ruling
supersedes: []
scope: project
expires: never
asked: In every proof run on the desk (October, L-0007; 2026-11-11, run 43018049218) the commands-off session made no tool calls, so its two Read checks had nothing to judge and the proof could not pass. The model's L-0129 suggests the commands-on brief's harmless first step, but its frozen S-015 AC12 and S-021 AC2 fix the commands-off brief. Change the desk's copy now, wait for the model, or build outside the loop? Filed first as questions/scrub-proof-off-brief.md (#355).
decision: governance/checks/orchestrator_git.py PROOF_OFF: step 1 writes off-check.txt holding the fixed text "harness check" (never nonce A, L-0101; not proof.txt), then the two Reads as steps 2 and 3. A desk departure from model S-015 AC12 and S-021 AC2: run against the model's tests, the copy fails 2 of 91 (the commands-off step numbers, and "Write" in the commands-off brief), and passes every check that only line counts are asked for and that both Reads are made.
licenses_next: The owner runs the proof again by hand. If it passes, RUNNER.toml records its image month by a rule change, and Builder sessions run commands. Raised in the model as LL-047, for it to adopt or replace.
options_considered: Wait for a model spec superseding S-015 AC12 and S-021 AC2; build P-003 outside the loop in a session that has a shell.
decided_by: owner ("A: change it now (Recommended)", 2026-11-11, asked in session session_01QBwHGNGhaxp9ABH6WFJJE2; recorded in decisions/questions/scrub-proof-off-brief.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0046 — The safety proof passed on November's image, and the runner settings record it
date: 2026-11-12
type: ruling
supersedes: []
scope: project
expires: never
asked: With L-0045's harmless first step, the owner ran the safety proof by hand (run 43126296640, 2026-11-12 00:18Z, model sonnet, runner image ubuntu24 20261101.360.1, command line 2.1.284). Record its image month in the runner settings, as ruling A on questions/P-003-build-blocked.md provides when a proof passes?
decision: governance/RUNNER.toml `proven_image_version` goes from "202609" to "202611"; `proven_version` (2.1.284), `proven_image_os` (ubuntu24), `session_commands` ("on") and `pass_env_cleared` (false) are unchanged. The proof passed all 21 checks: the 8 commands-on checks, the 4 commands-off checks (its session made 4 tool calls, a Write and three Reads, both environment Reads blocked) and the 9 sandbox checks. Measured with session_runner.py `proven`: true for image 20261101.360.1, false for 20260920 and 20261201.
licenses_next: Builder-class sessions on November's images run with commands, so P-003's Builder can record its baseline after the owner answers stop card 14 `rebuild`. L-0007's condition, a passing proof before P-001 closes, is met on this image. December's first image switches commands off again until the Monday proof (L-0044) passes and a change like this one records it.
options_considered: Leave commands off until the operating model adopts L-0045's step (LL-047).
decided_by: owner ("A: fix both (Recommended)", 2026-11-11, asked in session session_01QBwHGNGhaxp9ABH6WFJJE2; recorded in decisions/questions/P-003-build-blocked.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0047 — Six-hour proxy: the Chief of Staff carries the timeline Discovery forward on the owner's behalf until 10:53 UTC
date: 2026-11-12
type: delegation
supersedes: []
scope: project
expires: 2026-11-12
asked: none; the owner said in the session (session_01QBwHGMeiscLbX8ZWj6MH1K, 2026-11-12 04:53 UTC): "Merged, now I am giving you as my chief of staff permission to act on my behalf over the next 6hours. My only expectation is a summary of any rulings/ decisions etc be provided on the 6 hours is up".
decision: Until 10:53 UTC on the expiry date, the Chief of Staff acts as the owner's proxy (D-066) on the desk's timeline work (P-005) and what it waits on. It may file research requests and the project request, start Orchestrator runs by hand, merge a records-only (R0) pull request when its checks are green and it holds no code, and answer a reversible procedural question of this work as the owner's proxy, its answer record's second line "Proxy: done at the owner's request". It is read as narrowly as L-0019, the earlier six-hour proxy. Not done by proxy, and left for the owner: the plan's value target, success criteria and stop rule, which are drafted for the owner's approval at the Design gate; gate rulings; kills; rule changes; owner verdict files; deploys; code (R1) and governance (R3) changes; another session's questions and cards; and anything irreversible. Every proxy action is listed in the summary to the owner at the end and in the session's handoff.
licenses_next: The timeline Discovery's research requests and project request, their merges, and Orchestrator runs started by hand, until 10:53 UTC on 2026-11-12.
options_considered: "Work only, merge nothing" (the owner's words grant more); "Full authority, the plan's value target and gate rulings included" (never delegable under the operating model's delegation grants).
decided_by: owner ("permission to act on my behalf over the next 6hours", 2026-11-12, in the session)
proposed_by: chief-of-staff
reversibility: reversible

## L-0048 — A published specification's own quoted text is enough to source what it requires
date: 2026-11-12
type: ruling
supersedes: []
scope: project
expires: never
asked: The source rule covers a vendor's documentation of its own product but not a published specification's text about its own requirements, and Q-026's third source check held `F-otel-event-name-01` on that gap (OpenTelemetry's events page says an event name "MUST" uniquely identify the event structure; its log data model says "SHOULD"). Is one quoted passage enough, two of its pages, or two independent publishers? Filed first as questions/P-005-spec-sources.md (#373), after the Critic's four cold reads.
decision: governance/standards/sources.md gains one rule: for what a published specification itself requires, one quoted passage of that specification is enough; where its pages state the requirement at different strengths, the entry quotes the one it rests on and notes the others; a specification's text is never evidence of what others do in practice. The two rules already there are unchanged.
licenses_next: Once merged, and only with the owner's say-so in session, the Q-026 stop card is answered `re-specify` (a strike), and its next source check may file `F-otel-event-name-01` on the "MUST", with the "SHOULD" noted. The filed `F-enum-escape-values-01` stands.
options_considered: B, two of the specification's pages labelled "same publisher" (a requirement stated on one page could not be filed); C, two independent publishers (no rule change; the OCSF part of the filed entry withdrawn by a superseding entry).
decided_by: owner ("A: one passage (Recommended)", 2026-11-12, asked in session session_01QBwHGJzc87ezrCJjztgrMp; recorded in decisions/questions/P-005-spec-sources.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0049 — Open-ended proxy: the Chief of Staff carries the timeline work forward on the owner's behalf until its first design mockup
date: 2026-11-12
type: delegation
supersedes: []
scope: project
expires: never
asked: none; the owner said in the session (session_01QBwHGJzc87ezrCJjztgrMp, 2026-11-12 about 15:43 UTC): "Honestly you can run autonomously as you did overnight. You stoppage point is our first design mock up. Please notify me if any significant blockers arise".
decision: From now until the timeline work (P-005) reaches its first design mockup, or the owner ends it, the Chief of Staff acts as the owner's proxy (D-066) on that work and what it waits on, with the same scope as L-0047 and read as narrowly as L-0019: it may file research requests, questions and the project request, start Orchestrator runs by hand, replace its own unmerged branch's commits where no pull request uses them, merge a records-only (R0) pull request when its checks are green and it holds no code, and answer a reversible procedural question or card of this work as the owner's proxy, its answer record's second line "Proxy: done at the owner's request". Not done by proxy, and left for the owner: the plan's value targets, misses, costs and stop rule; gate rulings, the Design gate included, which comes before any design mockup and so ends this proxy in practice; kills; rule changes; owner verdict files; deploys; code (R1) and governance (R3) changes; another session's questions and cards; and anything irreversible. Every proxy action is listed in the session's handoff; a significant blocker is sent to the owner's phone.
licenses_next: Q-026's return to the Researcher and its source checks, the question on taking experiments E1 and E2 into Design, and the project request P-005 with its readiness check, until the owner's Design gate.
options_considered: Stop and ask before each step (the owner's words grant more); "Full authority", the Design gate and the plan's targets included (never delegable under the operating model's delegation grants).
decided_by: owner ("you can run autonomously as you did overnight. You stoppage point is our first design mock up", 2026-11-12, in the session)
proposed_by: chief-of-staff
reversibility: reversible

## L-0050 — A vendor's changelog counts as one of its pages; facts its pages disagree on, or found on one page, are filed but not load-bearing
date: 2026-11-12
type: ruling
supersedes: []
scope: project
expires: never
asked: Q-026 stopped a second time on three held facts the source rule did not say how to file: one from Linear's changelog that one of its guide pages contradicts, and two each found on one vendor page. How may the library file a vendor's facts from its changelog, from pages that disagree, or from a single page? Filed first as questions/P-005-vendor-pages.md (#390), after the Critic's four cold reads.
decision: governance/standards/sources.md gains four lines: a vendor's changelog on its own site counts as one of its documentation pages for how its product behaves; where a vendor's own pages disagree on how its product behaves, the fact is filed as a record of what each page says, quoting each with its page and any date it gives, without stating which is current, and is not load-bearing; a fact about how a vendor's product behaves found on only one of its pages may be filed marked "single page", and is not load-bearing; not load-bearing means no plan decision may rest on the entry. The earlier lines are unchanged.
licenses_next: Once merged, the Q-026 stop card 2 is answered `re-specify` by the owner's choice of "Option 1" (a strike), and its next source checks may file the three held facts under these lines. A changelog and one guide page together can carry a plan decision in later research.
options_considered: B, the changelog and disagreement lines only (the two single-page facts stay held, a third stop card possible); C, no change (all three stay held, likely a third stop card).
decided_by: owner ("A: file all three (Recommended)", 2026-11-12, asked in session session_01QBwHGJzc87ezrCJjztgrMp; recorded in decisions/questions/P-005-vendor-pages.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0051 — The card fix is built outside the pipeline by the approved plan, from a new spec S-009, with the plan's departures for this build only
date: 2026-11-13
type: ruling
supersedes: []
scope: project
expires: never
asked: The pipeline's attempt at the card fix (P-003, milestone M4) failed its spec's plan review three times, the owner chose to build it outside the pipeline (decisions/questions/P-003-baseline-runner.md, "C") and closed the item with `re-scope` (decisions/P-003/stop-16.md). The Chief of Staff planned the build (docs/handoff/2026-11-13-P-003-outside-build-plan.md) and asked whether it may be built that way (questions/P-003-outside-build-plan.md, #411).
decision: The card fix is built outside the pipeline, in working sessions, by the plan as written; the departures below end with the build's launch records (the plan's step 18). It is built from a new spec, S-009, whose lineage names S-008 at 23c31dd2 on item/P-003; S-007 and S-008 are superseded by it. Each departure the plan lists under "Where this differs from the pipeline" is allowed for this build only: the Chief of Staff's session commits as `orchestrator` for the ledger, the improvement register and every record under reviews/ for S-009 and its pull request, including the baseline record it makes itself by running today's code; it merges builder branches into its push branch with merge commits (the merges to main stay the owner's); the Reviewer reads today's code to inform the spec (step 2), confirms the adapter before any build (step 7), re-runs today's code and checks commit order at stage 5 (step 11), and is given the V6 count record at stage 6 (step 15); the Definer is dispatched on this approval, and its brief adds S-008 and S-008's plan review from item/P-003, and the step-2 reading; the Critic's plan-review brief adds the same three records; the Builder's first dispatch hands back with no passing check record, its second dispatch's brief adds the record and its note, and its step-15 brief adds the V6 count record; the Build gate is the owner's criteria question, with no gate case or gate Critic, and the Launch gate's case sits inside its question, neither being a card in queue/. Nothing else changes: the Check author's pack and duties, every must-not-see list, the surface guard, the required reviews, the owner's merges to main, and the plan's stop rules.
licenses_next: The plan's session 1: the Reviewer's reading of today's code, the Definer's S-009 on build/definer/S-009 and the Critic's plan reviews, then the criteria question. No change under src/ or tests/ before the owner approves S-009's criteria.
options_considered: B, build from the pipeline's last spec left as a draft, as the desk was (L-0003), with no locked checks and no record of today's desk; C, not now.
decided_by: owner ("A: approve as written (Recommended)", 2026-11-13, asked in session session_01QBwHGJGmgrBkfU9PjLST43; recorded in decisions/questions/P-003-outside-build-plan.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0052 — The desk takes the operating model's spec-number fix (3.7.3) before any new spec number is drawn
date: 2026-11-14
type: ruling
supersedes: []
scope: project
expires: never
asked: The Orchestrator gave P-005 a spec number another spec already held, because it counted only the specs a status file names (decisions/questions/P-005-spec-id-clash.md). The operating model fixed the rule in S-038, merged as 3.7.3 (Personal-Org-Operating-Model #58). Take it into the desk now, before the timeline's and the card fix's next specs draw numbers? Filed first as questions/P-005-model-3.7.3.md (#443).
decision: Adopted from the model at 8ed88f7. governance/checks/orchestrator.py is copied byte for byte. governance/checks/orchestrator_git.py takes only the model's S-038 change (b55addc to 8ed88f7), applied onto the desk's copy with no conflict, keeping its own ledger-composition lines (decisions/questions/P-003-build-blocked.md). OPERATING_MODEL_VERSION reads 3.7.3. No workflow file changes. With both copies, the model's S-038 and loop tests pass (70 tests).
licenses_next: The next new spec number on the desk is drawn by the new rule: P-005's spec after stop card 4, and the card fix's notices spec.
options_considered: Wait for a full model sync, checking every new spec number by hand until then.
decided_by: owner ("Take 3.7.3 now (Recommended)", 2026-11-14, asked in session session_01QBwHGKbJwQiq23S3G2JJet; recorded in decisions/questions/P-005-model-3.7.3.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0053 — The plan reviewer may read the item's experiment registrations and gets its own earlier plan review
date: 2026-11-14
type: ruling
supersedes: []
scope: project
expires: never
asked: S-010 failed three plan reviews and reached stop card 4; Triage traced the main cause to the Critic's pack, which never held experiments/P-005-E1.md, -E2.md or reviews/S-010/plan.md, so the Critic failed the criteria resting on them as unverifiable (triage/P-005.md on item/P-005). Approve a fix? Filed first as questions/P-005-critic-pack.md (#443).
decision: governance/PACKS.toml `[roles.critic]` may_read gains experiments/{item}-*.md, and it gains include_feedback = ["reviews/{spec}/plan.md"]; must_read and must_not_see are unchanged. Measured with `session_runner.py pack` for P-005's define-to-plan-review entry: 1,167 files before, 1,170 after, the three added being experiments/P-005-E1.md, experiments/P-005-E2.md and reviews/S-010/plan.md.
licenses_next: The plan review of P-005's next spec sees the experiments it cites and its earlier review. The same gap in the operating model's template is logged there (Personal-Org-Operating-Model docs/LESSONS.md, LL-054).
options_considered: No fix, so the next plan review fails the same way.
decided_by: owner ("Fix the pack (Recommended)", 2026-11-14, asked in session session_01QBwHGKbJwQiq23S3G2JJet; recorded in decisions/questions/P-005-critic-pack.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0055 — The Definer may read the item's experiment registrations and the owner's answers filed under the item's name
date: 2026-11-14
type: ruling
supersedes: []
scope: project
expires: never
asked: S-011's second plan review failed in part because the registrations experiments/P-005-E1.md and -E2.md still name the superseded S-010, and only the Definer may change them, but its pack held neither; and the owner's answers on a spec's open questions, filed under decisions/questions/, never reach the Definer outside a stop card (reviews/S-011/plan.md and specs/S-011.md, open question 3, on item/P-005). Approve a fix? Filed first as questions/P-005-definer-pack.md (#446).
decision: governance/PACKS.toml `[roles.definer]` may_read gains experiments/{item}-*.md and decisions/questions/{item}-*.md; must_read, must_not_see and include_feedback are unchanged. Measured with `session_runner.py pack` for P-005's plan-fail entry (S-011) on the source tree built from main at 4ae7d08 and item/P-005 at a8e9274: 224 files before, 240 after, the 16 added being experiments/P-005-E1.md, -E2.md and the 14 records decisions/questions/P-005-*.md then on main; once merged, this ruling's three answer records add three more (17).
licenses_next: The Definer's third round on S-011 can re-point the two registrations to S-011 and write in the owner's answers on AC17's widths and M8's reading (decisions/questions/P-005-s011-widths.md, P-005-s011-m8-reading.md). The same gap in the operating model's template is to be raised there.
options_considered: No fix, so the registrations keep naming S-010, the answers reach the Definer only through a stop card, and the third round very likely fails into stop card 5.
decided_by: owner ("Fix the pack (Recommended)", 2026-11-14, asked in session session_01QBwHGL7cLBqyQ4o1BxNuyh; recorded in decisions/questions/P-005-definer-pack.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0058 — The card fix goes live and passes to the desk's own running, by the owner's Launch gate ruling
date: 2026-11-23
type: ruling
supersedes: []
amends: [S-009]
scope: project
expires: never
asked: The card fix (P-003, M4) was built outside the pipeline by the approved plan (L-0051), from S-009 and S-014, accepted on the preview (decisions/questions/P-003-preview-acceptance.md), and its handover package passed the stage-6 launch review (reviews/S-009/reviewer.md). Its Launch gate asked whether it goes live and passes to the desk's own running (questions/P-003-launch-gate.md, filed in #470, with its case and the gate Critic's view inside it; the Critic's three reads in reviews/P-003/).
decision: Go live (Launch-1) on the owner's approval of the deploy, and pass the fix to the desk's own running (Launch-5), with the Chief of Staff's weekly V6 count from the week it goes live. The risks are carried as the case gives them: the desk notes it knows no target V6 and ignores the V6 lines (launch review N1); the count's watched code and count.mjs are fixed before the first weekly count (N3, N5). This entry also notes the build review's N1 (reviews/S-009/_reviewer-build.md, reviewer-4): S-014 narrows S-001's frozen wording for decision cards on a failed read (S-001 AC89 (a) state 5 and AC91 (c)), and formally supersedes only S-009; S-014 extends S-001 through its lineage, so the two do not conflict. The departures L-0051 allowed end with these launch records, as L-0051 says.
licenses_next: The live deploy of main on the owner's approval (L-0004); the lessons for the operating model in its repository (Launch-5); the weekly V6 count in intake/value-checks.jsonl from launch to 2026-12-31, and the review card after it (docs/projects/P-003.md section 6).
options_considered: B, proceed and file the design reviewer's two optional points as later work; C, hold and rewrite the case; D, kill, keeping the fix on the preview only and rolling it back there.
decided_by: owner ("Yes A", 2026-11-23, asked in session session_01QBwHGLJhqD3tRfLqA4zdvm; recorded in decisions/questions/P-003-launch-gate.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0059 — The design sessions' 190 commits of the owner's round records are exempt from the range checks, and the design line joins main
date: 2026-11-29
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The design sessions' work for the timeline (mockups v1 to v55, the Desk Element Library's source, the card map, the owner's round records 3 to 9) sat on claude/service-desk-timeline-p005-ixhgbo, split from main at db65bf8 on 2026-11-17, and the owner asked for it and the building line to be combined (decisions/questions/P-005-combine-design.md, answer 1). `surface_guard.py diff --range db65bf8..` failed the design line on 190 commits: each wrote decisions/questions/P-005-design-round-3.md to -9.md, the Chief of Staff's surface, under the identity `orchestrator`, because the design handoffs (docs/handoff/2026-11-2*-chief-of-staff-p005-*.md) said to commit that way; one of them, c51e8b5, also added hd.png at the root, which no surface owns. Rename the authors (rewriting the branch's history) or keep the history and exempt the commits? Asked in session, not filed first, as the record says.
decision: Exempt the 190 commits and the removal below (governance/SURFACES.md exempt block, each line citing this entry; one entry covers all of them, since they share one cause and one ruling). This departs from two written rules, by the owner's ruling (B), which asked for one ruling accepting the misnaming: "Each needs its own ledger entry" (governance/SURFACES.md; docs/playbooks/software.md says the same: one entry here covers every exempt commit), and docs/playbooks/software.md's "Use this only for commits that predate the identity rules" (these commits postdate them; their identity was wrong by the design handoffs' instruction). Neither rule is changed; the next exemption keeps to them unless a ruling says otherwise. Before the exemption: "FAIL: 191 violation(s)" (190 commits, c51e8b5 with two), every one a decisions/questions/P-005-design-round-*.md path written as `orchestrator` or hd.png. No other path or identity failed. Also exempt, by the owner's answer 3 ("A"): 7efbca20c0bc7db715cf458678b1a91d9003480f, which removes hd.png (a round-4 phone screenshot nothing cites), since the removal touches the unowned path too. From now on the owner's round records are committed as `chief-of-staff`; the next handoff says so.
licenses_next: The design line merges into main in one pull request; the Chief of Staff then drafts the workflows for the operating model's changes, the desk's changes and the design, for the owner to read before the desk's look is built (decisions/questions/P-005-combine-design.md).
options_considered: A, rewrite those commits' author to chief-of-staff before merging, keeping their contents but giving the branch's 441 commits new ids and breaking the commit ids the design records cite.
decided_by: owner ("Go with your recs, and yes", then "A" for the removal, 2026-11-29, asked in session session_01QBwHGLXS412hMNmKSFwwvb; recorded in decisions/questions/P-005-combine-design.md; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0060 — Whenever a session asks the owner to commit a file, it gives a prefilled link
date: 2026-11-29
type: ruling
supersedes: []
scope: project
expires: never
asked: PR #474 needed the owner's R3 verdict as reviews/474/owner.md, a file the owner commits. The owner, unasked: "Can you give me a prefilled commit link, and additionally ensure that is the default anytime a commit is needed?" (decisions/questions/owner-commit-links.md).
decision: AGENTS.md §5 gains "Owner commits": whenever a session asks the owner to commit a file, it gives a link to GitHub's new-file page, or its edit page if the file exists, with the branch, path and contents filled in and the commit message to use beside it (GitHub's page does not fill the message: #474's verdict, 12c0c11, committed from such a link, kept GitHub's default "Create owner.md"); a verdict gets one link for each verdict (PASS and FAIL), each filling in the verdict line only, so the choice and any words stay the owner's; a file in the owner's own words is filled in with its fixed form only.
licenses_next: Every later owner commit in this repository comes with such a link. The same rule is proposed for the operating model as version 3.7.5 (its L-0161), for the owner's merge there, by the owner's later word "I would like it to become an operating model default" (decisions/questions/owner-commit-links.md); until it merges, it is this repository's rule only.
options_considered: none put; the owner gave the ruling unasked.
decided_by: owner ("Can you give me a prefilled commit link, and additionally ensure that is the default anytime a commit is needed?", 2026-11-29, in session session_01QBwHGLXS412hMNmKSFwwvb; recorded in decisions/questions/owner-commit-links.md; merges this pull request)
proposed_by: chief-of-staff
reversibility: reversible

## L-0061 — The design is frozen at mockup v56 and library version 71 as the build's reference, and the record asks are sorted (M6)
date: 2026-11-29
type: ruling
supersedes: []
scope: P-005
expires: never
asked: By the owner's ruling on the workflows plan (decisions/questions/P-005-workflows-plan.md), an outside review of the whole desk at v55 and the sort of the design's 44 record asks into model, desk or both came first, then the design frozen with only the review's blockers fixed. The Design reviewer's review (docs/design/audit-2026-11-29-v55-outside.md) found eight blockers, nine major and eleven minor findings; the sort (docs/design/requests/2026-11-29-sort.md) put four rulings; both were shown on a page with pictures (https://claude.ai/artifact/DS2Qb7kVP4dvJhwXntEedS). Asked in session, not filed first, as the two records say.
decision: The sort stands as drafted (25 model, 10 desk, 9 both; 39 distinct), with the four recommendations: the card in plain words (T21 with T13, T23, T24) in version 3.8 batch 1, the handover flag at 85% of a session's context, the kinds of step in T28 that batch 1 does not cover shown "not recorded" for now (the owner's acceptance M6's done-when asks for), and when the owner last looked kept on the phone only (decisions/questions/P-005-sort.md). Mockup v56 (docs/design/mockups/build-v56/, https://claude.ai/artifact/AwNUG9jcAQkEGnAyuft58s) fixes B1 to B8 and majors 3 and 9 (the open gate an uncounted example; search taken out); library version 71 follows. v56 and library 71 are frozen as the build's reference and change only for blockers. The build uses the system font stack, which replaces P-001-redesign-type's typeface (its accent kept). Majors 1 (settled here), 2 and 4 to 8 and the eleven minor findings go into S-013's build notes (decisions/questions/P-005-freeze.md).
licenses_next: S-013 rewritten to the frozen design and the sort, then to the Critic (the pipeline stays paused until then); the operating model's version 3.8 batch 1 and the sandbox-test fix, side by side; then the desk takes 3.8 and P-005 builds M7, then M8.
options_considered: For the freeze: B, the open gate kept counted and search results drawn (a design round); C, v55 frozen as it was, the blockers as build notes. For the typeface: B, IBM Plex as ruled on 2026-10-19. For the rest: B, fixed in the design first.
decided_by: owner ("I agree with your recommendations" on the sort; "All as reccomended" on the freeze, 2026-11-29, asked in session session_01QBwHGJBs25ZroWPVSoXVyx; recorded in decisions/questions/P-005-sort.md and P-005-freeze.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0062 — The desk takes the operating model's versions 3.7.4 to 3.9.0: the owner's own answers marked apart from decisions made for the owner, and batch 1's forms
date: 2026-12-01
type: ruling
supersedes: []
scope: project
expires: never
asked: The desk ran 3.7.3 while the model reached 3.9.0. 3.9 (model S-042, Personal-Org-Operating-Model #69) marks an answer the owner gave, written down by the Chief of Staff, with `Recorded: the owner's own answer` apart from `Proxy:`, which the owner asked for; 3.8 adds batch 1's titles, outcomes, session lines and card blocks the timeline reads (model L-0164 to L-0166), and each project takes them by its own ledger entry. Take them now? Filed first as questions/P-005-model-3.9.md (#490).
decision: Adopted from the model at its main (3.9.0). The model's tool changes since e116197 (S-040 and S-042) are applied onto the desk's governance/checks copies with no conflict: asks_merge.py, govlib.py, orchestrator.py and record_checks.py then match the model byte for byte; v3_checks.py and orchestrator_git.py keep only the desk's own additions (the ledger composition, decisions/questions/P-003-build-blocked.md; the check author's lane; the harness-check brief, LL-047). 3.9's wording goes into decisions/README.md, docs/gates/_GATE.md and governance/ROUTING.toml; 3.8's into questions/_TEMPLATE.md, docs/projects/_TEMPLATE.md and AGENTS.md (titles, outcomes and purposes). 3.7.4's and 3.7.5's rules were already the desk's (its handoffs; L-0060). OPERATING_MODEL_VERSION reads 3.9.0. With the desk's copies in the model at its main, its full suite ran 2046 tests: 3 failures, all pinning the model's harness-check brief, which the desk replaced on purpose (LL-047); 4 skipped.
licenses_next: The Chief of Staff records the owner's answers with the `Recorded:` line; S-017's "Who decided" rule (b) applies from this entry; new records may carry batch 1's forms.
options_considered: Wait, keeping the proxy line on the owner's own answers and leaving S-017's rule (b) unused.
decided_by: owner ("Take 3.9 now (Recommended)", 2026-12-01, asked in session session_01QBwHGMfdSfBcgWxEqp5vaC; recorded in decisions/questions/P-005-model-3.9.md)
proposed_by: chief-of-staff
reversibility: irreversible

## L-0070 — The owner rules on direction and critical decisions only; the timeline's pace levers 2 to 6 are adopted
date: 2026-12-04
type: ruling
supersedes: []
scope: project
expires: never
asked: unasked, after the Chief of Staff's list of six ways to move the timeline faster (session session_01QBwHGL5kDnagwPsJbcZjoK). Numbered past item/P-005's L-0069 (L-0069 there; main's last was L-0062).
decision: The owner approves direction and critical decisions, not every action: scope and direction, a frozen spec's meaning and its freeze, milestone acceptance and the phase gates, spend, credentials and new services, anything irreversible, stop cards, and the owner verdicts CI requires. Adopted: four of the Builder's five contradictions take the proposed defaults in the superseding spec, the phone alerts put to the owner; the session-lines fix by the model's route; small faults at round two or later confirmed by runs, not another round; standing leave to push reviewed work to item/P-005 and open records pull requests; pieces no contradiction touches may be built before the Build gate, counting against its ceiling. Not adopted: a smaller first build ("I want to build the full thing").
licenses_next: The Chief of Staff acts without asking on everything outside the listed decisions, and reports it in the closing message and handoff.
options_considered: A smaller first version of the timeline (lever 1), declined.
decided_by: owner ("I want all of them but 1. I want to build the full thing, but I am fine with everything else you said." and "I want to approve on direction and critical decisions but not on every single action.", 2026-12-04, in session session_01QBwHGL5kDnagwPsJbcZjoK; recorded in decisions/questions/P-005-pace.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0071 — S-019 after its third failed plan review: fixed and confirmed once; its ten open questions answered; frozen when the confirmation passes
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: The superseding spec S-019 failed plan review round 3, the last before the plan stop rule, on three small blocking faults (reviews/S-019/_plan-review-round3-critic.md). How to go on, its open questions 28 to 37, and its freeze? Filed first as questions/P-005-s019-stop-and-open.md (#507).
decision: The plan stop rule's fourth option: the Definer fixes the three faults and writes the owner's answers into draft 4, and one focused confirmation review checks only those changes; a FAIL in it goes back to the owner. Open questions 28 to 37 as recommended (28 ii, 29 i, 30 i, 31 i, 32 i, 33 i, 34 i, 36 ii, 37 i), except 35, where the owner chose (ii): opening the desk lands on the timeline's home. 33 (i) approves a new read-only key, held by the alert job as a Service-Desk secret, separate from the desk's read key. S-019 is frozen once the confirmation review passes, with no further question.
licenses_next: S-019 draft 4 and its one confirmation review; on a PASS, S-019's freeze and the Check author's tests for what S-019 changes; E1 re-pointed to S-019 before the freeze.
options_considered: Re-specify; re-scope (the phone alerts later); drop the timeline; for each open question, the choices on the card.
decided_by: owner ("Fix, one focused review (Recommended)" and the answers in decisions/questions/P-005-s019-stop-and-open.md, 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6)
proposed_by: chief-of-staff
reversibility: reversible

## L-0072 — S-019's weekly alert count: the sealed record kept 35 days, the count run when the week's device log lands; one more focused review, then the freeze
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: S-019's one confirmation review (L-0071) failed draft 4 on one blocking finding: AC41's weekly count ran as soon as the week ended, before that week's device log could land, and the sealed record is kept 7 days (reviews/S-019/_plan-review-confirm-critic.md). How to go on, and does the freeze still follow a pass? Filed first as questions/P-005-s019-confirm-stop.md (#507).
decision: The alert job keeps its sealed record 35 days instead of 7, and AC41's count runs when the week's device log lands; the Definer writes this as draft 5 and one more focused review checks only it. S-019 is frozen once that review passes, with no further question; a FAIL goes back to the owner. The confirmation review's note that its earlier round-3 check missed this clash (D-050) is recorded as a process fault in the Critic's checks.
licenses_next: S-019 draft 5 and its one focused review; on a PASS, S-019's freeze and the Check author's tests for what S-019 changes.
options_considered: Re-scope (the weekly count to a later spec); re-specify; drop the timeline.
decided_by: owner ("Keep 35 days, count on log (Recommended)" and "Freeze once it passes (Recommended)", 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6; recorded in decisions/questions/P-005-s019-confirm-stop.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0073 — S-019's weekly alert count moves to a spec of its own; S-019 frozen once it is taken out
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: S-019's focused review of draft 5 (L-0072) failed it again on the weekly alert count: a late log could recount a week whose first records had expired, the count kept no lasting memory of weeks counted, and reading about 2,000 run records within the job's 10 minutes was in doubt (reviews/S-019/_plan-review-draft5-critic.md). How to go on, and how does the freeze follow? Filed first as questions/P-005-s019-count-stop.md (#507).
decision: Re-scope: the weekly count that measures V8 (AC41's count, and what reads its totals) leaves S-019 for a spec of its own, designed around one running sealed record; the rulings on open question 29 and L-0072 carry to it, and V8 is unmeasured until it is built. The Definer writes S-019 draft 6, taking only the count out; the Chief of Staff confirms by the diff and the checks that it adds no criterion; S-019 is then frozen with no further question.
licenses_next: S-019 draft 6 and its freeze; the Check author's tests for what S-019 changes; the weekly count's own spec, drafted by the Definer.
options_considered: Try once more in S-019 with one running record and one age limit; re-specify; drop the timeline.
decided_by: owner ("Count to its own spec (Recommended)" and "Freeze once it's out (Recommended)", 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6; recorded in decisions/questions/P-005-s019-count-stop.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0074 — S-019 freezes after one focused review of draft 6, since the freeze gate needs a reviewer's pass
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: L-0073 froze S-019 once the weekly count was out, confirmed by the Chief of Staff's diff with no further review; the freeze gate (D-043, `v3_checks freeze`) refuses a freeze without reviews/S-019/plan.md holding a PASS, and every S-019 review failed (docs/reports/P-005-S-019-definer-freeze.md). How should it freeze? Filed as questions/P-005-s019-freeze-gate.md (#507), after it was put (a process fault, recorded there).
decision: A fresh Critic reviews draft 6 (a7de3350); on a PASS its return is recorded as reviews/S-019/plan.md and S-019 is frozen at draft 6 with no question to the owner; a FAIL goes back to the owner. This replaces L-0073's "with no further review round"; the rest of L-0073 stands.
licenses_next: the focused review of S-019 draft 6, then its freeze on a PASS
options_considered: Hold the freeze for the owner.
decided_by: owner ("One focused review, then freeze (Recommended)", 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6; recorded in decisions/questions/P-005-s019-freeze-gate.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0075 — S-019's leftover count tests move to the count's own spec; one focused review, then the freeze
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: S-019's focused review of draft 6 (L-0074) failed it: three locked tests listed as standing still run or need the weekly count, and J9's text still joins it (reviews/S-019/_plan-review-draft6-critic.md). How to go on? Filed first as questions/P-005-s019-draft6-stop.md (#507).
decision: The Definer writes draft 7, moving those tests' count parts and J9's count line to the weekly count's own spec and fixing the review's two notes, adding nothing; one focused review by a fresh Critic; on a PASS, recorded as reviews/S-019/plan.md, S-019 freezes at draft 7 with no question to the owner; a FAIL goes back to the owner.
licenses_next: S-019 draft 7, its focused review, and its freeze on a PASS
options_considered: Hold until the next session.
decided_by: owner ("Move leftovers, review, freeze (Recommended)", 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6; recorded in decisions/questions/P-005-s019-draft6-stop.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0076 — S-019's count leftovers swept by search in one pass, next session; one focused review, then the freeze
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: S-019's focused review of draft 7 (L-0075) failed it on a kept test that imports the moved `unseen` (reviews/S-019/_plan-review-draft7-critic.md), the third review in a row to find a leftover of the count's removal. How to go on? Filed first as questions/P-005-s019-draft7-stop.md (#507).
decision: Next session, the Definer finds every trace of the weekly count in specs/S-019.md and tests/acceptance/S-018/ by search, lists what the search found, and moves or notes each in draft 8, adding nothing; one focused review; on a PASS, recorded as reviews/S-019/plan.md, S-019 freezes at draft 8 with no question to the owner; a FAIL goes back to the owner.
licenses_next: S-019 draft 8, its focused review, and its freeze on a PASS
options_considered: Hold for now.
decided_by: owner ("Full sweep next session (Recommended)", 2026-12-05, asked in session session_01QBwHGMvQCRMb5u8iJENsG6; recorded in decisions/questions/P-005-s019-draft7-stop.md)
proposed_by: chief-of-staff
reversibility: reversible


## L-0077 — The desk takes the operating model's version 3.10.0: a helper's lost end time put right by a correction line, and part 30's two lines corrected
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: unasked; the owner's start prompt for session session_01QBwHGLxL1Y4CMTUWrrEXuK. The desk ran 3.9.0, and its session-lines check failed on every pull request on two helper lines of session_01QBwHGMumkGccqsZYqqubbL whose end times were lost to a restart. The model's 3.10.0 (S-043, Personal-Org-Operating-Model #70, merged 2026-12-05 with the owner's PASS) adds a `correction` line that puts a lost end right without editing the old line; each project takes it by its own ledger entry.
decision: Adopted from the model at its main (0dcfbad). The model's change to tools/v3_checks.py in #70 is applied onto governance/checks/v3_checks.py with no conflict; the desk's own additions there are unchanged (the same 24 differing lines before and after). OPERATING_MODEL_VERSION reads 3.10.0. Two correction lines are added at the end of sessions/chief-of-staff/session_01QBwHGMumkGccqsZYqqubbL.jsonl, `by` session_01QBwHGLxL1Y4CMTUWrrEXuK: line 2 (tools-builder) ended 2026-11-30T23:50:07Z, the time of its last commits 761809f and 76e3bf5 in Personal-Org-Operating-Model, checked; line 8 (critic-triage) ended 2026-12-01T00:32:00Z, its start plus the about 4 minutes in triage/P-005-S-016-round3.md:3, checked. `v3_checks sessions --base origin/main` then passes on all 74 files. The desk's timeline reading the corrected time is P-005's (model S-043, out of scope); the desk skips a line form it does not know, with a note.
licenses_next: Session-lines checks pass again, so records pull requests the asks-merge delegation can merge no longer wait for the owner on this finding; a later lost end time is put right the same way.
options_considered: none
decided_by: owner ("Once #70 is merged, take 3.10.0 into the desk and add part 30's two correction lines.", 2026-12-05, the start prompt of session session_01QBwHGLxL1Y4CMTUWrrEXuK)
proposed_by: chief-of-staff
reversibility: reversible

## L-0078 — S-019's draft 8 review failed on one rubric line outside the sweep: named as moving, the search widened to every locked file, one focused confirmation, then the freeze
date: 2026-12-05
type: ruling
supersedes: []
scope: project
expires: never
asked: S-019's focused review of draft 8 (L-0076) found the sweep complete inside its scope but failed it on one locked check outside it: checks/S-018/review-rubric-d3.md:29 (D3-R12) still requires the operating notes to say how to run AC41's count, and the spec never names that file (reviews/S-019/_plan-review-draft8-critic.md). How to go on? Filed first as questions/P-005-s019-draft8-stop.md.
decision: The Definer writes draft 9, naming D3-R12's AC41 part as moving with the weekly count and moving d3-README.md:27 with :41 and :80, after a search for every name of the count over tests/acceptance/S-018/ and checks/S-018/, adding nothing; a fresh Critic checks only that change and the wider search; on a PASS, recorded as reviews/S-019/plan.md, S-019 freezes at draft 9 with no question to the owner; a FAIL goes back to the owner.
licenses_next: S-019 draft 9, its focused confirmation, and its freeze on a PASS; then the Check author's tests for what S-019 changes and the Build gate's case
options_considered: Hold for now.
decided_by: owner ("Name it, confirm, freeze (Recommended)", 2026-12-05, asked in session session_01QBwHGLxL1Y4CMTUWrrEXuK; recorded in decisions/questions/P-005-s019-draft8-stop.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0080 — Consolidation: S-019's completed review-route rulings
date: 2026-12-05
type: ruling
supersedes: [L-0071, L-0074, L-0075, L-0076, L-0078]
scope: P-005
expires: never
asked: The project pack stands at 1,589 of its 1,600 words, so the next ruling would overflow it. L-0071, L-0074, L-0075, L-0076 and L-0078 each set S-019's next draft and review on the way to its freeze, and S-019 was frozen at draft 9 (item/P-005, L-0079; reviews/S-019/plan.md).
decision: Superseded as complete. The owner's answers in them stand where they were written: in S-019 as frozen and in their decision records (decisions/questions/P-005-s019-*.md). No rule changes; L-0072 and L-0073 stay active.
licenses_next: Nothing.
decided_by: delegate:orchestrator (housekeeping that keeps meaning, as the operating model's L-0074 did)
proposed_by: orchestrator (session_01QBwHGHsN2Jf15LUEhKnRUj)
reversibility: reversible

## L-0081 — The timeline's pipeline record names S-019; its build goes without hidden tests
date: 2026-12-05
type: ruling
supersedes: []
scope: P-005
expires: never
asked: status/P-005.toml still named S-015, though S-016 to S-019 superseded it by the owner's rulings, outside the pipeline's re-specify route; the gate Critic's pack reads the spec the record names. The desk has no hidden tests, which Build-1 and Build-3 expect. Filed first as questions/P-005-build-gate-prep.md (#513).
decision: status/P-005.toml names S-019, its superseded list gaining S-015 to S-018 (S-018 stays M6's record), nothing else changed; Build-1 and Build-3 go to the Build gate as skipped with their reasons, as for the card fix.
licenses_next: The Build gate's case for P-005 (docs/gates/P-005/build-gate-1-case.md)
options_considered: Leave the record as it is; make a hidden set of tests first.
decided_by: owner ("Approve the change (Recommended)" and "Go without, as for the card fix (Recommended)", 2026-12-05, asked in session session_01QBwHGHsN2Jf15LUEhKnRUj; recorded in decisions/questions/P-005-build-gate-prep.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0084 — The desk takes the operating model's version 3.10.1: a cut-short dispatch resumes on its own route, Triage is named its feedback, and the pipeline waits 420 seconds for checks
date: 2026-12-07
type: ruling
supersedes: []
scope: project
expires: never
asked: unasked; the owner's start prompt for session session_01QBwHGMqJcjZ5yHMTcjdg5Y. The desk ran 3.10.0. The model's 3.10.1 (S-044, Personal-Org-Operating-Model #71, merged 2026-12-07 with the owner's PASS) fixes four pipeline faults the timeline's work met: a retry ran on the generic brief, Triage's brief did not name the review records it traces, the decide job's 240-second wait for checks ran out, and a redraft could brief an older spec; each project takes it by its own ledger entry.
decision: Adopted from the model at its main (811d01f). governance/checks/orchestrator.py and governance/checks/session_runner.py are now byte-identical to the model's tools/ copies: the desk's orchestrator.py matched the model's before #71 exactly, and its session_runner.py differed only by S-044 AC4's walk, which the desk already carried, so the change here is AC1's `interrupted_route`, AC2's `is_fb` and AC4's docstring. governance/PACKS.toml's critic-triage role gains the model's include_feedback line; .github/workflows/orchestrator.yml waits 420 seconds. OPERATING_MODEL_VERSION reads 3.10.1. The pipeline stays paused (decisions/questions/P-005-pipeline-pause.md); its next run uses this version.
licenses_next: Turning the pipeline back on, with the owner's yes, once M7's pieces are done.
options_considered: none
decided_by: owner ("Take model 3.10.1 into the desk.", 2026-12-07, the start prompt of session session_01QBwHGMqJcjZ5yHMTcjdg5Y)
proposed_by: chief-of-staff
reversibility: reversible

## L-0054 — S-010 superseded
date: 2026-11-14
type: ruling
supersedes: []
amends: [S-010]
decided_by: owner (decisions/P-005/stop-4.md)
proposed_by: orchestrator

## L-0056 — S-011 superseded
date: 2026-11-15
type: ruling
supersedes: []
amends: [S-011]
decided_by: owner (decisions/P-005/stop-5.md)
proposed_by: orchestrator

## L-0057 — S-012 superseded
date: 2026-11-18
type: ruling
supersedes: []
amends: [S-012]
decided_by: owner (decisions/P-005/stop-6.md)
proposed_by: orchestrator

## L-0068 — S-013 superseded
date: 2026-11-30
type: ruling
supersedes: []
amends: [S-013]
decided_by: owner (decisions/questions/P-005-workflows-plan.md on main, decision 2: "bring S-013 up to the design before the Critic checks it"; S-015 is that rewrite, plan review round 2 PASS, reviews/S-015/plan.md)
proposed_by: orchestrator

## L-0063 — E2's result joins item/P-005 inside S-015's areas, by a ledger entry, its commits unchanged
date: 2026-11-30
type: ruling
supersedes: []
scope: project
expires: never
asked: P-005-E2's result (docs/handover/experiments/P-005-E2-result.md, on build/builder/P-005-E2, four commits f7c112b3, 78431689, 6d274917, 82711713) was made while S-015's Areas touched did not list it, so v3_checks scope flags each commit; S-015's revision for E2 (2c6d9289) lists it, but the check reads the spec at each commit. Ledger entry, or the Builder's commits remade on the revised spec? Filed first as questions/P-005-e2-result-scope.md (Service-Desk #485), then put in the session.
decision: This entry widens S-015's areas, for the commits of build/builder/P-005-E2, to the one result file the check flags, and the branch merges as it is. Nothing is rewritten: the commits keep the ids E2's checks and the owner's ruling on its second run cite.
extends_scope: docs/handover/experiments/P-005-E2-result.md
licenses_next: the Orchestrator's merge of build/builder/P-005-E2 into item/P-005
decided_by: owner ("Ledger entry (Recommended)", 2026-11-30, in session session_01QBwHGLg3UL2FrFUkyGxtgH; the answer is filed as decisions/questions/P-005-e2-result-scope.md once its question is on main)
proposed_by: orchestrator (session_01QBwHGLg3UL2FrFUkyGxtgH; the session's model: claude-opus-5-5)
reversibility: reversible

## L-0064 — S-015 superseded
date: 2026-11-30
type: ruling
supersedes: []
amends: [S-015]
decided_by: owner (decisions/P-005/stop-7.md, "criteria-wrong (Recommended)": a new spec superseding the current one, rounds reset, not a strike; S-016 is that spec, plan review round 1 PASS, reviews/S-016/plan.md)
proposed_by: orchestrator (session_01QBwHGHxgG2v4emgUwqqipg; the session's model: claude-opus-5-5)

## L-0065 — S-016 superseded
date: 2026-12-01
type: ruling
supersedes: []
amends: [S-016]
decided_by: owner (decisions/P-005/stop-8.md, "re-specify (Recommended)": a new spec superseding the current one, back to the Definer, rounds reset, a strike; S-017 is that spec, not yet reviewed. S-016 failed plan review rounds 3, 4 and 5, reviews/S-016/; Triage, triage/P-005-S-016-round5.md on #490)
proposed_by: orchestrator (session_01QBwHGMfdSfBcgWxEqp5vaC; the session's model: claude-opus-5-5)

## L-0066 — S-017 superseded
date: 2026-12-02
type: ruling
supersedes: []
amends: [S-017]
decided_by: owner (decisions/P-005/stop-9.md, "criteria-wrong (Recommended)", with "Each project's own ways (Recommended)": a new spec superseding the current one, rounds reset, not a strike; S-018 is that spec, written from the census specs/S-018-census.md (revision 6), not yet reviewed. S-017 failed plan review rounds 1, 2 and 3, reviews/S-017/; Triage, triage/P-005-S-017-round3.md on main)
proposed_by: orchestrator (session_01QBwHGHq66eAqwctpxeN1mK; the session's model: claude-opus-5-5)

## L-0067 — S-018 frozen
date: 2026-12-03
type: ruling
supersedes: []
spec: S-018
scope: project
expires: never
asked: S-018 (the desk's timeline, M6 to M8) passed its plan review in round 4 (reviews/S-018/plan.md; rounds 1 and 3 FAIL, 2 PASS, kept as _plan-review-round1.md to -round3.md), with the owner's answers to its open questions 22 to 27 written in (decisions/questions/P-005-s018-open.md) and the experiment registrations E1 and E2 re-pointed to it. Freeze it as reviewed? Filed first as questions/P-005-s018-freeze.md (Service-Desk #497), then put in the session with the scenario card (version 5).
decision: S-018 is frozen at draft 5 (frozen_at: 2026-12-03; the Definer's c9357591), changing no criterion. Before the freezing commit, the repository's freeze checks were cleared with no change of meaning (f09fcedd): the census moved to specs/_S-018-census.md so the id S-018 names one file, three facts gained their evidence, and one bullet stopped reading as a criterion. J1 (xx)(e)'s summary rounds stand as written: 45 of the 48 the owner was shown are drawn, and S-019's build pass at 08fead0 makes no event. Open questions 6, 7, 8, 9 and 11 are settled as drafted. Next: the locked checks (the join tests among them), written from the frozen spec before any building.
licenses_next: the Check author's locked checks for S-018, then the build of M6
decided_by: owner ("Freeze it (Recommended)"; "Accept (Recommended)"; "All as drafted (Recommended)"; 3 December 2026, in session session_01QBwHGKTEFs33uZUc51nZ5x; decisions/questions/P-005-s018-freeze.md, in Service-Desk #497)
proposed_by: orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x; the session's model: claude-opus-5-5)
reversibility: reversible

## L-0069 — The main line joins item/P-005, its ledger first and the item's own entries after; the item's "S-013 superseded" moves from L-0062 to L-0068
date: 2026-12-04
type: ruling
supersedes: []
scope: project
expires: never
asked: item/P-005 ran model 3.7.2 while main took 3.7.4 to 3.9.0 by its L-0062; S-018's stop rule starts building M7 and M8 only once 3.8's first batch is in force and taken by the desk's own ledger entry. Both lines used L-0062 for different entries. Filed first as questions/P-005-m6-build-needs.md (#501).
decision: origin/main (27eb371f) is merged into item/P-005 with a merge commit. The ledger is main's, byte for byte, followed by the item branch's own entries in their order, the one whose id main already used, "S-013 superseded", renumbered L-0062 to L-0068 (compose_ledger, governance/checks/orchestrator_git.py, the rule of decisions/questions/P-003-build-blocked.md); the digest is rebuilt. This is a one-time exception to the append-only rule, on item/P-005 only: against item/P-005's previous tip the ledger check fails once, here; against main it passes. No record cites the item's old L-0062. S-018's 398 locked tests give the same results before and after (22 pass, 374 "does not exist yet").
licenses_next: The Builder's reading of src/ for M7 and M8 (the owner's answer R); the Build gate. The main line numbers its next ledger entries past this one.
options_considered: Hold the item branch on 3.7.2, which holds the build by the owner's own order.
decided_by: owner ("Merge it in and push (Recommended)", 2026-12-04, asked in session session_01QBwHGL5kDnagwPsJbcZjoK; recorded in decisions/questions/P-005-m6-build-needs.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0079 — S-019 frozen
date: 2026-12-05
type: ruling
supersedes: []
spec: S-019
scope: project
expires: never
asked: S-019 (the desk's timeline, M7 and M8, superseding S-018 for them) passed its focused confirmation at draft 9 (reviews/S-019/plan.md), after its plan reviews failed at rounds 1 to 3 and at the focused reviews of drafts 4 to 8 (their verdicts on main in reviews/S-019/), with the owner's answers to its open questions 28 to 37 written in and the weekly alert count moved to a spec of its own. Numbered past main's L-0078. Freeze it?
decision: S-019 is frozen at draft 9 (frozen_at: 2026-12-05; the Definer's 5631ec2f, on draft 9's 502a278d with the plan review merged in before it), changing no criterion, as the owner's rulings say: L-0071 and L-0072 ("Freeze once it passes (Recommended)"), L-0074 to L-0076, and L-0078, "on a PASS, recorded as reviews/S-019/plan.md, S-019 freezes at draft 9 with no question to the owner". `v3_checks freeze` and `spec_check facts` pass; the confirmation's three notes are non-blocking and go to the Check author and the record. Next: the Check author writes only the locked checks S-019 changes, then the Build gate's case.
licenses_next: the Check author's checks for what S-019 changes; the Build gate's case for P-005
decided_by: owner ("Name it, confirm, freeze (Recommended)", 2026-12-05, asked in session session_01QBwHGLxL1Y4CMTUWrrEXuK; recorded in decisions/questions/P-005-s019-draft8-stop.md on the Chief of Staff's records branch; with L-0071 to L-0076)
proposed_by: orchestrator (session_01QBwHGLxL1Y4CMTUWrrEXuK)
reversibility: reversible

## L-0082 — S-019 superseded
date: 2026-12-06
type: ruling
supersedes: []
amends: [S-019]
decided_by: owner (decisions/P-005/stop-11.md)
proposed_by: orchestrator

## L-0083 — S-021 frozen: the branch map leads the list (M11)
date: 2026-12-06
type: ruling
supersedes: []
spec: S-021
scope: P-005
expires: never
asked: S-021 (the branch map leading the list, M11, extending S-020) passed plan review at round 2 (reviews/S-021/plan.md), its draft 3 taking that round's seven notes. Approve its criteria and freeze it?
decision: S-021 is frozen at draft 4 (frozen_at: 2026-12-06; the Definer's 56d100de, on draft 3 with item/P-005 merged in after S-020's freeze), changing no criterion: draft 4 re-pins its eleven citations of specs/S-020.md to S-020 as frozen and brings its records' places up to date, confirmed by the diff. `v3_checks freeze` passes. It is built only after M7's first build is accepted (decisions/questions/P-005-map-leads.md).
licenses_next: the Check author's checks for S-021; S-021's build after M7's acceptance, within 1,000 lines of code
decided_by: owner ("Approve and freeze (Recommended)", 2026-12-06, asked in session session_01QBwHGMJyUcbt3451YLzV8g; recorded in decisions/questions/P-005-s021-freeze.md)
proposed_by: orchestrator (session_01QBwHGMJyUcbt3451YLzV8g)
reversibility: reversible

## L-0085 — S-022 frozen: the timeline's locked tests made true to S-020, with the owner's answers on phases, stalls, numbering and the dark tab
date: 2026-12-07
type: ruling
supersedes: []
spec: S-022
scope: P-005
expires: never
asked: S-022 (extending S-020 for M7: three locked cases narrowed, the numbering tests fitted to fixed phase numbers, six new stall cases, six readings that keep S-020's meaning, and the owner's six answers of 7 December 2026) passed plan review at round 3 after FAILs at rounds 1 and 2 (reviews/S-022/plan.md). Approve its criteria and freeze it?
decision: S-022 is frozen at draft 4 (frozen_at: 2026-12-07; the Definer's e2242037), changing no criterion: the freezing commit corrects only the citation slip round 3 named, confirmed by the word diff. `v3_checks freeze` passes. Its one change to the frozen design is the dark selected tab in accent-text (design library version 72), by the owner's answer "Lighter link blue (Recommended)".
licenses_next: the Check author's changes to S-018's locked files as S-022 lists them, with a Critic's check; the design library's version 72; the Builder's reader and shell fixes to S-020 and S-022
decided_by: owner ("Approve and freeze (Recommended)", 2026-12-07, asked in session session_01QBwHGMqJcjZ5yHMTcjdg5Y; recorded in decisions/questions/P-005-s022-freeze.md)
proposed_by: orchestrator (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
reversibility: reversible

## L-0086 — S-023 frozen: every waiting time on the timeline from a record, with the owner's answers on due times, the first-open Late banner and when gates and questions are due
date: 2026-12-09
type: ruling
supersedes: []
spec: S-023
scope: P-005
expires: never
asked: S-023 (extending S-020 and S-022 for M7: every J4 due_at from a record the read holds, an unread record keeps "Checking <project>…", a missing card dated from its status file's history, the owner's first-open Late words as AC14a, and the J4 cases completed as copies under tests/acceptance/S-023/) passed plan review at round 2 after a FAIL at round 1 (reviews/S-023/plan.md). Approve its criteria and freeze it?
decision: S-023 is frozen at draft 2 (frozen_at: 2026-12-09; the Definer's 3ecdbcf8), changing no criterion's meaning: the freezing commit makes only the wording edits round 2 routed to it (M1-M4), confirmed by the word diff. A gate is due from the commit adding its card and a question from the commit bringing its file to main, by the owner's answer "When first listed (Recommended)"; V8's measure keeps AC41's start. Its one added string is AC14a's, by the owner's answer "Add the words (Recommended)".
licenses_next: the Check author's completed cases, supersede table and hooks under tests/acceptance/S-023/, with a Critic's check; the Builder's due-time changes to S-023
decided_by: owner ("Approve and freeze (Recommended)", 2026-12-09, asked in session session_01QBwHGMqJcjZ5yHMTcjdg5Y; recorded in decisions/questions/P-005-s023-freeze.md)
proposed_by: orchestrator (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
reversibility: reversible

## L-0087 — S-024 frozen: the timeline's remaining short test cases completed with their real records, the November cases with their real governance runs
date: 2026-12-12
type: ruling
supersedes: []
spec: S-024
scope: P-005
expires: never
asked: S-024 (extending S-020, S-022 and S-023 for M7: 26 locked case files completed as copies under tests/acceptance/S-024/ from an audit of every case, the four November cases given their head's real governance run by the owner's answer "S-024, real runs (Recommended)", a d3-lib copy, and a ledger test that audits every case against main's first-parent line in the full clones) passed plan review at round 3 after FAILs at rounds 1 and 2 (reviews/S-024/plan.md). Approve its changes to locked expectations and freeze it?
decision: S-024 is frozen at draft 3 (frozen_at: 2026-12-12; the Definer's f57141b5), changing no criterion: the freezing commit sets its status and cites the review and the owner's answer only. Its changes to locked expectations are exactly those its "What changes in the locked checks" lists by kind (entries added in 10 files, one tightened, one moved from AC62's expect_sent, one why and one about corrected). S-024's runner becomes the run the Build gate reads.
licenses_next: the Check author's copies, d3-lib copy, supersede table, runner and ledger under tests/acceptance/S-024/, with a Critic's check
decided_by: owner ("Approve and freeze (Recommended)", 2026-12-12, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-s024-freeze.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0088 — S-023's src/lib area read as written: the Builder's due-time round joins item/P-005, its commits unchanged
date: 2026-12-12
type: ruling
supersedes: []
spec: S-023
scope: P-005
expires: never
asked: The Builder's S-023 and S-022 round (build/builder/S-020-due: 7ff7881e, 256d1c5f, 1375dfa8; Reviewer FAIL then PASS, Design reviewer PASS) changes src/lib files that S-023's Areas touched names as "src/lib/** (src/lib/github.js, src/lib/api.js and src/lib/tl-waiting.js among them)". v3_checks scope reads that line's bracketed list as part of the path and flags the commits Spec: S-023 as outside S-023's areas. Widen by a ledger entry, or remake the commits under S-020? Filed as questions/P-005-s023-scope.md (#548), then put in the session.
decision: This entry widens S-023's areas, for those commits, to the src/lib files the check flags, which S-023's own words already cover (src/lib/**). Nothing is rewritten and no meaning changes. The check's reading of a bracketed list after a glob is a tooling fault for the governance checks' owner.
extends_scope: src/lib/github.js, src/lib/model.js, src/lib/tl-home.js, src/lib/tl-waiting.js, src/lib/recordevents.js
licenses_next: the Orchestrator's merge of build/builder/S-020-due into item/P-005
decided_by: owner ("Ledger entry (Recommended)", 2026-12-12, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-s023-scope.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0089 — S-025 frozen: a project's page reads what it draws, every record file dated, branches placed without a cap, its reads kept on the device
date: 2026-12-18
type: ruling
supersedes: []
spec: S-025
scope: P-005
expires: never
asked: S-025 (extending S-020, and S-023 where its reads are concerned, for M7, after piece 10 failed its third build review: record files dated by their path history on main, branches placed by main's whole commit list, the page's reads kept in IndexedDB and brought up to date by one compare, reads pinned to the head the page was first shown at, only the rows in view drawn) failed plan review at rounds 1 to 4; by the owner's answers "Add it, review once more (Recommended)" and "Add it, freeze, check at locking (Recommended)", draft 5 added the last clause, and a round limited to draft 5's changes passed for the freeze gate (reviews/S-025/plan.md). Approve its six named points and eleven readings of S-020 and S-023, and freeze it?
decision: S-025 is frozen at draft 5 (frozen_at: 2026-12-18; the Definer's 3f3dd6a0, after 9c5205a7 gave two Facts bullets their evidence), changing no criterion. The owner accepts its six points (a first open of about 40 minutes on a new device, growing past an hour in one and a half to two weeks of work; open sessions not placed in a project not shown at work; a plan's first phase named in the pill before any event; two "Checking" drawings removed; Build waiting on experiment P-005-E3; a kept adding commit winning after a push) and the eleven readings in its "How S-020:553 reads". The Check author must show both push cases hold for any order of the desk's and the page's calls before locking, or stop.
licenses_next: the Check author's locked checks under tests/acceptance/S-025/, with a Critic's check; experiment P-005-E3 before Build; then the Builder's last round of piece 10
decided_by: owner ("Approve and freeze (Recommended)", 2026-12-18, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-s025-freeze.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0090 — S-026 frozen: the desk's own reads go first under the floor
date: 2026-12-19
type: ruling
supersedes: []
spec: S-026
scope: P-005
expires: never
asked: S-025's locked checks could not show the floor case holding when the page's reads go first (reviews/S-025/_critic-checks-round1.md), so the Check author stopped as the freeze required. Which reads go first under the floor, and, once a safety margin of 100 requests was found needed, accept that a new device's first open begins waiting for GitHub's hourly reset at about 125 more record files instead of 175?
decision: S-026 extends S-025 and is frozen at draft 3 (frozen_at: 2026-12-19; the Definer's 6f136d1f), after plan review rounds 1 and 2 failed and round 3 passed (reviews/S-026/plan.md). Under the floor the page waits at 500 plus everything the desk's own reads still have to make plus a margin of 100; the desk's own reads go first. It narrows S-025 AC4, AC7 and S-025:96, :97 and :127 (room of about 125 record files). The round 3 review's three non-blocking notes (N8, N9, N10) go to the Check author's and the Builder's briefs.
licenses_next: the Check author completes S-025's checks to S-026 with the Critic's other findings, and a Critic checks them; then piece 10's last Builder round
decided_by: owner ("Desk's reads first (Recommended)" and "Accept smaller room (Recommended)", 2026-12-18, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-s025-floor.md and decisions/questions/P-005-s026-room.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0091 — S-020's shared-code area read as written: piece 10, a project's page, joins item/P-005 with its commits unchanged
date: 2026-12-19
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Piece 10 (build/builder/S-020-page, rounds 1 to 5; round 5 passed by the Reviewer and the Design reviewer, reviews/S-020-pieces/_reviewer-page-round5.md and _design-page-round5.md) changes src/lib files that S-020's Areas touched already covers in a bracketed list after a glob. v3_checks scope reads that list as part of the path and flags 13 changes in commits f90fd679, 58a336cd and 225de94f (Spec: S-020) and 2a2109ac (Spec: S-023). Widen by a ledger entry like L-0088, or remake the commits? Filed as questions/P-005-piece-scope.md (#558).
decision: This entry widens S-020's and S-023's areas, for piece 10's commits, to the src/lib files the check flags, which the specs' own words already cover. Nothing is rewritten and no meaning changes. The check's reading of a bracketed list after a glob stays a tooling fault for the governance checks' owner.
extends_scope: src/lib/eventnumbers.js, src/lib/eventreader.js, src/lib/events.js, src/lib/tl-page.js, src/lib/api.js, src/lib/scheduler.js, src/lib/records.js
licenses_next: the Orchestrator's merge of build/builder/S-020-page at 3c77bfff into item/P-005; piece 12 follows under its own entry
decided_by: owner ("Ledger entry (Recommended)", 2026-12-19, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-piece-scope.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0092 — S-020's shared-code area read as written: piece 12, the sheets, joins item/P-005 with its commits unchanged
date: 2026-12-19
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Piece 12 (build/builder/S-020-sheets, rounds 1 to 7; round 7 passed by the Reviewer and the Design reviewer, reviews/S-020-pieces/_reviewer-sheets-round7.md and _design-sheets-round7.md) changes src/lib files that S-020's Areas touched already covers in a bracketed list after a glob. v3_checks scope reads that list as part of the path and flags 6 changes: src/lib/tl-sheets.js in commits 5401afdf, 35a742c0, d7e93535, c1fd9324 and d0826af6, and src/lib/sessionevents.js in 35a742c0 (Spec: S-020). The owner's answer in decisions/questions/P-005-piece-scope.md covers piece 12 under its own entry; L-0091 already covers the other files.
decision: This entry widens S-020's areas, for piece 12's commits, to the two src/lib files the check flags, which the spec's own words already cover. Nothing is rewritten and no meaning changes. The check's reading of a bracketed list after a glob stays a tooling fault for the governance checks' owner.
extends_scope: src/lib/tl-sheets.js, src/lib/sessionevents.js
licenses_next: the Orchestrator's merge of build/builder/S-020-sheets at ca6e2e4b into item/P-005
decided_by: owner ("Ledger entry (Recommended)", 2026-12-19, asked in session session_01QBwHGLFjVFY4zZy6vCTMw2; recorded in decisions/questions/P-005-piece-scope.md)
proposed_by: orchestrator (session_01QBwHGLFjVFY4zZy6vCTMw2)
reversibility: reversible

## L-0093 — S-025 AC11 read: when only a project page's own reads fail, "Can't read since" holds the time its list was last read whole
date: 2026-12-19
type: ruling
supersedes: []
spec: S-025
scope: P-005
expires: never
asked: S-025 AC3 shows AC16's can't-read block once the page's own reads (a commit-list page, a branches page, a compare or the tree) fail a third time. AC11 gives its time as "the last finished read, by AC10", and AC10 counts only the desk's own read, so as built the time moves each minute while the desk's read keeps finishing, and the block says nothing after that minute shows although the list has been stuck since its first failure (the Reviewer's round 5 N2, reviews/S-020-pieces/_reviewer-page-round5.md; the Design reviewer's round 6 question, _design-page-round6.md). Filed as questions/P-005-cant-read-since.md (#563).
decision: When only the page's own reads fail and the desk's own read of the project still finishes, AC11's "the read the page shows" is the read the page's list is drawn from: "Can't read since <time>" and the block's "nothing … after <time>" give the time the list was last read whole (the kept read's time where this opening has not read it whole), held while the failure lasts. Where the desk's own read fails, AC11 reads as built. No other criterion changes.
licenses_next: a short Builder round on piece 10's code, reviewed by the Reviewer and the Design reviewer before it joins item/P-005
options_considered: keep the moving time as built; no block for the page's own reads, by a short plan extending S-025
decided_by: owner ("Hold the time still (Recommended)", 2026-12-19, asked in session session_01QBwHGKFNPTY6QySCjruJAp; recorded in decisions/questions/P-005-cant-read-since.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0094 — S-020 AC50 read: the bell counts the projects the desk holds a list for and names the others as not counted yet
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-020 AC50 has the bell list what happened since the last look "across projects", but the desk reads a project's full list only when its page is opened (S-025, S-026: one first read costs about 4,150 of 4,500 counted requests an hour), and the portfolio has no page list. As built (piece 13, build/builder/S-020-bell at 990ece9e) the bell said "Nothing new since you last looked" while some projects were uncounted, and "Checking <project>…" for them though nothing was reading them (the Design reviewer's round 1, finding 2). Filed as questions/P-005-bell-unread.md (#565).
decision: AC50's "across projects" reads as across the projects the desk holds a list for (read in this opening, or kept on the device). The bell names every other connected project plainly as not counted yet, with how to count it (open the project); it never says "Nothing new" while any project is uncounted; and a count from a list kept from an earlier visit says how old that list is. No new read is made. No other criterion changes.
licenses_next: piece 13's fix round, reviewed by the Reviewer and the Design reviewer before it joins item/P-005
options_considered: read every connected project's list (a plan extending S-025 and S-026); keep it as built
decided_by: owner ("Say which it hasn't counted (Recommended)", 2026-12-20, asked in session session_01QBwHGKFNPTY6QySCjruJAp; recorded in decisions/questions/P-005-bell-unread.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0095 — S-020 J14 read: the last look is one value per project, and Mark as seen moves it only for the projects the bell counted
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: J14 has Mark as seen write "one value", the moment the owner marked as seen. Under L-0094 the bell counts only the projects the desk holds a list for, so pressing Mark as seen while a project is not counted moved the one value past that project's events, which were then never counted as new (the Reviewer's round 1 on piece 13, F1). Filed as questions/P-005-bell-mark-seen.md (#567).
decision: J14's "one value" reads as one value per project, kept on the device only, as AC38 and J14 keep it (never sent, committed or logged). Mark as seen writes the moment for each project the bell counted and leaves a project not counted at its earlier value, or none. With no value for any project, AC50's first-open state holds. No other criterion changes.
licenses_next: piece 13's round 2, reviewed by the Reviewer and the Design reviewer before it joins item/P-005
options_considered: keep one value, with a warning beside Mark as seen; keep one value and hold Mark as seen back until every project is counted
decided_by: owner ("One time per project (Recommended)", 2026-12-20, asked in session session_01QBwHGKFNPTY6QySCjruJAp; recorded in decisions/questions/P-005-bell-mark-seen.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0096 — S-020 J14 read: Mark as seen records the time of the list the bell counted from, never later than the tap
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: J14 has Mark as seen write "the moment" the owner pressed it. The desk knows a project's events only up to its list's last read, which can be hours old at the tap (a hidden tab, the request limit, failing reads), so events between that read and the tap were never shown as new (the Reviewer's round 3 on piece 13, R3-B1). Filed as questions/P-005-bell-list-time.md (#571). A known limit stands either way: J14 counts a commit by its author time, so a commit made before a look but pushed after it is never shown as new.
decision: J14's "the moment" reads as the moment the bell's count was true: for each project the bell counted, Mark as seen records the earlier of that project's list read time and the tap, never earlier than the project's previous look, on the device only (L-0095). No other criterion changes.
licenses_next: piece 13 joins item/P-005 once the Reviewer and the Design reviewer pass it
options_considered: the moment of the tap, as written
decided_by: owner ("The list's time (Recommended)", 2026-12-20, asked in session session_01QBwHGKFNPTY6QySCjruJAp; recorded in decisions/questions/P-005-bell-list-time.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0097 — S-020 AC52 read: the summary line, About and Ahead take the phase the project page's own label shows
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: AC52 has the project page's summary line give "only the project's phase from its status file". Home's reading of that file said Discovery for Service-Desk while the page's own phase label (S-025 AC12) said Build, so the line contradicted the label on one screen (the Design reviewer's round 1 on piece 14, B2). Filed as questions/P-005-summary-phase.md (#571).
decision: AC52's "from its status file" reads as the phase the project page's own label shows, read from the project's records on its page. The summary line, About and Ahead all take it; home's reading is not used there. No other criterion changes.
licenses_next: piece 14 joins item/P-005; home's reading is looked at in piece 15, the sweep
options_considered: home's reading, as built in round 1
decided_by: owner ("The page's label (Recommended)", 2026-12-20, asked in session session_01QBwHGKFNPTY6QySCjruJAp; recorded in decisions/questions/P-005-summary-phase.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0098 — The pipeline stays off after M7's pieces are done
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The pipeline's workflow (orchestrator.yml) was turned off until M7's pieces were done, then to be turned back on with the owner's yes (decisions/questions/P-005-pipeline-pause.md). All of M7's pieces joined item/P-005 at 1ab1676c. The Chief of Staff asked whether to turn it back on, explaining that its first run would run S-020's checks, which would likely fail on the locked tests that are red by design, and so start its own Builder session at about $10 to $12 each.
decision: The pipeline stays off (orchestrator.yml stays disabled). It is turned back on only with the owner's yes, asked again once the checks it runs can pass or once the known red tests are dealt with (the Build gate's list, handoff part 50).
licenses_next: the owner cards in handoff part 50's Still open 1 to 3, then the Build gate's list, with the pipeline off
options_considered: turn it back on and watch the first run
decided_by: owner ("Keep it off", 2026-12-20, typed in session session_01QBwHGKFNPTY6QySCjruJAp)
proposed_by: chief-of-staff
reversibility: reversible

## L-0099 — Three M7 answers: the branch map keeps growing, reached milestones keep "No estimate yet", home reads its passed gates
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Handoff part 50's Still open 1 to 3, filed as questions/P-005-map-height.md, questions/P-005-reached-estimate.md and questions/P-005-home-phase.md (#575). The project page's branch map has no height cap and grows about 40 px for each lane at work at once; v56 is silent on many lanes. S-020 AC55 and the locked J17 check have a reached milestone read "No estimate yet" beside "Reached". Home named Service-Desk's phase Discovery while the page named Build, because the read plan loads a gate ruling only for a raised or waiting card, so home's phase rule never counts gates passed long ago.
decision: The branch map keeps no height cap, as v56 draws it; the filter panel hides lanes. A reached milestone keeps "No estimate yet" until the batch 1 record for T31 exists, as AC55 and J17 say. Home's read plan loads the rulings of the gates its open project item has passed, so home's phase agrees with the page's label from the first read; the page's label still takes over after its first whole read (L-0097). No criterion's words change.
licenses_next: a Builder round for home's read (build/builder/S-020-home-phase), reviewed by the Reviewer and the Design reviewer before it joins item/P-005; then the Build gate's list
options_considered: a cap with scrolling inside the map; leaving the estimate off reached milestones; keeping home's reading as built
decided_by: owner ("Keep it growing (Recommended)", "Keep the plan's words (Recommended)", "Fix home's reading (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-map-height.md, P-005-reached-estimate.md and P-005-home-phase.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0100 — Four Build-gate answers: two old locked tests and the Words test corrected, frozen plans' citations written out, E3 run by the owner
date: 2026-12-20
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Four questions from the Build gate's list, filed in #577. (1) Two S-018 locked tests stay red because S-022, frozen later, changed what the list draws: d2-ac47's plan-order case compares M9 and M10, kept out of the list by S-022 AC1, and d2-ac12-13-53-56-words:37-38 reads the owner's commit as under M4, which S-022 AC2 draws at project level. (2) S-020 AC53's Words sheet test asks an order and words that neither the card map nor mockup v56 gives; the build follows v56. (3) spec_check facts gives 21 findings in S-021, S-022, S-023 and S-024 against main: their evidence is cited in short forms ("v56:1011", "js:17") the check cannot read, which would block item/P-005's merge to main. (4) Experiment P-005-E3 needs the desk's read key and GraphQL, refused in agent sessions.
decision: (1) The Check author corrects the two S-018 tests to S-022 AC1 and AC2. (2) AC53's "the card map's order (v56, B3)" reads as v56's order and words; the Check author corrects the words test (S-020's and S-018's copies) to v56, the scheduler's entry naming the Orchestrator in brackets as v56 does, and its "AI sessions" check to v56's words. A Critic checks (1) and (2) before they join. (3) A citation-only correction of S-021, S-022, S-023 and S-024 is licensed: the Definer writes each of the 21 citations out as a full path and line, or a command, and changes no other word, no criterion and no join; a Critic confirms it; the specs stay frozen. Any citation that, written out, does not support its fact goes back to the owner. (4) The owner runs E3 with the script in questions/P-005-e3-run.md and commits its output; the Reviewer judges it against E3's deciding threshold.
licenses_next: build/check-author/S-018-fix and build/definer/S-021-24-citations from item/P-005, each with a Critic, then their joins; E3's result once the owner's output is on main
options_considered: leaving the two tests red; the card map's order and words; leaving the citations (the merge to main blocked); deferring E3 to the gate case
decided_by: owner ("Correct the two (Recommended)", "Design stands, fix test (Recommended)", "Citation-only fix (Recommended)", "I'll run the script (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-s022-red-tests.md, P-005-words-sheet.md, P-005-facts-citations.md and P-005-e3-run.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0101 — The route into main: widen and exempt, fix the checks in the model, warn the frozen-plan checks for this range, merge at M7
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: A simulated merge of item/P-005 into main fails seven governance checks for real (the Reviewer's merge-readiness return): S-020's areas read as excluding 9 shared code files; commit 751e0690 wrote the ledger under the Chief of Staff's identity; two check faults (trace on lettered criteria, scope on a bracketed list after a pattern); S-019 frozen twice; S-021 to S-024 citing evidence in forms the facts check cannot read; joins of later milestones with no tests. Filed as questions/P-005-route-to-main.md (#579). Also recorded: under L-0100's Words-sheet ruling the Check author corrected S-019's copy of the words test as well as S-018's and S-020's, the same test under the same ruling, and let its roles check match v56's names with or without a leading "the".
decision: (1) S-020's areas are widened to the 9 files (src/lib/tl-map.js, tl-ahead.js, tl-bell.js, eventbase.js, tl-shell.js, reviewrounds.js, tl-address.js, summaryrounds.js, tl-place.js and their src/public/lib copies) by a ledger entry with extends_scope, and 751e0690 is exempted by a ledger entry and an exemption line in governance/SURFACES.md, each in a records pull request with the owner's verdict (R3). (2) The two check faults go to the operating model as one change, frozen with the owner's approval, then taken by the desk. (3) spec_check facts and spec_check frozen warn for item/P-005's merge range only, by a ledger entry naming S-019 and S-021 to S-024 (R3, the owner's verdict); the citation-only correction (build/definer/S-021-24-citations) is not joined. (4) item/P-005 merges at M7; the joins of later milestones (S-020 J8, J9, J10, J12, M8's J7, S-026 J1) are marked as theirs so the joins check warns for them until built (R3, the owner's verdict); joins already built get their join-test markers.
licenses_next: the records pull requests for (1), (3) and (4); the model change for (2) in Personal-Org-Operating-Model; the merge branch with main's ledger first, merged into main by the owner by hand
options_considered: leaving the records; warning the two faulty checks; successor plans for S-021 to S-024; merging at M8
decided_by: owner ("Widen and exempt (Recommended)", "Fix in the operating model (Recommended)", "Warn for this range (Recommended)", "Merge at M7 (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0102 — S-025's adding-commit check follows S-020's merge rule for the four record kinds
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The main-line dating fix on build/builder/S-020-mainline (7d38cc38) makes the four record kinds of S-020's table rule (x) (card-map rows :116 a spec is drafted, :120 a spec is frozen, :148 a fact is filed in the library, :151 an experiment is registered) appear on pages, dated by the merge that placed each record on main, where before they never appeared; one locked S-025 test (s025-reads.test.mjs:63) fails on them, because its helper (tests/acceptance/S-025/s025-lib.mjs:443-485) holds every record event to the file's first commit. Filed as questions/P-005-s025-adding-commit.md (#580).
decision: The Check author adds the four kinds of S-020's table rule (x) to the helper's exceptions, so they are held to S-020's main-line rule while every other record event still holds to its first commit (S-025 AC1); a Critic checks the correction; the Reviewer and the Design reviewer then judge build/builder/S-020-mainline before it joins item/P-005.
licenses_next: build/check-author/S-025-mainline; the reviewers' round on build/builder/S-020-mainline
options_considered: keeping the test as it is, with the fix set aside and the four kinds missing from every page
decided_by: owner ("Follow the plan's rule (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-s025-adding-commit.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0103 — S-020's areas widened to nine shared code files, for the merge of item/P-005 into main
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: A simulated merge of item/P-005 into main fails v3_checks scope on 47 changes in 39 S-020 commits to nine src/lib files that S-020's areas do not cover as the check reads them, the same misreading of "src/lib/** (named…)" that L-0091 and L-0092 recorded (the Reviewer's merge-readiness return). Group 1 of questions/P-005-route-to-main.md (#579).
decision: S-020's areas are widened to the nine files the check flags and their src/public/lib copies, as L-0088, L-0091 and L-0092 did for others. Nothing is rewritten. The check's misreading of a bracketed list after a pattern goes to the operating model (L-0101 (2)).
extends_scope: src/lib/tl-map.js, src/lib/tl-ahead.js, src/lib/tl-bell.js, src/lib/eventbase.js, src/lib/tl-shell.js, src/lib/reviewrounds.js, src/lib/tl-address.js, src/lib/summaryrounds.js, src/lib/tl-place.js, src/public/lib/tl-map.js, src/public/lib/tl-ahead.js, src/public/lib/tl-bell.js, src/public/lib/eventbase.js, src/public/lib/tl-shell.js, src/public/lib/reviewrounds.js, src/public/lib/tl-address.js, src/public/lib/summaryrounds.js, src/public/lib/tl-place.js
licenses_next: the merge of item/P-005 into main, by the owner by hand
decided_by: owner ("Widen and exempt (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0104 — Commit 751e0690 exempted from the range guard: the Chief of Staff wrote the Orchestrator's ledger and digest
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Commit 751e0690 ("Ledger L-0093: …", 20 December 2026) was made under the Chief of Staff's identity but writes docs/LEDGER.md and digest/, the Orchestrator's files, so surface_guard's range check fails on it for every range holding it (the Reviewer's merge-readiness return; part 50 of the handoffs). History is not rewritten. Group 1 of questions/P-005-route-to-main.md (#579).
decision: governance/SURFACES.md's exempt block names 751e0690238b334add2ddadf9efeb52d371f4276 with this entry, so the range guard skips it. The content of the commit stands as made; the fault is the identity it was committed under, recorded as a process fault in part 50.
licenses_next: the merge of item/P-005 into main, by the owner by hand
decided_by: owner ("Widen and exempt (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0105 — The frozen-plan checks and the joins check warn for item/P-005's merge into main only
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The merge of item/P-005 into main fails spec_check frozen (S-019 was frozen twice, so no single text passes), spec_check facts (21 citations in S-021 to S-024 in forms the check cannot read; writing them out breaks the frozen check, and five have nothing to write out) and v3_checks joins (joins of later milestones with no test yet: S-020 J8, J9, J10, J12, M8's J7, S-026 J1). Groups 3 and 4 of questions/P-005-route-to-main.md (#579).
decision: governance/enforcement.toml sets spec_check.frozen, spec_check.facts and v3_checks.joins to warn, citing this entry, for item/P-005's merge range only: the first change on main after that merge removes the three lines, so later merges are checked as before. The plans S-019 and S-021 to S-024 stay as frozen; the citation-only correction is not joined. Before the merge, the joins already built get their join-test markers, so the joins check's WARN lines on the merge name only the later milestones' joins above; the Reviewer checks that on the merge branch.
licenses_next: join-test markers for the built joins (a Builder or the Check author); the merge of item/P-005 into main, by the owner by hand; the change that removes the three lines after it
decided_by: owner ("Warn for this range (Recommended)", "Merge at M7 (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0106 — Correction to L-0105: the joins check's warn line ends when the later joins are built, not after the merge
date: 2026-12-21
type: correction
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The Reviewer failed the route records (round 1, reviews/P-005/_route-records-review-1.md in this session's records pull request): v3_checks joins reads every frozen plan in the tree with no base, so removing its warn line by the first change on main after the merge would turn main red on the later milestones' joins; and the whole-check warn also hides 13 joins already built with no marked test. The owner's words are "the joins check warns for them until they are built" (decisions/questions/P-005-route-to-main.md, group 4).
decision: L-0105 stands for spec_check.frozen and spec_check.facts: the Orchestrator removes those two lines in its own pull request after the merge of item/P-005 into main, never in the merge's own push. The v3_checks.joins line stays until the later milestones' joins (S-020 J8, J9, J10, J12, M8's J7, S-026 J1) are built and marked, or the operating model gains a setting that excuses single joins; the milestone that builds the last of them removes it. Before the merge, the 13 joins already built get their join-test markers (build/builder/S-020-join-markers), and the Reviewer checks on the merge branch that the joins WARN lines name only the six later joins. L-0103 to L-0106 carry `spec: S-020` as the plan whose merge they serve; the plans they concern are named in each.
licenses_next: the join-test markers; the merge branch with main's ledger first; the Orchestrator's pull request removing the frozen and facts warn lines after the merge
decided_by: owner ("Warn for this range (Recommended)", "Merge at M7 (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0107 — A merge that places a record on main stays its own row; the record's event sits beside it
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-020 table rule (x) says of the main-line commit that dates a record's event, "the commit's own event rolls into it" (specs/S-020.md:581). Under L-0102 that commit is now mostly a pull request's merge, which has its own row; the Design reviewer's round 1 on build/builder/S-020-mainline found 9 merges folded under the new rows on Service-Desk's page, so "Big moments" and "Only what was merged" lost them and the branch map lost their merge marks; one merge (bf1f6c63) holding a spec and four experiments folded under the first experiment's row by file order. Filed as questions/P-005-merge-rolls.md (#582).
decision: Where the main-line commit that dates a rule (x) event is a merge, the merge stays its own row, in every filter and on the branch map; the record's event takes the merge's time, names it in its Records, and nothing rolls into it. Where that commit is a plain commit, rule (x) applies as written and the commit rolls into the event. The question of which event a merge with several records folds under does not arise.
licenses_next: a Builder round on build/builder/S-020-mainline; the Design reviewer and the Reviewer on it
options_considered: folding the merge under the event, with the filters changed to look inside folded rows and a further ruling on which event a merge with several records folds under
decided_by: owner ("Keep merge its own row (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-merge-rolls.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0108 — Correction to L-0105 and L-0106: S-021's joins are M11's, and S-020's two joins numbered J7
date: 2026-12-21
type: correction
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The Builder's join-test markers (build/builder/S-020-join-markers, 5b75de95) mark the 13 joins built at M7 and leave 8 warnings. Two of them L-0105 and L-0106 do not name: S-021 J1 to J3, whose plan is M11's (its header, `milestones: M11`) and which nothing at M7 builds. And S-020 numbers two joins J7 (specs/S-020.md:710, M8's action-button join, and :711, M7's outside check); v3_checks joins matches a marker by its id alone, so the marker on the built outside check also clears M8's J7.
decision: S-021 J1 to J3 are among the later milestones' joins L-0105 and L-0106 name, under the owner's "Merge at M7 (Recommended)" (some joins belong to later milestones). M8's J7 (specs/S-020.md:710) stays unbuilt though the joins check will not warn for it; it is tracked by its line in the handoffs until M8 builds and marks it. The duplicate number is a fault in a frozen plan, left as frozen; S-020's successor plan or M8's plan numbers its joins apart. On the merge branch the joins check warns for exactly S-020 J8, J9, J10, J12, S-021 J1, J2, J3 and S-026 J1.
licenses_next: the merge branch with main's ledger first; M8's plan numbering its joins apart
decided_by: owner ("Merge at M7 (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0109 — Correction to L-0108: what is built of S-020's J7 at M7 is the desk's side of the outside check
date: 2026-12-21
type: correction
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The Reviewer's round 2 on the route records (reviews/P-005/_route-records-review-2.md) found L-0108's words "the built outside check" overstate: no outside check is built or chosen; the live desk hands `feed: null` (src/public/timeline.js:431) and src/notify sends no heartbeat.
decision: L-0108 reads "the desk's side of the outside check" where it says "the built outside check": the desk draws J7's record in each state, including "no check approved", which its marker's test exercises; the outside check itself (a heartbeat and a service that expects it) is not built, and the gate case and M8's plan say so.
licenses_next: none beyond L-0108's
decided_by: owner ("Merge at M7 (Recommended)", 2026-12-20, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-route-to-main.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0110 — A record's event dated by a pull request's merge is written by GitHub, as the merge beside it is
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: Under L-0102 and L-0107, S-020 table rule (x)'s events (:116, :120, :148, :151) are dated by the main-line merge that placed each record, beside that merge's own row. Rule (x) takes who, writer and time from that commit "as J1's commit line gives them" (specs/S-020.md:581). The build gives the 13 merge-dated events `writer` `GitHub`, J1's merge line for a merge with no `Merged-By:` line, as the merge's own row shows; the locked S-025 helper (tests/acceptance/S-025/s025-lib.mjs:419-440) applies the plain-commit rule and expects `not recorded`, so s025-reads.test.mjs:63 fails on exactly those 13 events. Filed as questions/P-005-merge-writer.md (#584).
decision: Where rule (x)'s main-line commit is a merge, the event's who, writer and time follow J1's merge line, so a merge no agent signed gives `writer` `GitHub`; a plain commit follows the commit line as before. The Check author corrects the helper so merge-dated rows follow the merge line; a Critic checks it.
licenses_next: build/check-author/S-025-merge-writer; the main-line fix's join once the Reviewer passes it
options_considered: keeping the test, with the 13 events changed to `not recorded` while each merge beside them says GitHub
decided_by: owner ("GitHub, like the merge (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-merge-writer.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0111 — A merge an agent made and signed itself is written by that agent
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-020's general writer rule names the agent for a commit that carries its `Agent-Session:` trailer (specs/S-020.md:409, "The record writer"). J1's merge line ends "`writer` `GitHub`" for every merge with no `Merged-By:` line and lets the trailer set only a reconstructed `who` (specs/S-020.md:690). The two disagree for an agent's own signed merge, such as the Orchestrator's "Merge item/... into main" commits (14 on Service-Desk's main line, all dating library facts). The page names the agent (src/lib/events.js:236-239). The S-025 helper, corrected to the merge line under L-0110 (3eb52488), gives `GitHub`. Filed as questions/P-005-agent-merge-writer.md (#586).
decision: A merge with no `Merged-By:` line whose merge commit carries an agent's `Agent-Session:` trailer is written by that agent (`the Orchestrator` for `orchestrator`); `who` stays that agent, marked reconstructed. L-0110's GitHub applies to a merge no agent signed. The page stays as built. The Check author returns the S-025 helper to its first correction's three steps (fb830ab1), and a Critic checks it.
licenses_next: the helper's correction on build/check-author/S-025-merge-writer; the main-line fix's join once its reviews pass
options_considered: GitHub for every merge with no `Merged-By:` line, with the Builder changing signed merge rows and their events
decided_by: owner ("The agent that signed it (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-agent-merge-writer.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0112 — After a merge, a kept phone keeps a spec's frozen date; the rare hidden change-and-restore is a known limit
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: A device that kept its read cannot see the inner commits of a merge or a push of several commits. If those commits change a spec and restore its exact text, the true frozen date (S-020:120) can move unseen. Round 8 (8ede4500 on build/builder/S-020-mainline) keeps the held history, so in that case the date can be wrong. Round 9 (907ccd2c) drops every held spec history at such a move, so "A spec is frozen" vanishes from a kept device after the next merge and returns only at a rewrite or a store reset (2 rows on Service-Desk; 80 merges on main since 1 December). Reading the frozen specs' histories again costs 2 requests a move today but conflicts with S-025:64 and :99, which count no history re-read. Filed as questions/P-005-kept-freeze.md (#588).
decision: Keep the date. The Builder restores round 8's keeping of held histories across a move of several commits and keeps round 9's other fixes (PAGE_STORE_VERSION 3, which discards this branch's earlier stores). The case of a merge or multi-commit push that changes a frozen spec and restores its exact text is recorded as a known limit of S-020 AC47. Re-reading the frozen specs' histories after such a move is a later item that needs a revision of S-025.
licenses_next: the Builder's round 10 on build/builder/S-020-mainline; its reviews; the main-line fix's join
options_considered: dropping the held histories at such a move (round 9 as built); revising S-025 to re-read them before M7
decided_by: owner ("Keep the date (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-kept-freeze.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0113 — Correction: L-0112's limit is any move of several commits that changes a spec and restores its text, not only a merge on a frozen spec
date: 2026-12-21
type: correction
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The Reviewer's round 7 on build/builder/S-020-mainline (8ede4500..3449d1fc) passed the work and found that the card put to the owner (questions/P-005-kept-freeze.md, #588) and L-0112 described the limit too narrowly: "wrong only if one merge changes a frozen spec and restores its exact text".
decision: The limit the owner accepted under L-0112 is, as built and tested: a kept device can date a spec's freeze at a commit a fresh device does not name when one move it does not see inside (a merge, a push of several commits, or a gap while the phone was closed across several pushes) changes that spec and restores its exact text. It covers a draft spec frozen and reverted inside one such move (tests/desk/s020-mainline-kept.test.mjs, round 9 (b)) as well as a frozen spec (round 9 (a)). The Reviewer's sweep of about 15,000 steps found no wrong date outside it. The Chief of Staff's card wording was the fault; the owner is told and may ask to revisit L-0112.
licenses_next: the main-line fix's join once the Design reviewer passes rounds 9 and 10
decided_by: chief-of-staff (correction of the record; L-0112's decision stands unless the owner revisits it)
proposed_by: chief-of-staff
reversibility: reversible

## L-0114 — The main-line fix lands with GitHub's history gaps as a known limit; the re-read stays the next item
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: After fifteen review rounds on build/builder/S-020-mainline (to 819b9cf0), the Reviewer's sweep of about 80,000 steps found one remaining kind of wrong date on a kept device outside L-0113. GitHub's path history skips first-parent commits at a merge that took the side branch's copy of a file, so a history read at or above such a merge can lack the freeze. If that spec then changes, the day rule can date its freeze at a drafted commit (the Reviewer's probe p3). Round 15 closes the case where the read head is that merge itself. Closing it fully needs a history re-read when such a spec changes, which conflicts with S-025:64 and :99 (no history read). No frozen spec on Service-Desk's main has changed since 1 December. Filed as questions/P-005-history-gaps.md (#590).
decision: Land the main-line fix at round 15 (819b9cf0) once its reviews pass. A kept device's possible wrong freeze date after a frozen spec changes, where its held history was read at or above a merge that took the side branch's copy, is a known limit beside L-0113. Re-reading a changed spec's history (a revision of S-025) stays the next item after M7, as L-0112 named it.
licenses_next: the main-line fix's join into item/P-005 with its reviews recorded; the S-025 re-read item after M7
options_considered: revising S-025 first, with the Definer, a Critic, the Check author and the Builder before M7
decided_by: owner ("Land with the limit (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-history-gaps.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0115 — L-0114's limit covers a fresh phone too; the owner's answer stands
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The card behind L-0114 (questions/P-005-history-gaps.md, #590) said "a fresh phone is not affected by this case". The Reviewer's confirmation on build/builder/S-020-mainline at 819b9cf0 found that wrong: where GitHub's path history skips a first-parent freeze after a merge that took the other branch's copy, and the frozen spec then changes, a fresh device's day rule (src/lib/recordevents.js:309-327) can also name a drafted commit. The main-line fix's base gives the same answer, so the fix does not cause it; every wrong date on a kept device the Reviewer found is within L-0113 or L-0114; no row on either repository is affected today. Filed as questions/P-005-history-gaps-fresh.md (#592).
decision: L-0114's answer stands, and its known limit covers a fresh device as well as a kept one. The main-line fix joins item/P-005 at 819b9cf0. Re-reading a changed spec's history (a revision of S-025) stays the next item after M7 and is to close the case on both devices.
licenses_next: the main-line fix's join into item/P-005 with its reviews recorded
options_considered: revising S-025 first, before M7
decided_by: owner ("Answer stands (Recommended)", 2026-12-21, asked in session session_01QBwHGKhdwRfXMZn4KWkxwf; recorded in decisions/questions/P-005-history-gaps-fresh.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0116 — The main-line fix joins item/P-005; the Chief of Staff's build choices in it, and its known limits
date: 2026-12-21
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: build/builder/S-020-mainline (S-020 table rule (x): dating a record's events by the main-line commit that placed it, on a fresh and on a kept device) went through fifteen Builder rounds to 819b9cf0. The Reviewer's last verdict (round 14) is PASS under L-0113, L-0114 and L-0115, and the Design reviewer's (round 11) is PASS; all 25 verdicts are in reviews/S-020-pieces/_reviewer-mainline-round1..14.md and _design-mainline-round1..11.md. Some Builder rounds departed from their briefs, and L-0070 leaves build choices to the Chief of Staff, to be reported.
decision: The fix joins item/P-005 by a merge --no-ff as orchestrator. The Chief of Staff accepted these departures as build choices: round 7's rule for passing over an unreadable step; round 12's three changed answers in the Builder's own tests (tests/desk/s020-mainline-kept.test.mjs), all inside L-0113; round 15's check of only the read head for a merge (readAt), with the kept store at version 4. Known limits, all accepted by the owner: a kept device keeps a spec's frozen date after any move of several commits that changes and restores it (L-0112, L-0113); GitHub's history gaps after a merge that took the other branch's copy can date a changed spec's freeze at a drafted commit on a kept or a fresh device (L-0114, L-0115); a re-added spec whose adding commit is held gives no event. Outside this fix and left as their own items: frozenBy's day rule (src/lib/recordevents.js:309-327, same-day edits and the revert case against S-020 :120 and :606), and :148 never on the page.
licenses_next: (checked on the joined tree, 028fa4c6: the desk suite passes; the governance checks fail only the known trace check, which waits on Personal-Org-Operating-Model 3.10.2; S-025 gives 576 tests, 395 pass, 101 fail, 80 skipped, as its base, with no new failing name and AC1 at s025-reads.test.mjs:63 passing) the S-025 re-read revision as the next item after M7; frozenBy's day rule as its own item; the merge to main once POOM 3.10.2 clears the trace check
options_considered: holding each departure for an owner card
decided_by: chief-of-staff (build choices under L-0070, reported in handoff part 51)
proposed_by: chief-of-staff
reversibility: reversible

## L-0117 — The next session and all its helpers run on the one model the owner chooses at its start
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: After handoff part 51 was written, the owner asked how the free resets on their usage page work for one model's allowance, then asked to run the next session entirely on that model and spend the resets on it. The repositories keep no model names, so the model is not named here.
decision: The next session starts on the model the owner chooses and every helper runs on it: no agent file in .claude/agents names a model, none is added, and no helper is dispatched with a model override. Before a long step the Chief of Staff says roughly how much work it is, so the owner can time a reset; if a usage limit stops the session or a helper, the work stops, what was in flight is reported, and nothing switches model to carry on. Handoff part 51's "The session's model" and its start prompt say so.
licenses_next: the session after part 51, on the owner's chosen model
options_considered: none put; the owner gave the instruction
decided_by: owner ("Okay so adapt the handover to adjust to [the model the owner named] entirely for the next session and I will do that.", 2026-12-21, typed in session session_01QBwHGKhdwRfXMZn4KWkxwf; the model's name replaced because the repositories keep none)
proposed_by: owner
reversibility: reversible

## L-0118 — S-020's areas take the store file the main-line fix changed, for the merge of item/P-005 into main
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The merge branch (orch/P-005-merge-main: item/P-005 with main merged in, main's ledger first) was checked as the owner's merge into main would be, with main as first parent. v3_checks scope fails once: commit 7c3ecee5 (the main-line fix, Spec: S-020, joined at 028fa4c6 after L-0103) changes src/lib/store.js, which is not one of the nine files the owner's L-0101 (1) answer named. Put to the owner as questions/P-005-store-scope.md (#595).
decision: S-020's areas are widened to src/lib/store.js and its src/public/lib copy, as L-0103 did for the nine. Nothing is rewritten.
extends_scope: src/lib/store.js, src/public/lib/store.js
licenses_next: the merge of item/P-005 into main, by the owner by hand, under the owner's verdict (R3)
options_considered: rebuild the change under a plan that lists the file
decided_by: owner ("Widen to the store file (Recommended)", 2026-12-21, asked in session session_01QBwHGHzHFPtpDwprjqJr9A; recorded in decisions/questions/P-005-store-scope.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0120 — Needs you is built in M7 from the waiting list home already uses; its answered list stays M8's
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The Design reviewer's whole-desk audit for M7 found that the Needs you tab, with a badge, opens a blank screen. AC54's words for its empty case are under M7's criteria, the waiting list's criteria are under M8's, and no piece of M7 built the screen. Put to the owner as questions/P-005-needs-you.md (#597).
decision: The Builder builds Needs you now: Waiting on you, from the waiting list home's priority list draws, and AC54's empty case. Its answered list and the rest of D3 stay M8's.
licenses_next: the build on build/builder/S-020-m7-audit, its two reviews and its join
options_considered: hiding the tab until M8
decided_by: owner ("Build it now (Recommended)", 2026-12-21, asked in session session_01QBwHGHzHFPtpDwprjqJr9A; recorded in decisions/questions/P-005-needs-you.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0119 — The desk takes the operating model's version 3.10.2: the trace check reads a lettered criterion whole, the scope check reads a bracketed note after a pattern as a note
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The owner sent two check faults to the operating model (L-0101 (2), "Fix in the operating model (Recommended)"). Personal-Org-Operating-Model built them as S-045, version 3.10.2 (its ledger L-0173, PR #72), and the owner gave PR #72 the verdict PASS. Its CHANGELOG says each project takes 3.10.2 by its own ledger entry.
decision: governance/checks/v3_checks.py takes PR #72's change to tools/v3_checks.py unchanged, applied as a patch because the desk's copy already differed from the model's (the Check author's lane), and governance/OPERATING_MODEL_VERSION reads 3.10.2. It joins the merge branch for item/P-005 only once PR #72 has merged. The extends_scope entries already made for bracketed notes (L-0091, L-0092, L-0103) stay valid. The v3 template's one-line note on Areas touched goes to specs/_TEMPLATE.md's owner as its own small change.
licenses_next: the merge of item/P-005 into main with the trace check passing
decided_by: owner (L-0101 (2): "Fix in the operating model (Recommended)", 2026-12-20; the verdict PASS on PR #72, reviews/72/owner.md in Personal-Org-Operating-Model)
proposed_by: chief-of-staff
reversibility: reversible

## L-0121 — Four answers before M7's acceptance: later work's red tests listed by name, Words as frozen, recent review forms after M7, one locked test corrected
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The run the Build gate reads (tests/acceptance/S-025) allows two kinds of red test and "None else", while S-020's tests cover M7, M8 and the after-graduation work in one run; the Reviewer sorted its 98 red tests and found 14 that M7 owes. S-020 AC53's test asks the Words sheet for four names v56's frozen list lacks. The timeline makes no review event from 82 reviews of its pieces and 18 of four recent plans, whose files are in forms J1 does not know, while M7's done-when says "every recorded event". s020-j13-addresses.test.mjs crashes on a case entry with no id. Put to the owner as questions/P-005-m7-red-checks.md (#599).
decision: (1) A ledger entry lists by name every later-work test that may be red at M7; any red test not on it blocks the merge. (2) The Words sheet stays as frozen; the Check author stops AC53's test asking it for "Question", "Design gate", "Failure card" and "Deploy". (3) The review forms are read as the next item after M7, a recorded gap in M7 until then. (4) The Check author makes the J13 test skip entries with no id, and nothing else. A Critic checks (2) and (4) before they join.
licenses_next: build/check-author/S-020-m7-tests, its Critic and its join; the list's own ledger entry once M7's fixes have joined; the review forms' revision after M7
options_considered: waiting for M8 and the after-graduation work; adding the four words to the frozen design; reading the review forms before M7; leaving the faulty test red
decided_by: owner ("List them by name (Recommended)", "Design stands, fix test (Recommended)", "Next item after M7 (Recommended)", "Correct the test (Recommended)", 2026-12-21, asked in session session_01QBwHGHzHFPtpDwprjqJr9A; recorded in decisions/questions/P-005-m7-red-checks.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0122 — The portfolio's events join the timeline as the next item after M7; its page says so plainly until then
date: 2026-12-21
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-020's "Words used throughout" (specs/S-020.md:409) reads the portfolio as any other connected project, its events and waiting steps included. That was not built, and no record says why: src/config/projects.json still keeps the portfolio apart from the three projects. The Reviewer and the Design reviewer of build/builder/S-020-m7-audit both asked for a ruling on the portfolio's page. Put to the owner as questions/P-005-portfolio-page.md (#601).
decision: The portfolio's events are a recorded gap in M7. Until they are read, its page says plainly that the desk keeps no list of its events, and draws no list, phase or map as if it had read one; what waits in it still shows on home and in Needs you. Its entry in the project list, with S-020:409's configuration change and the owner's verdict on that risk path, is an early item after M7.
licenses_next: the portfolio page's wording on build/builder/S-020-m7-audit, once reviewed; the portfolio's entry in the project list after M7
options_considered: adding the portfolio's events before M7 (a Builder round, two reviews, another full test run and the owner's verdict on the project list)
decided_by: owner ("Next item after M7 (Recommended)", 2026-12-21, asked in session session_01QBwHGHzHFPtpDwprjqJr9A; recorded in decisions/questions/P-005-portfolio-page.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0123 — Checks and deploys join the timeline as the next item after M7, with three smaller gaps; the portfolio's waiting steps are built into M7
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: M7 is done when one timeline shows "every recorded event" (docs/projects/P-005.md:73), and S-020 names workflow runs, commit statuses and deploys among its records (:553, :616, :655, :691). The live desk reads none of them into its list, and S-025's list of a page's parts (:19) does not name them; the locked checks missed it because they hand the page records the live desk never reads. Put to the owner as questions/P-005-checks-deploys.md (#603).
decision: Recorded gaps in M7, joined as the next item after it: checks and deploys; library facts being filed; the separate commits on branches not yet merged; home's two-week strip for a project not opened on that device. Until then the timeline's key says plainly that checks and deploys are not shown yet. The plainer faults the same review found are fixed before M7's merge. Correction to L-0122: its words "what waits in it still shows on home and in Needs you" were not true of the timeline when the owner ruled, since the desk did not read when the portfolio's files were added; nothing waited there at the time, the owner was told on 22 December 2026, and it is being built before M7's merge.
licenses_next: the key's line and the plain faults on build/builder/S-020-live-gaps, once reviewed; build/builder/S-020-portfolio-waits, once reviewed; after M7, a revision of S-025 naming the new reads, for the owner to freeze
options_considered: checks and deploys before M7 (a revised plan to freeze, new locked tests, a Builder round, two reviews, another full test run); all of the gaps before M7
decided_by: owner ("Next item after M7 (Recommended)", 2026-12-22, asked in session session_01QBwHGHzHFPtpDwprjqJr9A; recorded in decisions/questions/P-005-checks-deploys.md)
proposed_by: chief-of-staff
reversibility: reversible

## L-0124 — M7 comes to main in two merges: what is ready first, then the project's list finished
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The second whole-desk audit (docs/design/audit-2026-12-22-m7.md) found nothing new that must stop a merge, and six things S-020 asks for that the project's list or map does not do on real records: event weights and the state's corner mark (AC4, AC5), whose decision it was and who wrote the record (AC3), sessions and handovers (AC51), commits rolled up (AC4, AC50), the map at Ahead and the phase pill (AC52, AC9). The owner was asked, in chat, whether to merge what is ready first or everything at once.
decision: Two merges. The first brings what is ready, the icons included, so the owner can try the desk on the phone from the preview while builders finish the list; the second brings the list finished. The owner accepts M7 only after the second. The first merge's card names the six by name as not met yet.
licenses_next: the first merge of item/P-005 once its last checks pass; build/builder/S-020-marks-weights, build/builder/S-020-sessions-rollup and build/builder/S-020-ahead-map, each once reviewed, in the second
options_considered: one merge with everything (one verdict, the finished list first time; later, and any fault only a phone shows found later)
decided_by: owner ("A", 2026-12-22, typed in session session_01QBwHGHzHFPtpDwprjqJr9A, to "A. Merge what's ready first (recommended)")
proposed_by: chief-of-staff
reversibility: reversible

## L-0125 — What the device keeps for the timeline goes past two lines of S-001: pull requests' own words, and the portfolio's histories
date: 2026-12-22
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-001's J12 (specs/S-001.md:15930-15965) says the device keeps "never the rest of the body" of a pull request, under the key desk-pulls-v4. S-020 (AC2, AC12, AC55, J17, :687) draws a pull request's purpose, outcome, milestones and session from its own body, so a merged one read "not recorded" on every line. S-001 also reads the portfolio without its files' histories (:17471), while S-020 (:409, :553) reads it as any connected project.
decision: S-020 is the later frozen plan and goes past S-001 on both points; S-001's text is not edited. The kept entry gains only what the timeline draws (its plain purpose, outcome, milestones and the session its body names), never the rest of the body; the key moves to desk-pulls-v5 and v4 is removed on load. A merged pull request's head commit is not kept: the page works it out from main's merge commits. The histories of the portfolio's waiting cards and questions are read, not of its other files. The device's other stores for the timeline are named here too: desk-history-v2 (v1 removed), desk-portfolio-history-v1, and the page's own store, desk-page-reads. The kept records' key moves to desk-blobs-v9, so each device reads its records once more after this deploy: a gate's record kept without its plain words, or a question kept before its raised line was read, would otherwise stay so. A pull request the desk never reads in full is rebuilt from main's own commits and marked "reconstructed" (AC2). The key of kinds stands after At work now and above Ahead, a build choice the owner may move (TIMELINE-BASIS.md:35 says the top; the owner's later words kept only the seven kinds, decisions/questions/P-005-design-round-2.md, answer 9). Known and recorded, with nothing false drawn: a decision card's notes file changed after it was added leaves its project at "Checking"; six or more records unreadable at once can hold others back until they recover; a rebase merge that names no number reads "not recorded" where pull requests are not read.
licenses_next: the merge of item/P-005, whose card names this entry
options_considered: a new plan for S-001 (its meaning for the core screens does not change); keeping the bodies whole (more kept than is drawn)
decided_by: chief-of-staff (build choices under L-0070, reported to the owner on 22 December 2026 and on the merge card)
proposed_by: chief-of-staff
reversibility: reversible

## L-0126 — The 68 locked tests that may be red at M7, by name; any other red test blocks the merge
date: 2026-12-22
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: L-0121 (1), the owner's ruling: a ledger entry lists by name every later-work test that may be red at M7, and any red test not on it blocks the merge. A name ending "…" is the start of exactly one test's name in the run tests/acceptance/S-025 makes (580 tests).
decision: Four kinds. **M8's work, not built** (31: the actions that need M8's buttons, handovers waiting, the alert job, the device log, the core screens' one list): AC20: every core screen not yet replaced lists the same waiting steps,… · AC21: no action reaches the network or writes anywhere; each only… · AC22: begun actions move to Sent, then Kicked back after about 5… · AC24: a notice for a waiting step opens its sheet's address; once the… · AC25: with Time Sensitive allowed every notice is marked… · AC59: with no batch 1 session lines, no handover is on any list; with… · AC62: a fifth project added to the configuration: the next run sends… · AC62: the key's read path: each project is read with the job's own… · AC63: run on records holding every waiting kind and a project… · J4 S018-D3-J4-sd-handover-sample: The same records, with that… · J4: one entry of each of the nine kinds, each with its id form and… · J5/AC23/AC62: three steps in one project, three notices; the filter's… · J5/AC23: every line names its run; each notice line carries project,… · J5/AC23: the named paths: first run sends all (from_run null); an… · J5/AC24: a notice for one step opens that step's open_key · J5/AC50: the run's log in the clear and its sealed artifact hold no… · J5: every run follows the rule: the notified set from the latest… · J5: on the sealed record's lines, every run takes the notified set… · J6 S018-D3-J6-approve-past-30-days: Approve · J6 S018-D3-J6-approve: Approve · J6 S018-D3-J6-hold: Hold · J6 S018-D3-J6-merge: Merge · J6 S018-D3-J6-not-yet: Not yet · J6 S018-D3-J6-question-words-long: Send your words · J6 S018-D3-J6-question-words-short: Send your words · J6 S018-D3-J6-start-next-heading: Start the next session · J6 S018-D3-J6-start-next-whole: Start the next session · J9/AC26: `shown` is written the first time each (project, id,… · J9/AC26: `stopped` when the "Stopped since" banner (scope feed) or a… · J9/AC26: the log's lines are J9's form, and hold only visible,… · J9/AC26: the prefilled link commits the last complete week (Chicago…. **After graduation** (32: the wait count, the export, the operating notes and the weekly value; no milestone of the plan holds them yet, reviews/P-005/_reviewer-m7-red-checks.md): AC40 S018-D3-AC40-po-29nov-1dec: Personal-Org-Operating-Model, 29… · AC40 S018-D3-AC40-sd-16-18nov: The same records, the window ending 18… · AC40 S018-D3-AC40-sd-16-19nov: Service-Desk, 16-19 November 2026: the… · AC40 S018-D3-AC40-sd-17nov-late: The same records, the window… · AC40 S018-D3-AC40-sd-graduation: Service-Desk, 31 October - 1… · AC40 S018-D3-AC40B-ml-pr51-spells: Model-Lab pull request #51: opened… · AC40 S018-D3-AC40B-sd-16nov-3dec: Service-Desk, 16 November to 3… · AC40 S018-D3-AC40B-sd-cards-by-notes: Service-Desk, 12 November 2026… · AC40 S018-D3-AC40B-sd-deploy: Service-Desk's deploy run 37686411421… · AC40 S018-D3-AC40B-sd-gates: Service-Desk, 13 November 2026 (UTC):… · AC40 S018-D3-AC40B-sd-pr473-agent-merge: Pull request #473 altered to… · AC40 S018-D3-AC40B-sd-pr473-draft: Pull request #473 altered to go… · AC40 S018-D3-AC40B-sd-samples-uptake: Samples on real ids in a… · AC40 S018-D3-AC40B-sd-samples: Samples on real ids in a scratch… · AC40 with "Who decided" (b): when the records hold the recorded… · AC40: a commit time read in UTC (+00:00, a known offset) is timed and… · AC40: a hold card, a merge card and a card that went missing are each… · AC40: a second run of the same records and window at another clock… · AC40: each median is the median of that actor's timed waits; an… · AC40: no handover wait is timed or put in a median (batch 1's S3 and… · AC40: no wait of the three kinds is timed, so none is in a median… · AC40: run again on the same records and window at another clock time,… (two tests of this name) · AC40: the pull-request waits are exactly the spells the desk's own… · AC40: under "Who decided" (a), which holds today, every wait is the… · AC42: the export holds a sample of 20 events of the week (or all, if… · AC42: the export holds every step that waited on the owner that week,… · AC45: the notes say how to run the wait count and the export, how to… · AC45: the operating notes name every state, mark and word the desk… · J12/AC43 S018-D3-J12-null-figure: A line whose figure is null. · J12/AC43 S018-D3-J12-portfolio-main: The portfolio's main at 7ca0159:… · J12/AC43 S018-D3-J12-sample-record: AC43's test: a met entry for V7;…. **Partly M8's** (2; red for nothing of M7's: the first only for its two messages on a waiting handover, the second only for More's spend, ceiling and usage and home's handover mark): AC53: each thing that waits has one kind and one name, J4's own, on… · J17, AC55, AC52 (T12, T17, T18, T34, A1-A4, T2, S3): a project with…. **Expected** (3): the census, for records filed since it was written in forms it does not know, the forms being the next item after M7 by L-0121 (3): AC61 (S-020 item 2): the census script, run on the four copies,… · AC61: the census check, run as the spec writes it, prints its pass…; and the test that waits for experiment E3's result: item 1, waits for E3: the branches query's answers carry the…. Each is removed from this list by the work that turns it green.
licenses_next: the merges of item/P-005 into main, while the run's red tests are all on this list
options_considered: none; the owner ruled the form
decided_by: chief-of-staff (carrying out L-0121 (1), decided by the owner)
proposed_by: chief-of-staff
reversibility: reversible

## L-0127 — The device's kept records move to a new key once more, so every ended session shows; and how the second merge's list settles its open points
date: 2026-12-22
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: L-0125 names the kept records' key as desk-blobs-v9. The second merge reads one more fact from each session file, so a device that already used the first merge would never show 8 of Service-Desk's 63 placed sessions (reviews/P-005/_reviewer-m7-sessions-rollup-round1.md, B5). The builds and reviews also met points where the frozen plan and the library's notes differ.
decision: The key moves to desk-blobs-v10 and v9 joins the keys removed on load; each device reads its records once more after the second merge's deploy (about 500 record texts, 584 requests in the first 5 minutes, reviews/P-005/_reviewer-m7-sessions-rollup-round2.md, point 1), and L-0125 stands otherwise. The older desk still opens on such a device. Settled from the frozen plan and the owner's own later answers, as built: a finished decision keeps the state's own word "Done" (J3), not the library's "Answered"; the owner's words are quoted only where the record's "The owner's words, verbatim" section is one whole quotation, never from its second line; the branch map follows the phase in view, as the phase pill does (AC9; TopPills, answers 20 to 23); a merge into a branch other than main takes the middle weight (EventWeight); "What it changed: not recorded" stays on a row (AC55); an open session's start stays out of the list and the bell (S-025 AC8), while its handover, a finished record, stands in both; a rolled commit is counted where its merge is (J3), so one whose merge names no milestone leaves its milestone. Left for after M7: one role named both "the Critic" and "the reviewer" on spec reviews.
licenses_next: the second merge of item/P-005, whose card names this entry
options_considered: keeping the key, so that sessions fill in only as their files change; the library's notes over the frozen plan
decided_by: chief-of-staff (build choices under L-0070, reported to the owner on the merge card)
proposed_by: chief-of-staff
reversibility: reversible

## L-0128 — AC47's locked order check is corrected: a merge may be numbered after the commits folded into it
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: tests/acceptance/S-018/d2-ac47-numbers.test.mjs reads a merge's number, then those of the commits folded into it, and wants them to rise in that order. A merge comes after its commits, and the plan numbers an event "by its time" (specs/S-020.md, AC47; specs/S-022.md, AC3), so with folding the check could never pass (questions/P-005-merge-numbers.md, #606).
decision: The test is corrected in that one file (commit 82aefd6e, by the Check author). It no longer asks a folded commit's number to be higher than its merge's; the list's own rows still rise, the lines folded into one row rise among themselves, and, newly, no event is numbered before an earlier one.
licenses_next: the join of 82aefd6e, unchanged, into the second merge of M7
options_considered: keeping the test and showing the commits as separate rows (a list nearly twice as long, and M7 without the folding the plan asks for)
decided_by: owner (decisions/questions/P-005-merge-numbers.md, 2026-12-22, "Correct the test (Recommended)")
proposed_by: chief-of-staff
reversibility: reversible

## L-0129 — Home's calm line without the sessions at work or the count of quiet projects is a recorded gap in M7
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: AC54 has home say, when nothing waits on the owner, what the AI team is at work on and how many projects are quiet. An AI session that ended without saying so looks the same as one still running, so the desk names only the automatic work it sees running on GitHub and calls no project quiet (questions/P-005-calm-line.md, #606).
decision: M7 may be accepted without the sessions at work and the count of quiet projects. The gap joins the next item after M7, beside L-0121, L-0122 and L-0123, with a rule for when an open session counts as ended.
licenses_next: the second merge of M7, whose card names this gap
options_considered: before M7 (a plan revision and its review, new locked tests, a builder round, two reviews and another full test run)
decided_by: owner (decisions/questions/P-005-calm-line.md, 2026-12-22, "Next item after M7 (Recommended)")
proposed_by: chief-of-staff
reversibility: reversible

## L-0130 — The owner's phone try: M7 is not accepted yet; a new device's timeline must fill quickly, the jump goes to its place, the waiting cards are redrawn and Needs you floats
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The owner tried the preview of 156ea7c7 on a phone. Their words, whole, are in docs/design/requests/2026-12-22-phone-try.md: "the timeline never actually populated"; the jump button "always brought me to the immediate "waiting on me cards"", "Not to the respective location on the timeline"; and two changes to how what waits is shown.
decision: Four pieces of work. (1) A new device's timeline shows quickly; the first open of about 40 minutes with no list, accepted at S-025's freeze, is taken up again as a change to that plan. (2) Show on timeline opens the step it names (S-020 AC19, not met), and the round button goes to the timeline's place. (3) The waiting cards: smaller text, a clear split of title and body by font and spacing, more separation between cards. (4) Needs you opens at any point from a thin, semi-transparent, glass-like rounded bar at the right edge that shows and hides by itself, rather than sitting at the top of the scrolling page. (3) and (4) are drawn as a mockup for the owner before they are built.
licenses_next: a draft plan for (1) to (4), for the owner's freeze; the mockup; no build beyond a frozen plan
options_considered: none put; the owner's own request
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22; docs/design/requests/2026-12-22-phone-try.md)
proposed_by: owner
reversibility: reversible

## L-0131 — A new device's timeline fills in as near no time as can be; the 40-minute first open is withdrawn
date: 2026-12-22
type: ruling
supersedes: []
spec: S-025
scope: P-005
expires: never
asked: L-0130 (1) takes up again the first open of about 40 minutes that the owner accepted at S-025's freeze.
decision: Neither 40 nor 20 minutes is acceptable. The changed plan aims for as near no wait as possible on a new device, and whatever research and tests that needs may be dispatched. S-025's text stays as frozen until the changed plan is frozen by the owner.
licenses_next: research on the ways to load; tests on real records of a ready-made index and of batched reads; the draft plan that follows from them
options_considered: none put
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22; docs/design/requests/2026-12-22-phone-try.md)
proposed_by: owner
reversibility: reversible

## L-0132 — Needs you opens as a panel from the right side (look A); its glass is to be redone so it shows
date: 2026-12-22
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: The mockup of L-0130 (3) and (4) offered two looks for the opened list: A, a panel from the right beside the bar, and B, a sheet from the bottom. It also asked whether to leave "not recorded" lines off the cards and whether to keep the Needs you tab.
decision: Look A. The bar and panel must read as glass, which they did not on the owner's phone, so the mockup is redone and shown again. The two other questions were not answered: the mockup and the draft plan go by the recommendation, leave the lines off and keep the tab for what was sent and answered, and the owner is asked again with the plan.
licenses_next: the redone mockup; look A in the draft plan
options_considered: B, a sheet from the bottom
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22: "A looks great, the glass isn't really there though")
proposed_by: chief-of-staff
reversibility: reversible

## L-0133 — A ready-made file kept in each project shows a new device's timeline; "not recorded" lines leave the cards; the Needs you tab stays
date: 2026-12-22
type: ruling
supersedes: []
spec: S-025
scope: P-005
expires: never
asked: A ready-made file in each project's own repository, holding its finished list, showed a new device's rows in 2.1 to 2.7 seconds in a phone-like browser on normal signal (docs/reports/P-005-fast-first-open-index-test.md). It needs a small automatic job in each project to keep it current. Also put again: leave card lines that only say "not recorded" off, and keep the Needs you tab for what was sent and answered (L-0132).
decision: All three approved. The ready-made file is the way a new device's list shows first; how it is confirmed, what stands in when it is missing, where it is stored and how it is protected are the draft plan's to settle. The job's workflow and permissions still come to the owner as a change of their own before they run (R3).
licenses_next: the draft plan built on the ready-made file; the cards and the tab as recommended
options_considered: direct reading alone, newest first (about 5 seconds to first rows and up to 3 minutes for the rest, estimated); Git's own download (being tested, may confirm the list and stand in for a missing file)
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22: "I approve your recs. And the ready made file")
proposed_by: chief-of-staff
reversibility: reversible

## L-0134 — S-027 approved for the freeze: a new phone's timeline in seconds and jumps that land where they say, with yes to its four choices
date: 2026-12-22
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-027 draft 5 (14d0ec7e) passed its plan review at round 4 after failing three (reviews/S-027/plan.md). Approve it with yes to all four choices, lock it and start the build? The choices: (1) a job in each project that writes its ready-made list; (2) asks-merge starts that job, a change to the operating model; (3) a project's page opens at Now; (4) the desk's code joined into one file at deploy. The owner was told that some times are not proven, that the slow read stays as a last resort, and that a wrong date or author in the file could show for up to a week.
decision: Approved, yes to all four. S-027 is frozen at draft 5 with no criterion changed, and with it the changes to frozen criteria and to one locked test that its section "What this changes" lists. Three things still come to the owner as changes of their own before they take effect: the job in each project, the operating model's change, and the change to S-001 and the deploy workflow for the single code file.
licenses_next: the Check author's locked tests; the Builder's first step, then the build; the three changes above prepared for the owner
options_considered: a yes to fewer of the four; without the single code file the weak-signal targets are 10 and 7.5 seconds, not 8 and 5.5
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22: "Yes proceed")
proposed_by: chief-of-staff
reversibility: reversible

## L-0135 — The rulings on the owner's phone try in one entry; L-0105 and L-0124 closed as complete
date: 2026-12-22
type: ruling
supersedes: [L-0105, L-0124, L-0130, L-0131, L-0132, L-0133]
scope: P-005
expires: never
asked: digest/p-005.md reached 1,624 of its 1,600 words when L-0134 was filed. Consolidate, changing no decision.
decision: Still in force from the phone try: M7 is not accepted until the owner has tried the fix. S-027 covers the quick first open, by a ready-made file in each project, and the jumps. S-028, still a draft, covers the rest: Needs you opens from a thin glass bar at the right edge as a panel from the right (look A), and must read as glass on the owner's phone; the cards have smaller text, title and body clearly split, more room between cards and no line that only says "not recorded"; the Needs you tab stays for what was sent and answered. The job in each project comes to the owner as a change of its own before it runs. Complete: L-0105 (the two checks block again since #610) and L-0124 (both merges are on main). The owner's words stand in the entries superseded here and in docs/design/requests/2026-12-22-phone-try.md.
licenses_next: as L-0134; S-028's freeze once the owner approves the glass
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the owner's rulings are those of L-0130 to L-0133)
proposed_by: chief-of-staff
reversibility: reversible

## L-0136 — The glass is approved; waiting and failed rows are coloured edge to edge; the tab bar and round button get the same glass
date: 2026-12-22
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The redone mockup (docs/design/mockups/needs-you-floating.html at d9894950), seen on the owner's phone. Does the glass look right? Colour the whole row on the timeline, amber where a step waits and red where one failed, instead of small tags only? Give the bottom tab bar and the round button the same glass?
decision: The glass is approved as drawn there. Yes to the coloured rows and yes to one glass for everything that floats. S-028 takes in both, and is put to the owner for its freeze after its plan review.
licenses_next: S-028 finished and reviewed; the mockup's tab bar and round button redrawn to match
options_considered: small tags only; the older glass kept on the tab bar and round button
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-22: "Glass looks right now, yes to both recs")
proposed_by: chief-of-staff
reversibility: reversible

## L-0137 — A timeline row turns red only when something breaks, not when a review sends work back
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: L-0136 approved red rows from a mockup that had two. On the real records 294 rows failed, 291 of them review rounds or source checks (docs/reports/P-005-red-rows-count.md). Which turn red: C, only when something breaks, such as an automatic check or a deploy, with a failed review keeping its small red "Failed" tag (3 rows today); A, any failure until the desk can match it to a later pass (105 rows); or B, every failure for good (294 rows)?
decision: C. It narrows L-0136's red rows. Amber rows for what waits on the owner stay as approved.
licenses_next: S-028 written for C, its plan review, then the owner's freeze
options_considered: A, which could show a failure as answered when it is not (reviews/S-028/_plan-review-round2-critic.md); B
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "C")
proposed_by: chief-of-staff
reversibility: reversible

## L-0138 — S-028 gets one short check beyond its three plan rounds
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-028 failed its third plan review on two sentences (reviews/S-028/_plan-review-round3-critic.md), and each plan is allowed three rounds. Put in the Critic's exact words and run one short check that they landed?
decision: Yes, both.
licenses_next: the two corrections; the short check; then S-028 put to the owner for its freeze
options_considered: stopping the second plan there
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "Yes, put in the corrections and run the check")
proposed_by: chief-of-staff
reversibility: reversible

## L-0139 — The owner approves S-028: the cards, the glass bar and the coloured rows
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: Do you approve the second plan, S-028, as written (draft 10), including the full stop on home's line and the older checks looking for waiting steps in the new panel?
decision: Yes, all of it. Some older locked checks in tests/acceptance/S-020/ change meaning as S-028 lists them.
licenses_next: the freeze of S-028; its locked tests; its build, which merges after S-027's
options_considered: not asked for
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "I approve the second plan.")
proposed_by: chief-of-staff
reversibility: reversible

## L-0140 — Two older checks that S-028 does not name may change with it
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-028's stop rule sends any locked test it does not name to the owner. Approve both? (1) tests/acceptance/S-020/s020-ledger.test.mjs:80, the list of lines allowed to differ from S-018's copy, gains 41, 54 and 72, for the three edits S-028 already names. (2) tests/acceptance/S-018/d2-j15-at-work.test.mjs:107-114 looks for the waiting step in the panel instead of on the page, its text unchanged.
decision: Yes to both, as recommended. Any other locked test S-028 does not name still comes to the owner.
licenses_next: those two changes with S-028's locked tests
options_considered: no; leaving the work on them stopped
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "Go with your suggestion on the older checks, additionally every verdict applied and merge completed")
proposed_by: chief-of-staff
reversibility: reversible

## L-0141 — S-027's first step passes on the owner's iPhone; the full build starts
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: S-027 stops the build if a file cannot be read through the desk's server or a time cannot be met. Does either hold?
decision: No, so the build starts. On Wi-Fi all six files came in 0.5 to 0.7 seconds each and matched. Today's count was whole only after 27.5 seconds. Not shown: weak signal, and the 10 ms of processor time a call (AC8), which the build must measure for the file's address alone before its merge is put to the owner (docs/reports/P-005-S-027-first-step-iphone.md).
licenses_next: the full build of S-027
options_considered: a second phone run first
decided_by: chief-of-staff, under S-027's own stop condition and L-0070
proposed_by: chief-of-staff
reversibility: reversible

## L-0142 — How S-027's weekly comparison is made, and when it must exist
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-027 AC9 withdraws every set the weekly comparison shows as different. Made against today's branches and pull requests, a true set reads as different once one has moved. What does "made again" mean?
decision: Made again as things stood when the set was made, by specs/_S-027-weekly-comparison.md. A difference that can't be shown right still withdraws, as AC9 says. No frozen criterion changes. It must be built before the timeline goes live; if it is not, the owner decides on any lighter check until then.
licenses_next: that comparison's build, before the timeline goes live
options_considered: a lighter check as a stopgap, which would change AC9
decided_by: chief-of-staff (L-0070; the Critic passed the rule in reviews/S-029/_plan-review-round2-critic.md)
proposed_by: definer
reversibility: reversible

## L-0143 — Two owner's rulings on S-028 in one entry; L-0138 closed as complete
date: 2026-12-23
type: ruling
supersedes: [L-0138, L-0140]
scope: P-005
expires: never
asked: digest/p-005.md reached 1,607 of its 1,600 words when L-0142 was filed. Consolidate, changing no decision.
decision: Any locked test S-028 does not name still comes to the owner, except the two the owner approved: tests/acceptance/S-020/s020-ledger.test.mjs:80 gains 41, 54 and 72, and tests/acceptance/S-018/d2-j15-at-work.test.mjs:107-114 looks for the waiting step in the panel, its text unchanged. Complete: L-0138 (the one extra check of S-028 passed at draft 7). The owner's words stand in the entries superseded here.
licenses_next: as L-0140
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the owner's rulings are those of L-0138 and L-0140)
proposed_by: chief-of-staff
reversibility: reversible

## L-0144 — The owner's rulings on S-028's look and its older tests in one entry
date: 2026-12-23
type: ruling
supersedes: [L-0136, L-0137, L-0143]
scope: P-005
expires: never
asked: digest/p-005.md was still at 1,605 of its 1,600 words after L-0143. Consolidate, changing no decision.
decision: S-028's glass is approved as drawn, one glass for everything that floats. Amber rows for what waits on the owner; red only when something breaks (choice C). Any locked test S-028 does not name comes to the owner, except the two approved: tests/acceptance/S-020/s020-ledger.test.mjs:80 gains 41, 54 and 72, and tests/acceptance/S-018/d2-j15-at-work.test.mjs:107-114 looks for the waiting step in the panel, its text unchanged. The owner's words stand in L-0136, L-0137 and L-0140.
licenses_next: as L-0139
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the owner's rulings are those of L-0136, L-0137 and L-0140)
proposed_by: chief-of-staff
reversibility: reversible

## L-0145 — Correction: L-0126's run held 576 tests, not 580
date: 2026-12-23
type: correction
supersedes: []
scope: P-005
expires: never
asked: The Builder's run of tests/acceptance/S-025/ counts 576 tests where L-0126 says 580. Is one missing?
decision: No. L-0126's run was split into five parts, and two of them ran the same four tests of s025-reads.test.mjs. The 68 allowed red tests stand; only the total is wrong (reviews/S-027/_jumps-review-round1.md).
licenses_next: none
options_considered: none
decided_by: chief-of-staff, on the Reviewer's trace
proposed_by: reviewer
reversibility: reversible

## L-0146 — S-027's build meets its times; the server's processor time is read on the preview, before production
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: Are AC1's times met, and can the 10 ms of processor time a call (AC8) be measured before the merge, as L-0141 asked?
decision: The times are met in tests, five openings each: Service-Desk's rows 2.7 s normal and 9.7 s weak (limits 3.5 and 10), its grey 14.6 and 56.3 s (20 and 60); the other two well inside (docs/reports/P-005-S-027-build.md). AC8's processor time can't be measured before the merge, since the preview deploys only from main. L-0141's condition moves: it is read on the preview, before any production deploy, and the owner is told so with the merge.
licenses_next: S-027's reviews and its merge to the owner; no production deploy before that reading
options_considered: asking the owner to measure on the trial now in the preview, whose way of asking for the file differs from the build's
decided_by: chief-of-staff (its own condition in L-0141)
proposed_by: chief-of-staff
reversibility: reversible

## L-0147 — S-027's areas take its operating notes and build reports
date: 2026-12-23
type: ruling
supersedes: []
spec: S-027
scope: P-005
expires: never
asked: The scope check refuses three files of S-027's build that its "Areas touched" does not list: the operating notes its own AC9 asks for, and two build reports.
decision: The areas are widened to them. No criterion changes, and no code is let in.
extends_scope: docs/handover/P-005/ready-made-lists.md, docs/reports/P-005-S-027-design-round-build.md, docs/reports/P-005-S-027-pulls-build.md
licenses_next: the merge of #613, by the owner
options_considered: leaving the notes for a later change, which AC9 does not allow
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0148 — A greyed list tries a failed read of pull requests again after one minute, not five
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-001 J12 (specs/S-001.md:15975-15983) waits 5, 10, 20 and 40 minutes, then 60, after a failed read of a project's pull requests. S-027's build tries again after 1 minute, only while a greyed list from a set is on the screen; at most one request a minute more, and GitHub's own limit still waited out in full. Approve 1 minute?
decision: Yes, 1 minute, there only. Everywhere else S-001 J12's waits stand.
licenses_next: #613's last review and its merge, by the owner
options_considered: keeping 5 minutes
decided_by: owner (typed as a card answer in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "Yes, 1 minute (Recommended)")
proposed_by: chief-of-staff
reversibility: reversible

## L-0149 — The owner approves S-029, one code file, and S-046, lists made right after automatic merges
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: (1) S-029: load the desk's code as one file, told that phones fetch all of it again after each deploy, that a script of the desk's runs just before the step with the Cloudflare key, that it is untried on an iPhone or a real deploy, and that undoing it takes about three approvals. (2) S-046 in Personal-Org-Operating-Model: asks-merge starts the lists' job, told that withdrawn lists are then deleted by themselves, that a failed job shows as failing checks, and that a list can be up to about six hours old when the job fails or the Orchestrator writes directly.
decision: Yes to both. S-029 (draft 3) is frozen, built and merged after S-027, its merge put to the owner by itself. S-046 (draft 3) covers the shared rule only; each project's workflow change comes to the owner separately.
licenses_next: both freezes; S-029's locked tests
options_considered: not now, for each
decided_by: owner (typed as a card answer in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23 UTC: "Yes, approve it (Recommended)" to each)
proposed_by: chief-of-staff
reversibility: reversible

## L-0150 — S-020's widened areas in one entry
date: 2026-12-23
type: ruling
supersedes: [L-0091, L-0092, L-0103, L-0118]
spec: S-020
scope: P-005
expires: never
asked: digest/p-005.md reached 1,622 of its 1,600 words when L-0148 and L-0149 were filed. Consolidate, changing no decision.
decision: S-020's areas stay widened to every file the four entries superseded here name. Nothing else changes, and the owner's words stand in them.
extends_scope: src/lib/eventnumbers.js, src/lib/eventreader.js, src/lib/events.js, src/lib/tl-page.js, src/lib/api.js, src/lib/scheduler.js, src/lib/records.js, src/lib/tl-sheets.js, src/lib/sessionevents.js, src/lib/tl-map.js, src/lib/tl-ahead.js, src/lib/tl-bell.js, src/lib/eventbase.js, src/lib/tl-shell.js, src/lib/reviewrounds.js, src/lib/tl-address.js, src/lib/summaryrounds.js, src/lib/tl-place.js, src/public/lib/tl-map.js, src/public/lib/tl-ahead.js, src/public/lib/tl-bell.js, src/public/lib/eventbase.js, src/public/lib/tl-shell.js, src/public/lib/reviewrounds.js, src/public/lib/tl-address.js, src/public/lib/summaryrounds.js, src/public/lib/tl-place.js, src/lib/store.js, src/public/lib/store.js
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the owner's rulings are those of the four entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0151 — The desk takes the operating model's version 3.11.0: asks-merge also starts the ready-made list's job
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: S-046 (Personal-Org-Operating-Model L-0175, its pull request #74, merged on the owner's PASS) is taken by each project with its own ledger entry.
decision: Taken: asks_merge.py is the model's file unchanged, and the list's job runs every six hours as a backstop, not every 15 minutes. After a missed start a list can be about six hours old, longer if that run fails too. A copy of any list still needed is saved before its withdrawal is filed.
licenses_next: nothing until the owner's verdict on the workflow change, in pull request #614
options_considered: keeping the 15-minute schedule beside the new start
decided_by: owner ("Yes, approve it (Recommended)" to S-046, L-0149); the workflow change waits for the owner's verdict
proposed_by: chief-of-staff
reversibility: reversible

## L-0152 — The weekly check's notes go with S-027's areas, and V9's sample is recorded as owed
date: 2026-12-23
type: ruling
supersedes: []
spec: S-027
scope: P-005
expires: never
asked: The weekly comparison (L-0142) is built, and its steps stand in the operating notes, which S-027's areas do not list. The Reviewer found that AC9's other half, V9's sample of 20 events (S-020 AC42), has no script.
decision: The areas take the notes. The sample's script is built as a small change of its own; until then it is a recorded gap.
extends_scope: docs/handover/P-005/ready-made-lists.md
licenses_next: the pull request for the weekly check, under the owner's verdict
options_considered: holding the comparison until the sample is built
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0153 — The config check refuses any link under src/
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The deploy tool follows links, so a link under src/ could send another file of GitHub's machine to the site, in the step that holds the Cloudflare key (found in S-029's review).
decision: desk_config_check.py refuses any link at or under src/, one more refusal than S-001's Workflow 1 lists (specs/S-001.md:17709). Its test joins desk-build.yml after S-029.
licenses_next: the owner's verdict, in the next pull request
options_considered: leaving it to the reviews
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0154 — Three finished freezes in one entry
date: 2026-12-23
type: ruling
supersedes: [L-0085, L-0086, L-0087]
scope: P-005
expires: never
asked: digest/p-005.md reached 1,621 of its 1,600 words with L-0153. Consolidate, changing no decision.
decision: S-022, S-023 and S-024 stand frozen as their files say, and their work is on main. What else those entries say, the owner's answers included, still holds where it was written.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed)
proposed_by: chief-of-staff
reversibility: reversible

## L-0155 — The owner's second phone try: Model-Lab is quick, Service-Desk is not; the empty At work now row reads oddly
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: The owner tried S-027 on the preview (docs/design/requests/2026-12-23-phone-try-2.md, their words).
decision: Both points are open. Whether Service-Desk was slow or stuck is asked of the owner; new words for the row wait for their yes.
licenses_next: finding the cause on Service-Desk; no production deploy before it is known
options_considered: none
decided_by: chief-of-staff (a record of what the owner said)
proposed_by: owner
reversibility: reversible

## L-0156 — V9's weekly sample is built; the gap L-0152 recorded is closed
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: L-0152 left V9's sample (S-020 AC42) owed.
decision: Built and reviewed (reviews/S-027/_weekly-sample-review.md). Its first run found two faults in the desk, mended apart: questions dated by the branch's commit instead of the one that brought them to main (S-023 AC1), and an outcome missed after a blank line.
licenses_next: the two mends
options_considered: none
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0157 — Service-Desk's missing map: a half-read list kept from an older preview stopped the ready-made one
date: 2026-12-23
type: ruling
supersedes: []
spec: S-027
scope: P-005
expires: never
asked: The owner's screenshot (docs/design/requests/2026-12-23-phone-try-2.md): undated rows, phase "Checking", no map, 24 minutes on. Reproduced: such a phone counts its unfinished read as a list it holds, so it never asks for the set.
decision: "A list it may use" (S-027 AC4) means one read whole or drawn from a set. An unfinished read never counts: the desk asks for the set and replaces it. No criterion changes. Nothing goes to production before this is on the preview and the owner's phone shows Service-Desk whole.
licenses_next: the mend, its reviews and its merge to the owner
options_considered: asking the owner to clear the phone's data, which would leave the fault for the next such phone
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0158 — The map shows almost no branch, because it draws the plan's sprints and the plans name one
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: The owner, on the private tab: "Private tab worked, but the branches weren't showing in totality" (docs/design/requests/2026-12-23-phone-try-2.md).
decision: The private tab holds no kept list and opened whole, so something the phone kept was the cause. That it was an unfinished read (L-0157) is proved only when the owner's own tab shows Service-Desk whole. The missing branches are the plan as frozen, not a fault in the build. A change that gives each pull request's branch its own lane is drafted for the owner's yes.
licenses_next: the draft, not its build
options_considered: naming every pull request as a sprint in the plan, which would renumber the whole list
decided_by: chief-of-staff (a record of what the owner said)
proposed_by: owner
reversibility: reversible

## L-0159 — An Outcome line after a blank line stays unread until the lists' version next moves
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: L-0156 found review files whose Outcome the timeline shows as "not recorded", because a blank line stands before it. Mend it now, or later?
decision: Later, with the next change that moves the lists' version. The outcomes are stored in the lists, so a mend alone means a new version and a workflow approval in three projects. Until then a review's Outcome stands on the line under its Verdict. "Waiting since" (every question's time was too early) needs no new version and goes ahead by itself.
licenses_next: the "Waiting since" mend's review and pull request
options_considered: a release of its own now, for 20 files on Service-Desk's main
decided_by: chief-of-staff (under L-0070)
proposed_by: builder
reversibility: reversible

## L-0160 — M7's finished mends, in one entry: the known limit on frozen dates stands
date: 2026-12-23
type: ruling
supersedes: [L-0112, L-0114, L-0115, L-0119, L-0128]
scope: P-005
expires: never
asked: The scope pack is full. Five rulings whose work is merged can stand as one.
decision: Their work is on main, and the owner's words stand in them. Still in force: a frozen spec's date can be wrong, on a kept device or a fresh one, where GitHub's file history skips the freeze or a merge hides a change and its undoing. Reading such a history again, a revision of S-025, stays an item for after M7.
licenses_next: nothing new
decided_by: chief-of-staff (housekeeping; the rulings are the owner's, named in each entry)
proposed_by: chief-of-staff
reversibility: reversible

## L-0161 — "Waiting since" is the time the question reached main, and starts anew if it is asked again
date: 2026-12-23
type: reading
supersedes: []
spec: S-023
scope: P-005
expires: never
asked: S-023 names the commit that brought a record to main, but not what holds when a question is answered and later asked again (tests/acceptance/S-023/README.md on build/check-author/S-023-waiting-since).
decision: It waits since the merge that brought back the file main holds today. Known limits: a device that was shut while a question was answered and asked again keeps the first time; the portfolio's cards show the time they were written, since the desk may not read its commits; the board keeps S-001's older time. One of 384 files was ever brought back.
licenses_next: the "Waiting since" mend's pull request, after #615
decided_by: chief-of-staff (under L-0070)
proposed_by: check-author
reversibility: reversible

## L-0162 — A session opened again after it ended stays told as ended until the lists' version next moves
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The event reader takes a session file's last end line and passes over a start after it. Seven of Service-Desk's 84 session files have one. Mend it now?
decision: With L-0159's Outcome lines, when the lists' version next moves, since the lists hold what the reader says. A new phone's lost session rows, and "At work now" staying on "Checking" there, need no new version and go ahead after #615.
licenses_next: one pull request after #615 with "Waiting since", the session rows and "At work now"
options_considered: a release of its own now, with three workflow approvals
decided_by: chief-of-staff (under L-0070)
proposed_by: builder
reversibility: reversible

## L-0163 — The owner approves S-030, a line on the map for each pull request, and new words for an empty "At work now"
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: (1) "Do you approve the branches plan (S-030) with A for all three choices": the 298 older pull requests with no milestone stay off the map with their number told; the agents' own branches show on their pull request's line; the map is as tall as it needs, told that the list loses about a third of its room. (2) "the new wording for the empty "At work now" row": "No AI session at work", with the last one under it, as "Last one: the Chief of Staff, ended 10 Nov, 8:26 pm".
decision: Yes to both. S-030 (draft 4) is frozen, and built after S-028 and S-029. The words replace S-020 AC49's "At work now · no AI session here" where no session is at work; they come with S-028, and the locked check on the old words is corrected.
licenses_next: S-030's freeze and its locked tests; the words' change with S-028
options_considered: choice B for each of the three; keeping the old words
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23: "I approve", to the two questions above)
proposed_by: chief-of-staff
reversibility: reversible

## L-0164 — A card's top line wraps rather than cuts a long name, and L-0163's words reach every locked check on the old ones
date: 2026-12-23
type: reading
supersedes: []
spec: S-028
scope: P-005
expires: never
asked: S-028 AC1 wants a card's number, project and kind "on one line", and "nothing cut at 360 px, or at 200% text size". "Personal-Org-Operating-Model" doesn't fit beside its kind on a narrow phone, so one of the two must give. And two locked files, not one, hold the old empty "At work now" words.
decision: Nothing is cut: the line stays one line wherever it fits, and otherwise takes a second. The kind is never split. L-0163 covers every locked check that names the old words; their Check author corrects each, and nothing else in them.
licenses_next: the mend of the top line; the words in tests/acceptance/S-018/d2-j15-at-work.test.mjs and S-025's page test
options_considered: cutting the project's name with an ellipsis
decided_by: chief-of-staff (under L-0070)
proposed_by: builder
reversibility: reversible

## L-0165 — A phone that already holds an older history keeps a reopened question's first time
date: 2026-12-23
type: reading
supersedes: []
spec: S-023
scope: P-005
expires: never
asked: The Design reviewer found a limit L-0161 doesn't name: a phone whose kept history dates from before this change says "waiting 2 days" for a question asked again, where a new phone says "2 min".
decision: Accepted as a known limit beside L-0161's. No question or card now on main in Service-Desk, Model-Lab or Personal-Org-Operating-Model was ever brought back, so nothing waiting today is affected. The pull request tells the owner. Mended after M7 if one is ever reopened.
licenses_next: the pull request with "Waiting since"
options_considered: throwing away every phone's kept history, which costs each a full reading again
decided_by: chief-of-staff (under L-0070)
proposed_by: design-reviewer
reversibility: reversible

## L-0166 — The empty "At work now" row keeps "No AI session at work"
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Do you want the empty row to say "No AI session recorded at work here" instead of "No AI session at work"?", told that the row knows only what the project's records hold, so an open session not yet recorded there, such as this one, would make the shorter words untrue nearly every time.
decision: Keep "No AI session at work", as approved in L-0163, with the last one under it. Known limit, accepted: it can stand while a session is open and not yet in that project's records. Showing sessions live is on the list for after M7.
licenses_next: none beyond L-0163's
options_considered: "No AI session recorded at work here" (the Chief of Staff's suggestion)
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23: "No ai session at work")
proposed_by: reviewer
reversibility: reversible

## L-0167 — The owner likes the glass page, and asks for buttons that fade while scrolling, a map to the screen's top, and lighter glass
date: 2026-12-23
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The owner's look at the preview on an iPhone, with two screenshots (docs/design/requests/2026-12-23-phone-try-3.md).
decision: "It looks great." Wanted: the floating bar's way of coming and going for the bottom left buttons and the toggles at the top; the branch map extended to the top of the screen; less shadow round the buttons, and glass a little lighter and more transparent. A mockup is made first; what it changes in S-028's frozen AC3 and AC8 comes to the owner for a yes.
licenses_next: the mockup
options_considered: none yet
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-23)
proposed_by: owner
reversibility: reversible

## L-0168 — S-030's approval and the empty row's words in one entry
date: 2026-12-23
type: ruling
supersedes: [L-0163, L-0166]
scope: P-005
expires: never
asked: digest/p-005.md was at 1,621 of its 1,600 words after L-0167. Consolidate, changing no decision.
decision: S-030 (draft 4) is approved with A for all three choices, frozen, and built after S-028 and S-029. With no session at work, the row says "No AI session at work" and names the last one under it; it may stand while a session not yet recorded there is open. The owner's words stand in L-0163 and L-0166.
licenses_next: as L-0163
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the owner's rulings are those of L-0163 and L-0166)
proposed_by: chief-of-staff
reversibility: reversible

## L-0169 — What waits for the next move of the lists' version, in one entry
date: 2026-12-23
type: reading
supersedes: [L-0159, L-0162]
scope: P-005
expires: never
asked: As L-0168: room in digest/p-005.md. Consolidate, changing no decision.
decision: Two mends wait for the next change that moves the ready-made lists' version, since the lists hold what the reader says: an "Outcome:" line after a blank line, and a session told as ended after it was opened again. Their reasons and known limits stand in L-0159 and L-0162.
licenses_next: as L-0159 and L-0162
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the readings are those of L-0159 and L-0162)
proposed_by: chief-of-staff
reversibility: reversible

## L-0170 — The stop record is read within the first minute, however many steps wait
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: Since #616, Model-Lab's and Personal-Org-Operating-Model's pages stay grey for about 64 seconds on the preview. Their grey waits for the stop record on Service-Desk's main, asked for after Service-Desk's own waiting steps within its 6 calls a minute. S-027 doesn't say where that read comes, or how many steps may wait.
decision: The stop record is read within the first minute's calls, however many steps wait on Service-Desk. AC1's 20 seconds and AC4's "nothing holds the rest up for long" ask for it, and AC8's limits stand. The locked check calls a grey of 50 seconds or more a fault; the 20 seconds stay with the measure before a release. Production waits for the mend.
licenses_next: the mend's pull request, joined with the mend of the page that jumps
options_considered: leaving it until a release measure finds it
decided_by: chief-of-staff (under L-0070)
proposed_by: critic
reversibility: reversible

## L-0171 — The top of the page is reworked once, with the owner's taller map
date: 2026-12-23
type: reading
supersedes: []
scope: P-005
expires: never
asked: The Design reviewer's points on #617 (reviews/617/design-reviewer.md). At a new commit the plan below Now vanishes, the map goes blank, the phase pill flips to "Checking", and a page at its very top moves up to 50 px. Which are mended now?
decision: The plan below Now and the wish sheet at once, in a pull request of their own after #617: they interrupt reading and typing. The map and the phase, kept greyed while the desk checks, and the "Checking" line said inside the map's card go into the plan for L-0167, since that reworks the same place. Order: #617, the plan below Now, S-029, then S-028 with the owner's glass.
licenses_next: the pull request for the plan below Now; the draft of L-0167's plan once the owner has chosen the glass and the map
options_considered: all of it now, which would rework the top twice
decided_by: chief-of-staff (under L-0070)
proposed_by: design-reviewer
reversibility: reversible

## L-0172 — The owner chooses the Lighter glass and approves S-031: fading buttons, and the map in glass to the top with its branches behind the buttons
date: 2026-12-24
type: ruling
supersedes: []
scope: P-005
expires: never
asked: (1) "Which glass?" A. Lighter; B. Lightest; C. Today's. It goes in with the smaller cards (S-028), whatever the answer to 2. (2) "Do you approve the fading buttons and the taller map, and where should the branches go?" A. Yes, behind the top buttons; B. Yes, below the buttons; C. Yes, "Slides up"; D. Not yet. A yes also means: the filter button moves to the map's foot; the map is glass, slightly more solid than today, touches the top and sides, and turns plain while a menu or the Needs you panel is open; it greys instead of going blank while it is checked; the list still shows if the map breaks.
decision: 1A and 2A. S-028 AC8 takes the Lighter values. S-031 is frozen and built after S-028 and S-030. Its first step is two short scrolling recordings on the owner's iPhone; if the glass map scrolls less smoothly, the work stops and the owner is asked.
licenses_next: S-028 finished with the Lighter glass; S-031's freeze and its locked tests
options_considered: Lightest and today's glass; branches below the buttons; a map that slides up; not yet
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "1A and 2A", to the two questions above)
proposed_by: chief-of-staff
reversibility: reversible

## L-0173 — The three-file desk looks good on the owner's preview; the next builds go ahead
date: 2026-12-24
type: ruling
supersedes: []
scope: P-005
expires: never
asked: After #619 reached the preview, the Chief of Staff asked the owner to open it on the iPhone, to time Service-Desk in a new private tab and to open it in the normal Safari tab, and showed what comes next: the smaller cards, the grey-page fix, the branches on the map, the fading buttons.
decision: "It looks good let's proceed!" The work goes on in that order. No times and no word on the normal tab came with it, so L-0157's proof stays open.
licenses_next: the smaller cards' pull request, then the grey-page fix, S-030 and S-031
options_considered: none put
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "It looks good let's proceed!")
proposed_by: chief-of-staff
reversibility: reversible

## L-0174 — Three finished steps before S-027, and the wider areas of its notes, in one entry
date: 2026-12-24
type: ruling
supersedes: [L-0081, L-0083, L-0088, L-0147]
scope: P-005
expires: never
asked: digest/p-005.md was at 1,587 of its 1,600 words after L-0173. Consolidate, changing no decision.
decision: Still in force: S-021 (draft 4) is frozen and built only after M7 is accepted; Build-1 and Build-3 stand skipped, with their reasons; the areas S-023 and S-027 were widened by stay so. The owner's words stand in the four entries superseded here.
licenses_next: as L-0083
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the four entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0175 — S-028's areas take its operating notes and the joined desk's fingerprints
date: 2026-12-24
type: ruling
supersedes: []
spec: S-028
scope: P-005
expires: never
asked: GitHub's scope check refuses three files of S-028's build that its "Areas touched" does not list: two operating notes, and src/joined.json, which S-029 (#619) made after S-028 was frozen and which every change to the page's code makes again.
decision: The areas are widened to the three. No criterion changes, and src/joined.json is written by the join, never by hand; desk-build joins again and compares.
extends_scope: docs/handover/P-005/needs-you-bar.md, docs/handover/P-005/one-file.md, src/joined.json
licenses_next: the merge of #621, by the owner, once its count of what waits is mended
options_considered: leaving the notes and the fingerprints for a later change, which desk-build does not allow
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0176 — Service-Desk's long grey, seen once its pull requests are in the test, is mended next
date: 2026-12-24
type: ruling
supersedes: []
spec: S-027
scope: P-005
expires: never
asked: The owner was told that with Service-Desk's real 566 pull requests in the test the grey went after about 128 s on a normal signal, against 20, one opening; that the times given for #619 and #621 came from lists without pull requests; and that a fix or a choice would follow.
decision: "keep going and bring me the fix when it's ready". The fix is built, reviewed and brought as a pull request. AC1's times are measured with the pull requests in from now on. A change to a frozen criterion still goes to the owner first.
licenses_next: the cause, the smallest mend within S-027's rules, its pull request
options_considered: none put
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "keep going and bring me the fix when it's ready")
proposed_by: chief-of-staff
reversibility: reversible

## L-0177 — S-027's and S-028's areas take their operating notes and the joined desk's fingerprints
date: 2026-12-24
type: ruling
supersedes: [L-0152, L-0175]
spec: S-027
scope: P-005
expires: never
asked: The long grey's mend (L-0176) changes S-027's operating notes and src/joined.json, which its "Areas touched" does not list, as S-028's build did (L-0175) and the weekly check's (L-0152).
decision: S-027's areas are widened to the two. What L-0175 and L-0152 widened stays so, and V9's sample script stays owed (L-0152). No criterion changes; src/joined.json is written by the join, never by hand.
extends_scope: docs/handover/P-005/ready-made-lists.md, src/joined.json
licenses_next: the long grey's pull request, under the owner's verdict; V9's sample before M7 is accepted
options_considered: an entry each, which the digest has no room for
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0178 — S-030's areas take its operating notes and the sheets' file, and its pull request carries S-031's trial page
date: 2026-12-24
type: ruling
supersedes: []
spec: S-030
scope: P-005
expires: never
asked: S-030 AC7 asks for operating notes and a step in the weekly hand check, and the page's words about what the map leaves out stand in src/lib/tl-sheets.js; its "Areas touched" names none of the three. S-031's first step is a trial page for the owner's iPhone, which needs a preview.
decision: S-030's areas are widened to the three files. S-031's trial page rides in its pull request, linked from nowhere and touching nothing of the desk's, so the owner has one merge and one deploy fewer. No criterion changes. The trial page of S-032 stays out until the owner has approved that plan.
extends_scope: docs/handover/P-005/branch-map.md, docs/handover/P-005/ready-made-lists.md, src/lib/tl-sheets.js
licenses_next: S-030's pull request, under the owner's verdict
options_considered: a pull request of its own for the trial page, one more round for the owner
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0179 — S-031 AC4: the top lane's name stands 16 px under its line, not 12
date: 2026-12-24
type: ruling
supersedes: []
spec: S-031
scope: P-005
expires: never
asked: S-031 AC4 has the top lane's name "12 px down, just below the buttons' edge" and every word at 4.5 to 1 or more. At 12 px the buttons' own shadow, whose values S-028 AC8 fixes, falls on the name, and its grey number measures 4.24 in light. The table's 5.1 left the shadow out.
decision: The name stands 16 px down and may end up to 22 px under its line. "Just below the buttons' edge" and 4.5 to 1 stand, so what the owner approved is kept and only the number that could not meet it gives way. Where the second row's name leaves no room, AC4's own rule holds: the title is shortened first and the number goes last.
licenses_next: S-031's locked checks at 16 px, then its build
options_considered: keep 12 px and draw the number in the name's darker colour there
decided_by: chief-of-staff (L-0070)
proposed_by: check-author
reversibility: reversible

## L-0180 — The owner approves S-032: the newest steps show first, tried on the iPhone before it is built, and the grey's own plan comes next
date: 2026-12-24
type: ruling
supersedes: []
scope: P-005
expires: never
asked: (1) "May the page show the newest steps first, and the rest a few seconds later?" 1A. Yes; 1B. No, keep today's way. A yes also approves the changed words of S-027 and S-031 in the plan. Said with it: on a weak signal the grey, already past its 60 seconds, goes about 0.3 seconds later; the first rows show greyed before their file is fully checked, and go if the check fails; whether the owner's iPhone can read the file while it arrives is not known. (2) "Should shortening the grey be the next plan after this one?" 2A. Yes; 2B. Wait, and accept that the limit of 60 seconds stays missed until then.
decision: 1A and 2A. S-032 is frozen. Its first step is one trial page on the owner's iPhone; if the answer is No, nothing more is built and it comes back to the owner. The trial page joins S-030's pull request, which L-0178 kept it out of until this yes. The grey on a weak signal gets its own plan next.
licenses_next: S-032's freeze and its trial page; a plan for the grey on a weak signal
options_considered: keep today's way; wait with the grey
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "Merged and accept all as proposed", to the three questions with 1A, 2A and 3A proposed)
proposed_by: chief-of-staff
reversibility: reversible

## L-0181 — Pull requests older than the newest 300: the limit is accepted for now and mended after M7
date: 2026-12-24
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Pull requests older than your newest 300." 3A. Accept the limit for now and fix it after M7; 3B. Fix it before M7 finishes.
decision: 3A. The page reads the newest 300 pull requests in full; one older than those that is renamed after its merge, or closed without merging, keeps its old words on the page. It is mended after M7, and the locked check that waits on it stays skipped until then.
licenses_next: M7's acceptance with this limit named
options_considered: mend it before M7 finishes
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "Merged and accept all as proposed", to the three questions with 1A, 2A and 3A proposed)
proposed_by: chief-of-staff
reversibility: reversible

## L-0182 — S-020's and S-025's readings, and the long grey's request, in one entry
date: 2026-12-24
type: ruling
supersedes: [L-0093, L-0094, L-0095, L-0096, L-0097, L-0107, L-0110, L-0111, L-0176]
scope: P-005
expires: never
asked: digest/p-005.md passed its 1,600 words with L-0180 and L-0181. Consolidate, changing no decision.
decision: The readings of AC11, AC50, AC52, J1, J14 and rule (x) in the eight older entries superseded here still hold as those entries word them. The long grey's fix (L-0176) is merged with the owner's PASS (#622).
licenses_next: S-030's pull request
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the nine entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0183 — The owner approves S-033: the records are packed tighter now, slow downloads are no longer thrown away, and the lasting change is planned after M7
date: 2026-12-24
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "How should Service-Desk's grey get shorter on a weak signal?" 4A. Pack the big download smaller now: about 41 seconds, a sum not yet tried on a phone, and back at 60 around mid-February, or the end of January at December's pace; 4B. Build the lasting change now: about 23 seconds, with older steps checked after the newest; 4C. Leave it. All three include that a download is dropped only after 30 seconds with nothing arriving, not after 90 in total.
decision: 4A. S-033 is frozen. The mend for slow downloads goes first and by itself, with a trial page that asks one thing: can the owner's iPhone open the smaller file? If it can't, the packing stops and comes back to the owner. S-027's 60 seconds stays the limit. The lasting change is proposed as the first plan after M7.
licenses_next: S-033's freeze, its locked checks and its first part
options_considered: the lasting change now; leaving the grey as it is
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-24: "4A", to the question above)
proposed_by: chief-of-staff
reversibility: reversible

## L-0184 — S-033 AC1: on a very slow line the grey goes within 4 minutes of the tap, not 3½
date: 2026-12-24
type: ruling
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: S-033 AC1 has Service-Desk's records land and the grey go "in under 3½ minutes" on a steady 0.4 Mbit/s. Measured on today's desk with only the 90 seconds lifted, it takes 221 to 223 seconds: 10.3 MB comes down that line by then, and the plan's sum counted only the list and the records.
decision: The limit is 4 minutes, counted from the tap, for Service-Desk's files as they stand at the freeze. That the records land and the grey goes stands as written, and is what the owner approved; today they never do on such a line. The owner's question did not name this figure, and the owner is told of the change.
licenses_next: S-033's locked checks for its first part
options_considered: count the 3½ minutes from when the records are asked for; put the desk's other reads after the records, which is more than the first part describes
decided_by: chief-of-staff (L-0070)
proposed_by: check-author
reversibility: reversible

## L-0185 — S-033 J1: a set without its packed file is not made again for that
date: 2026-12-24
type: ruling
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: S-033 leaves open whether the list's job makes main's set again when its packed file was left out, or when the set dates from before the change. S-033's locked checks test it neither way.
decision: It does not. The plan's words that the job "must know the new name where it looks for a set" (specs/S-033.md:84) are read as: it may find that file there or not, and a set with its list and today's records is whole. Today's file serves the phone until the next push to main makes a new set. Otherwise a packed file that always differed would be made again on every run.
licenses_next: S-033's second part
options_considered: make the set again until its packed file is there
decided_by: chief-of-staff (L-0070)
proposed_by: check-author
reversibility: reversible

## L-0186 — The owner's iPhone can open the smaller file, so S-033's second part is built
date: 2026-12-24
type: ruling
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: S-033's trial, on the preview after #624: can the owner's iPhone open the tighter file? S-032's trial on the same page: can it read the list while it is still arriving?
decision: The owner's screenshot (8:59, 5G, iOS 27.3) says "Your phone can open the tighter file", so the second part of S-033 is built. S-032's trial says "Too fast to tell": all pieces came within a second, which its plan does not count. In each of the three tries the first eighth could be read well before half the time had gone (at 1.04, 0.63 and 0.59 s; first piece 1.01, 0.57, 0.57; last 1.17, 0.81, 0.76), in 62, 149 and 117 pieces. S-032's build waits for the owner's word on that. The owner also sent the glass map's recording with the glass on; the page counted 0.7 in 100 frames late at 59 a second. The one with the plain map is still owed.
licenses_next: S-033's second part, under the owner's verdict
options_considered: none; the plan says what each answer leads to
decided_by: chief-of-staff (L-0070), on the owner's screenshot and recording of 2026-12-24
proposed_by: chief-of-staff
reversibility: reversible

## L-0187 — S-033's second part: Service-Desk's workflow first, the server measured at once, then the other two projects
date: 2026-12-24
type: ruling
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: specs/S-033.md:91 has the server's processor time for a real packed file noted on the preview "before any workflow change is put to the owner". The server sends only a packed file that a project's job put up, and no job packs until its workflow changes, so this can't be done as written.
decision: The desk's code is merged first; phones then ask for the packed file and get today's. The time the server needs for today's records, which are larger and handled the same way, is read before Service-Desk's workflow change is put to the owner. That change comes next, and the time for the packed file is read at once. Only at 10 ms or under are the other two projects' changes put to the owner. Over 10 ms, the packed files are taken off the release and Service-Desk's workflow goes back. The rule "over 10 ms, stop" stands. s033d-job is red until Service-Desk's change is in.
licenses_next: the desk's pull request for the second part, then Service-Desk's workflow change, each under the owner's verdict
options_considered: a packed file put up by hand, which the server rightly refuses to send
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0188 — Measured: the smaller file takes Service-Desk's grey on weak from 63 seconds to 48, not the 41 of the plan's sum
date: 2026-12-24
type: ruling
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: S-033 AC2's times, measured alone on the machine with the desk's code joined as it is deployed, on Service-Desk's main at 0640a1fe. The plan told the owner "about 41 seconds, not 60".
decision: Medians, five openings each with the smaller file and three each with main's desk, same setting. Service-Desk on weak: grey 48.3 s, was 63.3 (limit 60); on a normal signal 18.5 s, was 22.0 (limit 20). The other two projects are inside every limit: grey 20.6 and 18.9 s on weak, 7.0 and 7.3 on normal. First rows for Service-Desk on weak: 9.0 s against a limit of 8, as with main's desk (8.9); S-032 is for that. So S-033's grey limits are met, and the plan's saving of 19 seconds is 15. By the plan's own growth, 60 comes back around 25 January, or 14 January at December's pace, not mid-February or the end of January. Level 11 takes 38 s on GitHub's machines, so level 9 stays the exception. The owner is told before the verdict.
licenses_next: the second part's pull request, put to the owner with these figures
options_considered: hold the second part for the lasting change (main's desk is over both grey limits today)
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0189 — Cloudflare's chart can't show the file's own processor time, so one clean reading comes before the workflow change
date: 2026-12-24
type: ruling
supersedes: [L-0186, L-0187]
spec: S-033
scope: P-005
expires: never
asked: L-0187 has the server's time for today's records read before Service-Desk's workflow change is put to the owner. The owner's screenshots (11:28 and 11:29) mix every call of the desk: in the shorter range half took 4.9 ms or less, three in four 7.5 or less, the slowest about 21; over the past day the slowest took about 100; of 139 calls none failed. (The label says ms, but the figures are thousandths of one.) Run here, the file's call needs under 1 ms for the 7.1 MB file as for the small one, and about 8 in a fresh start.
decision: The chart is not proof either way, so the owner is asked for one of the list trial alone, which makes only the file's calls. The slow calls are likely the desk's others; that those pass 10 ms is not new, and is settled before anything goes live (L-0157). L-0187's order and its stop at 10 ms stand as it words them, and so do L-0186's findings: the owner's iPhone opens the smaller file, S-032's build waits for the owner's word on "Too fast to tell", and the plain map's recording is still owed.
licenses_next: the owner's clean reading, then Service-Desk's workflow change
options_considered: put the change to the owner on the mixed chart (L-0187's stop could not then be judged)
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0190 — The list test counts as a yes, so S-032 is built
date: 2026-12-24
type: ruling
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: S-032's trial on the owner's iPhone said "Too fast to tell" (L-0186). 5A: count it as a yes, since in all three tries the first part could be read well before half way. 5B: try once more on a weaker signal.
decision: 5A. The owner's words: "Yes 5a". The trial counts as a yes and S-032 is built, in its plan's order. If the phone turns out to hold the list back on a slow line, the page waits for the whole list, as today.
licenses_next: S-032's build, after S-031's, as its plan says
options_considered: 5B
decided_by: owner (chat, 2026-12-24)
proposed_by: chief-of-staff
reversibility: reversible

## L-0191 — The file's own calls: most need 3 to 6 ms, the slowest 11.9, so the 10 ms stop goes to the owner
date: 2026-12-24
type: reading
supersedes: []
spec: S-033
scope: P-005
expires: never
asked: L-0189's clean reading: the server's time for the file's calls alone, from the list trial tapped twice.
decision: The owner's chart (12:21) shows two moments two minutes apart. In the first every call took 5.7 ms or less; in the second half took 3.3 or less, three in four 6.4 or less, and the slowest 11.9. That is over the plan's 10, so the agents stop and the owner decides, with #626. For it: this is today's cost, not the change's; the smaller file is handed on the same way and is 44% smaller. Cloudflare says a server that "infrequently runs over" is let through, and one that does so "consistently" is stopped (its limits page, read 24 December); none of the 139 calls counted that morning failed. Against it: the chart holds few calls, and if Cloudflare did refuse one, the page would fall back to its slow reading.
licenses_next: the owner's verdict on #626, which settles whether an occasional call over 10 ms is accepted
options_considered: lower the desk's own work a call first, which holds the smaller file back
decided_by: chief-of-staff (L-0070); the acceptance is the owner's
proposed_by: chief-of-staff
reversibility: reversible

## L-0192 — The owner accepts an occasional file call over 10 ms, and Service-Desk's smaller file is on
date: 2026-12-24
type: ruling
supersedes: [L-0188, L-0189, L-0191]
spec: S-033
scope: P-005
expires: never
asked: With one of the file's calls at 11.9 ms against the plan's 10 (L-0191), does Service-Desk's workflow change go in?
decision: The owner's PASS on #626, whose first words were that one limit is missed and that a PASS accepts it: an occasional call over 10 ms is accepted. "626 verdict applied and merged". Calls that go over consistently, or one that Cloudflare refuses, are still a stop. The job then made its first smaller file: 4.02 MB against 7.12, the same text once opened, its fingerprint as GitHub records it. The other two projects' changes go to the owner after one reading with the smaller file (L-0187's order). Still in force from the entries superseded here: L-0188's measured times and dates; from L-0189, that the desk's other calls over 10 ms are settled before anything goes live (L-0157) and that the plain map's recording is owed.
licenses_next: that reading, then Model-Lab's and Personal-Org-Operating-Model's workflow changes
options_considered: FAIL, and lower the server's work first
decided_by: owner (reviews/626/owner.md; chat, 2026-12-24)
proposed_by: chief-of-staff
reversibility: reversible

## L-0193 — Five finished entries in one, to make room in the digest
date: 2026-12-24
type: ruling
supersedes: [L-0080, L-0102, L-0139, L-0154, L-0173]
scope: P-005
expires: never
asked: digest/p-005.md is close to its 1,600 words. Consolidate finished entries, changing no decision.
decision: Their work is on main, and the owner's words stand in them. Still in force: S-019, S-022, S-023, S-024 and S-028 stay frozen as approved, with the older locked checks S-028 lists changed in meaning; the four record kinds of S-020's table rule (x) are held to its main-line rule; L-0157's proof stays open.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the five entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0194 — The glass map scrolls smoothly on the owner's iPhone, so S-031 is built
date: 2026-12-24
type: ruling
supersedes: []
spec: S-031
scope: P-005
expires: never
asked: S-031's first step on the owner's iPhone: do the buttons flash, does the strip by the clock match the map, and is scrolling with the glass map at most 3 frames in 100 worse than with a solid one?
decision: The owner: "1. Looks perfect 2. Yes 3. 17 pro max" (iOS 27.3). Both recordings sent (8:59 and 12:42) show the map as glass; the solid one was not recorded, and is not needed. The page counted 0.7 and 0.5 in 100 late at 59 a second. In the 12:42 recording, over 10.5 seconds of scrolling, no frame came late, and the only repeated ones (45 of 630) stand where the finger stopped between two swipes. With none late, the glass can't be 3 in 100 worse than a solid map, whatever that one shows. The first step passes and the build starts.
licenses_next: S-031's build, against its locked checks
options_considered: ask the owner for the solid recording once more
decided_by: chief-of-staff (L-0070), on the owner's answers and recordings of 2026-12-24
proposed_by: chief-of-staff
reversibility: reversible

## L-0195 — When a project can't be read, the line in the map's card says so; S-031's areas take in the joined file's record
date: 2026-12-24
type: ruling
supersedes: []
spec: S-031
scope: P-005
expires: never
extends_scope: src/joined.json
asked: S-031 keeps the line at the foot of the map's card 44 px tall at all times, so while a project can't be read it stands empty: the build leaves the words to the block above the list. What does it say? And may S-031's build change src/joined.json, which its areas don't name?
decision: The line says what S-020 AC16 and the approved drawings (ProjectStates, ProjectSummary) give it: "Can't read since 9:14 am · tap for what to do", with the red dot. The block above the list keeps its own words on what that means, with Try again and Open on GitHub. That both hold the time is as approved, and L-0093 still says which time. S-031's areas are widened to src/joined.json, which the build tool writes whenever the page's code changes. No criterion changes.
licenses_next: S-031's build
options_considered: leave the line empty, as built
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0196 — The map's filter panel gets the close button the side panel has
date: 2026-12-24
type: ruling
supersedes: []
spec: S-031
scope: P-005
expires: never
asked: S-031 AC4 opens the filter's panel over the map and the list, and its button now stands at the card's foot, so the open panel covers its own button. A second tap no longer closes it, and nothing on the screen says how (the design review of S-031, B1). How is it closed?
decision: The panel's first line ("Show on the map and in the list") carries the close button SidePanel already has, 44 by 44 px to touch, and that line stays in place while the panel scrolls. A tap outside, Escape and picking a cut close it as before, and the focus goes back to the filter button. The panel's place stays as S-031 AC4 has it. No criterion changes.
licenses_next: S-031's build
options_considered: open the panel under its button, which leaves too little room on a small phone under a tall map; end the panel above the button, the same at the top of the screen
decided_by: chief-of-staff (L-0070)
proposed_by: design-reviewer
reversibility: reversible

## L-0197 — S-030's name and line checks follow S-031's map, and a lower lane's title gives way so the top lane keeps its number
date: 2026-12-24
type: reading
supersedes: []
spec: S-031
scope: P-005
expires: never
extends_scope: tests/acceptance/S-030/s030-lib.mjs, tests/acceptance/S-030/s030-names.test.mjs
asked: Eight cases in three of S-030's locked files are red on S-031's build and green without it (s030-lanes, s030-merges, s030-names). S-031's plan said, by reading only, that one line would change. May the checks change further? And at 900 px wide, may #711's title in the second row be cut so that #721 above it shows its number at all?
decision: The Check author changes s030-lib.mjs and s030-names.test.mjs only where S-031 changes what they measure. The top lane's name may end up to 22 px under its line (L-0179). A lane behind the top row's buttons is a faint trace there, by AC4, and isn't held to 3 to 1. A name is read against its own casing, as AC4's table has it. Everything else those files hold stays, and the Critic reads the change. On the two names: yes. S-030 AC3 shortens a title first and drops the number last, and AC4 shows as much of each name as fits, so no lane loses its number while a neighbour keeps a long title. The lower title gives up only what the top lane's number needs. Where both fit, nothing is cut.
licenses_next: the mend of the two files, then S-031's pull request
options_considered: keep the lower title whole and leave the top lane without a name there
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0198 — Once a head's 90 seconds have run out, no other head is drawn in that opening
date: 2026-12-25
type: reading
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: S-032 AC6 lets rows that haven't been checked stay 90 seconds at most, and draws a head once for each set in an opening. If a newer set goes up as the 90 seconds end, may its head be drawn, for 90 seconds more (the code review of S-032, B1)? And may what lies ahead be drawn under a greyed list that has no head, which the plan doesn't name?
decision: No to the first. The same sentence goes on "so after that only the whole list, checked, may show", so once the 90 seconds have run out, only a whole, checked list may show for the rest of the opening. After a refused file the next newest set's head may still be drawn, as AC6 says. Yes to the second: AC4 has it "All there" with a head, and AC5 lets nothing move when the whole list lands, so the whole greyed list draws it too. No criterion changes.
licenses_next: S-032's build
options_considered: 90 seconds for each set, which lets unchecked rows come back after they were taken away
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0199 — Model-Lab's times are judged on the list its job makes, and its job makes no head until that meets the limit
date: 2026-12-25
type: reading
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: S-032 AC1 keeps S-027's limits for the other two projects. On a weak signal Model-Lab's first rows come at 5.4 seconds with the list its job makes today, which has no head, and at 5.7 with a head, against 5.5 (medians of five). Which one is held to the limit, and may its job start making a head?
decision: The list its job makes: 5.4, met. The plan leaves the other two projects' jobs as they are until their next change, so no phone gets a head from them with this build. Neither job may move to code that makes a head until that project's first rows with a head are inside the limit, or the owner changes the 150 KB under which a list gets none. The 5.7 is told to the owner beside the 5.4. No criterion or limit changes.
licenses_next: S-032's build
options_considered: raise the 150 KB now, which is the owner's to choose and not needed for this build; shorter names in the joined code, which S-029's frozen words don't allow
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0200 — S-032's build also shortens Service-Desk's grey, by dropping wasted work
date: 2026-12-25
type: reading
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: S-032 lists the time until the grey goes under "What stays out", and says it does not go sooner by this plan. AC1 also stops the build if Service-Desk's grey passes 20 seconds on a normal signal, and it does: a median of 21.5 on the build and 22.7 on main (24 to 25 December, five openings each, in turns; with two earlier rounds, run beside another browser and left out, 23.2 and 23.5). May this build mend it?
decision: Yes, by dropping work whose result is the same without it, and only that: a spec's header read once for each set of files, no search on a timeline page for parts only the older screens have, and the greyed list and map not built again while the plans they read are the same. The limit stays 20 seconds and stays a stop. The lasting plan for the grey, the owner's answer 2A (L-0180), stays the next item after M7. The pull request says that the grey goes sooner, and why. No criterion changes.
licenses_next: S-032's build
options_considered: ask the owner to set the limit aside for this build, as the weak signal's 60 seconds were
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0201 — Model-Lab's first rows are just over their limit with S-032's build, so L-0199's "met" is taken back
date: 2026-12-25
type: correction
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: L-0199 says that Model-Lab's first rows on a weak signal are inside S-027's 5.5 seconds with the list its job makes today: 5.4, a median of five. Timed again on the finished code (068c2988), does that hold?
decision: No. Seventeen openings with that list have a median of 5.6, and twelve of them are over 5.5. Main, in the same rounds, has a median of 5.5, right on the limit. On the last code (c556b875), ten openings have a median of 5.55, five of them over, and main's ten 5.4. So the limit is missed by 0.05 to 0.1 second, and by S-032 AC1 that is a stop. Setting it aside is the owner's to decide and is put to them. The rest of L-0199 stands: the list its job makes is the one judged, and neither job moves to code that makes a head until its times allow it.
licenses_next: the owner's answer on Model-Lab's limit
options_considered: call it met by the first five openings, which the later ones don't bear out
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0202 — When steps fill in above the row at the pointer, the map follows the pointer
date: 2026-12-25
type: reading
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: S-032 AC5 says the held row and the part of the map on the screen stay where they are when the whole list lands. When a "still loading" line stands at the pointer, AC4 holds the nearest row below it, and the steps that fill in above that row then stand at the pointer. Does the map stay, or go to the step now at the pointer (the design review of S-032, N1)?
decision: It goes to the step at the pointer, in this one case. S-032 leaves S-020's rule standing, that the map shows the step the pointer is on, and a map that stayed would point at another step than the list. The held row doesn't move, as AC4 says, and in every other case the map stays as AC5 says. The pull request tells the owner. No criterion changes.
licenses_next: S-032's build
options_considered: keep the map still, and let the map and the list name two different steps until the next scroll
decided_by: chief-of-staff (L-0070)
proposed_by: design-reviewer
reversibility: reversible

## L-0203 — The owner accepts Model-Lab's first rows at about 5.55 seconds for S-032's build, and the locked Close button test may be corrected
date: 2026-12-25
type: ruling
supersedes: []
spec: S-032
scope: P-005
expires: never
extends_scope: tests/acceptance/S-027/s027-jumps.test.mjs, tests/acceptance/S-027/README.md
asked: "Do you accept Model-Lab's 5.55 seconds for this build (1A), and may I correct that one line of the locked Close button test if the browser check confirms the cause (2A)?" Both were asked in one sentence. 1B: hold the build until Model-Lab is inside its 5.5 seconds. 2B: leave the test and change the page.
decision: 1A and 2A. "I do accept" is read as a yes to both halves of the question, and the pull request names both, so the owner's verdict there confirms or corrects that reading. 1A: S-027's 5.5 seconds for Model-Lab's first rows on a weak signal is set aside for this build alone; it stays the limit, and shrinking the page's code goes into the grey's plan after M7. 2A: tests/acceptance/S-027/s027-jumps.test.mjs:152 may look for the Close button the reader can see, as its neighbour at :70 does, once runs in a browser confirm that hidden panels are why it fails. Nothing else in that test changes.
licenses_next: S-032's pull request put to the owner; the Check author's one line, once the cause is confirmed
options_considered: hold the build; change the page so that the hidden panels are drawn only when opened
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "I do accept")
proposed_by: chief-of-staff
reversibility: reversible

## L-0204 — The owner passes S-032's build, with three Service-Desk limits missed until its job moves to the new code
date: 2026-12-25
type: ruling
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: #628's first paragraph: until one more small approval, a one-line change to the job making its list, Service-Desk misses three limits: first rows on a weak signal, about 8.5 seconds (limit 7); first rows on a normal one, 4.0 (limit 3.5); and the grey on a normal one, just over 20 (limit 20). "Your PASS accepts both" (this, and Model-Lab's 5.55 seconds of L-0203).
decision: PASS. The three misses are accepted until the job's line is in, and no longer: with the newest steps sent first the same code met all three (6.5, 1.9 and 16.5; reviews/S-032/_timings-72e5caff.md). The limits stand. The verdict names no correction to L-0203's reading of "I do accept".
licenses_next: the job's one line, to the owner as its own pull request
options_considered: hold the build
decided_by: owner (reviews/628/owner.md, 2026-12-25: "Verdict: PASS")
proposed_by: chief-of-staff
reversibility: reversible

## L-0205 — Four finished entries in one, to make room in the digest
date: 2026-12-25
type: ruling
supersedes: [L-0179, L-0190, L-0194, L-0196]
scope: P-005
expires: never
asked: digest/p-005.md is over its 1,600 words. Consolidate finished entries, changing no decision.
decision: Their work is on main, and the owner's words stand in them. Still in force: where the branch names stand on the map, the filter panel's close button, S-031's glass map, and S-032 built on the iPhone trial's yes.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the four entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0206 — Service-Desk's list job sends the newest steps first, and its first run did
date: 2026-12-25
type: ruling
supersedes: []
spec: S-032
scope: P-005
expires: never
asked: #629: may Service-Desk's list job move to #628's merge commit (70bc863c), so that its list starts with the newest steps?
decision: PASS, merged as 21375b97. The job's first run after it put up all three files, and the list holds the newest-steps part (850 KB, 8,484 steps, read back from the release). By L-0204 the three limits accepted as missed hold again from here. The other two projects' jobs stay on their code (L-0199).
licenses_next: the owner's look on the iPhone, with one processor chart
options_considered: none
decided_by: owner (reviews/629/owner.md: "Verdict: PASS"; typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "629 verdict applied and merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0207 — A frozen spec and a registered experiment show their own word, and an opener read from a later commit is within the rule
date: 2026-12-25
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: V9's first sample, 20 events of the week of 21 December, left four rows unsettled (reviews/S-027/_weekly-2026-12-21.md). (1) A spec whose file says "status: frozen" and an experiment whose file says "status: registered" show the state "Unknown". (2) A pull request's opener is taken from its newest commit's author, which can be a commit made after it was opened.
decision: (1) A fault, three rows of the 20. S-020 AC5 gives "unknown" only to a record that holds no state; one outside J2's list shows its own word. It is mended before M7 is put to the owner, so V9 is not reported as 0 on this sample. (2) Within the rule: S-020's table takes the head commit's author and marks it "reconstructed", which the row did. The better reading, the newest commit at the opening, joins the later list. No criterion changes.
licenses_next: the mend of (1), then a new sample
options_considered: calling the three rows a matter of taste, which AC5's words don't allow
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0208 — The desk is to show the owner's release pull requests as waiting on them, before M7 is accepted
date: 2026-12-25
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The desk leaves pull requests from an item/ branch off "Waiting on you", because S-001's Terms say the Orchestrator merges those. The owner merges them: 22 this week, none listed (reviews/S-027/_weekly-2026-12-21.md). "Should I plan the "Waiting on you" fix now, before you accept M7 (1A)", or 1B, accept M7 with it as a known gap and fix it in the next item?
decision: 1A. A small plan for it comes to the owner, then its build; M7 is offered after that.
licenses_next: the plan, S-001's words in question named in it
options_considered: a known gap in M7
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "Yes to both, plan the waiting fix and correct the word")
proposed_by: chief-of-staff
reversibility: reversible

## L-0209 — S-027's rule on the list's version number is set aside for one change: the word on frozen specs and registered experiments
date: 2026-12-25
type: ruling
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: S-027 J2 (specs/S-027.md:117) says the ready-made list's version number rises with any change to what a list holds or means, and then all three projects' jobs move. The mend of L-0207 changes the state and word of 115 steps from "Unknown" to the record's own word. "May I set the list version rule aside for this one word correction (2A)?" 2B: keep "Unknown" until the next list version after M7.
decision: 2A. The number stays 1 and version 1's recorded line in tests/desk/fixtures/ready-list/versions.json is replaced, for this change alone. Told with it: some steps may say "Unknown" on a phone until that project next changes or its job moves, and 21 steps stay so because their files give no word that can be used. The rule stands for every later change.
licenses_next: the mend's reviews and its pull request to the owner
options_considered: raise the number and move the three jobs, which L-0199 rules out for now; give the word where the screen draws it, which S-020 J3 rules out
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "Yes to both, plan the waiting fix and correct the word")
proposed_by: builder
reversibility: reversible

## L-0210 — S-032's three finished rulings in one, to make room in the digest
date: 2026-12-25
type: ruling
supersedes: [L-0203, L-0204, L-0206]
spec: S-032
scope: P-005
expires: never
asked: digest/p-005.md is over its 1,600 words. Consolidate finished entries, changing no decision.
decision: S-032 is on main and its list starts with the newest steps (#628, #629). Still in force: Model-Lab's 5.5 seconds stays the limit, set aside for S-032's build alone, and shrinking the page's code goes into the grey's plan after M7; Service-Desk's limits all hold again.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the three entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0211 — The owner approves S-034 as option A: release pull requests show as waiting on them, with the right waiting time
date: 2026-12-25
type: ruling
supersedes: [L-0208]
spec: S-034
scope: P-005
expires: never
asked: "Do you approve plan S-034 as option A, including the changes to earlier approved wording that it lists?" B: list them, but leave the time for later. C: leave it, and accept M7 with a known gap. Told with it: up to 22 more notices in a busy week; notices start at the merge and may open the old desk until the next production deploy; the timeline may say "Waiting on you" while a reviewer is still finishing; whether the desk's key can read when a pull request was marked ready isn't known, and if it can't, no time shows.
decision: "Option A - approved". S-034 (draft 3) is frozen, with the changed words in its "What this changes". Built and merged before M7 is offered (L-0208).
licenses_next: S-034's freeze, its locked checks and its build
options_considered: B and C above
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "Option A - approved")
proposed_by: chief-of-staff
reversibility: reversible

## L-0212 — Three small cases S-034 leaves open: a refused read waits its 15 minutes, a reopening keeps the ready time, half an answer is a refusal
date: 2026-12-25
type: reading
supersedes: []
spec: S-034
scope: P-005
expires: never
asked: From the Check author of S-034. (1) A read of the ready time is refused, and the pull request changes within the next 15 minutes: ask at once, as AC4 says of a change, or wait, as it says of a refusal? (2) A pull request is closed and reopened with no draft in between: AC4's words count from when it was last marked ready, while the weekly sample starts a new wait at the reopening. (3) The first page answers and the last is refused.
decision: (1) Wait: "no more than every 15 minutes" is the stricter of the two and keeps the desk inside GitHub's limits. (2) AC4's words stand on the timeline, and the sample goes on as it does today; the difference is a known limit, told in the build's pull request. No release pull request of the week sampled was reopened. (3) A refused read: no time shows. No criterion changes.
licenses_next: S-034's build
options_considered: count from the reopening, which AC4's frozen words don't say
decided_by: chief-of-staff (L-0070)
proposed_by: check-author
reversibility: reversible

## L-0213 — "Done" leaves out merged release pull requests only among the rows made from the records
date: 2026-12-25
type: reading
supersedes: []
spec: S-034
scope: P-005
expires: never
asked: S-034 says "Done" still leaves out merged item/ pull requests (specs/S-034.md, "Areas touched"). S-001 also moves to Done a card seen to stop waiting while the page is open, and one marked on the device, and has no exception for item/ branches there. Which holds?
decision: Both, each in its place. The rows made from the records stay without them, as src/lib/board.js:961 has it. A release pull request that was a waiting card is treated in Done like any other, by S-001's words: it shows there when it is seen to go or is marked, and one only seen to go is gone after a reload. No criterion changes.
licenses_next: S-034's build, with a test of the records' rows
options_considered: keep them out of Done altogether, which S-001's words don't allow
decided_by: chief-of-staff (L-0070)
proposed_by: critic
reversibility: reversible

## L-0214 — Of the 21 steps that stay "Unknown", 9 do have a word: L-0209 gave the owner the wrong reason
date: 2026-12-25
type: correction
supersedes: []
spec: S-020
scope: P-005
expires: never
extends_scope: src/joined.json
asked: L-0209 says that 21 steps stay "Unknown" because their files give no word that can be used. Does that hold? And the mend touches src/joined.json, the record that joins the page's code with the server's, which S-020's areas don't name.
decision: The reason holds for 12, experiments with no status line. The other 9 are drafted specs whose file said "status: draft" at that commit; the desk doesn't read that older version of the file. By S-020 AC5 those 9 are wrong, as are the four Model-Lab source checks that say "Unknown" over a PASS or FAIL. In V9 each counts as wrong if drawn, and the owner hears of them with M7's acceptance. Mending them changes a list again, which L-0209 doesn't cover. src/joined.json joins S-020's areas for this mend; it is made by the join tool and holds nothing else.
licenses_next: the corrected words in the mend's pull request; the 9 and the 4 on the later list
options_considered: count the 9 as "not known" in V9, which AC5's words don't allow
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0215 — S-034's filing is done again in the right order, and #630's branch is overwritten with it
date: 2026-12-25
type: ruling
supersedes: []
spec: S-034
scope: P-005
expires: never
asked: "May I overwrite the branch behind pull request #630 in Service-Desk with the plan's filing redone in the right order, keeping the old commits on my backup branch?" Told with it: the plan's review had passed before the freeze, but stood under a name the freeze check doesn't read, and L-0211 named S-034 one commit before the freeze; both checks read the first commits, so later ones can't mend them; without a yes the two checks stay red on #630.
decision: Yes. The review is filed as reviews/S-034/plan.md, then S-034 is frozen again (7730fee0, first da8b3842) with one sentence added that says so, then L-0211 to L-0214 are entered word for word. All carry their real times. The code is the reviewed commits, unchanged. The first line ends at fe17b66d and is kept in claude/happy-hypatia-m52noj (f76f753a).
licenses_next: #630's second look; the same new base for S-034's checks and build
options_considered: leave the two checks red for the owner to weigh at the merge
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-25: "Go ahead and proceed")
proposed_by: chief-of-staff
reversibility: reversible

## L-0216 — #630 is merged and on the preview, and Service-Desk's list job moves to its code with S-034's pull request
date: 2026-12-26
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
asked: "630 merged and deployed" (the owner, 2026-12-26; merge f4de2f75). The ready-made lists still carry "Unknown", because their jobs run older code. When do the jobs move?
decision: Service-Desk's job moves to f4de2f75 in the same pull request as S-034's build, so that the owner has one merge fewer, and the pull request says so. The list's version stays 1 (L-0209). Moving the line is the owner's to approve, by that merge. Model-Lab's and the operating model's jobs stay where they are until the next list version (L-0199); a phone may show "Unknown" there until it has built its own list.
licenses_next: the job's line, with its own check of the list it makes
options_considered: a pull request of its own for the one line
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0217 — A waiting list keeps its order while it is on the screen; a time that lands moves its card at the next opening
date: 2026-12-26
type: reading
supersedes: []
spec: S-034
scope: P-005
expires: never
asked: From the Design reviewer of #631 (reviews/631/_design-round1.md, M1). On a new phone the ready times land about a minute after the cards show, the list then re-orders, and a tap can open another pull request. S-034 J2 lets a row move when its time lands; S-028 AC4 says a read moves no card under the owner's finger. Which holds?
decision: Both. The time is written on its card when it lands, and the cards stay in the order they had, in Needs you and in its panel, until that list is next opened; then the order is S-020 AC18's, with the times. What stands first in sight stays still as the lines appear. A card that comes or goes still does so as today. No criterion changes.
licenses_next: the mend, with a test that holds a finger on the first and the last card as the times land
options_considered: wait only for the finger to lift, which a tap already aimed still misses
decided_by: chief-of-staff (L-0070)
proposed_by: design-reviewer
reversibility: reversible

## L-0218 — Waiting cards keep their places while the owner looks at them, and the seven locked tests that asked for the move are corrected
date: 2026-12-26
type: ruling
supersedes: [L-0217]
spec: S-034
scope: P-005
expires: never
extends_scope: tests/acceptance/S-028/s028-cards.test.mjs
asked: "May I change the approved wording and correct the seven locked tests to match, so that cards in Needs you, its panel and home keep their places while you're looking at them or go back from a card, even when a new waiting time would put one higher, and take their right order the next time you open the list or come back after 5 minutes?" Told with it: a no drops the fix, and #631 waits for another way to stop a tap opening the wrong pull request.
decision: Yes. While such a list is on the screen, three approved sentences give way: S-034 AC4 (a pull request without a time stands after those of its rank that have one), S-020 AC18 (the order of what waits) and S-028 AC4 (the panel's same order). A time that lands is written on its card, and only the waiting time is held: a card that comes, goes or changes in importance moves as today. The order is right again at the next opening, or when the desk is shown after 5 minutes or more hidden; a return from a card's sheet is not an opening. The tests corrected: s034-since 14, 15, 16 and 18, s034-phone 1 and 2, s028-cards 6. L-0217 had said that no criterion changes, which was not so.
licenses_next: joining the mend (1e9db6ef) and the corrected tests (35b8cc79) to #631
options_considered: hold the order only once the owner has touched the list, which leaves the first tap at risk
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "Yes to 631 and option c for the comparison list as well")
proposed_by: chief-of-staff
reversibility: reversible

## L-0219 — The timeline's list gets design C: a card for each piece of work, and every row in the same order
date: 2026-12-26
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The owner asked for a design that keeps the records and how they show, and separates sections, actions, workflow steps and details better. "Which one do you want, A, B or C, and is right after M7 okay?" A: a card for each pull request. B: an order inside each row, no cards. C: both, the one recommended. Told with it: the list grows a little longer; it stays in time order, so one piece of work can fall into several cards; two flaws are mended with it, the stray ** marks and reviews titled "not recorded".
decision: Option C, planned right after M7. The mockup is "Timeline list: clearer sections", 26 December 2026.
licenses_next: its plan, after M7 is accepted
options_considered: A and B above
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "Yes to 631 and option c for the comparison list as well")
proposed_by: chief-of-staff
reversibility: reversible

## L-0220 — Four finished rulings in one, to make room in the digest
date: 2026-12-26
type: ruling
supersedes: [L-0205, L-0209, L-0210, L-0215]
scope: P-005
expires: never
asked: digest/p-005.md is over its 1,600 words. Consolidate finished entries, changing no decision.
decision: Their work is on main (#630 the last), and the owner's words stand in them. Still in force: S-027 J2's list version rule for every later change; Model-Lab's 5.5 seconds stays the limit, and shrinking the page's code goes into the grey's plan after M7; what L-0205 lists.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the four entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0221 — #631 is merged and on the preview, and V9's second sample is fixed before it is drawn
date: 2026-12-26
type: reading
supersedes: []
scope: P-005
expires: never
asked: The first sample (reviews/S-027/_weekly-2026-12-21.md) covered a week not yet over and found three wrong states, since mended. Which week and which draw does V9 take for M7's acceptance?
decision: The owner: "631 verdict applied, merged and deployed"; main is 3d4c7f4f and the preview runs it. The sample is the week of 14 December 2026, the newest one that is over, with main's code at 3d4c7f4f and the seed "V9 2026-12-14", fixed here before anyone draws it. One draw, all 20 reported, none left out or drawn again. A known fault that is drawn counts as wrong (L-0214).
licenses_next: the sample, its check by the Reviewer, then M7's acceptance card
options_considered: the week of 21 December again, which ends on Sunday night
decided_by: chief-of-staff (L-0070); the merge is the owner's
proposed_by: chief-of-staff
reversibility: reversible

## L-0222 — V9's second sample gives 2 wrong of 20, and the owner is asked about both before M7's card
date: 2026-12-26
type: reading
supersedes: []
scope: P-005
expires: never
asked: The draw fixed in L-0221 is checked (reviews/S-027/_weekly-2026-12-14.md). The target is 0. What does it give?
decision: 2 of 20 wrong, 18 right; no step that waited on the owner is missing or wrong, and the newest lists match. Wrong: a build's review named "Spec review", as up to 696 of 1,015 reviews are; and a session of 19 December still "Running" after its handover, one of 14, which follows S-020 J1's words and falls under L-0129's rule for ended sessions. The first sample's row 5 had the same wrong name and was called right. Both words were approved, so what happens before M7 is the owner's to say.
licenses_next: the owner's answer; no mend before it
options_considered: count the session as known by L-0129, which speaks only of home's calm line
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0223 — Reviews of anything but a plan are named "Review" on the timeline, before M7; old sessions wait for the item after it
date: 2026-12-26
type: ruling
supersedes: [L-0222]
spec: S-020
scope: P-005
expires: never
asked: "May I go with A: change the approved name so that reviews of finished work say "Review" on the timeline, and leave the old "Running" sessions until right after M7?" B: both after M7. C: both before it. Told with it: V9's second sample gave 2 wrong of 20 (reviews/S-027/_weekly-2026-12-14.md), a target of 0; up to 696 of 1,015 reviews have the wrong name, and 14 sessions still say "Running".
decision: "A". "Spec review" stays for a review of a plan; every other review says "Review", with a line on its sheet that is true of it. The rule for ended sessions joins L-0129's item, and M7's card names the fault. No list changes: the name is drawn by the page.
licenses_next: the mend, its reviews and its pull request; then M7's card
options_considered: B and C above
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0224 — The joined desk's file goes with the mend of L-0223
date: 2026-12-26
type: reading
supersedes: []
spec: S-020
scope: P-005
expires: never
extends_scope: src/joined.json
asked: The mend of the reviews' name changes src/joined.json, which S-020's "Areas touched" does not list. The scope check found it after the commit; the entry is made now, as L-0214 did for the last mend.
decision: src/joined.json joins S-020's areas for this mend. It is made by the join tool and holds nothing else. No criterion changes. The filter keeps its name, "Reviews and checks", since it counts the automatic checks too; the owner had been told it would say "Review".
licenses_next: #632's reviews
options_considered: none that keep the joined file true to the code
decided_by: chief-of-staff (L-0070)
proposed_by: builder
reversibility: reversible

## L-0225 — #632 is merged and on the preview, and M7's card waits for the owner
date: 2026-12-26
type: reading
supersedes: []
scope: P-005
expires: never
asked: Where does M7 stand after #632?
decision: The owner: "632 merged and deployed"; main is eaed6a98 and the preview runs it, production unchanged. Two things stand before M7: the owner's look at whether ready pull requests show "waiting" with a time on the preview, and their answer to questions/P-005-m7-accept.md. That message answers neither.
licenses_next: after a yes, M7 is marked reached and design C's plan starts (L-0219)
options_considered: none
decided_by: chief-of-staff (L-0070); the merge is the owner's
proposed_by: chief-of-staff
reversibility: reversible

## L-0226 — The desk's key can read when a pull request became ready: the preview shows it
date: 2026-12-26
type: reading
supersedes: []
spec: S-034
scope: P-005
expires: never
asked: S-034 left open whether the desk's key can read a pull request's events (L-0211). Does the owner's phone settle it?
decision: Yes, for Model-Lab. The owner's screenshot of Needs you on the preview, 26 December, 11:17 am, shows #127 "waiting 33 days"; GitHub has it opened on 23 November, never a draft. The page writes a time only when it has read those events, so the key could. Service-Desk's #594 and #473 lie below what the picture shows. The picture came without words and is no answer on M7.
licenses_next: the owner's answer to questions/P-005-m7-accept.md
options_considered: none
decided_by: chief-of-staff (L-0070)
proposed_by: chief-of-staff
reversibility: reversible

## L-0227 — The owner accepts M7 with the gaps its card listed
date: 2026-12-26
type: ruling
supersedes: [L-0221, L-0225, L-0226]
scope: P-005
expires: never
asked: "Do you accept M7, "everything the agent team does on one timeline", with the gaps listed in its card?" B: not yet, naming what is missing. Told with it: a hand check found 2 wrong steps of 20 against a target of 0, one of them mended since; the gaps by name in questions/P-005-m7-accept.md as merged in #632.
decision: "I accept M7 with the gaps listed". M7 is reached on 26 December 2026 (decisions/questions/P-005-m7-accept.md, #633). The next work is design C's plan (L-0219), then the gaps, whose plan is drafted beside it. S-021 and M8's work are no longer held by M7. Production stays unchanged, and L-0157's proof still stands before it.
licenses_next: S-035, the clearer list's plan; S-036, the gaps' plan
options_considered: not yet
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "I accept M7 with the gaps listed")
proposed_by: chief-of-staff
reversibility: reversible

## L-0228 — The owner approves the shorter grey (S-037) and the gaps left at M7 (S-036), with A for all three choices
date: 2026-12-26
type: ruling
supersedes: [L-0122, L-0123, L-0129, L-0220]
scope: P-005
expires: never
asked: "Do you approve those two plans, for the shorter grey and for the gaps, and is it A or B for each of the three questions?" 1: may the newest two weeks lose their grey first. 2: when a session that never said it ended stops saying "Running". 3: how much of the automatic checks to see. Told with it, as approved by the same answers: deploys join inside their merge's step; checks and deploys have no number or map mark and aren't counted; a failed one gets a red tag, not the promised red row; shortening the page's code is dropped (0.3 seconds, and faults harder to trace); lists under 200 KB, not 150, load whole; home downloads the lists once a day, up to 1.4 MB; the wording changes listed in the two plans.
decision: "A for all 3". 1A: the newest two weeks first, older steps grey until checked. 2A: after 24 hours with nothing recorded. 3A: each pull request's last result and each failed check of main. S-036 (draft 6) and S-037 (draft 4) go live together. Until then the page goes on saying what it lacks, as L-0122 and L-0123 say. Still in force from the entries superseded here: S-027 J2's list version rule for every later change; Model-Lab's 5.5 seconds stays the limit; what L-0205 lists.
licenses_next: the two freezes; one test page on the owner's iPhone, before the build; the locked checks
options_considered: 1B all at once; 2B at the handover; 3B every run
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "A for all 3")
proposed_by: chief-of-staff
reversibility: reversible

## L-0229 — The owner's iPhone opens a packed file piece by piece, so S-037 is built as planned
date: 2026-12-26
type: reading
supersedes: []
spec: S-037
scope: P-005
expires: never
asked: S-037's one-minute try before the build: does the owner's iPhone hand over a packed file in pieces, or only when all of it has come?
decision: Yes. The owner's screenshot (3:07, Wi-Fi) says "Yes": in three tries of three the start could be read after piece 7 of 11, where piece 4 was the earliest possible; the older kind of packing gave it at piece 4 of 13. So the phone holds back about three pieces of 8 KB, and the packed list's start comes a little later than the plan's sums, which counted none. The build's first timing counts it. The gap found in AC3 is a matter of its own and still comes to the owner.
licenses_next: S-037's build, once AC3's words are settled
options_considered: the list unpacked for this phone (AC6), not needed
decided_by: chief-of-staff (L-0070), on the owner's screenshot
proposed_by: chief-of-staff
reversibility: reversible

## L-0230 — The owner approves the clearer list (S-035), names for reviews with no title, and six older tests for the gaps plan
date: 2026-12-26
type: ruling
supersedes: [L-0219]
scope: P-005
expires: never
asked: "Do you approve the clearer list with its six test file changes, is it A or B for untitled reviews, and may the six older test files change for the gaps plan?" Shown with pictures of the real list, today's beside the new one. Told with it: 14% longer at the owner's width, the limit 20%; milestones and sprints share one size; more than half of all steps have no card; one pull request can have several cards; long titles are cut; merges into main grow a little; three small mends. A: "Review of #632 by the reviewer" in place of "not recorded", the one exception to the rule for empty fields, so the weekly hand check stops counting it as an error and two more test files change. B: it goes on saying "not recorded".
decision: "Yes to all recommendations". The clearer list is approved as design C, S-035 draft 7, with its six test files. A for reviews with no title, with its two. For S-036, these older files change too: S-018/d2-t11.mjs, S-027/s027-count and s027-jumps, S-031/s031-screens, S-032/s032-wrong, S-034/s034-ready.
licenses_next: S-035's freeze, its locked checks and its build; S-036's locked checks whole
options_considered: B; leaving the six tests, which would send parts of S-036 back
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-26: "Yes to all recommendations")
proposed_by: chief-of-staff
reversibility: reversible

## L-0231 — S-035's cards follow the plan's four points as worded; its table counted a few rows too many
date: 2026-12-26
type: reading
spec: S-035
scope: P-005
expires: never
asked: The Check author's count of the rows in cards differs from the table in S-035. Which holds?
decision: The four points as worded. Over the same lists they put 1,653 rows in cards in Service-Desk, 353 in Model-Lab and 369 in the operating model; the table says 1,681, 360 and 388. The extra ones look like merges that are only a pull request's last commit, and reviews that name a merge as evidence, not as a link. What the owner was told, that more than half of all steps have no card, stays true. The frozen text is not changed.
licenses_next: J1's checks and the build by the same reading
options_considered: the table's wider count, which would put rows in cards whose own record names no pull request
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: check-author
reversibility: reversible

## L-0232 — The operating model has 384 rows in cards, not the 369 in L-0231
date: 2026-12-26
type: correction
spec: S-035
scope: P-005
expires: never
asked: The Builder counts 384 rows in cards in the operating model by the same words. Which figure is right?
decision: 384. The Chief of Staff counted the kept lists again: 15 "drafted" and "frozen" steps link by their own record to a pull request's merge, so the plan's fourth point puts them in cards. L-0231's other two figures (1,653 and 353) and its rule stand. The figure 369 and its guess about reviews were taken from one helper's count without checking it.
licenses_next: J1's checks counted by the same words
options_considered: none
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: builder
reversibility: reversible

## L-0233 — The 15 rows L-0232 speaks of are reviews, not "drafted" and "frozen" steps
date: 2026-12-26
type: correction
spec: S-035
scope: P-005
expires: never
asked: Which 15 rows did the first count of the operating model leave out?
decision: Reviews filed under a pull request's number whose source is GitHub's page of the file, not the bare path. They belong in cards by the plan's second point. The figure 384 stands, and so does the rule; L-0232 gave the wrong rows and the wrong point for them.
licenses_next: J1's checks read both forms as filed under that number
options_considered: none
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: check-author
reversibility: reversible

## L-0234 — Steps lose their grey early by the job's own record (S-038), after the gaps plan
date: 2026-12-27
type: ruling
supersedes: []
spec: S-037
scope: P-005
expires: never
asked: "Should steps lose their grey early by A, the job's own record in a new short plan after the gaps plan, or B, the hand-written rule now?" Told with it: A needs a round of its own, four more merges and one more preview deploy; until it is live all the grey goes at once, about 45 seconds on a weak signal, passing 60 around the end of January, and the owner is told before that; nobody has tried A, and if its trials fail B or all at once can still be chosen; the finished plan comes for approval before anything is built.
decision: "Go with your reccomendation", which was A. The job notes what each step was built from, and the page uses those notes, in S-038. L-0228's 1A stands, but goes live with S-038 and no longer with S-036. S-037 stays frozen as it is; these of its lines wait for S-038: AC2, AC3, AC4 and J2 whole; AC1's 15 and 30 seconds and its 9 in 10; AC5's names and count of steps put right; AC6's one more request; J1's cut in two and its sixth file. The rest of S-037 goes live with S-036: the packed list, its head, all confirmed within 20 and 60 seconds, the sign and the weekly comparison. S-036's one timing leaves out the limits for the newest steps until S-038.
licenses_next: S-038's plan review and its question to the owner; S-037's locked checks cut to what stays
options_considered: B, the hand-written rule of S-037's trial, now
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Go with your reccomendation")
proposed_by: chief-of-staff
reversibility: reversible

## L-0235 — Two of S-037's files wait for S-038, not one, and so do the changed words that rest on the early grey
date: 2026-12-27
type: correction
spec: S-037
scope: P-005
expires: never
asked: Does L-0234's list of the lines of S-037 that wait for S-038 agree with S-037's own text?
decision: Not in one place, and it left two things unsaid. L-0234 says "its sixth file"; two files wait, the new records plain and packed, so the set that goes live with S-036 has four: the list and the records, each plain and packed. In S-037's table of changed words, those that rest on the early grey wait too: specs/S-037.md:88, :89, :90, :92, :93 and :95, and :87 but for its promise at 80 seconds. The sign that stays, at 6.5 MB, counts all the records, as they are one file, so it comes sooner than S-037 reckoned. The owner's answer is untouched.
licenses_next: S-037's locked checks and build read the set as four files
options_considered: none
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: definer
reversibility: reversible

## L-0236 — The clearer list keeps its right edge clear of the "Needs you" bar
date: 2026-12-27
type: ruling
supersedes: []
spec: S-035
scope: P-005
expires: never
extends_scope: docs/design/requests/2026-12-27-needs-you-bar-room.png
asked: "Is it A (make room for the bar) or B (leave it as planned), and may the older test file tests/acceptance/S-020/s020-ledger.test.mjs gain its three lines?" Shown with a picture of both (docs/design/requests/2026-12-27-needs-you-bar-room.png). Told with it: the bar covers the end of the time and of "Show all of it" on the row being read, and the approved mockup didn't show the bar; Service-Desk's list is 11.2% longer than today's at the owner's width instead of 11.1%, 2.3% at 390 instead of 0.9%, 12.2% at 320 instead of 4.3%, and at most 15% in the other two projects; the room is always there, bar or no bar.
decision: "A". The time, the pull request's number and "Show all of it" stand 24 px in from the row's right edge at every width, whether or not anything waits. This adds to S-035 AC1 and AC3, which put them at the right edge; the 20% limit stands. The answer names no choice for the test file, so that stays open and is asked again.
licenses_next: the room is committed to S-035's build, with a check of its own
options_considered: B, as planned, with the bar over the ends of those lines
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A")
proposed_by: design-reviewer
reversibility: reversible

## L-0237 — Five finished approvals in one, to make room in the digest
date: 2026-12-27
type: ruling
supersedes: [L-0168, L-0172, L-0180, L-0183, L-0211]
scope: P-005
expires: never
asked: digest/p-005.md is at 1,576 of its 1,600 words. Consolidate finished entries, changing no decision.
decision: S-030 to S-034 stay frozen as approved; their work is on main, and the owner's words stand in the entries. Still in force: "No AI session at work" with the last one named under it, S-028 AC8's Lighter glass, and S-027's 60 seconds as the limit until the owner changes it.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the five entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0238 — One more older test file changes with the clearer list (S-035): S-020's list of lines that may differ
date: 2026-12-27
type: ruling
supersedes: []
spec: S-035
scope: P-005
expires: never
asked: "May the older test file tests/acceptance/S-020/s020-ledger.test.mjs gain its three lines?" It compares copies of older tests line by line and lists the lines allowed to differ. S-035 already changes s020-d2-j17-not-recorded, one of those copies, so lines 126, 138 and 157 join that list. Without them the check fails.
decision: "Yes". Line 81's list gains those three lines for d2-j17's copy, and nothing else in the file changes. Any other locked test S-035 does not name still comes to the owner.
licenses_next: that change with S-035's locked tests
options_considered: no, which would leave the check red
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes")
proposed_by: check-author
reversibility: reversible

## L-0239 — L-0236's 24 px are counted from where the words ended before, not from the row's box
date: 2026-12-27
type: reading
spec: S-035
scope: P-005
expires: never
asked: L-0236 says "24 px in from the row's right edge". Which edge, as 24 px from the row's own box would leave 4 px under the bar's touch area?
decision: The edge where the row's words end. The picture the owner chose from moves the time from 418 to 394 px on a screen of 440: 24 px in from where it ended before, 30 px in from the row's box, 2 px clear of the bar's touch area. The words "row's right edge" were loose; the owner's answer and the picture stand.
licenses_next: S-035's locked check for the room
options_considered: 24 px from the row's box, which no build could meet without lying under the bar
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: check-author
reversibility: reversible

## L-0240 — The owner approves the fix of two faults of today's page (S-039)
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Do you approve the plan to fix these two faults on the timeline page, A or B?" A: a page opened from a ready-made list greys briefly each time the project changes, until the new steps are in, and on a slow or lost connection it stays grey longer and says why; the blue mark on the row being read no longer goes out by itself; $0, and one verdict, merge and preview deploy, shared with the gaps plan if the timing works out. B: both faults stay.
decision: "Yes I do", which is A. S-039 (draft 2, its last wording 6a26cb3a) may be frozen and built after S-035, on its code. It changes no approved word: both faults go against lines already approved.
licenses_next: S-039's freeze, its locked checks and its build
options_considered: B, leaving both faults
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes I do")
proposed_by: chief-of-staff
reversibility: reversible

## L-0241 — The owner lets 24 mislabelled saves stand as exceptions, and a remark leaves three plan headers
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Do you approve (1) listing those 24 saves as exceptions in Service-Desk's rules and removing the remark from the headers of the locked plans S-036, S-037 and S-039", the first of four questions. The Chief of Staff's mistakes in record-keeping, which turn a check of #635 red: two saves by the orchestrator changed the status page, which is the Chief of Staff's; 22 saves of plan drafts lack the line naming their plan, four of them of S-038 and not in #635; and three locked plans carry a remark behind their milestone, where only its name may stand. A: list the 24 as exceptions and take the remark out. B: rewrite the history. C: merge with that check red.
decision: "A to all of them", which is A here. The 24 commits are listed by their full names in governance/SURFACES.md; the `milestones:` line of S-036, S-037 and S-039 reads "M7". No other word of the three plans changes.
licenses_next: the mend of #635, and its verdict
options_considered: B, rewriting the history; C, merging with the check red
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A to all of them")
proposed_by: chief-of-staff
reversibility: reversible

## L-0242 — The owner approves the steps losing their grey early by the job's own record (S-038), with its two changed limits
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Do you approve ... (2) the second round's plan, S-038, with its two changed limits", the second of four questions. A: approve it with the two changed limits. B: approve it but keep the limit of 3 in 30, which needs a new trial. C: drop it.
decision: "A to all of them", which is A here. S-038 (draft 6, its last wording fba64546) may be frozen and built after S-036 and S-037, on their code, once its first steps are done.
licenses_next: S-038's freeze, its first steps, its locked checks and its build
options_considered: B, keeping 3 in 30 with a new trial; C, dropping it
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A to all of them")
proposed_by: chief-of-staff
reversibility: reversible

## L-0243 — The owner lets one read-only counting job run once in Service-Desk, from the working branch
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: 2027-01-31
asked: "Do you approve ... (3) running the one-time, read-only counting job in Service-Desk from my working branch", the third of four questions. It reads the project's checks, deploys and pull requests, prints counts and error codes only, can't change anything, costs $0 and is taken away after. A: run it. B: wait until the gaps plan goes live.
decision: "A to all of them", which is A here: one run, in Service-Desk alone. It ran on 27 December 2026 (run 52108041128) and stopped after 9 of its 40 requests: GitHub answered 502 twice to one large question, for the jobs of fifty runs at once. The rest was not read. A second run needs the owner's word.
licenses_next: that one run
options_considered: B, finding out when the gaps plan goes live
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A to all of them")
proposed_by: chief-of-staff
reversibility: reversible

## L-0244 — The owner lets eight older test files change for the gaps plan and the shorter grey
date: 2026-12-27
type: ruling
supersedes: []
spec: S-036
scope: P-005
expires: never
extends_scope: tests/acceptance/S-018/d2-j15-at-work.test.mjs, tests/acceptance/S-018/d2-j17-not-recorded.test.mjs, tests/acceptance/S-018/d2-t11.mjs, tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs, tests/acceptance/S-027/s027-count.test.mjs, tests/acceptance/S-027/s027-job.test.mjs, tests/acceptance/S-027/s027-jumps.test.mjs, tests/acceptance/S-027/s027-pulls.test.mjs, tests/acceptance/S-030/s030-lanes.test.mjs, tests/acceptance/S-031/s031-screens.test.mjs, tests/acceptance/S-032/s032-file.mjs, tests/acceptance/S-032/s032-ninety.test.mjs, tests/acceptance/S-032/s032-samples.mjs, tests/acceptance/S-032/s032-wrong.test.mjs, tests/acceptance/S-034/README.md, tests/acceptance/S-034/s034-ready.test.mjs
asked: "Do you approve ... (4) changing those eight older test files as described", the fourth of four questions. Told with it: they expect four list files, with the size warning at 6.5 MB; allow for the list being packed too; count a step without a number as its own row; compare step numbers on a phone that has the ready-made list; and wait until the page's change is noted before reading the 90 seconds, whose limit stays. B: leave them.
decision: "A to all of them", which is A here. For S-036: S-030/s030-lanes, S-032/s032-file, s032-samples and s032-ninety. For S-037: S-033/s033d-maker, s033d-weekly, s033d-page and s033d-zlib.mjs. The further mend of S-018/d2-t11 stands under L-0230, which names that file.
licenses_next: the locked checks of S-036 and S-037 whole
options_considered: B, leaving them
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A to all of them")
proposed_by: chief-of-staff
reversibility: reversible

## L-0245 — S-037's older test files join its areas
date: 2026-12-27
type: reading
supersedes: []
spec: S-037
scope: P-005
expires: never
extends_scope: tests/acceptance/S-027/s027-job.test.mjs, tests/acceptance/S-032/s032-head.test.mjs, tests/acceptance/S-032/s032-samples.mjs, tests/acceptance/S-033/s033d-job.test.mjs, tests/acceptance/S-033/s033d-maker.test.mjs, tests/acceptance/S-033/s033d-page.test.mjs, tests/acceptance/S-033/s033d-weekly.test.mjs, tests/acceptance/S-033/s033d-zlib.mjs
asked: S-037's "Areas touched" names only its own test folder, though the plan and the owner's words let older test files change with it.
decision: The files named above join S-037's areas. Each is named in S-037's frozen text (L-0228) or in L-0244. L-0244's own list does the same for S-036, with the files L-0228, L-0230 and L-0244 name. No criterion changes.
licenses_next: the locked checks of S-037
options_considered: none that keep the scope check true
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: chief-of-staff
reversibility: reversible

## L-0246 — Consolidation: three widened areas whose work is on main
date: 2026-12-27
type: ruling
supersedes: [L-0150, L-0177, L-0178]
scope: P-005
expires: never
asked: The rulings page of P-005 passed its 1,600 words. Which entries are finished business?
decision: The three entries' work is on main, and the words in them stand. V9's sample script stays owed (L-0152).
licenses_next: room for the next rulings
options_considered: a longer page
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: chief-of-staff
reversibility: reversible

## L-0247 — #635 is merged with the locked-plan check red this once, and the counting job may run three more times
date: 2026-12-27
type: ruling
supersedes: [L-0243]
scope: P-005
expires: 2027-01-31
asked: "Do you approve (1) merging #635 with the locked-plan check red this once, and (2) up to three more runs of the read-only counting job in Service-Desk from my working branch?" 1: taking the remark out of three locked plans' headers (L-0241) turns `spec_check frozen` red, which lets no word of a locked plan change; the Chief of Staff's trial run had left that check out, so the first question was incomplete. A: merge with that one check red. B: rewrite the unmerged history. 2: GitHub answered 502 to one large question (L-0243). A: up to three more runs, Service-Desk alone, read-only, counts and error codes, $0, taken away after. B: none.
decision: "A for both". #635 may be merged while `spec_check frozen` is red for S-036, S-037 and S-039 and nothing else is. No later pull request may. The job may run up to three more times, on the terms of L-0243.
licenses_next: #635's verdict and merge; the counting runs
options_considered: B for either
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "A for both")
proposed_by: chief-of-staff
reversibility: reversible

## L-0248 — How "once for each push" reads in two narrow cases of S-039
date: 2026-12-27
type: reading
supersedes: []
spec: S-039
scope: P-005
expires: never
asked: The Check author and the Reviewer found two cases in which S-039 AC1's points pull apart. 1: the read of the branches, every 5 minutes, finds main moved before the minute's check of main does. 2: a branch already merged is deleted, and nothing the list is built from changes.
decision: 1: "the grey comes once and goes once" holds. The page greys once for that push, at the check of main at the latest, about a minute later; never twice and never not at all. Any push stays unseen for up to a minute, so nothing gets worse. 2: "nothing new, no grey" holds: the page may build its list again but doesn't grey when nothing in it changed. No criterion changes.
licenses_next: S-039's last mend and its joining with S-036
options_considered: 1: a grey at the branch read and another at main's; 2: a grey for every change of a branch
decided_by: chief-of-staff, session session_01QBwHGHzHFPtpDwprjqJr9A
proposed_by: reviewer
reversibility: reversible

## L-0249 — The "Needs you" side bar leaves the home page, and home only
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: never
asked: The owner asked whether the side bar and the Needs you tab do the same, with a screenshot of home in which the bar covers the arrow on Model-Lab's card. Told: both show the same list of what waits; the bar opens it as a panel over the page, the tab as a page; the tab's own lists (sent, kicked back, answered) come with M8; home also has its line, "6 things need you, in 2 projects.", which opens the same panel. "Do you want the side bar removed from the home page only (A)?" A: from home only; the line and the tab stay there, the bar stays elsewhere. B: leave all as it is until M8. C: remove the tab until M8.
decision: "Yes, remove the side bar from home only". This changes S-028 AC2 and AC3 for home alone. It gets a short plan with its own checks, for $0, and goes live with the two fixes of S-039 if the timing allows.
licenses_next: a short plan (S-040), its locked checks and its build
options_considered: B, leaving all until M8; C, removing the tab until M8
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes, remove the side bar from home only")
proposed_by: chief-of-staff
reversibility: reversible

## L-0250 — Two finished approvals of the clearer list in one, to make room in the digest
date: 2026-12-27
type: ruling
supersedes: [L-0236, L-0238]
scope: P-005
expires: never
asked: digest/p-005.md passed its 1,600 words with L-0249. Consolidate finished entries, changing no decision.
decision: S-035 is on main (#635), and the owner's words stand in both entries. Still in force: the list's right edge stays 24 px clear of the "Needs you" bar at every width.
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the two entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0251 — S-040 is approved; what is planned next follows Now directly; proposals for a third button
date: 2026-12-27
type: ruling
supersedes: [L-0249]
scope: P-005
expires: never
asked: "Do you approve (1) the plan to remove the side bar from home, with only the number changing when something new needs you, and with eight older test files changed to match, and (2) a short plan that moves the icons to the end of a project's page, so what's planned next follows "Now" directly?" Told with 1: the list is then not always one tap away on home, and a new step is easier to miss. Told with 2: a picture of Service-Desk as it opens, where the plan starts only behind the bottom buttons; an icon's name takes more scrolling to find; a picture comes before anything is built.
decision: "Yes, I would also like proposals for a 3rd button to be added. In my head it would be some sort of visual workspace. I'm not quite sure. I'm imagining maybe a visual brainstorming sandbox?" So yes to both. S-040 (draft 2, 58db0ffc) may be frozen and built; L-0249's words stand in it: the side bar leaves home, and home only. A short plan, with a picture, moves the icons and their names. The third button is an idea to bring proposals for; nothing of it is approved.
licenses_next: S-040's freeze, checks and build; the short plan for the icons; proposals with pictures for a third button
options_considered: 1: the bar back on home for 3 seconds; 2: leaving the icons under Now
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes, I would also like proposals for a 3rd button to be added.")
proposed_by: chief-of-staff; the third button by the owner
reversibility: reversible

## L-0252 — The third button's sandbox may become a project of its own; the options stay open
date: 2026-12-27
type: reading
supersedes: []
scope: P-005
expires: never
asked: After the Chief of Staff named three directions to be drawn for the third button (A: mark up the desk; B: an idea board; C: a plan table; L-0251), the owner added a thought.
decision: "I almost see the sandbox as being a project or sub project in and of itself? I'm not sure let's just keep options open." So nothing is chosen: neither what the third button is, nor whether it is part of the desk, a sub-project or a project of its own. The proposals show those ways beside the three directions, and nothing is planned or built until the owner chooses.
licenses_next: the proposals with pictures, and no more
options_considered: none closed
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27; words above)
proposed_by: owner
reversibility: reversible

## L-0253 — The sandbox opens from a third button, may be its own repository agents work in, and gets a fourth area, mechanics
date: 2026-12-27
type: ruling
supersedes: [L-0252]
scope: P-005
expires: never
asked: The page of drawings with three areas (A Markup, B Ideas, C Arrange) and three places the sandbox could live, and the question "Would you like me to have a short plan written for that plain trial board page, for you to approve before anything is built?"
decision: "My red arrows are just simple markup on screenshots, nothing integrated which is what I would love. So I LOVE the design. I want you to mock up a 4th area - something like mechanics? A visual markup of how things work. Inputs outputs, expectations, etc...I understand this will overlap with some other spaces but it's a key aspect of how I work. And the clarification is that the "sandbox" should be accessed as a 3rd button but it can exist as its own project or repo. So things can be interactively worked and pulled by agents". So: the drawn design is liked; markup is wanted built in, not as loose screenshots; a fourth area is drawn next; the sandbox is reached by a third button and may be a project or repository of its own, whose content the owner and agents both work on. The question about the trial page was not answered, so no plan for it is written on this entry. Nothing is approved to build, and no repository, key or spend either: how the owner's work gets written there is a separate choice for the owner, since the desk only reads (L-0251's proposals).
licenses_next: a mock-up of the fourth area; a proposal of how the sandbox and agents share the work
options_considered: a button in the desk alone, with everything kept on the phone, falls short of "worked and pulled by agents"
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27; words above)
proposed_by: owner
reversibility: reversible

## L-0254 — Two consolidations in one, to make room in the digest
date: 2026-12-27
type: ruling
supersedes: [L-0246, L-0250]
scope: P-005
expires: never
asked: digest/p-005.md passed its 1,600 words with L-0253. Join the two consolidation entries, changing no decision.
decision: Both entries' work is on main. Still in force: the list's right edge stays 24 px clear of the "Needs you" bar at every width; V9's sample script stays owed (L-0152).
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed)
proposed_by: chief-of-staff
reversibility: reversible

## L-0255 — A project's page opens as version 2; a sandbox proposal, Mechanics first; three older test files change
date: 2026-12-27
type: ruling
supersedes: []
spec: S-036
scope: P-005
expires: never
extends_scope: tests/acceptance/S-027/s027-unfinished.test.mjs, tests/acceptance/S-032/s032-world.mjs, tests/acceptance/S-032/s032-older.test.mjs
asked: "Do you approve (1) version 2 for how a project's page opens, (2) having me write the sandbox proposal, and (3) changing those three older test files to match the gaps plan?" Shown with 1: pictures of Service-Desk as it opens today, with the icons moved, and with the plan's opening also cut to "What's planned from here, in your order.", the sentence about estimates moving below the plan. Told with 2: a project of its own, opened from the third button, starting with Mechanics, covering the first small piece, how the owner and agents share boards, and the saving choice; no repository, key or code until the owner approves it. Told with 3, one sentence each: home may now ask for a project's list once; the test looks only at the project it tests; the older kind of list stands beside the new one.
decision: "Yes to all, start with Mechanics". S-041 may be frozen as version 2 once its plan review passes. The proposal is written, and nothing of the sandbox is created or built on this yes. The three files change as in fc12c754, d3c4a3fd and 0bc14035.
licenses_next: S-041's review, freeze, checks and build; the sandbox proposal; S-036's three older test files
options_considered: the icons moved with the plan's opening left whole (version 1)
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes to all, start with Mechanics")
proposed_by: chief-of-staff
reversibility: reversible

## L-0256 — Three finished entries in one, to make room in the digest
date: 2026-12-27
type: ruling
supersedes: [L-0148, L-0153, L-0254]
scope: P-005
expires: never
asked: digest/p-005.md passed its 1,600 words with L-0255. Join three entries whose work is on main, changing no decision.
decision: Still in force: a greyed list tries a failed read of pull requests again after one minute, there only; desk_config_check.py refuses any link under src/; the list's right edge stays 24 px clear of the "Needs you" bar at every width; V9's sample script stays owed (L-0152).
licenses_next: none
options_considered: raising the pack's word limit
decided_by: orchestrator (consolidation only, no decision changed; the rulings are those of the three entries)
proposed_by: chief-of-staff
reversibility: reversible

## L-0257 — The sandbox is a project of its own in a private repository; its questions and brief start in a separate session
date: 2026-12-27
type: ruling
supersedes: []
scope: P-005
expires: never
asked: "Do you approve (1) looking into the sandbox on the proposal's terms, (2) creating a new private repository named "Sandbox" for it, and (3) starting its questions and brief now in a separate session?" The proposal is portfolio ideas/PROPOSAL-sandbox.md, 544c80b. Told with it: a yes doesn't approve building; the owner answers a few questions, then rules on a brief, on the plan and on going live, and may stop at each; the build waits until the gaps plan is live.
decision: "Yes to all three, create the private Sandbox repo". No key that can write, no change to the desk's read key and no build is approved. The third button on the desk comes with a small desk plan of its own, after S-036 is live.
licenses_next: the private repository; its kick-off, then its Discovery in a session of its own
options_considered: a folder in the portfolio
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27; words above)
proposed_by: chief-of-staff
reversibility: reversible

## L-0258 — S-040's checks may change the eight older test files the owner approved in L-0251
date: 2026-12-27
type: reading
supersedes: []
spec: S-040
scope: P-005
expires: never
extends_scope: tests/acceptance/S-028/s028-lib.mjs, tests/acceptance/S-028/s028-bar.test.mjs, tests/acceptance/S-028/s028-panel.test.mjs, tests/acceptance/S-028/s028-count.test.mjs, tests/acceptance/S-028/s028-glass.test.mjs, tests/acceptance/S-028/s028-home.test.mjs, tests/acceptance/S-028/s028-cards.test.mjs, tests/acceptance/S-034/s034-phone.test.mjs
asked: The check that a plan is locked before an entry reports on it (spec_check predates) refuses L-0251, since the owner's yes came before the lock, as it must. Which entry carries the areas?
decision: This one, made after S-040 was frozen (a33d9acc). The eight files are those the owner approved in L-0251, no more. L-0251 loses its two header lines for the plan and the areas; it isn't on main yet, and no word of the owner's or of the decision changes.
licenses_next: S-040's locked checks
options_considered: none
decided_by: orchestrator (a record put right; the ruling is L-0251's)
proposed_by: chief-of-staff
reversibility: reversible

## L-0259 — #636 is merged: a push greys an open page once, and home has no side bar
date: 2026-12-27
type: reading
supersedes: []
scope: P-005
expires: never
asked: "Will you give your verdict on #636 and merge it into main?" Told with it: both reviews passed; what falls short; two older tests are red on main too (s033d-steady, 263 s here and 276 s on main against 240; s027-set, which comes and goes on a busy machine); preview only, never production.
decision: "Verdict applied and merged". Verdict PASS on 2e010e84, merged as 8a94ebbd at 17:34 UTC. S-039 and S-040 are on main. The deploy of the preview waits for the owner's own approval.
licenses_next: the preview deploy, by the owner; then the gaps plan, S-036 with S-037
options_considered: none
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27; words above)
proposed_by: chief-of-staff
reversibility: reversible

## L-0260 — The gaps plan's pull request also changes the list job's file and the desk's operating notes
date: 2026-12-27
type: reading
supersedes: []
spec: S-036
scope: P-005
expires: never
extends_scope: .github/workflows/desk-ready-list.yml, docs/handover/desk-operations.md
asked: The scope check refuses two files that S-036's areas don't list as the Builder's: the job that makes the ready-made list, and the operating notes. Do they belong to the plan?
decision: Yes. S-036 names the job's file as "outside the Builder's lane" and as one to put to the owner (specs/S-036.md:179), and what it asks of the job can't be done without it. The notes say how the new small file is made, read and cleared. Nothing of the job runs before the owner's verdict on that pull request.
licenses_next: the gaps plan's pull request
options_considered: none
decided_by: orchestrator (the plan's own words; the owner decides on the job's file with the verdict)
proposed_by: chief-of-staff
reversibility: reversible

## L-0261 — The words for checks that aren't read; a phone without a ready-made list; one more older test file for the gaps plan
date: 2026-12-27
type: ruling
supersedes: [L-0240]
spec: S-036
scope: P-005
expires: never
extends_scope: tests/acceptance/S-035/s035-cards.test.mjs
asked: "Do you approve (1) the three lines of text for checks that aren't read or recorded, (2) leaving some steps out on a phone without a ready-made list, and (3) changing the older card test so that one row may differ?" The texts: "Checks and deploys aren't read yet."; "The checks of 20 pull requests aren't read yet. Their rows don't say so."; "No checks are recorded for it, as read at 18 Dec, 11:56 am." Told with 2: such a phone sees only the newest commit of each branch, so it can miss "A spec is frozen" or date it late, and can miss pull requests closed without a merge in the operating model; showing all takes 58 more requests to GitHub for Service-Desk alone. Told with 3: the test still counts a session as at work after 24 quiet hours, and the plan says it isn't; only that one row may differ, and only when the records hold no session within 24 hours.
decision: "Yes to all". The three texts stand. The full steps come back with the next ready-made list. The test changes as in 7e08583f. S-039 is done and on main (#636), so L-0240 is closed here; its words stand in it.
licenses_next: the gaps plan's pull request
options_considered: 2: reading every branch too, which makes that opening slower
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes to all")
proposed_by: chief-of-staff
reversibility: reversible

## L-0262 — Three more older tests change: the request count, the keyboard's order and the jump's wait
date: 2026-12-27
type: ruling
supersedes: [L-0251]
spec: S-036
scope: P-005
expires: never
extends_scope: tests/acceptance/S-025/s025-git.mjs, tests/acceptance/S-025/s025-reads.test.mjs, tests/acceptance/S-027/s027-jumps-lib.mjs
asked: "do you approve changing the three older tests: (1) requests, (2) keyboard and (3) jump?" Told with 1: the timeline now shows each library fact as a step, and the test counts those files too; the limit for each file stays the same, one request too many still fails, and Service-Desk's first opening without a list asks for 5,080 requests instead of 4,622. Told with 2: the "What the words mean" link comes last, because the icons move to the page's end; all other stops stay. Told with 3: the test waits for the list, up to 60 seconds instead of 20, before it judges where a tap landed; the wrong row, or none, still fails.
decision: "Yes". 1 changes as in b8a41aed and 3 as in acb5578c, with the gaps plan. 2 changes as in 419d51b3 (tests/acceptance/S-035/s035-look.test.mjs), with S-041. S-040 is done and on main (#636), so L-0251 is closed here; its words stand in it, S-041's approval in L-0255 and the third button's in L-0253.
licenses_next: the gaps plan's pull request; S-041's after it
options_considered: 1: leaving the library facts out on a phone without a ready-made list
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes")
proposed_by: chief-of-staff
reversibility: reversible

## L-0263 — The processor chart is read on the new preview, not before the other two projects' list jobs
date: 2026-12-27
type: ruling
supersedes: [L-0192]
scope: P-005
expires: never
asked: "do you approve moving the processor chart reading to right after the new preview is deployed, so that Model-Lab's and Personal-Org-Operating-Model's list jobs can merge before it?" Told with it: the server passes the lists on without opening them, so a reading now says little about these two merges; the new desk makes more calls, so there the chart tells something; the stop stays.
decision: "Yes I approve". Both list jobs may go to the owner after the gaps plan's merge, before the preview deploy. The owner's chart is read right after that deploy. Still in force from L-0192: an occasional call over 10 ms is accepted; calls that go over regularly, or one that Cloudflare refuses, are a stop; the desk's other calls over 10 ms are settled before anything goes live (L-0157); the plain map's recording is owed; L-0188's measured times and dates.
licenses_next: the three list job merges after the gaps plan's; then the preview deploy; then the chart
options_considered: the reading first, with both merges and the deploy waiting for it
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-27: "Yes I approve")
proposed_by: chief-of-staff
reversibility: reversible

## L-0264 — The owner accepts Model-Lab's first rows at 6.0 seconds on a weak signal for the gaps plan's build
date: 2026-12-28
type: ruling
supersedes: [L-0203, L-0241]
spec: S-036
scope: P-005
expires: never
asked: "do you approve A, accepting Model-Lab's first rows at 6.0 seconds on a weak signal for this build only?" S-036 AC8 and S-037 AC1 allow 5.5, and AC8 lets nothing go to the owner for merging while a row misses. Told with it: today's desk takes 5.6 and misses too; at most 0.7 seconds is the test tool's own; every other row is within its limit, three of them narrowly; Service-Desk gets a little slower but for its whole list on a weak signal, 2.2 seconds sooner; the measuring tool was changed after the first times missed, with both sets shown; the grey is no shorter until S-038. A: accept it for this build; the limit stays 5.5; the owner checks Model-Lab on the iPhone after the preview is deployed. B: change the desk's code first.
decision: "Yes a is approved". The gaps plan's pull request may go to the owner and be merged with this row at 6.0. The limit stays 5.5 seconds for every later build. From L-0203: its own acceptance was for S-032's build alone, and its test change is made. L-0241 is done: its 24 saves stand by name in governance/SURFACES.md.
licenses_next: the gaps plan's pull request put to the owner; the look at Model-Lab on the iPhone after the preview's deploy
options_considered: unpack the list before the desk's code is in, which a real phone would hardly notice
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Yes a is approved")
proposed_by: chief-of-staff
reversibility: reversible

## L-0265 — The gaps plan is merged; its preview deploy waits for the three list jobs
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: Did the owner accept and merge the gaps plan (#637, S-036 with S-037)?
decision: Yes: "637 verdict applied and merged". The owner's file says "Verdict: PASS", and #637 was merged at 02:47 UTC as ff28a3ef. The preview deploy isn't approved yet, as asked. First each project's list job moves to that commit, in three small pull requests: this project's own, Model-Lab #130 and Personal-Org-Operating-Model #75. When the new lists stand in all three, the owner approves the preview deploy, then reads the processor chart (L-0263) and looks at Model-Lab on the iPhone (L-0264).
licenses_next: the three list job merges
options_considered: none; a reading
decided_by: owner (reviews/637/owner.md; typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28)
proposed_by: chief-of-staff
reversibility: reversible

## L-0266 — A script's scroll can no longer be held in place; the mend lands with S-041
date: 2026-12-28
type: reading
supersedes: []
spec: S-027
scope: P-005
expires: never
extends_scope: src/joined.json
asked: What made s028-home red about once in 35 runs, and where does its mend go?
decision: A fault from 23 December (2e632f2a). When the page's height changed while a script scrolled it, the desk took the scroll for the row having moved and pushed back, again and again. With real touch events in Chromium it never happened, in 30 runs; an iPhone wasn't tried. The mend (a964f8ca) is one condition in src/public/timeline.js: while a scroll runs, the row is held only where the page stands as last seen. S-027 AC2 stands. It lands in S-041's pull request, to spare the owner a merge. src/joined.json is the sync's own fingerprint of the page's joined files, so it changes with them. One case is given up: a height change in the same moment as a scroll not yet told to the page is not made up.
licenses_next: S-041's pull request, with the mend named in its text
options_considered: a pull request of its own
decided_by: chief-of-staff
proposed_by: chief-of-staff
reversibility: reversible

## L-0267 — The three list jobs are merged and the new lists stand; the preview was already deployed
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: Are the three list job pull requests merged, and do the new lists stand in all three projects?
decision: Yes to both. The owner wrote "638, 130 and 75 verdicts applied and merged"; each owner's file says "Verdict: PASS". The merges are bec05564 (Service-Desk), f5a43069 (Model-Lab) and fbd32683 (Personal-Org-Operating-Model), 12:06 to 12:07 UTC. Each project's first run after its merge was green, and at 12:11 UTC the smaller list and the small file of checks and deploys stood in all three. One correction to L-0265: the preview deploy did not wait. The owner approved it at 02:55 UTC, so for about nine hours the new desk ran without its new lists. Production was not touched.
licenses_next: the owner's look at the preview, with the processor chart (L-0263) and Model-Lab on the iPhone (L-0264); then S-041's pull request
options_considered: none; a reading
decided_by: owner (reviews/638/owner.md; typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28)
proposed_by: chief-of-staff
reversibility: reversible

## L-0268 — The new preview's processor chart: most calls are within 10 ms, the slowest are not, and refusals aren't shown
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: Does the owner's chart after the preview deploy (L-0263) show calls going over 10 ms regularly, or one that Cloudflare refused?
decision: Not settled yet. The owner's screenshot (6:27 their time) shows two moments, read off the lines because the figures above them are cut off. First: half the calls took about 4.3 ms or less, three in four about 9.8, the slowest about 52. Second: 3.1, 4.0 and 34. Cloudflare writes "ms" over figures that are thousandths of one (L-0191's reading). So at least three in four are within 10 at both moments, and the second is lower than the first. On 24 December the slowest was 12 to 21 on short ranges and about 100 over a day. The chart mixes all the desk's calls and can't say how many of the last quarter go over, or which. The picture doesn't show whether any was refused. The stop is unchanged; nothing goes to production before the slow calls are settled (L-0157, L-0263).
licenses_next: the top of the same page, with its errors, from the owner; a measuring of which calls cost most, by an agent
options_considered: calling it passed on this picture alone
decided_by: chief-of-staff
proposed_by: chief-of-staff
reversibility: reversible

## L-0269 — Some of the desk's calls go over 10 ms regularly, so production waits for a mend
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: Which calls are behind the slow end of the owner's chart (L-0268), and do they go over regularly?
decision: Yes, regularly, measured on our own machine and not Cloudflare's. Service-Desk's board check, made at every opening, takes about 15 ms warm and 22 cold. Calls that read Service-Desk's biggest plans take 27 to 51 warm, on a phone's first few openings. An opening makes one to three calls over 10 ms among 11 to 27. The ready-made lists cost about 0.5. The main causes are that the server writes each answer twice, and that Service-Desk's whole file list (1.9 MB) is asked for at every opening. This meets L-0263's stop: nothing goes to production until it is mended. The preview goes on meanwhile. Not known: whether Cloudflare refuses any call.
licenses_next: a drafted plan for the mend, its freeze and place in the order the owner's; the errors from the same Cloudflare page
options_considered: Cloudflare's paid plan, which allows more time a call but costs money each month
decided_by: chief-of-staff
proposed_by: builder
reversibility: reversible

## L-0270 — Cloudflare refused none of the preview's calls that morning
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: Did Cloudflare refuse any of the new preview's calls (left open in L-0268 and L-0269)?
decision: None in the range shown. The owner's two screenshots (6:55 their time) show 47 calls that succeeded, 0 errors and 0 over the processor limit, though the slowest call took 52.0 ms. Over the whole range half took 5.0 ms or less and three in four 5.3 or less. A later moment, the last on the chart, has every line near 5 ms. So the slow calls are let through today; that isn't a promise, since Cloudflare says it stops a server that goes over consistently (L-0191). L-0269 stands: production waits for the mend. The preview goes on.
licenses_next: the mend's plan, S-047, to the owner after the Critic's reading
options_considered: none; a reading
decided_by: chief-of-staff
proposed_by: chief-of-staff
reversibility: reversible

## L-0271 — The owner likes the new preview and asks for two things: a mark on the map for the step being read, and milestones that fold
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: How does the new preview look (ff28a3ef, with the new lists in place)?
decision: "Preview looks great by the way, I think the only thing I would like to see is some visual indicator of what step on the branch timeline we are hovering over for past events - if possible? Additionally the ability to collapse milestones etc would be great." Read as two wishes. (1) On the branch map, mark the very step at the pointer while scrolling the past; today a pale blue window shows only the stretch of steps in view. (2) In the list, fold a milestone, and what stands at its level, to one line and open it again. Pictures come to the owner before any plan is frozen or built. The words don't speak of Model-Lab's speed on the iPhone, so L-0264's look stays open. Nor do they answer the open questions.
licenses_next: pictures of both, for the owner's choice; then a plan and its place in the order
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28)
proposed_by: owner
reversibility: reversible

## L-0272 — #639 is merged; the slow calls get the small mend first; one sentence goes and one older test is repaired
date: 2026-12-28
type: ruling
supersedes: [L-0230]
spec: S-041
scope: P-005
expires: never
asked: (1) The slow server calls: A, a small mend first, then the live log, and the larger part only if calls still go over regularly; or B, all at once? (2) May the repeated sentence at the plan's end go ("No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline.")? (3) May the older test tests/acceptance/S-030/s030-names.test.mjs take both its pictures again when the page moved between them? Recommended: A, yes, yes.
decision: "Merged, and yes to all your recommendations". So A, and yes to both. #639 (S-041) is merged as 99db49d9, the owner's file "Verdict: PASS". S-041's words on that sentence no longer hold: the line above it stays, and with no plan nothing changes. S-041's own tests and stand-in, and the design library's card, follow. The older test decides on the page's place alone, never on the contrast. S-047's finished plan still comes to the owner before it is built. L-0230 is built and merged (S-035, S-036), so this entry takes its place; its exception for reviews with no title ("Review of #632 by the reviewer", not "not recorded") still holds.
licenses_next: the sentence's and the test's change in one small pull request; S-047 part 1, once the owner has seen the plan
options_considered: B; keeping the sentence; keeping the test as it is
decided_by: owner (reviews/639/owner.md; typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28)
proposed_by: chief-of-staff
reversibility: reversible

## L-0273 — The owner approves S-047, the small mend for slow server calls, and what lifts the stop on production
date: 2026-12-28
type: ruling
supersedes: [L-0263]
scope: P-005
expires: never
asked: "Do you approve plan S-047 as written, with A for both choices, built before S-038?" Told with it: about 17 of 261 calls stay over 10 ms, from 29; A for production is looser than the reading so far, and today's preview already meets it; Cloudflare doesn't promise never to stop the desk; the phone then holds the file names of all projects, private ones too; for Model-Lab it is the third time past 5.5 seconds.
decision: "Yes and yes", then "A and a". S-047 is frozen as shown (3286967b) and built before S-038. (1) Production's stop is lifted by S-047 AC4's test: over at least two days and 200 calls, Cloudflare refuses none, and three in four stay within 10 ms. A refused call is a stop. (2) Model-Lab's first rows may take up to 6.0 seconds on a weak signal for this build; the limit stays 5.5. L-0263's chart has been read (L-0268, L-0270). Still in force from it: the plain map's recording is owed; L-0188's measured times and dates; L-0157's proof on the owner's phone before production. Going live stays the owner's own yes.
licenses_next: S-047's freeze, its locked checks and its build
options_considered: B for either: the present reading, with S-048 before production; no room for Model-Lab
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Yes and yes", "A and a")
proposed_by: chief-of-staff
reversibility: reversible

## L-0274 — A ring marks the step on the map, and milestones fold from a bar that stays; one plan for both, before S-038
date: 2026-12-28
type: ruling
supersedes: [L-0262]
scope: P-005
expires: never
asked: "Do you want A for the map, B for folding, phases folding too, and all of it built before S-038?" Shown with pictures over Service-Desk's real page; then: "A \"yes\" covers all four." Told with it: a tiny arrow marks the step already and milestones already fold, both hard to see; some steps have no dot; the bar covers about 44 px of the list.
decision: "Yes to both". Read as yes to the whole question; the owner is told of this reading. Map: a blue ring round the very dot, following the scroll; steps folded into it turn blue; a step with no dot gets a dashed line at its time, "Not on this map". Folding: a round button at the left of each heading, and a slim bar under the map with the milestone's name and "Fold"; phases, milestones and sprints fold; a folded line shows name, state, count, dates, and in amber what waits on the owner; the phone remembers it; "Show on timeline" opens a folded part. Order: S-047, this, S-038. The finished plan comes to the owner before it is built. L-0262's three test changes are merged (#637, #639), so this entry takes its place to make room in the digest.
licenses_next: one plan for both, with the older rules and tests it changes named
options_considered: map B (the number too) and C (a line down the map); folding A (the button alone); phases not folding
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Yes to both")
proposed_by: builder
reversibility: reversible

## L-0275 — The owner approves S-049, the map's ring and folding, and 6.0 seconds as Model-Lab's limit on a weak signal
date: 2026-12-28
type: ruling
supersedes: [L-0264]
scope: P-005
expires: never
asked: "Do you approve plan S-049 as written, with A for both questions?" Told with it: "Fold" in the bar is for milestones only; the bar may stay away on a very narrow phone or with large text; folds are remembered; not tried on a real iPhone; the older rules and tests it changes are named in the plan; three exceptions to 5.5 seconds had been asked for, and no plan to make those rows faster is in hand.
decision: "Yes, approve S-049 with both recommendations". S-049 is frozen as shown (5143ec83) and built after S-047 and before S-038. (1) The changes it names to older rules and locked tests stand; the ring stays blue while the map is grey. (2) Model-Lab's first rows on a weak signal may take up to 6.0 seconds, not 5.5, in this and every later build, S-038 included, until a plan makes them faster. No build may be slower there than the code before it, measured the same day. This takes the place of L-0264 and of L-0273's words that the limit stays 5.5. The owner's look at Model-Lab on the iPhone is still open.
licenses_next: S-049's freeze, its locked checks, and its build after S-047's
options_considered: B for either: a grey ring; the limit kept at 5.5
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Yes, approve S-049 with both recommendations")
proposed_by: chief-of-staff
reversibility: reversible

## L-0276 — The history of #640's branch may be replaced once
date: 2026-12-28
type: ruling
supersedes: [L-0247]
scope: P-005
expires: 2026-12-31
asked: "May I replace the history of the branch item/P-005 in Service-Desk, once, with the corrected version?" Told with it: the Critic's reviews of S-047 and S-049 were filed after the plans were frozen, the gate looks at every step in the branch, the approved words are unchanged, and the old version stays on the working branch.
decision: "Yes". Once, for this correction only. L-0247 is closed with this entry, its merge and its runs being done; it still holds that no later pull request may merge with `spec_check frozen` red.
licenses_next: one forced push of item/P-005
options_considered: none offered
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Yes")
proposed_by: chief-of-staff
reversibility: reversible

## L-0277 — The row being read in the plan can jump when a plan row above it goes; its mend comes in the next merge
date: 2026-12-28
type: reading
supersedes: []
spec: S-041
scope: P-005
expires: never
asked: Why was s041-page red once in #640's run, and whose fault is it?
decision: A fault of the desk, older than #640; main (99db49d9) and 8f426a02 have it too. The desk holds the plan as one row, by its top. When a newer read takes away a plan row above the pointer, what is being read below it moves, 20 px at the plan's end and 107 px in its middle in the test's world, every time the two met. It breaks S-041 AC2, which was accepted without this case seen. It isn't the case L-0266 gave up. #640 doesn't cause it and doesn't mend it. The Builder mends it under S-041, a Check author adds the case, and both come in the next merge, with S-047's. The other red of that run, s030-names' "never stood still", came from the busy machine: 3 looks fitted where 5 equal ones are needed. That case didn't go red again by itself; another case of the same file did, with the same words. Both files were green three times each on a quieter machine.
licenses_next: the mend under S-041; the wait in S-030's shared library ends on a number of looks too
options_considered: the mend inside #640
decided_by: chief-of-staff
proposed_by: builder
reversibility: reversible

## L-0278 — #640 is merged; no pull request may merge with the locked-plan check red
date: 2026-12-28
type: reading
supersedes: []
scope: P-005
expires: never
asked: The owner's verdict on #640 (the plan's end says it once; an older test repaired; plans S-047 and S-049 frozen).
decision: "Verdict applied and merged". PASS, merged at 15:35 UTC as 1767cb4a. L-0276 is used up: no other forced push rests on it. A rule it repeats from L-0247 has no end date and stands here so that it isn't lost with it: no pull request may merge while `spec_check frozen` is red.
licenses_next: S-047's build and the plan row's mend, in one pull request
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Verdict applied and merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0279 — A place kept in the plan can be one row off after a reload when a milestone went meanwhile; left for later
date: 2026-12-28
type: reading
supersedes: []
spec: S-041
scope: P-005
expires: never
asked: Does the plan row's mend (c5f9e35f, L-0277) also cover coming back to a kept place?
decision: No. In 3 of 3 reloads with the mend and 3 of 3 without, the page came back 107 px off, one row further on, after a milestone above had gone. Nothing jumps on the screen. The phone keeps only the plan's top, so a mend changes what is stored, which S-041 doesn't allow. It is left for later, with the Chief of Staff as its owner, to be put into the next plan that changes what the phone keeps. Left with it, rarer still: a project's very first plan arriving while its empty card is being read can land the reader at the plan's end.
licenses_next: nothing now
options_considered: mending it in the same pull request
decided_by: chief-of-staff
proposed_by: builder
reversibility: reversible

## L-0280 — Two older locked tests change with the plan row's mend: S-041's end of the plan, and S-030's wait for the map
date: 2026-12-28
type: ruling
supersedes: [L-0276]
scope: P-005
expires: never
asked: "Do you approve these two changes to the older tests in S-041 and S-030?" Told with it: at the page's end S-041's test holds the row being read, not "Now", which rightly moves there out of sight, and has two new cases in mid-plan; the wait in the map tests takes at least 40 looks before it gives up, and a map that never settles still fails. The desk itself isn't changed by either.
decision: "Approved". Both changes (0fc19513, cc873f86) may land with the plan row's mend. L-0276 is used up (L-0278).
licenses_next: the next pull request, with S-047's build and the plan row's mend
options_considered: none offered
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "Approved")
proposed_by: chief-of-staff
reversibility: reversible

## L-0281 — S-038's first step 1 is met: about 1,109 of the desk's 10,000 daily calls stay free
date: 2026-12-28
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: Do at least 1,000 of 10,000 calls a day stay free with S-038, on the worst day as S-036 counted it?
decision: Yes, 1,109 (8,891 used); 1,029 if every move of main falls on one project. 8,525 of it was measured again today on f7944b7c, the rest worked out. It assumes three devices sharing 16 open hours; no record says how many the owner uses. Harsher days leave less, two of them under 1,000 without S-038 already: flipping through three projects' pages all day (949, then about 889) and two screens open for 24 hours (654). With the owner's three real projects over 2,200 stay free. 10,000 is the desk's own limit; Cloudflare's free one is 100,000 a day.
licenses_next: S-038's first step 2, the trial repeated off the product code
options_considered: counting a harsher day as the worst day
decided_by: chief-of-staff
proposed_by: builder
reversibility: reversible

## L-0282 — For Model-Lab's and the operating model's first rows on a weak signal, "no slower than the build before" replaces the fixed seconds
date: 2026-12-28
type: ruling
supersedes: [L-0275]
scope: P-005
expires: never
asked: "Do you approve A for Model-Lab's and the operating model's first rows on a weak signal, for this merge and later ones?" A, as told: Model-Lab may merge at about 6.1 seconds and the operating model at about 5.6; from then on no build may be slower on these two rows than the one before it, timed in turns on the same day, until a plan makes them faster; until then no fixed number protects them. Told with it: today's desk misses both limits too (6.20 and 5.7), and the operating model's figures weren't timed in turns.
decision: "All recommendations proceed", so A. This merge may go in with Model-Lab at about 6.1 s and the operating model at about 5.6 s. From then on, for both rows and every later build, S-038 and S-049 included: no slower than the code before it, timed in turns on the same day. This takes the place of L-0275's 6.0 seconds and, for the operating model, of S-036's 5.5. It holds until a plan makes these rows faster and names new seconds. All other limits stay. The rest of L-0275 stands: S-049 is approved as frozen, with its changes to older rules and tests, and the ring stays blue while the map is grey.
licenses_next: the merge of S-047 and the plan row's mend; the draft plan for faster first rows
options_considered: B, the limits stay at 6.0 and 5.5 and the merge waits until both rows are faster
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-28: "All recommendations proceed")
proposed_by: chief-of-staff
reversibility: reversible

## L-0283 — #641 is merged and on the preview: fewer slow server calls, and the plan row being read stays put
date: 2026-12-29
type: reading
supersedes: []
scope: P-005
expires: never
asked: The owner's verdict on #641 (S-047's build, the plan row's mend, two older tests changed).
decision: "641 verdict applied and merged". PASS, merged at 01:05 UTC as 7366e81e; the preview deploy succeeded at 01:06 UTC. S-047 AC4 waits for the owner's Cloudflare pictures, two rounds on two days, the first after 01:06 UTC on 30 December, with home and all three projects opened once in a private window.
licenses_next: S-049's build, the map's ring and folding, as the next merge
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "641 verdict applied and merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0284 — S-038's first steps 1 and 2 are met, and AC2's "every step carries its notes" means every step the job names
date: 2026-12-29
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: Did the repeated trial on the joined code pass, and does AC2's opening line hold where the job can't name a step?
decision: Yes: 0 steps confirmed wrongly at every point and in every case, all bounds held, and the audit repeated it (reviews/S-038/repeated-trial/). AC2's 1 in 20 with "everything" holds for all three projects, and the job's notes meet it. AC2's "every step carries its notes" is read as every step the job names; one it can't name, such as the third project's rulings, gets none and stays grey until the full check, as AC5 already asks and as today. The product's door must read the versions of a spec changed since the list. With larger openings about 989 of 10,000 calls stay free, not 1,109.
licenses_next: S-038's first step 3, after S-049 is merged
options_considered: letting a step the phone can't build stand once nothing newer touches it; that is a new rule and needs its own trial
decided_by: chief-of-staff (L-0070)
proposed_by: reviewer
reversibility: reversible

## L-0285 — One set-up line of the older check of the step's panel (S-028) may change
date: 2026-12-29
type: ruling
supersedes: [L-0280]
spec: S-049
scope: P-005
expires: never
asked: "Do you approve the one-line change to the older test of the step's panel (S-028)?" As told: the desk now remembers what was opened, so the check must tap the first milestone only when it is closed; everything it checks stays the same.
decision: "Yes I do". tests/acceptance/S-028/s028-panel.test.mjs may take the one set-up line of 13406117, and nothing else. L-0280 is done: both its changes landed with #641.
licenses_next: that line, in S-049's merge
options_considered: No, and S-049 can't be merged as it is
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "Yes I do")
proposed_by: check-author
reversibility: reversible

## L-0286 — "No slower" on the two slow rows is read as: the turns rule out a slowdown of more than 0.15 seconds
date: 2026-12-29
type: reading
supersedes: []
spec: S-049
scope: P-005
expires: never
asked: How is L-0282's "no slower than the code before it, timed in turns on the same day" judged, when no timing can prove two codes equal?
decision: Settled before S-049 was timed. Any slowdown the turns can show is a miss, however small. A pass needs the turns to rule out more than 0.15 s; anything else after 64 rounds is "can't tell", which is no pass, goes to the owner with its figures, and isn't run again for a better answer. A smaller slowdown could go unseen and add up, so each build's report and pull request gives the measured difference. The owner was told on 29 December and rules on it with the merge's verdict.
licenses_next: S-049's timed run
options_considered: 0.4 s, as the script first had it, which would have passed a build 0.3 s slower
decided_by: chief-of-staff (L-0070)
proposed_by: check-author
reversibility: reversible

## L-0287 — Two older checks (S-032, S-039) may change with S-049, as S-028's line may
date: 2026-12-29
type: ruling
supersedes: [L-0285]
spec: S-049
scope: P-005
expires: never
asked: "Do you approve both changes: the older test of how steps load into an opened milestone (S-032), and the one line in the older test of new work arriving while you read (S-039)?"
decision: "I approve". For S-049's merge, s032-land.test.mjs may change as in 0fdb0cac and s039-join-pushes.test.mjs as in b9abe897, and nothing else. L-0285 carries over: s028-panel.test.mjs keeps its one set-up line of 13406117.
licenses_next: those three changes, in S-049's merge
options_considered: No, and S-049 can't be merged as it is
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "I approve")
proposed_by: check-author
reversibility: reversible

## L-0288 — S-049 may merge with the operating model 0.07 seconds slower; the style files' notes come out next
date: 2026-12-29
type: ruling
supersedes: [L-0274]
spec: S-049
scope: P-005
expires: never
asked: "Do you accept the 0.07-second slowdown for this merge, with the saving as the very next build (A)?" As told: on a weak signal the operating model's first rows come at about 5.56 seconds instead of 5.53; by turns +0.07, anywhere from almost nothing to 0.16. The style files are sent with their written notes; leaving them out saves about 26 KB, an estimated 0.14 seconds on a weak signal.
decision: "A". For S-049's merge alone, L-0282's "no slower" gives way for the operating model's first rows, by the measured 0.07 s. The very next small build, before S-038, sends the style files without their notes. L-0282 stands for every later build. L-0274 is done: its ring and folding are S-049 as frozen.
licenses_next: S-049's merge as timed on b010edf4; a small plan for the style files
options_considered: B, the saving first and then the merge, with a plan change, another review and every timing again
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0289 — The deploy's joining step may take the notes out of the style files (S-051)
date: 2026-12-29
type: ruling
supersedes: [L-0149]
scope: P-005
expires: never
asked: "Do you approve letting the deploy step take the notes out of the style files, with the changes to those two lines of the S-029 plan and the one line of its test (A)?" As told: the notes stay in the desk's own files; the step checks itself and stops the deploy if anything but the notes would change; it may then write seven files, not four; the gain may be only about half of the 0.14 seconds first named.
decision: "Yes I do", so A. S-051 (draft 2, 0b195579) is frozen and built right after S-049's merge, before S-038. S-029 AC1, AC3 and J1 change as S-051 lists, and so does tests/acceptance/S-029/s029-copy.mjs:17. L-0149 is done: S-029 and S-046 are on main and stay frozen; each project's workflow change still comes to the owner.
licenses_next: S-051's freeze, locked checks and build
options_considered: B, the notes come out of the repository's own files
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "Yes I do")
proposed_by: definer
reversibility: reversible

## L-0290 — S-033's check of how the list loads may be corrected by two lines
date: 2026-12-29
type: ruling
supersedes: [L-0287]
spec: S-033
scope: P-005
expires: never
asked: "Do you approve the two-line correction to the older test of how the list loads (S-033)?" As told: the test counts the list requests of all three projects together, so it sometimes slows nothing and waits for what never comes; one line makes it count each project by itself, the other makes it wait until the page has drawn; what it asks of the desk stays the same.
decision: "And yes I approve". s033d-line.mjs:27 and s033d-list.test.mjs:20 change as in fbf57827, and nothing else. It goes in with S-051. L-0287 is done: its three test changes landed with #642.
licenses_next: that change, in S-051's merge
options_considered: No, and the check stays red on and off
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "And yes I approve")
proposed_by: check-author
reversibility: reversible

## L-0291 — #642 is merged: the ring on the map, and folding
date: 2026-12-29
type: reading
supersedes: []
spec: S-049
scope: P-005
expires: never
asked: The owner's verdict on #642 (S-049's build, three older tests changed, the operating model 0.07 s slower on a weak signal).
decision: "Verdict applied and merged". PASS, merged at 22:29 UTC as 58621cd6. The preview deploy waits for the owner's approval as this is written.
licenses_next: S-051's merge, the style files without their notes; then S-038
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-29: "Verdict applied and merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0292 — S-038 gets one cause more for keeping every step grey: main's own line no longer leads to the list's commit
date: 2026-12-30
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: The Builder found that a merge whose first parent is another branch can move the commit that froze a plan off main's own line, and that a step was then confirmed wrongly. S-038 AC3 lists when all steps stay grey, and this isn't on the list. May it be added?
decision: Yes, as an addition to AC3. If main's first-parent line, as far as the phone can follow it with what it has, doesn't lead to the list's commit, every step stays grey until the full check ends. It gives its cause in `all_grey` and in the device's log, asks GitHub for nothing more, and counts as all grey in the bound of 3 in 30. It can only leave steps grey, never confirm one. GitHub's merge button doesn't cause it; one such merge was found on Service-Desk's line since 1 October. The owner is told.
licenses_next: the guard in S-038's build
options_considered: leaving it out, which confirmed a step wrongly in one made-up case
decided_by: chief-of-staff (L-0070; the Reviewer found it safe)
proposed_by: builder
reversibility: reversible

## L-0293 — #643 is merged: the style files go out without their notes, and S-033's check is corrected
date: 2026-12-30
type: reading
supersedes: []
spec: S-051
scope: P-005
expires: never
asked: The owner's verdict on #643 (S-051's build, one line of S-029's test, two lines of S-033's check).
decision: "643 verdict applied and merged". PASS, merged at 00:25 UTC as 7ecd6fdf. #642's preview deploy went through before it, by 00:18 UTC.
licenses_next: S-038's build, already begun, as the next merge
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-30: "643 verdict applied and merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0294 — The "Earlier" line stands in both places (S-052), with the two smaller fixes
date: 2026-12-30
type: ruling
supersedes: [L-0288]
scope: P-005
expires: never
asked: "Do you approve A for the "Earlier" line, together with the two smaller fixes?" A, as shown on the sheet of pictures: the button at the top stays, and the same line also stands where the steps are missing. The two fixes: steps no longer drop off the top because newer ones land; the grey goes by itself within 10 seconds of GitHub's last answer.
decision: "Yes I M". The message is cut off; read as yes to the one question open, so A and both fixes, and the owner was told so at once. S-052 (draft 5, e2e1ff75) is frozen and built after S-038's merge. L-0288 is done: S-049 and the style files are on main, and L-0282 stands.
licenses_next: S-052's freeze and its locked checks, then its build after S-038's merge
options_considered: B, the line only at the gap
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-30: "Yes I M")
proposed_by: chief-of-staff
reversibility: reversible

## L-0295 — S-038 loads the background-checking file later, and the log notes steps not yet settled
date: 2026-12-30
type: ruling
supersedes: [L-0290]
spec: S-038
scope: P-005
expires: never
extends_scope: tests/acceptance/S-029/s029-join.test.mjs, tests/acceptance/S-027/s027-set.test.mjs, tests/acceptance/S-027/s027-standin.mjs, tests/acceptance/S-027/s027-standin-page.mjs, tests/acceptance/S-036/s036-desk.mjs, tests/acceptance/S-018/d3-j9-device-log.test.mjs
asked: "Do you approve both: loading the background-checking file later, with those older rules and tests changed to match, and noting unsettled steps in the log and the weekly report?" As told: (1) when a ready-made list is on its way, the phone fetches that file only once the page is running; the first rows come 0.4 s sooner on Service-Desk (7.10 to 6.70, limit 7), no cost seen; two older approved rules, their two tests and two helper files change. (2) If the page is closed before the phone has settled whether a step was wrongly marked as checked, the log says so and the weekly report counts those apart; the approved list of what the log holds and one line of an older test change.
decision: "Yes I approve". Both. S-029 AC5, S-027 AC4 and AC9 and S-038's table change in those words only. The final timing is made with the later loading in it. The owner was told two helper files; it is three (S-027's stand-in is two files, and S-036's desk), none of which asks less of the desk, and they were told so at once. L-0290 is done: its two lines landed with #643.
licenses_next: the changed words, e8569a16's test changes, the log field `put_right_open`; S-038's merge still comes to the owner
options_considered: loading it early as today, which misses the first limit; a log that looks clean when a step is unsettled
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-30: "Yes I approve")
proposed_by: chief-of-staff
reversibility: reversible

## L-0296 — S-038 is kept as built, and four of Service-Desk's limits are loosened
date: 2026-12-30
type: ruling
supersedes: [L-0289]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve A: keeping S-038 as built, with Service-Desk's limits at 5 seconds for the whole list, 20 for the newest steps and 28 for all steps on a normal signal, and 33 for the newest steps on a weak one?" As told, medians of three on 30 December: on a normal signal the whole list takes 4.3 s (limit 4), the newest steps are checked at 18.8 (15; in one of three openings not early at all) and all at 24.9 (20; today's desk 26.3); on a weak one the newest at 29.1 (30) and all at 48.1 (60; today's desk 80.4). What waits on them settles about 0.7 s later than today on a normal signal. The other two projects weren't timed on a normal signal; a miss there comes back.
decision: "Approve A". Service-Desk, first rows / whole list / newest / all: normal 3.5 / 5 / 20 / 28, weak 7 / 12 / 33 / 60. The other two projects' limits stay as they are, L-0282 included. The trial's changes (fewer redraws, the branches in one answer) are not taken. L-0289 is done: S-051 landed with #643, and the words it changed stand in S-051; each project's workflow change still comes to the owner.
licenses_next: a short spec extending S-038 with the four limits, the timing tools' limits, then the final timing; S-038's merge still comes to the owner
options_considered: B, the same limits with the trial's changes (about 1 s sooner on normal, 2 s later for all on weak); C, today's limits and a bigger change first, which might still miss 20
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-30: "Approve A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0297 — A dashed circle marks steps still being checked; S-038 merges without the year's 30 seconds
date: 2026-12-30
type: ruling
supersedes: [L-0261]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve both: adding the dashed circle with the new top line, and merging S-038 without the 30-second limit for a history five times as long, with the fix planned right after the "Earlier" line (A)?" Shown with the first: a picture, light and dark, of a commit still being checked beside a checked one, as built and with the circle. As told: the circle stands left of the time, only while some steps are checked and others aren't; the top line's second sentence becomes "Those with a dashed circle are still being checked." Told with the second: in one valid opening on a weak signal the first of the head's newest steps was checked at about 48 s and 9 in 10 at 61 (limit 30); the fix changes the loading order and by estimate only just reaches 30. The slow grey with many branches is not part of this.
decision: "Yes both approved". (1) The circle and the sentence go into S-038, before its merge; S-037 AC4's "Those in grey are still being checked." changes in those words only. (2) S-038 merges with S-037 AC2's and S-038 AC1's year ahead missed and recorded; the limit isn't dropped, and its fix gets a plan of its own after S-052, together with S-050. L-0261 is done, S-036 being on main: its three texts stand, and a phone without a ready-made list still leaves some steps out.
licenses_next: a short spec with both, its checks and build; S-038's merge still comes to the owner
options_considered: 1: as built, by grey alone. 2: B, build the fix now and hold the merge for it
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-30: "Yes both approved")
proposed_by: design-reviewer (1); chief-of-staff (2)
reversibility: reversible

## L-0298 — The list job's workflow file belongs to S-038's change
date: 2026-12-30
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
extends_scope: .github/workflows/desk-ready-list.yml
asked: S-038's plan names .github/workflows/desk-ready-list.yml as outside the Builder's lane, "put to the owner" (specs/S-038.md:151), and not among the areas it touches. May Service-Desk's file change in S-038's pull request?
decision: Yes, in that request only, which the owner decides on. The job learns to put up the newest records, ends red when they fail their proof, and starts from the last version's small file. The code it runs stays at today's approved commit. Moving it, here and in the other two projects, comes to the owner on its own after S-038's merge.
licenses_next: the job's change in S-038's pull request
options_considered: a pull request of its own, one merge more for the owner
decided_by: chief-of-staff (L-0070); the owner's yes is S-038's merge
proposed_by: definer
reversibility: reversible

## L-0299 — S-053's work may touch the page's record reader
date: 2026-12-31
type: reading
supersedes: []
spec: S-053
scope: P-005
expires: never
extends_scope: src/lib/pagerecords.js, src/public/lib/pagerecords.js
asked: The scope check refuses two of S-053's commits (b9848edb and 123654b9), which change src/lib/pagerecords.js and its copy. S-053's areas don't list that file; S-038's do (src/lib/**, src/public/**), and S-053 lands inside S-038's change. Does it belong?
decision: Yes. The file is within what the owner approved for S-038, in the same pull request, and both commits were reviewed there. Only the label names the smaller plan. No commit is relabelled.
licenses_next: S-038's pull request
options_considered: new labels on pushed commits, which would rewrite history
decided_by: chief-of-staff (L-0070); the owner's yes is S-038's merge
proposed_by: chief-of-staff
reversibility: reversible

## L-0300 — 202 branches that are whole in main go from GitHub after S-038's merge
date: 2026-12-31
type: ruling
supersedes: [L-0255]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve deleting the 202 fully merged branches from Service-Desk on GitHub, right after S-038's merge?" Told with it: each of their commits is already in main, their names and last commits are saved so any can be put back, no open pull request uses them, and the newest one's last commit is from 21 December; the 57 others that hold commits main doesn't have stay. On a test copy the desk's page and its ready-made list were the same with and without them. At most two old links to a branch stop working, and an open desk's newest steps may go grey again until its next check.
decision: "Yes". Only those 202, only in Service-Desk, only after S-038's merge. On the day each is looked at again: one that has moved, isn't whole in main any more or has an open pull request stays. L-0255 is done, S-041 and S-036 being on main and the sandbox a repository of its own (L-0257).
licenses_next: deleting those 202 branches after S-038's merge
options_considered: leaving them; the 57 others, which get a look of their own
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "Yes")
proposed_by: chief-of-staff
reversibility: reversible

## L-0301 — This session hands over right after S-038's merge
date: 2026-12-31
type: ruling
supersedes: [L-0272]
spec: S-038
scope: P-005
expires: never
asked: Recommended to the owner: "A good point to hand over to a fresh session is right after S-038's merge. This one has been running for days, and S-052 can start cleanly from there. I'd recommend that, and I'd write the handoff and the start prompt for you."
decision: "Agreed, hand over right after S-038's merge". The handoff (part 52) and the start prompt are written then. S-052's build belongs to the next session. L-0272 is done, S-041 and S-047's first part being on main; what stands of it: the sentence on the rough finish stays out, the older test of names judges the page's place alone, and a review with no title reads as in "Review of #632 by the reviewer".
licenses_next: the handoff and the start prompt, right after S-038's merge
options_considered: going on in this session with S-052
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "Agreed, hand over right after S-038's merge")
proposed_by: chief-of-staff
reversibility: reversible

## L-0302 — S-038 merges with the year's first steps at 7.2 seconds instead of 7
date: 2026-12-31
type: ruling
supersedes: [L-0297]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve A, merging S-038 with the first steps at 7.2 seconds instead of 7 for a history five times as long, with the fix going into the plan for faster first steps?" Told with it, medians of five in the final timing, weak signal, five times today's history: S-038 7.22 s, today's desk 7.35, limit 7 (S-032 AC2). With today's history every Service-Desk limit is met on both signals.
decision: "A". S-038 merges with that miss recorded, for this build only; S-032 AC2's limit stands, and its fix goes into S-050's plan. This entry also takes over L-0297, whose two answers stand: the dashed circle and "Those with a dashed circle are still being checked." are in S-038 (S-055), and S-038 merges with the year's 30 seconds for the newest steps missed and recorded (66.7 s in the final timing), its fix in a plan after S-052 together with S-050.
licenses_next: S-038's pull request, once the final timing's last two parts and the locked checks are through
options_considered: B, holding the merge until the first steps are fast enough
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0303 — Three notes for S-038's pull request
date: 2026-12-31
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: The last review of S-038 found three things the records should say.
decision: (1) L-0294 was written just before S-052 was frozen, so its "spec: S-052" line fails the check that a plan is frozen before anything reports against it. The line is out; the entry's title and words still name the plan. L-0294 wasn't on main yet. (2) S-055 doesn't name tests/acceptance/S-038/s038-page.test.mjs and s038-grey.test.mjs among the files it changes. Both are new with S-038; one got a setting, the other one planted fault more, and neither asks less. (3) L-0296 told the owner that today's desk takes 80.4 seconds for all steps on a weak signal and 26.3 on a normal one. The test copies had 383 branches where GitHub has 261. The final timing, with GitHub's own, gives 48.8 and 24.5. The owner was told of it on 31 December, before S-038's merge.
licenses_next: S-038's pull request
options_considered: none
decided_by: chief-of-staff (L-0070); the owner's yes is S-038's merge
proposed_by: reviewer
reversibility: reversible

## L-0304 — The rule that made a pull request's steps wait together is dropped
date: 2026-12-31
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: S-038's four sets of 30 earlier moments, run for the first time on the finished code (src of 391a0715), gave 0 wrong steps of 262,641 confirmed, but four of the bounds were missed: the middle was 88.5% in the old thirty at 5 pushes and 82.7 and 77.9% in RULE-3's at 1 and 5, against 90, and the newly drawn had 4 moments under half, against 3.
decision: (1) The cause is one rule of the build's own, which the plan doesn't ask for: with one row of a pull request new, changed or not named by the job, and still grey, all its rows waited. It is dropped. Without it the same moments gave 96.0 to 99.0% at the middle, 0 wrong. One card can now show checked steps beside some with the circle; its heading still waits for its pull request's row (AC3). (2) This makes a new finished commit. On it the four sets, the 147 cases on real history, S-038's checks and Service-Desk's three parts of the timing are run again, once, and count as they come out. The first timing, on cc045145, stays on record beside it. (3) tests/acceptance/S-033/s033d-size.test.mjs, which specs/S-038.md:133 names, now gets Service-Desk's pull requests and reads the new file itself; no limit moved, and its helper is untouched.
licenses_next: the new finished commit, its runs and its last review
options_considered: taking the missed bounds to the owner; a narrower rule, which still left 4 moments under half
decided_by: chief-of-staff (L-0070); the owner was told on 31 December
proposed_by: builder
reversibility: reversible

## L-0305 — What a checked step shows from elsewhere waits until it is settled
date: 2026-12-31
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: L-0304 dropped the build's waiting rule whole. S-038's checks then went red: a checked row gained or lost its "#N" as a neighbour came in. The 147 cases on real history and a reading of every place where the phone and the job decide what counts found more. What does AC3's "nothing confirmed wrongly" cover?
decision: (1) Dropping the rule whole went too far. A narrower one takes its place: a checked row waits when its number or heading may still change through a step that is grey and new, changed, gone or of unsure place, or through the line "Older steps are still being checked". (2) The job puts a branch's commits in GitHub's own order, as the page does; 19 of Service-Desk's 57 open branches differed, and the trials hadn't seen it because they answered in the job's order. (3) A record added on two branches, a pull request moved to another base, a branch with no history in common with main, and main's file list cut short leave steps grey. (4) A folded step waits for the one it is folded into (AC3, point 4). (5) In an opened sheet, what comes from other steps (its session, what is rolled up, who recorded it) is grey until all is read, as the fold line is. AC3 names the row only; this is a reading of its purpose. (6) Known limits, left for later: a map mark's place and line, and the number while a map filter is on. (7) What L-0304 says is run again is run on the commit that holds all this.
licenses_next: one finished commit with all of it, its locked cases, and its runs
options_considered: showing new steps before they are checked, which the plan doesn't have
decided_by: chief-of-staff (L-0070); the owner was told on 31 December
proposed_by: reviewer
reversibility: reversible

## L-0306 — Numbers, headings and an opened step's borrowed lines stay grey until all is read (S-056)
date: 2026-12-31
type: ruling
supersedes: [L-0302]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve A: pull request numbers, card headings, and what an opened step shows from other steps all stay grey until everything in the list is read, added to S-038's plan?" Told with it: a checked step still turns dark early with its words, state and links; its number may still move between the step and the heading meanwhile; the rule it replaces failed its review again and put 4 instead of 3 of 30 moments under half; B was patching that rule and relaxing that limit.
decision: "Yes". Both parts: the numbers and headings, and what an opened step shows from other steps. S-056 is frozen with it and lands with S-038; every bound of S-038 stands, 3 of 30 too. It replaces L-0304's "its heading still waits for its pull request's row" and point 1 of L-0305. This entry also takes over L-0302, which stands for S-038's merge: the year's first steps at 7.2 seconds instead of 7 and its newest steps' 30 seconds missed are both accepted for this build and recorded, the limits stand, and the fixes go into S-050's plan, after S-052; the dashed circle and its sentence are in S-038 (S-055).
licenses_next: S-056's freeze, its locked checks and its build; then S-038's runs and its pull request
options_considered: B, patching the rule again and relaxing the bound; before that, 4 instead of 3 moments under half, withdrawn
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "Yes")
proposed_by: chief-of-staff
reversibility: reversible

## L-0307 — A verdict on an open pull request may be checked early; the test asks only that it is never wrong
date: 2026-12-31
type: ruling
supersedes: [L-0282]
spec: S-056
scope: P-005
expires: never
asked: "Do you approve A: the test for a verdict on an open pull request no longer demands that the step stay grey, only that it's never wrong?" Told with it: S-038's plan lists the case among steps that must stay grey; the finished build checks it early and rightly, as nothing the verdict shows comes from the old plan while the pull request is open; the builder tried 28 variations and the check author 13, none wrong; once merged it stays grey, with a new test; S-056 says work stops if a test it doesn't name must change.
decision: "Yes approved". Only s038-cases.mjs:73 changes: that one case of S-038 J2 no longer demands grey, and is still held to nothing wrong. No code changes for it. This entry also takes over L-0282, which stands: Model-Lab's and the operating model's first rows on a weak signal may be no slower than the code before, timed in turns on the same day, until a plan makes them faster and names new seconds; S-049 stands as approved, and the ring stays blue while the map is grey.
licenses_next: that one change in the locked test; then S-038's pull request
options_considered: B, the step stays grey by an extra rule, with another round of runs
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "Yes approved")
proposed_by: chief-of-staff
reversibility: reversible

## L-0308 — For the rest of S-038, tests that demand at least as much may change without asking the owner
date: 2026-12-31
type: ruling
supersedes: [L-0307]
spec: S-056
scope: P-005
expires: never
asked: "Do you approve A: this test taps "Earlier" first, and for the rest of S-038 I may change tests that demand at least as much as before, and tell you each time?" Told with it: S-056 names s038-meet among the tests that don't change; the finished build shows only the newest 20 steps by then, and the planted mistake sits at step 43; the test still has to find it, and compares 60 steps at the end instead of 20; anything that makes a test demand less still comes to the owner, the 147 changes' list too.
decision: "A". Both parts: s038-meet's one check taps "Earlier" twice (547fd025); and until S-038 is merged, a locked test that still demands at least as much as before may be changed by the Check author without asking, each time told to the owner. One that would demand less needs the owner's yes. This entry also takes over L-0307, which stands: a verdict on an open pull request may be checked early and is still never wrong; and through it L-0282: Model-Lab's and the operating model's first rows on a weak signal no slower than the code before, timed in turns on the same day, until a plan names new seconds; S-049 as approved, the ring blue while the map is grey.
licenses_next: 547fd025's merge; such changes in S-038's tests; then its pull request
options_considered: B, this one test alone, and asking about each of the others
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0309 — The mend of the "not recorded" lines may touch the page's sheets
date: 2026-12-31
type: reading
supersedes: []
spec: S-056
scope: P-005
expires: never
extends_scope: src/lib/tl-sheets.js, src/public/lib/tl-sheets.js
asked: The scope check refuses c5f573ee, labelled S-056, which changes src/lib/tl-sheets.js and its copy. S-056's areas don't list that file; S-038's do (src/lib/**, src/public/**), and S-056 lands inside S-038's change. Does it belong?
decision: Yes, as in L-0299. The mend is what S-038 asks: an opened step may not say otherwise than the full reading, and its locked test (s038-meet) found the lines. The file is within what the owner approved for S-038, in the same pull request, and the commit is being reviewed there. No commit is relabelled.
licenses_next: S-038's pull request
options_considered: another label on the commit, which only the owner may allow
decided_by: chief-of-staff (L-0070); the owner's yes is S-038's merge
proposed_by: chief-of-staff
reversibility: reversible

## L-0310 — Each line of the 147 changes' list must catch a fault at half or more of today's places
date: 2026-12-31
type: ruling
supersedes: [L-0308]
spec: S-038
scope: P-005
expires: never
asked: "Do you approve A: each line on the 147-change list has to catch a fault at half or more of today's places, and 13 protections each get a test of their own?" Told with it: all 147 changes ran at 20 real moments with no wrong step, and that stays required; the list fails at 32 places, as it was copied from an early trial and partly recorded wrongly; every one of its 89 lines still catches a fault, at 1,163 of 1,216 places. Less strict: a line may lose up to half its places, each printed. Stricter: 13 protections each prove they are needed, and a change skipped at any moment fails the test. Weak spot: five lines and one protection hang on one place.
decision: "Approve". A, as d6cd07dd has it; it runs whole once before the merge. This entry also takes over L-0308, which stands until S-038 is merged: a locked test of S-038 that still demands at least as much may change without asking, each time told to the owner; one that would demand less needs the owner's yes. And through it: a verdict on an open pull request may be checked early, never wrongly (L-0307); Model-Lab's and the operating model's first rows on a weak signal no slower than the code before, timed in turns on the same day, until a plan names new seconds; S-049 as approved, the ring blue while the map is grey (L-0282).
licenses_next: d6cd07dd's merge and its one whole run; then S-038's pull request
options_considered: B, only the wrong places corrected, every other place kept; one place at least for each line, too weak
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2026-12-31: "Approve")
proposed_by: chief-of-staff
reversibility: reversible

## L-0311 — L-0310's figure put right, and its test made to do what the owner was told
date: 2027-01-01
type: reading
supersedes: []
spec: S-038
scope: P-005
expires: never
asked: L-0310 told the owner "1,163 of 1,216 places", that half of today's places must still bite, and that a change skipped at any moment fails the test. Does d6cd07dd do that?
decision: Not quite. The count is 1,163 of 1,213. The test also counted new places towards the half, and let a change pass that couldn't be made at a moment. 9649fa84 mends both, and asks more: only the places measured count, and the 457 of 2,920 that can't be made are listed by name, any other is red. The owner was told both on 1 January 2027, before the merge.
licenses_next: S-038's pull request
options_considered: leave the test and only correct the words
decided_by: chief-of-staff, under the leave L-0310 carries over from L-0308
proposed_by: the Reviewer
reversibility: reversible

## L-0312 — S-038 may be merged with 88.8% instead of 90% of the newest steps checked early at 5 pushes
date: 2027-01-01
type: ruling
supersedes: [L-0310]
spec: S-038
scope: P-005
expires: never
asked: "Do you accept A: merge S-038 with 88.8% instead of 90% of the newest steps checked early at 5 pushes?" Told with it: the plan asks for 9 in 10 at 1 and at 5 pushes after the list of 3d4c7f4f. Every step counted, folded ones too, it is 98.1% at 1 and 88.8% at 5; rows of their own alone, 99.1 and 95.7%. Of the 205 new steps that stay grey 174 are folded. The cause is the rule that keeps a step grey if it may have frozen a plan that day; without it, 96.1%. In the week to 30 December the list was never more than two pushes behind. At 5 pushes none of five real openings checked anything early, because of the 12 calls a minute.
decision: "Yes A". The miss at 5 pushes is accepted for S-038's merge; the rule and the code stay as they are. This entry also takes over L-0310, and what it carried: each line of the 147 changes' list bites at half or more of the places measured for it (with L-0311); until S-038 is merged a locked test of S-038 that still demands at least as much may change without asking, each time told to the owner, and one that would demand less needs the owner's yes (L-0308); a verdict on an open pull request may be checked early, never wrongly (L-0307); Model-Lab's and the operating model's first rows on a weak signal no slower than the code before, timed in turns on the same day, until a plan names new seconds; S-049 as approved, the ring blue while the map is grey (L-0282).
licenses_next: S-038's pull request
options_considered: B, hold the merge and look for a narrower rule: new code, all long checks again, about a day, and a risk of a wrong check
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2027-01-01: "Yes A")
proposed_by: chief-of-staff
reversibility: reversible

## L-0313 — S-038 is merged; its preview deploy waits for the three list jobs
date: 2027-01-01
type: reading
supersedes: []
scope: P-005
expires: never
asked: Did the owner accept and merge S-038 (#644, with S-053 to S-056)?
decision: Yes. The owner's file says "Verdict: PASS", #644 was merged at 12:32 UTC as 1b7d12e9, and the owner wrote "Merged". With that the leave to change S-038's locked tests, which stood until the merge, has ended (L-0312). The preview deploy isn't approved yet, as asked: first each project's list job moves to that commit, in three small pull requests (L-0298), and every push made since is run for wrong steps (specs/S-038.md, The sets). Then the owner approves it. Production stays as it is.
licenses_next: the three list job merges
options_considered: none; a reading
decided_by: owner (reviews/644/owner.md; typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2027-01-01: "Merged")
proposed_by: chief-of-staff
reversibility: reversible

## L-0314 — The three list jobs are merged, the new desk is on the preview, and the 202 branches still stand
date: 2027-01-01
type: reading
supersedes: []
scope: P-005
expires: never
asked: What came of the steps after S-038's merge (L-0313, L-0300)?
decision: The owner merged the three list job moves at 13:38 UTC: Service-Desk #645 (cd6c9f32), Model-Lab #131 (652f00be) and the operating model #76 (6ed6d17d). Each job's first run ended green and put up its list, its records and its small file of checks and deploys in the new form; Service-Desk's newest records passed their proof. Every push made since the last run was replayed on the merged code: 26 moments, 31,375 steps checked early, none wrong. The owner had approved the preview deploy of 1b7d12e9 at 12:47 UTC, before those merges, so until each project's list was up (13:39 for the two smaller ones, 13:41 for Service-Desk) the new desk read it without one, more slowly. Production is as it was. The 202 branches of L-0300 were looked at again, and all may go: unmoved, whole in main, no open pull request. GitHub refused the deletion from this session (403), so they still stand; docs/reports/P-005-merged-branches.txt holds their names and last commits.
licenses_next: the handoff (L-0301); the owner's own deletion of those 202 branches, when they like
options_considered: none; a reading
decided_by: owner (typed in session session_01QBwHGHzHFPtpDwprjqJr9A, 2027-01-01: "Verdicts applied", "All merged")
proposed_by: chief-of-staff
reversibility: reversible
