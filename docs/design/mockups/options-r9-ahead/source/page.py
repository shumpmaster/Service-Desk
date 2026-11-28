# Writes ../index.html and ../README.md: the plan as the project page's Ahead, below Now, options over v52 (round 9, answers 15
# and 16, decisions/questions/P-005-design-round-9.md). Run build.py first (it writes ../phone.html). Usage: python3 page.py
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

OWNER = ('“I’m torn on this slightly, generally speaking I feel like the plan shouldn’t be a completely separate tab. I feel like it should be the intersection of '
         'completed, in progress and future work.” (round 9, answer 15), and to the reading below: “Yeah that’s exactly what I mean” (answer 16; '
         'decisions/questions/P-005-design-round-9.md).')
READ = ('Read by the Chief of Staff as: a project’s page reads top down, oldest first, to Now; the plan is the rest of that page. It carries on past Now into Ahead: '
        'the rest of the current milestone, your next gate, each milestone to come in your order with what it delivers, done when, a rough finish (an expectation, never a deadline) '
        'and an outlook where something has happened, then the later phases and gates, Not milestones yet, and at the foot Change the order and Ask for something to become a milestone. '
        'The map carries on to the right past Now with v34’s dashed rings on a dotted line; the map card’s line says done, now and next. '
        'The Plan tab is drawn both ways for you to choose: removed, or a jump to Ahead.')
FOUND = ('v52 opens a project’s page on Now (stop card 5 at the pointer). The list does not quite end there: below Now come the steps planned after it in its sprint '
         '(examples), Design’s milestones not started, then the Build gate and Build’s nine milestones, standard steps with M7 to M10 among them, each “Not started · its checks '
         'aren’t written yet”, then Launch. Nothing marks where the past ends; no row says what a milestone delivers, when it is done or roughly when, nor is in your order; '
         'there is no Not milestones yet. The map follows by phase: past Design’s Build gate line it turns to v34’s planned rings for Build, whose names are hard to read '
         '(the white edge round each letter is drawn over it). The Plan tab is greyed on home and lit on a project’s page, where a tap does nothing.')
FOUND2 = ('Two faults found on the way, both v52’s. Since v44 the list reads newest first inside each sprint and in every phase but the current one (S-011’s planned step 2.2.2.13 at its top, '
          'Now in its middle; Build from 3.9 down), not oldest first as v26 drew it for your round 6, answer 8; so Now is not the end of the past. And going home from a project’s page, by the Desk tab '
          'or by Back, leaves home without its priority list (“2 things wait on you” instead of 3). Both are fixed in this layer only (see Fixes).')
HOW = ('Above Now nothing changes but the order, which reads oldest first again. What is in progress stays beside Now (in the timeline, Design’s two milestones under way: '
       'the design fits together, every unknown has a test); what has not started moves below the divider. The divider is a plain “Ahead” across the list. '
       'When it passes the fixed centre, the map card turns to what’s ahead: done so far as a solid line ending at Now (the one blue), then v34’s dotted line and dashed rings, '
       'the rest of M6 in the waiting colour, your next gate in blue, M7 to M10 in your order, the Launch gate and It’s live. Its window covers the stations whose rows are in '
       'the list’s window and moves with the scroll; the centre’s arrow points at the row’s station. Scrolling back above the divider brings back the branch map. '
       'Each milestone opens its decoded card; a gate opens v52’s own sheet; Change the order reorders Ahead and the map on the phone (not recorded). '
       'The map card’s line: “Design · spec stopped · next: the Build gate”, short form “Design · stopped · next: Build gate” below 380 points, never cut.')
REC = ('A, with the Plan tab removed. A answers the owner’s picture whole in one scroll: what’s done, Now, then what’s ahead in order, every milestone with its done when and '
       'roughly when on the row, as your M3A rulings set them; the map turns with it, so the timeline reads as one line from the past into the future. B is lighter and keeps Now '
       'nearer the foot, but it hides done when and the rough finish behind a tap on each line, which the M3A done-when ruling put on the row; with only three or four lines '
       'below Now it saves little. The tab: with the plan inside the page, a tab of its own is a second door to the same place, the page already opens on Now with Ahead a '
       'short scroll below, and the round button brings you back to Now. From home a jump to “your next gate” has to choose between projects with no record to rank them '
       '(no estimates), so it can only pick the last project you looked at. Removing it leaves Desk, Needs you and the round Now button.')

