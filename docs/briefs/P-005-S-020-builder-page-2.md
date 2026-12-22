# Brief: Builder, piece 10 (a project's page), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026. Rulings under L-0070.*

Continue on build/builder/S-020-page from 2a2109ac in /tmp/claude-0/s/314175813734/scratchpad/wt-builder10. Same identity, trailers and checks as round 1 (docs/briefs/P-005-S-020-builder-page.md). Do not read the reviews' files; everything you need is here.

## Rulings

1. **The live reads are part of this piece (Reviewer B2).** A page that says "Checking <project>…" for good is not a coherent piece. Add, inside S-020:553's budget, the reads the page needs: the main line's first-parent commits (paged, newest first, as far as the page shows), the open branches, and J15's runs whose status is queued, in progress or waiting. Fill `world.pages` from them in src/public/timeline.js instead of the hard-coded `events: null`, `runsActive: null`. Set `oldestMain` from the main-line read, so a missing card is dated once its oldest commit is shown on the main line (Reviewer N4). Measure and report the first-open request count for Service-Desk with a recorded or mocked read.
2. **Checking means checking everywhere (Reviewer B1).** While a part is unread, the phase pill menu, the sessions sheet's sections and At work now say "Checking <project>…" for that part, never "None…", "No run…" or "No AI session…".
3. **Taps redraw (Design 1).** timeline.js:235 wraps a node that is already a DOM node; fix it, and do not swallow the error silently. Add a desk test that drives the DOM path (open a fold, tap "Earlier", scroll-up load) so this is caught.
4. **Escape closes the sessions sheet (Design 2).**
5. **Contrast (Design 3, 4).** Words on `--fill` use `--text-2-on-field`. The being-read state fades only icons and tags to .55 and sets text to `--text-2`, as timeline-v56-craft.html:3191-3192; every text stays 4.5:1 or better in both themes.
6. **Now is a hairline line, not a NowBlock (Design 5):** blue dot, "Now · <time>" in blue, then the read line, as timeline-v56-craft.html:3183-3185 and ProjectStates.
7. **Design non-blocking points to fix:** below 370 px the phase pill shows ring and number alone and the project name is never cut (TopPills v45, ProjectStates); the phase pill takes the page's own phase, not home's, so pill and list agree; Ahead keeps its full sentence (AheadSection); font weights only from the ramp (400, 600, 700). Pill height stays at the 44 hit size; do not change it.
8. **Reads that cannot show give "needs", not a time (Reviewer N3).** In `reachedMainOf`, when the read cannot show the commit is on the main line or when it was merged, report what is needed instead of the commit's own time.
9. **Budget (Reviewer N5).** Clamp the deploy reads to the room left in the call's 25 units; a list of deployments that may hold more than one page is read further or reported as needed, never cut silently.
10. **AC12 fallback (Reviewer N6).** A merged PR with no milestone line falls back to the milestones line of the spec its merge commit's `Spec:` trailer names.
11. **Open sessions not placed (Design open question 1):** keep AC51's placement as built. The question goes to the Definer with the three design questions already carried.
12. **The two red locked tests (d2-ac47 plan-order-altered; d2-ac12-13-53-56-words:37-38):** the Reviewer finds the build reads S-022 correctly. Leave the build as it is; the tests go to the owner and the Check author.
13. **Scope flags:** do nothing; a ledger entry goes to the owner at merge.

Report: what changed, both locked runs compared by name with round 1 (2a2109ac), `npm --prefix src test`, build, cmp, surface_guard, and the first-open request count.
