Verdict: FAIL

Outcome: The code, the three mends and the operating notes are sound together. I fail the pull request's text: its opening paragraph tells the owner that merging changes only the preview, which is not true. No code needs to change.

## Blocking, in the pull request's text
1. **"Merging changes only the preview, once you approve its deploy" is false.** Three changes act from main as soon as this is merged, with no deploy to approve:
   - The agents' merges start Service-Desk's list job (`governance/checks/asks_merge.py`).
   - That job's own schedule drops from every 15 minutes to every six hours.
   - A list the stop record withdraws is then deleted without anyone starting the job by hand.

   The owner's verdict on the workflow change rests on this paragraph. Suggested: "Merging changes at once how Service-Desk's quick list is made and what a deploy refuses. The new page reaches the preview only when you approve its deploy. The live desk does not change."
2. **Two sentences I required for the list switch are missing:**
   - "If the list job can't be started, the agents' merge run shows as failed."
   - "This has not run on GitHub yet, so after the agents' first merge we look that the list job really ran."

## Should be put right in the same edit
- **"The last checks the fast timeline needs before it can go live"** says too much. L-0155 allows no production deploy until Service-Desk's slowness is explained, and L-0156 leaves two faults to mend. Suggested: "This brings the weekly checks the fast timeline needs before it can go live. Service-Desk's slow opening must still be explained first."
- **"Once a week every list is made again and compared"** reads as automatic. Nothing schedules it: the Chief of Staff runs both tools by hand. Say so.
- **"Its first real run found every list right" cites L-0142,** which only sets the rule. The evidence is `reviews/S-027/_weekly-and-switch-review-round1.md`.
- **L-0151 says the workflow change waits for the owner's verdict "in its own pull request".** It is in this one, with five other parts. The entry is not on main yet, so correct it to "in pull request #614".

## What held
- **The parts are the ones I passed.** The switch, the link refusal and the glass trial are the same files, byte for byte. `asks_merge.py` still has the fingerprint of the model's file (56166787…). The four merges carry no change of their own. S-029's code is not in it.
- **One passed file moved afterwards:** `ready-weekly.mjs`, in 6a17a1de. It only exports helpers and moves one block into a function. Its 16 tests pass.
- **The sample's three mends (5e243e36) are right.** I tried nine cases of `--out`:

| Case | Result |
|---|---|
| A plain folder; the same with the language set to German | Accepted |
| Inside a repository, inside `.git`, inside a bare repository, through a link | Refused |
| A repository another user owns (the hole I found) | Refused, with the reason |
| `GIT_DIR` pointing nowhere | Refused, with the reason |
| `GIT_CEILING_DIRECTORIES` set to hide the repository | Accepted |

   - The last case needs someone to set that variable on purpose, so it can stay.
   - The error about missing history now names only the project. The note about questions held or being recorded is in the file.
- **The ledger:** apart from L-0151's words, L-0151 to L-0156 agree with each other. L-0156 closes the gap L-0152 recorded. L-0154 changes no decision.
- **The operating notes** agree with the code and with the entries. The stale "still owed" line is gone, and both warnings about private output are there.
- **The rest of the text:** it opens with "What this means for you". The link sentence is mine word for word, and the glass trial's points are all there, including the two-minute wait. Nothing private is in it.

## What I ran
- All governance checks passed, with 12 warnings that do not block. The scope guard passed on 25 commits.
- The config check passed on today's desk, and its own 4 tests passed.
- The pull request text check passed.
- Desk tests, one file at a time, none failed:
  - weekly sample 11 of 11
  - weekly check 16 of 16
  - config 10 of 10
  - sandbox 27 of 27
  - ready list 14 of 17, with 3 skipped because they need full copies of the projects

## Still needed before the merge
- `reviews/614/design-reviewer.md` and the owner's verdict. The review check asks for both.
- The review check will also flag "test weakening" in `s027-weekly.test.mjs`. That is a false alarm: it reads `process.exit(1)` as a skipped test. The owner's verdict is needed anyway.

## Not checked
- GitHub's "build" and "governance" runs on 4bbe9251 had not finished when I last looked. "pr-body" had passed.
- No browser, no iPhone, and no real start of the list job by an agents' merge.
- The two desk faults L-0156 names.
- The §12 checklist's own text: my search found it neither here nor in the operating model's copy, so I worked from the instructions I was given.

My scratch folder is deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none. For the next round I need only the new text and L-0151's corrected words, if no code moves.

