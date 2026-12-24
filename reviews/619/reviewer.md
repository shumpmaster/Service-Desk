Verdict: PASS
Outcome: A deploy joins the reviewed files into exactly the ones `src/joined.json` names, or stops, and a phone with the old separate files open keeps working. No blocking points; the browser check must still be seen running on GitHub before the merge.

I judged **0f1d0f3b** on build/builder/S-029 over 85f4d597, Spec S-029.

## Blocking findings
None in the code.

## Before the merge
1. **See on S-029's own pull request that "Browser check" really ran on GitHub's Chrome, and passed.** It has never run there. A skipped step also leaves the job green, so look at the step itself. The time limit is no worry: #617's build took 6 of its 15 minutes.
2. **AC1's thirty openings on 0f1d0f3b must be in and inside every limit.** Those I have read are from 05233140, before the kept plan. Put the new figures in the text.
3. **The work ahead merges first, unchanged.** If any other change to the page reaches main before this one, run the sync again.

## What held

| Point | Finding |
|---|---|
| Fingerprints | Held, by running the deploy's own join command on a trial merge with 85f4d597. All four files match `src/joined.json`. It wrote those four files and no other. |
| Code against 4164d901 | `src/lib` and `src/public` differ only by `early.js`, as you said. The trial merge changes no code, workflow or test file. |
| Since my last look (90860bbb) | The workflows, the joining script, the locked checks, the browser check and the undo notes have not changed. |
| Content rules | The rule's line is unchanged, and `app.js` makes no code from text. The page asks only for `early.js`, `app.js` and the worker's file. |
| Surfaces | The surface check passes over the whole range. |

**The workflow files**
- **desk-deploy.yml:** the preview and production jobs gain one step each. It comes after wrangler is installed and before the step with the Cloudflare key, and holds no secret. If it fails, nothing is deployed. Triggers, rights, approvals and the deploy command are unchanged.
- **desk-build.yml:** it matches the spec. Git's answer stands on its own line, so a failure of git fails the job. Only steps are skipped, never the job.
- **The joining script is class R3,** so any change to it needs the owner's approval. It loads only Node's own parts and the joining tool.

**A phone with the old separate files open when the new one is deployed** (by reading)
- It goes on working. Its code is already loaded, and the separate files are still served at the same addresses.
- The one thing it may fetch later is the background worker's file. That is then the new one, as after any deploy today.
- At the next opening every file is checked for a newer one, and nothing is kept by the service worker. An old page with new files, or the other way round, still starts.

**The way back**
- It is as written: take the step out of both jobs, then deploy that commit to the preview and to production. That is three approvals.
- Choosing an older commit in the deploy form does not work, and should not: the deploy refuses one if anything deployable has changed since.
- After it, a phone gets the separate files at its next opening.

## The text: my eight sentences

| Sentence | In the text? |
|---|---|
| 1. Weak-signal times | Yes, with newer figures. **Missing:** the plan forecast about 7 s for Service-Desk, against 7.7 now. |
| 2. Normal signal | Replaced by the paired measure, as I allowed. See below. |
| 3. About 370 KB after each deploy, not 350 | Yes |
| 4. About 40% less, not half | Yes |
| 5. The script and the key | Yes |
| 6. Cut short but readable | Yes |
| 7. Not tried on an iPhone, in Safari or on a deploy | Yes |
| 8. Three approvals to undo | Yes |

I found nothing untrue. Please mend:
1. **"Joining the code doesn't change this"** (the grey's end) says more than was measured. The paired openings were on a normal signal, for Service-Desk and Model-Lab only. Say "In a paired test on a normal signal, joining made no difference for Service-Desk or Model-Lab."
2. **Add the forecast:** "The plan expected about 7 seconds for Service-Desk; it is 7.7."
3. **reviews/S-029/_build-report.md is named three times but is not in the branch.** File the report there.
4. **"Before the last small change to how the timeline redraws"** goes, or changes, once the new openings are in.
5. **Why:** "you asked for … almost no wait" is right in substance. Name its ruling, L-0131.

## What this rests on, not checked by me
- The Builder's runs: S-029's locked files, S-027's fourteen on the joined copy, the whole desk suite, and the browser check on this machine.
- AC1's times and the paired measure.
- That #617's code and the work ahead pass their own remaining checks.
- GitHub's Chrome, a real deploy, Safari and an iPhone.

**What I ran:** the join on the trial merge, once, with the joining tool at the version and fingerprint in the lockfile. I ran no tests and no browser, as a browser run was already under way on this machine. My copy is deleted, the repository is unchanged and nothing of mine is running.

**Open questions:** none for the owner.
