**S-027 draft 2 is ready for the Critic, with one gap left open.** It is still status: draft.
- **File:** /tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md, about 6,900 words, up from 4,700.
- **Commit:** `428d6902` on `build/definer/S-027`, local only. `efcb7b9f` below it merges your 33a40c30; I re-signed that merge as definer.
- **Checks:** `spec_check` status and facts, and `surface_guard` check and diff, all OK. Only specs/S-027.md differs from 33a40c30.

## Targets
Setting: Chromium at 390 by 844, processor 4 times slower, signed in, empty device. Medians of five runs, at Service-Desk's size at the freeze.

| | Normal signal | Weak signal | Basis |
|---|---|---|---|
| First readable rows | 3.5 s, every project | 10 s Service-Desk, 7.5 s the others | Measured: 2.1 to 2.7 s; 9.4, 6.8 and 6.4 s |
| No longer greyed, two smaller projects | 20 s | 40 s | Measured: 13.5 and 14.3 s; 27 and 35 s |
| No longer greyed, Service-Desk | 20 s | 60 s | **Modelled only**; tests gave 90 and 119 s |
| First rows at twice the size, Service-Desk | 4.5 s | 13 s | Modelled |
| No file, first rows, then whole list | 15 s, then 3 min | 30 s, then 6 min | Estimated; held once the gap closes |

- **How Service-Desk's grey shortens:** the page's comparison and branches are read before the desk's own first read. With nothing newer, the grey goes as soon as GitHub says so. I did not feed the desk's own read from the file (the other way), because the file must never be the source for what waits.
- **Cost of a first open:** at most 60 counted requests for the timeline's part, and 2,000 for Service-Desk's whole opening, against about 4,290 today. Without the file, at most 500 requests plus 500 GraphQL points for the timeline's part.

## The file and its job
- **Storage:** files on a GitHub release, named by maker version and commit. If the Builder's first step shows the redirect fails, marked chunks on a branch.
- **Trust:**
  - The server refuses a file GitHub does not record as put up by its job account.
  - The phone checks the file's fingerprint, then each text against main's tree.
  - A weekly comparison remakes the list from Git.
  - **What remains:** someone who can already write to a project and run a job there could show a wrong row with right texts, until that weekly check.
- **Rights:** one step makes the files with read rights only. A second step can write but runs no project code.
- **asks-merge:** starting the job needs a spec and release in the operating model, then adoption by Service-Desk and Model-Lab. The P-005 plan (section 4) says the model stays unchanged, so it is the owner's ruling. Until then a 15-minute schedule in those two stands in, so Part A does not wait.
- **One new server address,** `GET /api/ready`. S-020:553 calls that a stop unless named, so S-027 names it.

## What each frozen criterion becomes
**Part A**
- **S-025 AC4 (:48, :67):** a new device starts from the file. A kept list draws before any poll. Pinning holds only for direct reading. The compare and branches go first, which also changes AC2's read order (:39).
- **S-025 AC6 (:87):** "no row" becomes a greyed list.
- **S-025 AC7 (:94-99):** its first-open figures are replaced. Readings 5, 6 and 9 (:119, :120, :127) follow.
- **S-020 J1 (:553):** gains one address. The cap of 6 calls stands with the file.
- **S-020 AC38 (:503):** the request figure changes, and each repository gains a job-written file.
- **S-020 AC19 (:466):** a project's page opens at Now.
- **S-020 AC48 (:445), AC9 (:435), AC47 (:444):** narrowed.
- **S-020 AC42 (:545) and J9:** the weekly comparison and the log gain the file's figures.

**Part B**
- **S-020 AC18 (:465):** becomes the panel. "Not recorded"-only parts are left off, and the step's code goes last.
- **S-020 AC55 (:452) and AC12 (:438):** no "not recorded" on waiting cards; it stands elsewhere.
- **S-020 AC9, AC10 (:436), AC54 (:451), AC57 (:474), AC58 (:475):** "home's list" reads as the panel's.
- **S-020 AC17 (:443):** 44 px is the touch area.

## What each locked test becomes
**Part A (tests/acceptance/S-025/):** all of these now test direct reading.
- **Change:**
  - s025-page.test.mjs:16, and s025-lib.mjs:255-263 with every test that uses it: s025-page.test.mjs:47, :68, :128, and s025-reads.test.mjs:47, :114, :133, :145, :155, :178, :272, :286, :304.
  - s025-lib.mjs:221-228, used by s025-reads.test.mjs:80 and :272.
- **Change only if the gap lifts the cap or the pace:** s025-lib.mjs:133; s025-order.test.mjs:58, :114, :170.

**Part B (tests/acceptance/S-020/)**
- **s020-d2-ac12-13-53-56-words.test.mjs:30:** its title and lines :43 and :61 become "no such line".
- **Words can stay, but the meaning changes** (the test adapter opens the panel):
  - s020-j4-waiting.test.mjs:128 and :183-190
  - s020-d2-ac12-13-53-56-words.test.mjs:30 and :145
  - s020-d2-ac9-14-16-54-home.test.mjs:108 and :120
  - s020-d2-j7-outside-check.test.mjs:47

**No locked test** checks where the jumps land. The Check author writes those.

## The owner's list
1. The job in each project, put to him on its own before it runs. Recommended: yes.
2. asks-merge starts that job, a change to the operating model. Recommended: yes.
3. A project's page opens at Now. Recommended: yes.
4. Home keeps one line on what waits. Recommended: yes.
5. The bar goes away when nothing waits. Recommended: yes.
6. The redone glass. Recommended: approve it on his phone before Part B is built; Part A does not wait.

## What I could not settle
- **The gap:** how the desk reads GitHub directly, by Git's own download or newest first then GraphQL. AC5 holds either way. Send me the report and I will close it.
- **How soon what waits shows on a new phone.** My run counted 749 files and 784 histories over 25 minutes for the desk's own first read, close to S-025's own figure. The index test says 359 and 47. The owner's screenshot had a count while the timeline was empty, so not all of that read is needed first. The Builder's first step measures it.
- **Thin margin:** 10 s on weak against 9.4 s measured, and Service-Desk grows fast. Joining the desk's code into one file at deploy is the listed next step; it reverses the no-build-at-deploy rule.
- **Not tried by anyone:** a real iPhone, a real deploy, GitHub's own machines, or a release file read through the desk's server. The Builder's first step covers the server read and an iPhone. That GitHub's job account always shows as the uploader comes from GitHub's documentation, not a test.
- **For the Critic:** the 60-request ceiling is a judgment. So is dropping the grey before the second part's texts are checked, which gives speed ahead of a check that rarely fails.

Nothing here came from memory notes. No process of mine is left running.