FIXES = [
  ('Home keeps its priority list on coming back from a project (Desk tab or Back).',
   'v41 names each waiting row’s event from its title. v52’s words layer renames the stop’s title (“S-011 failed three plan reviews …” to “… spec reviews …”) as the row is '
   'drawn, before v41 looks, so the row gets no event line, and v43’s list, which waits for every row’s line, is never drawn (home falls back to “2 things wait on you”). '
   'The fix names the renamed titles too (ah.js, “fix 1”). v48 had fixed the same fault for the widget’s row; v52 brought it back for the stop’s.'),
  ('The list reads oldest first again inside each phase and sprint.',
   'v26’s sort (option A, oldest first) ran once per drawing and marked itself done on the list’s first child. v44 put a new first child above it (the project’s one line), '
   'so the sort ran a second time and turned every level back. The fix marks each level as sorted on the level itself (ah.js, “fix 2”), so a second run changes nothing.'),
  ('The planned map’s names are legible.',
   'Not fixed in v52’s Build map, only in Ahead’s drawing: v52’s map text has a white edge drawn over its letters (paint order), which makes v34’s planned names faint. '
   'Ahead’s map draws the edge under the letters (ah.css).'),
]

FACTS = [
  ('Where the timeline stands; stop card 5 waits on you; its outlook (On plan, Process fault)', 'v46’s summary line and v51/v52’s cards (sum:tl), from status/P-005.toml and queue/P-005-stop-5.md, on the mockup’s clock'),
  ('The line “Design · spec stopped · next: the Build gate”', 'v46’s line (an example) with “next” from docs/projects/P-005.md §3 (the Build gate follows Design)'),
  ('The rest of M6: the spec writer revises, its fourth spec review, the spec frozen (2.2.2.11 to 13)', 'v52’s own planned rows, marked examples there and here'),
  ('Design’s milestones under way (2.3, 2.5) and not started (Design-6, -2, -4)', 'v52’s PLANS (the desk’s trace check)'),
  ('M6 to M10: names, done-when lines (quoted on each card), why lines (the card’s idea)', 'docs/projects/P-005.md §3'),
  ('Plain “what it delivers” and plain done-when lines', 'written in options-r9-plan from the same lines; the plan’s own words are on each card'),
  ('S-010 and S-011 each failed three spec reviews; M9 and M10 in a second spec', 'decisions/P-005/stop-4.md (answer 1), stop-5-notes.md'),
  ('M8’s reading accepted whole', 'decisions/questions/P-005-s011-m8-reading.md (PR #446)'),
  ('What needs what (M7 needs M6; M8 and M9 need M7; M10 needs M7 to M9)', 'docs/projects/P-005.md §3: D1 to D5'),
  ('Build gate: you approve the plan, with Build’s and Launch’s standard steps; Launch: It’s live', 'docs/projects/P-005.md §3; v52’s PLANS'),
  ('Not milestones yet (the timeline): W1 to W3, taken in by M9', 'intake/later-work.md; docs/projects/P-005.md §1'),
  ('No estimate for any P-005 or P-004 milestone', 'intake/estimates.jsonl: six lines, all Service-Desk P-001 (MD1 to M3C), 19 Oct'),
  ('No order recorded from the desk', 'docs/planning/ does not exist (the live desk’s workahead.js reads the order from there)'),
  ('The widget: Discovery, the brief failed, the readiness card waits on you; its remaining Discovery steps, owner time, “if not small, a plan of its own”', 'status/P-004.toml; queue/P-004-dor-fail-1.md; docs/PROJECT.md, “Later work: the home-screen widget (P-004)”'),
  ('M5, proposed, approved at its Design gate with two readings; what M5 leaves out', 'docs/PROJECT.md, “Its milestone, proposed”, “Data on the phone”, “What it does not cover”'),
  ('Model-Lab: 77 merged, nothing for you; no plan on the desk, its plans in its own records', 'v50’s line (from Model-Lab’s history); Model-Lab docs/projects/P-002.md; records request item 18'),
  ('Rough finishes on the example phone (3–7 days for M6 and so on)', 'EXAMPLE: no record; the arithmetic is the live desk’s (AC24: added up in the order from today)'),
]
RULINGS = [
  ('Round 9, answers 15 and 16', '“the intersection of completed, in progress and future work” · “Yeah that’s exactly what I mean”', 'A and B: the plan is the page’s Ahead and the map’s right-hand side; the tab drawn removed and as a jump.'),
  ('Round 9, answer 14', '“Project specific plans”', 'Both: each project’s own Ahead, on its own page.'),
  ('Round 6, answer 8 (v26) and round 7, answer 8', 'the list reads top down; a fixed centre, an arrow on the map to match', 'Both: oldest first again (fix 2), ending at Now; the centre’s arrow and wash reach Ahead’s rows and stations.'),
  ('Round 8, answer 6, item 6 (v34)', 'planned milestones on an empty phase’s map, as dashed rings', 'Both: Ahead’s map is that drawing, carried on from Now; no new shapes (the milestone and sprint shapes are on hold).'),
  ('Round 8, answers 31 and 32 (v46)', 'a one-line summary at the head of the map card', 'Both: it now says done, now and next; a short form below 380 points.'),
  ('P-001-m3a-finish and -date', '“Each milestone shows a range of dates, added up in your order from today, labelled an expectation, never a deadline.”', 'A on each row; B one tap in. “No estimate yet” where none is recorded; the example phone shows ranges.'),
  ('P-001-m3a-order', '“You order the milestones. Your Chief of Staff orders the work inside each one.”', 'Both: Change the order at the foot of Ahead, milestones only, one can’t move ahead of what it needs; M6, in progress, stays first.'),
  ('P-001-m3a-picks', 'Not milestones yet; tapping one files a question, which still needs your approval', 'Both: Not milestones yet at the end of Ahead; Ask for something to become a milestone at its foot.'),
  ('P-001-m3a-done-when', 'each milestone ahead with the Chief of Staff’s rough estimate and a rough finish; your order recorded from the desk; later work asked for as a milestone', 'A keeps all of it on the row. B folds it behind a line per phase.'),
  ('P-001-m3a-estimator', '“It estimates each milestone when it’s planned and again as work moves, and records each estimate with its date.”', 'Both: Ahead’s opening line and foot name the estimator.'),
  ('P-001-design-discovery, answer 2', '“… brings it back to the 5000 foot view”', 'Both: the line (done, now, next) and the map’s carry-on give it at a glance.'),
  ('Round 9, answers 8 to 13', 'the black box decoded; spec, spec review, the reviewer', 'Both: each milestone opens its decoded card; the glossary’s words; codes after the plain words, in grey.'),
]
ASKS = [
  'Rough estimates for the timeline’s and the widget’s milestones. intake/estimates.jsonl holds only the desk’s own six, of 19 October; until the Chief of Staff writes these, every row says “No estimate yet”. Not in the records request: the record exists, the lines don’t.',
  'Your order of each project’s milestones. The live desk reads it from docs/planning/, which does not exist; Ahead shows the plan’s own order. Not in the records request.',
  'A plain “what it delivers” line per milestone. None is on record; these are written by hand from the done-when lines. Close to items 12 and 21, which cover projects, sprints and steps but not milestones.',
  'What needs what, between milestones (for Change the order). Written here from the deliverables’ order (D1 to D5). Item 2 covers events, not milestones.',
  'A “not milestones yet” list per project. intake/later-work.md is the desk’s only one, and M9 takes it in. Not in the records request.',
  'The steps planned next inside the current milestone (the rest of M6). v52’s three are examples; no record says what the pipeline means to do after a stop’s answer. Partly item 1 (when a step is meant to begin) and item 2.',
  'Which of your gates comes next across projects, for the tab drawn as a jump from home: it needs the estimates above to rank them; until then it opens the last project you looked at. Not a record of its own.',
  'Already in the records request: when each milestone is meant to begin (item 1), the line’s words (item 17), and Model-Lab’s plan read from its own records (item 18).',
]

