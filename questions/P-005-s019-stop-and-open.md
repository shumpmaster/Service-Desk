# Ruling needed: the superseding spec's last review failed on three small points; how to go on, its ten open questions, and its freeze

Milestone: M7, M8

## In plain words
- The idea: one view of everything the AI team does across your projects, with what needs you first and on your phone. The superseding spec (S-019) is the contract the build is judged against, so it is reviewed before it is frozen.
- Established: its third review found three blocking faults, all small. When draft 3 changed the phone alerts' interim rule, three other passages were not updated to match: (1) two places still say every waiting step reaches your phone; (2) the alert step builds its deploy list in its own way, not from the shared list; (3) one existing test still expects the home screen to list nine kinds of waiting item, where the spec now draws six. The reviewer says each fix takes a few words and changes nothing you would decide. Everything flagged in the two earlier reviews is fixed. Your ruling on pace keeps the stop at round three, so how to go on is your decision.
- Left open: how to go on (S below); the ten choices the spec leaves to you (28 to 37); and its freeze (F).
- Next: on my recommendations, the Definer fixes the three faults and writes your ten answers into draft 4. One reviewer then checks only those changes. If it passes, the spec is frozen on your F answer, with no further question to you. If it fails, it comes back to you.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8). The Build gate comes after the freeze, where you set the size ceiling.
- Outlook: Plan adjusted, Process fault.

WHY: the spec cannot be frozen with three passages that contradict it. The ten choices change what is built: what reaches your phone, which keys exist and where, what your devices keep, and which words the screens use. Leaving them open holds the build.

### S. How to go on after the third failed review (stop rule)
OPTIONS:
  A. Fix the three and run one focused review (confirm). Brings: the spec freezes in about a day. Asks of you: nothing more if it passes. Costs: one Definer draft and one review.
  B. Re-specify from scratch (re-specify). Brings: a fresh draft. Costs: several days and a new round-one review; nothing found argues for it.
  C. Re-scope: drop the phone alerts from this spec (re-scope). Brings: a smaller spec. Asks of you: alerts later, against your alerts ruling. Costs: a redraft.
  D. Drop the timeline (drop). Brings: the effort goes elsewhere. Can't be undone; the only choice on this card that is not reversible.
RECOMMENDATION: A. The three faults are wording left behind by draft 3's own change, and the reviewer found nothing else. Sure: high. Would change it: a fault of meaning, which none of the three is.

