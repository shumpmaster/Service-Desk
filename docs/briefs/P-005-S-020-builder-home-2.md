# Chief of Staff rulings for piece 9 round 2 (under decisions/questions/P-005-pace.md)
1. tests/desk/sandbox-helpers.mjs restored byte for byte; the reload fake goes in a new helper file under tests/desk/.
2. A project whose draw failed reads "Can't show this project" on home; never quiet, never calm, badge never "nothing waiting". tests/desk/S-018/view.mjs must not turn a waitingList throw into an empty list.
3. No guessed J4 field (AC1): when the read lacks the record, the field reads "not recorded". This piece fetches no extra history.
4. Deploys listed only when pending_deployments names an environment awaiting review.
5. "Can't read since" uses the scheduler's failure.since.
6. Needs you badge while what waits is unknown: no badge; screen-reader label says it is unknown. For the Design reviewer to check.
7. Late banner shows when no project has been read for more than 4 minutes, including when none has been read in this opening.
8. The J1-read path does not swallow a buildModel throw.