H_ = 'p='
OPTS0 = [ph('v52 as it is', 'The timeline’s page, on Now · light', 'Opens with stop card 5 at the pointer; the map is Design’s branch map, its Build gate line at the right.', H_ + 'now.tl.proj.light'),
         ph('v52 as it is', 'Below Now · light', 'What v52 lists below Now: the Build gate, then Build’s standard steps with M7 to M10 among them, each “Not started”. Scroll to see the map turn to Build’s faint rings.', H_ + 'now.tl.proj.below.light'),
         ph('v52 as it is', 'The Plan tab, tapped · light', 'Plan is lit on a project’s page; this phone tapped it, and nothing happened.', H_ + 'now.tl.proj.tap.light'),
         ph('v52 as it is', 'The timeline’s page · dark', 'The same, in dark.', H_ + 'now.tl.proj.dark'),
         ph('v52 as it is', 'Home, by the Desk tab', 'The fault: back on home, the priority list is gone and it says 2 things wait, not 3.', H_ + 'now.tl.proj.deskback.light')]
OPTSA = [ph('Option A', 'The timeline, across Now into Ahead · light', 'The divider at the centre: Design’s work under way above it, the rest of Design below. The map has turned to what’s ahead, its window on Now and M6.', H_ + 'A.tl.proj.ahead.light', True),
         ph('Option A', 'The timeline, further into Ahead · light', 'Build’s milestones in your order, each with done when, No estimate yet and its outlook where something happened; the map’s window on M8, the arrow on its ring.', H_ + 'A.tl.proj.to=M8.light', True),
         ph('Option A', 'The timeline, as it opens · light', 'On Now, as v52 opens it; the list now reads oldest first, so Now ends the past and Ahead is a short scroll below.', H_ + 'A.tl.proj.light', True),
         ph('Option A', 'The widget, across Now into Ahead · light', 'Discovery’s remaining steps from its short plan, then your Design gate in blue; the short map card turns too.', H_ + 'A.wd.proj.ahead.light', True),
         ph('Option A', 'The widget, further into Ahead · light', 'M5, proposed for your Design gate, under Build; the map’s window on M5.', H_ + 'A.wd.proj.to=M5.light', True),
         ph('Option A', 'Model-Lab, across Now into Ahead · light', 'No plan on record yet: why, what Ahead would show, and Ask for its plan to be shown here. The map ends at Now.', H_ + 'A.ml.proj.ahead.light', True),
         ph('Option A', 'The timeline · dark', 'The same, in dark.', H_ + 'A.tl.proj.ahead.dark', True),
         ph('Option A', 'The timeline · 360 wide', 'On the narrowest phone; the line in its short form.', H_ + 'A.tl.proj.to=M8.light', True, True),
         ph('Option A', 'M7’s card', 'Tap a milestone: what it delivers, done when (plain, then the plan’s words), roughly when, and the decoded card.', H_ + 'A.tl.proj.to=M7.ms=M7.light', True),
         ph('Option A', 'Change the order', 'Milestones only; one can’t move ahead of what it needs; M6 stays first. A move reorders Ahead and the map on this phone.', H_ + 'A.tl.proj.to=foot.order.light', True),
         ph('Option A', 'With rough finishes · EXAMPLE', 'How rows read once your Chief of Staff makes estimates. The ranges are examples: none is on record.', H_ + 'A.tl.proj.ex.to=M8.light', True)]
