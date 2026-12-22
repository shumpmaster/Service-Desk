**The draft plan is committed but unfinished.** How a new phone loads the timeline, and how fast, is left as five marked gaps, as you asked after L-0131. Items 2 to 4 and item 1's behaviour are written.

- **Commit:** `ea4e5ee2` on `build/definer/S-027` (local, not pushed), one file: `/tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md`, status draft.
- **Checks:** `spec_check.py status` and `facts`, `surface_guard.py check` and its diff of the branch all pass. No Critic has read it.

## What it says
- **Part A, loading (AC1 to AC9):**
  - The first rows and the whole list each get a target in seconds.
  - Nothing shown early may later be untrue. Numbers, phases and counts are withheld until final.
  - Progress is real counts, and the page is never blank.
  - A ready-made list that is behind main shows with its time and catches up. A missing or damaged one is refused whole, and the desk reads GitHub directly, newest first.
  - It never decides what waits on the owner, and never says "Nothing needs you".
  - Hiding or closing the page part-way loses nothing already read.
- **Part A, jumps (AC10, AC11):**
  - Show on timeline opens the step it names, even while the list is loading.
  - The round button always goes to Now.
- **Part B, cards and floating bar (AC12 to AC17):**
  - Cards have measured type sizes and gaps.
  - The bar's show and hide rules are in one table.
  - The panel closes back to exactly the same place.
  - The waiting list leaves the top of home and of project pages.
- **Splitting the work:** either part can merge first. Both touch `src/lib/tl-home.js`, so the second takes in the first.

## Loading: no recommendation yet
The gaps are:
- **G1, G2:** the two targets.
- **G3:** direct reading's own times.
- **G4:** how fast a first open may read.
- **G5:** the ready-made list's form, its writer, and who compares it.

I measured these before your message, and they may help the three helpers:
- **A first open takes 43 minutes on main at `6ccaf353`.** The desk's own read made 1,637 requests in 25 minutes, then the page made 2,876 in 18. That is one run of the existing test against a fake GitHub.
- **About 4,290 of those count towards GitHub's hour (my estimate).** The plan allows 4,400 before the page must wait for the hourly reset. 224 record files were added in the last week, at about 2 requests each, so it passes that within days. Reading faster cannot fix this; only fewer requests can.
- **The records are 16.6 MB, or 6.4 MB gzipped.** Downloading the whole repository is 158 MB compressed, so that is out.
- **The newest 100 commits touch only 77 record files.** Drawing newest first is therefore cheap.
- **GitHub's published limits (docs.github.com, read 22 December 2026 through a page summariser; not in the spec):**
  - 5,000 requests an hour, 900 points a minute for REST and 2,000 for GraphQL.
  - 100 requests at once, 90 seconds of processor time a minute, and a 10-second GraphQL timeout.
- **GraphQL is refused in these sessions.** Batched reads could not be tested here.

**One correction to the request record:** it says leaving the page can lose up to 5 minutes of reading. `src/public/sandbox.js:5748` already saves when the page is hidden, so that loss applies only if the phone kills the page without warning. I read this in the code and did not try it on an iPhone.

## What it changes in frozen plans and locked tests
The full list with lines is in the spec under "What this changes". In short:
- **Criteria:**
  - S-020 AC9, AC10, AC18, AC19, AC38, AC47, AC48, AC54, AC57, AC58, J1's reads and J9.
  - S-023 AC3's cap on calls.
  - S-025 AC2, AC4, AC6, AC7 and readings 5, 6 and 9, for a first open only.
  - S-026 stands unless G4 moves one of its figures.
- **S-025's tests (Part A):** `s025-page` and `s025-lib` treat any drawn row as "everything is read", so those checks and most of the `s025-reads` cases change.
- **S-020's tests (Part B):** seven tests look for the waiting rows on home, and one of them also on the project page. Their words can stay if "home's rows" means the panel opened on home.
- **Jumps:** no locked test covered where they land, which is how the fault got through. The spec asks the Check author to write both.

## Decisions for the owner, each with my recommendation
1. A project's page opens at Now, not at what waits: yes.
2. The Needs you tab stays, for what was sent, returned and answered: yes.
3. Home keeps its one sentence, which opens the panel: yes.
4. The bar disappears when nothing waits: yes.
5. A job that writes the ready-made list into each project's repository: not ready to ask until G5 is filled. The earlier ruling allows such files for run and check results only, and leaves the writing job for its own approval.

## Not settled
- G1 to G5.
- Whether the bar clears every control on a real phone. The spec asks for a real-iPhone try before the owner is asked again.
- Part B's sizes may need to follow the mockup if the owner prefers something else there.

Send me the three helpers' findings and I will fill the gaps for plan review.
