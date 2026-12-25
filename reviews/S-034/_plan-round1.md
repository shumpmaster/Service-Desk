Verdict: FAIL
Outcome: The fix is the right one and small, and most of its facts hold. Four things need mending: one rule can show a wrong waiting time, "a merge card if the gate can't" is only partly true, some changed frozen sentences aren't named, and the owner's question leaves out two things they would want to know.

Paths are under scratch/d34/. I read only and ran nothing.

## Must fix

**1. AC5 can show the wrong time (specs/S-034.md:35-38).**
- It says the wait counts from the last move to ready. It also says the time is read "once, and again only after the pull request has been seen as a draft".
- If a pull request goes to draft and back between two reads, or while the phone is in a pocket, the desk never sees the draft. It keeps the old start and shows too many hours, which is the #628 fault again. It also breaks S-023 AC1 (specs/S-023.md:47).
- **Mend:** also read it again when the pull request's `updated_at` moves. The desk already holds that (src/lib/records.js:850), so finding out costs no request. Add the unseen draft to J2's awkward cases.

**2. `done` is a hole, and the table's reason for it is partly untrue (:19, :30, :101).**
- "If the gate can't, it files a merge card" holds for two steps only, a conflict and a by-hand merge (governance/checks/orchestrator_git.py:2921, :3087). When it fails on reviews, governance or the gate's record checks, it writes a note in queue/merge/ that says "This is a note, not a card" (:3083-3086). The pull request is then ready, unmerged and listed nowhere.
- With the gate off, `done` hides it as well.
- **Smallest mend: drop the exception and list every ready release pull request.** The draft gives the reason itself: the gate never opens one, so a ready one was "opened for the owner" (:14), and "better one too many than one unseen" (:30). AC2, the status read and J1's status cases go too. The cost is a short, needless "waiting" if the gate is ever on and about to merge.
- If it stays, correct :19 and tell the owner about both cases.

**3. Changed frozen sentences that aren't named (:50-59).** AC5 lists a pull request with no time. Named today is one sentence of S-023 AC3. Also changed:
- **S-023 AC1 (specs/S-023.md:41):** "every entry's `due_at` is a time taken from a record the read holds… It is never 'not recorded'".
- **S-023 AC3 (:59), and S-020:553 behind it:** a record not yet read keeps the project "Checking", and one that can't be read is "AC16's can't-read state".
- **S-020 J4 (specs/S-020.md:708):** its form gives `due_at` as a time. The draft says J4 stands "word for word".
- **S-026 (specs/S-026.md:20):** it lists by kind every read of the desk's own that its reserve must count. The new read is not among them, so name it and price it.
- **S-001's AC73 test (specs/S-001.md:12595-12601):** it lists "an `item/` pull request" among the made-up records and checks that things not counted are absent.

**4. The owner's question leaves out two things (:112-120).**
- The timeline can say "Waiting on you" while a reviewer is still at work, when the board says "With the agents", so the two can disagree. This is only in AC4 and Known limits.
- If `done` stays, a release can still go unlisted.
- One plain line each is enough. Otherwise the question is fair: the options are real, B's cost is honest, and the unknown about the key is told.

## Your five questions

**1. Still with the agents: acceptable as a known limit, once told.**
- It doesn't break S-020 AC8. That governs how a waiting step looks, not which steps wait.
- It does strain V9. S-001's Terms say a pull request with the agents is not one that needs the owner (specs/S-001.md:4665-4667).
- But it is so today for every pull request, and by the draft's own count it was minutes in two of 22. Mending it for all of them is a separate change.

**2. `done` with the gate off: yes, a hole.** It is narrow today, because only the Orchestrator writes `done` (status/P-005.toml:1). Must-fix 2 closes it.

**3. Notices from the merge: told plainly, in option A. They need not wait.**
- An early true notice beats none, and the notice is what this fix is for. Pointing it elsewhere would change the address every notice uses.
- Add two things: that this lasts until a production deploy is approved, however long that is, and what to do meanwhile (open the pull request on GitHub).

**4. The ready time.**
- **Cost:** one request per waiting pull request per opening is small. But "newest page" in one request isn't possible as far as I know, since GitHub gives this list oldest first. Say "the first page, and the last when GitHub names one", as the desk does for file histories.
- **Refused:** the person sees the step, last in its rank, with no "waiting" line and no reason. That fits S-028 AC1. Say how often a refused read is asked again, or it could be every minute.

**5. The 39 failing tests.**
- **I can't say which are allowed.** The draft names neither the tests nor the files it ran. The allowed list is L-0126: 68 names, in the run that tests/acceptance/S-025 makes. Running the four older folders directly also runs tests that later copies replaced, and counts one test several times.
- **On the list, the ones about what waits include:** AC20 (core screens list the same steps), AC22, AC24, AC59, AC62 (two), AC63, "J4 S018-D3-J4-sd-handover-sample", "J4: one entry of each of the nine kinds", and the J5 tests.
- **Does it hide one? I found none by reading.**
  - No locked case holds an open pull request from an `item/` branch.
  - The two J4 cases with open pull requests, and their copies, all hand over the events. #473 and #498 were never drafts, so their times stay. The altered #473 moves to 27 November 12:00Z, and nothing pins its old time.
- **The trial doesn't show it, though.** It covered the listing half only, not AC5's. See can-wait 1.

## Can wait
1. Run both halves through the S-025 runner and compare the reds by name with L-0126. Include S-027 and S-028: S-028's card test wants "waiting <n>" on every card (tests/acceptance/S-028/s028-cards.test.mjs:58).
2. The locked reader refuses any entry whose `due_at` isn't a time (tests/acceptance/S-020/d3-lib.mjs:119, and S-024's copy). S-034's own checks need another reader for the untimed case. Tell the Check author.
3. J1 says one place decides and the weekly sample takes its list from it (:67). Today the rule is also asked in src/lib/j22.js:487, src/lib/scheduler.js:1533 and :2519, src/notify/rule0.mjs:209, and src/tools/weekly-sample.mjs:216 and :470. If `done` stays, name them, or the sample's rows and the owner-check reads will differ from the list.
4. "On 25 December the owner had to ask in chat" (:6) cites no record, and L-0208 doesn't say it.

## What I confirmed
- The desk's rule, and the board's use of rule 0.
- The timeline's count from the opening.
- The gate acting on `done` and pushing the merge itself.
- L-0098 (the pipeline stays off).
- The notices' job taking its code from main.
- The weekly record's 22 pull requests, and #628's ready and merged times.
- S-001 AC2 already asking for this.
- Every template section is there, and M7 is a milestone in section 3 of the project document.

## Not checked
- Anything on GitHub: the 22 waits, the median, the verdict times, the gate's state, or whether the key may read the events.
- The trial's 46 and 39.
- GitHub's order for the events list, which is from my own knowledge.
- S-025's words on requests, in full.

**D-050:** I passed S-027's plan, whose AC6 lists what the count draws on. I didn't notice then that release pull requests were left out, so this gap got past my own check too. I also passed S-028's plan, whose AC1 I rely on in answer 4.

