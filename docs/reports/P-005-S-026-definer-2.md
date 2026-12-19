S-026 draft 2 is committed as d5929027 on build/definer/S-026, on top of 508c7366. The worktree is /tmp/claude-0/s/314175813734/scratchpad/wt-def26 and the spec is /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md. The commit is by `definer <definer@agents.invalid>` with the trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-26b` and `Spec: S-026`. It has no co-author line and nothing was pushed. Both checks pass.

**What changed, by finding:**

- **B1, fix (a):**
  - **The reserve.** It is now everything the desk's own reads still have to make, of every kind, plus a margin. It counts, across every project:
    - the records' blobs and histories, and the optional records
    - the pulls read (J12) and the extras
    - J24's commit reads, including waiting and retried ones
    - deployments and their statuses
    - the verdict, waited and staged-judgment calls that come after the blob phase
  - Each request is counted at the cost the call budget of 25 gives it (scheduler.js:17-75). Reads that a due read's answer will create are counted ahead at their most:
    - one statuses read per deployment asked
    - while the pulls read has not answered, the reads of each pull request the desk last held
    - on a first open, where the desk holds no pull requests yet, the page makes no request until the pulls read answers.
  - **The margin** is a stated 100 requests. It covers histories longer than one page (Service-Desk has three, 4 extra pages), a retried read, and reads a head move creates before its poll answers.
  - **How the desk computes it:** from the tree and records its poll read, the pull requests and deployments its reads brought, and its own due lists. It recounts after every poll and every call.
  - **Known limits** no longer says S-025's 500 floor covers a short reserve. It now says that requests beyond the count and the margin can take the desk's own reads below 500.
  - **AC1's headline** now promises only what the rule delivers: the desk's own reads are protected while their uncounted extra stays within the margin.
  - **The checks:** the stand-in proof must model every kind of desk read, plus reads it cannot count ahead, up to the margin. Its reserve is counted from what it holds, not handed to it exactly. S-025's floor case (`floorAll`) stays as written and is not narrowed.
- **N2:** the rule is per call. Each call's page part is at most the remaining GitHub last reported minus the raised floor, never more than the call's own room, and also minus page parts of other projects' calls not yet answered. In a call carrying both kinds, the desk's parts go first. I added a short argument that the remaining after the call stays at or above the raised floor.
- **N3:** a new Fact and a new Risk say the build does not follow AC1 yet. `pageDue` takes room (:1631) before the J24 commit reads (:1637-1639), the optional records (:1644-1645) and the retries (:1658-1660), so the Builder must reorder them. Nothing in the build reads the remaining or a reserve yet.
- **N4:** the "In 20 of its 40 runs" Fact now cites the Critic's Outcome paragraph.
- **N1:** a new paragraph near the top ("In plain words") opens: "The page's reads now wait at 500 plus what the desk's own reads still need, not at 500." The mechanism line starts the same way.

**Decision for you before freeze:** with the margin in place, S-025's claim that a first open on an unused key "never waits at the floor" (S-025:96) only holds while the first open stays within about 4,400 requests (4,500 less the margin). The estimate is about 4,150. I listed S-025:96 among the S-025 words AC1 narrows. The 4,500 figure and the check itself are unchanged, but a build that comes close to 4,500 would now fail the no-wait check. This is the owner's AC7 wording, though not the floor case, so decide whether it goes on the owner's card as written or as a question.

The margin of 100 is a figure I chose, not a measurement. The proof holds it, not GitHub.

**Check output:**

- spec_check facts, run on a throwaway clone at /tmp/claude-0/s/314175813734/scratchpad/s026-fc: 5307ab18 plus a frozen-status copy of the spec, base 5307ab18:
```
NOTE: 1 spec(s) frozen since the base ref checked for facts
OK: every spec frozen since the base ref lists its facts and known limits with evidence
exit 0
```
- surface_guard:
```
diff --range 508c7366..build/definer/S-026 --branch build/definer/S-026
OK: 1 commit(s) in 508c7366..build/definer/S-026 checked (0 merge(s) skipped, 0 exempt, 0 human)
diff --range 5307ab18..build/definer/S-026 --branch build/definer/S-026
OK: 2 commit(s) in 5307ab18..build/definer/S-026 checked (0 merge(s) skipped, 0 exempt, 0 human)
```
