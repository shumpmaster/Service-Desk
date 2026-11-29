# Writes ../index.html and ../README.md: AI sessions and handovers inside each project, options over v53 (round 9, answer 18,
# decisions/questions/P-005-design-round-9.md). Run build.py first (it writes ../phone.html). Usage: python3 page.py
import os, html
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..')
_src = open(os.path.join(H, '../../options-r8/source/pages.py'), encoding='utf-8').read()
_ns = {'__file__': os.path.join(H, '../../options-r8/source/pages.py')}; exec(_src[:_src.index('def item(')], _ns)
CSS = _ns['CSS'].replace('</style>', '.phone.w360 { max-width:362px; } .phone.w360 iframe { width:360px; }\n'
                         '.yt { border-collapse:collapse; font-size:14px; max-width:120ch; } .yt th, .yt td { text-align:left; vertical-align:top; padding:6px 10px 6px 0; border-bottom:1px solid var(--separator); }\n'
                         '.yt th { font-weight:600; } .yt td.src { color:var(--text-2); font-size:13px; } .ytw { overflow-x:auto; max-width:100%; }\n'
                         '.item ul.asks { margin:0; padding-left:20px; font-size:15px; max-width:80ch; display:flex; flex-direction:column; gap:6px; }\n'
                         '.item ul.asks code, .meta code { font-size:13px; }\n</style>'); phone = _ns['phone']
E = html.escape
def ph(tag, h, p, hash, rec=False, w360=False): return dict(tag=tag, h=h, p=E(p), hash=hash, rec=rec, w360=w360)
def phone2(o):
    s = phone(o)
    return s.replace('<div class="phone">', '<div class="phone w360">') if o['w360'] else s

OWNER = ('“I agree with your recommendations” (round 9, answer 18, decisions/questions/P-005-design-round-9.md), to the Chief of Staff’s answer to “What is your '
         'recommendation”: sessions and handovers live inside each project, not a tab and not a Team screen; each session an item on the project’s timeline, its start saying what it '
         'set out to do and its end a handover card; the “At work now” row opening the project’s sessions, newest first, with Handover needed and why; “Start the next session” in Needs you; '
         'the phase pill keeps the current phase; the map’s filter button hidden while the map shows the plan ahead.')
READ = ('Read by the Chief of Staff as: the AI team’s sessions are part of each project’s story, told in the card map’s plain words (docs/design/cards/, the Sessions and handovers '
        'family: a session starts, a helper runs, a session hands over, a session needs a handover). A session’s start says what it set out to do; its handover says what got done, what you '
        'ruled, what is still open, what the next session starts with and what it took (time, helpers, how much of its context it used). Plain words first, codes after in small grey. '
        'Drawn as options, v53 first, for The timeline (whose Chief of Staff sessions of 12 to 14 November are real) and one quiet project, the operating model.')
FOUND = ('v53 names a session in four places. Each event of M6 carries a session tag at its foot (“Spec reviews 14 Nov”, “Stop card 4 work 13 Nov”); a tap opens a bubble with what the '
         'session set out to do, its times, where else on the page it worked, Open in Claude and the run on GitHub. Below stop card 5, an “At work now” row names one session, the one '
         'following S-011, with a yellow Handover needed tag (an example); its sheet lists that session, its helpers and the pipeline, and its Records name handover part 11. The ? sheet and '
         'the Context view name sessions too. Needs you’s “Other kinds of ask” holds “Start the next session” for Model-Lab, an example counted nowhere (v48). No handover is drawn as '
         'what it is: a session’s end, with what it did and left. The operating model’s page has no session tags and no At work now row at all; its events say only “by the Chief of Staff”.')
FOUND2 = ('What the records hold, on the mockup’s clock (14 Nov, 11:25 am CT). Two Chief of Staff sessions are at work on the timeline, not one: the session following S-011 (since 7:52 am) '
          'and the session that wrote handover part 11 at 6:05 am, which handed the pipeline on and goes on with the design mockups only. Before them, three sessions ended on 13 November, '
          'each with a handover (parts 8, 9, 10), the next one started 30, 4 and 7 minutes later; the one following S-011 started 1 h 47 min after part 11. None has ended with work open '
          'and no one started after it, so no handover truly needs you today: v53’s counts stay (home 3, the badge 3, Needs you 3), and “Start the next session” stays an example '
          'counted nowhere. Context use is blank in every end line. Helpers’ tokens are recorded for two of these sessions; the session that wrote part 11 records none in its session '
          'lines, while its handover counts seven helpers (about 450k tokens). Two of these sessions also worked in the operating model (four lessons, PR #57; the spec-number fix, PR #58, '
          'and two lessons, PR #59).')
