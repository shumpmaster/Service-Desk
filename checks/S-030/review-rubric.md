# S-030: what a person looks at

Check author, from specs/S-030.md (frozen 2026-12-23) before any work exists. Each line passes or fails; a fail names the line. The tests in tests/acceptance/S-030/ hold the rest.

- **S30-1. On a real list (AC1, AC2).** Look at: Service-Desk's Build phase, live, beside GitHub's own page of ten of its pull requests, among them one with an agent's branch merged inside it. Fails: one of the ten has no lane, a lane with another's mark, or a merge that is not its own; an inner merge stands on main though main's commits say which pull request brought it.
- **S30-2. It reads at a glance (AC3).** Look at: the Build phase in light and dark, with the milestone chosen as the page opens. Fails: the lines or main are lost against what lies under them, or stand out more than the marks; a name can't be read where a curve passes behind it; the arrow covers a letter.
- **S30-3. Room (AC4).** Look at: 375 by 667, with the Needs you bar and the milestone's chip both showing. Fails: either covers the other, or a control of the card can't be tapped.
- **S30-4. Speed (AC6).** Look at: S-025 AC5's times and S-027 AC1's, on Service-Desk's real list with its 172 lanes, measured as for S-025. Fails: any of them is missed; a request to GitHub that the desk did not make before; a ready-made list whose version is not 1.
- **S30-5. The weekly hand check (AC7).** Look at: the weekly check's written steps. Fails: they do not say to look, for each merged pull request in the sample, that its lane is there and its merge the right one, or that a wrong lane counts under V9; the sample or its script changed.
- **S30-6. The operating notes (AC7).** Look at: docs/handover/P-005/. Fails: they do not say in plain words that pull requests with no milestone are not on the map, and that an agent's own branch shows on its pull request's lane.
- **S30-7. The library (What this changes).** Look at: BranchMap, BranchToggle, PlanAheadMap, FixedCentre, MilestoneSelect and MapCard. Fails: one still says what S-030 replaces; the library's version did not rise; mockup v56 was changed.
