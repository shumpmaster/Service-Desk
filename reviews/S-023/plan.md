Verdict: PASS
Outcome: Draft 2 answers all ten of my round-1 findings and writes in the owner's ruling on when a gate or a question is due. Nothing new blocks it, and its new rule for a decision card with no `card` entry fits S-009 and S-020.

I checked specs/S-023.md draft 2 at d3bb506b in /tmp/claude-0/s/954784658202/scratchpad/wt-critic3.

## Round 1 findings, rechecked
- **B1, answered.** The owner's "When first listed (Recommended)" is now cited at :39-40 and :145, with the option not chosen. "Settled here" is gone and :150 says no question is open. The header and citations no longer claim that V8's measure moves (:4, :11).
  - Routing: none. The self-implication flag I raised in round 1 (D-050) stays on record for the earlier S-019/S-020 reviews.
- **N1, answered** at :4, :11 and :135.
- **N2, answered** at :135 (the gap can be days).
- **N3, answered** at :37-38. A card with no notes is due at its `card` entry plus 24 hours. A card S-009 shows at once is covered; see my ruling below.
- **N4, answered** at :60 (the build's deploy reading).
- **N5, answered** at :67. ba691710 is kept on purpose so the case tells the two rules apart.
- **N6, answered** at :4 and :56. No design file changes, and the Design reviewer's check is named.
- **N7, answered** at :59. S-022's checks are read in place.
- **N8, answered** at :77 and :147. Item 7 rests on the owner's freeze approval, and the lookahead now reads `Can[’']t read`.
- **N9, answered** at :78. S-023's hooks carry the new view field.
- **Facts, re-read** at :123-130. I still have no shell, so I could not re-run the git and `gh` reads myself. They agree with every record I could check in round 1.

## Ruling on the new decision-card rule (:38)
A decision card with no `card` entry in any dispatch-log file on main is due at the commit that brings its card file to main. This fits, and needs no owner question.
- S-009's own reader treats a card with no entry in the part of the log it reads as shown at once, under AC7 (specs/S-009.md:77). S-009:106 adds that a card's entry lands with its card file.
- S-020:409 dates a decision card from when that rule first shows it. S-020:511 works that out by rerunning the rule on main as it stood. With no entry ever on main, the first moment the rule shows the card is when its file reaches main.
- The draft dates an entry in an older month's file at entry plus 24 hours (or its notes), not "at once". That also fits a rerun as things stood: when the card was raised, that month's file was within the part the desk read. The literal AC7 trigger ("raise time older than the part the reader reads", S-009:32) is about a card's state when the desk reads it, not its first-shown time. So nothing changes in meaning, and AC40 is untouched.

## Not blocking (route: Definer, at the freeze edit)
- **M1 (:38).**
  - "was raised before the log" states a cause the records cannot show; S-009:237 says the rule cannot tell why an entry is missing. Say "has no `card` entry on main, which S-009 reads as raised before the log".
  - Cite S-009:77 beside AC7, since AC7's own words cover a raise time that is known.
- **M2 (:37-38, :53).** To show that no dispatch-log file holds an entry, the read must hold every month's file on main. Say so under AC3, or in Risks with the first-open call count.
- **M3 (:36 with :38).** :36 dates the card from the log "as [it] stood on main", but :38 tests "no dispatch-log file on main" at the head. The two give different dates only if an entry landed after its card file, which S-009:106 says does not happen. Align the words or note this.
- **M4 (:135).** The words quoted from decisions/questions/P-005-gate-question-due.md ("Either way the 5-minute measure keeps its own start") are not on this branch. The Orchestrator should check them against the record when it lands with #546.

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-023.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-009.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-020.md
