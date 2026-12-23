S-027 draft 4 and S-028 draft 2 are committed together as `acaf21b9` on `build/definer/S-027`: local only, not frozen, no other file changed. All four of my checks pass (spec status, facts, surface map, diff). The Git test's four points are in the same commit.

Files: `/tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md` (about 5,900 words, up from 4,600) and `/tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-028.md` (about 2,400).

## The five blocking points
- **A. Old ledger versions: fixed.**
  - Every text is checked against its own fingerprint, and only current files against main's tree.
  - J2 now has a table for the rest. Branches, and pull requests that are open or changed since, are read again before the grey goes.
  - Checked only by the weekly comparison: that main ever held an old ledger version, all commits, which commit added each file, dates, writers, older pull requests and the built rows.
  - The second part holds no text from a branch.
- **B. The 30 seconds: fixed.**
  - Today's reading starts, but the page keeps asking for the file and uses it if it lands before that reading ends. The greyed list then takes the "Checking" line's place in one draw.
  - Time offline or hidden does not count. A failed request is tried again at once, then every 15 seconds.
- **C. Pace: fixed, in a smaller way than draft 3.**
  - The check of GitHub stays at one a minute, so S-001's A2 and AC77 do not change.
  - A project's page filling from a file may make 12 calls in any 60 seconds instead of 6.
  - Listed as changed: S-025's read cycle and 6-call limit, S-020:553, and S-001's A3.
  - The worst minute is about 770 requests against GitHub's 900. The 500 floor still governs the hour.
  - I found no locked test on one check a minute. The locked 6-call test (`s025-lib.mjs:133`) stands, because its runs have no file.
- **D. What waits: fixed.**
  - AC6 names every source.
  - Known steps show at once with a plus sign ("3+") until all sources are in. Then the plain number stands.
  - Home, badge, pill, heading and S-028's bar take one number and sign from one place.
  - S-020 AC14, AC16 and AC18 are listed as changed. I found no locked test that changes for it.
  - The portfolio's read must start after the first checks. Today it waits for every project's minute to end.
- **E. Stop record: fixed.**
  - There is one record, `intake/desk-ready-list.json`, on Service-Desk's main. From the source, every connected project is checked every minute, whatever page is open.
  - The jobs read it without a key. A missing or unreadable record counts as stopped, and withdrawn entries are never removed.
  - It must be filed before the first desk that reads it is deployed.
  - `.github/**` belongs to the tools-builder in Personal-Org-Operating-Model and to the Chief of Staff in the other two.

## The smaller points
- **Done:** a missing reader means "no set" at once; the device-log test is :39-40; the fallback words fit each project; owner's point 1 names the later approvals.
- **Weekly check:** it now covers every set still on the releases. A difference withdraws everything made since the last clean check.
- **Preview:** it is not judged until all three projects have a set.
- **S-028:** the Check author writes a test that opens the panel by tapping the bar. Steps found during the first read do not announce "1 new".

## The Git test's four points
- **Facts:** the 19.5 s and 65.6 to 78.4 s are in, marked as drawn, not confirmed, and no proof of the grey targets.
- **Follow-up:** Git's download is named with its trigger and open questions.
- **Header fix:** it is in what is built. I compared old and new on 2,974 reads over 742 files, with no difference. No frozen text or locked test names it. The 3.3 to 1.27 s figure is the Git tester's.
- **Grey targets:** they now carry the caveat that the test's worker was not slowed.

## Figures
I recounted on a stand-in GitHub at main 85959e82, one project at a time, with no open pull requests.

| | Today | With the plan |
| --- | --- | --- |
| Service-Desk, a deploy waiting | All known at call 5, but shown after call 6 (112 requests) | All in after call 3, about 45 requests (was "about 40") |
| Personal-Org-Operating-Model | Shown at call 2 | 1 call, 20 requests |
| Model-Lab | Shown at call 6 | 1 call, 7 requests |

- **Service-Desk's 3 calls are worked out, not run.** They depend on reading the deployments first.
- **8 and 14 s did not move.** They are still estimates, now stated for home and the plain number. Each extra call adds 1.5 to 2 s, and a project's page takes a few seconds longer.
- **A missing card, or a question held in a pull request, can add 1 to 3 calls.** The plus sign covers that wait.

## What needs attention
- The Critic asked that someone else confirm A and E.
- S-028 still waits on the approved glass file.
- No iPhone, Cloudflare or real release file has been tried.

Nothing in this report came from memory notes. My scratch files are deleted and no process of mine is running.
