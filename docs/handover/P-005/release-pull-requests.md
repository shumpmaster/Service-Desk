# Release pull requests that wait on you: operating notes

## What this means for you
When a release is ready for you, the desk now shows it like any other pull request: on home, in Needs you, on the timeline and in the counts. Your phone gets one notice for it.

"Waiting" now counts from when a pull request was last marked ready, not from when it was opened. That holds for every pull request on the timeline. (S-034, specs/S-034.md.)

There is nothing to switch on and no new permission.

## What you may see
| You see | It means |
|---|---|
| "waiting 9 min" on a pull request | It was marked ready 9 minutes ago. |
| A pull request with no "waiting" line | The desk hasn't read that time yet, or GitHub refused it. It still waits on you. It stands below the others of the same importance. On a phone that has opened the desk before, the time comes a moment later; on a new phone, about a minute. While the list, or a card's sheet you opened from it, is on the screen, the cards keep their order. So do home's project cards. The order is put right when you come back from another screen, or after the desk was out of sight for 5 minutes or more. The new lines push lower cards down a little, so a tap just as they come may open nothing. Rarely, on a wide phone with many one-line titles, a tap near the top of a button opens the pull request above. While the desk can't read the project, no time comes. After a refusal it asks again in 15 minutes. |
| "Waiting on you" on the timeline, but "With the agents" on the board | It is ready, and a reviewer is still at work on it. The board and your phone wait for the reviewer; the timeline doesn't. |
| A notice opens a desk that says "That no longer waits on you" | The notice came before the new desk did. Notices start when this is merged; the live desk changes only at your next production deploy. Until then, open the pull request on GitHub. |

A pull request that is closed and opened again, with no draft between, still counts from when it was last marked ready.

## For the Chief of Staff
- **After the preview deploy, look at one ready pull request in each project that has one.** Each should show a "waiting" line within a minute or two. Personal-Org-Operating-Model matters most, because it is private: there the read needs the key's own permission.
- **No pull request of a project ever shows one?** The desk's key can't read when they were marked ready. GitHub asks for Pull requests: read or Issues: read on that repository ("List issue events" in its REST documentation). Tell the owner; add no permission without a yes.
- **Where the rule lives:** `classifyPull` in src/lib/records.js decides what is listed. `readySince` in src/lib/tl-waiting.js decides since when.
- **The weekly sample** follows the same rule, so a week run again now lists its release pull requests.

## Its own monitoring and feedback
None of its own. The weekly sample (docs/handover/P-005/ready-made-lists.md) is the check that what waited was listed, each wait with GitHub's own times.
