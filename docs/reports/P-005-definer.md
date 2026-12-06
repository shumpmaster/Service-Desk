I've written S-020 as a draft and changed S-019's status word to `superseded`. But I couldn't do the main thing the ruling asks for: stop card 11 says "checks-wrong" and nothing else. Its notes, which would say which checks were wrong and why, aren't in my folder. So S-020 makes only the check fixes the records here support, and asks which checks were meant.

**1. What I changed**
- **`specs/S-019.md`**: only `status: frozen` → `status: superseded`. Nothing else.
- **`specs/S-020.md`** (new, draft 1): S-019 copied word for word. The changes:
  - **Header:** new title, `status: draft`, not frozen, lineage adds S-019, `milestones: M7, M8`.
  - **Supersession note:** S-020 replaces S-019 under stop card 11 and changes no criterion. Wherever S-019's text names itself as the home of a criterion, join, test or registration, read S-020. Tests tagged `join-test: S-019/…` are written as `join-test: S-020/…`. The checks written for S-019 stand for nothing here.
  - **New section "What changed from S-019":** one line per change.
  - **"Plan review":** starts again at round one; S-019's record is kept.
  - **"Locked checks whose meaning S-019 changes":** a short lead paragraph for S-020, plus the three notes the review that passed S-019's draft 9 left for the check writer:
    - "four other files" is replaced by the five files, named;
    - the count of kinds at `d3-README.md:11` is named beside `:27`;
    - the check writer searches all of `checks/S-018/` for "count" and places each hit by the rule S-019 already set.
    - The `s018-j11` line now expects E1 to name S-020.
  - **Open question 38:** which checks did stop card 11 find wrong?
  - **"Brief for the surface owner":** points to S-020 and to the new checks written for it.
- **`experiments/P-005-E1.md`**: re-pointed from S-019 to S-020 on lines 3, 13, 21, 26, 28, 30 and 36, with a dated amendment note. The rule itself is unchanged. E2 stays with S-018.

**2. Why**
- A "checks-wrong" ruling means the criteria are right, so none may change. Any wider change would have to come from the card's notes, which I don't have.
- The draft 9 review's notes are the only recorded findings about the checks in my folder.
- The previous supersessions also re-pointed E1 before it runs, and a locked test checks that E1 names the current spec.

**3. What I verified**
- I diffed S-019 against itself with the status word put back: only line 3 differs, and the lengths match.
- I diffed S-020 against the original S-019: ten hunks, all of them the edits listed above. There are none in the acceptance criteria, the join sheets, the areas touched, the facts or the owner's rulings.
- Every replacement checked that its target text appears exactly once before editing.
- The E1 diff shows only the seven re-pointed lines and the new note.
- The header has every field the template asks for.

**4. What is undone**
- **The real fix for stop card 11:** I don't know which checks it found wrong.
- **The `:11` change:** I couldn't open `d3-README.md` to confirm the "eleven kinds" figure. The spec leaves that to the check writer.
- **The full "count" list in `checks/S-018/`:** I couldn't run that search either, since `tests/` and `checks/` aren't in my folder.
- **Commit:** none made, because this folder isn't a git repository. It should go on `build/definer/P-005-S-020` as `definer <definer@agents.invalid>` with an `Agent-Session:` line.
- **Review and freeze:** S-020 isn't reviewed or frozen. That needs a Critic's review and then the freeze gate.

**5. What is needed outside my lane**
- Stop card 11's notes, sent to me or to whoever writes the next draft.
- The check writer runs the `checks/S-018/` search, confirms the `:11` figure and writes the checks tagged `S-020/…`.
- A Critic's review of S-020, then the freeze gate.
- Possibly a status-record update from S-019 to S-020 by the Orchestrator, as was done before for S-015 to S-019.

**6. Open questions**
- **Which checks did stop card 11 find wrong, and why?** This is question 38 in the spec, to go to the Chief of Staff through the channel. If fixing them needs a criterion changed, that's a "criteria were wrong" revision, not another draft of S-020.
- Does a "checks-wrong" ruling start the plan review count again at round one? S-020 assumes so, as with the earlier stop cards, but no routing record I could see confirms it.
- These feedback files have no context I could use: criteria-8 ("hold"), criteria-9 ("proceed"), failure-7 and failure-10 ("retry"). Nothing in S-020 rests on them.