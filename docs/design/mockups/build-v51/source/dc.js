  /* ================= v51: every card decoded in plain words (round 9, answers 7 to 12; decisions/questions/P-005-design-round-9.md).
     The owner approved the card map (docs/design/cards/: "Yes perfect, please record it for the building session and additionally begin
     building the full mockup"); the aim, in their words: "open the black box that is all of my AI subagents". So every sheet that opens from
     a row or an event shows the full decoded card for its kind (the parts that apply, in the card map's order: the idea, established / not
     yet, where the wording failed, what was challenged or tried, loose ends, your choices and what each brings, how sure, next, heading, the
     outlook, what it took, rolled up), keeping its working controls; home's priority list and the event list show the short form (what it
     is, the outlook mark, and on home what your answer brings); commits and check runs roll up into one line on the step they serve.
     The content is the card map's (docs/design/cards/source/cards.json), matched to the mockup's own events and kept to the mockup's clock
     (14 Nov, 11:25 am, Chicago time): nothing later is brought in. Where the map has no example for an event here, the card is written from
     the event's own data in the same shape and marked EXAMPLE ("wording example" where the points are real and only the wording is new).
     Outlooks: On plan, Plan adjusted, Rethinking (drawn neutral, the owner's choice of colour still open), Ended, Can't say yet; marks: Late,
     Process fault, Steps waived. Elements are found by data attributes and classes, never by their words. ================= */
  var DC_EX = ' <i class="pw-ex">example</i>', DC_WEX = ' <i class="pw-ex">wording example</i>';
  var DCO = { on: ['On plan', 'The evidence so far supports the idea and the deliverable as planned.'],
    adj: ['Plan adjusted', 'Same idea and deliverable, a different way of getting there.'],
    re: ['Rethinking', 'The evidence can’t support what we set out to show, so the idea or the hypothesis is being looked at again.'],
    ended: ['Ended', 'The work is closed and does not go on in any form.'],
    cantsay: ['Can’t say yet', 'Nothing tested yet, or the record that would tell is missing or unchecked.'] };
  var DCM = { late: ['Late', 'Later than expected. About time, not the idea.'], fault: ['Process fault', 'A tool, a file or a step of the team’s own process went wrong, not the idea.'],
    waived: ['Steps waived', 'Steps of the model left out by your ruling.'] };
  var DC_RE_RED = false;   /* the owner's open choice for Rethinking: neutral (drawn) or soft red; the library shows both */

  /* ---------- the cards, from docs/design/cards/source/cards.json, on the mockup's clock ---------- */
  var STOP_IDEA = 'Each thing that needs you reaches your phone once, and again only when it has really changed or come back.';
  var TL_HEAD = 'Design proves the records can carry it (M6). Build makes the one timeline (M7), puts what needs you first (M8), takes in the related desk work (M9) and replaces the desk’s screens (M10).';
  var DCC = {
    gate: { kind: 'Design gate: from finding out to designing', form: 'full', tag: 'real', ico: 'gate',
      short: ['Move the timeline from finding out into designing?', 'The brief passed; two tests decide in Design'],
      yield: 'Proceed starts Design: scenarios written, the two tests run (E1, E2), a reviewed plan back to you at the Build gate. No new spend.',
      outlook: 'on', title: 'Is the timeline worth designing?', when: '13 Nov, 8:49 am · case 2 · waits on you',
      note: 'As it stood at 8:49 am on 13 November, before your ruling; drawn open here as an example.',
      idea: 'One timeline of everything the AI team does, with what needs you first, so you clear it sooner than in sessions with the Chief of Staff today.',
      established: ['The brief passed its readiness check, after one fail.', 'One job inside each repository can keep check results past GitHub’s 90 days, at $0 for public repositories.',
        'Events can be sorted by a small fixed set of kinds, as six of twelve systems studied do.', 'Today’s read key can’t see check marks on your two private repositories.'],
      open: ['Whether the records can carry every kind of event: experiment E2 rebuilds a finished piece of work from records alone.', 'How long your steps wait today: experiment E1.',
        'How alerts reach you from every project: chosen in Design.', 'The Critic: the case runs to about 600 words against a 350 cap, and M7’s wording still depends on a copying job you haven’t approved.'],
      challenged: ['Case 1 was held: it gave no reason for two Discovery steps reading not reached, kept the copying-job risk in its appendix, and had citations that didn’t support their lines.',
        'The Critic on case 2: about 600 words against a 350 cap, and M7’s wording still depends on the copying job.'],
      choices: [['Proceed', 'Design starts: what you’ll see is written as scenarios, the joins mapped, the two tests run (E1, E2), and a reviewed plan comes back to you at the Build gate. No new spend.', true],
        ['Hold', 'The Chief of Staff rewrites the case and the Critic reads it again. Nothing else moves.'], ['Recycle', 'Back into Discovery to redo research or the brief.'],
        ['Kill', 'The timeline stops for good; the desk stays as it is.']],
      sure: 'Recommended: proceed, by the Chief of Staff and by the Critic. The case gives no level of confidence: not recorded. What would change it: not recorded.',
      next: 'On proceed, the spec writer drafts the first spec with your answers, and E1 and E2 are set up.', heading: TL_HEAD,
      outlook_line: 'The brief passed. Research found results can be kept, free for public repositories (the cost for your two private ones depends on how often it runs), and events sorted by a small fixed set of kinds. Whether the records carry every kind is tested in Design.',
      took: ['Readiness check: 2 runs on 12 November (failed 9:50 pm, passed 11:00 pm).', 'Two gate cards: the first held at 8:18 am on 13 November; the second, case 2, reached you at 8:49 am.', 'Cost: not recorded.'],
      rollup: ['The Critic read the case cold: proceed. Four faults remain in its form and citations; none changes whether to proceed.', 'It asks you to rule knowing the case runs over its length cap and M7’s wording is unchanged.'],
      codes: 'P-005 · design-gate-2-case · M6–M10 · E1, E2 · Q-023–Q-028' },
    stop5: { kind: 'The stop rule: your call after three fails', form: 'full', tag: 'real', ico: 'stop', what: 'What a stop card is: after three failed rounds of a check, work stops and asks you what to do.',
      short: ['The timeline’s spec failed three reviews: what next?', 'Failed on one rule’s wording, not the idea'],
      yield: 'Recommended, criteria wrong: a new spec, rounds reset, no strike.', outlook: 'on', marks: ['fault'],
      title: 'The timeline’s spec stopped on one rule’s wording', when: '14 Nov, 9:42 am · stop card 5 · waits on you',
      note: 'The owner’s own worked example (round 9, answers 9 and 10), as it stood at 9:42 am on 14 November.',
      idea: STOP_IDEA, established: ['The idea held; three spec reviews failed on fixable things, two of them your own pending rulings.'],
      wording: { failed: 'Each entry is sent once, and again only when changed_at moves or it leaves the list and comes back.',
        why: 'The alert system checks every few minutes and only remembers what it sent last, so it can’t see something that left and came back between checks.',
        proposed: 'A return counts as a return only if a run of the route that read the step’s project found the step gone. The earlier notice still names the step and opens it.',
        plain: 'One alert in that case; the first still opens it.', cost: 'In that case one alert, not two; the first still opens the step. No further cost is recorded.' },
      loose: ['Experiment files pointed at the old plan: the spec writer was never given them (a process fault, since fixed).', 'No screen sizes: you ruled 360 and 414.', 'Widget folder unnamed: you ruled src/widget/.'],
      choices: [['Criteria wrong', 'A new spec replaces this one and goes back to the spec writer, rounds reset, no strike: the main fault was the missing files, and two of four blockers were your rulings.', true],
        ['Re-specify', 'The same new spec and reset, but a strike: a mark in the team’s track record that the writer was at fault.'],
        ['Confirm', 'One focused check by the Critic, offered once; it would be spent on a known fail.'],
        ['Re-scope', 'Closes the timeline’s work in the pipeline. In these records, re-scope has meant the aim carries on another way. Yours only; can’t be undone.'],
        ['Drop', 'Closes it, the aim given up; nothing in Triage’s return argues for that. Yours only; can’t be undone.']],
      choices_note: 'Not offered at this stage: tests wrong (checks-wrong, only once tests exist) and rebuild (only in Build). What differs between re-scope and drop beyond this is not recorded in the rules.',
      sure: 'No level of confidence recorded. What would change it, from the notes: if the widget-folder answer does not land first, the next review would fail on it again.',
      challenged: ['Each round failed on experiment files the Critic kept asking to re-point, which the spec writer was never given.', 'The third review ran before your answers and the files’ fix reached main.'],
      next: 'Your answer is recorded in your words and the scheduler applies it on its next run. Your widget-folder answer lands first, so the spec writer starts with it.',
      heading: 'The records are tested to carry the timeline (M6), then the one timeline is built (M7, M8).', outlook_line: 'The idea held; one rule is worded more honestly.',
      took: ['7 AI sessions in 3 h 34 min on 14 November (6:07 to 9:42 am): 3 by the spec writer, 3 by the Critic, 1 by Triage.', 'One Critic review took 2 h 37 min.',
        'Waiting on you since 9:42 am: 1 h 43 min as of 11:25 am.', 'Cost: not recorded.'],
      codes: 'S-011 · J5 · AC23 · AC17 · stop-5' },
    ready: { kind: 'The brief fails its readiness check', form: 'full', tag: 'real', ico: 'gate', what: 'What a readiness card is: a brief failed its readiness check, so work waits for you to send it back or stop.',
      short: ['The widget’s brief failed its readiness check', 'Why: not recorded on main. Waiting since 4 November'],
      yield: 'Resubmit sends the brief back to its readiness check; stop closes the widget. Neither is recommended: why it failed isn’t on main.',
      outlook: 'cantsay', title: 'The widget’s brief failed its readiness check', when: '4 Nov, 2:53 pm · round 1 of 3 · waits on you',
      note: 'Still waiting in the records on main: 9 days as of 14 November.', idea: 'See what’s waiting at a glance, on your iPhone home screen (your words).',
      established: ['The Critic returned a fail, round 1.'], open: ['Why it failed: not recorded on main. The check’s return is on the project’s working branch, and no notes file was written.'],
      choices: [['Resubmit', 'Back to the readiness check; rounds kept.'], ['Stop', 'The widget closes. Yours only.']],
      sure: 'Not recorded: no notes file was written.', next: 'Nothing moves until it is answered; waiting is never counted as stalled.',
      outlook_line: 'Can’t say yet: why it failed isn’t recorded on main.',
      took: ['1 AI session (the Critic, 19 minutes).', 'Waiting on you since 4 November, 2:53 pm: 9 days as of 14 November.', 'Cost: not recorded.'], codes: 'P-004 · dor-fail-1' },
    dor5: { kind: 'The brief fails its readiness check', form: 'full', tag: 'real', ico: 'review', status: ['ok', 'Answered for you'],
      short: ['The timeline’s brief failed its readiness check', 'On a stale line, not the idea; resubmitted'], outlook: 'on',
      title: 'The brief failed on a stale line', when: '12 Nov, 9:50 pm · round 1 of 3 · resubmitted for you', idea: 'A brief good enough for you to rule the Design gate on.',
      established: ['The milestones, the standard lines, the target-user section and four of your rulings passed.'],
      open: ['Citations the Critic couldn’t check: some records were in its files but not opened; others sit outside them.'],
      wording: { failed: 'The question on the experiments is “to be filed”.', why: 'You had already answered it: “A: Run both (Recommended)”. The brief, written before your answer, contradicted your ruling.',
        proposed: 'Both experiments stay open into Design by your ruling, “A: Run both (Recommended)”, cited in the header, the experiments list, the open list and the list for the Design gate.',
        plain: 'The brief now says what you decided.', cost: 'Nothing from you: resubmit may be given by the Chief of Staff.' },
      choices: [['Resubmit', 'Back to the readiness check with the fixed brief; the rounds are kept, so a third fail brings in Triage.', true], ['Stop', 'The timeline closes. Yours only.']], chosen: 0,
      sure: 'Recommended: resubmit, once the fixed brief was on main; tried twice against the Critic’s real files first, both passed. Confidence: not recorded.',
      next: 'The fixed brief was tried twice against the Critic’s real files before resubmitting; both passed.',
      outlook_line: 'The idea was not in question: the brief failed on a stale line and on citations, and was fixed.',
      took: ['Failed at 9:50 pm on 12 November; resubmitted at 10:48 pm; passed at 11:00 pm.', 'Cost: not recorded.'], codes: 'P-005 · dor-fail-1',
      recs: ['queue/P-005-dor-fail-1.md (the card)', 'decisions/P-005/dor-fail-1-notes.md (the Chief of Staff’s notes)', 'decisions/P-005/dor-fail-1.md (resubmit, for you by proxy)'] },
    memo: { kind: 'A research memo comes back', form: 'full', tag: 'real', ico: 'research', status: ['ok', 'Source check passed'], exParts: ['outlook'],
      short: ['Memo back: one job can keep every result', 'Its sources checked: they say what it claims'], outlook: 'on',
      title: 'Results can be kept, at little or no cost', when: '12 Nov, 11:48 pm · revision 3 · its sources checked at 12:03 am',
      idea: 'Keep check results past GitHub’s 90 days so the timeline reaches back.',
      established: ['One job in each repository, with its own token, can copy all three kinds of result: the Researcher’s opinion, built on facts each from one GitHub page.', 'No other credential is needed.',
        'Public repositories: $0. Private: depends mostly on how often it runs, against $12 a month included.', 'Results already past 90 days can’t be recovered.',
        'The Source checker re-opened the three new sources as raw text: all say what the memo claims.'],
      open: ['Whether the job can push to a hidden place outside the branch list: not documented.'],
      challenged: ['Revision 3 answers seven findings of the source check: grades lowered where only one page said it, repository limits read as recommendations not rules, billing graded part by part.',
        'Two source checks failed first, at 11:14 pm and 11:35 pm on 12 November.'],
      next: 'Its facts go to the library; the copying job comes to you as its own question.', heading: 'Would support the timeline reaching back through the whole life of the work (M7).',
      outlook_line: 'Results can be kept, free for public repositories; the main claim is still the Researcher’s opinion built on single-page facts, now checked against its sources.',
      took: ['3 revisions and 3 source-check rounds in 63 minutes, 11:00 pm on 12 November to 12:03 am on 13 November.', 'Cost: not recorded.'],
      rollup: ['Filed in the library: F-gh-runs-count-cap-01 and the entries it updates.'], codes: 'Q-028 · grades A–D' },
    stop4: { kind: 'The stop rule: your call after three fails', form: 'full', tag: 'mixed', ico: 'stop', what: 'What a stop card is: after three failed rounds of a check, work stops and asks you what to do.',
      short: ['The timeline’s first spec failed three reviews', 'Its reviewer lacked two files; you answered'], outlook: 'on', marks: ['fault'],
      title: 'The timeline’s first spec stopped: its reviewer lacked two files', when: '13 Nov, 7:05 pm · stop card 4 · answered',
      idea: 'A spec for the records work (M6), so the timeline can be drawn from what really happened.',
      established: ['Triage’s root cause: the Critic’s pack never held the two experiment files the spec cites, nor its own earlier review.', 'So the reviews failed on the team’s own files, not on the idea.'],
      choices: [['Criteria wrong', 'A new spec replaces S-010; rounds reset; not a strike.', true], ['Re-specify', 'The same new spec, counted as a strike.'], ['Confirm', 'One focused check, offered once.'],
        ['Re-scope', 'Closes the timeline’s work as it stands. Yours only; can’t be undone.'], ['Drop', 'Closes the timeline’s work. Yours only; can’t be undone.']], chosen: 0,
      next: 'You said “criteria-wrong (Recommended)” at 10:58 pm, with six answers for the spec writer; the scheduler applied it at 6:07 am on 14 November: a new spec, S-011.',
      heading: 'The records are tested to carry the timeline (M6), then the one timeline is built (M7, M8).', outlook_line: 'The idea held; the reviews failed on files their reviewer was never given.',
      took: ['S-010 drafted at 3:32 pm on 13 November; its third review failed at 5:51 pm; this card at 7:05 pm.', 'Answered at 10:58 pm, 3 h 53 min after it reached you.', 'Cost: not recorded.'],
      codes: 'S-010 · stop-4' },
    s11r3: { kind: 'The spec fails its review a third time', form: 'full', tag: 'mixed', ico: 'review', status: ['bad', 'Failed'],
      short: ['The timeline’s spec failed its third review', 'Files and one rule’s wording; Triage next'], outlook: 'on', marks: ['fault'],
      title: 'The timeline’s spec failed its third review', when: '14 Nov, 9:36 am · round 3 of 3 · Triage called', idea: STOP_IDEA,
      established: ['The experiment files still pointed at the old plan: the Critic asked a third time for them to be re-pointed.'],
      open: ['Why the files never moved: Triage traces it next.'],
      wording: { failed: 'Each entry is sent once, and again only when changed_at moves or it leaves the list and comes back.',
        why: 'The alert system checks every few minutes and only remembers what it sent last, so it can’t see something that left and came back between checks.',
        proposed: 'A return counts as a return only if a run of the route that read the step’s project found the step gone. The earlier notice still names the step and opens it.',
        plain: 'One alert in that case; the first still opens it.', cost: 'In that case one alert, not two. No further cost is recorded.' },
      next: 'A third fail: Triage traces the cause, then a stop card comes to you.', outlook_line: 'The idea held; two missing files and one rule’s wording failed the review.',
      took: ['3 reviews of S-011 between 6:29 am and 9:36 am on 14 November.', 'Cost: not recorded.'], codes: 'S-011 · round 3 · J5 · AC23',
      recs: ['reviews/S-011/plan.md (the review, on the project’s working branch)', 'decisions/P-005/stop-5-notes.md (the Chief of Staff’s notes)'] },
    s10r3: { kind: 'The spec fails its review a third time', form: 'full', tag: 'EXAMPLE', ico: 'review', status: ['bad', 'Failed'],
      short: ['The timeline’s first spec failed its third review', 'Its reviewer lacked two files; Triage next'], outlook: 'on', marks: ['fault'],
      title: 'The timeline’s first spec failed its third review', when: '13 Nov, 5:51 pm · round 3 of 3 · Triage called',
      idea: 'A spec for the records work (M6), so the timeline can be drawn from what really happened.',
      established: ['The stop rule’s third round failed.'], open: ['Why: Triage traces it next. (It found the Critic was never given the two experiment files the spec cites.)'],
      next: 'Triage, then stop card 4 comes to you.', outlook_line: 'The idea was not in question; the review lacked its files.',
      took: ['S-010 drafted at 3:32 pm on 13 November; this review failed at 5:51 pm.', 'Cost: not recorded.'], codes: 'S-010 · round 3',
      recs: ['decisions/P-005/stop-4-notes.md (the card that followed)', 'An example: the review itself is on the project’s working branch'] },
    exp: { kind: 'An experiment is registered', form: 'full', tag: 'EXAMPLE', ico: 'research', status: ['idle', 'Not run yet'],
      short: ['Two experiments written down for Design', 'Not run yet'], outlook: 'cantsay',
      title: 'Two tests for Design: your waits today, and the records', when: '13 Nov, 3:32 pm · with S-010’s first draft',
      idea: 'Answer the two unknowns before Build: how long your steps wait today (E1), and whether the records can carry the timeline (E2).',
      established: ['Both registered in the same commit as S-010’s first draft, before anything is run.'], open: ['Both: not started.'],
      next: 'A read-only helper runs E1 and E2; each result comes back passed, failed or not judged.', heading: 'Design proves the records can carry the timeline (M6).',
      outlook_line: 'Can’t say yet: nothing is tested yet.', codes: 'E1 · E2 · Design-3',
      rollup: ['Run E1: how long your steps wait today · not started', 'Run E2: can the records carry the timeline · not started'],
      recs: ['An example: the mockup holds no experiment file'] },
    /* the Needs-you tab's other kinds: examples, as their sheets are */
    q: { kind: 'A question for you', form: 'full', tag: 'EXAMPLE', short: ['Every merge as a phone alert, or only what needs you?', 'One is recommended; your own words are welcome'],
      yield: 'Recommended, only what needs you: merges show here and on the bell; your phone stays quiet for them.', outlook: 'on',
      title: 'How loud should merges be?', when: 'Question · waits on you', idea: STOP_IDEA,
      established: ['Everything that waits on you sends an alert to your phone today.'], open: ['Whether merges, yours or the AI team’s, should alert too.'],
      sure: 'Recommended: only what needs you. Confidence: not recorded.', next: 'Your answer is recorded in your words; the alert rule follows it.',
      heading: 'What needs you comes first, one tap from done (M8).', outlook_line: 'Same aim; only how loud merges are is open.', deadline: 'No default and no deadline.', codes: 'EXAMPLE' },
    pr: { kind: 'A pull request waits for your merge', form: 'full', tag: 'EXAMPLE', short: ['Merge the session names into the operating model?', 'Built and reviewed; one check still running'],
      yield: 'Merge: the session names reach the desk, and your merge is your own say on the change to the rules.', outlook: 'on',
      title: 'Merge the session names and the handover flag?', when: 'Pull request #212 · waits on you',
      idea: 'Every AI session named in plain words, and flagged when it must hand over.',
      established: ['Built; 3 of 4 automatic checks passed; both AI reviews passed.'], open: ['The pull request’s form is being checked again: its description was edited.'],
      sure: 'No recommendation is recorded on a pull request; its reviews passed.', next: 'You finish the merge on GitHub’s own page; the session names reach the desk.',
      outlook_line: 'Built, checked and reviewed; one check is still running.', rollup: ['Opened as a draft, then marked ready.'], codes: 'PR #212 · EXAMPLE' },
    deploy: { kind: 'A deploy waits for your approval', form: 'full', tag: 'EXAMPLE', short: ['Put the desk’s new version live?', 'Built and checked'],
      yield: 'Approve: it goes live and the desk shows it within a few minutes.', outlook: 'on', title: 'Put the desk’s new version live', when: 'Deploy · waits on you',
      idea: 'The timeline page on the desk, live on your phone.', established: ['Built and checked: its run passed.', 'Live goes only a commit the preview already runs.'],
      sure: 'Not recorded: a deploy carries no recommendation of its own; it follows your Launch gate.', next: 'You approve on GitHub’s own page; the desk shows it within a few minutes.',
      outlook_line: 'Built and checked; nothing is lost.', codes: 'EXAMPLE' },
    session: { kind: 'A session needs a handover', form: 'short', tag: 'EXAMPLE', short: ['Model-Lab’s Chief of Staff needs a fresh session', 'Start the next one'],
      yield: 'Start the next session: it begins from the handover.', title: 'Time for a fresh session', when: 'Handover · waits on you',
      established: ['Its conversation was nearly full, so it ended with work open and wrote a handover.'], next: 'You start the next session; the handover is its first message.', codes: 'EXAMPLE' },
    /* the decisions' sheets: short cards */
    hold: { kind: 'A gate held', form: 'short', tag: 'real', short: ['The timeline’s Design gate held for a better case', 'The plan holds; only the case is rewritten'],
      title: 'The timeline’s Design gate is held for a better case', when: 'Case 1 · 13 Nov, 8:18 am',
      established: ['The plan holds up: $0, read-only, acting finishes on GitHub, every unknown has a fallback.', 'The case didn’t: it gave no reason for two Discovery steps reading not reached, kept the copying-job risk in its appendix, and had citations that didn’t support their lines.'],
      next: 'The Chief of Staff writes case 2, the Critic reads it, and a fresh gate card follows.', rollup: ['The Critic read case 1 first.'], codes: 'P-005 · dor-2' },
    proxy: { kind: 'Done at your request', form: 'short', tag: 'real', short: ['Resubmitted for you by the Chief of Staff', 'Allowed on this card; listed in the weekly status'],
      title: 'The brief is resubmitted for you', when: '12 Nov, 10:48 pm · after the fixed brief merged',
      established: ['This card’s resubmit may be given by the Chief of Staff; a stop could not be. It is listed in the weekly status.'], next: 'Back to the readiness check.', codes: 'dor-fail-1' },
    rule4: { kind: 'Your ruling is recorded', form: 'short', tag: 'mixed', short: ['Recorded: “criteria-wrong (Recommended)”', 'A new spec starts, with your six answers'],
      title: 'Your answer to stop card 4', when: '13 Nov, 10:58 pm', established: ['Your words, verbatim, with six answers to S-010’s open questions for the spec writer.'],
      next: 'The scheduler applies it: a new spec, S-011, rounds reset.', codes: 'stop-4' },
    applied4: { kind: 'Your ruling is recorded', form: 'short', tag: 'mixed', short: ['Applied: a new spec, S-011, rounds reset', 'Not a strike; your six answers written in'],
      title: 'Stop card 4 applied: a new spec, rounds reset', when: 'You ruled 13 Nov, 10:58 pm · applied 14 Nov, 6:07 am',
      established: ['S-010 is replaced by a new spec, S-011, written again with your six answers. The rounds start again at zero, and it is not counted as a strike.'],
      next: 'The spec writer drafts S-011; the Critic reviews it.', codes: 'S-011 · stop-4' },
    frozen: { kind: 'A spec is frozen', form: 'short', tag: 'EXAMPLE', short: ['The timeline’s spec is frozen', 'Planned: once a review passes'], title: 'The timeline’s spec, frozen', when: 'Planned',
      established: ['Planned: the spec freezes when its review passes; your own ruling on it is the Build gate.'], next: 'The test writer writes locked tests, which it never shows the builder in full.', codes: 'S-011 · EXAMPLE' },
    /* About this project: the project's own decoded card, from its latest cards */
    'sum:tl': { kind: 'About this project', form: 'full', tag: 'mixed', short: ['The timeline', 'The idea has held; the spec stopped on wording'], outlook: 'on', marks: ['fault'],
      title: 'The timeline', idea: 'Show every step the AI team takes, across all your projects, on one timeline on your phone, with what needs you first, so you see and clear what waits on you sooner. It is new work on the desk, which is already live.',
      established: ['Discovery passed: the brief, research that results can be kept (free for public repositories), and your proceed at the Design gate on 13 November.', 'Two specs for the records work have each failed three reviews, on files and wording, not on the idea.'],
      open: ['Whether the records can carry every kind of event (E2) and how long your steps wait today (E1): neither has run.'],
      next: 'Stop card 5 waits on you; then a new spec, its reviews, and your Build gate.', heading: TL_HEAD,
      outlook_line: 'The idea has held through Design so far; both stops came from the team’s own files and one rule’s wording.' },
    'sum:wd': { kind: 'About this project', form: 'full', tag: 'mixed', short: ['Home-screen widget', 'Its brief failed; why is not on main'], outlook: 'cantsay', title: 'Home-screen widget',
      idea: 'See what’s waiting at a glance, on your iPhone home screen (your words).', established: ['Its brief failed its first readiness check on 4 November.'],
      open: ['Why: not recorded on main; the check’s return is on the project’s working branch.'], next: 'Nothing moves until you answer its readiness card: resubmit or stop.',
      heading: 'Once the brief passes, the Design gate is yours; then Design decides exactly what will be built.', outlook_line: 'Can’t say yet: why it failed isn’t recorded on main.' },
    'sum:om': { kind: 'About this project', form: 'full', tag: 'EXAMPLE', short: ['operating model', 'The spec-number fix released'], outlook: 'on', title: 'operating model',
      idea: 'The rules and tools every project’s AI team works by.', established: ['The spec-number fix is built, reviewed, merged and released as 3.7.3.', 'Six lessons from the timeline work are kept.'],
      next: 'Each project adopts 3.7.3 in its own pull request.', outlook_line: 'The fix is out; nothing waits on you.' },
    'sum:ml': { kind: 'About this project', form: 'full', tag: 'EXAMPLE', short: ['Model-Lab', 'No plan on record here'], outlook: 'cantsay', title: 'Model-Lab',
      idea: 'A lab where the AI team tries out how models are made to work.', established: ['The screening’s plan passed at its second stop; your answers to its cards are recorded.'],
      open: ['How it stands against its plan: the desk holds no plan for Model-Lab.'], next: 'Nothing waits on you.', outlook_line: 'Can’t say yet: no plan is on record here to measure it against.' },
    'sum:pf': { kind: 'About this project', form: 'full', tag: 'EXAMPLE', short: ['portfolio', 'Quiet since 12 November'], outlook: 'cantsay', title: 'portfolio',
      idea: 'Where the ideas for new projects, and the facts behind them, are kept.', established: ['The timeline handed over to its own project; a new idea logged on 12 November.'],
      open: ['How it stands against a plan: none is on record.'], next: 'Nothing waits on you.', outlook_line: 'Can’t say yet: no plan is on record here to measure it against.' }
  };

  /* ---------- the list's rows: which card each is, its short form, what rolls up into it ----------
     Keys: the project, then the row's data-ndk (sprint|title); a title used twice in one sprint adds #0 for the earlier, #1 the later.
     c: the card it opens (full) or carries (short); s: its short form; into: the row it rolls up into; roll: the rolled-up line. */
  var DCR = {
    'tl:The brief|Readiness check failed': { c: 'dor5' },
    'tl:The brief|You said resubmit': { c: 'proxy' },
    'tl:The brief|Readiness check passed': { s: ['The timeline’s brief passed its readiness check', 'The gate case is written next'] },
    'tl:The brief|Gate case reviewed': { into: 'tl:The brief|You said hold', line: 'The Critic read case 1 first' },
    'tl:The brief|You said hold': { c: 'hold' },
    'tl:The brief|Gate case reviewed again': { into: 'tl:The brief|You said proceed', line: 'The Critic read case 2 cold: proceed' },
    'tl:The brief|You said proceed': { s: ['The timeline enters Design', 'Your proceed at the Design gate'] },
    'tl:Q-028|Memo written': { c: 'memo', s: ['Memo back, first version', 'Its sources are checked next'], ex: 1 },
    'tl:Q-028|Source check failed#0': { s: ['The memo’s first source check failed', 'Back to the Researcher'], ex: 1 },
    'tl:Q-028|Memo revised': { c: 'memo', s: ['Memo revised once', 'Answering the source check'], ex: 1 },
    'tl:Q-028|Source check failed#1': { s: ['The memo’s second source check failed', 'Back to the Researcher again'], ex: 1 },
    'tl:Q-028|Memo revised again': { c: 'memo' },
    'tl:Q-028|Source check passed': { s: ['The keeping-results memo passed its source check', 'Its facts go to the library'] },
    'tl:Spec S-010|First draft, and experiments E1 and E2 registered': { into: 'tl:Spec S-010|Plan review failed#0', line: 'the first draft, with E1 and E2' },
    'tl:Spec S-010|Plan review failed#0': { s: ['The timeline’s first spec failed a review', 'Back to the spec writer'], ex: 1 },
    'tl:Spec S-010|Spec revised': { into: 'tl:Spec S-010|Plan review failed#1', line: 'the spec revised' },
    'tl:Spec S-010|Plan review failed#1': { c: 's10r3' },
    'tl:Spec S-010|Stop card 4': { c: 'stop4' },
    'tl:Spec S-010|Merged PR #443: the card’s notes and two questions': { s: ['Stop card 4’s notes and two questions, merged', 'By you, before you answered'], ex: 1 },
    'tl:Spec S-010|You said: write a new spec': { c: 'rule4' },
    'tl:Spec S-010|Merged PR #444: the answer, the number fix, the pack fix': { s: ['Your answer, the number fix and the pack fix, merged', 'The spec writer’s pack now holds its files'], ex: 1 },
    'tl:Spec S-011|New spec S-011, rounds reset': { c: 'applied4' },
    'tl:Spec S-011|First draft': { into: 'tl:Spec S-011|Plan review failed, round 1', line: 'the first draft, with your six answers' },
    'tl:Spec S-011|Plan review failed, round 1': { s: ['The timeline’s spec failed its first review', 'The experiment files still pointed at the old plan'], ex: 1 },
    'tl:Spec S-011|Spec revised': { into: 'tl:Spec S-011|Plan review failed, round 2', line: 'what review 1 found, fixed' },
    'tl:Spec S-011|Merged PR #446: three questions for you': { s: ['Three questions for you, answered and merged', 'Phone widths, M8’s reading, the spec writer’s files'],
      roll: 'Opened as a draft: three questions for you' },
    'tl:Spec S-011|Plan review failed, round 2': { s: ['The timeline’s spec failed its second review', 'Its findings became three questions for you'] },
    'tl:Spec S-011|Spec revised again': { into: 'tl:Spec S-011|Plan review failed, round 3', line: 'six fixes, one still blocked' },
    'tl:Spec S-011|Plan review failed, round 3': { c: 's11r3' },
    'tl:Spec S-011|Stop card 5': { c: 'stop5' },
    'tl:Spec S-011|Spec revised, round 4': { into: 'tl:Spec S-011|Plan review, round 4', line: 'planned' },
    'tl:Spec S-011|Plan review, round 4': { s: ['The spec’s fourth review', 'Planned'], ex: 1 },
    'tl:Spec S-011|S-011 frozen': { c: 'frozen' },
    'tl:E1 and E2|Both experiments registered': { c: 'exp' },
    'tl:E1 and E2|Run E1: how long your steps wait today': { into: 'tl:E1 and E2|Both experiments registered', kind: 'run', line: 'Run E1 · not started' },
    'tl:E1 and E2|Run E2: can the records carry the timeline': { into: 'tl:E1 and E2|Both experiments registered', kind: 'run', line: 'Run E2 · not started' },
    'tl:PR #445|First timeline mockup': { into: 'tl:PR #445|Merged PR #445', line: 'the first timeline mockup' },
    'tl:PR #445|Checks passed': { into: 'tl:PR #445|Merged PR #445', kind: 'check', line: 'checks passed' },
    'tl:PR #445|Merged PR #445': { s: ['The handoff and the first mockup, merged', 'They feed the check that the design fits together'], ex: 1 },
    'tl:Mockups v2 to v4|v4: projects open on their plan': { s: ['Mockups v2 to v4, on a branch', 'Not yet in a pull request'], ex: 1 },
    'tl:Mockups v2 to v4|v3: the past shaded lighter': { into: 'tl:Mockups v2 to v4|v4: projects open on their plan', line: 'v3: the past shaded lighter' },
    'tl:Mockups v2 to v4|v3: the motion pass': { into: 'tl:Mockups v2 to v4|v4: projects open on their plan', line: 'v3: the motion pass' },
    'tl:Mockups v2 to v4|v2: the desk as a trunk': { into: 'tl:Mockups v2 to v4|v4: projects open on their plan', line: 'v2: the desk as a trunk' },
    'tl:Mockups v2 to v4|Motion map': { into: 'tl:Mockups v2 to v4|v4: projects open on their plan', line: 'the motion map' },
    'wd:The brief|Readiness check started': { into: 'wd:The brief|Readiness check failed, round 1', kind: 'run', line: 'the check started' },
    'wd:The brief|Readiness check failed, round 1': { s: ['The widget’s brief failed its readiness check', 'Why: not recorded on main; its card follows'] },
    'wd:The brief|Readiness card': { c: 'ready' },
    /* the quiet projects: data-npe, the project and the row's place in its records */
    'np:om:0': { into: 'np:om:2', line: 'three lessons' }, 'np:om:1': { into: 'np:om:2', line: 'one lesson' },
    'np:om:2': { s: ['Four lessons from the timeline work, merged', 'Kept for every project'], ex: 1 },
    'np:om:3': { into: 'np:om:4', line: 'the fix drafted' },
    'np:om:4': { s: ['The spec-number fix’s spec failed its first review', 'Back to the spec writer'], ex: 1 },
    'np:om:5': { s: ['The spec-number fix’s spec passed its review', 'Your approval to build is next'], ex: 1 },
    'np:om:6': { s: ['Recorded: you approved the fix for building', 'The builder writes the tests first'], ex: 1 },
    'np:om:7': { into: 'np:om:9', line: 'tests first' }, 'np:om:8': { into: 'np:om:9', line: 'the tools changed' },
    'np:om:9': { s: ['The spec-number fix is built', 'Review next'] },
    'np:om:10': { s: ['The spec-number fix passed its review', 'A pull request for you to merge follows'] },
    'np:om:11': { s: ['Its pull request’s review failed, round 1', 'Back to the builder'], ex: 1 },
    'np:om:12': { s: ['Its pull request’s review passed, round 2', 'Waits for your merge'], ex: 1 },
    'np:om:13': { into: 'np:om:14', kind: 'check', line: 'the form, the rules, the signal to the desk: passed' },
    'np:om:14': { s: ['The spec-number fix is merged', 'Released as 3.7.3'] },
    'np:om:15': { into: 'np:om:16', line: 'two lessons' },
    'np:om:16': { s: ['Two lessons from the timeline work, merged', 'The fix done, and the reviewer’s missing files'], ex: 1 },
    'np:ml:0': { s: ['Your answer on a card, recorded', 'You confirm each trial look’s touch lines'], ex: 1 },
    'np:ml:1': { s: ['The screening’s plan passed at its second stop', 'The touch log’s guard written in'], ex: 1 },
    'np:ml:2': { s: ['Your two answers, recorded', 'A focused fix; a piece’s own plan is its own'], ex: 1 },
    'np:ml:3': { s: ['The plan’s last points written in and checked', 'Two handovers with them'], ex: 1 },
    'np:ml:4': { s: ['The research question re-quoted at the passed plan', 'So the question matches what passed'], ex: 1 },
    'np:ml:5': { s: ['Your answer, recorded', 'A piece’s work is its own files'], ex: 1 },
    'np:pf:0': { s: ['Your ask to start the screening, logged', 'With its session’s kick-off'], ex: 1 },
    'np:pf:1': { s: ['Library entries filed from one research question', 'Facts checked before filing'], ex: 1 },
    'np:pf:2': { s: ['Library entries filed from three more', 'Facts checked before filing'], ex: 1 },
    'np:pf:3': { s: ['Library entries filed after their deciding check', 'Facts checked before filing'], ex: 1 },
    'np:pf:4': { s: ['49 checked entries filed', 'How AI teams are run and their work measured'], ex: 1 },
    'np:pf:5': { s: ['The timeline handed over to its own project', 'Its kick-off, and the idea log updated'], ex: 1 },
    'np:pf:6': { s: ['A new idea logged', 'A listing of every session, and whether it is archived'], ex: 1 }
  };
  /* the sheets each opener shows */
  var DCK = { 's:Stop card 5': 'stop5', 's:Readiness card': 'ready', 's:Stop card 4': 'stop4', 'r:Q-028': 'memo', 'd:You said hold': 'hold', 'd:You said resubmit': 'proxy',
    'd:You said: write a new spec': 'rule4', 'd:New spec S-011, rounds reset': 'applied4', 'd:S-011 frozen': 'frozen' };
  var DCSTATE = { open: {} };   /* which rolled-up lines are open, kept across re-draws */

  /* ---------- drawing a card ---------- */
  function dcPill(o, red) {
    if (!o || !DCO[o]) return '';
    return '<span class="dc-ol ' + o + (red || (o === 're' && DC_RE_RED) ? ' red' : '') + '" title="' + esc(DCO[o][1]) + '">' + (o === 're' ? '<i aria-hidden="true">↻</i>' : '') + esc(DCO[o][0]) + '</span>';
  }
  function dcMarks(m) { return (m || []).map(function (k) { return '<span class="dc-mk ' + k + '" title="' + esc(DCM[k][1]) + '">' + esc(DCM[k][0]) + '</span>'; }).join(''); }
  function dcTagOf(c) { return c.tag === 'EXAMPLE' ? DC_EX : c.tag === 'mixed' ? DC_WEX : ''; }
  function dcUl(items, cls) { return '<ul class="dc-ul ' + cls + '">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function dcPart(c, id, name, body) {
    return '<section class="dc-part" data-dcp="' + id + '"><h3>' + esc(name) + ((c.exParts || []).indexOf(id) >= 0 ? DC_EX : '') + '</h3>' + body + '</section>';
  }
  function dcChoicesStatic(c) {
    return '<div class="dc-chs">' + c.choices.map(function (x, i) {
      return '<div class="dc-ch' + (x[2] ? ' rec' : '') + (c.chosen === i ? ' chosen' : '') + '"><div class="w">' + esc(x[0]) + (x[2] ? '<span class="dc-rec">Recommended</span>' : '') +
        (c.chosen === i ? '<span class="dc-chose">Chosen</span>' : '') + '</div><p>' + esc(x[1]) + '</p></div>'; }).join('') + '</div>';
  }
  /* o.slots: { found, choices, rolled } put a slot in that part for the sheet's own working nodes */
  function dcCard(c, o) {
    o = o || {}; var sl = o.slots || {}, h = '<div class="dc-card" data-dccard="' + esc(o.id || '') + '">';
    if (c.when || c.tag !== 'real') h += '<p class="dc-when">' + esc(c.when || '') + dcTagOf(c) + '</p>';
    if (c.note) h += '<p class="dc-note">' + esc(c.note) + '</p>';
    if (c.idea) h += dcPart(c, 'idea', 'The idea', '<p>' + esc(c.idea) + '</p>');
    if (c.established || c.open || sl.found) h += dcPart(c, 'found', 'Established / not yet', (sl.found ? '<div data-dcslot="found"></div>' : '') +
      (c.established ? '<p class="dc-sub">Established</p>' + dcUl(c.established, 'yes') : '') + (c.open ? '<p class="dc-sub">Not yet</p>' + dcUl(c.open, 'no') : ''));
    if (c.wording) { var w = c.wording; h += dcPart(c, 'wording', 'Where the wording failed', '<p class="dc-sub">Failed</p><blockquote class="dc-q failed">' + esc(w.failed) + '</blockquote>' +
      '<p class="dc-sub">Why</p><p>' + esc(w.why) + '</p><p class="dc-sub">Proposed</p><blockquote class="dc-q proposed">' + esc(w.proposed) + '</blockquote>' +
      '<p class="dc-sub">In plain words</p><p>' + esc(w.plain) + '</p><p class="dc-sub">What it costs you</p><p>' + esc(w.cost) + '</p>'); }
    if (c.challenged) h += dcPart(c, 'challenged', 'What was challenged or tried', dcUl(c.challenged, 'dot'));
    if (c.loose) h += dcPart(c, 'loose', 'Loose ends', dcUl(c.loose, 'dot'));
    if (c.choices || sl.choices) h += dcPart(c, 'choices', 'Your choices, and what each brings', (sl.choices ? '<div data-dcslot="choices"></div>' : dcChoicesStatic(c)) +
      (c.choices_note ? '<p class="dc-cnote">' + esc(c.choices_note) + '</p>' : '') + (c.deadline ? '<p class="dc-dead"><b>Deadline and default:</b> ' + esc(c.deadline) + '</p>' : ''));
    if (c.sure) h += dcPart(c, 'sure', 'How sure, and what would change it', '<p>' + esc(c.sure) + '</p>');
    if (c.next) h += dcPart(c, 'next', 'Next', '<p>' + esc(c.next) + '</p>');
    if (c.heading) h += dcPart(c, 'heading', 'Heading', '<p>' + esc(c.heading) + '</p>');
    if (c.form === 'full' && (c.outlook || c.marks)) h += dcPart(c, 'outlook', 'Outlook', '<div class="dc-outl"><span class="dc-pills">' + dcPill(c.outlook) + dcMarks(c.marks) + '</span><p>' + esc(c.outlook_line || '') + '</p></div>');
    if (c.took) h += dcPart(c, 'took', 'What it took', dcUl(c.took, 'roll'));
    if (c.rollup || sl.rolled) h += dcPart(c, 'rollup', 'Rolled up', (c.rollup ? dcUl(c.rollup, 'roll') : '') + (sl.rolled ? '<div data-dcslot="rolled"></div>' : ''));
    if (c.codes) h += '<p class="dc-codes pw-code">' + esc(c.codes) + '</p>';
    return h + '</div>';
  }
  /* the short form: the outlook mark (full kinds only), the marks, the second line; EXAMPLE where written here */
  function dcShortHTML(c, s, ex) {
    var full = c && c.form === 'full';
    return '<span class="dc-sl" data-dcsl="1">' + (full ? '<span class="dc-pills">' + dcPill(c.outlook) + dcMarks(c.marks) + '</span>' : '') +
      '<span class="dc-l2">' + esc(s[1]) + (ex ? DC_EX : '') + '</span></span>';
  }

  /* ---------- the gate's own sheet: GateOpen, decoded (v49's controls kept: the ask, Read the whole case, the Critic's points, the four choices, Records) ---------- */
  GR_CH.forEach(function (ch, i) { ch.f = DCC.gate.choices[i][1]; });
  grGateA = function () {
    var c = DCC.gate, hd = '<div class="kd">' + ICONS.gate + 'Gate · open for your ruling</div><h2>' + esc(c.title) + '</h2>' +
      '<p class="pw-code pw-sub">Design gate · case 2 · The timeline · drawn open as it stood 13 Nov, before you said proceed' + GR_EX + '</p>' +
      '<div class="row">' + knSt('wait', 'Waiting on you') + knYou('Yours') + '</div>';
    var critic = '<div class="gr-ev"><div class="gr-evtop">' + GRI.critic + '<b>The gate Critic</b>' + knSt('ok', 'Recommends proceed') + '</div><p>' + esc(GR_CRITIC) + '</p>' +
      '<button type="button" class="gr-link" data-grread="dor3">Its six points left' + KNI.chev + '</button></div>' +
      '<div class="gr-ev"><div class="gr-evtop">' + GRI.user + '<b>The user stand-in</b>' + knSt('idle', 'Not needed') + '</div><p>You are the timeline’s own user, so no stand-in is asked. Where one runs, its verdict shows here: approve or reject, with a line why.</p></div>' +
      '<div class="gr-case"><p class="gr-fade">' + esc(GRR.case.open) + '</p><button type="button" class="gr-link" data-grread="case">Read the whole case' + KNI.chev + '</button></div>';
    var body = dcCard(c, { id: 'gate', slots: { choices: 1, rolled: 1 } });
    body = body.replace('<div data-dcslot="choices"></div>', '<div class="opts">' + GR_CH.map(function (x) { return grOpt(x); }).join('') + '</div><div class="kn-ans"></div>' +
      '<p class="ex">A gate is never answered for you by proxy. A tap only fills in your answer; you save it on GitHub.</p>');
    body = body.replace('<div data-dcslot="rolled"></div>', critic);
    return hd + '<p class="gr-ask">' + esc(GR_ASK) + '</p>' + body + knRec(GR_RECS);
  };
  var _grGate51 = grGate;
  grGate = function () { var sh = _grGate51.apply(this, arguments); if (sh) { sh.dataset.dc = 'gate'; sh.classList.add('dc-sheet'); } return sh; };

  /* ---------- dressing a sheet the mockup already builds: its header kept, its body replaced by the card, its working nodes moved in ---------- */
  function dcRecH(sh) { var hs = sh.querySelectorAll(':scope > h3'); for (var i = 0; i < hs.length; i++) { var n = hs[i].nextElementSibling; if (n && n.matches('.gr-recwrap, p.rec-l')) return hs[i]; } return null; }
  function dcDress(sh, id) {
    var c = DCC[id]; if (!c || sh.dataset.dc) return; sh.dataset.dc = id; sh.classList.add('dc-sheet');
    var row = sh.querySelector(':scope > .row'), recH = dcRecH(sh); if (!row) return;
    var body = [], n = row.nextElementSibling; while (n && n !== recH) { body.push(n); n = n.nextElementSibling; }
    /* the working nodes: the choices and all after them (answers, your own words, the reply box); a quote of your words; the pull request's named checks */
    var ci = -1; body.forEach(function (el, i) { if (ci < 0 && (el.matches('.opts, .ny-acts') || (el.tagName === 'H3' && el.nextElementSibling && el.nextElementSibling.matches('.ny-ho')))) ci = i; });
    var choices = ci >= 0 ? body.slice(ci) : [], found = [], rolled = [];
    body.forEach(function (el, i) {
      if (ci >= 0 && i >= ci) return;
      if (el.matches('.q, .pw-key') || (el.matches('p.ex') && found.indexOf(el.previousElementSibling) >= 0)) { found.push(el); return; }
      if (el.matches('[data-pcgroup]') || (el.tagName === 'H3' && el.nextElementSibling && el.nextElementSibling.matches('[data-pcgroup]'))) { rolled.push(el); return; }
    });
    var keep = choices.concat(found, rolled);
    body.forEach(function (el) { if (keep.indexOf(el) < 0) el.remove(); });
    var h2 = sh.querySelector(':scope > h2'); if (h2 && c.title) h2.textContent = c.title;
    var what = sh.querySelector(':scope > .pw-what'); if (what && c.what) what.textContent = c.what;
    var wrap = document.createElement('div');
    wrap.innerHTML = dcCard(c, { id: id, slots: { found: found.length, choices: choices.length, rolled: rolled.length } });
    var card = wrap.firstChild; row.insertAdjacentElement('afterend', card);
    var put = function (slot, nodes) { var s = card.querySelector('[data-dcslot="' + slot + '"]'); if (!s) return; nodes.forEach(function (el) { s.parentNode.insertBefore(el, s); }); s.remove(); };
    put('found', found); put('choices', choices); put('rolled', rolled);
    /* each choice says what it brings: the card's words, keeping its plain label, its key and anything it marks */
    if (c.choices) [].forEach.call(card.querySelectorAll('.opts > .opt'), function (o, i) {
      var x = c.choices[i]; if (!x) return; var b = o.querySelector('b'), k = o.querySelector('.pw-key'), irr = o.querySelector('.gr-irr');
      o.innerHTML = (b ? b.outerHTML : '<b>' + esc(x[0]) + '</b>') + (irr ? irr.outerHTML : '') + esc(x[1]) + (c.chosen === i ? '<span class="dc-chose">Chosen</span>' : '') + (k ? k.outerHTML : '');
      if (c.chosen === i) o.classList.add('dc-chosen');
    });
  }
  /* a card the mockup has no sheet for: a sheet of its own, the same as v35's */
  function dcSheet(id) {
    var c = DCC[id]; if (!c) return; knClose();
    var h = '<div class="kd">' + (ICONS[c.ico] || '') + esc(c.kind.split(':')[0]) + '</div><h2>' + esc(c.title) + '</h2>' +
      '<div class="row">' + (c.status ? knSt(c.status[0], c.status[1]) : '') + '</div>' + dcCard(c, { id: id }) + knRec(c.recs || ['An example: no record yet']);
    var scrim = document.createElement('div'), sheet = document.createElement('div');
    scrim.className = 'kn-scrim'; sheet.className = 'kn-sheet dc-sheet'; sheet.dataset.pw = '1'; sheet.dataset.dc = id; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', c.title);
    sheet.innerHTML = '<div class="grab" aria-hidden="true"></div><button type="button" class="x" aria-label="Close"><span>' + KNI.x + '</span></button>' + h;
    document.body.appendChild(scrim); document.body.appendChild(sheet); knSheetEl = { scrim: scrim, sheet: sheet };
    scrim.addEventListener('click', knClose); sheet.querySelector('.x').addEventListener('click', knClose);
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('on'); sheet.classList.add('on'); }); });
    return sheet;
  }
  /* About this project: the project's card in place of the snapshot (its phases, what waits on you and the buttons kept) */
  function dcSummary(sh) {
    if (sh.dataset.dc || typeof state === 'undefined') return; var id = 'sum:' + state.proj, c = DCC[id]; if (!c) { sh.dataset.dc = '-'; return; }
    sh.dataset.dc = id; sh.classList.add('dc-sheet');
    var pur = sh.querySelector(':scope > .sm-pur'), h3 = pur && pur.nextElementSibling; if (!h3 || h3.tagName !== 'H3') return;
    var n = h3.nextElementSibling; h3.remove(); while (n && n.tagName === 'P' && !n.matches('.ex')) { var nx = n.nextElementSibling; n.remove(); n = nx; }
    var wrap = document.createElement('div'); wrap.innerHTML = dcCard(c, { id: id }); var card = wrap.firstChild;
    var acts = sh.querySelector(':scope > .qp-acts'); (acts || pur).insertAdjacentElement('afterend', card);
    if (acts) { var said = acts.nextElementSibling; if (said && said.matches('.qp-said')) card.insertAdjacentElement('beforebegin', said); }
  }
  /* what waits on you (the project pill's count): each row's short form */
  function dcWaits(sh) {
    [].forEach.call(sh.querySelectorAll('.pp-wl > li'), function (li) {
      if (li.dataset.dc) return; var a = li.querySelector('[data-ppans]'), id = a && DCK[a.dataset.ppans]; li.dataset.dc = id || '-'; if (!id) return;
      var t = li.querySelector('.t'); if (t) t.insertAdjacentHTML('afterend', dcShortHTML(DCC[id], DCC[id].short) + (DCC[id].yield ? '<span class="dc-yield"><b>Your answer brings:</b> ' + esc(DCC[id].yield) + '</span>' : ''));
    });
  }

  /* ---------- home's priority list and the Needs-you tab's rows: the why line becomes the short form ---------- */
  var DC_NYK = { q: 'q', pr: 'pr', deploy: 'deploy', session: 'session' };
  function dcHomeRow(r) {
    if (r.dataset.dc) return; var id = null;
    if (r.classList.contains('gr-prrow')) id = 'gate';
    else if (r.dataset.prk !== undefined) { if (!r.dataset.pw) return; var n = NEEDS[+r.dataset.prk]; id = n && n.p === 'wd' ? 'ready' : n ? 'stop5' : null; }
    else if (r.dataset.nyk) id = DC_NYK[r.dataset.nyk];
    r.dataset.dc = id || '-'; var c = id && DCC[id], why = r.querySelector('.pr-why'); if (!c || !why) return;
    if (id === 'stop5') { var q = r.querySelector('.pr-q'); if (q) q.textContent = c.short[0]; var b = r.querySelector('.pr-b'); if (b) b.setAttribute('aria-label', (r.querySelector('.pr-n') || {}).textContent + '. ' + c.short[0]); }
    why.classList.add('dc-why');
    why.innerHTML = dcShortHTML(c, c.short, c.tag === 'EXAMPLE' && !r.dataset.nyk) + (c.yield ? '<span class="dc-yield"><b>Your answer brings:</b> ' + esc(c.yield) + '</span>' : '') +
      '<span class="dc-hold">' + why.innerHTML + '</span>';
  }

  /* ---------- the list's rows ---------- */
  function dcRowKey(ev) {
    if (ev.dataset.npe) return 'np:' + ev.dataset.npe;
    var nd = ev.dataset.ndk; if (!nd || typeof state === 'undefined' || !state.proj) return '';
    var k = state.proj + ':' + nd; if (DCR[k]) return k;
    var same = [].filter.call(document.querySelectorAll('#v13list .v13ev[data-ndk]'), function (x) { return x.dataset.ndk === nd; });
    if (same.length < 2) return k;
    return k + '#' + (same.length - 1 - same.indexOf(ev));   /* the list is newest first: #0 the earlier */
  }
  function dcRollCount(key) { return Object.keys(DCR).filter(function (k) { return DCR[k].into === key; }); }
  function dcRollLine(key, spec) {
    var ks = dcRollCount(key), ch = ks.filter(function (k) { return !DCR[k].kind; }), ck = ks.filter(function (k) { return DCR[k].kind === 'check'; }), rn = ks.filter(function (k) { return DCR[k].kind === 'run'; });
    var bits = [];
    if (ch.length) bits.push(ch.length + (ch.length === 1 ? ' change' : ' changes') + (ch.length === 1 ? ': ' + DCR[ch[0]].line : ''));
    if (ck.length) bits.push(DCR[ck[0]].line);
    if (rn.length) bits.push(rn.map(function (k) { return DCR[k].line; }).join(' · '));
    if (spec.roll) bits.unshift(spec.roll);
    if (!bits.length) return '';
    var open = !!DCSTATE.open[key];
    return '<button type="button" class="dc-roll" data-dcroll="' + esc(key) + '" aria-expanded="' + open + '">' + '<span class="dc-rl">' + esc(bits.join(' · ')) + '</span>' +
      (ks.length ? '<span class="dc-rs">' + (open ? 'Hide' : 'Show') + '</span>' : '') + '</button>';
  }
  function dcRow(ev) {
    if (ev.dataset.dc) return; if (ev.matches('.v13ev') && !ev.dataset.pw) return;
    var key = dcRowKey(ev), spec = key && DCR[key]; ev.dataset.dc = spec ? key : '-'; if (!spec) return;
    if (spec.into) { ev.classList.add('dc-rolled'); ev.dataset.dcinto = spec.into; if (DCSTATE.open[spec.into]) ev.classList.add('dc-rshow'); return; }
    var c = spec.c ? DCC[spec.c] : null, s = spec.s || (c && c.short); if (!s) return;
    var l2 = ev.querySelector('.l2, .qp-t > b');
    if (l2) { var codes = [].map.call(l2.querySelectorAll('.pw-code'), function (x) { return x.outerHTML; }).join(' ');
      if (l2.matches('b')) l2.textContent = s[0]; else l2.innerHTML = esc(s[0]) + (codes ? ' ' + codes : ''); }
    var after = ev.querySelector('.kn-say') || ev.querySelector('.l2') || ev.querySelector('.qp-t');
    if (after) after.insertAdjacentHTML('afterend', '<div class="dc-rowsl">' + dcShortHTML(c, s, spec.ex || (c && c.tag === 'EXAMPLE')) + dcRollLine(key, spec) + '</div>');
    if (c && c.form === 'full') ev.classList.add('dc-full');
    if (c && !ev.dataset.knopen) { ev.dataset.dcopen = spec.c; ev.setAttribute('role', 'button'); ev.tabIndex = 0; ev.setAttribute('aria-label', 'Open its card: ' + c.title); }
  }
  /* the open gate's row on the list: its outlook and short form */
  function dcGateRow(el) {
    if (el.dataset.dc || !el.classList.contains('gr-row')) return; el.dataset.dc = 'gate';
    /* the outlook mark alone, before the line the row already has (what the case and the Critic say): the row keeps its height on a small phone */
    var l3 = el.querySelector('.kn-gtx .l3'); if (l3) l3.insertAdjacentHTML('afterbegin', '<span class="dc-pills dc-gpill">' + dcPill(DCC.gate.outlook) + '</span>');
  }
  /* the quiet projects' rows carry their place in the records */
  var _npRow51 = npRow;
  npRow = function (id, e) { var i = NPD[id] ? NPD[id].ev.indexOf(e) : -1; return _npRow51.apply(this, arguments).replace('<div class="qp-ev', '<div data-npe="' + id + ':' + i + '" class="qp-ev'); };

  /* ---------- taps ---------- */
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var r = t.closest('[data-dcroll]');
    if (r) { e.preventDefault(); e.stopImmediatePropagation(); var key = r.dataset.dcroll, on = !DCSTATE.open[key]; DCSTATE.open[key] = on;
      r.setAttribute('aria-expanded', String(on)); var rs = r.querySelector('.dc-rs'); if (rs) rs.textContent = on ? 'Hide' : 'Show';
      [].forEach.call(document.querySelectorAll('.dc-rolled'), function (x) { if (x.dataset.dcinto === key) x.classList.toggle('dc-rshow', on); }); return; }
    var o = t.closest('[data-dcopen]');
    if (o && !t.closest('button, a, [role="button"]:not([data-dcopen]), .pw-dot')) { e.preventDefault(); e.stopImmediatePropagation(); dcSheet(o.dataset.dcopen); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.dataset && e.target.dataset.dcopen) { e.preventDefault(); dcSheet(e.target.dataset.dcopen); }
  });

  /* ---------- applying: after the plain-words layer has dressed each thing (data-pw), so neither undoes the other ---------- */
  /* v44 keys a sheet by the first one in the page, which is the closing one when a sheet opens another: key the one just opened */
  var _knOpen51 = knOpen;
  knOpen = function (id) { var r = _knOpen51.apply(this, arguments); if (!/^g:/.test(id) && knSheetEl && knSheetEl.sheet && !knSheetEl.sheet.dataset.dc) knSheetEl.sheet.dataset.knkey = id; return r; };
  var _nySheet51 = nySheet;
  nySheet = function (k) { var r = _nySheet51.apply(this, arguments); if (nyShEl && nyShEl.sheet) { nyShEl.sheet.dataset.dcny = k; dcDress(nyShEl.sheet, k); } return r; };
  function dcApply() {
    [].forEach.call(document.querySelectorAll('.pr-list > .pr-row:not([data-dc])'), dcHomeRow);
    [].forEach.call(document.querySelectorAll('#v13list .v13ev:not([data-dc]), #v13list .qp-ev:not([data-dc])'), dcRow);
    [].forEach.call(document.querySelectorAll('#v13list .ph-gate.gr-row:not([data-dc])'), dcGateRow);
    [].forEach.call(document.querySelectorAll('.kn-sheet[data-knkey]:not([data-dc])'), function (sh) { var id = DCK[sh.dataset.knkey]; if (id && sh.dataset.pw) dcDress(sh, id); });
    [].forEach.call(document.querySelectorAll('.kn-sheet.sm-sheet:not([data-dc])'), function (sh) { if (sh.dataset.pw || sh.classList.contains('qp-sheet')) dcSummary(sh); });
    [].forEach.call(document.querySelectorAll('.pp-sheet'), dcWaits);
  }
  var dcObs = new MutationObserver(function () { if (!dcObs.raf) dcObs.raf = requestAnimationFrame(function () { dcObs.raf = 0; try { dcApply(); } catch (err) { console.error(err); } }); });
  dcObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-pw'] });
  setTimeout(dcApply, 60);
  window.__dc = { DCC: DCC, DCR: DCR, sheet: dcSheet, apply: dcApply, state: DCSTATE };
