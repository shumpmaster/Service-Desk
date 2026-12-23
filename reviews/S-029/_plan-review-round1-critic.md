All three need changes. For S-046 and the weekly rule the fixes are to the words. I read the files and ran nothing. I left the Definer's own report closed.

**Self-check flag (D-050):** I passed S-027's plan and its locked tests. AC9, J3 and the early-request test, which I judge against below, are my own earlier checks. Points marked † rest on something S-027 left open and I did not catch then.

=== S-029 ===

Verdict: FAIL
Outcome: The idea is sound, and most of what you asked me to refute stands. Five points must change: one could break a locked test, one can't be tested, and three tell the owner less than is true.

**What held**
- **Page rules:** `script-src 'self'` is unchanged.
- **An old page just after a deploy:** no worse than today. Every file is sent with `no-cache` (`src/public/_headers:6`) and `sw.js` keeps nothing. The one mix left is a page already open that asks for its worker late and gets the new one. That can happen today too.
- **The undo works.** `desk_pick_commit.sh:46` allows a commit that changes only the workflow.
- **The S-001 lines cited are right.**

**Must fix**
1. **"Proved to be the same code before it can be merged" (AC2, :19) is not what the checks do.**
   - The fingerprint proves the same tool gave the same bytes. The draft's own risk says so (:64).
   - The browser tests are the real evidence, and no job runs them. desk-build runs only `tests/desk/` (`desk-build.yml:50-52`; `tests/acceptance/S-027/README.md:9`). So a later code change could merge with a joined file no browser has opened.
   - Say: "then the joined file is shown to be made from the reviewed files, and is tried in a browser before it is merged." Then say who runs those tests on each later change and where the result is recorded, or have desk-build run a short browser check.
