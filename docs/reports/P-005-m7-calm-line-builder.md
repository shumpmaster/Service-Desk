The edge fault, the 33 px title, the dots and the calm line are fixed on `build/builder/S-020-calm-line`. Head is 3727fb33, 3 commits on 36f5944e, not pushed. The calm line needs your ruling (below).

**1. Map card at a phase edge (55c42d30)**
- **Fix:** the chip is now laid over the card, beneath main's line, as v56 draws it, so the card never changes height. A name with no code is cut between words.
- **Check, scroll anchoring off:** Model-Lab 2.1 and 1.1 and Service-Desk 3.1, at 360, 414 and 1280, stopping at each phase edge.
  - Each crossing redrew the map once, with no redraws while still.
  - No row moved, including when the milestone was selected. I did not measure clearing it with its cross.
  - After the last 4 px nudge to the chip, I repeated Model-Lab at 360 only.
- **Rest of the card:** the filter's words, a cut and the folded line keep one height in every phase (Service-Desk, 360). I made the folded line unable to wrap. Lane names are inside the drawing, so they cannot change its height.

**2. The 33 px title (same commit)**
- **Cause:** it is a session's start row whose "Set out to" words are long enough to fade out. The fade was painted over the title's touch area. I reproduced it at 34 px on "Chief of Staff · 12 Nov".
- **After the fix:** 224 titles and row buttons on all three projects at 360, none under 43 px by hit test.

**3. Dots (ca3edb67)**
- "At work now" is grey and still when the project can't be read, unless a session is known to be at work.
- In an event's sheet, checks that are running, queued, cancelled or unknown were amber. They are now grey, by AC5; the library's CheckList says running is yellow.
- Home's "Live · not read yet" had a green dot; it is now grey (3727fb33).

**4. Calm line (3727fb33)**
- It now reads: "Nothing needs you. Nothing waits on you in any of your 4 projects. Each one's page says what the AI team is at work on. Read 1 min ago, as of …"
- **Not fully AC54:** AC54 also asks for what the team is at work on and how many projects are quiet. Home isn't given either: runs and sessions are read only for a project's page once it is opened.

**5. The dangling "·":** not changed. It is hidden on screen at 360 on home and the project page; it appears only in the page's text.

**Verified**
- S-020 desk tests: 578, 577 passed, 1 skipped, 0 failed.
- Home's four locked files: 25 results, none red, the same as the base.
- Build and surface_guard pass. A trial merge with orch/P-005-m7-second is clean. I did not test-merge with builder-17's branch.
- I did not look at the new calm line or dots in a browser; tests cover them.

**Needs your ruling**
1. Is the calm line acceptable for M7? Meeting AC54 in full means home reading every project's runs and sessions, which adds reads and changes `deskWorld` in src/public/timeline.js.
2. Home's two-week strip draws a waiting stop or gate in red. WaitGroup says so, but AC5 says waiting never takes the colour of failed. I left it. Which gives way?

Nothing here came from memory.
