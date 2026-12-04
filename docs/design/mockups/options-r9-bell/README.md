# Options: the bell and More (round 9; the v46 review’s items 6 and 7)

The bell and More are the last two controls on the desk that lead nowhere useful (the design review of v46, items 6 and 7). Before asking you anything, each is shown as it is in v54, then each option, live: tap inside the phones. The bell becomes “what happened while you were away”, across projects, and never what needs you: that stays in Needs you. More becomes the place for phone notifications and for what the work is using, with only numbers the records hold; where nothing is recorded it says so. Nothing here is built, published or sent.

Built over mockup v54 (`../timeline-v54-craft.html`) by the method of `../options-r9-sessions/`: `source/build.py` writes `phone.html` (v54 with `source/bl.css` and `source/bl.js`; the option set by the phone's hash, `.light` or `.dark` fixing the theme); `source/page.py` writes `index.html` and this file with the round 8 options pages' stylesheet. The layer reuses v54's own sheet (`.kn-sheet`), page (`.gr-page`, the record reader's), rows (`.gr-rrow`), lists (`ul.ck`) and switch (`.br-sw`). Elements are found by their data attributes (`data-bl` on the sheet, the page and the band; `data-blgo` on an entry; `data-blseen`; `data-blsw`; `data-blask`; `data-blsec`; `data-blwords`; `data-blfeed`, `data-blst`), not by their words; `window.__bl` exposes the entries and the steps for the checks.

| Phone | Hash | What it shows |
|---|---|---|
| 0, v54 | `b=now.m=now`; `b=now.tl.proj`; `m=now.more` | v54 as it is |
| Bell A (recommended) | `b=A.bell`, `.sy=2000`, `.seen`, `.go=tl6`; `b=A.tl.proj.bell` | the sheet, its foot, Mark as seen, an entry tapped, from a project |
| Bell B | `b=B.dy=700.bell`, `.seen`, `.go=om1`; `b=B.tl.proj.bell` | the band |
| More A (recommended) | `m=A.more`, `.notif`, `.notif.allow`, `.sec=usage`, `.sec=words`, `.words` | the sheet |
| More B | `m=B.more`, `.sec=usage`, `.sec=words` | the page |

Hash words: `b=now|A|B` the bell; `m=now|A|B` More; `tl`, `om` a project and `proj` open its page; `dy=<px>`; `bell`, `more` tap them; `seen` Mark as seen; `go=<tl1..tl7|om1>` tap an entry; `notif` tap the switch, then `allow` or `deny`; `sec=<notif|usage|words|mock>` or `sy=<px>` scroll the sheet or page; `words` tap Words.

## In v54
In v54 the bell is a filled bell with a dot. The dot means “something waits on you”, the same thing the Needs-you tab’s badge says, and the button’s label says “Needs you: 2” while home, the badge and the tab say 3. On home a tap looks for an older block of waiting items that an older layer hides (round 4’s home), so nothing moves. On a project’s page a tap goes back to home. More opens a small menu that holds only mockup controls: “Mockup only: preview the feed” (Live, Late, Stopped), “Mockup only: preview a state” (Nothing waiting, Checking, Can’t read, First open) and Close. Home’s line for The timeline says “9 new since you looked”, a fixed example since v40, with nowhere to go.

## The options
A. A tap on the bell opens a sheet: “Since you last looked”. It says since when (13 Nov, 11:00 pm, marked EXAMPLE: no record keeps when you last looked) and lists what happened from then to the mockup’s clock (11:25 am), grouped by project, oldest first as the timeline reads. Each entry is two lines: what happened in plain words, cut at two lines with a fade, then its time and codes in small grey. A tap closes the sheet, opens that project and lands on the event, outlined in blue. Commits roll up into the step they served. What waits on you (the 9:42 am stop card) is not here: a line points to Needs you instead, so nothing shows twice. Projects with nothing new share one line. “Mark as seen” clears the dot and the list. The bell’s dot now means “new since you looked”; the badge on Needs you keeps meaning “waiting on you”.