OPTSB = [ph('Option B', 'The timeline, across Now into Ahead · light', 'One line per phase ahead, your Build gate between them; Now stays near the foot of what you scroll.', H_ + 'B.tl.proj.ahead.light'),
         ph('Option B', 'The timeline, Build unfolded · light', 'Tap a line: it unfolds to A’s rows; the map’s window on M7.', H_ + 'B.tl.proj.unf=Build.to=M7.light'),
         ph('Option B', 'The widget · light', 'Discovery’s rest, your Design gate, Design, Build, Launch, each a line.', H_ + 'B.wd.proj.ahead.light'),
         ph('Option B', 'Model-Lab · light', 'As in A: no plan on record yet, with the ask.', H_ + 'B.ml.proj.ahead.light')]
OPTST = [ph('The tab, removed', 'On the timeline · light', 'Desk, Needs you and the round Now button. On a project’s page Desk is lit.', H_ + 'A.tl.proj.light', True),
         ph('The tab, removed', 'On home · light', 'The same bar on home; the counts as v52’s (3 on home, the badge and the tab).', H_ + 'A.light', True),
         ph('The tab, a jump to Ahead', 'On the timeline, tapped · light', 'Tap it on a project’s page: Ahead comes up under the map card, and the tab is lit while you are in Ahead.', H_ + 'A.tl.proj.tab=jump.tap.light'),
         ph('The tab, a jump to Ahead', 'From home, tapped · light', 'Tap it on home: it opens the last project you looked at (first the timeline) on your next gate.', H_ + 'A.home.tab=jump.tap.light')]
