I made no changes. S-020 is not built, and I stopped before writing any code because this session can't build it or check it.

**1. What I changed**
Nothing. I haven't written any files, and I haven't committed.

**2. Why**
- **Most of the work is still unbuilt.** The reader and screens depend on a spec of about 726 KB and about 140 KB of check contracts. In `tests/desk/S-018/adapter.mjs`, 2 of the 16 case kinds are built: `read` (GitHub's own object kinds only; session lines not read yet) and `colours`. The other 14 kinds report `not_built`. They are `view`, `waiting-list`, `widget-list`, `alert-run`, `action-page`, `notice-open`, `action-lanes`, `decoded-card`, `wait-count`, `unseen-count`, `device-log`, `device-log-link`, `value-targets` and `hand-check`.
- **The event numbering (AC47) isn't built either.** One of those failures says "events with no number".
- **A partial build would mislead the Reviewer.** I could have built a few kinds without being able to check them against the real records.
- **Some checks can't pass from my lane or this checkout.** Details are in part 5.

**3. What I verified**
- I ran `node --test tests/acceptance/S-020/`.
- It reported 495 tests: 74 pass, 349 fail, 72 skipped (superseded or moved).
- The failures break down as follows. Counts are of the failure messages I grouped; 142 are generic `error: |-` entries I didn't classify.
  - 22 fail because `S018_CLONES` is unset, so the three repository copies are missing.
  - 6 fail because `specs/S-018.md` is not in the checkout.
  - 2 fail because `experiments/P-005-E1.md` is not in the checkout.
  - Most of the rest (the adapter kinds in part 1) fail with messages like "result.waiting is not a list" or "result.lines is not a list".
  - Several `read` cases fail with "events with no number".
- The ledger checks all pass.
- `/home/user` doesn't exist, and this checkout isn't a git repository.

**4. What is undone**
All of it, apart from the two adapter kinds that were already built. That means:
- the 14 adapter kinds listed above;
- the session-line reading;
- the event numbering (AC47);
- the waiting list and its cards in plain words;
- the phone alerts;
- the weekly device log;
- the handover package.

I haven't run the preview or the monitoring, so there's nothing to put in the handover's "Its own monitoring and feedback" section.

**5. What is needed outside your lane**
- The Orchestrator has to provide the four repository copies with full history, which the README says it does at every gate and Build run. The copies are Service-Desk (with `origin/item/P-005`), Model-Lab, Personal-Org-Operating-Model and portfolio. They should sit at `/home/user/<name>` with `S018_CLONES=/home/user`. Without them, 22 checks fail on a missing copy, and the rest of the AC40/AC61 checks that read real records can't run.
- `specs/S-018.md` and `experiments/P-005-E1.md` need to be in the checkout. E1 sits outside my write lane, and the README says J11 passes once E1 is re-pointed to S-020.
- Because of the size, the build probably needs to be split into several dispatches, for example by adapter kind.

**6. Open questions**
- Should this be split into several builder dispatches, and in what order? I'd suggest the numbering (AC47) and the session lines first, then `waiting-list`, `decoded-card` and the actions, then alerts, the device log and the value targets.
- Is the checkout I was given meant to be the full repository? It has no git history, no `specs/S-018.md` and no `experiments/`, so I may have been given a cut-down copy.