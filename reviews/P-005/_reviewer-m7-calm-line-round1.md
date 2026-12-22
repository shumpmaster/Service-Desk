Verdict: FAIL
Outcome: The line is honest in every case I tried but one: a deploy waiting for the owner's approval can be named as pipeline "at work" beside "Nothing needs you."

**B1 (blocking, small).** `AT_WORK` in /home/user/Service-Desk `src/public/timeline.js` (:36, at 474b89ae) includes `waiting`, the status of a run held at an approval gate.
- **Reproduced on the real scheduler:** the Service-Desk page is open, and a desk-deploy run is waiting on a commit that main has since moved past. Home says "Nothing needs you. … The pipeline is at work in Service-Desk: desk-deploy."
- **Why:** the page's list covers every commit. The waiting list home uses reads only the runs on main's head, so it has no entry for this run.
- **When the run is on main's head:** the entry appears and the line is not shown, which is right.
- **Projects without `deploysNeedOwner`:** by reading, a waiting run there would also be called "at work", because it never makes an entry.
- **Smallest fix:** leave `waiting` out of `AT_WORK` for this line, and add a test with a waiting run in the page's list. AC49's "at work" on the page's Now can stay as it is.

**(1) Other cases**
- **Ended run:** it goes at the next poll.
  - N19, not blocking: if the owner leaves the page and the next poll answers faster than the one before, `lastSuccessAt - activeAt` is under 60 s. The old list then beats the newer one, and an ended run stays for one more poll under a fresh "Read just now". Using the page's list only if it came with the newest poll would close it.
- **Runs list can't be read:** no pipeline words, so nothing false about runs. "Nothing needs you" still shows, though a waiting deploy can't be told then. That was so before these commits.
- **Polls fail:** the calm line goes, so an old run is not named.
- **Project not yet read:** by reading, `calm` is false, so there is no line.
- **Requests:** none added. The same nine runs at c992b051 and 474b89ae asked for exactly the same counts of every kind.
- **`activeAt`:** nothing else changes. `timeline.js` is the only code outside the scheduler that calls `pageReads`, and only `runsAtWork` reads the new field.

**(2) Strip: good.** Only an open card carries `waits_on_owner`, and an answered one becomes `done` without it. So no failed or finished step turns amber. Nothing on the strip used `.ev.bad` any more. The project's own dot stays red for a stop, as AC5 says. The WaitGroup README still says red, so that difference needs recording.

**(3) Closer to AC54: one honest step.** Where a project's runs list was read, home could say how many projects have no run at work on main's newest commit. It must not call them "quiet". Open sessions should stay unnamed: some of those with no recorded end are long dead, and S-025 AC8 places none of them in a project.

**What I ran**
- `s020-home.test.mjs`: 33 pass, 0 fail.
- Build check: PASS.
- Surface guard: OK on each of the three commits. Over the whole range ca3edb67..474b89ae it fails on 532b380d, a commit by `orchestrator` on the builder's branch. That is outside my three, but it needs settling before the merge.
- I did not run the full desk suite or a browser. I did not read the Builder's summary. My worktree and this job's probes are removed.

**Open questions for the owner**
1. AC54 asks for what the AI team is at work on and how many projects are quiet. The line gives only pipeline runs and points to each project's page. Is that enough for M7?
2. A deploy waiting on an older commit is not on the waiting list, so "Nothing needs you" shows while an approval waits. This predates these commits, and the B1 fix stops only the "at work" words. Should it join the checks and deploys item after M7, or come sooner because of AC18?
