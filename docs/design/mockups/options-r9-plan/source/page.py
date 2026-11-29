# Writes ../index.html and ../README.md: the Plan tab, each project's own plan, options over v52 (round 9, answer 14,
# decisions/questions/P-005-design-round-9.md). Run build.py first (it writes ../phone.html). Usage: python3 page.py
import os, html
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..')
_src = open(os.path.join(H, '../../options-r8/source/pages.py'), encoding='utf-8').read()
_ns = {'__file__': os.path.join(H, '../../options-r8/source/pages.py')}; exec(_src[:_src.index('def item(')], _ns)
CSS = _ns['CSS'].replace('</style>', '.phone.w360 { max-width:362px; } .phone.w360 iframe { width:360px; }\n'
                         '.yt { border-collapse:collapse; font-size:14px; max-width:120ch; } .yt th, .yt td { text-align:left; vertical-align:top; padding:6px 10px 6px 0; border-bottom:1px solid var(--separator); }\n'
                         '.yt th { font-weight:600; } .yt td.src { color:var(--text-2); font-size:13px; } .ytw { overflow-x:auto; max-width:100%; }\n'
                         '.item ul.asks { margin:0; padding-left:20px; font-size:15px; max-width:80ch; display:flex; flex-direction:column; gap:6px; }\n</style>'); phone = _ns['phone']
E = html.escape
def ph(tag, h, p, hash, rec=False, w360=False): return dict(tag=tag, h=h, p=E(p), hash=hash, rec=rec, w360=w360)
def phone2(o):
    s = phone(o)
    return s.replace('<div class="phone">', '<div class="phone w360">') if o['w360'] else s

OWNER = ('“Project specific plans” (round 9, answer 14, decisions/questions/P-005-design-round-9.md), answering: '
         '“should Plan be one page across all your projects, or each project’s own plan page?”')
READ = ('Read by the Chief of Staff as: the Plan tab shows each project’s own plan, not one page across projects. The job, from the screens audit '
        '(docs/design/audit-2026-11-27-v46-screens.md, screen 4): “What is coming, in what order, and roughly when?” Here the tab as it is first, then three ways to draw it, '
        'each for the timeline (P-005, planned, in Design), the widget (P-004, a short plan) and Model-Lab (no plan on the desk).')
FOUND = ('On home the Plan tab is greyed out and does nothing. On a project’s page it is lit, as if the project’s page were the plan, and a tap does nothing. '
         'The live desk has a Plan tab of its own (Work ahead, spec S-001 AC24 and AC86; src/public/lib/workahead.js): one page across projects, '
         'milestones in the owner’s order, “Rough finish from today … an expectation, never a deadline”, “Change the order”, “Not milestones yet”. '
         'Its words are reused here where they still fit.')
HOW = ('How the tab works in every option: Plan opens the plan of the project you are in; from home, the last one you looked at, first the timeline. '
       'The project’s name under the title switches project. While Plan is open the tab is lit; on a project’s page Desk is lit, not Plan. '
       'Desk and Needs you leave it, as they leave each other. Every milestone opens its decoded card (what it delivers, done when in plain words and in the plan’s own words, '
       'roughly when, then the card map’s parts: the idea, established / not yet, next, heading, outlook). A gate opens v52’s own gate sheet. '
       'The milestone ring and the gate line keep v52’s shapes; colour is the soft status colours, the one blue (your next gate, the selected phase, Now) and the ground.')
REC = ('A. It answers the tab’s question in the order asked: where it stands, then what is coming in order, each with done when and roughly when, '
       'your next gate marked, then Not milestones yet and Change the order, as your rulings of 18 and 19 October set them. '
       'The story B leads with is already one tap away in About this project (the same decoded card), so on Plan it repeats it and pushes the order below the first screen at 393. '
       'C’s strip is the clearest picture of the four phases, but it repeats the map card, only one phase’s list shows at a time, and at 360 the Build stations touch; '
       'a strip of the phases could still be added on top of A later.')

