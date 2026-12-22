Both fixes are on `build/builder/S-020-calm-line`, head 474b89ae, not pushed. orch/P-005-m7-second (532b380d) was merged in first (9e2612e2).

**(2) Strip, c992b051:** a stop or gate that waits on the owner is now amber, as a question is. No home locked test holds it red. The strip only draws merges and things that wait, so nothing on it is red now.

**(1) Calm line, 474b89ae:** as drawn in the browser: "Nothing needs you. Nothing waits on you in any of your 4 projects. The pipeline is at work in Service-Desk: 2 runs; in Model-Lab: Governance. Each one's page says what the AI team is at work on. Read 1 min ago, as of 4:55 am."
- **No new read:** it uses the runs on main's head that every poll already reads.
- **Opened pages:** where a project's page was read within a minute of the desk's newest read, its fuller J15 list is used instead. An older list is ignored, since its runs may have ended. For this, `pageReads` in src/lib/scheduler.js now also gives the time of that list.
- No project is called quiet.

**Verified**
- **S-020 desk tests:** 583, 582 passed, 1 skipped, 0 failed. Each change has a test.
- **Home's four locked files:** 25 results, none red, the same as 532b380d.
- **Build and surface_guard:** both pass.
- **Browser at 360, light and dark:** no page errors. The calm home has no sideways scroll. I made up its runs and emptied Service-Desk's records, so that nothing waited. The strip's stop and gate are also made up, because no real strip held one.

**Still short of AC54, for the owner**
- How many projects are quiet, and which AI sessions are at work and where.
- Runs on branches or pull requests, unless that project's page was just open. The desk's poll reads only main's head.

**Not run:** the full desk suite, as you limited it to S-020 and home's locked files. The scheduler.js change is one added field, so run the full suite when this joins.
