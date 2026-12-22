Verdict: PASS
Outcome: Neither commit shows anything untrue in the cases you named; I have one small, non-blocking note.

- **0f2c50ed:** the untrue sentence is gone from code and tests, and nothing left in the line depends on it. It takes AC54 a little further from its words, which is part of the question already going to the owner.
- **eed402df, cases drawn:**

| Case | Dot |
|---|---|
| Held run beside a queued one | Green and moving |
| Runs list not read yet | Grey "Checking" |
| Runs read failed | Grey and still, "unknown" |
| Project can't be read or shown | Grey and still, "unknown" |

- **N21 (not blocking):** if the runs are read before the session lines, the dot is already amber and still while its own row says "sessions: Checking Service-Desk…". "No session is at work" isn't known yet, so the stillness can be early; the amber is true, since the run is held. Adding `m.parts.sessions` to `held` in `src/lib/tl-page.js` (`atWorkNode`) would close it.
- **For the owner's M8 item:** with a deploy held on an older commit, the project page's dot is now amber while home still says "Nothing needs you". The page is right and home is the known gap, but the two now visibly disagree.
- **Checks:** `s020-page` and `s020-home` tests 51 pass, 0 fail; build check PASS; surface guard OK on both commits. I did not run the full suite or a browser, and I did not draw a session placed in no project. My worktree and probes are removed.