B. No sheet. The same entries sit in a band, “New since you looked”, at the top of home, above “3 things need you”. A tap on the bell scrolls home to it; from a project’s page it goes home first. Mark as seen folds the band to one line (“Nothing new since you looked at 11:25 am”). The entries, their taps and the dot behave as in A.

Recommended: A. It answers your discovery answer (“I want to know all the agents that are working, what they’re working on, why they’re working on it, what has changed”) in one place across projects, a tap from anywhere, without moving home. Home keeps its job (what needs you, in order); the bell holds the rest. B is lighter but pushes your priority list down by the band’s height until you mark it seen, on the one screen you open most.

A. A tap on More opens a sheet in four parts. Notifications: one switch, off. A tap draws your iPhone’s own permission ask as a step (an EXAMPLE of Apple’s wording: the mockup cannot ask), then Allow turns it on; Don’t Allow leaves it off with where to change it. Under it, what sends an alert, from your rulings: something starts waiting on you; a deploy waits for your approval; not a pull request the automatic job merges itself. Usage: helpers’ tokens per project, only where their lines record them (The timeline 4.1 million, Model-Lab 29.0 million, to the mockup’s clock), the other three saying why there is none; then each session’s own tokens and context, GitHub Actions minutes and spend, each “Not recorded yet”, with the spend ceiling and its 80% alert described as coming once a spend record exists. Words: opens the existing glossary sheet. Mockup only: the feed preview and the four states, moved here unchanged.

B. The same content as a full page pushed from the right, with Back at the top left, as the record reader opens. Words opens the glossary sheet over the page; Mockup only closes the page and applies the preview.

Recommended: A. A sheet is how every other “more about this” opens on the desk, and it closes with a swipe back to where you were. The four parts are short enough for one sheet. B gives the same content more room and a Back, at the cost of a second way of opening things that so far only the record reader uses.

## Your earlier rulings

| Ruling | Its words | What the options do |
|---|---|---|
| P-001-design-discovery, answer 8 | “New since you last looked” markers? “Yes absolutely, I want to know all the agents that are working, what they’re working on, why they’re working on it, what has changed, etc…” | Both bell options: what changed since you looked, including each AI session that started or handed over. |
| P-001-glance-since | “A — each “Since you last looked” entry is cut at 2 lines, with its fade and the tap through to the whole entry” | Both: each entry cut at two lines with a fade; a tap lands on the event itself. |
| Round 9, answer 3 | the Needs-you tab as one list: waiting, being recorded, kicked back, with the AI team, answered (“I like the earlier option you recommended”) | Both: what waits on you stays there; the bell points to it and never repeats it. |
| P-001-notifications | “phone notifications are sent as Web Push to the desk installed on the owner’s iPhone Home Screen, by the Orchestrator’s GitHub run when it raises a card”; permission “is asked after a tap, never on load” | More A and B: one switch; the phone’s ask drawn after the tap; alerts only to the desk on the Home Screen. |
| P-001-notify-more-detail | “A — keep the new “More detail” fold, closed at the bottom of the current desk’s Home, holding the notifications switch and the GitHub Actions usage bar” | Kept together: the switch and the usage sit side by side under More, since the timeline’s home has no such fold. The ruling was for the desk you use today. |
| P-001-notify-deploys | “a deploy waiting for the owner’s approval notifies the owner and counts as waiting on the owner” | More: listed under what sends an alert. |
| P-001-notify-job-merges | “a pull request the automatic job will merge sends no notification; only what truly needs the owner does, including one the job leaves for the owner” | More: listed as what does not. |
| P-001-usage-and-context, ruling B | “It’s important for me to see timelines and context windows to be able to drive things” | More: tokens where recorded; each session’s context use “Not recorded yet”, never drawn. |
| P-001-spend-and-planning, question 1 | “A: the first version shows the time each project has asked of the owner, read from its decision records; spend is added once projects record it.” | More: spend “Not recorded yet”. |
| P-001-design-lab-1 | “Absolutely no fake numbers.” | Every number on these phones is a sum of real lines or a count of real events; anything else says “Not recorded yet”. |
| AGENTS.md, spend_ceiling | “<amount/month; alert at 80%; set in each vendor console>”, recorded as a ledger ruling | More: the ceiling and its 80% alert described as coming once a spend record exists; the value is still the template’s blank. |
| The v46 review’s “Dropped” list | “Separate activity feed: it is the bell (6).” “Cross-project dashboard: home is that. Usage goes in 7.” “Rulebook page: the glossary sheet works; add words to it.” | No feed page and no dashboard; Words opens the existing glossary sheet. |

