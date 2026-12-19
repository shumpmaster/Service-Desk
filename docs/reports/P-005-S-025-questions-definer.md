Outcome: All three are case (b). Each locked check goes further than the frozen specs. S-025 and S-026 support the offered reading on question 1. S-025 AC1 does not replace S-018/S-020 J1 for handovers or cards. The fake has to answer a tree read by tree sha. None of the three test changes alters a spec's meaning.

I edited and committed nothing. I read the specs and the locked checks only, in /tmp/claude-0/s/314175813734/scratchpad/wt-item at 5cbf2786. I answer as the author of S-025 and S-026.

**1. s025-page.test.mjs:35 (AC6, a later open, the b9a push case): case (b).**

- **The offered reading is right.** AC6 applies only "When any part of a project's list is unread" (specs/S-025.md:87).
- **On a later open nothing is unread until something changes.** AC4 says a 304, or the kept head again, "changes nothing and reads nothing more" (:59). A branch's place is kept by its head sha and stands until that head changes (:40). The branches read is the page's own read, made in minutes 0 to 4 (:66, :98).
- **So the list is read again before minute 2.** Once the poll has answered the kept head (b9a001ee, since the head moves only at minute 2) and the branches pages have answered with no change, every part is read. AC6 no longer applies, and the list is a read list. Its own words, "Not begun" where that is true at b9a001ee, are S-020's and may be drawn.
- **S-025's own locked-check item 3 scopes the ban the same way.** It says "No row says 'Not begun' or 'No events yet' while a part is unread" (:162).
- **S-026 changes nothing here.** It narrows only the named words of AC4, AC7 and reading 9, all about the floor, and "No screen, word, component or colour changes" (specs/S-026.md:4).
- **What is wrong with the test.** It forbids the words in every minute before the rows change, including minutes in which no part is unread.
- **The change, in one sentence:** hold the two words only in minutes in which a part of the list is unread, meaning before the first poll answer and first branches read have both come back, and from the head move at minute 2 until the new list is drawn. This does not change the spec's meaning.
- **A note I am not settling.** If a view is drawn while a part is unread and the kept list holds a "Not begun", AC6's two lines pull apart:
  - :89 says the kept rows "keep their kept numbers and states".
  - :91 says "So no milestone says 'Not begun' … while a part is unread". It names no word to draw in its place.

  I wrote :91 as following from :88 and :89, meaning no state worked out from a part-read list. I did not mean it as a ban on a kept state drawn greyed. Its literal words do reach that case, though. This would arise in a minute-0 view drawn before the poll answers, or in minutes 2 until the change. It is one spec's own wording, not two frozen specs disagreeing. If the Chief of Staff wants it settled, it is a question for the owner, not something the test can decide.

**2. s025-reads.test.mjs:67 (AC1): case (b). AC1 leaves S-018 J1 (through S-020 J1) as it is for these records.**

- **AC1 is scoped to J1.** It says time and writer come from the adding commit "as J1 says" (specs/S-025.md:26).
- **The adding commit is J1's own term.** Words defines it as "the commit J1 times and attributes a record file's events by". It cites the J1 rows that say "`writer` and time from its adding commit" (S-020:554, :557 to :559; specs/S-025.md:15).
- **The same J1 sets these two records otherwise.**
  - Handover: "a handover file in docs/handoff/ on main and the session's `end` line, `writer` `agent chief-of-staff`" (S-020:554, as S-018:267).
  - Open card: a decision card is timed by its dispatch-log `card` entry, the earliest where there are two (S-020:511 and :701; S-018:226 and :414).
- **The list at :33 to :35 is about what the history read is not needed for.** It names what the page reads for times other than the adding commit. It is not a full list of J1's exceptions. Even so, the card's time is a dispatch-log line's own `time` (:34). The handover's time and writer come from session lines, which AC4 keeps (:55).
- **S-025 replaces nothing in S-018 or S-020.**
  - The header says it "supersedes none" and that every criterion, join and locked check "stands as written" (:4).
  - AC13 says they "stand and pass" as S-024's runner runs them (:109). That runner, and S-025's run.cjs, import the S-018 tests, including S018-J1-session, S018-J1-two-card-lines and S018-J2-model-step.
  - Under the stop rule, a change to an S-020 join beyond the readings S-025 names is a stop (:254). No reading in "How S-020:553 reads" (:113 to :129) touches handovers or cards.
- **What is wrong with the test.** `datedByAdding` (s025-reads.test.mjs:25) takes every likely record file except the dispatch log and the ledger. It also maps an orchestrator commit to "the Orchestrator" (s025-lib.mjs:379), so it wants the handover's writer to be the Orchestrator and the card to be timed by its adding commit.
- **The change, in one sentence:** hold to the adding commit's time and writer only the events that J1 times and writes by their adding commit, and leave out events J1 sets from other records (handovers and session starts from session lines with writer `agent chief-of-staff`; cards by their dispatch-log `card` entry; any other J1 rule that names another source). This does not change the spec's meaning.

**3. The tree read: case (b). The fake is wrong against S-001 J1 and S-025's own item 1.**

- **The desk's own poll reads the tree by tree sha.** S-001 J1, poll step 4, is `GET /repos/{o}/{r}/git/trees/{treeSha}?recursive=1`, with the tree sha taken from `branches/{default}`'s `commit.commit.tree.sha` (specs/S-001.md:14540 to :14552, and :19070 to :19073 for the facts it relies on). That rule still stands; S-025 reads only S-020:553 narrowly.
- **S-025 item 1 requires the fake to answer the reads the desk makes.** It says the fake answers "the reads the desk makes, in GitHub's forms", "the tree" among them (specs/S-025.md:133 and :134). A 404 on a tree sha fails that.
- **The fake contradicts itself.** Its own answers give `tree.url` as `.../git/trees/<tree sha>` (s025-github.mjs:89 and :279), a URL it then answers 404.
- **For the page's own tree read, S-025 allows either form.** AC4's 300-file case asks only for "one read of main's tree" (:64), and the Facts record no form. Reading it by commit sha is not against the spec, but it does not excuse the desk's own poll.
- **The change, in one sentence:** make the fake answer `git/trees/<tree sha>` for any tree of the clone, and keep its answers for a commit or ref sha. This does not change the spec's meaning.
- **Cost against S-026's figures: none either way.**
  - In either form a tree read is one counted request. Recursive trees have no pages, and `truncated` is false at these sizes.
  - The tree sha comes from the poll's branch answer, which the desk already parses (S-001 J1 step 1), so the tree-sha form costs no extra request.
  - S-025's push figure (its t is 1), S-026's reserve, its margin of 100 (which carries "a head move's tree read", specs/S-026.md:21), the first-open figure of about 4,150 under 4,400, and the room of about 125 record files all stay as written.
- **The one real cost is the fake as it stands.** A build that follows S-001 J1 is answered 404 at every tree read. Under AC3 that read is asked again each cycle and shows the can't-read state from its third failure (:47). Those retries are among the margin's uses, so they would eat it every cycle, and the desk's own read would never finish. The red results would then measure the fake, not the build.

These are my readings as author. Each still needs the Chief of Staff's ruling before the Check author changes a locked file.