HOW_A = ('A. Each session is an item on the project’s list at its time, in the list’s own order (oldest first). Its start: “Session starts · 5:20 pm · Chief of Staff”, its plain name '
         '(an example), “Set out to:” its doing line in plain words, where it started from (“Started 7 min after handover part 10”), its id in grey; a tap opens the project’s session list '
         'on that session. Its end: a handover card at its time, with its outlook and marks, the handover’s title, and five lines: Got done, You ruled, Still open, Next starts with, It took; '
         '“Read the handover” opens it whole in the record reader, decoded in the card map’s parts, and Open in Claude opens the session. The tags on events stay. The “At work now” row '
         'opens the project’s sessions, newest first: plain name, role, at work or ended and since when, Handover needed with why (the example kept on the one at work), what it set out to do, '
         'what it took (time, helpers and tokens, context “not recorded”), Read its handover, On this page, Open in Claude; then the earlier sessions as a line, the pipeline, and whether '
         'a handover needs you. On a quiet project the same: items where its sessions worked there, and an “At work now · no AI session here” row at Now.')
HOW_B = ('B. Lighter: no items on the list; the tags on events as v53 draws them. The “At work now” row opens the same session list, and each ended session’s handover card '
         'opens inside its row (Its handover, part 10). On the operating model, only the row at Now and its sheet.')
REC = ('A. It answers the ruling as you agreed it: a session is part of the project’s story, so its start and its handover sit in the list where they happened, and the list then reads '
       'as the AI team’s own account: what each session set out to do, what it did, what you ruled, what it left, and who picked it up how soon. It costs about one card per session '
       '(five on The timeline’s two days; two on the operating model), and the handover card carries the black box opened: what got done and what is still open. B is quieter but hides '
       'the handovers one sheet and one tap away, so the list never says when one session gave way to the next; it suits a project whose sessions are many and short. A third shape was '
       'considered and not drawn: a session as a bracket down the list’s left edge from its start to its handover. The records rule it out: sessions overlap (two at work on The timeline '
       'since 7:52 am), and one session spans two projects, so the brackets would cross.')

RULINGS = [
  ('Round 9, answer 18', '“I agree with your recommendations”: sessions and handovers inside each project; not a tab, not a Team screen', 'A and B: the At-work-now row opens the project’s sessions; A also puts each session’s start and handover on the list.'),
  ('P-001-cos-sessions-on-desk (17 Oct)', '“A. Team screen only (Recommended)”: “As built. Its tile, running log and working-now sheet, and each helper on its own member’s tile.”', 'Set aside for the timeline design by answer 18 (the timeline has no Team screen). Kept from it: the Chief of Staff’s sessions are not listed among the pipeline’s agents.'),
  ('P-001-team-screen (20 Oct)', '“A. From “At work now” (Recommended)”: a tap on the project page’s “At work now” line opens the Team screen', 'Kept in spirit: the same tap opens the project’s sessions, which is what the Team screen showed of the Chief of Staff.'),
  ('P-001-audit-team (22 Oct)', '“Fold idle, drop key (Recommended)”: shows who is working; idle members one tap away', 'Kept: the at-work sessions first; the earlier ones folded to one line.'),
  ('P-001-usage-and-context, ruling B', '“It’s important for me to see timelines and context windows to be able to drive things”', 'Both: every session says what it took; context reads “not recorded” until sessions record it (item 9); never invented.'),
  ('Round 7, answers 2 and 4 (v27)', 'links back to the Claude conversations; the Context view', 'Both: the tags, the bubble and Open in Claude kept; every session in the list opens in Claude.'),
  ('Round 8, answer 28 (v44)', 'automated session naming and a handover-required flag', 'Both: the plain names (examples) in the glossary’s words (spec, not plan); Handover needed with why, the example kept on the session at work; “Start the next session” in Needs you only once a session has ended with work open.'),
  ('Round 9, answer 3 (v48)', 'the Needs-you tab; “Start the next session” among the other kinds of ask, counted nowhere', 'Both: counts unchanged; A shapes its sheet as a handover (got done, you ruled, still open, starts with, it took), still an example.'),
  ('Round 9, answers 8 to 13 (v51)', 'the black box decoded; plain words first, codes after in grey; five outlooks', 'Both: the handover is the card map’s full card (an outlook and marks); the session start its light card.'),
  ('Round 9, answer 18, the small rulings', 'the phase pill keeps the current phase; the filter button hidden while the map shows the plan ahead', 'A and B: the pill unchanged; the filter button hidden past the Ahead divider and back above it (for the next layer).'),
]