2. **The deploy machine would run the Builder's code for the first time (AC3, :25-27).**
   - `src/tools/join.mjs` runs before the step that holds the Cloudflare key, on the same machine and in the same job. "The step holds no secret" is true. But a faulty or hostile script could alter the installed wrangler, which then runs with the key.
   - Today the job runs only `.github/scripts/` (class R3, the owner's approval) and pinned wrangler. `src/tools/**` is class R1, reviewer only (`governance/risk-paths.toml:27`).
   - Put the script in an R3 place or class, as was done for `src/notify/**`, or tell the owner plainly. List S-001's "What is still trusted" (:17824-17831) among the lines changed.
3. **The worker's early line must stay (AC5, :29).**
   - S-027's locked test holds `app.js` back and fails if any code file but `sw.js` is asked for only after it (`s027-set.test.mjs:83-88`). On a joined copy, `tl-build.js` is such a file.
   - AC5 removes the early lines "for files now joined". AC1 lists `tl-build.js` as joined, so a Builder could fairly remove its line.
   - Say: "The lines for `app.js`, the early request's file and `tl-build.js` stay."
4. **AC4 (:28) can't be tested as written.**
   - "When `app.js` does not arrive" gives no signal and no time. A stalled connection reports no error. A clock would tell a slow phone "couldn't load" while the file is still coming.
   - Say: it shows when the browser reports that `app.js` failed to load or failed as it started, never because time has passed.
   - "Never 'Checking…' for good" is also untrue if both files fail. Say that case stays as today.
5. **The owner's question (:71) leaves out three things:**
   - Nothing was tried on a real deploy, in Safari or on an iPhone (:59 says so, the question does not).
   - Point 2 above.
   - The undo is more than one approval: the workflow change, then the preview, then production, since production takes only what the preview last deployed (`desk_preview_check.py:77-80`). "With the owner's approval as always" (:31) reads as one.

**Can wait**
- The 8 and 5.5 s targets look reachable: about 7 s, and 4.7 and 4.3 s, plus about 0.2 s for keeping names. None was measured with S-027 built, so call them a forecast until `--code one` has run.
- Have the join stop on any warning from the tool.
- :31 should say the step comes out of both jobs.
- Any two pull requests that change the page's code will now conflict in `src/joined.json`. J1 says so; the owner may notice slower merging.

**Could not check:** the browser trial, the sizes, the repeated fingerprint, and wrangler's warning on a changed copy.

=== S-046 ===

Verdict: FAIL
Outcome: The main claim is right: no new right is needed. The design is small and safe. Two things the owner reads are not true, and one gap appears once the schedule goes. All are fixes to the words.

**What held**
- **The right:** asks-merge already holds `actions: write` (template `asks-merge.yml:27`) and already starts governance with it. The list's job brings its own rights, and asks-merge already holds the one that writes (`contents: write`).
- **Deleting withdrawn lists is safe.** The job deletes only sets named in the stop record. Phones already refuse those, and an entry is never removed. S-027 AC9 (:69) allows it for a run by hand.
- **Projects without the job see no change.** The change to S-033 AC4 is listed.

**Must fix**
1. **"You see nothing else, decide nothing new" (:9) is untrue.**
   - The draft's own :39 needs the owner's verdict on each project's workflow change.
   - Nothing gets faster when this merges, only when a project takes it. Service-Desk can take it next. Model-Lab waits for its next full update and stays at up to half an hour (:37).
   - The desk counts this job as one of main's checks (`src/lib/records.js:914`, `:1003-1006`). After an asks-merge merge the project will show it running and, if it fails, "CI failing on main's head" (`src/lib/model.js:724`).
2. **The deletion is only in the facts (:51).** Put it in the owner's paragraph: "From then on, lists that were withdrawn are also deleted by themselves after a merge, not only when someone starts the job by hand." Add that the Chief of Staff must save a copy first if a withdrawn list is still needed to find the fault. List it as a change to how S-027 AC9's "Run by hand" works in practice.
3. **The Orchestrator's pushes are missed (:6, :36, :57).†**
   - It also pushes to main with the workflow's own token, which starts nothing. That is why it starts governance itself (`orchestrator.yml:432-437`, `:462-468`).
   - Once the 15-minute schedule goes, such a push leaves the list old until some other push or merge. The draft names only "a missed start".
   - S-027 J3 allows the schedule to go, so this is not a breach. Either have the Orchestrator start the job too, keep a slow schedule, or state the gap to the owner. Up to 4 of the last 50 pushes were not asks-merge's; I could not see how many were the Orchestrator's.

**Can wait**
- With no schedule, a run that starts and then fails (GitHub limiting the stop-record read, say) is not tried again until the next push or merge. Add it beside "a missed start".
- "Within about five minutes" is S-027's nine times in ten; add "usually".
- "What it does not allow" could add that this right can also start workflows that use secrets, such as desk-notify, as it can today.

**Could not check:** GitHub's pages on rights, and the versions of the other projects' copies.

=== Weekly comparison ===

Verdict: FAIL
Outcome: The rule itself, "make the set again as things stood then", keeps AC9's promise and changes no frozen criterion. The stopgap in the last paragraph does change AC9. The rule also misses two cases, so a true set could still be withdrawn, or a set never compared.

**What held**
- Points 1, 2, 3 and 5 only give "again" its proper meaning.
- Point 4 uses AC9's own exception fairly, provided every listed difference is checked by hand and written down.
- Pull requests are listed by creation date (`src/lib/github.js:75`), so leaving out newer ones and reading further back works.

**Must fix**
1. **The stopgap (:20) changes AC9, so by the note's own test (:14) the owner must decide.**
   - "Run only on a set just made" is a lighter comparison than "every set on the releases".
   - "Should not withdraw anything" until the hand work is done turns AC9 round. AC9 withdraws unless the set is shown right.
   - AC9 starts "when the timeline is live". So the simplest fix is: "This must be built before the timeline goes live. If it is not, the owner decides on any lighter check until then." No owner decision is then needed now.
2. **Pull requests opened while the job was running (point 3).** `made_at` is noted before anything is read (`desk-ready-list.yml:41-43`), and pull requests are read later (`:94-98`). One opened in between is in the true set but left out of the remake, so it reads as a difference. Give it point 2's rule: either answer is accepted. Do the same for one that changed in that time.
3. **Sets of the older version.†** Releases keep sets of the last two versions, and AC9 covers "every set". `--against` looks only for the current version's file (`ready-list.mjs:303`). Say each set is remade with the desk's code at the commit that made it.
4. **"It never shows a wrong row" (:16) is untrue.** A hand check that wrongly passes a difference leaves a wrong row showing. Say: "A check not done withdraws a good set. A check done wrongly could leave a wrong row."

**Can wait**
- Say that differences later shown right are still reported the same day, as AC9 asks.
- Say what happens if GitHub no longer has a deleted branch's commit. Point 5 would withdraw the set, which is safe but could be a false alarm.
- The hand work is uncounted. Count it on the first real run.

**Could not check:** GitHub's activity record; the note says a remake this way was not tried either.

=== What the owner must be told that the drafts don't say plainly ===

1. **One code file:** the fingerprint shows the file was made the agreed way, not that it behaves the same. Browser tests show that, and today they are run by hand.
2. **One code file:** the deploy will run a script of the desk's own just before the step that holds the Cloudflare key. That is new.
3. **One code file:** it has not been tried on an iPhone or a real deploy, and undoing it takes about three approvals.
4. **asks-merge:** approving S-046 changes nothing until each project takes it, with another approval for each project's workflow change. Model-Lab's comes later.
5. **asks-merge:** withdrawn lists will be deleted without anyone starting it, and a failed list job will show as failing checks on the desk.
6. **asks-merge:** the Orchestrator's own pushes will not refresh the list once the schedule goes, unless that is added.
7. **Weekly check:** nothing to decide if the rule is built before the timeline goes live. If it is not, a lighter check in the meantime is the owner's decision.