### 28. Which waiting steps reach your phone
In plain words: today's alert job skips three kinds of step that the screens list. (a) A deploy waiting for approval is sent only in a project marked as needing your deploy approval (your earlier ruling). (b) A pull request the automatic job may still merge by itself is not sent (also your earlier ruling, written into the design's own words). (c) A question you are answering in a session right now is not sent (an earlier spec's rule).
OPTIONS:
  i. One list for the phone and the screens. Brings: the phone and the screens always agree. Asks of you: it reverses your two earlier rulings, so you get more alerts, some for things that clear themselves within minutes.
  ii. Keep all three skips, written into the spec. Brings: today's behaviour; no alert for things that do not really need you. Asks of you: the phone and the screens differ on these steps, and the spec says which.
  iii. Keep some of the three, each named.
RECOMMENDATION: ii. It keeps your two rulings, and alerting you to a question you are answering at that moment is noise. Sure: high. Would change it: wanting the phone and the screens to match exactly.

### 29. Who may open the sealed record of which alerts were sent
In plain words: to keep your private projects out of public logs, the alert job seals its record of what it sent. To measure whether alerts reach you in time, something has to open that record each week.
OPTIONS:
  i. The weekly count runs inside the alert job itself, and only the totals are written out in the clear. Brings: no step's name leaves the seal. Asks of you: the job needs a read key for the private portfolio (none extra if you choose 33 i, whose key covers it). Costs: the job keeps records only 7 days, so the count must run before then.
  ii. The job also writes the opened record to a private repository you name. Brings: the bell and the More screen can say which alerts went out. Asks of you: a new key, held by the job, that can write to that repository.
  iii. My sessions are given the sealing key. Asks of you: a new place holding a secret, and a weekly chore that must happen within 7 days.
RECOMMENDATION: i, with 33 i. One key does both jobs, and nothing named leaves the seal. Sure: medium. Would change it: wanting to see which steps were sent, not only counts (then ii).

### 30. What a phone or laptop may keep
In plain words: the desk-wide reading key allows 5,000 reads an hour across every device. Reading the desk's own repository from scratch takes about 3,500 to 5,200 reads and about 35 minutes. A device that keeps nothing starts from scratch every time it opens, and two such opens in one hour hit the limit.
OPTIONS:
  i. A device keeps what it has read, as today's desk already does, so later opens read only what changed. Costs: each new device's first open still takes about 35 minutes.
  ii. A device keeps nothing, and you set the longest a first open may take. Costs: every open is a first open, and two in one hour hit the limit.
  iii. Both: a time limit for a new device's first open, and records kept after it.
RECOMMENDATION: i. It is what the desk does today, and it is the only choice that stays inside the hourly limit. Sure: high. Would change it: a rule against keeping records on devices.

### 31. How many projects the desk may connect
In plain words: the desk allows at most 5 connected projects. There are 4 today, so a fifth fits and a sixth fails until the limit is changed.
OPTIONS:
  i. Keep the limit of 5. A sixth project needs a later, small change.
  ii. Raise the limit to a number you name, or remove it, in this spec. Costs: the read budget is worked out again for that number.
RECOMMENDATION: i. The hourly read limit in 30 is already tight for five, and the change is easy to make when a sixth project exists. Your alerts ruling still holds for every project inside the limit. Sure: medium. Would change it: a sixth project planned soon.

### 32. Timing the three new kinds of waiting item
In plain words: the experiment that sets the speed target times five kinds of waiting item. The three new kinds (a held loop, a merge to do by hand, a card that went missing) are not timed in it yet.
OPTIONS:
  i. List them apart, untimed, as drafted. The experiment stays as registered.
  ii. Time them too. The experiment's rule is revised before it runs.
RECOMMENDATION: i. They are rare, and changing the experiment before its first run muddies its baseline. Sure: high. Would change it: those kinds turning out to be common.

### 33. How the alert job reads your other projects
In plain words: today the alert job runs inside the public desk repository and reads only that repository. To alert you for every project, as you ruled, it has to read the private ones too.
OPTIONS:
  i. Give the job one read-only key over the connected projects, kept as a secret of the desk repository. Brings: no new spend; a project connected later needs only its entry and the key's reach widened. Asks of you: approving a new read key held by a job in a public repository. Anyone can read that repository's logs, so the sealed memory and count-only logs keep the private projects' step names out of them.
  ii. A copy of the alert job in each project. Brings: each private project's runs stay private. Costs: at least 17,280 Actions minutes a month against the 3,000 included, which is new spend past your $0 ceiling. Asks of you: each repository holds its own copies of the job's secrets, the billing token among them.
  iii. New code for another route, put to you with it.
RECOMMENDATION: i, with a key of its own, separate from the desk's reading key, so the job does not use up the devices' hourly reads. Sure: medium-high. Would change it: not wanting any key to the private repositories held by a job in the public repository (then ii, with its spend).

### 34. The three new kinds and the frozen design
In plain words: the design draws six kinds of waiting item. The three new ones have no drawn word, icon or line yet.
OPTIONS:
  i. Keep the design frozen. The three are listed, counted and sent to your phone, and on the timeline they are drawn with existing parts and the desk's own words, decoded in plain words on their card. They get proper design in a later spec.
  ii. Reopen the design for the three now, through the Design reviewer and you.
RECOMMENDATION: i. The design is frozen, and the three are rare. Sure: high. Would change it: wanting them drawn like the six from day one.

### 35. Where opening the desk lands
In plain words: the old home stays at the desk's main address until M10. The timeline has its own address.
OPTIONS:
  i. The desk still opens on the old home, which gains one link to the timeline, and the timeline links back.
  ii. The desk opens on the timeline, and the old home is reached by a link.
RECOMMENDATION: i. It keeps your ruling that the old screens stay as they are until M10, and the value figures live there. Sure: medium. Would change it: wanting the timeline to be the first thing you see now.

### 36. The words for what is yours
In plain words: the element library uses short marks: "Yours", "By proxy", "Yours to rule", "Yours · waiting", "Your ruling". The v56 mockup's plain-words pass rewrites them as "Your decision", "Decided for you", "Your decision to make", "Waiting for your decision" and "Your decision". Only the words change; no state, colour or rule.
OPTIONS:
  i. The library's short words.
  ii. v56's plain words, for the whole family.
RECOMMENDATION: ii. That pass was made so the screens read in plain English, which you have asked for throughout. Sure: medium. Would change it: the Design reviewer finding that the longer words do not fit the marks.

### 37. How a pull request's own state shows
In plain words: the design gives no colour or word for a pull request that is open, a draft, or closed without merging.
OPTIONS:
  i. Grey, with GitHub's own word (open, draft, closed), as the spec reads today. One waiting on you still shows "Yours · waiting" (or its 36 word).
  ii. A mapping onto the design's states: open and waiting → "Awaiting merge"; open otherwise, drafts included → "Running"; closed → "cancelled".
RECOMMENDATION: i. It is honest about what GitHub says, it is what the Builder's piece now does, and under ii a draft looks the same as a pull request about to merge. Sure: high. Would change it: wanting every state coloured.

### F. The freeze
OPTIONS:
  A. Freeze S-019 once the focused review of draft 4 passes, with your answers above written in. No further question to you; a FAIL comes back to you.
  B. Bring the freeze back to me after the review.
RECOMMENDATION: A. Your answers are what freezing it means. Sure: high. Would change it: wanting to read draft 4 first.

RISK CLASS: R0 (records); 33 and 29 approve new credentials   REVERSIBILITY: reversible   BLAST RADIUS: the timeline (P-005): its spec, tests, build and the phone alerts
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's round 3 return: FAIL on three small blocking faults and five non-blocking notes (source: reviews/S-019/_plan-review-round3-critic.md).
- Rounds 1 and 2 failed; round 3 is the last before the plan stop rule (source: reviews/S-019/_plan-review-round1-critic.md, _plan-review-round2-critic.md).
- The owner's lever 4 keeps the stop at round three (source: decisions/questions/P-005-pace.md).
- The ten open questions as drafted, with their facts and what holds meanwhile (source: specs/S-019.md, "Open questions for the owner", on build/definer/S-019 at b874769d).
- Spend, credentials and freezes are the owner's (source: decisions/questions/P-005-pace.md, "What it means").