FACTS = [
  ('Where the timeline stands, its outlook (On plan, Process fault) and its line', 'v46’s summary line and v51/v52’s About-this-project card (sum:tl), from status/P-005.toml and the stop cards, on the mockup’s clock'),
  ('Stop card 5 waits on you', 'queue/P-005-stop-5.md; v52’s NEEDS'),
  ('Discovery passed 13 Nov; Design gate: proceed, 13 Nov, 10:10 am, after one hold', 'decisions/P-005/dor-2.md (hold), dor-3.md (proceed); v52’s KG'),
  ('M6 to M10: names, done-when lines (quoted on each card), why lines (the card’s idea)', 'docs/projects/P-005.md §3'),
  ('Plain “what it delivers” and plain done-when lines', 'written here from the same lines; the plan’s own words are on each card'),
  ('M6 in progress; Design-1 reached; standard steps and their names', 'v52’s PLANS (the desk’s trace check), OPERATING_MODEL.md §4 via v52'),
  ('S-010 and S-011 each failed three spec reviews, on files and wording', 'decisions/P-005/stop-4.md, stop-5-notes.md'),
  ('E1 and E2 not run', 'docs/projects/P-005.md §7; v52’s sum:tl card'),
  ('M9 and M10 moved to a second spec', 'decisions/P-005/stop-4.md, answer 1'),
  ('M8’s reading accepted whole', 'decisions/questions/P-005-s011-m8-reading.md (PR #446)'),
  ('What needs what (M7 needs M6; M8 and M9 need M7; M10 needs M7 to M9)', 'docs/projects/P-005.md §3: D1 settled by M6; D2 needs D1; D3 and D4 need D2; D5 needs D2 to D4'),
  ('Build gate: you approve the plan, with Build’s and Launch’s standard lines', 'docs/projects/P-005.md §3 (Design-6’s why; “written before the Build gate, ruled with it”)'),
  ('Launch: It’s live; Launch’s other steps written before the Build gate', 'docs/projects/P-005.md §3; v52’s PLANS'),
  ('Not milestones yet (the timeline): none on record; W1 to W3 taken in by M9', 'intake/later-work.md; docs/projects/P-005.md §1 (answer 11)'),
  ('No estimate for any P-005 or P-004 milestone', 'intake/estimates.jsonl: six lines, all Service-Desk P-001 (MD1 to M3C), 19 Oct'),
  ('No order recorded from the desk', 'docs/planning/ does not exist (workahead.js reads the order from there)'),
  ('The widget: Discovery, its brief failed its readiness check on 4 Nov, the card waits on you; outlook Can’t say yet', 'status/P-004.toml; queue/P-004-dor-fail-1.md; v52’s sum:wd'),
  ('The widget’s Discovery steps, its owner time (about 15 + 15 minutes, a minute per update), “if not small, a plan of its own”', 'docs/PROJECT.md, “Later work: the home-screen widget (P-004)”, “Its Discovery, scaled to its size” and “Owners and limits”'),
  ('M5: name, done-when line, proposed, approved at its Design gate; the two readings at that gate', 'docs/PROJECT.md, “Its milestone, proposed”, “Data on the phone”, “Owners and limits”'),
  ('Left out of M5: other sizes, the lock screen, answering from the widget', 'docs/PROJECT.md, “What it does not cover”'),
  ('Model-Lab: no plan on the desk; its plans in its own records (P-002)', 'Model-Lab docs/projects/P-002.md; Model-Lab status/ (README only); records request item 18; v50’s “No plan yet”'),
  ('Rough finishes on the ex phone (3–7 days for M6 and so on)', 'EXAMPLE: no record; the arithmetic is the live desk’s (AC24: added up in the order from today)'),
]
RULINGS = [
  ('P-001-m3a-date', '“Keep in mind the timing element isn’t really due to any timing constraints. I set it because I want to know rough estimates of duration so I can set my expectations.”',
   'All keep: no date you set, no “late”; a rough finish only, from estimates.'),
  ('P-001-m3a-finish', '“A. Show rough finish”: “Each milestone shows a range of dates, added up in your order from today, labelled an expectation, never a deadline.”',
   'All keep the place and the label (“Rough finish from today, 14 Nov · an expectation, never a deadline”). With no estimate on record each row says “No estimate yet”; the ex phone shows the range, marked example.'),
  ('P-001-m3a-order', '“A. Milestones only”: “You order the milestones. Your Chief of Staff orders the work inside each one.”',
   'All keep: Change the order lists the project’s own milestones only; a milestone can’t move ahead of one it needs.'),
  ('P-001-m3a-picks', '“A. Show them”: “They sit under “Not milestones yet”. Tapping one files a question to add it as a milestone, which still needs your approval.”',
   'All keep, per project. The only list on record is the desk’s (W1 to W3), which M9 takes in.'),
  ('P-001-m3a-done-when', 'M3A “done when the desk shows each milestone ahead with the Chief of Staff’s rough estimate and a rough finish, the owner’s chosen order of them is recorded from the desk …, and later work that is not a milestone yet can be asked for from the desk as a milestone”',
   'A and C keep it on the row. B keeps the estimate on the row but moves done when one tap in.'),
  ('P-001-m3a-estimator', '“A. Chief of Staff”: “It estimates each milestone when it’s planned and again as work moves, and records each estimate with its date.”',
   'All keep: the estimate is named as your Chief of Staff’s, and the card says when one is made.'),
  ('P-001-spend-and-planning, question 2', '“A: the desk shows the work ahead across projects; the owner’s order and timing choices are recorded, and the Chief of Staff carries them out”',
   'All set aside “across projects”, by your answer 14; recording the order and the Chief of Staff carrying it out are kept.'),
  ('P-001-usage-and-context', '“It’s important for me to see timelines and context windows to be able to drive things”',
   'All show the timeline ahead; C draws it as a picture. Context windows stay with the sessions screen (audit screen 5).'),
  ('P-001-design-discovery, answer 2', '“Design phase right now - we need to establish KPIs, create visualizations, and trial their update cadence - once this is done you’ll be able to view progress across the project … brings it back to the 5000 foot view”',
   'B keeps it most fully (the plan in brief first). A keeps it as the stands line, each phase’s one line and the next gate; C as the strip.'),
  ('Round 9, answers 8 to 13', '“open the black box that is all of my AI subagents … what we are actually moving towards delivering - the concept, idea, strategy, mechanics”',
   'All: each milestone opens its decoded card in the card map’s parts and words (spec, spec review, the reviewer); plain words first, codes after in grey; no outlook on short rows except where something has happened (M6, and M9 and M10’s second spec).'),
  ('Round 7, answer 8 (via v26)', 'the list reads top down', 'All: what is now first, then later.'),
  ('On hold', 'the milestone and sprint shapes', 'All keep the ring and the gate line as they are.'),
]
ASKS = [
  'Rough estimates for the timeline’s and the widget’s milestones: intake/estimates.jsonl holds only the desk’s six, of 19 October. Until the Chief of Staff writes them, every row reads “No estimate yet”.',
  'The owner’s order per project: the live desk reads it from docs/planning/, which does not exist. Today the order shown is the plan’s own.',
  'A plain “what it delivers” line per milestone: none is on record; the ones here are written by hand from the done-when lines (with records request items 12 and 21).',
  'What needs what, between milestones: written here from the deliverables’ order (D1 to D5); no record links milestones directly.',
  'A “not milestones yet” list per project: intake/later-work.md is the desk’s only list, and M9 takes it in.',
  'Each project’s plan read from its own repository (records request item 18): Model-Lab’s plans are in its own records (P-002), so Plan says “No plan yet”.',
  'When each milestone began or is meant to begin (records request item 1), for “roughly when” to say more than a range.',
  'Found in passing, a v52 fault not of this layer: going back to home with the Desk tab from a project’s page (not Back) leaves home without its priority list (the pr-wrap block is missing; the same in v52 itself).',
]