OPTSF = [ph('Fixed in this layer', 'Home, by the Desk tab', 'Back on home from the timeline by the Desk tab: the priority list, 3 things. Back does the same.', H_ + 'A.tl.proj.deskback.light')]

def sec(id_, title, intro, opts, rec=None):
    return ('<section class="item" id="' + id_ + '"><h2>' + E(title) + '</h2>' + ('<div class="meta">' + intro + '</div>' if intro else '') +
            ('<div class="why">Recommended: ' + E(rec) + '</div>' if rec else '') + '<div class="phones">' + ''.join(phone2(o) for o in opts) + '</div></section>')
def table(head, rows, srccol):
    return ('<div class="ytw"><table class="yt"><thead><tr>' + ''.join('<th>' + E(h) + '</th>' for h in head) + '</tr></thead><tbody>' +
            ''.join('<tr>' + ''.join('<td' + (' class="src"' if i == srccol else '') + '>' + E(c) + '</td>' for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>')
meta0 = '<span><b>In v52:</b> ' + E(FOUND) + '</span><span><b>Found:</b> ' + E(FOUND2) + '</span>'
body = ('<title>Ahead, below Now</title>\n' + CSS + '\n<main><div class="lede"><h1>The plan as the rest of the page: Ahead, below Now</h1>'
        '<blockquote>' + E(OWNER) + '</blockquote><p>' + E(READ) + '</p>'
        '<p>Live phones: scroll and tap inside them. Each opens on a project’s page at the place it names. The recommended ones have a blue edge. Nothing here is built, published or sent.</p>'
        '<nav class="toc"><a href="#now">0. As it is</a><a href="#a">A. Ahead below Now</a><a href="#b">B. Ahead folded</a><a href="#tab">The Plan tab</a><a href="#fix">Fixes</a>'
        '<a href="#rulings">Your earlier rulings</a><a href="#facts">Where each fact comes from</a><a href="#asks">Records it needs</a></nav></div>'
        + sec('now', '0. As it is: v52', meta0, OPTS0)
        + sec('a', 'A. Ahead as a section below Now', '<span><b>In A and B:</b> ' + E(HOW) + '</span><span><b>A:</b> under the divider, quieter rows (no glass, dashed rings): '
              'the rest of the current phase, starting with what M6 still needs; your next gate in blue; each phase ahead with its milestones in your order, each with what it delivers, '
              'done when, its state, “No estimate yet” and its outlook where something has happened; the standard steps folded to one line; the later gates; Not milestones yet; '
              'Change the order and Ask for something to become a milestone at the foot.</span>', OPTSA, REC)
        + sec('b', 'B. Ahead folded', '<span>Under the divider, one line per phase ahead (“Build · 4 milestones · after the Build gate”), your next gate as its own line in blue, '
              'Not milestones yet as a line, then the foot. Each line unfolds to A’s rows; the map turns and follows as in A.</span>', OPTSB)
        + sec('tab', 'The Plan tab, both ways', '<span>(1) Removed: the bar keeps Desk and Needs you, and the round Now button. (2) A jump: the tab stays, named Ahead; on a project’s page it '
              'brings Ahead up under the map card and is lit while you are in Ahead (Desk otherwise); on home it opens your next gate.</span>', OPTST,
              'removed: the plan is no longer a place of its own, and the page already opens on Now with Ahead a short scroll below.')
        + '<section class="item" id="fix"><h2>Fixes for the next layer</h2><div class="meta">' + ''.join('<span><b>' + E(a) + '</b> ' + E(b) + '</span>' for a, b in FIXES) +
          '<span>Both v52 faults are fixed only in this layer (source/ah.js), on the A and B phones; the 0 phones show v52 as it is. The next mockup layer should carry fixes 1 and 2.</span></div>'
          '<div class="phones">' + ''.join(phone2(o) for o in OPTSF) + '</div></section>'
        + '<section class="item" id="rulings"><h2>Your earlier rulings, and what each option does with them</h2>' + table(['Ruling', 'Its words', 'What the options do'], RULINGS, -1) + '</section>'
        + '<section class="item" id="facts"><h2>Where each fact comes from</h2><div class="meta"><span>All on the mockup’s clock, 14 November 2026, 11:25 am CT; nothing later is brought in. Anything no record says is marked example.</span></div>'
        + table(['On the phone', 'From'], FACTS, 1) + '</section>'
        + '<section class="item" id="asks"><h2>Records Ahead needs</h2><ul class="asks">' + ''.join('<li>' + E(a) + '</li>' for a in ASKS) + '</ul></section></main>\n')
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(body)

def mdrow(r): return '| ' + ' | '.join(x.replace('|', '/') for x in r) + ' |\n'
readme = ('# Options: the plan as the project page’s Ahead, below Now (round 9, answers 15 and 16)\n\n'
  'The owner: ' + OWNER + '\n\n' + READ + '\n\n'
  'Built over mockup v52 (`../timeline-v52-craft.html`) by the method of `../options-r9-plan/`: `source/build.py` writes `phone.html` (v52 with `source/ah.css` and `source/ah.js`; '
  'the option set by the phone\'s hash, `.light` or `.dark` fixing the theme); `source/page.py` writes `index.html` and this file with the round 8 options pages\' stylesheet. '
  'The content (each project\'s milestones, the facts\' sources, the decoded milestone cards, the order and ask sheets, “No estimate yet” and the example estimates) is the previous '
  'options page\'s, moved from a tab of its own into the page. Elements are found by their data attributes (`data-ah`, `data-ahk`, `data-ahms`, `data-ahgate`, `data-ahfold`, '
  '`data-ahstd`, `data-ahorder`, `data-ahask`; the tab by `data-tab`, a project by `data-sgp`), not by their words.\n\n'
  '| Phone | Hash | What it shows |\n|---|---|---|\n'
  '| 0, v52 | `p=now.tl.proj`, `.below`, `.tap`, `.deskback` | the page on Now, what v52 lists below it, the dead Plan tab, the Desk-tab fault |\n'
  '| A (recommended) | `p=A.<tl/wd/ml>.proj.ahead`, `.to=M8`, `.to=M5`; `.ms=M7`, `.order`, `.ask`, `.ex` | Ahead as a section below Now |\n'
  '| B | `p=B.<tl/wd/ml>.proj.ahead`, `.unf=Build`, `.unf=all` | Ahead folded, a line per phase |\n'
  '| The tab | `p=A.tl.proj` (removed, the default); `.tab=jump.tap`; `p=A.home.tab=jump.tap` | removed, or a jump to Ahead |\n\n'
  'Hash words: `p=now|A|B` the option; `tl`, `wd`, `ml` the project; `proj` open its page; `ahead` the divider at the fixed centre; `to=<key>` a row of Ahead at the centre '
  '(`M7`, `gate`, `foot`, `notyet`, `noplan`); `dy=<px>`; `unf=<phase>|all` (B); `tab=rm|jump`; `tap` tap the Plan tab; `home`; `deskback` go home by the Desk tab; `below` (0); '
  '`ms=<id>`, `order`, `ask` the sheets; `ex` example rough finishes.\n\n'
  '## In v52\n' + FOUND + '\n\n' + FOUND2 + '\n\n'
  '## In A and B\n' + HOW + '\n\n'
  '## Recommended\n' + REC + '\n\n'
  '## Fixes for the next layer\nBoth are in `source/ah.js` and switched on only with the A and B phones (the 0 phones show v52 as it is). The next mockup layer should carry 1 and 2.\n\n' +
  ''.join(str(i + 1) + '. **' + a + '** ' + b + '\n' for i, (a, b) in enumerate(FIXES)) + '\n'
  '## Your earlier rulings\n\n| Ruling | Its words | What the options do |\n|---|---|---|\n' + ''.join(mdrow(r) for r in RULINGS) + '\n'
  '## Where each fact comes from\n\n| On the phone | From |\n|---|---|\n' + ''.join(mdrow(r) for r in FACTS) + '\n'
  '## Records Ahead needs\n' + ''.join('- ' + a + '\n' for a in ASKS))
open(os.path.join(D, 'README.md'), 'w', encoding='utf-8').write(readme)
print('ok')