FACTS = [
  ('The session following S-011: began 14 Nov, 7:52 am; its doing line; 4 helpers, all reviewers, 8:59 to 9:31 am, 139,766 tokens; ended after the clock (15 Nov)', 'sessions/chief-of-staff/session_01QBwHGL7cLBqyQ4o1BxNuyh.jsonl (start, helper and end lines)'),
  ('The session behind part 11: began 13 Nov, 5:20 pm; still at work at the clock, on the mockups only', 'session_01QBwHGKbJwQiq23S3G2JJet.jsonl (start line; no end line); docs/handoff/2026-11-14-chief-of-staff-p005-11.md (“This session goes on, but only for the timeline’s design mockups”) and part 12 (it ends 15 Nov)'),
  ('Part 11: what got done, your nine answers, what is open, next, the faults, “about 75k, 53k, 50k, 54k, 22k and 66k” and “about 130k”', 'docs/handoff/2026-11-14-chief-of-staff-p005-11.md (Done; Next, in order; Faults seen; Token checkpoint)'),
  ('Part 10: 11:40 am to 5:13 pm; “You edit it (Recommended)”; no helpers', 'session_01QBwHGNJuJKMoanUDTkkWdq.jsonl; docs/handoff/2026-11-13-chief-of-staff-p005-10.md'),
  ('Part 9: 9:20 to 11:36 am; “Proceed (Recommended)”, “Pause the loop (Recommended)”; four lessons, PR #57; no helpers', 'session_01QBwHGMoYSdEKBnxSFVmAep.jsonl; docs/handoff/2026-11-13-chief-of-staff-p005-9.md'),
  ('The session behind parts 7 and 8: 12 Nov, 10:23 pm to 13 Nov, 8:50 am; 14 Critic reads, 830,366 tokens', 'session_01QBwHGJaKPAWHLvefBrVkKb.jsonl; parts 7 and 8'),
  ('4 earlier sessions on the timeline, 10 to 12 Nov', 'sessions/chief-of-staff/ (start lines naming P-005 or the timeline work before 13 Nov, 04:23 UTC)'),
  ('The gaps between a handover and the next start: 30 min, 4 min, 7 min, 1 h 47 min', 'the end and start lines above'),
  ('The operating model’s parts: lessons 10:00 to 11:22 am; the fix 5:36 to 8:55 pm; two lessons 9:40 to 10:56 pm', 'v50’s data for the operating model (its history), matched to the sessions by time and by their handovers'),
  ('The pipeline stopped; its last step Triage, 9:36 to 9:42 am', 'dispatch-log/2026-11.jsonl (v53’s own line)'),
  ('Outlooks (On plan) and marks (Process fault) on each handover', 'from each handover’s “What this means” and “Faults seen”; the outlook is the Chief of Staff’s reading, in the card map’s five words'),
  ('Plain names of sessions', 'EXAMPLE: no record holds one (records request item 15); made from each doing line; v53’s three renamed into the glossary’s words'),
  ('Handover needed on the session at work, and its why', 'EXAMPLE, as in v53: no record carries the flag (item 15)'),
  ('Context use of every session', '“not recorded”: blank in every end line (item 9)'),
  ('Model-Lab’s “Start the next session” and its handover lines', 'EXAMPLE, v48’s; counted nowhere'),
]
ASKS = [
  'Which project each session worked on, and when. The session lines name the work in a free “doing” line; one session can work in two repositories (the spec-number fix in the operating model, then the timeline). The mockup matches by time and the handovers. Close to item 3, which joins runs to sessions, not sessions to projects.',
  'A handover’s parts as fields: what got done, your rulings (with their records), still open, what the next session starts with, outlook. Today they are a handoff file’s headings in prose; the desk would have to read the prose. Partly items 21 and 26.',
  'Which handover a session started from. Today only the doing line says so (“from handoff part 8”), and only sometimes. Not in the records request.',
  'A session handing on part of its work and going on (part 11: the pipeline to a new session, the mockups kept). No record marks it; the end line comes only at the very end. Not in the records request.',
  'Helper lines for every helper. The session behind part 11 records none, though its handover counts seven. Item 9 covers the session’s own figures, not missing helper lines.',
  'Already in the records request: plain names, context use and the handover flag (item 15); a session’s own tokens and context (item 9); the pipeline at work now (item 7); the session behind each run (item 3); what a step took (item 26).',
]