H_ = 'p='
OPTS0 = [ph('v52 as it is', 'Home · light', 'The Plan tab, in the middle of the bar, is greyed out: a tap does nothing.', H_ + 'now.light'),
         ph('v52 as it is', 'The timeline’s page · light', 'Opens on the timeline’s page with Plan lit; tap Plan: nothing happens.', H_ + 'now.tl.proj.light'),
         ph('v52 as it is', 'Home · dark', 'The same, in dark.', H_ + 'now.dark'),
         ph('v52 as it is', 'The timeline’s page · dark', 'The same, in dark.', H_ + 'now.tl.proj.dark')]
OPTSA = [ph('Option A', 'The timeline · light', 'Where it stands, then Design now (M6), your next gate (Build), Build (M7 to M10), Launch; Not milestones yet; Change the order.', H_ + 'A.tl.open.light', True),
         ph('Option A', 'The widget · light', 'Discovery now, with its steps from the short plan; its Design gate yours next; M5 proposed under Build.', H_ + 'A.wd.open.light', True),
         ph('Option A', 'Model-Lab · light', 'No plan yet: why, what would show here once a plan is on record, and an ask.', H_ + 'A.ml.open.light', True),
         ph('Option A', 'The timeline · dark', 'The same, in dark.', H_ + 'A.tl.open.dark', True),
         ph('Option A', 'The timeline · 360 wide', 'The same, on the narrowest phone.', H_ + 'A.tl.open.light', True, True),
         ph('Option A', 'M6’s card', 'Tap a milestone: what it delivers, done when (plain, then the plan’s words), roughly when, and the decoded card.', H_ + 'A.tl.open.ms=M6.light', True),
         ph('Option A', 'Change the order', 'Milestones only; one can’t move ahead of what it needs. Record plan sends nothing in the mockup.', H_ + 'A.tl.open.order.light', True),
         ph('Option A', 'With rough finishes · EXAMPLE', 'How rows read once your Chief of Staff makes estimates. The ranges are examples: none is on record.', H_ + 'A.tl.open.ex.light', True)]
