# Writes ../index.html and ../README.md: what your answer yields, options over v50 (round 9, answer 7,
# decisions/questions/P-005-design-round-9.md). Run build.py first (it writes ../phone.html). Usage: python3 page.py
import os, html
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..')
_src = open(os.path.join(H, '../../options-r8/source/pages.py'), encoding='utf-8').read()
_ns = {'__file__': os.path.join(H, '../../options-r8/source/pages.py')}; exec(_src[:_src.index('def item(')], _ns)
CSS = _ns['CSS'].replace('</style>', '.phone.w360 { max-width:362px; } .phone.w360 iframe { width:360px; }\n'
                         '.yt { border-collapse:collapse; font-size:14px; max-width:110ch; } .yt th, .yt td { text-align:left; vertical-align:top; padding:6px 10px 6px 0; border-bottom:1px solid var(--separator); }\n'
                         '.yt th { font-weight:600; } .yt td.src { color:var(--text-2); font-size:13px; } .ytw { overflow-x:auto; max-width:100%; }\n</style>'); phone = _ns['phone']
E = html.escape
def ph(tag, h, p, hash, rec=False, w360=False): return dict(tag=tag, h=h, p=E(p), hash=hash, rec=rec, w360=w360)
def phone2(o):
    s = phone(o)
    return s.replace('<div class="phone">', '<div class="phone w360">') if o['w360'] else s

OWNER = ('“Before we move forward, can you take a look at the descriptions here. I don’t exactly know how to describe it, but the commentary, implications etc.... '
         'don’t really read how I want them to. What I want is the broader implications of the steps within the projects.. On the first one, yes technically it holds up '
         'the design phase but that much is obvious if I don’t approve the gate. What it doesn’t really show or say is what approving it really yields?” '
         '(round 9, answer 7, decisions/questions/P-005-design-round-9.md)')
READ = ('Read by the Chief of Staff as: each row’s why line says only what waiting holds up, which is obvious. It should say what your answer brings about, '
        'for the project and the bigger picture. Here the rows as they are first, then three ways to say it.')
FOUND = ('each row’s why line is “Holds up the Design phase · the case and the Critic say proceed · waiting 1 h 12 min”, '
         '“Holds up the Discovery phase · waiting 9 days” and “Holds up 3 milestones: the records, one timeline, what needs you first · waiting 1 h 43 min”. '
         'The same words show on the Needs-you tab (its rows are home’s) and the wait sheet. What a choice brings is said only on the sheets, one line under each choice, '
         'and for the gate in its ask.')
TOUCH = ('R8 answers 24 and 26: home is a priority list of your actions. R8 answer 28: plain words first, codes after in grey. '
         'R9 answer 5: the gate row carries the four choices as buttons, as v45 sized them; Kill is marked “Can’t be undone”. '
         'The design pack’s checklist 5: no made-up figures. Each project’s own line (“One timeline of everything the AI team does, on your phone”) is already an example on rows 2 and 3.')
REC = ('A. You asked one thing: what saying yes brings. A answers it in one sentence where the old line was, in the row’s own place, and keeps the “holds up” '
       'fact and the wait under it in grey for anyone who wants it. Rows grow by one or two lines and still fit at 360. '
       'B answers more than was asked and makes the gate row the longest thing on home; each choice’s outcome is already on the sheet a tap away, and A puts the same words there. '
       'C’s Toward line repeats the project’s own line on rows 2 and 3, and two labelled blocks per row read as a form, not a sentence.')
REAL = ('Every yield sentence is drawn from the records (table below); none is an example. The gate row itself stays v49’s example: the Design gate as it stood on 13 November, '
        'before you said proceed (decisions/P-005/dor-3.md). In the real records proceeding did start Design: the spec S-010 followed, then S-011, whose stop is row 3.')

