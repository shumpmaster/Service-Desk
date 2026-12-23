# P-005 · S-027: the last checks before the merge (23 December 2026)

## What this means for you
The fast timeline meets every time you set, measured after the last fixes on a simulated phone. Service-Desk on weak signal is the closest to its limits. Two tests that failed now and then were looked into: both failures came from how the tests were run, not from the desk.

## The times, on the final code (d01e8f03; no code of the desk has changed since)
The middle of five openings; all 30 openings counted. In brackets, your limit.

| Signal | Project | List readable | Grey gone |
|---|---|---|---|
| Normal | Service-Desk | 2.5 s (3.5) | 13.7 s (20) |
| Normal | Model-Lab | 2.1 s (3.5) | 7.3 s (20) |
| Normal | Personal-Org-Operating-Model | 1.9 s (3.5) | 7.3 s (20) |
| Weak | Service-Desk | 9.5 s (10) | 55.0 s (60) |
| Weak | Model-Lab | 6.8 s (7.5) | 23.6 s (40) |
| Weak | Personal-Org-Operating-Model | 6.7 s (7.5) | 21.9 s (40) |

What this leaves out: the test's stand-in for GitHub returns no pull requests, and its slowdown did not reach the page's background worker. On a real phone the grey may last somewhat longer.

## The tests
- **The release's own locked tests (S-027):** every file passes. In s027-refuse, two times were measured on a clock running so fast that a busy machine read as a late desk; the Check author slowed the clock and kept the limits (9caf2d95).
- **The older locked tests (S-018 to S-025):** 576 tests, 69 failures: the 68 on L-0126's list, and "a push during a first open" once. That test reads the live clone of this repository, and a commit was made there while it ran. On a frozen copy it passed six times of six, and the Reviewer made it fail in the same way on the desk as it was before S-027.
- **The desk's own tests:** 2,339 pass, none fail, 3 skipped.

## Still owed
- A try on a real iPhone, on the preview.
- The server's processor time, read on the preview (L-0146).
- The weekly check of the lists, before the timeline goes live (L-0142).
