Verdict: PASS
Outcome: The checks hold S-027 AC4 as L-0157 reads it, and ask no more than the frozen words. No blocking points.

This is for tests/acceptance/S-027/ at 335fb680, in /tmp/claude-0/s/833008158648/scratchpad/ca27u. The plan review of S-030 draft 3 is not started. This hand-back ends my run, so please wake me for it.

**The check you took out: right, not a loosening.** AC4 asks for the set "before the desk's code has loaded" on a new device only, and L-0157 doesn't call this phone new. The owner's experience is still held: the set is asked for before any other read of the project, and the rows show within 3.5 seconds.

**Would a wrong build pass?**
- **Half-read rows for a moment:** undated rows are caught, in the first four checks. Half-read rows that do carry dates are caught only in the first check, which wants the first rows greyed and ending at the set's own newest commit.
- **A mix of the two lists:** caught in the end state, where rows, phases, milestones and map must equal a new phone's (all but the third check and the guard). A mix that shows only while greyed could pass if its newest row is right.
- **Asking for the set at every opening:** caught by the guard over three openings, and by the first check's reload. A list the phone read whole by itself is already held by s027-set.test.mjs:104.
- **Losing what it had read when there is no set:** caught. Texts, commits and dated histories already held may not be read again.

**The "gave up" case is fair.** A read missing two files' histories was neither read whole nor drawn from a set, so it is unfinished by L-0157's own words. The guard keeps this from catching a phone whose list did come from a set.

**Can wait:**
1. In the first check, compare the first rows drawn with the set's own rows, not just the newest one. That closes the greyed mix.
2. The third check does not compare its end with a new phone's. Add `same`.
3. No check has a set on offer that is then refused, or never lands, while an unfinished read is held. AC5's "what it had read is kept and used" is tested here only with no set at all.
4. The settings of the third and fourth checks read the store's own field names (`filesAt`, `adding`, `keptAt`). If the Builder renames them, these fail on the setting, not the desk. Say so in the README.
5. The 3.5 seconds is one run on the real clock. On a busy machine, run it alone before calling it red.

**Not checked:** I ran nothing and could not use Git, so the red and green results and the commit are the README's and your word.

**D-050 flag:** I passed S-027's plan and its earlier locked checks, and did not see that "a list it may use" left an unfinished read open. This gap got past me.
