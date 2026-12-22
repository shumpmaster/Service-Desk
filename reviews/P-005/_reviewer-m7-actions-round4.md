Verdict: PASS
Outcome: Every device rereads its records once and says nothing false meanwhile, and a wrapped choice now shows whole; the one departure from your list is that a list nested under a choice is joined into it.

Read: `d7609b17..01097f7a` only. The surface guard passes, both public copies are identical, and the two s020 desk test files pass (34 of 34).

- **Reread once, v8 dropped: holds.** I ran 2,294 of this repository's real files with a full v8 store and the project page open, for 30 simulated minutes. v8 was gone and 622 records were read, each once. The next two opens read 0.
- **S-025's figures: consistent, not measured in counted requests.** The upgraded device made the same 105 calls as an empty one, with at most 25 records in a call. It read 622 records against 504 in those 30 minutes. I did not establish why, or run either to a finished page. AC7's first-open figure already includes the desk's own first read, so I expect the upgrade to fit it.
- **What it says meanwhile: holds.** I slowed each call by 0.7 s and sampled home every 0.2 s (gate sample) or 0.5 s (real files). Home said "Checking" until the first full read at about 5 s, never "Nothing needs you". No "not recorded" showed before that read. The gate's sheet did not open until its plain words were there. The "not recorded" lines after that are the same on a fresh device and on later opens.
- **The three edited desk tests: only the key's name changed.** Their own checks are untouched.
- **Lines after a choice:** across all 586 question versions ever filed (1,886 choices), 221 choices gained their wrapped lines. None took in RECOMMENDATION, DEFAULT or TIMEOUT, or the next letter, and the number of choices is unchanged.

**Not blocking: nested lists are joined** (`/home/user/Service-Desk/src/lib/tl-sheets.js`, `wrappedChoices`, about line 660).
- Any line indented further than its letter is taken in, so a nested list becomes part of the choice's paragraph ("Cost: - The copy must be… - The GitHub key…").
- I pass it because those lines are that choice's own costs, and dropping them would hide them. If you meant nested lists to stay out, or to keep their line breaks, this needs a change.
- It occurs in old versions of `questions/P-001-home-screen-widget.md`. No question on `origin/main` that still has its options has one.
- By the same rule, a RECOMMENDATION or DEFAULT line indented deeper than the letters would also be taken in. No filed version has that.

Not run: the full desk suite, the locked files and the S-025 files, as you asked; also the v3 checks scope. My worktree is removed and nothing of mine is running.