H_ = 'p='
OPTS0 = [ph('v53 as it is', 'The timeline, at Now · light', 'Stop card 5 with its session tag; below it the At work now row, one session, Handover needed (an example).', H_ + 'now.tl.proj.light'),
         ph('v53 as it is', 'The At-work-now sheet · light', 'One session, its helpers, the pipeline; its Records name handover part 11.', H_ + 'now.tl.proj.work.light'),
         ph('v53 as it is', 'A session tag, tapped · light', 'The bubble: the session’s name, what it set out to do, when, Open in Claude and the run.', H_ + 'now.tl.proj.tag.light'),
         ph('v53 as it is', 'Needs you: Start the next session · light', 'v48’s example, Model-Lab, counted nowhere, its sheet decoded by v51.', H_ + 'now.needs.nyho.light'),
         ph('v53 as it is', 'The operating model, at Now · light', 'No session tags and no At work now: its events say only “by the Chief of Staff”.', H_ + 'now.om.proj.dy=3000.light'),
         ph('v53 as it is', 'The timeline, at Now · dark', 'The same, in dark.', H_ + 'now.tl.proj.dark')]
OPTSA = [ph('Option A', 'The list with session items · light', 'First plan’s sprint opened: part 10’s handover, then the next session’s start 7 minutes later.', H_ + 'A.tl.proj.to=start:c1.dy=-250.light', True),
         ph('Option A', 'A handover card · light', 'Part 11 at 6:05 am: its outlook, Got done, You ruled, Still open, Next starts with, It took; Read the handover; Open in Claude.', H_ + 'A.tl.proj.to=ho:p11.dy=-230.light', True),
         ph('Option A', 'The session at work, where it started · light', 'Its start at 7:52 am, between the spec’s first revision and your answers to its questions.', H_ + 'A.tl.proj.to=start:c2.light', True),
         ph('Option A', 'At work now: the project’s sessions · light', 'Newest first: two at work, three ended, each with what it set out to do, what it took and its handover.', H_ + 'A.tl.proj.work.light', True),
         ph('Option A', 'The handover in the record reader · light', 'Part 11 whole, in the card map’s parts: the idea, what got done, what you ruled, still open, the next session starts with, heading, outlook, what it took.', H_ + 'A.tl.proj.ho=p11.light', True),
         ph('Option A', 'Needs you: Start the next session · light', 'Still the example, counted nowhere; its sheet with the handover’s parts.', H_ + 'A.needs.nyho.light', True),
         ph('Option A', 'A quiet project: the operating model · light', 'The session that fixed the spec numbers starts here at 5:20 pm, with what it did here.', H_ + 'A.om.proj.to=start:c1.light', True),
         ph('Option A', 'The operating model at Now · light', 'Part 11’s card, then “At work now · no AI session here”.', H_ + 'A.om.proj.to=ho:p11.dy=250.light', True),
         ph('Option A', 'The operating model’s sessions · light', 'None at work here; the two that worked here, each with its part here.', H_ + 'A.om.proj.work.light', True),
         ph('Option A', 'A handover card · dark', 'The same, in dark.', H_ + 'A.tl.proj.to=ho:p11.dy=-230.dark', True),
         ph('Option A', 'A handover card · 360 wide', 'On the narrowest phone.', H_ + 'A.tl.proj.to=ho:p11.dy=-230.light', True, True)]
