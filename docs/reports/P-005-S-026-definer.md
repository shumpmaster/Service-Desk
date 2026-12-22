S-026 is written as a draft, committed and pushed. Both checks pass. I made one change to the brief's wording, explained under "One change" below, and the Critic should look at it.

**What I wrote** (/tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md)
- **Header:** status draft, lineage [S-025], milestones M7. It extends S-025 and supersedes none of it. Nothing of S-020, S-022, S-023 or S-024 changes.
- **New terms:**
  - "the desk's own reads under way": a project's own read the desk has begun and not finished. On a first open that is its first read.
  - "the desk's reserve": the blob and history requests those reads still have to make. The desk counts this from the tree its poll call has already read before the cycle's blob calls.
  - "the raised floor": 500 plus the reserve.
- **AC1** [trace: V8 → AC1] is the one rule, in four parts:
  - **Order under the floor:** if the page's next request would take the key's remaining below the raised floor, the desk's own reads take that cycle's calls first. The page's reads then make no requests until the remaining is back at or above the raised floor, or the hour resets.
  - **No page request goes below the raised floor.** When no desk reads are under way, this is S-025's plain 500.
  - **A wait for the raised floor counts as "waiting at the floor"**: it is logged in J2's `waits` and is not an idle cycle.
  - **Above the raised floor**, either order stays allowed, as S-025 says.
- **Words of S-025 it narrows**, each quoted:
  - AC4's "whatever share of a cycle's calls the desk's own reads take first" (S-025:67).
  - Four phrases of AC7 (S-025:95): the floor of 500, "wait for the hour's reset", "waiting at the floor", and "The desk's own reads keep their own rule, unchanged".
- **Join sheet:** no new join. S-025's J2 stands, with `waits` now including waits at the raised floor.
- **The checks:** S-026's checks are S-025's completed checks under tests/acceptance/S-025/, run by S-025's own runner. There is no new runner. Completed to AC1:
  - the any-order proof covers every order AC1 allows, with page-first runs stopping at the raised floor;
  - the floor case still requires that no read, the desk's own included, goes below 500 and none is refused;
  - waits at the raised floor count as waits;
  - a first open on a key used by nothing else never waits, because AC7 caps it at 4,500.
- **Facts:** every bullet has evidence, mostly S-025 lines, the Check author's files at 7f036c7f, and the built desk at 225de94f. Two are worth knowing:
  - The built desk already runs its own required reads before the page's in each cycle (src/lib/scheduler.js:1600-1631, poll at :1697 before blobPhase at :1711).
  - With the desk first, the floor case's key falls to about 2,000 − 1,463 = 537, which is above 500.
- Risks, stop rule and the brief for the surface owner are short. There are no open questions for the owner.

**One change from the brief's wording.** The brief sizes the rule by "what the desk's own reads of that cycle need". That is not enough. In the floor case the desk's first read takes about 1,463 requests spread over about 20 cycles. A page that leaves room for just one cycle's desk reads at a time can still use up the room the later cycles need, so the desk's reads end up below 500 or refused. I therefore sized the rule by everything the desk's reads under way still have to make (the reserve). That keeps the owner's outcome: "never refused for the page's sake". This is my reading of the owner's "under the floor", so the Critic should check it.

**Commit:** 508c7366 on build/definer/S-026 (parent 5307ab18), pushed normally. Committed as `definer <definer@agents.invalid>` with the trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-26` and `Spec: S-026`.

**Check output**
- `python3 governance/checks/spec_check.py facts --base 5307ab18`, run on a throwaway worktree with a scratch commit setting `status: frozen` (removed, never pushed):
  `NOTE: 1 spec(s) frozen since the base ref checked for facts`
  `OK: every spec frozen since the base ref lists its facts and known limits with evidence` (exit 0)
- `python3 governance/checks/surface_guard.py diff --range 5307ab18..HEAD --branch build/definer/S-026`:
  `OK: 1 commit(s) in 5307ab18..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)` (exit 0)
- I also ran `spec_check.py status`, which passed.
