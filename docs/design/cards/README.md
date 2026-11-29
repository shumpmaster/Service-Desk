# Event cards: a map of every kind of event, and what its card reads like

*Written by `source/page.py` from `source/cards.json`; do not edit by hand. As of 28 November 2026 (revision 2, after the gap review). A design map for the owner's round 9, answer 10 (decisions/questions/P-005-design-round-9.md), revised after the independent gap review (REVIEW-gaps.md, which this map does not edit). Nothing here is built into the desk, and no spec, status, governance or pipeline file is touched.*

98 kinds in 13 families; 108 worked examples: 69 from real records, 1 a real point with example wording, 38 marked EXAMPLE. Open `index.html` to see each card as the desk would show it: the two-line home form above the full one-tap form.

## What changed after the gap review

| Finding | Status | What was done |
|---|---|---|
| 1 | Done | The P-003 card now says the card fix leaves the pipeline to be built outside it, as your ruling “C” says, with outlook Plan adjusted, “What was challenged or tried” giving Triage's and the Chief of Staff's sides and what each had read, that closing can't be undone, and what it took (9 days, 71 sessions, 16 cards). Checked against stop-16, its notes and the baseline-runner ruling. |
| 2 | Done where records hold it | Three optional parts added: How sure, and what would change it; What was challenged or tried; What it took. Filled from the records (the P-004 question's own “medium” confidence; dispatch-log times and session counts; the notes' disagreements). Where a card has a recommendation and no record gives confidence, it says “not recorded”. Cost reads “not recorded” everywhere. Critique digests and pull-request task lists are not filled: none was read for these examples. |
| 3 | Done | Outlooks now repeat only what is under Established: the Design gate gives the $0-for-public qualifier and the open test; the memo reads Can't say yet, not yet checked; the test pass names the unmeasured CPU limit; the weekly check says 40% against a target of half and reads Can't say yet; the price test says whether payback is in reach can't be said yet. |
| 4 | Done, as EXAMPLE where no record exists | Added: usage limit, budget stop, question with a deadline and default (real, P-003), question closed without your answer, Build passed as nothing needed, launch review (real pass, EXAMPLE fail), the automatic checks on the builder's work (real pass and fail), milestone added/dropped/moved, the right problem and its risks (real, Model-Lab), research sub-project, human expert, the handover package (real, P-001), a fix for a live product, record corrected, fact past its shelf life, permission ends, the rule review and the scorecard (not in the model yet: the model leaves them open), drift, same-model checker, and a family for other kinds of work: draft delivered and analysis delivered (not in the model yet), reader test (in the model's playbook table, never run). |
| 5 | Done | Tests: pass, fail (round 1 or 2) and third fail, all real from P-003. Spec review: pass, fail (real, S-011 round 2) and third fail. |
| 6 | Done | No grey “Routine” pill: short and rolled-up cards carry no outlook at all. The P-004 card reads Can't say yet, with its wait worked out from the dates (since 4 November, 23 days as of 28 November) and a note that it is still waiting in the records on main. |
| 7 | Done | Five outlooks about the idea and the deliverable only: On plan, Plan adjusted, Rethinking, Ended, Can't say yet. Lateness, process faults and waived steps are separate small marks. The kill reads Ended; the P-003 close reads Plan adjusted; the stop card and the failure card read On plan with a Process fault mark; the widget's question reads Plan adjusted and its test result Rethinking, with a line that which of the model's three kinds of test failure it is, is not recorded. “On track” and “Unchanged” are gone. |
| 8 | Done | Short cards carry no outlook. |
| 9 | Done | Every home line and title starts with the thing in plain words; codes follow, small and grey. Strike is explained on the stop card and in the glossary; re-scope and drop say what each has meant in these records and that the rules don't define the difference. “Item's branch”, “depth 3” and “recommending the spec writer” are reworded; main, working branch, the preview, the read key and the join-up review are in the glossary. |
| 10 | Done | The P-004 question keeps the iCloud Backup risk, your time and the data size; the registration card keeps the iCloud risk too. The spend card says it can't be decided yet: no price and no recommendation; neither choice is marked recommended. |
| 11 | Done | A glossary on the page: one word per thing (the brief vs the weekly status; plan vs spec, with “spec review” for the records' “plan review”; tests vs automatic checks; the five ways of ending; the desk vs the timeline; every role's one name). Cards were rewritten to it, and a check in page.py fails the build if a card uses “plan review”, “plan writer”, “item's branch” or “Routine”. |
| 12 | Done | The rewording card is tagged “Real point, wording EXAMPLE”. The project's own stop rule example now uses a gap the records do show (a decision card has no record of when it was shown to you; P-005 §6 says it is computed). The stop card's cost no longer says “nothing you'd miss”: it gives the plain effect and says no further cost is recorded. The Model-Lab Build gate card carries “as it stood before your ruling of 22 November”. |

## The shape of a card

- **The idea**: What the project is delivering and why, in its own terms, as far as this step serves it.
- **Established / not yet**: What this step proved or found, and what it left open. For research and experiments, what the evidence actually showed.
- **Your choices**: Only where you decide: each choice, what it brings about, and anything it asks of you or risks for you.
- **How sure, and what would change it**: On any card with a recommendation: the confidence the record gives and what would change it, or “not recorded”.
- **Where the wording failed**: Only where a step failed on its words: the wording that failed, quoted; why, in plain words; the wording proposed; what it means; what it costs you.
- **What was challenged or tried**: Only where a record holds it: disagreements between agents, rounds that failed and why, routes dropped.
- **Loose ends**: Other things this step left to tidy, each with who settles it.
- **Next**: What happens next, and what your answer or the result leads to.
- **Heading**: Where the project is going, big picture.
- **Outlook**: Full cards only. One line about the idea and what is delivered, repeating only what is under Established, with its qualifiers.
- **What it took**: Only where a record holds it: AI sessions, rounds, elapsed time, how long it waited on you. Cost reads “not recorded” until it is.
- **Rolled up**: Routine steps (commits, check runs, helpers) as one line each on the step they serve.