OPTSB = [ph('Option B', 'The timeline, at Now · light', 'The tags as v53 draws them; the At work now row says it opens every session here.', H_ + 'B.tl.proj.light'),
         ph('Option B', 'The sessions, part 11 opened · light', 'The same list as A; each ended session’s handover card opens inside its row.', H_ + 'B.tl.proj.work.exp=p11.light'),
         ph('Option B', 'The sessions, part 10 opened · light', 'The session that fixed the number by your one-line change.', H_ + 'B.tl.proj.work.exp=p10.light'),
         ph('Option B', 'The operating model’s sessions · light', 'Only the row at Now and its sheet.', H_ + 'B.om.proj.work.exp=p9.light'),
         ph('Option B', 'The sessions · dark', 'In dark.', H_ + 'B.tl.proj.work.exp=p11.dark')]
OPTSR = [ph('Answer 18', 'The plan ahead: the filter button hidden · light', 'Past the Ahead divider the map shows the plan ahead; the filter button is gone; the pill still says Design.', H_ + 'A.tl.proj.ahead.light', True),
         ph('Answer 18', 'Back above the divider · light', 'The branch map again, and its filter button.', H_ + 'A.tl.proj.ahead.dy=-420.light', True),
         ph('v53 as it is', 'The plan ahead in v53 · light', 'The filter button stays over the plan ahead, where it filters nothing.', H_ + 'now.tl.proj.ahead.light')]

def sec(id_, title, intro, opts, rec=None):
    return ('<section class="item" id="' + id_ + '"><h2>' + E(title) + '</h2>' + ('<div class="meta">' + intro + '</div>' if intro else '') +
            ('<div class="why">Recommended: ' + E(rec) + '</div>' if rec else '') + '<div class="phones">' + ''.join(phone2(o) for o in opts) + '</div></section>')