## Where each fact comes from

| On the phone | From |
|---|---|
| The timeline, 6:05 am: a session handed over (part 11) | Handover part 11, docs/handoff/2026-11-14-chief-of-staff-p005-11.md; v54’s session item ho:p11 (session_01QBwHGKbJwQiq23S3G2JJet) |
| 6:07 am: your stop-card-4 answer applied (2.2.2.1) | v54’s event 2.2.2.1; decisions/P-005/stop-4.md (you ruled 13 Nov, 10:58 pm; applied 14 Nov, 6:07 am) |
| 6:29 am: the spec’s first review failed (2.2.2.3), with its draft commit rolled up (2.2.2.2) | v54’s events 2.2.2.2 and 2.2.2.3; the S-011 reviews on the project’s working branch |
| 7:52 am: a new session started | sessions/chief-of-staff/session_01QBwHGL7cLBqyQ4o1BxNuyh.jsonl, start line 13:52 UTC and its doing line; v54’s item start:c2 |
| 8:46 am: three answers merged (2.2.2.5, PR #446) | v54’s event 2.2.2.5 |
| 9:14 am: the second review failed (2.2.2.6), the 6:37 am fixes rolled up (2.2.2.4) | v54’s events 2.2.2.4 and 2.2.2.6 |
| 9:36 am: the third review failed (2.2.2.9), Process fault, the 9:23 am fixes rolled up (2.2.2.8) | v54’s events 2.2.2.8 and 2.2.2.9 |
| operating model, 6:05 am: the same handover, for its work there (PRs #58 and #59) | v54’s operating-model item ho:p11; handover part 11 |
| Left out: 9:42 am stop card 5 | waits on you, so it is in Needs you (2.2.2.10) |
| Left out: 10:56 pm, 13 Nov, PR #59 on the operating model | four minutes before the last look |
| Nothing new: the widget (4 Nov), Model-Lab (13 Nov, 7:06 pm), portfolio (12 Nov) | each project’s last event in v54’s data |
| Since 13 Nov, 11:00 pm | EXAMPLE: no record keeps when you last looked (records item 8); the same time v36 used for its “new” marks |
| The timeline: 4.1 million tokens (4,139,805), 60 helpers, 6 of 9 sessions, since 10 Nov | sessions/chief-of-staff/*.jsonl: the nine sessions whose start line names P-005 or the timeline work, helper lines ended before 14 Nov, 17:25 UTC; three have no helper lines |
| Model-Lab: 29.0 million tokens (29,048,413), 339 helpers, 18 sessions, since 1 Nov; 67 report none | Model-Lab’s sessions/chief-of-staff/*.jsonl, the same cut-off |
| Widget, operating model, portfolio: not recorded | no session line names the widget (P-004); Personal-Org-Operating-Model and portfolio keep no session lines |
| Sessions’ own tokens and context; Actions minutes; spend | “Not recorded yet”: end lines’ usage fields are blank (item 9); the mockup holds no Actions reading; no spend record exists |
| The phone’s permission ask | EXAMPLE: Apple’s usual wording, with the installed name “Desk” (src/public/manifest.webmanifest, short_name) |

## Found
Records that are missing, by the records request's item numbers (`docs/design/requests/2026-11-26-timeline-records.md`, not changed here):
- When you last looked: records request item 8. Mark as seen is what would write it; whether it lives on the phone or in the repository is still open there.
- Which alerts were sent, when and for what: not in the records request. A new item is needed (a log of each alert sent and whether the phone took it), or the bell and More can only say “not recorded yet”.
- Sessions’ own tokens and context use: item 9 (end lines carry the fields, all blank), with item 15 for context use. A pipeline run’s tokens: item 10.
- Helper lines with no tokens: item 9 counts 174 of 184 in Service-Desk. The session behind handover part 11 has no helper lines though its handover counts seven (item 32). Model-Lab’s own lines: 67 of its 339 helpers before the clock report no tokens; item 9 does not cover Model-Lab, so it needs widening.
- Which project each session worked on: item 32. Usage per project here is matched from each session’s doing line naming P-005; nothing names the widget.
- Spend: item 26 says cost is recorded nowhere. A spend record per vendor per month is not in the request: a new item is needed. The spend ceiling itself is a ruling, not a record: AGENTS.md still holds the template’s placeholder.
- GitHub Actions minutes: no record needed; the desk you use today reads them live from GitHub with a billing key (S-001, J21). The timeline design has no reading to show.

Faults in v54, for the next layer:
- v54’s bell says “Needs you: 2” in its label while home, the badge and the tab say 3, and its dot repeats the Needs-you badge. Both options give the dot one meaning: new since you looked.
- v54’s bell on home scrolls to an older block of waiting items, which round 4’s home layer hides, so it does nothing.
- Home’s “9 new since you looked” on The timeline is a fixed example since v40; nine is the count of its events with today’s time, the stop card and three commits included. The bell rolls the commits up and leaves the stop to Needs you, so A and B make the line say 7, the bell’s count for that project.
- The operating model’s home row still says its last event was 13 Nov, 10:56 pm, though handover part 11 (6:05 am, 14 Nov) sits on its list since v54.

## Checks
Playwright (Chromium), deviceScaleFactor 1: 393 by 852 and 360 by 740, light and dark, with the top inset 59; 393 light with reduced motion; 393 light with the top inset 0 and 200 (seven runs, each loading v54 as it is, both A options and both B options). Scripts and output in the session's scratchpad `bell/` (`check.js`, `check.out`, `shots.js`, `shots.out`).

| Check | Result |
|---|---|
| Console errors | none, every run |
| Sideways scroll | none (scrollWidth equals the screen at 393 and 360) |
| Nothing cut | nothing cut in the sheets, the band, the page or the landed events; v54's own top bands run 4 px past each side by design, and some of v54's row lines end in an ellipsis by design |
| Text contrast | 4.67:1 at the lowest (v54's own rank number on home); this layer's lowest 4.86:1 (small grey lines in dark) |
| Counts | home 3, the badge 3, Needs you 3, the timeline's pill 2: on opening, after Mark as seen, and at the end, every run |
| v54 as it is | the bell's label “Needs you: 2”; a tap on home moves nothing; on a project's page it goes home; More lists the feed, the four states and Close |
| The bell, A and B | the dot says “New since you last looked: 8”; the sheet (A) or the band (B) opens with the 8 entries and the EXAMPLE on the last-look time; Mark as seen clears the dot, the list and home's line, and the dot stays clear after a project and back |
| An entry tapped | lands on its event below the map card, outlined: all 8 at 393 light, two in every other run |
| More, A and B | the four sections; the switch: off, the phone's ask, Allow on, off again, Don't Allow off; Words opens the glossary on top; Mockup only's Late feed and Checking apply and are ticked, then back; B's Back closes the page |

## The asks
- Bell: A or B?
- More: A or B?