Outlooks (about the idea and the deliverable only): **On plan**, the evidence so far supports the idea and the deliverable as planned; **Plan adjusted**, same idea and deliverable, a different way of getting there; **Rethinking**, the evidence can't support what we set out to show, so the idea or the hypothesis is being looked at again; **Ended**, the work is closed and does not go on in any form; **Can't say yet**, nothing tested yet, or the record that would tell is missing or unchecked. Rethinking is drawn neutral on the cards; the legend shows it neutral and soft red side by side for the owner to choose.

Marks, separate from the outlook: **Late**, later than expected. About time, not the idea; **Process fault**, a tool, a file or a step of the team's own process went wrong, not the idea; **Steps waived**, steps of the model left out by your ruling.

Kind marks: **In the model**, named in the operating model or the routing table; **In the records**, happens in these projects' records, but the model does not name it as a step; **A product's own**, in a product's own operating notes, not the model; **Not in the model yet**, no record or rule has it; kept because a project would plainly need it; **Full card**, its own card on the timeline, with the parts that apply; **Short card**, its own card with fewer parts: a step that matters but asks nothing of you; **Rolled up**, no card of its own: a line on the card of the step it serves.

## Glossary

- **The desk**: The live app on your phone, at needs-you (P-001). (not “Service-Desk”, which is its repository)
- **The timeline**: The project (P-005) adding a view of every event to the desk. (not the desk itself)
- **The plan**: A project's plan document. Its first part is the brief. (not a spec; “On plan” refers to this)
- **The brief**: The first part of the plan, which the Critic checks before the Design gate (the readiness check). (not the weekly status)
- **The weekly status**: The one-page status compiled by machine for you (the model calls it “the brief”). (not the project's brief)
- **A spec**: The checkable statement of what done means for part of the plan, scenario by scenario. (the records call its review the “plan review”; here it is the spec review)
- **Tests**: Written before the work by the test writer: visible locked tests and hidden ones the builder never sees. (the card word checks-wrong means these)
- **Automatic checks**: What runs on the builder's work and on a pull request: the form, the rules, the build and the tests. (not the tests themselves)
- **Gate**: One of the three rulings between phases: the Design, Build and Launch gates.
- **Round**: One try at passing a check. Three failed rounds bring in Triage and a stop card.
- **Strike**: A mark in the team's track record that the spec writer's work was at fault. Re-specify gives one; criteria-wrong and checks-wrong don't. These records show no other consequence.
- **Kill**: Ends a project at a gate. (one of five words for ending)
- **Stop**: Ends a project on a readiness card. (also the name of the stop card, which offers other choices)
- **Re-scope**: On a stop card: closes the work in the pipeline. In these records the aim then carried on another way (the desk, the card fix); the rules don't define it further.
- **Drop**: On a stop or failure card: closes the work. In these records it is the choice when the aim is given up; the rules don't define it further.
- **Closed**: The state after any of the four. All four are yours only and can't be undone. (outlook: Ended, unless the aim carries on)
- **Main**: The shared, finished version of a repository. A working branch holds a project's work not yet on main; the desk reads only main.
- **The preview**: The desk's test copy, seen only by you.
- **The read key**: The desk's read-only key to GitHub.
- **Join-up review**: The check that all the pieces fit together, closing Design and again closing Build.
- **Who works**: All AI sessions: the Chief of Staff (your lead AI assistant), the scheduler (the Orchestrator), the spec writer, the test writer, the builder, the reviewer, the Critic, Triage, the Researcher, the Source checker, the user stand-in. (no other names for these roles)
- **Outlook**: About the idea and what is delivered only. Time and the team's own faults get a mark instead.

## What the brief asked for, and where it is

- Each phase gate (Design, Build, Launch): Design gate: from finding out to designing; Build gate: approve what done means, and build; Launch gate: go live, and hand it over; Build passed as “nothing needed”
- Gate outcomes: proceed, hold, recycle, kill: A gate passed: proceed; A gate held; A gate recycled; A project killed at a gate
- Readiness check pass / fail: The brief passes its readiness check; The brief fails its readiness check
- Spec review pass / fail / third fail: The spec passes its review; The spec fails its review; The spec fails its review a third time
- Tests pass / fail / third fail: The tests pass their review; The tests fail their review; The tests fail their review a third time
- Build review pass / fail; launch review: The build passes independent review; The build fails independent review; The launch review
- Critic verdicts: The Critic's view of a gate case; The Critic reads a card cold; The right problem, and its risks; The brief fails its readiness check; The spec fails its review a third time; The tests fail their review
- Triage return and the stop card, each option; the budget stop: Triage traces why it failed three times; The stop rule: your call after three fails; A stop card from the session budget
- A failure card; stall; usage limit: The work could not go on; A step stalls; The AI account runs out of usage
- A question to you; deadlines and defaults; withdrawn; a ruling recorded: A question for you; A question with a deadline and a default; A question closed without your answer; Your ruling is recorded; Done at your request; A standing permission; A standing permission ends; Design options put to you
- Research question filed, memo back, source check pass / fail; sub-project; expert: A research question is filed; A research memo comes back; A source check passes; A source check fails; A fact is filed in the library; A fact goes past its shelf life; An expert's questions, and your answers; A research sub-project; A human expert is consulted
- Experiment registered, run, result (pass, fail, not judged), re-registered: An experiment is registered; An experiment runs; An experiment passes; An experiment fails; An experiment can't be judged; A test is registered again, changed
- Milestone started, reached, missed, reworded, added / dropped / moved: Work starts on a milestone; A milestone is reached; A milestone is missed; A milestone is reworded; A milestone is added, dropped or moved
- Spec drafted, frozen, superseded: A spec is drafted; A spec is frozen; A spec is replaced
- Pull request opened, ready, merged; commits; automatic checks: A pull request is opened; A pull request waits for your merge; A pull request is merged; A commit; A check run; The builder hands back the work; The automatic checks on the builder's work; The pieces fit together
- Deploy approved, live, handed over, graduated; rollback; incident; a fix for a live product: A deploy waits for your approval; It's live; Handed over: running, monitoring, feedback; A product graduates; A rollback; Something went wrong in use; A fix comes back for a live product
- Session start, helpers, handover, handover needed: A Chief of Staff session starts; A helper runs; A session hands over; A session needs a handover
- Value check, a miss, the project's own stop rule; scorecard: Success is defined; The weekly value check; A target is missed; The project's own stop rule fires; The scorecard
- A project started; closed or killed: A project starts; The right problem, and its risks; A project closes in the pipeline; A project killed at a gate
- Spend and credential requests: Spend needs your approval; A key or permission is needed
- The rules: changes, review, the weekly status, the cap, drift, same-model checks, corrections; the user stand-in: The operating model changes; The regular review of the rules; The weekly status; Work held back by the cap; Work that traces to no target; A checker on the same model as the doer; A record is corrected; The user stand-in's verdict
- Work that isn't software: draft, reader test, analysis: A draft is delivered; The reader test; An analysis is delivered

## Coverage

| Family | Kind | Mark | Form | On home | Carries | Examples | Record exists | Record missing |
|---|---|---|---|---|---|---|---|---|
| Starting a project | A project starts | In the model | Full card | yes | The idea, Established / not yet, Next, Heading, Outlook | real: The timeline (P-005), EXAMPLE: A business plan for a weekend coffee cart | The request file and your route ruling. | The idea log and your agreement to explore sit in the portfolio repository, so the desk can't show “An idea worth exploring” as reached (the model's own table says not recorded). |
| Starting a project | A fix comes back for a live product | In the model | Full card | yes | The idea, Established / not yet, Next, Outlook | EXAMPLE: The desk (P-001) | The model's rule. | No fix has come back yet; nothing marks which route a returning piece of work took. |
| Starting a project | Success is defined | In the model | Full card | no | The idea, Established / not yet, Next, Heading, Outlook | real: The timeline (P-005), EXAMPLE: A non-fiction book proposal | The V lines in section 6 of the plan. | No dated event marks the targets drafted or changed; only the gate ruling dates their approval. |
| Starting a project | An expert's questions, and your answers | In the model | Full card | yes | The idea, Established / not yet, Next, Heading, Outlook | real: The timeline (P-005) | The memo, its source check and your answers, verbatim. | The timeline reads Discovery-3 as not reached although these records exist (gate case 2, appendix): nothing joins the answers to the milestone. |
| Starting a project | The right problem, and its risks | In the model | Full card | no | The idea, Established / not yet, What was challenged or tried, Next, Outlook, What it took | real: The screening of new agent methods (Model-Lab P-002) | The plan's sections and the Critic's rounds. | The model's table: both milestones are not recorded as reached. |
| Phase gates | Design gate: from finding out to designing | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Heading, Outlook | real: The timeline (P-005), EXAMPLE: Which customers are about to leave | The gate case, the Critic's view, the card and your ruling. | What each choice brings is only in the case's prose; no record holds it as a field (round 9, answer 7). The Critic's view sits on the project's working branch, not main. |
| Phase gates | Build gate: approve what done means, and build | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Heading, Outlook | real: The card fix (P-003), real: The screening of new agent methods (Model-Lab P-002) | Case, Critic's views, card, ruling. | “Not needed: you are the user” for the user stand-in is in the ruling's text, not a field the card can read. |
| Phase gates | Build passed as “nothing needed” | In the model | Short card | no | Established / not yet, Next | EXAMPLE: A non-fiction book proposal | The route and the case's form. | Never used here. |
| Phase gates | Launch gate: go live, and hand it over | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Heading, Outlook | real: The desk (P-001) | The case, your ruling, the deploy run and who approved it. | No record shows the product live (the model's table: “It's live”, not recorded); it is in the ruling's text only. |
| Phase gates | A gate passed: proceed | In the model | Short card | no | Established / not yet, Next, Heading | real: The timeline (P-005) | The decision file and the scheduler's log line. | Nothing. |
| Phase gates | A gate held | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | Your ruling with its reason. | Nothing. |
| Phase gates | A gate recycled | In the model | Short card | no | Established / not yet, Next, Heading | real: The card fix (P-003) | Ruling, reason and phase (“Into: Design”); the scheduler logs the iteration. | Nothing. |
| Phase gates | A project killed at a gate | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | EXAMPLE: A business plan for a weekend coffee cart | A ledger type for kills; the gate's decision file. | No kill is recorded in these projects yet; where its lessons go is not recorded. |
| Phase gates | The Critic's view of a gate case | In the model | Rolled up | no | Rolled up | real: The timeline (P-005) | The Critic's view, verbatim. | On the project's working branch only; the desk reads main. |
| Phase gates | The user stand-in's verdict | In the model | Short card | no | Established / not yet, Next | EXAMPLE: A booking app for a dog-walking business | The form for the verdict (docs/gates/_USER.md). | Never used here: you are the user on every project so far. |
| Checking the plan | The brief passes its readiness check | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The scheduler's log line and the Critic's return. | The return is on the project's working branch. |
| Checking the plan | The brief fails its readiness check | In the model | Full card | yes | The idea, Established / not yet, Where the wording failed, Your choices, Next, Outlook | real: The timeline (P-005), real: The home-screen widget (P-004) | The card, the Chief of Staff's notes (P-005), the Critic's return (working branch). | The failing wording and its fix are only in the notes' prose; for P-004, no notes and no return on main. |
| Checking the plan | A spec is drafted | In the model | Short card | no | The idea, Established / not yet, Next, Rolled up | real: The timeline (P-005) | The spec file and its commits. | No plain summary of what the spec promises; the card would need one line per criterion group. |
| Checking the plan | The spec passes its review | In the model | Short card | no | Established / not yet, Next | real: The card fix (P-003) | The verdict, verbatim. | Nothing. |
| Checking the plan | The spec fails its review | In the model | Short card | no | Established / not yet, Next, What it took | real: The timeline (P-005) | The scheduler's log and the review. | The findings are on the working branch. |
| Checking the plan | The spec fails its review a third time | In the model | Full card | no | The idea, Established / not yet, Where the wording failed, Loose ends, Next, Outlook | real: The timeline (P-005) | The review verbatim, with spec line numbers. | The failed and proposed wording as fields; the review lives on the project's working branch. |
| Checking the plan | A spec is frozen | In the model | Short card | no | Established / not yet, Next | real: The card fix (P-003) | The spec's status line and the freeze commit. | Nothing. |
| Checking the plan | A spec is replaced | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The status file and the ledger entry. | Nothing. |
| Checking the plan | The Critic reads a card cold | In the model | Rolled up | no | Rolled up | real: The home-screen widget (P-004) | Each round, verbatim. | Nothing. |
| Checking the plan | The pieces fit together | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The rows inside the spec's review. | No record marks the join-up review done (the model's table: not recorded). |
| Building and reviewing | The tests pass their review | In the model | Short card | no | Established / not yet, Next | real: The card fix (P-003) | The Critic's return. | Nothing. |
| Building and reviewing | The tests fail their review | In the model | Short card | no | Established / not yet, Next | real: The card fix (P-003) | The scheduler's log. | The findings are on the working branch. |
| Building and reviewing | The tests fail their review a third time | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | real: The card fix (P-003) | The Critic's rounds and the notes. | Nothing for the card; the hidden tests stay unreadable by design. |
| Building and reviewing | The builder hands back the work | In the model | Short card | no | The idea, Established / not yet, Next, Rolled up | real: The operating model | Commits and the merge. | A plain line of what the change does; today it comes from the pull request's title. |
| Building and reviewing | The automatic checks on the builder's work | In the model | Short card | no | Established / not yet, Next, What it took | real: The card fix (P-003), real: The card fix (P-003) | The scheduler's log and the check output. | Nothing. |
| Building and reviewing | A commit | In the model | Rolled up | no | Rolled up | real: The timeline (P-005) | GitHub's own record: author, time, message, trailers. | Nothing. |
| Building and reviewing | A check run | In the model | Rolled up | no | Rolled up | real: The operating model, EXAMPLE: The timeline (P-005) | GitHub's check runs. | GitHub deletes them after 90 days; the copying job (Q-028) waits on your approval. |
| Building and reviewing | The build passes independent review | In the model | Short card | no | Established / not yet, Next | real: The operating model | The verdict, verbatim. | One line of what the reviewer tried. |
| Building and reviewing | The build fails independent review | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | real: The home-screen widget (P-004) | The reviewer's verdict. | Nothing. |
| Building and reviewing | A pull request is opened | In the model | Rolled up | no | Rolled up | real: The timeline (P-005) | GitHub's record. | Nothing. |
| Building and reviewing | A pull request waits for your merge | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook, Rolled up | real: The operating model | GitHub's record, its checks and the review file. | The owner's-verdict rule is met only after the merge, so the desk would read it as met by the merge (round 9, records item). |
| Building and reviewing | A pull request is merged | In the model | Short card | no | Established / not yet, Next | real: The operating model | GitHub's record. | Nothing. |
| Building and reviewing | A step stalls | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | The scheduler's log. | Nothing. |
| Building and reviewing | The launch review | In the model | Short card | no | Established / not yet, Next | real: The desk (P-001), EXAMPLE: The timeline (P-005) | The review file. | P-001's launch review ran outside the pipeline, by your ruling. |
| Stops and failures | Triage traces why it failed three times | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | Triage's return, verbatim. | On the project's working branch only. |
| Stops and failures | The stop rule: your call after three fails | In the model | Full card | yes | The idea, Established / not yet, Where the wording failed, Loose ends, Your choices, Next, Heading, Outlook | real: The timeline (P-005), real: The screening of new agent methods (Model-Lab P-002) | The card, the Chief of Staff's notes, the review and Triage (working branch), your ruling. | The failed and proposed wording, the plain reading and the cost are only in prose; no field holds them (round 9, answer 9). |
| Stops and failures | A stop card from the session budget | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook, What it took | EXAMPLE: The timeline (P-005) | The rule and the log. | Never raised here; no record says why a budget ran out. |
| Stops and failures | The work could not go on | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | real: The card fix (P-003) | The card and notes. | Nothing. |
| Stops and failures | The AI account runs out of usage | In the model | Full card | yes | Established / not yet, Your choices, Next, Outlook | EXAMPLE: All projects | The scheduler's log line “usage-limit”. | Never happened here; the pause before the card shows nowhere today. |
| Stops and failures | A project closes in the pipeline | In the model | Full card | no | The idea, Established / not yet, What was challenged or tried, Next, Outlook, What it took | real: The card fix (P-003) | Your ruling, the notes with both sides, the status file and the scheduler's log. | Triage's return is on the working branch; the outside build has no card or record yet. |
| Research | A research question is filed | In the model | Short card | no | The idea, Established / not yet, Next | real: The timeline (P-005) | The question and its request. | Which milestone it serves (the Critic noted neither file says). |
| Research | A research memo comes back | In the model | Full card | no | The idea, Established / not yet, Next, Heading, Outlook | real: The timeline (P-005), EXAMPLE: A review of the evidence on four-day weeks | The memo with its summary. | Which statements are load-bearing for the plan; today the plan's section 7 says it. |
| Research | A source check passes | In the model | Short card | no | Established / not yet, Next, Rolled up, What it took | real: The timeline (P-005) | The verdict, verbatim. | Nothing. |
| Research | A source check fails | In the model | Full card | no | Established / not yet, Where the wording failed, Next, Outlook | real: The screening of new agent methods (Model-Lab P-002) | Every round, verbatim. | The earlier sentence itself, quoted. |
| Research | A fact is filed in the library | In the model | Rolled up | no | Rolled up | real: The timeline (P-005) | The library entries. | Shelf lives are still open in the model. |
| Research | A research sub-project | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | EXAMPLE: Which customers are about to leave | The rule. | Never used here; the cap's number is open. |
| Research | A human expert is consulted | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | EXAMPLE: A business plan for a weekend coffee cart | The rule. | Never used here. |
| Experiments | An experiment is registered | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | real: The home-screen widget (P-004) | The registration and its frozen line. | A plain one-line hypothesis; today it is drawn from the Hypothesis section. |
| Experiments | An experiment runs | In the model | Rolled up | no | Rolled up | real: The home-screen widget (P-004) | The result's run line. | No event when a run starts; only the result dates it. |
| Experiments | An experiment passes | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | real: The desk (P-001) | The result table. | No plain verdict line; the pass is per row. |
| Experiments | An experiment fails | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | EXAMPLE: A business plan for a weekend coffee cart | The result file form. | No experiment here has failed outright yet. |
| Experiments | An experiment can't be judged | In the model | Full card | yes | The idea, Established / not yet, Next, Heading, Outlook | real: The home-screen widget (P-004) | The result with its plain opening. | Nothing. |
| Experiments | A test is registered again, changed | In the model | Short card | no | Established / not yet, Next | real: The home-screen widget (P-004) | Both registrations and your ruling. | No field links the two; the link is in prose. |
| Milestones | Work starts on a milestone | Not in the model yet | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | “Taken on” lines and sprints naming their milestone. | No record dates a start; the desk would infer it from the first sprint, marked as reconstructed. |
| Milestones | A milestone is reached | In the model | Full card | no | The idea, Established / not yet, Next, Heading, Outlook | real: The desk (P-001) | Your acceptance record. | For six standard milestones the model's own table says not recorded. |
| Milestones | A milestone is missed | Not in the model yet | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | Nothing in v3: milestones have no dates. | A date per milestone, if you want this card. |
| Milestones | A milestone is reworded | In the model | Full card | no | The idea, Where the wording failed, Next, Outlook | real point, EXAMPLE wording: The timeline (P-005) | The plan's milestone lines. | No record of a rewording as an event. |
| Milestones | A milestone is added, dropped or moved | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | EXAMPLE: The timeline (P-005) | The plan's milestone lines. | No dated record of a change; the plan's history only. |
| Your asks and rulings | A question for you | In the model | Full card | yes | The idea, Established / not yet, Your choices, How sure, and what would change it, Next, Heading, Outlook, Rolled up | real: The home-screen widget (P-004) | The question, options as put, your answer. | What each option brings is in long prose; a card needs one line each. |
| Your asks and rulings | A question with a deadline and a default | In the model | Full card | yes | The idea, Established / not yet, Your choices, How sure, and what would change it, Next, Outlook | real: The card fix (P-003) | The question's DEFAULT and TIMEOUT lines, and the answer record. | The deadline isn't read by the desk; nothing shows a default coming. |
| Your asks and rulings | A question closed without your answer | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | The pull request that deletes the question. | Not read by the desk; a withdrawn question simply disappears. |
| Your asks and rulings | Your ruling is recorded | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The decision file. | Nothing. |
| Your asks and rulings | Done at your request | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The proxy line in the decision file. | The brief's list of proxy actions is not read by the desk yet. |
| Your asks and rulings | A standing permission | In the model | Short card | no | Established / not yet | real: All projects | The ledger and the workflow. | Nothing. |
| Your asks and rulings | Design options put to you | In the records | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | real: The timeline (P-005) | The round's record with your words. | Design answers are recorded in the session, not filed first as questions, and the record says so. |
| Going live | A deploy waits for your approval | In the model | Full card | yes | The idea, Established / not yet, Your choices, Next, Outlook | real: The desk (P-001) | GitHub's deployment and its reviewer. | The read key lacks deployment read permission until you add it. |
| Going live | It's live | In the model | Short card | no | Established / not yet, Next | real: The desk (P-001) | The ruling's “Go-live” line. | No record of its own; the model's table says not recorded. |
| Going live | A product graduates | In the model | Short card | no | Established / not yet, Next, Heading | real: The desk (P-001) | The ruling and the handover package. | The lessons at handover (the model's table: not recorded). |
| Going live | Handed over: running, monitoring, feedback | In the model | Short card | no | Established / not yet, Next | real: The desk (P-001) | The package and its monitoring section. | The model's table: “an operating team is in place” is not recorded. |
| Going live | A rollback | A product's own | Full card | yes | The idea, Established / not yet, Next, Outlook | EXAMPLE: The desk (P-001) | The operating notes' steps. | No event is written when one happens; GitHub's deployments would show it. |
| Going live | Something went wrong in use | In the model | Full card | yes | The idea, Established / not yet, Next, Outlook | EXAMPLE: The desk (P-001) | The ledger's types. | No route makes a card for an incident, and none is recorded. |
| Sessions and handovers | A Chief of Staff session starts | In the model | Short card | no | Established / not yet, Next | real: The timeline (P-005) | The start line. | Nothing. |
| Sessions and handovers | A helper runs | In the model | Rolled up | no | Rolled up | real: Service-Desk | Helper lines. | What each helper was asked, in a line. |
| Sessions and handovers | A session hands over | In the model | Full card | yes | The idea, Established / not yet, Next, Heading, Outlook | real: The timeline (P-005) | The handoff and the end line. | Usage figures are null: a session can't read its own tokens or cost. |
| Sessions and handovers | A session needs a handover | In the records | Short card | yes | Established / not yet, Next | EXAMPLE: The timeline (P-005) | The desk's design of the flag. | No record holds it; sessions would need to record it. |
| Value, money and the rules | The weekly value check | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | EXAMPLE: The timeline (P-005) | The rules for measuring. | No weekly report has been filed yet; where it goes is ruled for P-001 only (the portfolio). |
| Value, money and the rules | A target is missed | In the model | Full card | yes | The idea, Established / not yet, Next, Outlook | EXAMPLE: The timeline (P-005) | The sender's run logs (90 days). | The device log of when the timeline was open. |
| Value, money and the rules | The project's own stop rule fires | In the model | Full card | yes | The idea, Established / not yet, Your choices, How sure, and what would change it, Next, Outlook | EXAMPLE: The timeline (P-005) | The rule in the plan. | No route makes a card for it; today it would come as a question. |
| Value, money and the rules | Spend needs your approval | In the model | Full card | yes | The idea, Established / not yet, Your choices, How sure, and what would change it, Next, Outlook | real: The timeline (P-005) | The open item in the plan. | The price, and a recommendation. |
| Value, money and the rules | A key or permission is needed | In the model | Full card | yes | The idea, Established / not yet, Your choices, How sure, and what would change it, Next, Outlook | real: The timeline (P-005) | Your ruling and the plan. | No event when a permission is added. |
| Value, money and the rules | The operating model changes | In the model | Full card | no | The idea, Established / not yet, Next, Outlook | real: The operating model | The release and each adoption's ledger entry. | The regular rule review's timing is still open in the model. |
| Value, money and the rules | The weekly status | In the model | Rolled up | no | Rolled up | EXAMPLE: All projects | The digest. | The desk doesn't read the brief yet. |
| Value, money and the rules | Work held back by the cap | Not in the model yet | Short card | no | Established / not yet, Next | EXAMPLE: The home-screen widget (P-004) | The rule. | The number, and any record of a hold. |
| Value, money and the rules | A record is corrected | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The desk (P-001) | The ledger's form. | No correction recorded yet; 53 entries are rulings or delegations. |
| Value, money and the rules | A fact goes past its shelf life | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | Library entries with their dates. | Shelf lives are still open in the model, so nothing goes stale yet. |
| Value, money and the rules | A standing permission ends | In the model | Short card | yes | Established / not yet, Next | EXAMPLE: All projects | The ledger's delegation entries. | The desk doesn't read end dates. |
| Value, money and the rules | The regular review of the rules | Not in the model yet | Short card | yes | Established / not yet, Next | EXAMPLE: All projects | The rule. | How often is open in the model; none has run. |
| Value, money and the rules | The scorecard | Not in the model yet | Short card | no | Established / not yet, Next | EXAMPLE: All projects | The rule. | How portfolio value is weighed is open; targets wait on a baseline. |
| Value, money and the rules | Work that traces to no target | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | The check's rule. | Not read by the desk. |
| Value, money and the rules | A checker on the same model as the doer | In the model | Short card | no | Established / not yet, Next | EXAMPLE: The timeline (P-005) | Records that name the model. | Not read by the desk. |
| Other kinds of work | A draft is delivered | Not in the model yet | Full card | no | The idea, Established / not yet, Next, Outlook | EXAMPLE: A non-fiction book proposal | The playbook's line. | No event in the model; the writing playbook isn't written yet. |
| Other kinds of work | The reader test | In the model | Full card | no | The idea, Established / not yet, Where the wording failed, Next, Outlook | EXAMPLE: A non-fiction book proposal | The playbook's line. | Never run here; the rubric's form isn't written. |
| Other kinds of work | An analysis is delivered | Not in the model yet | Full card | no | The idea, Established / not yet, Next, Heading, Outlook | EXAMPLE: Which customers are about to leave | The playbook's line. | No event in the model; nothing marks an analysis as delivered. |

## Not in the model yet

- Work starts on a milestone (Milestones): No record dates a start; the desk would infer it from the first sprint, marked as reconstructed.
- A milestone is missed (Milestones): A date per milestone, if you want this card.
- Work held back by the cap (Value, money and the rules): The number, and any record of a hold.
- The regular review of the rules (Value, money and the rules): How often is open in the model; none has run.
- The scorecard (Value, money and the rules): How portfolio value is weighed is open; targets wait on a baseline.
- A draft is delivered (Other kinds of work): No event in the model; the writing playbook isn't written yet.
- An analysis is delivered (Other kinds of work): No event in the model; nothing marks an analysis as delivered.

## Kinds outside the model's own steps

- Design options put to you: in the records (decisions/questions/P-005-design-round-9.md; Operating model §8 Design references (L-0130))
- A rollback: a product's own (docs/handover/desk-operations.md “Rolling back”)
- A session needs a handover: in the records (docs/design/library/components/HandoverFlag/README.md (round 8, answer 28))

## Across kinds of project

Examples from projects other than software:

- A project starts: A business plan for a weekend coffee cart (business plan (not software); EXAMPLE)
- Success is defined: A non-fiction book proposal (writing; EXAMPLE)
- The right problem, and its risks: The screening of new agent methods (Model-Lab P-002) (research method; real)
- Design gate: from finding out to designing: Which customers are about to leave (data and analysis; EXAMPLE)
- Build gate: approve what done means, and build: The screening of new agent methods (Model-Lab P-002) (research method; real)
- Build passed as “nothing needed”: A non-fiction book proposal (writing; EXAMPLE)
- A project killed at a gate: A business plan for a weekend coffee cart (business plan (not software); EXAMPLE)
- The stop rule: your call after three fails: The screening of new agent methods (Model-Lab P-002) (research; real)
- The AI account runs out of usage: All projects (portfolio; EXAMPLE)
- A research memo comes back: A review of the evidence on four-day weeks (research only; EXAMPLE)
- A source check fails: The screening of new agent methods (Model-Lab P-002) (research; real)
- A research sub-project: Which customers are about to leave (data and analysis; EXAMPLE)
- A human expert is consulted: A business plan for a weekend coffee cart (business plan (not software); EXAMPLE)
- An experiment fails: A business plan for a weekend coffee cart (business plan (not software); EXAMPLE)
- A standing permission: All projects (rules; real)
- The weekly status: All projects (portfolio; EXAMPLE)
- A standing permission ends: All projects (rules; EXAMPLE)
- The regular review of the rules: All projects (rules; EXAMPLE)
- The scorecard: All projects (rules; EXAMPLE)
- A draft is delivered: A non-fiction book proposal (writing; EXAMPLE)
- The reader test: A non-fiction book proposal (writing; EXAMPLE)
- An analysis is delivered: Which customers are about to leave (data and analysis; EXAMPLE)

## Where each kind comes from

### Starting a project

- **A project starts**: Operating model §4, stage 1 Capture; §3 Graduation and re-entry; intake/requests/P-005.toml; decisions/questions/P-005-route.md
- **A fix comes back for a live product**: Operating model §3 Graduation and re-entry; §4 Freeze gate
- **Success is defined**: Operating model §4, Discovery-2; §2 (never delegable); docs/projects/P-005.md §6
- **An expert's questions, and your answers**: Operating model §4 Groundwork research (S-020); research/Q-022-memo.md, Q-022-source-check.md; decisions/questions/P-005-groundwork-shortlist.md
- **The right problem, and its risks**: Operating model §4, Discovery-4 and Discovery-6; Model-Lab docs/projects/P-002.md §2 and §7; Model-Lab reviews/P-002-problem-premortem/critic.md

### Phase gates

- **Design gate: from finding out to designing**: Operating model §2, §4 Phase gates (S-024); governance/ROUTING.toml routes dor-pass, case-ready, gate-view; gates.dor; docs/gates/P-005/design-gate-2-case.md; reviews/P-005/_design-gate-2-critic.md (item/P-005)
- **Build gate: approve what done means, and build**: Operating model §4 Phase gates; Freeze gate (D-043); governance/ROUTING.toml route plan-pass, gates.criteria; docs/gates/P-003/build-gate-3-case.md; Model-Lab decisions/questions/P-002-build-gate.md
- **Build passed as “nothing needed”**: Operating model §3 Phases; governance/ROUTING.toml route freeze-nothing-needed
- **Launch gate: go live, and hand it over**: Operating model §3 Graduation; §4 Phase gates; governance/ROUTING.toml route launch-pass, gates.launch (no proxy on approve or proceed); docs/gates/P-001/launch-gate-1-case.md; decisions/questions/P-001-graduation.md
- **A gate passed: proceed**: governance/ROUTING.toml gates.*; decisions/P-005/dor-3.md
- **A gate held**: governance/ROUTING.toml gates.dor; decisions/P-005/dor-2.md and -notes.md
- **A gate recycled**: Operating model §3 Iterations; decisions/P-003/criteria-8.md and -notes.md
- **A project killed at a gate**: Operating model §2 (kills never delegable), §4; governance/ROUTING.toml [proxy] refused
- **The Critic's view of a gate case**: Operating model §4 Phase gates; governance/ROUTING.toml routes case-ready, gate-view; reviews/P-005/_design-gate-2-critic.md (item/P-005)
- **The user stand-in's verdict**: Operating model §4 The user representative (S-025); governance/ROUTING.toml routes user-step, user-view; docs/gates/_USER.md

### Checking the plan

- **The brief passes its readiness check**: Operating model §4 Definition of ready (D-052); governance/ROUTING.toml route dor-pass
- **The brief fails its readiness check**: governance/ROUTING.toml route dor-fail, gates.dor-fail; queue/P-005-dor-fail-1.md, decisions/P-005/dor-fail-1-notes.md; queue/P-004-dor-fail-1.md
- **A spec is drafted**: Operating model §4 stage 3 Define; governance/ROUTING.toml route define-to-plan-review; the mockup's 14 November events
- **The spec passes its review**: governance/ROUTING.toml route plan-pass; reviews/S-007/plan.md
- **The spec fails its review**: governance/ROUTING.toml route plan-fail; dispatch-log/2026-11.jsonl, 14 November; the mockup's 14 November events
- **The spec fails its review a third time**: governance/ROUTING.toml routes plan-fail, third-fail; reviews/S-012/plan.md (item/P-005)
- **A spec is frozen**: Operating model §4 Freeze gate (D-043); governance/ROUTING.toml routes freeze-frozen, freeze-nothing-needed; decisions/P-003/failure-10-notes.md
- **A spec is replaced**: governance/ROUTING.toml gates.stop (re-specify, criteria-wrong); status/P-005.toml (superseded S-010, S-011)
- **The Critic reads a card cold**: Operating model §2 Decision cards (D-019); reviews/P-004-widget-next-step/critic.md
- **The pieces fit together**: Operating model §4 Design-5, Build-5; reviews/S-012/plan.md finding 4; reviews/S-001/_reviewer-build.md

### Building and reviewing

- **The tests pass their review**: Operating model §4 Build-1; governance/ROUTING.toml route checks-pass; dispatch-log/2026-11.jsonl, 11 November
- **The tests fail their review**: governance/ROUTING.toml route checks-fail; dispatch-log/2026-11.jsonl, 9 November; decisions/P-003/stop-11-notes.md
- **The tests fail their review a third time**: Operating model §4 stage 4; Build-1; governance/ROUTING.toml routes checks-to-critic, checks-pass, checks-fail; decisions/P-003/stop-11-notes.md
- **The builder hands back the work**: Operating model §5 The Orchestrator (D-045); governance/ROUTING.toml route build-to-checks; the mockup's operating-model events, 14 November
- **The automatic checks on the builder's work**: governance/ROUTING.toml routes build-to-checks, checks-run-pass, checks-run-fail; dispatch-log/2026-11.jsonl, 11 and 12 November; decisions/P-003/stop-14-notes.md
- **A commit**: docs/projects/P-005.md §1, the key's GitHub kinds
- **A check run**: docs/projects/P-005.md §1; round 9, answers 3 and 4 (each check named); the mockup's PR #58 checks
- **The build passes independent review**: governance/ROUTING.toml route review-pass; the mockup's 14 November events
- **The build fails independent review**: governance/ROUTING.toml route review-fail; experiments/EXP-007-widget-refresh.md, draft 5 notes
- **A pull request is opened**: docs/projects/P-005.md §1; Operating model §3 Tasks and steps (S-034)
- **A pull request waits for your merge**: Operating model §2 Approvals; §5 automatic merges (D-067); round 9, answers 3 and 4; the mockup's PR #58
- **A pull request is merged**: docs/projects/P-005.md §1; Operating model §2 delegation (asks-merge, S-033)
- **A step stalls**: Operating model §5 The Orchestrator (retries stalled work once); governance/ROUTING.toml [limits] stall_grace_minutes 15
- **The launch review**: governance/ROUTING.toml routes launch-to-review, launch-pass, launch-fail; docs/gates/P-001/launch-gate-1-case.md

### Stops and failures

- **Triage traces why it failed three times**: Operating model §4 Stop rule (D-044); governance/ROUTING.toml routes third-fail, triage-return; triage/P-005.md (item/P-005)
- **The stop rule: your call after three fails**: Operating model §4 Stop rule (D-044); governance/ROUTING.toml gates.stop; decisions/P-005/stop-5.md, stop-5-notes.md; reviews/S-011/plan.md (item/P-005); Model-Lab decisions/questions/P-002-q017-memo-stop.md
- **A stop card from the session budget**: governance/ROUTING.toml [limits] budget_per_stage = 12; Operating model specs/S-012 AC4, AC7
- **The work could not go on**: governance/ROUTING.toml routes malformed-return, no-route, gates.failure; queue/P-001-failure-5.md; decisions/P-003/failure-10-notes.md
- **The AI account runs out of usage**: governance/ROUTING.toml [limits] usage_limit_hours = 24; Operating model specs/S-012 AC8
- **A project closes in the pipeline**: governance/ROUTING.toml gates.stop; decisions/P-003/stop-16.md, -notes.md; status/P-003.toml (closed)

### Research

- **A research question is filed**: Operating model §6 The knowledge method (D-032, D-055); intake/requests/Q-028.toml, research/Q-028.md
- **A research memo comes back**: Operating model §6; research/Q-028-memo.md
- **A source check passes**: governance/ROUTING.toml routes research-to-source, source-pass; research/Q-028-source-check.md
- **A source check fails**: governance/ROUTING.toml route source-fail; Model-Lab research/Q-017-source-check.md, round 2
- **A fact is filed in the library**: Operating model §6 The library (D-031); library/
- **A research sub-project**: Operating model §4 Research sub-projects (D-051)
- **A human expert is consulted**: Operating model §6 The knowledge method, depth 5

### Experiments

- **An experiment is registered**: Operating model §6 The experiment playbook (D-047); experiments/_REGISTRATION.md; experiments/EXP-008-widget-refresh-documents.md
- **An experiment runs**: Operating model §6; docs/handover/experiments/EXP-007-result.md (run line)
- **An experiment passes**: docs/handover/experiments/EXP-001-result.md; experiments/EXP-001-o3-cpu-walltime.md
- **An experiment fails**: Operating model §6
- **An experiment can't be judged**: docs/handover/experiments/EXP-007-result.md
- **A test is registered again, changed**: Operating model §6; decisions/questions/P-004-widget-next-step.md; EXP-007 → EXP-008

### Milestones

- **Work starts on a milestone**: Operating model §3 Milestones, sprints and steps
- **A milestone is reached**: Operating model §4 Standard milestones (the “shown reached by” column); decisions/questions/P-001-m2-accept.md
- **A milestone is missed**: decisions/questions/P-001-m3b-launch-date.md (a date P-001 had)
- **A milestone is reworded**: Operating model §3 Why and context (S-032); reviews/P-005/_design-gate-2-critic.md (M7)
- **A milestone is added, dropped or moved**: Operating model §3 Milestones, sprints and steps; Why and context

### Your asks and rulings

- **A question for you**: Operating model §2 Every ask is filed (S-033); decisions/questions/P-004-widget-next-step.md
- **A question with a deadline and a default**: Operating model §2 Every ask is filed (S-033); questions/_TEMPLATE.md (DEFAULT, TIMEOUT); decisions/questions/P-003-baseline-runner.md; decisions/P-003/stop-16-notes.md
- **A question closed without your answer**: Operating model §2 Four channels (Questions); Every ask is filed (S-033)
- **Your ruling is recorded**: Operating model §2 Approvals (D-066); decisions/P-005/stop-5.md
- **Done at your request**: Operating model §2 Approvals (D-066); governance/ROUTING.toml [proxy] refused; decisions/P-005/dor-fail-1-notes.md
- **A standing permission**: Operating model §2 Delegation grants (D-012, D-058, S-033)
- **Design options put to you**: decisions/questions/P-005-design-round-9.md; Operating model §8 Design references (L-0130)

### Going live

- **A deploy waits for your approval**: .github/workflows/desk-deploy.yml; decisions/questions/P-001-graduation.md (go-live run)
- **It's live**: Operating model §4 Launch-1 (not recorded); decisions/questions/P-001-graduation.md
- **A product graduates**: Operating model §3 Graduation and re-entry; docs/handover/service-desk.md
- **Handed over: running, monitoring, feedback**: Operating model §4 Launch-2 to Launch-4; docs/handover/service-desk.md
- **A rollback**: docs/handover/desk-operations.md “Rolling back”
- **Something went wrong in use**: docs/LEDGER.md entry types (incident, postmortem)

### Sessions and handovers

- **A Chief of Staff session starts**: Operating model §8 Chief of Staff sessions (S-033); sessions/chief-of-staff/
- **A helper runs**: sessions/chief-of-staff/*.jsonl “helper” lines
- **A session hands over**: Operating model §5 The Chief of Staff (L-0160); docs/handoff/2026-11-27-chief-of-staff-p005-19.md
- **A session needs a handover**: docs/design/library/components/HandoverFlag/README.md (round 8, answer 28)

### Value, money and the rules

- **The weekly value check**: docs/projects/P-005.md §6; decisions/questions/P-001-m3b-weekly-file.md, -weekly-red.md
- **A target is missed**: docs/projects/P-005.md §6 (a miss)
- **The project's own stop rule fires**: docs/projects/P-005.md §6 Stop rule
- **Spend needs your approval**: Operating model §2 Approvals; docs/projects/P-005.md (paid alarm standards, research R3)
- **A key or permission is needed**: Operating model §2 (credentials are your own click); docs/projects/P-005.md §7 (two key permissions)
- **The operating model changes**: Operating model §10 How rules change (D-025, D-026); docs/LEDGER.md adoption entries; the mockup's PR #58
- **The weekly status**: Operating model §2 Four channels (D-039); docs/DIGEST.md
- **Work held back by the cap**: Operating model §3 The cap (the number is open)
- **A record is corrected**: docs/LEDGER.md (append-only; type correction)
- **A fact goes past its shelf life**: Operating model §6 The library (D-031)
- **A standing permission ends**: Operating model §2 Delegation grants
- **The regular review of the rules**: Operating model §10 How rules change (D-026, how often is open)
- **The scorecard**: Operating model §10 Scorecard (D-024; how portfolio value is weighed is open)
- **Work that traces to no target**: Operating model §4 Traceability (D-035); §9 Enforcement
- **A checker on the same model as the doer**: Operating model §5 Model diversity (D-056)

### Other kinds of work

- **A draft is delivered**: Operating model §7 Playbooks (writing: audience, purpose, a scoring rubric)
- **The reader test**: Operating model §7 Playbooks (writing: a reader test against the rubric)
- **An analysis is delivered**: Operating model §7 Playbooks (research and analysis: the question and evidence standard; Source checker)

## Rebuild

`python3 docs/design/cards/source/page.py` checks the cards against the glossary, then writes `index.html` and this README.