def table(head, rows, srccol):
    return ('<div class="ytw"><table class="yt"><thead><tr>' + ''.join('<th>' + E(h) + '</th>' for h in head) + '</tr></thead><tbody>' +
            ''.join('<tr>' + ''.join('<td' + (' class="src"' if i == srccol else '') + '>' + E(c) + '</td>' for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>')
body = ('<title>Sessions inside each project</title>\n' + CSS + '\n<main><div class="lede"><h1>AI sessions and handovers, inside each project</h1>'
        '<blockquote>' + E(OWNER) + '</blockquote><p>' + E(READ) + '</p>'
        '<p>Live phones: scroll and tap inside them. Each opens at the place it names. The recommended ones have a blue edge. Nothing here is built, published or sent.</p>'
        '<nav class="toc"><a href="#now">0. As it is</a><a href="#a">A. Sessions on the timeline</a><a href="#b">B. Lighter</a><a href="#small">The two small rulings</a>'
        '<a href="#rulings">Your earlier rulings</a><a href="#facts">Where each fact comes from</a><a href="#asks">Records it needs</a></nav></div>'
        + sec('now', '0. As it is: v53', '<span><b>In v53:</b> ' + E(FOUND) + '</span><span><b>Found in the records:</b> ' + E(FOUND2) + '</span>', OPTS0)
        + sec('a', 'A. Sessions as items on the timeline, and the project’s sessions from At work now', '<span>' + E(HOW_A) + '</span>', OPTSA, REC)
        + sec('b', 'B. Lighter: the tags as now, the handovers inside the session list', '<span>' + E(HOW_B) + '</span>', OPTSB)
        + sec('small', 'The two small rulings of answer 18, for the next layer', '<span>The phase pill keeps the current phase: nothing changes (it says Design while Ahead’s Build section is in view). '
              'The map’s filter button hides while the map card shows the plan ahead (v53’s PlanAheadMap), and shows again above the divider; an open filter panel closes as the map turns. '
              'Drawn in A and B (source/se.css and se.js, “the filter button”).</span>', OPTSR)
        + '<section class="item" id="rulings"><h2>Your earlier rulings, and what the options do with them</h2>' + table(['Ruling', 'Its words', 'What the options do'], RULINGS, -1) + '</section>'
        + '<section class="item" id="facts"><h2>Where each fact comes from</h2><div class="meta"><span>All on the mockup’s clock, 14 November 2026, 11:25 am CT; nothing later is brought in except to say when a session ended. Model names never appear.</span></div>'
        + table(['On the phone', 'From'], FACTS, 1) + '</section>'
        + '<section class="item" id="asks"><h2>Records the sessions need</h2><ul class="asks">' + ''.join('<li>' + E(a) + '</li>' for a in ASKS) + '</ul></section></main>\n')
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(body)

def mdrow(r): return '| ' + ' | '.join(x.replace('|', '/') for x in r) + ' |\n'
readme = ('# Options: AI sessions and handovers inside each project (round 9, answer 18)\n\n'
  'The owner: ' + OWNER + '\n\n' + READ + '\n\n'
  'Built over mockup v53 (`../timeline-v53-craft.html`) by the method of `../options-r9-ahead/`: `source/build.py` writes `phone.html` (v53 with `source/se.css` and `source/se.js`; '
  'the option set by the phone\'s hash, `.light` or `.dark` fixing the theme); `source/page.py` writes `index.html` and this file with the round 8 options pages\' stylesheet. '
  'Elements are found by their data attributes (`data-se` on the list items and the sheet, `data-ses` on a session\'s row, `data-seho` on a handover card, `data-sexp` and `data-sein` '
  'for B\'s cards, `data-segoto`, `data-sework` on the At-work-now row), not by their words.\n\n'
  '| Phone | Hash | What it shows |\n|---|---|---|\n'
  '| 0, v53 | `p=now.tl.proj`, `.work`, `.tag`; `p=now.needs.nyho`; `p=now.om.proj` | v53 as it is |\n'
  '| A (recommended) | `p=A.tl.proj.to=<item>`, `.work`, `.ho=p11`; `p=A.needs.nyho`; `p=A.om.proj...` | sessions as items, the session list, the reader |\n'
  '| B | `p=B.tl.proj.work.exp=p11` | the session list with handover cards inside |\n'
  '| Answer 18 | `p=A.tl.proj.ahead` | the filter button hidden on the plan ahead |\n\n'
  'Hash words: `p=now|A|B`; `tl`, `om` the project; `proj` open its page; `to=<item>` centre an item (`start:c0`, `start:c1`, `start:c2`, `ho:p10`, `ho:p11`; on the operating model also `start:m9`, `ho:p9`), '
  'opening its milestone and sprint first; `dy=<px>`; `work` open the At-work-now sheet; `exp=<p9|p10|p11>` B\'s card in it; `ho=<p9|p10|p11>` the handover in the reader; `tag` tap the centred row\'s session tag; '
  '`ahead` centre the Ahead divider; `needs`, `nyho` the Needs-you tab and its Start-the-next-session sheet; `home`.\n\n'
  '## In v53\n' + FOUND + '\n\n## Found in the records\n' + FOUND2 + '\n\n'
  '## The options\n' + HOW_A + '\n\n' + HOW_B + '\n\n'
  '## Recommended\n' + REC + '\n\n'
  '## For the next mockup layer\n'
  '- **The filter button hides on the plan ahead** (answer 18): `html.ah-mapon #v13band .fh-fbtn` hidden (kept in place, so nothing moves), taken out of the tab order, and any open filter panel closed as the map turns; back above the divider. In `source/se.css` and `source/se.js` (`seFilter`).\n'
  '- **The phase pill keeps the current phase** (answer 18): no change.\n'
  '- **Session names in the glossary\'s words:** v53\'s example names said “plan” for the spec (“Following the second plan through its checks”); here “Following the second spec through its reviews”, “The spec-number fix and stop card 4”, “Fixing the spec number, part 1”.\n'
  '- **The At-work-now row is drawn by v44\'s `snWork` over the first `.pp-work` it finds;** a second row (the quiet project\'s) must carry `data-sn` or its words are overwritten.\n\n'
  '## Your earlier rulings\n\n| Ruling | Its words | What the options do |\n|---|---|---|\n' + ''.join(mdrow(r) for r in RULINGS) + '\n'
  '## Where each fact comes from\n\n| On the phone | From |\n|---|---|\n' + ''.join(mdrow(r) for r in FACTS) + '\n'
  '## Records the sessions need\n' + ''.join('- ' + a + '\n' for a in ASKS))
open(os.path.join(D, 'README.md'), 'w', encoding='utf-8').write(readme)
print('ok')
