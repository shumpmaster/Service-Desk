# Ruling needed: six choices the rewritten timeline spec leaves to the owner, two of them before it is frozen

Milestone: M7, M8

## In plain words
- The idea: the desk's timeline spec, rewritten to the frozen design (v56) and the sort, must say exactly what gets built; where the design and an earlier ruling disagree, or the design does not draw something the plan asks for, the spec writer does not choose.
- Established: the rewrite (S-015, a draft superseding S-013) carries 36 of S-013's criteria and adds 14; every check it ran passes. It found these six choices.
- Left open: the four smaller questions carried from S-013 (where the weekly value record lives, which version of the rules a count uses, a step that leaves and returns between alerts, a week with no device log) go to the owner at the scenario card, as before.
- Next: the Critic's plan review of S-015, with these answers in it; questions 1 and 2 must be answered before the freeze.
- Heading: the build of M7, then M8, to v56, once the operating model's 3.8 batch 1 lands and the desk takes it.
- Outlook: On plan.
- Sure: high on 3 to 6; medium on 1 and 2. Would change it: on 1, if "vermilion means needs you" is a rule the owner still wants seen on the phone; on 2, if the owner wants every new mark drawn and looked at before anything is built.

WHY: The spec cannot be frozen while it says two contradictory things about the accent colour, or while the plan asks for marks and a key row the frozen design never drew. The rest each change one criterion. Unruled, the Critic reviews a spec with open choices and the freeze waits.
OPTIONS:
  1. **The accent colour.** The freeze kept the October ruling's accent ("the accent stays"), and that accent is "one vermilion accent meaning only 'needs you'". The frozen design draws no vermilion: its one accent is blue, meaning the selection or now, and "waiting on you" is amber (the waiting colour, status-wait).
    A. The design's colours: blue for the selection or now, amber for what waits on you. The October ruling's accent is replaced, as its typeface was. Brings: the build matches every mockup you ruled on; nothing in the design changes. Asks of you: giving up vermilion. Costs: nothing.
    B. Vermilion for what needs you. Brings: the October rule kept. Asks of you: a design layer (v57) changing the library's colours, looked at before the build. Costs: one design round.
  2. **What the plan asks for that v56 does not draw**: M7's second key row (gates, decisions, research, stops), the marks "reconstructed", "no longer kept" and "from a kept copy", a stalled event, and a line for when no outside check is approved.
    A. The build draws the marks, the stalled event and the line in v56's existing grey text tag (no new colour), and the key row from v56's existing kind icons opening the Words sheet; the Design reviewer checks each against the library. Brings: no design round. Asks of you: trusting the Design reviewer with five small marks you have not seen drawn. Costs: nothing now.
    B. Draw them first, as a design layer (v57), for your look. Brings: you see each before it is built. Costs: one design round before the build.
    C. As A, but drop the key row: M7's done-when is reworded without it (a milestone rewording, checked by the Critic). Brings: one less thing to build. Asks of you: accepting the timeline with no separate key.
  3. **"One timeline across all your projects" (M7).** v56 draws home (one list of what waits across all projects, then each project's card) and a page per project, not one line of every project's events.
    A. That whole is M7's "one timeline". Brings: the spec follows the design. B. One line of every project's events is still wanted: a design layer, then a criterion.
  4. **A handover that waits on you, and the experiment that counts waits (E2).** A handover has no record of its time until batch 1 lands, so E2 would find it missing, and the plan's stop rule would stop the work.
    A. Your sort ruling is the approved record change M6 asks for: E2 marks the handover "not recorded" with that ruling beside it, and the stop rule does not fire. B. E2 runs only after batch 1 lands.
  5. **Start the next session.** The design opens a new Claude session with the handover as its first message. Whether a link can fill in that first message is not known.
    A. If it cannot, the button copies the start prompt and opens Claude, as the answer's copy fallback does. B. If it cannot, the button is left out until it can.
  6. **Two orders until the timeline replaces the old screens (M10).** Home ranks what waits by what it holds up; the old core screens keep the desk's published order.
    A. Accept two orders until M10. B. The old screens take home's ranking now (more work in this spec).
RECOMMENDATION: 1A, 2A, 3A, 4A, 5A, 6A. Each keeps the frozen design as it is and the build moving; 4A is what your sort ruling already said ("not recorded" for now for steps with no record of their own).
RISK CLASS: R1   REVERSIBILITY: reversible (each changes a draft spec's criteria, before freeze)   BLAST RADIUS: the timeline's spec (S-015) and its build; 1B and 2B add a design round
DEFAULT: none (asked in the session; the freeze waits on 1 and 2)   TIMEOUT: none

## Context
- The Definer's rewrite of S-013 is S-015, a draft on build/definer/S-015 (927555c6), with ten open questions in its "Open questions for the owner"; questions 1 to 5 and 10 are these (source: specs/S-015.md on build/definer/S-015).
- The freeze ruling kept the October accent: "the accent stays" (source: decisions/questions/P-005-freeze.md).
- The October ruling's accent is "one vermilion accent meaning only 'needs you'" (source: decisions/questions/P-001-redesign-type.md).
- The frozen library's accent is blue #0a6cff, and "waiting on you" is the amber status-wait (#c27c00 light) (source: docs/design/library/tokens.json; docs/design/library/README.md).
- M7's done-when names "a second key row for gates, decisions, research and stops" (source: docs/projects/P-005.md §3, M7).
- The sort ruling accepted "not recorded" for now for steps with no record of their own (source: decisions/questions/P-005-sort.md, ruling 3).
