# S-027's first step on the owner's iPhone, 22 December 2026, 9:49 to 9:50 pm (America/Chicago)

Read from the owner's two screenshots: the trial page on the preview, and Cloudflare's Metrics for the preview. The phone showed Wi-Fi and full bars. One run, in a tab where none of the desk's 63 code files was already on the phone.

## The lists, through the desk's own server
| Project | First part | Second part | Matched GitHub's record |
|---|---|---|---|
| Service-Desk | 734 KB in 0.7 s | 6.7 MB in 0.7 s | yes, both |
| Personal-Org-Operating-Model | 144 KB in 0.7 s | 1.4 MB in 0.5 s | yes, both |
| Model-Lab | 209 KB in 0.5 s | 1.7 MB in 0.6 s | yes, both |

Each came by GitHub's redirect. Checking and unpacking took 0.0 to 0.2 s.

## What waits on the owner, read today's way
A first number after 10.6 s, the whole count after 27.5 s. Code loaded in 0.9 s; Personal-Org-Operating-Model 4.0 s, Model-Lab 10.6 s, Service-Desk 26.6 s, portfolio 27.5 s. S-027 expected about 12 s for today's way on normal signal, so the real wait is over twice that.

## The job
First runs on GitHub, each started by the owner's merge: 71 s, 46 s and 38 s from start to end (Service-Desk 51240618478, Model-Lab 51240672214, Personal-Org-Operating-Model 51240718440). The stop record was read with no key each time. All six files downloaded again matched their SHA-256.

## Processor time: not settled
Cloudflare's chart covers every request to the preview, so it cannot say what one file costs. Its figures: 50th percentile 10,722, 75th 15,543, 99th 134,816, 99.9th 166,780, falling to roughly 6,000, 11,000 and 56,000 at the point that holds the trial. The axis says ms; the size of the numbers, and a request "duration" of 0.145 beside them, say they are microseconds, so about 11 ms at the middle. That is an inference.
The higher earlier point is from before the trial, so today's desk already goes over 10 ms. Cloudflare's documents say that short overruns are allowed, and that a server that keeps overrunning is cut off. No file was cut off here. **S-027 AC8's "within its 10 ms a call" is therefore not shown.** It needs a measurement of the file's address alone.

## Not shown by this run
Mobile data or weak signal; AC1's times on a real page; AC6's new wait, which needs the build; more than one run.