OPTSB = [ph('Option B', 'The timeline · light', 'The plan in brief first (the idea, established / not yet, next, heading, outlook), then a shorter list: done when one tap in.', H_ + 'B.tl.open.light'),
         ph('Option B', 'The widget · light', 'Its card in brief, then the shorter list.', H_ + 'B.wd.open.light'),
         ph('Option B', 'Model-Lab · light', 'Its card (Can’t say yet), then No plan yet.', H_ + 'B.ml.open.light')]
OPTSC = [ph('Option C', 'The timeline · light', 'The four phases as a strip, milestones as stations, your next gate in blue; the current phase’s list under it. Tap a phase’s name to list it.', H_ + 'C.tl.open.light'),
         ph('Option C', 'The widget · light', 'The strip with M5 under Build; Discovery’s steps listed.', H_ + 'C.wd.open.light'),
         ph('Option C', 'Model-Lab · light', 'No strip: no plan yet.', H_ + 'C.ml.open.light'),
         ph('Option C', 'The timeline · 360 wide', 'The strip on the narrowest phone.', H_ + 'C.tl.open.light', False, True)]

def sec(id_, title, intro, opts, rec=None):
    return ('<section class="item" id="' + id_ + '"><h2>' + E(title) + '</h2>' + ('<div class="meta">' + intro + '</div>' if intro else '') +
            ('<div class="why">Recommended: ' + E(rec) + '</div>' if rec else '') + '<div class="phones">' + ''.join(phone2(o) for o in opts) + '</div></section>')
