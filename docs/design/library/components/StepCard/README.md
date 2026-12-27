# StepCard

A white, rounded panel round neighbouring steps of one pull request in a project’s list, so the steps of one piece of work read as one (S-035). The owner’s choice C in "Timeline list: clearer sections" (docs/LEDGER.md L-0219, L-0230; docs/design/mockups/list-sections.html).

- **What makes one**: a step belongs to a pull request only where its own record says so: it is the pull request, it is a review filed under its number, its record links to that one alone, or its record links to the commit that is its merge. A session’s start or handover never does. Neighbours of the same pull request share a card; anything else, a section’s heading or a "still loading" line ends it. No step moves, so a pull request can have several cards. A step of none stands on `ground`, with a hairline (`separator`) between neighbours.
- **Drawn**: `surface`, radius 16, a soft shadow, 6 outside the rows at each side and 12 from the next card. Each row draws its own piece of the panel, with no box round them.
- **Heading**, on a card of two or more: the pull request’s title in 15 semibold on one line, cut with "…", and its number at the right in `text-2`, over a hairline. "Pull request" where the title is not held or not recorded. VoiceOver reads it as a heading, "Pull request 630, <the whole title>".
- **One step**: no heading. Its number, 12 semibold, stands on the step’s first line just before the time; where both don’t fit it takes the second line, under the kind.
- **A step that waits on you**: its band runs from edge to edge as before (S-028 AC7), over the ground, not the card; the card gains a 1.5 line in `status-wait-arc`, over the band.
- **Room for the "Needs you" bar** (L-0236): the time, the number, the heading’s number and "Show all of it" end 24 in from the row’s right edge, on every step of the list, in a card or not, whether or not the bar is there. Titles, details and hairlines keep the full width.
- **More contrast, forced colours**: a 1 px line round every card.
