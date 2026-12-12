# Ruling restated: S-024's event-list differences (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026, under L-0070.*

The Critic on S-024's locked checks (reviews/S-024/_critic-checks.md on item/P-005, finding N4) found that the ruling in docs/briefs/P-005-S-024-critic-checks.md understated what it covers. The ruling now reads:

> Every event `number` after an added event shifts, by however many events were added before it, dotted numbers included. An existing event's time may be dated by an added record when no expectation pins that time. Deploy events made from added deployment records replace the run's own fallback event. All three are expected and are not a stop.

Carried forward from the same review, not decided here:
- N1 and N2 go to the Check author in a later round: the `altered` exception now also covers two handover cases, and the "Who decided" (b) rule needs naming in the README as S24-3.
- N3 is a Build-gate risk: no locked check pins which commit dates rows :116, :148 and :151 in item 12's case, and today's build still dates three of them by side-branch commits. A hand check at the Build gate, or a later spec, must pin them. It goes to the owner with the facts-lint route.