YIELDS = [
  ('1 · Design gate, case 2', 'Proceed (A, on home)', 'Proceed starts Design: the records are tested to show they can carry the timeline (M6), and its plan comes back to you at the Build gate.',
   'docs/gates/P-005/design-gate-2-case.md §1 (“Proceeding starts Design”), §4 (Design tests the records, M6, and ends with a reviewed plan); queue/P-005-dor-3.md (proceed: the project moves into Design); docs/projects/P-005.md Design-6 (built only from a plan you approve at the Build gate)'),
  ('', 'Proceed (sheet, A)', 'Design starts: what you will see and do on the timeline is pinned down, the records are tested (M6), and a plan comes back to you at the Build gate. No new spend.',
   'the same; Design-1 (scenarios of what you see and do); case §6 ($0 a month new)'),
  ('', 'Hold', 'Nothing moves. The case is written again, the Critic reads it again, and it comes back to you.', 'queue/P-005-dor-3.md (hold); v49’s own sheet words'),
  ('', 'Recycle', 'Back into Discovery for another round, with your reason; the brief is revised and checked again.', 'queue/P-005-dor-3.md (recycle: a dor-fail card for the Chief of Staff to revise the project document)'),
  ('', 'Kill', 'The timeline work closes and leaves the desk. Can’t be undone.', 'queue/P-005-dor-3.md (kill: the project is closed); v49’s sheet; R9 answer 5'),
  ('', 'What this unlocks / Toward (C)', 'Design: the records tested (M6), and a plan for the timeline to approve at the Build gate. / Every step of the AI team’s work on one timeline, with what needs you first, so you see it and clear it sooner.',
   'case §4; docs/projects/P-005.md §2, Strategy (“the owner sees and clears what waits on them sooner (V7), none of it goes unseen (V8)”)'),
  ('2 · the widget’s readiness card', 'Resubmit (A, on home)', 'Resubmit, and the brief is checked again: if it passes, the widget’s plan comes to you at its Design gate.',
   'queue/P-004-dor-fail-1.md (resubmit: back to the readiness check); docs/PROJECT.md, “Later work: the home-screen widget (P-004)” (the owner approves its plan, with M5, at P-004’s Design gate)'),
  ('', 'Resubmit (sheet, A)', 'It is fixed and checked again; once it passes, the widget’s plan, what waits on you shown on your home screen (M5), comes to you at its Design gate.', 'the same; M5’s line in docs/PROJECT.md'),
  ('', 'Stop', 'The widget project closes: no widget on your home screen.', 'queue/P-004-dor-fail-1.md (stop: closed; a Proxy line is refused)'),
  ('', 'What this unlocks / Toward (C)', 'Its readiness check again, then the widget’s plan at its Design gate. / What waits on you, at a glance on your iPhone’s home screen.',
   'the same; docs/PROJECT.md P-004 “Why”, the owner’s words “See what’s waiting at a glance”'),
  ('3 · stop card 5, spec S-011', 'Start a fresh plan, criteria-wrong (A, on home)', 'Start a fresh plan: a new spec for the records, one timeline and what needs you first, with your answers in and three new checks; not counted against the project.',
   'queue/P-005-stop-5.md (criteria-wrong: a new spec, rounds reset, not a strike); decisions/P-005/stop-5.md (“The owner’s rulings the new spec takes”); docs/projects/P-005.md M6 to M8'),
  ('', 'Start a fresh plan (sheet, A)', 'A new spec for the records, one timeline and what needs you first takes in your answers and gets three new checks, not counted against the project.', 'the same'),
  ('', 'The same, counted against it (re-specify)', 'A strike. What a strike costs is not recorded.', 'queue/P-005-stop-5.md; v50’s own words'),
  ('', 'One more check (confirm)', 'Offered once; it is expected to find the same faults.', 'queue/P-005-stop-5.md; decisions/P-005/stop-5-notes.md'),
  ('', 'Close it (re-scope, drop)', 'The timeline work closes (as it stands, to be redefined, for re-scope).', 'queue/P-005-stop-5.md (closed); v50’s KS words “Closes the timeline work”'),
  ('', 'What this unlocks / Toward (C)', 'A new plan for the records, one timeline and what needs you first, with three new checks. / What needs you comes first, reaches your phone and is one tap from done.',
   'the same; M8’s why in docs/projects/P-005.md'),
]
ASKS = ('For the records request: (1) no record carries what an answer brings, in the project’s terms: a card’s Options give the mechanics '
        '(“a new spec id is allocated and the project moves into Design”), and the yield sentences here were written by hand from the gate case’s plan for the next phase and the milestone lines. '
        'For the desk to show them, each card needs a short “what it brings” per option, or the desk must draw it from the case (§4) and the milestones a phase or spec serves. '
        '(2) Why the widget’s brief failed (reviews/P-004/_critic-dor.md) is on its item branch, not on main, so A cannot yet say what resubmitting fixes. '
        '(3) The stop card names the milestones it holds (M6, M7, M8) but not the gate the next plan goes to; “the Build gate” is from the plan’s Design-6 line.')