def table(head, rows, srccol):
    return ('<div class="ytw"><table class="yt"><thead><tr>' + ''.join('<th>' + E(h) + '</th>' for h in head) + '</tr></thead><tbody>' +
            ''.join('<tr>' + ''.join('<td' + (' class="src"' if i == srccol else '') + '>' + E(c) + '</td>' for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>')
meta0 = '<span><b>In v52:</b> ' + E(FOUND) + '</span><span><b>In every option:</b> ' + E(HOW) + '</span>'
body = ('<title>The Plan tab</title>\n' + CSS + '\n<main><div class="lede"><h1>The Plan tab: each project’s own plan</h1>'
        '<blockquote>' + E(OWNER) + '</blockquote><p>' + E(READ) + '</p>'
        '<p>Live phones: scroll and tap inside them. Each opens on the Plan tab or the sheet it names. The recommended ones have a blue edge. Nothing here is built, published or sent.</p>'
        '<nav class="toc"><a href="#now">0. As it is</a><a href="#a">A. What’s ahead, as a list</a><a href="#b">B. The plan as a story first</a><a href="#c">C. A phase strip</a>'
        '<a href="#rulings">Your earlier rulings</a><a href="#facts">Where each fact comes from</a><a href="#asks">Records it needs</a></nav></div>'
        + sec('now', '0. As it is: v52', meta0, OPTS0)
        + sec('a', 'A. What’s ahead, as a list', '<span>Where it stands in one line with its outlook and what waits on you now; then each phase ahead, top down, its milestones in order as short cards: '
              'what it delivers, done when, roughly when (and who estimates), its state; the standard steps folded to one line; each gate between the phases, your next one in blue; '
              'Not milestones yet with an ask; Change the order; Show on timeline.</span>', OPTSA, REC)
        + sec('b', 'B. The plan as a story first', '<span>The project’s decoded card on top (the idea, established / not yet, next, heading, outlook), then A’s list, shorter: '
              'own milestones only, done when one tap in, no standard steps.</span>', OPTSB)
        + sec('c', 'C. A phase strip', '<span>The four phases left to right, milestones as numbered stations on each, gates as short bars, the current phase lit and your next gate in blue; '
              'under it, one phase’s list as in A (the current one first; tap a phase’s name for another).</span>', OPTSC)
        + '<section class="item" id="rulings"><h2>Your earlier rulings, and what each option does with them</h2>' + table(['Ruling', 'Its words', 'What the options do'], RULINGS, -1) + '</section>'
        + '<section class="item" id="facts"><h2>Where each fact comes from</h2><div class="meta"><span>All on the mockup’s clock, 14 November 2026, 11:25 am CT; nothing later is brought in. Anything no record says is marked example.</span></div>'
        + table(['On the phone', 'From'], FACTS, 1) + '</section>'
        + '<section class="item" id="asks"><h2>Records the Plan tab needs that don’t exist</h2><ul class="asks">' + ''.join('<li>' + E(a) + '</li>' for a in ASKS) + '</ul></section></main>\n')
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(body)

def mdrow(r): return '| ' + ' | '.join(x.replace('|', '/') for x in r) + ' |\n'
readme = ('# Options: the Plan tab, each project’s own plan (round 9, answer 14)\n\n'
  'The owner: ' + OWNER + '\n\n' + READ + '\n\n'
  'Built over mockup v52 (`../timeline-v52-craft.html`). `source/build.py` writes `phone.html` (v52 with `source/pl.css` and `source/pl.js`; the option set by the phone\'s hash, `.light` or `.dark` fixing the theme); '
  '`source/page.py` writes `index.html` and this file with the round 8 options pages\' stylesheet. Elements are found by their data attributes (`data-pl`, `data-plms`, `data-plgate`, `data-plpick`, `data-plorder`, `data-plask`, `data-plphase`, `data-plstd`; the tab by `data-tab`, a project by `data-sgp`), not by their words.\n\n'
  '| Phone | Hash | What it shows |\n|---|---|---|\n'
  '| v52 | `p=now.light`, `p=now.tl.proj.light`, `.dark` | home with Plan greyed out; the timeline\'s page with Plan lit, a tap doing nothing |\n'
  '| A (recommended) | `p=A.tl.open`, `A.wd.open`, `A.ml.open`; `.ms=M6`, `.order`, `.ask`, `.pick`, `.ex` | what\'s ahead as a list |\n'
  '| B | `p=B.tl.open`, `B.wd.open`, `B.ml.open` | the plan in brief, then a shorter list |\n'
  '| C | `p=C.tl.open`, `C.wd.open`, `C.ml.open` | a phase strip, one phase\'s list under it |\n\n'
  'Hash words: `p=now|A|B|C` the option; `tl`, `wd`, `ml`, `om`, `pf` the project; `proj` open its page first; `open` open the Plan tab; `ms=<id>` a milestone\'s card; `gate=Build_gate` a gate; `order`, `ask`, `pick` those sheets; `ex` example rough finishes.\n\n'
  '## In v52\n' + FOUND + '\n\n## In every option\n' + HOW + '\n\n## Recommended\n' + REC + '\n\n'
  '## Your earlier rulings\n\n| Ruling | Its words | What the options do |\n|---|---|---|\n' + ''.join(mdrow(r) for r in RULINGS) + '\n'
  '## Where each fact comes from\n\n| On the phone | From |\n|---|---|\n' + ''.join(mdrow(r) for r in FACTS) + '\n'
  '## Records the Plan tab needs that don\'t exist\n' + ''.join('- ' + a + '\n' for a in ASKS))
open(os.path.join(D, 'README.md'), 'w', encoding='utf-8').write(readme)
print('ok', len(body))
