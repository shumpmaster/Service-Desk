Verdict: PASS
Outcome: The job is safe to run with its write key: nothing a person can write reached a command, it clears only its own kind of file, and a failed run leaves the older lists in place.

This covers .github/workflows/desk-ready-list.yml at **8c8ef3f1** (#612, base main 9eb18f03). It is the only file changed. The verdict is on that file. The pull request's body still needs the corrections below before it is marked ready.

# Fix in the body first (no new commit needed)

1. **GitHub's pr-body check is red.** Three Context bullets have no `(source: …)`: the one on the two halves, the one on the fixed commit, and "It has not run on GitHub yet".
2. **The opening should say plainly what is being approved.** The second half gets GitHub's right to write to this whole repository, its code included, because GitHub offers nothing narrower (S-027 J3). "The half that writes" does not tell the owner that.
3. **Two smaller points.**
   - L-0134 is on main since #611, so "on claude/happy-hypatia-m52noj" is out of date.
   - Removing the file and the release leaves the tag `desk-ready-list` behind, so undoing means removing three things.

The rest of the body is true. "It costs nothing" holds: Actions runs are free for public repositories (S-027 Facts), and the job uses no paid service.

# What I tried, and what held

**Rights**
- The workflow as a whole has none. The first job may read contents and pull requests. The second may write contents and nothing else.
- The second job checks out nothing and runs no project code. Neither job uses a stored secret, only GitHub's temporary key, and both checkouts leave no key on disk.

**Injection**
- No `${{ }}` value is placed inside a shell script; all go through environment variables or action settings.
- I fed the second job artifacts named `1-$(touch PWNED)-list.json.gz`, a name with a line break, a name with an extra dash, two pairs, and a mismatched pair. Each was refused before any release was made, and nothing ran.
- Commit messages, branch names and file names reach only the maker, whose handling of them I reviewed in #611.

**Pins**
- All four actions' commits match their named tags on GitHub: checkout v4.4.0, setup-node v6.5.0, upload-artifact v4.6.2, download-artifact v4.3.0.
- 9eb18f03 is on main, and its src and tests/desk are identical to 885c0f86, which I passed in #611.

**Starting other workflows**
- What a job does with GitHub's own key starts no other workflow, except runs started by hand or by dispatch. This job starts neither.
- This matters because orchestrator.yml runs on pushes with no branch limit, so a tag pushed by a person could start it. This job's tag does not.

**A tag at a commit that changes workflow files**
- GitHub refuses a release whose target adds or changes workflow files *relative to the default branch*, unless the key may modify workflows (its "Create a release" page). The job targets main's own head, so there is normally no difference.
- One narrow case remains: main gains another workflow change between the two jobs of the very first run. That run would fail red, and the next would succeed.

**Failures.** I ran the second job's real steps against a stand-in for one release:

| Case | Result |
| --- | --- |
| First run, no release | Release made as a pre-release, second part up first, then the first part |
| Fails between the two uploads | Older sets stay. The half set has no first part, so the desk never offers it |
| Next run, same commit | The leftover is replaced |
| Next run, main has moved | The leftover is cleared |
| GitHub refuses the release check | Run fails red, nothing changed |
| GitHub refuses a deletion while clearing | Run fails red, the new set is already up |
| By hand, with withdrawn sets | Only those go. The same record on an ordinary run deletes nothing |

**Two runs at once.** One runs and one waits; a run under way is never cut short.

**Clearing.** It touches only files on this one release whose whole name fits `<version>-<commit>-list|reads.json.gz`. Five other files with near-miss names were left alone.

**The stop record.** Read live from main with no key. When GitHub's API limited me, the plain address answered, as designed.

# Not blocking

4. **A waiting run by hand can be lost.** GitHub keeps one waiting run and drops it when a newer one arrives. With runs every 15 minutes, a withdrawal started by hand could be cancelled before it deletes anything. Phones still obey the stop record. The operating notes should say to check that the run finished.
5. **Clearing does not check who uploaded a file.** A person's file named exactly in the job's form would be cleared. Only someone who can already write here could put one there.
6. **Re-running only the failed half of an old run** can put an older set up as the newest, until main moves. Start a fresh run instead.
7. **No alert from the desk.** desk-notify does not watch this workflow, so a failure shows only on GitHub.

# What I ran

- Locked s027-job tests at c6140cc5, with all three projects' files in place: **9 of 9 passed.**
- The first job's real steps on a full copy of Service-Desk, with pull requests and `gh` stood in for: a set of 6,318 events was made.
- GitHub's checks on this commit: pr-body red, as above. build and governance were still running when I looked. Governance will stay red until the reviewer's and the owner's verdicts are filed (class R3).

# What I could not check

- Anything on GitHub's own machines: the first real release, the real uploads, and reading pull requests with the job's own key.
- That key has no right to read checks. If GitHub withholds a pull request's check results, the code goes on without them. I read that in the code and have not seen it happen.
- I could not read the repository's own Actions settings. If they forbid workflows from writing, the second job fails red.

I changed nothing in the repository, and my scratch folder is removed.