H_ = 'y='
OPTS0 = [ph('v50 as it is', 'Home’s priority list · light', 'The three rows, each why line saying what it holds up and how long it has waited. Scroll for row 3.', H_ + 'now.list.light'),
         ph('v50 as it is', 'The same · dark', 'The same, in dark.', H_ + 'now.list.dark')]
OPTSA = [ph('Option A', 'Home’s priority list · light', 'Each why line becomes one sentence of what the main choice brings; what it holds up and the wait move under it, in grey.', H_ + 'A.list.light', True),
         ph('Option A', 'The same · dark', 'The same, in dark.', H_ + 'A.list.dark', True),
         ph('Option A', 'The same · 360 wide', 'The same, on the narrowest phone.', H_ + 'A.list.light', True, True),
         ph('Option A', 'The gate sheet', 'Read the case and rule: Proceed says what it brings, in the row’s words, a little longer..', H_ + 'A.gate.light', True),
         ph('Option A', 'Stop card 5’s sheet', 'Start a fresh plan says what it brings; the other choices as v50 has them.', H_ + 'A.stop.light', True),
         ph('Option A', 'The widget’s card', 'Send the brief back to be fixed says what it brings.', H_ + 'A.wd.light', True),
         ph('Option A', 'The wait sheet', 'The timeline’s wait sheet: the same sentence, the hold and the wait in grey.', H_ + 'A.wait.light', True),
         ph('Option A', 'The Needs-you tab', 'Its rows are home’s, with the same sentences.', H_ + 'A.needs.light', True)]
OPTSB = [ph('Option B', 'Home’s priority list · light', 'Under the gate’s four buttons, one line per choice; on rows 2 and 3, the choices with their outcomes where the why line was.', H_ + 'B.list.light'),
         ph('Option B', 'The same · 360 wide', 'The same, on the narrowest phone.', H_ + 'B.list.light', False, True),
         ph('Option B', 'Stop card 5’s sheet', 'Each choice’s line in the same words as home.', H_ + 'B.stop.light'),
         ph('Option B', 'The gate sheet', 'Each choice’s line in the same words as home.', H_ + 'B.gate.light')]
OPTSC = [ph('Option C', 'Home’s priority list · light', 'Two labelled lines per row: What this unlocks, and Toward, the goal it moves forward.', H_ + 'C.list.light'),
         ph('Option C', 'The same · 360 wide', 'The same, on the narrowest phone.', H_ + 'C.list.light', False, True),
         ph('Option C', 'Stop card 5’s sheet', 'The same two lines in a block above Your answer.', H_ + 'C.stop.light')]

def sec(id_, title, intro, opts, rec=None):
    return ('<section class="item" id="' + id_ + '"><h2>' + E(title) + '</h2>' + ('<div class="meta">' + intro + '</div>' if intro else '') +
            ('<div class="why">Recommended: ' + E(rec) + '</div>' if rec else '') + '<div class="phones">' + ''.join(phone2(o) for o in opts) + '</div></section>')
table = ('<div class="ytw"><table class="yt"><thead><tr><th>Row</th><th>Choice</th><th>What it brings, as written</th><th>From the records</th></tr></thead><tbody>' +
         ''.join('<tr><td>' + E(a) + '</td><td>' + E(b) + '</td><td>' + E(c) + '</td><td class="src">' + E(d) + '</td></tr>' for a, b, c, d in YIELDS) + '</tbody></table></div>')
