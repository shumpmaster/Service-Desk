# Brief: Builder, piece 13 (the bell) round 5 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0094, L-0095 and L-0070.*

Round 4 (64d23029) failed both reviews. Both failures come from storage that can't be written. Fix those, and the small points below. Change nothing else.

**1. Storage can't be written, with looks already held (Reviewer R4-B1, blocking).** noCompareLines (tl-bell.js ~:453) adds ": Mark as seen starts the count there" whenever `b.changes` is true, even under `cantKeep`, where no button is offered.
- Fix: use `b.changes && !b.cantKeep`.
- Add a desk test with looks held and `cantKeep: true`, on the quiet sheet and on the sheet with new events. No sentence may name Mark as seen there.

**2. Storage can't be written, with no project counted (Design blocking, Reviewer N-1).**
- Home's welcome (tl-bell.js ~:333-334) still promises "The count of what's new starts from a project's page, once you open it." On such a device the count never starts.
- The sheet (~:395) pairs "The count starts from a project's page…" with the can't-keep words.
- Fix: under `cantKeep`, both the welcome and the sheet give only the can't-keep words, never a promise that a count starts. Test the welcome and the sheet in that state.

**3. Words (Design non-blocking).**
- In "Compared with your last look: X (last …)", say "last event" so it can't be read as the look's time.
- Where several projects share the "list was read before you last looked" times, name them in one sentence.
- "it is compared once it is read again": say plainly what brings that about. For example: "it is compared when the desk next reads it, or when you open its page."

**4. Stale comment (Reviewer N-4).** timeline.js ~:528-529 still says Mark as seen "writes the moment it is pressed". Make it say what the code does.

**Leave as is (recorded for the ledger and the handoff):**
- **N-2: the list's time is taken at the end of the read cycle**, so an event inside that one cycle can be passed over. The fix belongs in scheduler.js, which piece 10 is changing now. I take it up after piece 10 joins.
- **N-3: an event dated after its list's read (clock skew)** stays new with no Mark as seen until a later read.
- **J14 counts a commit by its author time**, so a commit made before a look but pushed after it is never new. This is a limit of the frozen rule. I record it in the ledger as a known limit and report it to the owner.

**Where, identity and runs.**
- Work in wt-bell on build/builder/S-020-bell (head 64d23029). item/P-005 is still at c6462c87.
- Commit with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13f` and `Spec: S-020`. End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines. Never amend or force.
- These changes touch words and one condition only. Run the desk tests, the build, `cmp`, the locked J14 file and `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-bell`.
- Then run the four locked runners at your head only, and compare them by test name with round 4's head runs in b-bell. Run S-025 in a job of its own.

Return the six-part contract.
