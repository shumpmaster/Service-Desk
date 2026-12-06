*Recorded by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ), 6 December 2026: a fresh Critic's plan review of specs/S-021.md on build/definer/S-021, verbatim below. Kept on main until S-021 lands on item/P-005.*

Verdict: FAIL
Outcome: The criteria, figures, settlements and joins hold against v57's source, but the header names no milestone, which a plan review cannot pass, so freezing waits on the owner's ruling on open question 1.

## Blocking
- **B1. No milestone in the header.** specs/S-021.md:7 reads `milestones: none yet (open question 1)`. Plan review (D-043) requires the header to name milestones in section 3 of docs/projects/P-005.md. M7's done-when (P-005.md:73) does not cover the map leading the list, as the spec rightly says, so nothing can be named until the owner rules. This routes to the owner, not the Definer. Once the owner rules, the spec needs one more round in which the header names the milestone. I checked the proposed M11 line (S-021.md:73). It reads as an achievement within Build and has a plain why, so it is fit to put to the owner. Before it is committed it still needs the Critic's line check under §3.

## Non-blocking
- **N1. AC9 promises more than v57 does (S-021.md:32).** AC9 says the project swipe "never starts from a press on the map, wherever the finger goes". In mapleads.js:119-141, pointerup is stopped only once a slide is on. Three kinds of press still reach v56's swipe (v56:4291-4296): a press on one of AC3's controls (js:121), a press inside the 24-point left margin (js:122), and a press whose first move was vertical (js:129). README:15 says the stronger thing, so AC9 can stand. It should be recorded as settled beyond the drawn code and given a test case for each of the three.
- **N2. AC6's line position is ambiguous (S-021.md:27).** AC6 says the line runs "at the finger's sideways place, starting from the arrow's event". In the code, xr = x0 + (x − fx) (js:89, :132): from the arrow, the line moves by the finger's movement and sits offset from the finger, not under it. It starts from the arrow only when the press is more than 26 points from every drawn event (`near`) and an arrow is shown. A test written to "the finger's place" would fail against the design.
- **N3. AC10's fallback order is incomplete (S-021.md:35).** AC10 leaves out the last fallback, which is the first event (js:177). It also does not say when "the map last led to" stops counting: a press off the map, a wheel scroll or a project switch clears it (js:121, :150, :191).
- **N4. The screen-reader claim is untested on a phone (S-021.md:36, :62).** "A screen reader's swipe up and down adjusts it" was never tried on a phone; README:27 lists desktop checks only. It belongs under Known limits, beside the gesture limit, and the test should say it checks the key events only.
- **N5. Weak evidence for "opening a milestone selects it" (S-021.md:23, :57).** The fact cites v56:7576, which is the second-tap clear, and :5078-5085, which shows the fold toggle. Neither shows that opening a milestone selects it. Cite README:13, or the v56 line that sets `state.sl` on opening.

## Checked and holding
- Figures match the source: 26, 8, 24 and 14 points; the 1.2 ratio; 2.4 s; 4 ms; the slider name and value text (js:17, :50, :89-97, :106, :122, :129-130, :162, :180; css:5, 8-14). So do v56's 60 points and 1.5 ratio (v56:4295), `pan-y` (v56:1011), `.bl-hit` (v56:3553), the bell's 6000 ms (v56:11824), `r8Centre` (v56:7471-7475), planned sprints left off the map (v56:4868), the `v13sync` pan (v56:5021-5037), `.ct-map` (v56:1766) and the fold buttons (v56:4931-4971).
- A folded phase is not opened: a folded milestone draws no body (v56:4961), and mlFolds holds only `it`/`sp` (js:42-46).
- "Left for the spec" is settled as P-005-map-leads-v57.md:19-20 reads it: the arrow hides, no momentum, a tick where the phone allows, routine commits not reachable, and the owner's selection is kept (AC4, from :14).
- The joins add the awkward cases the mockup leaves open: J1 hands over the event's id where v57 uses its array index (js:31); there are cases for a read mid-slide, a project switch and a cancelled pointer.
- Areas touched (src/public/**, tests/desk/**) are inside S-020's (S-020.md:763) and nothing wider is needed. The first-look note is rightly left unbuilt.
- Citations hold: S-020 :393, :400, :403, :410, :431, :672, :682; P-005.md:73 and :138-140; P-005-map-leads.md:5, :8, :10; library/facts/F-cf-02.md:4.
- Nothing in S-021 changes S-020's behaviour off the map (AC12). AC4 and AC9 change behaviour on the map only.

## Join-up review (Critic, plan)
I compared v57 with v56, the agreed screens. v57 adds only overlays that show while a finger is down (line, caption, ring, wash) and a focus ring that shows only with keyboard focus (css:14). Nothing v56 draws at rest changes. There are no blocking differences. N1 is the one behavioural difference and is carried as a risk.

## Open questions
1. Which milestone (OQ1, the owner's).
2. The size ceiling (OQ2, the owner's).
Both are genuinely the owner's. The spec raises no others.

Files: /home/claude/wt-definer-s021/specs/S-021.md; /home/claude/service-desk/docs/design/mockups/build-v57/source/mapleads.js; /home/claude/service-desk/docs/design/mockups/timeline-v56-craft.html