meta0 = ('<span><b>In v50:</b> ' + E(FOUND) + '</span><span><b>Touches:</b> ' + E(TOUCH) + '</span><span><b>The records:</b> ' + E(REAL) + '</span>')
body = ('<title>What your answer yields</title>\n' + CSS + '\n<main><div class="lede"><h1>What your answer yields: the priority rows</h1>'
        '<blockquote>' + E(OWNER) + '</blockquote><p>' + E(READ) + '</p>'
        '<p>Live phones: scroll and tap inside them. Each one opens on home’s list or on the sheet it names. The recommended ones have a blue edge.</p>'
        '<nav class="toc"><a href="#now">0. As it is</a><a href="#a">A. If you say yes</a><a href="#b">B. Each choice</a><a href="#c">C. The bigger picture</a><a href="#words">The words and their records</a></nav></div>'
        + sec('now', '0. As it is: v50', meta0, OPTS0)
        + sec('a', 'A. One line of what saying yes brings', '<span>The why line becomes one plain sentence of what the main (recommended) choice brings about. '
              'What it holds up and how long it has waited stay, in small grey text under it. The same sentence shows on the Needs-you tab and the wait sheet; on the sheet, the recommended choice says it a little longer.</span>', OPTSA, REC)
        + sec('b', 'B. Each choice with what it brings', '<span>One short line per choice: under the gate’s four buttons; on the two cards, where the why line was (stop card 5’s two closing words share one line). '
              'The sheets use the same lines. Longer, for comparison.</span>', OPTSB)
        + sec('c', 'C. The bigger picture', '<span>Two labelled lines per row: What this unlocks (the immediate yield) and Toward (the goal it moves forward). On the sheet, the same two lines in a block above the choices.</span>', OPTSC)
        + '<section class="item" id="words"><h2>The words and their records</h2><div class="meta"><span>' + E(ASKS) + '</span></div>' + table + '</section></main>\n')
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(body)

readme = ('# Options: what your answer yields, on home’s priority rows (round 9, answer 7)\n\n'
  'The owner, on v50’s home on their phone: ' + OWNER + '\n\n' + READ + '\n\n'
  'Built over mockup v50 (`../timeline-v50-craft.html`). `source/build.py` writes `phone.html` (v50 with `source/yl.css` and `source/yl.js`; the option set by the phone\'s hash, `.light` or `.dark` fixing the theme); '
  '`source/page.py` writes `index.html` and this file with the round 8 options pages\' stylesheet. Rows and sheets are found by their attributes (`.gr-prrow`; `.pr-row[data-prk]` through `NEEDS[prk].p`; the id `knOpen` is called with; a wait-sheet row\'s `data-ppans`), not by their words.\n\n'
  '| Phone | Hash | What it shows |\n|---|---|---|\n'
  '| v50 | `y=now.list.light`, `.dark` | the three rows as they are |\n'
  '| A (recommended) | `y=A.list.light`, `.dark`, 360 wide; `y=A.gate`, `A.stop`, `A.wd`, `A.wait`, `A.needs` | one sentence of what the main choice brings; the hold and the wait in grey; the same on the sheet, the wait sheet and the Needs-you tab |\n'
  '| B | `y=B.list.light`, 360 wide; `y=B.stop`, `B.gate` | each choice with its outcome, on home and on the sheets |\n'
  '| C | `y=C.list.light`, 360 wide; `y=C.stop` | What this unlocks, and Toward |\n\n'
  'Hash words: `y=now|A|B|C` the option; `gate`, `wd`, `stop`, `wait` or `needs` opens that sheet or tab on load; `list` scrolls home to the priority list.\n\n'
  '## Recommended\n' + REC + '\n\n'
  '## The words and their records\n' + REAL + '\n\n| Row | Choice | What it brings, as written | From the records |\n|---|---|---|---|\n' +
  ''.join('| ' + ' | '.join(x.replace('|', '/') for x in r) + ' |\n' for r in YIELDS) + '\n' + ASKS + '\n\n'
  'Touches: ' + TOUCH + '\n\nIn v50: ' + FOUND + '\n')
open(os.path.join(D, 'README.md'), 'w', encoding='utf-8').write(readme)
print('ok', len(body))
