import os, re, sys
OUT, ICONS = sys.argv[1], sys.argv[2]   # library folder; Phosphor assets folder (npm pack @phosphor-icons/core@2.1.1)

def ic(name, w="regular", cls="i"):
    f = os.path.join(ICONS, w, name + ("" if w == "regular" else "-" + w) + ".svg")
    svg = open(f).read().strip()
    return svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', f'<svg class="{cls}" aria-hidden="true" focusable="false"', 1)

def page(group, height, title, body, script="", width=None):
    attrs = f'group="{group}" height={height}' + (f' width={width}' if width else '')
    return (f'<!-- @dsCard {attrs} -->\n<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>{title}</title></head>\n<body>\n'
            + body + ('\n<script>\n' + script + '\n</script>' if script else '') + '\n</body>\n</html>\n')

C = {}
MORE = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="7.6" cy="12" r="1.45"/><circle cx="12" cy="12" r="1.45"/><circle cx="16.4" cy="12" r="1.45"/></svg>'
def comp(name, group, height, body, readme, script="", width=None):
    C[name] = (page(group, height, name, body, script, width), readme)

PRESS = "document.addEventListener('click', function (e) { var b = e.target.closest('[aria-pressed]'); if (!b) return; b.parentNode.querySelectorAll('[aria-pressed]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });"
TABS = "document.addEventListener('click', function (e) { var b = e.target.closest('.dk-tab'); if (!b) return; b.parentNode.querySelectorAll('.dk-tab').forEach(function (x) { x.setAttribute('aria-current', String(x === b)); }); });"
TH = '<span class="th"><span></span><span></span><span></span><span></span></span>'
SRC = "Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use."

def capsule(waiting):
    # v55 (round 9, answer 20): the bell's dot means new since you looked, and its label says so with the count (8 at the mockup's clock)
    b = (f'<button class="bell-on" aria-label="New since you last looked: 8">{ic("bell", "fill")}<span class="dk-dot"></span></button>' if waiting
         else f'<button aria-label="Nothing new since you last looked">{ic("bell", "bold")}</button>')
    return f'<div class="dk-capsule glass">{b}<button aria-label="More">{MORE}</button></div>'

def tabbar(sel="desk"):
    t = [("desk", "Desk", "house"), ("needs", "Needs you", "tray")]   # the Plan tab removed (v53, round 9, answer 17)
    return ('<nav class="dk-tabbar glass" aria-label="Tabs">' + "".join(
        f'<button class="dk-tab" aria-current="{str(k == sel).lower()}" aria-label="{l}">{ic(n, "bold", "i off")}{ic(n, "fill", "i on")}</button>' for k, l, n in t) + '</nav>')

def row(icon, words, count=None):
    return (f'<div class="dk-row"><span class="ic">{ic(icon)}</span><span class="tx">{words}</span>'
            + (f'<span class="ct">{count}</span>' if count else '') + ic("caret-right", "bold", "rc") + '</div>')

def card(title, caption, steps, sel=False, done=False):
    head = (f'<div class="hd">{TH}<div class="hx"><div class="t">{title}</div><div class="c">{caption}</div></div>'
            + (f'<span class="dk-check done">{ic("check", "bold")}</span>' if done else '') + '</div>')
    st = "".join(f'<div class="dk-task"><span class="dk-check"></span><span>{s}</span></div>' for s in steps)
    return f'<div class="dk-card{" sel" if sel else ""}">{head}<div class="steps">{st}</div></div>'

comp("TopButton", "Navigation", 140,
 f'<div class="dk-stage">\n  <button class="dk-circ glass" aria-label="Back">{ic("caret-left", "bold")}</button>\n  <button class="dk-circ glass" aria-label="More">{MORE}</button>\n  <button class="dk-circ on" aria-label="Done">{ic("check", "bold")}</button>\n  <p class="dk-note">Back, a single page action, and on (confirm, ref 15). 44 round glass, 16 from the screen edge.</p>\n</div>',
 f"""# TopButton

One page action or the way back, in a 44-point glass circle at the top corner. From refs 12, 15 and 17.

- Size `size-hit`, full radius, glass: `surface-floating` (78% opaque) blurring what is behind, with `shadow-float` and its white inner edge.
- Icon 24, bold, `text-1`. On: filled `accent-select` with a white check (ref 15).
- Sits 16 (`space-16`) from the screen edge, 6 below the status bar.
- {SRC}
""")

comp("TopCapsule", "Navigation", 140,
 f'<div class="dk-stage">\n  {capsule(0)}\n  {capsule(3)}\n  <p class="dk-note">Nothing new, and something new since you last looked: the bell fills and gains its dot (v55).</p>\n</div>',
 f"""# TopCapsule

Two page actions joined in one 105.7 by 44 glass capsule at the top right. From refs 11, 14 and 17.

- Glass as TopButton; icons 26, bold, about 53 apart.
- Waiting: the bell switches to its filled form in `bell-filled`, with a 10-point `accent-select` dot on its shoulder.
- On the desk: Needs you (bell) and More (the popover menu).
- {SRC}
""")

comp("TabBar", "Navigation", 120,
 f'<div class="dk-stage" style="justify-content:space-between;width:357px">\n  {tabbar()}\n  <button class="dk-round glass" aria-label="Go to now">{ic("record", "bold")}</button>\n</div>',
 f"""# TabBar

The main sections as icons only, in a floating 62-high glass capsule, with the round button beside it. From refs 11 and 12.

- 20 (`space-20`) from the left, 34 above the bottom edge; glass as TopButton.
- Icons 27, bold, `text-1`. The selected tab sits in a 74 by 54 `fill-selected` pill and switches to its filled icon in `accent` in light and `accent-text` in dark (S-022 AC14: `accent` on `fill-selected` is 2.49:1 in dark).
- Craft has four tabs; the desk has two (Desk, Needs you; the Plan tab was removed in v53, see below), so the bar is narrower. Each tab keeps an accessible name.
- Tap a tab here to try it. {SRC}
""", script=TABS)

comp("RoundButton", "Navigation", 110,
 f'<div class="dk-stage">\n  <button class="dk-round glass" aria-label="Go to now">{ic("record", "bold")}</button>\n  <button class="dk-round glass" aria-label="New">{ic("plus", "bold")}</button>\n</div>',
 """# RoundButton

The one separate action beside the tab bar, in a 56-point glass circle. From refs 11 and 12.

- `size-round`, glass; the glyph 26, bold, `text-1`.
- Craft uses it for "+" (create). The desk uses it for Now, which centres the plan on the current step.
- Held for about half a second, it turns the ContextView on or off (round 7, answers 4 and 5); it is filled blue while the ContextView is on.
""")

comp("LargeTitle", "Headings", 120,
 '<div class="dk-stage col">\n  <h1 class="dk-title">Timeline</h1>\n  <h2 class="dk-doc-title">S-011 Plan view</h2>\n</div>',
 """# LargeTitle

Names the screen in 27 bold at 16 from the left, and scrolls away with the page. From refs 11 and 12.

- Style `large-title`; one per screen, its top about 82 below the status bar (y 136 on a 393 by 852 screen).
- A plan or document page uses `document-title` (24 bold) instead (refs 13, 17).
- No crumb above it: the references have none, so the desk's breadcrumb is dropped. Ids go in captions.
""")

comp("SectionHeading", "Headings", 200,
 f'<div class="dk-stage col" style="width:361px">\n  <h2 class="dk-head"><span>Needs you</span>{ic("caret-right", "bold", "chev")}<span class="grow"></span>{ic("dots-three", "bold", "more")}</h2>\n  <h2 class="dk-head" role="button" tabindex="0" id="fold"><span>Projects</span>{ic("dots-three", "bold", "more")}<span class="grow"></span>{ic("caret-down", "bold", "fold")}</h2>\n  <p class="dk-note">Drill-in heading with its menu at the right (ref 11); collapsible heading with its menu beside the word (ref 12). Tap the second.</p>\n</div>',
 """# SectionHeading

Titles a group of rows in 19 semibold, indented 8 more than the title. From refs 11 and 12.

- Style `section-heading`, at x 24 (the title is at 16). 44 high.
- Drill-in form (ref 11): a small chevron right after the word, `···` at the right edge.
- Collapsible form (ref 12): `···` right after the word, a down chevron at the right edge that folds the group.
- Marks in `text-3`. On the desk: Needs you, Projects, and each phase on the plan.
""",
 script="var f = document.getElementById('fold'); f.addEventListener('click', function () { f.classList.toggle('closed'); });")

comp("CapsLabel", "Headings", 72,
 '<div class="dk-stage"><p class="dk-caps">Milestones</p><p class="dk-caps">Show on the plan</p></div>',
 """# CapsLabel

Names a group inside a sheet in 13 semibold capitals, tracked. From refs 15 and 16.

- Style `caps-label`, colour `text-2`. Only inside sheets and popovers; the page itself uses SectionHeading.
""")

comp("SearchField", "Lists", 96,
 f'<div class="dk-stage"><label class="dk-search">{ic("magnifying-glass", "bold")}<input placeholder="Search the desk" aria-label="Search the desk"></label></div>',
 """# SearchField

Searches the space from a 44-high capsule in `fill`. From ref 11.

- 361 wide (the screen less two 16 margins), full radius; the glass icon 19, bold, `icon`, at a 14 inset.
- Placeholder in 17 regular, `icon`. Tapping it opens a picker popover (ref 14).
""")

comp("ListRow", "Lists", 232,
 '<div class="dk-stage"><div class="dk-list">\n  ' + row("tray", "Stop card 5 for S-011") + '\n  ' + row("flag", "Plan review returned three findings", 3)
 + '\n  ' + row("file-text", "Handoff, part 11") + '\n  ' + row("file-text", "A row whose words are much too long to fit on one line") + '\n</div></div>',
 f"""# ListRow

One line of navigation: an outline icon, the words, an optional count and a chevron. From refs 11 and 14.

- 48 pitch (`size-row`); 42 inside a popover. Icon 22, regular weight, `icon`, at x 26; words in `body` from x 59.
- Count in `text-4`, chevron in `text-3`.
- Rows are split by a 1-point `separator` that starts at the words and stops short of the right. No boxes, no fills.
- {SRC}
""")

comp("TaskRow", "Lists", 130,
 f'''<div class="dk-stage col">
  <div class="dk-task"><span class="dk-check"></span><span class="dk-date">{ic("alarm")}Nov 28</span><span>Answer the stop card</span></div>
  <div class="dk-task"><span class="dk-check"></span><span class="dk-date soon">{ic("alarm")}Nov 27</span><span>Merge #444</span></div>
</div>''',
 """# TaskRow

One task: a checkbox, a date chip and the words, at a 36 pitch. From ref 12.

- Checkbox 16 square, radius 4, a 1.5 `control-border` round a `checkbox-fill`; checkbox at x 25.
- Date chip 24 high, radius 6, `fill`, an alarm icon and the date in `chip` style. The icon turns `accent-select` when it is soon. Craft also shows a red overdue icon; red waits until colour is added.
- Words in `body`, `text-1-soft`.
""")

PROJ = [("The timeline", 4), ("Home-screen widget", 1), ("Operating model", 0), ("Model-Lab", 0), ("Portfolio", 0)]
FILTERS = [("Needs you", "tray"), ("Today", "sun-horizon"), ("Plan", "calendar-dots"), ("All projects", "clipboard-text")]
comp("FilterChip", "Chips", 200,
 '<div class="dk-stage"><div class="dk-chips" role="group" aria-label="Show">' + "".join(
  f'<button class="dk-chip" aria-pressed="{str(i == 3).lower()}" aria-label="{l}">{ic(n, "regular", "i off")}{ic(n, "fill", "i on")}<span class="label">{l}</span></button>'
  for i, (l, n) in enumerate(FILTERS)) + '</div><p class="dk-note">One of many: tap a chip. Unselected chips are icons only; the selected one tints, fills its icon and shows its label.</p>'
 + '<div class="dk-chips named" role="group" aria-label="Projects">' + "".join(
  f'<button class="dk-chip" aria-pressed="{str(i == 0).lower()}"><span class="label">{l}</span>' + (f'<span class="dk-count" aria-label="{c} need you">{c}</span>' if c and i == 0 else '') + '</button>'
  for i, (l, c) in enumerate(PROJ)) + '</div><p class="dk-note">Named: the project switcher. Every chip shows its project&#8217;s name; the selected one adds how many things need you.</p></div>',
 """# FilterChip

Switches the view, one of many, in a 40-high capsule. From ref 12.

- `size-chip` high, at least 68 wide, 8 apart, `fill`, full radius; an icon only, 22, regular, in `chip-icon`.
- Selected: `accent-tint` with a thin `accent-tint-edge` and a light top edge; the icon switches to its filled form in `accent-select`, and the label appears in 17 semibold `accent-on-tint`.
- Every chip is raised a little: `shadow-chip` gives a light top edge, a darker bottom edge and a small drop; the selected one takes `shadow-chip-selected`, a white top edge, a rim darker at the bottom and a soft drop below, as in ref 12.
- Named, for switching projects (the owner chose this on 15 November 2026: "Option A but they are missing that slight element of shadow or whatever that makes them look 3d"): every chip shows its project's name in 15 regular `text-1`, no icon; the selected one is 17 semibold `accent-on-tint` and adds a count badge, 22 high, white on `accent` (4.8:1). The row scrolls sideways.
""", script=PRESS)

comp("DocumentCard", "Cards", 210,
 '<div class="dk-stage">' + "".join(f'<div class="dk-doc"><div class="t">{t}</div><div class="pg">' + '<span></span>' * 9 + '</div></div>' for t in ("Handoff 11", "S-011 spec", "Craft audit")) + '</div>',
 """# DocumentCard

A recent document as a 140 by 170 page preview, in a horizontal carousel. From ref 11.

- An outer frame in `fill` with a 1-point `edge`, radius 12; the title in 15 semibold at the top; the page itself white below, showing its first lines.
- Craft tints each frame from the document's own colour; the desk keeps it neutral until colour is added. 8 apart, no shadow.
""")

comp("ProjectCard", "Cards", 250,
 '<div class="dk-stage" style="gap:12px">' + card("Service-Desk", "S-011 · stop card 5", ["Answer stop card 5", "Plan review", "Build the plan view"], sel=True)
 + card("Model-Lab", "All steps done", [], done=True) + '</div>',
 """# ProjectCard

**Not used on home from round 4.** The owner did not want "the existing old cards sticking around" (decisions/questions/P-005-design-round-4.md, answer 7); home shows DeskMap instead.

A project with its next steps, from Craft's pinned card. From ref 12.

- 264 by 210, radius 18, `surface`, `shadow-card`, 12 apart in a carousel.
- Header: a page thumbnail 28 by 36, title in 17 medium `text-1-soft`, caption in `caption` `text-2`; a blue done mark at the right when every step is done.
- Below: the next steps as small task rows (14 checkboxes, 15 words).
- Selected: a 5-point `selection-frame` round the card.
""")

comp("NowBlock", "Selection", 120,
 f'<div class="dk-stage"><div class="dk-nowwrap"><div class="dk-now">{TH}<div class="hx"><div class="t">Stop card 5</div><div class="c">S-011 · Plan view · waits on you</div></div><span class="dk-radio on"></span></div></div></div>',
 """# NowBlock

Marks the current step, from Craft's selected block. From ref 13.

- A 4-point `accent-select` bar in the margin, a little taller than the block.
- The block: `now-block` tint in a 6-point `now-halo`, radius 10; a page thumbnail 32 by 40; title in 17 medium `now-text`; caption in `text-2`; a selected radio dot at the right.
- Only one per plan. The Now button centres the plan on it.
""")

comp("RadioDot", "Selection", 80,
 f'<div class="dk-stage"><span class="dk-radio"></span><span class="dk-radio on"></span><span class="dk-check"></span><span class="dk-check done">{ic("check", "bold")}</span></div>',
 """# RadioDot

Pick one: an 18-point ring, and a 14-point dot when chosen. Shown beside the checkbox. From refs 12 and 13.

- Ring 1 point `control-border`; the chosen dot `accent-select`.
- Checkbox: 16 square, radius 4. Done (as on a card's header) is a 22 circle in `accent-select` with a white check.
""")

comp("TextButton", "Buttons", 80,
 '<div class="dk-stage"><button class="dk-text-btn">Reset</button><button class="dk-text-btn grey">Cancel</button></div>',
 """# TextButton

A light action in plain 17 regular words. From refs 13 and 16.

- Blue (`accent-text`) for an action such as Reset; grey (`text-2`) for Cancel. At a sheet's top left, opposite Done.
""")

comp("DoneButton", "Buttons", 80,
 '<div class="dk-stage"><button class="dk-done">Done</button></div>',
 """# DoneButton

Confirms and closes a sheet, as a black 70 by 36 capsule. From refs 13 and 16.

- `button-black`, full radius, 17 semibold `on-black`. One per sheet, at its top right.
""")

comp("CapsulePair", "Buttons", 90,
 '<div class="dk-stage"><div class="dk-pair"><button class="no">Cancel</button><button class="go">Apply</button></div></div>',
 """# CapsulePair

Apply or cancel, as two equal capsules 6 apart at the foot of a sheet. From ref 17.

- Each about 166 by 40, full radius, 17.
- Apply: `accent` with `on-accent`, medium. Cancel: `button-grey` with a hairline edge and `on-grey`, regular.
""")

comp("SoftButton", "Buttons", 80,
 f'<div class="dk-stage"><button class="dk-soft">{ic("plus", "bold")}Add a step</button></div>',
 """# SoftButton

Adds a value inside a sheet. From ref 17.

- 40 high, radius 10, white with a hairline `separator-sheet` edge; a grey "+" and 17 regular words.
""")

comp("ToolButton", "Buttons", 90,
 f'<div class="dk-stage"><div class="dk-tools"><button class="dk-tool" aria-label="Checklist">{ic("check-square", "bold")}</button><button class="dk-tool" aria-label="Play">{ic("play", "fill")}</button><button class="dk-tool on" aria-label="Bullets, on">{ic("list-bullets", "bold")}</button><button class="dk-tool" disabled aria-label="Numbers, unavailable">{ic("list-numbers", "bold")}</button></div><button class="dk-close" aria-label="Close">{ic("x-circle", "fill")}</button></div>',
 """# ToolButton

A tool inside a sheet, about 52 by 46, in a row 6 apart. Shown with the small close button. From refs 13, 14 and 17.

- Radius 12, `fill-sheet` with a light top edge; icon 20, bold, `text-1`.
- On: `segment-on` with an `accent-select` edge. Disabled: icon in `text-4`.
- Close: a 24 filled circle with a cross, in `close`; dismisses a popover.
""")

comp("SegmentedRow", "Sheets", 120,
 f'<div class="dk-stage"><div class="dk-seg" role="group" aria-label="Zoom"><button aria-pressed="false">Phases</button><button aria-pressed="true">{ic("calendar-dots", "fill")}Milestones</button><button aria-pressed="false">Sprints</button><button aria-pressed="false">More…</button></div><p class="dk-note">Tap a segment.</p></div>',
 """# SegmentedRow

Picks one of a few words, straight on the sheet, split by short hairlines. From ref 13.

- 49 high; words in 17; short dividers in `separator-sheet` between unselected words.
- Selected: a `segment-on` tile, radius 10, with a 1.3-point `accent-select` edge, an icon and the word in semibold.
- On the desk: how far the plan is zoomed (phases, milestones, sprints).
""", script=PRESS)

comp("SheetField", "Sheets", 130,
 '<div class="dk-stage" style="width:361px"><input class="dk-field" value="S-011 Plan view" aria-label="Name"><input class="dk-field" placeholder="Add a note" aria-label="Note"></div>',
 """# SheetField

Edits a name inside a sheet, 40 high. From ref 17.

- Radius 10, `surface` with a 1-point `separator-sheet` edge; words in `body`, placeholder in `icon`.
""")

comp("BottomSheet", "Sheets", 360,
 f'''<div class="dk-stage" style="background:var(--ground-document)"><div class="dk-sheet" role="dialog" aria-label="Plan tools">
  <div class="dk-grab"></div>
  <div class="dk-sheet-top"><button class="dk-text-btn">Reset</button><h3>Show on the plan</h3><button class="dk-done">Done</button></div>
  <div class="dk-seg" role="group" aria-label="Zoom"><button aria-pressed="false">Phases</button><button aria-pressed="true">{ic("calendar-dots", "fill")}Milestones</button><button aria-pressed="false">Sprints</button></div>
  <div class="dk-tools" style="margin:8px 0 16px"><button class="dk-tool" aria-label="Checklist">{ic("check-square", "bold")}</button><button class="dk-tool" aria-label="Play">{ic("play", "fill")}</button><button class="dk-tool on" aria-label="Bullets">{ic("list-bullets", "bold")}</button><button class="dk-tool" aria-label="Numbers">{ic("list-numbers", "bold")}</button><button class="dk-tool" disabled aria-label="Outdent">{ic("text-b", "bold")}</button><button class="dk-tool" aria-label="More">{ic("dots-three", "bold")}</button></div>
  <div class="dk-pair" style="width:auto"><button class="no">Cancel</button><button class="go">Apply</button></div>
</div></div>''',
 """# BottomSheet

Tools and settings that rise from the bottom. From refs 13, 15, 16 and 17.

- 369 wide (12 from each side), radius 28, frosted: `surface-sheet` (88% opaque) blurring the page behind, `shadow-sheet` with a white inner edge; a 36 by 4 grabber.
- Top line: a TextButton left, the `sheet-title` centred, the DoneButton right.
- Inside: SegmentedRow, ToolButtons, CapsLabels, fields and a CapsulePair at the foot.
- Behind it the page dims with `scrim`. It rises; drag the grabber to resize or dismiss.
""", script=PRESS)

comp("PopoverMenu", "Sheets", 330,
 f'''<div class="dk-stage"><div class="dk-pop" role="menu"><div class="dk-list" style="width:auto">
  <div class="dk-row" role="menuitem"><span class="ic">{ic("calendar-dots", "bold")}</span><span class="tx">Open the plan</span></div>
  <div class="dk-row" role="menuitem"><span class="ic">{ic("record", "bold")}</span><span class="tx">Go to Now</span></div>
  <div class="dk-row" role="menuitem"><span class="ic">{ic("tray", "bold")}</span><span class="tx">Needs you</span></div>
  <div class="dk-row" role="menuitem"><span class="ic">{ic("file-text", "bold")}</span><span class="tx">Latest handoff</span></div>
  </div><hr><div class="dk-list" style="width:auto">
  <div class="dk-row" role="menuitem"><span class="ic">{ic("magnifying-glass", "bold")}</span><span class="tx">Search</span></div>
  <div class="dk-row" role="menuitem"><span class="ic">{ic("export", "bold")}</span><span class="tx">Share</span></div>
</div></div></div>''',
 """# PopoverMenu

A short menu that opens from the button that asked. From ref 17.

- 249 wide, radius 28, frosted white (`surface-popover`), `shadow-sheet`.
- Rows 42 (`size-row-menu`), no lines between them; icons 26, bold, `text-1`; words 17.
- One inset hairline separates groups. Dismiss by tapping outside.
""")

comp("TimelineTrunk", "Desk", 430,
 f'''<div class="dk-stage"><div class="dk-trunk">
  <div class="dk-ms next"><span class="t">Build</span><span class="c">M-4 · planned</span></div>
  <div class="dk-ms now"><div class="dk-nowwrap" style="width:auto"><div class="dk-now">{TH}<div class="hx"><div class="t">Design: stop card 5</div><div class="c">S-011 · waits on you</div></div><span class="dk-radio on"></span></div></div></div>
  <div class="dk-ms done"><span class="t">Plan review</span><span class="c">S-011 · passed</span></div>
  <div class="dk-ms done"><span class="t">Define</span><span class="c">S-010 · done</span></div>
</div><p class="dk-note">Newest first. The trunk is a groove; done work fills it. The node shapes and how "planned" is drawn are placeholders, on hold.</p>
<svg class="dk-branch" width="120" height="44" viewBox="0 0 120 44" aria-hidden="true"><path d="M15 0 C15 30 26 38 60 38 H110"/></svg><p class="dk-note">A branch: the same groove, one smooth curve.</p></div>''',
 """# TimelineTrunk

The desk's own element: the quiet trunk the plan hangs from, with milestone rows on it. Not in the references; built from their pieces.

- The trunk is a groove, chosen by the owner on 15 November 2026 (option 4 of the line options): a 6-point track in `groove`, pressed into the page by `shadow-groove`, the opposite of the raised chips. Work that is done fills it in `groove-fill`, like a slider's fill.
- Branches, from the desk's trunk to each project and from the desk's line into a project's, are the same 6-point groove drawn as one smooth curve with round ends (an SVG stroke in `groove`; a 1-point light lower edge stands in for the inner shadow).
- Done: a filled `text-3` node, words in `text-2`. Planned: a dashed ring. Now: the NowBlock, whose blue bar sits on the trunk.
- Newest at the top; unused milestones hidden by default.
- Motion: opening a project pushes. The desk slides 40 out to the right and fades, and the plan slides in 40 from the left, already centred on Now, in about half a second (owner, 15 November 2026: option 5). Closing reverses it. Nothing draws from the top down. Reduced motion turns it off.
- On hold, in the owner's words: the key shapes for milestones and sprints, and how planned is drawn ("I think that will get changed around a bit as well").
""")


LANE_EV = [(None, "git-commit"), ("a", "git-branch"), ("a", "git-commit"), ("b", "git-branch"), ("a", "eye"), ("b", "git-commit"),
           (None, "git-merge", "a"), ("c", "git-branch"), ("b", "git-pull-request"), ("c", "git-commit"), (None, "git-merge", "b"),
           ("c", "play-circle", None, True), (None, "rocket-launch")]
def lanes_html():
    col, used, maxc = {}, {}, 0
    for e in LANE_EV:
        if e[1] == "git-branch":
            c = 1
            while used.get(c): c += 1
            used[c] = e[0]; col[e[0]] = c; maxc = max(maxc, c)
        if len(e) > 2 and e[2]: used[col[e[2]]] = None
    RH, X0, DX, TOP = 40, 24, 30, 8
    N = len(LANE_EV); H = TOP + N * RH; W = X0 + maxc * DX + 20
    y = lambda i: TOP + (N - 1 - i) * RH + RH / 2
    x = lambda c: X0 + c * DX
    paths = [f'<path class="main" d="M{X0} {TOP - 4} V{H - 4}"/>']
    for b, c in col.items():
        s_ = next(i for i, e in enumerate(LANE_EV) if e[0] == b and e[1] == "git-branch")
        e_ = next((i for i, e in enumerate(LANE_EV) if len(e) > 2 and e[2] == b), -1)
        xl, ys = x(c), y(s_)
        paths.append(f'<path d="M{X0} {ys + RH * .8} C{X0} {ys + RH * .35} {xl} {ys + RH * .45} {xl} {ys}"/>')
        if e_ >= 0:
            ye = y(e_); paths.append(f'<path d="M{xl} {ys} V{ye + RH * .8} C{xl} {ye + RH * .35} {X0} {ye + RH * .45} {X0} {ye}"/>')
        else:
            paths.append(f'<path d="M{xl} {ys} V{TOP - 4}"/>')
    icons = "".join(f'<span class="dk-lane-ico{" main" if e[0] is None else ""}{" run" if len(e) > 3 and e[3] else ""}" style="left:{x(col[e[0]]) if e[0] else X0}px;top:{y(i)}px">{ic(e[1])}</span>' for i, e in enumerate(LANE_EV))
    return f'<div class="dk-lanes" style="width:{W}px;height:{H}px"><svg class="lines" width="{W}" height="{H}" aria-hidden="true">{"".join(paths)}</svg>{icons}</div>'

comp("LaneGraph", "Desk", 600,
 '<div class="dk-stage">' + lanes_html() + '<p class="dk-note">Newest at the top. Main on the left, darker and wider, with dark icons. Each open branch takes the next free lane; a merged branch frees its lane.</p></div>',
 """# LaneGraph

How several branches show at once on the timeline: a git graph drawn in the library's groove. Chosen by the owner on 15 November 2026 ("Option C is my choice", of the lane options).

**On the timeline it is replaced by BranchMap.** The owner found the lanes took too much room left to right (decisions/questions/P-005-design-round-3.md, answers 1 to 3) and chose a branch map floating at the top instead, showing the whole phase and panning with the page (answer 6). The card is kept for the record and for any place that needs a vertical git graph; timeline mockups from v13 on draw no lanes beside the list.

- Main is the left lane. Its groove is 8 wide in `groove-main`, and its event icons sit on dark `main-mark` discs in `on-main-mark`. Branch grooves are 6 wide in `groove`, and their icons sit on `fill`.
- A branch opens the lowest free lane to the right where it starts, curving out of main, and keeps it while it is open. Branches open at the same time sit side by side.
- A merge curves the branch back into main. From a far lane, the curve crosses the lanes between. A merged branch frees its lane for the next branch. A branch still open runs to the top.
- Each icon is one event, in its kind's shape: the seven GitHub kinds only (the owner, 15 November 2026: "The only thing I really want to keep is the different 7 constants."). States are neutral; a running event is an outlined ring.
- Icons 26 round with a 15 glyph, a 3-point ring of `ground`; lanes 30 apart; rows 40 apart.
""")


def plan_item(state, n, title, why, prob=None, fix=None):
    mk = {"ok": ic("check", "bold"), "blocked": ic("warning", "fill"), "now": "", "next": ""}[state]
    h = f'<li class="{state}"><span class="mk {state}">{mk}</span><div class="ti"><span class="num">{n}</span>{title}' + ('<span class="nowtag">Now</span>' if state == "now" else '') + f'</div><div class="why">{why}</div>'
    if prob:
        h += f'<div class="pr"><div class="p">{ic("warning", "fill")}{prob}</div><div>{ic("arrow-bend-down-right", "bold")}{fix}</div></div>'
    return h + '</li>'
PLAN = [
  ("next", "5.4", "Say which version the check tests", "Your phone test hasn&#8217;t run, so it tests the normal version until then."),
  ("now", "5.3", "Hold the phone-width check", "It needs your widths first."),
  ("ok", "5.2", "Let the builder update the widget&#8217;s copy", "The spec requires it, but that folder was off limits.", "Its exact location isn&#8217;t on record.", "Allowed it, and asked you to confirm the location before freezing."),
  ("ok", "5.1", "Make sure no alert is missed", "The milestone promises anything that needs you reaches your phone. A late step could slip through."),
]
PLAN_DONE = [("blocked", "5.5", "Move the experiments to the new spec", "They prove the milestone, but still point at the old spec.", "They weren&#8217;t in what the spec writer was given.", "Made it a condition: no freeze until they move.")]
comp("ActionPlan", "Desk", 680,
 '<div class="dk-stage col" style="max-width:420px">'
 '<div class="dk-step"><div class="hd">2.7.2.5 · The spec writer · 2 of 4 done</div><ol class="dk-plan">' + "".join(plan_item(*x) for x in PLAN) + '</ol></div>'
 '<div class="dk-step"><div class="hd">A problem that stopped an action</div><ol class="dk-plan">' + "".join(plan_item(*x) for x in PLAN_DONE) + '</ol></div>'
 '<p class="dk-note">Newest at the top. Each action is the agent&#8217;s plan, ticked off as it goes.</p></div>',
 """# ActionPlan

The work between two events: what the agent planned to do, why, and any problem with what was done about it, in plain English. Chosen by the owner on 15 November 2026 (decisions/questions/P-005-design-round-2.md, answers 14 to 23).

- Sits on the timeline between the two events it connects, inside a `dk-step` card headed by the step's number, who, and how much is done.
- Each action: a number (the step's number and its place, shown as 5.3 inside step 2.7.2.5), a title in 15 semibold, and one line of why in 14 `text-2`. Concise.
- Marks: a check when done; a blue dot in a soft ring with the word Now for the one under way; an open dot, with a grey title, for those still to come; a red warning in `problem` for one that could not be finished.
- A problem that came up sits in a `problem-wash` box: the problem in `problem` with a warning sign, then what was done about it after an arrow.
- Newest at the top, like the rest of the timeline: the first action is at the bottom, next to the event that started the step.
- Planned ahead and ticked off; the agent writes its own lines in this fixed form (the owner: "Yes I do"). Until the agents record actions, a mockup shows them as examples.
- Numbers: each level counted inside the one above, never reused: phase 2, milestone 2.7, sprint 2.7.2, step 2.7.2.5, action 2.7.2.5.3.
""")

# ---- round 3 (owner, 15 November 2026): status colour, gauges, marks, the branch map and the phase row ----
def gauge(pct, st, inner, tag="span", attrs=""):
    c = 2 * 3.14159 * 14
    arc = f'<circle class="arc" cx="17" cy="17" r="14" stroke-dasharray="{c * pct / 100:.1f} {c:.1f}" transform="rotate(-90 17 17)"/>' if pct else ''
    return (f'<{tag} class="dk-gauge {st}"{attrs}><svg class="ring" viewBox="0 0 34 34" aria-hidden="true"><circle class="trk" cx="17" cy="17" r="14"/>{arc}</svg>'
            f'<span class="in">{inner}</span></{tag}>')
MS_IC = ic("circle", "fill", "i sm")
OWN_IC = ic("square", "fill", "i sm")
SP_IC = ic("git-branch")
def grow(pct, st, inner, no, name, meta, note, label):
    return (f'<button class="dk-grow" aria-expanded="true" aria-label="{label}">{gauge(pct, st, inner)}<span class="tx"><span class="l1"><span class="no">{no}</span><b>{name}</b>'
            f'<span class="tm">{meta}</span></span><span class="l3" style="display:block">{note}</span></span></button>')
MK = {"ok": ic("check", "bold"), "wait": ic("hourglass-medium", "fill"), "bad": ic("x", "bold"), "run": ic("hourglass-medium", "fill")}
EVI = {"commit": "git-commit", "review": "eye", "stop": "hand-palm", "merge": "git-merge", "step": "list-checks", "check": "play-circle", "decision": "chat-circle-text"}
def mark_ev(kind, st, tag, t, title, who, main=False, label=None):
    return (f'<div class="dk-ev"><span class="dk-ev-ico{" main" if main else ""}">{ic(EVI[kind])}<span class="dk-mark {st}">{MK[st]}</span></span>'
            f'<div class="tx"><div class="l1"><b>{label or kind.title()}</b><span class="dk-tag {st if st in ("wait", "bad") else ""}">{tag}</span><span class="tm">{t}</span></div>'
            f'<div class="l2">{title}</div><div class="l3">by {who}{" · main" if main else ""}</div></div></div>')
FOLD = "document.addEventListener('click', function (e) { var b = e.target.closest('.dk-grow'); if (!b) return; var s = b.parentNode, on = !s.classList.contains('open'); s.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); });"

comp("Gauge", "Desk", 460,
 '<div class="dk-stage col" style="max-width:393px">'
 '<div style="display:flex;gap:14px;align-items:center">' + gauge(14, "wait", '<span class="pn">2</span>') + gauge(100, "ok", MS_IC) + gauge(30, "bad", OWN_IC) + gauge(60, "bad", SP_IC) + gauge(0, "", MS_IC) + '</div>'
 '<div class="dk-gsec open">' + grow(30, "bad", OWN_IC, "2.7", "M6", "example", "Stopped: three plan reviews failed", "M6, fold") +
 '<div class="body"><div class="dk-gsec open">' + grow(60, "bad", SP_IC, "2.7.2", "Spec S-011", "example", "Stopped · your call", "Spec S-011, fold") +
 '<div class="body">' + mark_ev("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator") + '</div></div>'
 '<div class="dk-gsec">' + grow(100, "ok", SP_IC, "2.7.1", "Spec S-010", "merged", "Superseded by S-011", "Spec S-010, open") + '<div class="body">' + mark_ev("merge", "ok", "Done", "12:04", "Merged PR #444", "you", True) + '</div></div></div></div>'
 '<div class="dk-gsec">' + grow(0, "", MS_IC, "2.6", "Design-6", "not started", "A plan that passed review", "Design-6") + '<div class="body"></div></div>'
 '<p class="dk-note">The Design phase (yellow, 1 of 7 reached), a milestone reached, the owner&#8217;s milestone M6 and sprint S-011 stopped (red), not started (no colour). Tap a gauge row to fold or open it. Percentages marked example are made up.</p></div>',
 """# Gauge

How far a phase, milestone or sprint has got, and whether it is all right: a tinted ring filled by percent, with its icon inside. Chosen by the owner on 15 November 2026 (decisions/questions/P-005-design-round-3.md, answers 4, 6 to 8: "A - but let's make the color gauge softer", "I like the tinted ring. Do a slightly thinner line.").

- 34 round, line 3.5. The arc starts at the top and runs clockwise; it is filled by percent with round ends. The inside of the ring takes an 8% wash of the status colour, the track 16% and the arc 55% (`status-*-wash`, `status-*-track`, `status-*-arc`), so the colour stays soft.
- Only phases, milestones and sprints wear it (the owner: "only phases, milestones and sprints get the gauges"). Events and steps use StatusMark.
- Inside: a phase's number; a small filled circle for a standard milestone, a small square for one of the project's own; the git-branch icon for a sprint.
- **What it counts** (the owner, 25 November 2026, decisions/questions/P-005-design-round-7.md, answer 25, "C: criteria + work"): a phase, its milestones reached of the milestones in the phase; a milestone, its criteria met (a project milestone, its spec's acceptance criteria passing their locked checks; a standard milestone, the checks that define it); a sprint, its events done of those it plans. Side by side they show work moving against what is truly done.
- **Its colour** (answer 26, "1: what happened"): red (`status-bad`) stopped (a stop card), or a review failed the third time; yellow (`status-wait`) waiting on you, or a review failed; green (`status-ok`) moving, or done; no colour when not started. A milestone and a phase take the worst colour of what they hold. The track takes the soft status colour too, so a gauge at 0 still shows its state. Due dates play no part; no record carries them.
- Tapping the gauge opens or folds its section (the owner, round 3: "the icons on the timeline should expand or collapse sections"). The whole row is the button, with the gauge as its mark; it carries aria-expanded.
- Milestone and sprint shapes are still on hold (round 2): the circle and square inside are placeholders.
""", script=FOLD)

comp("StatusMark", "Desk", 520,
 '<div class="dk-stage col" style="max-width:393px"><div>'
 + mark_ev("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator")
 + mark_ev("review", "bad", "Failed", "15:36", "Plan review failed, round 3", "reviewer (plan)")
 + mark_ev("commit", "ok", "Done", "15:23", "Spec revised again", "spec writer")
 + mark_ev("step", "bad", "1 blocked", "", "The spec writer&#8217;s plan · 5 of 6 done", "spec writer", label="2.7.2.5")
 + mark_ev("merge", "wait", "Awaiting your answers", "14:46", "Merged PR #446: three questions for you", "you", True)
 + mark_ev("check", "run", "Checks running", "12:10", "Checks on PR #445", "Actions")
 + '</div><p class="dk-note">The kind&#8217;s icon stays; a small check, hourglass or cross on its corner; the state as a tag, tinted for waiting on you and for failed or blocked, plain grey when done or under way.</p></div>',
 f"""# StatusMark

The state of an event or a step, without a gauge. Chosen by the owner on 15 November 2026 (decisions/questions/P-005-design-round-3.md, answers 8 and 9: "I like option 2 with the text tags as shown in option 1. To indicate things like awaiting merge, check status etc..").

- The event keeps its kind's icon on a 26 `fill` disc (a merge on main keeps its dark `main-mark` disc). A step, the agent's plan between events, is shown the same way with the list-checks icon.
- A 14 round mark on the icon's lower right corner, ringed in `ground`: a check in `status-ok` on `status-ok-mark` (done, fine); an hourglass in `status-wait-tag` on `status-wait-mark` (waiting on you); a cross in `status-bad` on `status-bad-mark` (failed or blocked); a grey hourglass in `text-2` on `surface` for work under way that waits on no one (checks running). The state reads without colour too.
- The state as a text tag after the kind: waiting tinted yellow (`status-wait-tag` on `status-wait-tag-bg`, 4.7:1), failed or blocked tinted red (`status-bad-tag` on `status-bad-tag-bg`, 4.7:1), done or under way a plain grey word in `text-2`. Tags can name the state in the desk's words: Awaiting merge, Awaiting your answers, Checks running, 1 blocked.
- Red keeps meaning a problem (`status-bad` has the same value as `problem`).
- How gate, decision, research and stop show (the model's own steps) is still to be discussed; they keep their own icons for now.
- {SRC}
""")

# how heavy an event is (round 6, answers 3 and 6): turning points larger, checks as they are, routine one quiet line
def wt(h, w): return h.replace('<div class="dk-ev">', f'<div class="dk-ev wt-{w}">', 1)
EWT = ('<div class="dk-stage col" style="max-width:393px"><div>'
  + wt(mark_ev("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator"), 1)
  + wt(mark_ev("review", "bad", "Failed", "15:36", "Plan review failed, round 3", "reviewer (plan)"), 2)
  + wt(mark_ev("commit", "ok", "Done", "15:23", "Spec revised again", "spec writer"), 3)
  + wt(mark_ev("review", "bad", "Failed", "15:14", "Plan review failed, round 2", "reviewer (plan)"), 2)
  + wt(mark_ev("merge", "wait", "Awaiting your answers", "14:46", "Merged PR #446: three questions for you", "you", True), 1)
  + wt(mark_ev("commit", "ok", "Done", "12:37", "Spec revised", "spec writer"), 3)
  + '</div><p class="dk-note">Read down S-011: the stop and the merge stand out, the reviews keep their row, the revisions recede. The weight comes from a rule, not a choice per event.</p></div>')
comp("EventWeight", "Desk", 470, EWT,
 """# EventWeight

How heavy an event looks in a project's list comes from what it is, so the few that matter stand out. Chosen by the owner on 17 November 2026 (decisions/questions/P-005-design-round-6.md: answer 3, a comment on v21, "This entire flow here is solid, but in its current visual format every single event has the same weight and means nothing unique, can we change that"; answer 6, "I want to go with Option A").

- **Turning points**: a stop, a decision, a gate, a merge to main, or anything waiting on you. The icon disc grows to 34 (its icon 19), the title is 17 semibold and wraps, and the row takes 12 above and 10 below.
- **Checks**: a review or a check, passed or failed. The StatusMark row as it was: 26 disc, kind and tag, title in 15, the by-line.
- **Routine**: a commit (a draft or a revision) and other agent housekeeping. One quiet line: a 20 outlined icon in `text-2` with no corner mark, the title in 14 `text-2`, then any Needs or Why tag and the time in 12; the kind word, the plain Done tag and the by-line go. A failed or waiting tag would still show.
- Colour does not change: neutral greys and the soft status tints only. The order and the tree stay.
- {SRC}
""".replace("{SRC}", SRC))

# one order of operations (round 6, answers 8 to 14): top down, where it happened or is meant to, numbers in that order
RO = ('<div class="dk-stage col" style="max-width:393px"><div>'
  + grow(14, "wait", '<span class="pn">2</span>', "", "Design", "14%", "1 of 7 milestones reached · 4 things wait on you", "Design phase")
  + '<div style="padding-left:12px">'
  + grow(100, "ok", MS_IC, "2.1", "Done defined in real scenarios", "", "Reached · 100%", "Milestone 2.1")
  + grow(30, "bad", OWN_IC, "2.2", "M6 · The records can carry the timeline", "", "Stopped: three plan reviews failed · 30%, example", "Milestone 2.2, M6")
  + grow(40, "ok", MS_IC, "2.3", "The design fits together", "", "Mockups under way · 40%, example", "Milestone 2.3")
  + f'<div class="dk-nowwrap" style="margin:6px 0"><div class="dk-now">{TH}<div class="hx"><div class="t">Stop card 5</div><div class="c">Now · waits on you</div></div><span class="dk-radio on"></span></div></div>'
  + grow(0, "", MS_IC, "2.4", "A plan that passed review", "", "Next · not started", "Milestone 2.4")
  + grow(0, "", MS_IC, "2.5", "Every unknown has a test", "", "Planned", "Milestone 2.5")
  + '</div></div><p class="dk-note">Read down: what happened, Now, then what is meant to come. The numbers follow that order, so they never jump.</p></div>')
comp("ReadingOrder", "Desk", 520, RO,
 """# ReadingOrder

One order of operations for a project's list, at every level. Chosen by the owner on 17 and 18 November 2026 (decisions/questions/P-005-design-round-6.md: answer 8, "The Phase reads top down, then the milestones read bottom up - that needs to be fixed"; answer 13, "all I really want is an established order of operations basically so I can read things in the order they occurred or were meant to I guess?"; answer 14, "Yes, that's it (Recommended)").

- **Top down, everywhere**: the phase, its milestones, a sprint's events and a plan's actions all read from the earliest to the latest. Something that has happened sits where it happened; something that has not sits where it is meant to happen.
- **Milestones** are placed by when their work began, or is meant to begin. Now sits at the clock: after what has begun, before what is still to come.
- **One number**: the numbers (2.1, 2.2, 2.2.1, 2.2.2.5) follow that same order, so they never jump. A standard milestone's own id from the operating model (Design-5) is not shown in the row, since it carries a different order; its plain name is. A project's own milestone keeps its name (M6).
- Nothing else is added for order: no bars, no group headings. When work began or is meant to begin is not yet in the records; mockups use examples.
- {SRC}
""".replace("{SRC}", SRC))

# the branch map, drawn from the Design phase's real sprints (timeline mockup v12's records, 13 and 14 November 2026)
def _t(d, hm): h, m = hm.split(":"); return (d - 13) * 1440 + int(h) * 60 + int(m)
MAP_SP = [("2.7.1 S-010", [(13, "21:32", "commit", ""), (13, "21:44", "review", "bad"), (13, "23:45", "commit", ""), (13, "23:51", "review", "bad"), (14, "01:05", "stop", ""), (14, "04:56", "merge", ""), (14, "04:58", "decision", ""), (14, "12:04", "merge", "")]),
          ("2.5.1 PR #445", [(14, "12:05", "commit", ""), (14, "12:12", "check", ""), (14, "13:54", "merge", "")]),
          ("2.7.2 S-011", [(14, "12:07", "decision", ""), (14, "12:16", "commit", ""), (14, "12:29", "review", "bad"), (14, "12:37", "commit", ""), (14, "14:46", "merge", "wait"), (14, "15:14", "review", "bad"), (14, "15:23", "commit", ""), (14, "15:36", "review", "bad"), (14, "15:42", "stop", "now")]),
          ("2.5.2 Mockups v2 to v4", [(14, "14:56", "commit", ""), (14, "15:26", "commit", ""), (14, "15:52", "commit", ""), (14, "16:00", "commit", ""), (14, "16:14", "commit", "")])]
def branch_map(view=("15:14", "15:23", "15:36", "15:42"), vw=393, data=None, vis_sp=2, aria="Branch map of the Design phase"):
    # data: a list of (lane label, [(day, "hh:mm", kind, state)]); by default the Design phase's sprints. v50: a project with no plan passes its
    # recent branches, each labelled by its name alone; the state "into" keeps a merge into a branch on its branch (operating model's build).
    data = data or MAP_SP
    DX, PAD, LANE = 30, 26, 32
    evs = [dict(sp=si, t=_t(d, hm), hm=hm, k=k, st=st) for si, (_, es) in enumerate(data) for d, hm, k, st in es]
    order = sorted(range(len(evs)), key=lambda i: evs[i]["t"])
    for n, i in enumerate(order): evs[i]["x"] = PAD + n * DX
    sps = []
    for si, (lab, _) in enumerate(data):
        es = sorted([e for e in evs if e["sp"] == si], key=lambda e: e["t"]); sps.append(dict(lab=lab, evs=es, a=es[0]["t"], b=es[-1]["t"]))
    busy = {}
    for s in sorted(sps, key=lambda s: s["a"]):
        l = 1
        while busy.get(l, -1) >= s["a"]: l += 1
        s["lane"] = l; busy[l] = s["b"]
    lanes = max(s["lane"] for s in sps); YM = 22 + LANE * lanes; W = PAD * 2 + (len(evs) - 1) * DX; H = YM + 24
    vis = [e for e in evs if e["sp"] == vis_sp and e["hm"] in view]
    a, b = min(e["x"] for e in vis) - 14, max(e["x"] for e in vis) + 14
    pan = max(0, min(W - vw, (a + b) / 2 - vw / 2))
    p = f'<path class="g main" d="M0 {YM} H{W}"/>'; st_ = ""; lb = ""
    for s in sps:
        y = YM - LANE * s["lane"]; on = [e for e in s["evs"] if e["k"] != "merge" or e["st"] == "into"]
        x0 = s["evs"][0]["x"]; x1 = on[-1]["x"] if on else x0
        p += f'<path class="g" d="M{x0 - 16} {YM} C{x0 - 8} {YM} {x0 - 8} {y} {x0} {y} H{x1}"/>'
        for j, e in enumerate(s["evs"]):
            main = e["k"] == "merge" and e["st"] != "into"; cy = YM if main else y
            if main:
                px = s["evs"][j - 1]["x"] if j else e["x"] - 16
                p += f'<path class="g" d="M{px} {y} C{(px + e["x"]) / 2} {y} {(px + e["x"]) / 2} {YM} {e["x"]} {YM}"/>'
            cls = " ".join(c for c in ["main" if main else "", e["st"] if e["st"] != "into" else ""] if c)
            if e in vis or e["st"] == "now":
                svg = ic(EVI[e["k"]], cls="ic " + cls).replace('<svg class', f'<svg x="{e["x"] - 6}" y="{cy - 6}" width="12" height="12" class', 1)
                st_ += f'<circle class="disc {cls}" cx="{e["x"]}" cy="{cy}" r="10.5"/>{svg}'
            else:
                st_ += f'<circle class="dot {cls}" cx="{e["x"]}" cy="{cy}" r="4"/>'
        lb += f'<text class="lb" x="{x0}" y="{y - 9}">{s["lab"]}</text>'
    win = f'<rect class="win" x="{a}" y="{YM - LANE * lanes - 12}" width="{b - a}" height="{LANE * lanes + 24}" rx="10"/>'
    return (f'<div class="dk-mapbar"><div class="dk-mapvp"><div class="dk-mapin" style="transform:translateX({-pan:.0f}px)"><svg class="dk-map" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{aria}">'
            f'{win}{p}{st_}{lb}<text class="lb main" x="{pan + 6:.0f}" y="{YM + 19}">main</text></svg></div></div></div>')

comp("BranchMap", "Desk", 330,
 '<div class="dk-stage col" style="max-width:393px;padding:16px 0">' + branch_map() + '<p class="dk-note" style="padding:0 16px">The Design phase&#8217;s four sprints, oldest on the left. The window sits over S-011&#8217;s newest events, which the list below shows; they wear their icons, the rest are dots. Red for the failed reviews, yellow for PR #446 still awaiting your answers, Now blue.</p></div>',
 """# BranchMap

Every sprint of the current phase at once, floating at the top of a project's timeline. It replaces the lanes down the left (LaneGraph) on the timeline. Chosen by the owner on 15 November 2026 (decisions/questions/P-005-design-round-3.md: answers 1 to 3, the branch map on top; 4 to 6, "A: whole phase, panning"; 10 to 13, icons where you are, with colour).

- Floats: it sits at the top of the project's timeline, under the page's header and chips, and stays there however far the page scrolls (sticky, glass: `surface-floating` blurred, a `separator` hairline below).
- Shows the whole current phase: every sprint, oldest on the left, time running left to right. Main runs along the bottom, 7 wide in `groove-main`, darker than the sprints' 5-wide `groove`. Each sprint is a lane above main, curving out where it starts and back down at each merge; a merged sprint frees its lane for the next. Each lane is labelled with the sprint's number and name.
- Merges sit on main, on dark `main-mark` discs.
- A soft blue window (`map-window`) marks the events in view in the list below. As the page scrolls, the window moves and the map slides sideways to keep it centred (it moves with the timeline: the owner, round 3, answer 4).
- Events in view show their kind's icon on a 21 disc; the rest of the phase is 8-point dots.
- Status colour on both icons and dots, the same soft tones as the rows: red (`status-bad-dot`, an icon in `status-bad` on `status-bad-track`) for failed or blocked, yellow (`status-wait-dot`, `status-wait-tag` on `status-wait-tag-bg`) for waiting on you. Done stays grey. Now stays blue (`accent-select` in a `now-block` ring).
- Below it, in the same floating band, sits the PhaseRow.
- Motion: the window and the pan ease over about 0.45 s; reduced motion moves them at once.
""")

PH_ROW = [("1", "Discovery", 38, "ok", False), ("2", "Design", 14, "wait", True), ("3", "Build", 0, "", False), ("4", "Launch", 0, "", False)]
comp("PhaseRow", "Desk", 190,
 '<div class="dk-stage col" style="max-width:393px"><div class="dk-phases" role="group" aria-label="Phases">' +
 "".join(f'<button class="dk-phase" data-ph="{n}"{" aria-current=&quot;true&quot;" if cur else " aria-expanded=&quot;false&quot;"} aria-label="{nm}, {p} percent">{gauge(p, st, f"<span class=pn>{n}</span>")}<span>{nm}</span></button>' for n, nm, p, st, cur in PH_ROW).replace("&quot;", '"') +
 '</div><p class="dk-note">Discovery done (3 of 8 milestones on record as reached), Design current and waiting on you (1 of 7), Build and Launch not started. Tap Build or Launch: it shows as opened.</p></div>',
 """# PhaseRow

All of a project's phases in one row of gauges, under the BranchMap in the same floating band. Chosen by the owner on 15 November 2026 (decisions/questions/P-005-design-round-3.md, answers 4, 5 and 10: "Phase gauges row").

- One Gauge per phase, its number inside, its name below in 12 `text-2`; oldest on the left, like the map. Each phase's percentage is its milestones reached out of the milestones in it.
- The current phase is picked out: raised on `surface` with `shadow-chip-selected`, its name in `text-1` semibold.
- The timeline opens on the current step with everything in it open, and lists only the current phase. Tapping another phase opens its milestones above the current phase (the button turns `fill`, aria-expanded true), and only then does the page scroll, to bring them under the band. Tapping it again folds them away. Tapping the current phase goes back to the current step.
- Gates are not shown in the row; how a gate shows is still to be discussed.
""", script="document.addEventListener('click', function (e) { var b = e.target.closest('.dk-phase[aria-expanded]'); if (b) b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); });")

# the desk map: home's map of every project, one lane each (round 4, answers 6 to 8)
import math
DESK = [("The timeline", "Design · Service-Desk", "Design: the spec stopped again after three plan reviews. Your call.", "4",
         [13.5, 12, 11, 9.5, 8, 6.5, 5, 3.2, 2, 1.2, .5, .25], None, [(9, 5), (4.5, 0)], [("wait", "chat-circle-text", "3 questions", .11), ("bad", "hand-palm", "Your call", .07)]),
        ("Home-screen widget", "Discovery · Service-Desk", "Discovery: its readiness check failed on 4 November. Your call.", "1",
         [14, 13], None, [], [("bad", "flag", "Failed · your call", 12.2)]),
        ("operating model", "Personal-Org-Operating-Model", "The spec-number fix is released as 3.7.3.", "", [13, 11.5, 10, 7, 6, 4, 2.5], 1.4, [(7, 4)], []),
        ("Model-Lab", "Model-Lab", "Four pull requests merged overnight.", "", [12, 9, 6, 3, .8, .6, .45, .3], None, [(3, .3)], []),
        ("portfolio", "portfolio", "Quiet since 12 November.", "", [13, 8.5, 4.2], None, [], [])]
def desk_map(folded=False, W=393):
    x0, x1, top = 16, W - 22, 22
    gap = 34 if folded else 62
    X = lambda t: x1 - math.sqrt(t / 14) * (x1 - x0)
    H = top + len(DESK) * gap + 4
    o = f'<line class="nowl" x1="{x1}" x2="{x1}" y1="4" y2="{H - 4}"/>'
    for t, w in ((14, "31 Oct"), (7, "7 Nov"), (1, "yesterday"), (0, "now")):
        o += f'<text class="ax" x="{X(t):.1f}" y="12" text-anchor="{"start" if t == 14 else "middle" if t else "end"}">{w}</text>'
    pops = ""
    for i, (nm, sub, what, bd, ev, ok, br, pp) in enumerate(DESK):
        y = top + (i + 1) * gap - 6
        o += f'<g class="ln" transform="translate(0 {y})"><path class="g main" d="M{x0} 0H{x1}"/>'
        for a, c in br:
            a, c = X(a), X(c)
            o += f'<path class="g" d="M{a:.1f} 0C{a + 6:.1f} 0 {a + 4:.1f} -9 {a + 12:.1f} -9H{c - 12:.1f}C{c - 4:.1f} -9 {c - 6:.1f} 0 {c:.1f} 0"/>'
        o += "".join(f'<circle class="dot" cx="{X(t):.1f}" cy="0" r="3"/>' for t in ev)
        if ok: o += f'<circle class="dot ok" cx="{X(ok):.1f}" cy="0" r="4"/>'
        o += f'<circle class="now" cx="{x1}" cy="0" r="3"/>'
        ny = -12 if folded else -32
        o += f'<text class="nm" x="{x0}" y="{ny}">{nm}</text>'
        if bd: o += f'<circle class="bdc" cx="{x0 + len(nm) * 6.9 + 13:.0f}" cy="{ny - 4.5}" r="7.5"/><text class="bd" x="{x0 + len(nm) * 6.9 + 13:.0f}" y="{ny - .5}" text-anchor="middle">{bd}</text>'
        if not folded: o += f'<text class="sm" x="{x0}" y="-17">{what}</text>'
        o += '</g>'
        right = min(X(min(q[3] for q in pp)) + 11, x1 - 2) if pp else 0
        for st, icn, tag, t in sorted(pp, key=lambda q: q[3]):
            w = 30 + len(tag) * 6.6
            if right - w < 60: left = max(4, right - 22); right = left - 4
            else: left = right - w; right = left - 4
            pops += f'<button class="dk-pop {st}" style="left:{left:.0f}px;top:{y}px" aria-label="{tag}: show what needs you"><span class="d">{ic(icn)}</span>{tag}</button>'
    return (f'<div class="dk-deskmap{" folded" if folded else ""}"><div class="wrap" style="height:{H}px"><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
            f'aria-label="Desk map: every project over the last two weeks">{o}</svg>{pops}</div></div>')

comp("DeskMap", "Desk", 700,
 '<div class="dk-stage col" style="max-width:393px;padding:16px 0;gap:14px">' + desk_map() + '<p class="dk-note" style="padding:0 16px">Open, as home opens. Below: folded, once you scroll down to Needs you.</p>' + desk_map(True) + '<p class="dk-note" style="padding:0 16px">The activity before today is an example; what waits on you is the desk&#8217;s.</p></div>',
 """# DeskMap

**Not used on home from mockup v15.** The owner asked whether the home page really worked (decisions/questions/P-005-design-round-4.md, answer 9) and chose WaitGroup instead (answers 11 and 12). The card is kept for the record.

Every project on the desk as one lane of a small branch map, at the top of the home page. It takes the place of the project cards. Chosen by the owner on 15 and 16 November 2026 (decisions/questions/P-005-design-round-4.md: answer 6, "show what you have pinned at the top, the maps - but things that need me will popup in their usually color and format"; answer 7, option 1, with "the map needs more space" and no "old cards"; answer 8, "B: opens large, folds slim").

- One lane per project, in the desk's order, on one shared time axis: two weeks ago on the left, now on the right, the time stretched toward now (square root) so today's events have room. Axis words in 10 `text-3` (the mockup's dates): 31 Oct, 7 Nov, yesterday, now; a dotted `accent-select` line at now.
- Each lane is the project's main in `groove-main`, 5 wide, its branches as 4-wide `groove` loops above, its events as 6-point dots, done green (`status-ok-arc`) where a release landed, and a Now dot at the right end.
- **Open** (as the page opens): 62 per lane. The project's name in 13 semibold `text-1`, its waiting count in the blue badge, and its one line in 12 `text-2` under the name.
- **Folded** (once scrolled to Needs you): 34 per lane, the name and badge only, pinned at the top in the glass band (`surface-floating`, blurred, a `separator` hairline below). Scrolling back to the top opens it again. Lanes, names and pop-ups slide between the two over about 0.4 s; reduced motion swaps at once.
- **Pop-ups**: each thing waiting on the owner sits on its project's lane as a capsule, its icon on a `surface` disc and its tag in the StatusMark tint: red (`status-bad-tag` on `status-bad-tag-bg`) for stopped or failed, yellow (`status-wait-tag` on `status-wait-tag-bg`) for questions. The newest sits at its place in time and the others flow left from it; one with no room to its left grows rightward from its icon. They pop in on load.
- Tapping a pop-up scrolls to its own row in Needs you and lights it in `map-window` for about 1.5 s; several rows (the three questions) light together. Needs you stays one list, in order of waiting.
- Tapping a lane opens its project.
- {SRC}
""".replace("{SRC}", SRC), script="document.querySelectorAll('.dk-deskmap .ln').forEach(function (g) { var t = g.querySelector('.nm'), c = g.querySelector('.bdc'), n = g.querySelector('.bd'); if (!c) return; var x = +t.getAttribute('x') + t.getComputedTextLength() + 13; c.setAttribute('cx', x); n.setAttribute('x', x); });")

# home, grouped by what waits (round 4, answers 11 and 12): the desk's real records as of 14 November, 17:25
NOW_M = 14 * 1440 + 17 * 60 + 25
def _m(d, hm): h, m = hm.split(":"); return d * 1440 + int(h) * 60 + int(m)
STRIP = {"tl": [(14, "15:42", "bad"), (14, "14:46", "merge"), (14, "13:54", "merge"), (14, "12:07", ""), (14, "12:04", "merge"), (14, "01:05", ""), (13, "16:10", "")],
         "wd": [(4, "20:53", "bad")],
         "om": [(14, "04:56", "merge"), (14, "02:55", "merge"), (14, "01:16", "merge")],
         "ml": [(14, "01:06", "merge"), (14, "01:02", "merge"), (13, "23:45", "merge")],
         "pf": [(12, "16:03", "merge")]}
def strip(pid, W=260):
    x0, x1 = 4, W - 8
    X = lambda m: x1 - math.sqrt(min(14, (NOW_M - m) / 1440) / 14) * (x1 - x0)
    o = f'<line class="ln" x1="{x0}" x2="{x1}" y1="14" y2="14"/>'
    for d, hm, c in STRIP[pid]:
        o += f'<circle class="ev {c}" cx="{X(_m(d, hm)):.1f}" cy="14" r="{4.5 if c == "bad" else 3}"/>'
    o += f'<circle class="now" cx="{x1}" cy="14" r="3"/><text class="ax" x="{x0}" y="4">31 Oct</text><text class="ax" x="{x1}" y="4" text-anchor="end">now</text>'
    return f'<span class="dk-strip" aria-hidden="true"><svg width="{W}" height="20" viewBox="0 0 {W} 20">{o}</svg></span>'
def prow(pid, g, name, n, tm, what):
    return (f'<button class="dk-prow" aria-label="Open {name}">{g}<span class="tx"><span class="l1">{name}' + (f'<span class="dk-badge">{n}</span>' if n else '') +
            f'<span class="tm">{tm}</span></span><span class="l2">{what}</span>{strip(pid)}</span>{ic("caret-right", "bold", "rc")}</button>')
def wrow(icon, title, hold, age, long=False):
    return (f'<button class="dk-wrow"><span class="ic">{ic(icon)}</span><span class="tx">' + ('<span class="dk-tag bad">Longest wait</span>' if long else '') +
            f'<span class="t">{title}</span><span class="h">{hold}</span></span><span class="ct">{age}</span>{ic("caret-right", "bold", "rc")}</button>')
QUIET_DOT = '<span class="dk-qdot"><i></i></span>'
WG = ('<div class="dk-stage col" style="width:393px;max-width:100%;box-sizing:border-box;gap:10px;flex-wrap:nowrap">'
      '<p class="dk-sum"><b>5 things wait on you</b>, in 2 projects. 3 projects are quiet.</p>'
      '<section class="dk-wgroup">' + prow("wd", gauge(0, "wait", '<span class="pn">1</span>'), "Home-screen widget", 1, "4 Nov", "Discovery: its readiness check failed on 4 November. Your call.")
      + wrow("flag", "The widget failed its readiness check: resubmit or stop?", "Holds up Home-screen widget’s Discovery phase", "9 days", True) + '</section>'
      '<section class="dk-wgroup">' + prow("tl", gauge(14, "wait", '<span class="pn">2</span>'), "The timeline", 4, "15:42", "Design: the spec stopped again after three plan reviews. Your call.")
      + wrow("hand-palm", "S-011 failed three plan reviews: what happens next?", "Holds up M6, M7, M8", "1 h 43 min")
      + wrow("chat-circle-text", "Which phone widths must the timeline fit?", "Holds up M7, M8", "2 h 39 min")
      + wrow("chat-circle-text", "Is the spec’s reading of “each thing reaches my phone” enough for M8?", "Holds up M8", "2 h 39 min")
      + wrow("chat-circle-text", "Let the spec writer see the experiment files and your answers?", "Holds up M6, M7, M8", "2 h 39 min") + '</section>'
      '<section class="dk-quiet"><button class="dk-prow quiet" aria-expanded="true">' + QUIET_DOT + '<span class="tx"><span class="l1">Nothing waits on you in operating model, Model-Lab, portfolio</span></span>' + ic("caret-right", "bold", "rc") + '</button>'
      + prow("om", QUIET_DOT, "operating model", 0, "04:56", "The spec-number fix is released as 3.7.3.") + prow("ml", QUIET_DOT, "Model-Lab", 0, "01:06", "Four pull requests merged overnight.")
      + prow("pf", QUIET_DOT, "portfolio", 0, "12 Nov", "Quiet since 12 November.") + '</section></div>')
comp("WaitGroup", "Desk", 1100, WG,
 """# WaitGroup

Home, grouped by what waits on the owner: one summary sentence, then a group for each project with something waiting, then the quiet projects folded into one row. It replaces the project cards and the separate Needs you list on home, and the desk map tried in mockup v14. Chosen by the owner on 16 November 2026 (decisions/questions/P-005-design-round-4.md: answer 9, "Does the home page really work?"; answer 11, "C is where I’m leaning but I feel like it’s missing something"; answer 12, "C2: what each answer holds up (Recommended), C3: a slim strip of what mattered").

- **The sentence**: 17 `text-1`, the count in semibold: how many things wait, in how many projects, and how many projects are quiet.
- **A group** is one `surface` block, radius 18, 12 inside: the project's row, then its waiting rows. Groups are ordered by their longest wait, oldest first.
- **The project row**: the current phase's Gauge with its number (v13's rule: milestones reached, yellow while anything waits), the name in 16 semibold with the waiting count in the blue badge, when it last moved at the right in 13 `text-2`, its one line in 14 `text-2`, and under it the strip. Tapping it opens the project.
- **The strip**: the last two weeks, 31 October to now, the time stretched toward now (square root), a 3-wide `groove` line; only the events that matter: merges as `main-mark` dots, a stop or gate waiting on the owner in `status-bad-dot`, a question waiting in `status-wait-dot`, others `text-3`; now in `accent-select`. Axis words in 9.5 `text-3`.
- **A waiting row**: the kind's icon, the question in 15 `text-1` on up to two lines, under it what it holds up in 12.5 `text-2` ("Holds up M6, M7, M8", or the phase when it feeds no milestone), its age at the right. The longest wait on the desk, a week or more, wears a red "Longest wait" tag above its question. Each thing waiting is shown once on home.
- **The quiet row**: a grey dot and "Nothing waits on you in …"; tapped, it opens the quiet projects as project rows, each with its strip. Shown here open.
- {SRC}
""".replace("{SRC}", SRC))

def wrap_words(t, ch, mx):
    out, cur = [], ""
    for w in t.split():
        if not cur or len(cur) + 1 + len(w) <= ch: cur = (cur + " " + w).strip(); continue
        out.append(cur); cur = w
    if cur: out.append(cur)
    if len(out) > mx: out = out[:mx]; out[-1] = out[-1][:max(1, ch - 1)] + "&#8230;"
    return [l if len(l) <= ch else l[:ch - 1] + "&#8230;" for l in out]
# the branch map fitted to a selected milestone (round 5, answer 4): M6 only, every event an icon, the events in view spread with words
def milestone_map(view=("15:14", "15:23", "15:36", "15:42"), vw=393):
    PAD, LANE = 22, 50
    sp = [MAP_SP[0], MAP_SP[2]]
    evs = [dict(sp=si, t=_t(d, hm), hm=hm, k=k, st=st, ttl=tt) for si, (_, es) in enumerate(sp) for (d, hm, k, st), tt in zip(es, TITLES[si])]
    evs += [dict(sp=1, t=10**7 + j, hm="", k=k, st="plan", ttl=tt) for j, (k, tt) in enumerate([("commit", "Spec revised, round 4"), ("review", "Review, round 4"), ("decision", "S-011 frozen")])]
    evs.sort(key=lambda e: e["t"])
    ins = [j for j, e in enumerate(evs) if e["sp"] == 1 and e["hm"] in view]; a, b = ins[0], ins[-1]; n = len(evs)
    M = min(vw - 120, (b - a) * 68); start = vw / 2 - M / 2                  # the window in the centre (round 5, answer 7)
    if a == 0: start = PAD + 14
    elif b == n - 1: start = vw - PAD - 14 - M                               # except at either end
    for j in range(a, b + 1): evs[j]["x"] = start + M * (j - a) / max(1, b - a)
    for j in range(a): evs[j]["x"] = PAD + (start - 30 - PAD) * j / max(1, a - 1)
    for j in range(b + 1, n): evs[j]["x"] = start + M + 30 + (vw - PAD - start - M - 30) * (j - b - 1) / max(1, n - b - 2)
    YM = 26 + LANE; y = YM - LANE; H = YM + 54                               # +14: the strip of words under main (round 6, answer 7)
    p = f'<path class="g main" d="M0 {YM} H{vw}"/>'; st_ = ""; lb = ""; fl = ""
    for si, (lab, _) in enumerate(sp):
        es = [e for e in evs if e["sp"] == si]; on = [e for e in es if e["k"] != "merge"]
        x0, x1 = es[0]["x"], on[-1]["x"]
        p += f'<path class="g" d="M{x0 - 16:.1f} {YM} C{x0 - 8:.1f} {YM} {x0 - 8:.1f} {y} {x0:.1f} {y} H{x1:.1f}"/>'
        for j, e in enumerate(es):
            main = e["k"] == "merge"; cy = YM if main else y
            if main:
                px = es[j - 1]["x"] if j else e["x"] - 16
                p += f'<path class="g" d="M{px:.1f} {y} C{(px + e["x"]) / 2:.1f} {y} {(px + e["x"]) / 2:.1f} {YM} {e["x"]:.1f} {YM}"/>'
            cls = " ".join(c for c in ["main" if main else "", e["st"]] if c)
            near = min([abs(q["x"] - e["x"]) for q in evs if q is not e and (q["k"] == "merge") == main] + [99])
            sc = 1 if near >= 20 else .72; r = 10.5 * sc; s_ = 12 * sc
            svg = ic(EVI[e["k"]], cls="ic " + cls).replace('<svg class', f'<svg x="{e["x"] - s_ / 2:.1f}" y="{cy - s_ / 2:.1f}" width="{s_:.1f}" height="{s_:.1f}" class', 1)
            st_ += f'<circle class="disc {cls}" cx="{e["x"]:.1f}" cy="{cy}" r="{r:.1f}"/>{svg}'
            if e["sp"] == 1 and e["hm"] in view:
                w = min([abs(q["x"] - e["x"]) for q in evs if q is not e and q["sp"] == 1 and q["hm"] in view] + [76]); ch = int((w - 6) / 5.6)
                ls = wrap_words(e["ttl"], ch, 3)                                    # round 6, answer 5: the title alone, wrapped
                fl += f'<text class="fl wr" x="{e["x"]:.1f}" y="{cy + 21}">' + "".join(f'<tspan x="{e["x"]:.1f}"{" dy=&quot;10.5&quot;" if i else ""}>{l}</tspan>' for i, l in enumerate(ls)).replace("&quot;", '"') + '</text>'
        lb += f'<text class="lb" x="{x0:.1f}" y="{y - 9}">{lab}</text>'
    lo = 40.0                                                                # every event on main carries its words, spread along main
    for e in sorted([e for e in evs if e["k"] == "merge"], key=lambda e: e["x"]):
        w = len(e["ttl"]) * 5.4 + 8; lx = max(e["x"], lo + w / 2); lo = lx + w / 2
        fl += (f'<path class="ml-lead" d="M{e["x"]:.1f} {YM + 11} C{e["x"]:.1f} {YM + 15} {lx:.1f} {YM + 11} {lx:.1f} {YM + 15}"/>'
               f'<text class="fl ml" x="{lx:.1f}" y="{YM + 24}">{e["ttl"]}</text>')
    vis = [e for e in evs if e["sp"] == 1 and e["hm"] in view]; a, b = vis[0]["x"] - 30, vis[-1]["x"] + 30
    win = f'<rect class="win" x="{a:.1f}" y="{y - 22}" width="{b - a:.1f}" height="{LANE + 44}" rx="10"/>'
    chip = f'<button class="dk-mapchip" aria-label="Show the whole phase on the map">2.7 M6{ic("x", "bold")}</button>'
    return (f'<div class="dk-mapbar"><div class="dk-mapvp" style="position:relative"><svg class="dk-map" width="{vw}" height="{H}" viewBox="0 0 {vw} {H}" role="img" aria-label="Branch map of milestone M6">'
            f'{win}{p}{st_}{lb}{fl}<text class="lb main" x="6" y="{YM + 19}">main</text></svg>{chip}</div></div>')
TITLES = [["First draft", "Failed", "Spec revised", "Failed", "Stop card 4", "PR #443", "Write a new spec", "PR #444"],
          ["New spec S-011", "First draft", "Failed, round 1", "Spec revised", "PR #446", "Failed, round 2", "Spec revised again", "Failed, round 3", "Stop card 5"]]
comp("MilestoneMap", "Desk", 320,
 '<div class="dk-stage col" style="max-width:393px;padding:16px 0">' + milestone_map() + '<p class="dk-note" style="padding:0 16px">M6 selected: its two sprints fill the width, every event an icon, the three planned ones as open rings at the right. The four events in view below spread apart under the window, in the centre, each with its short title wrapped onto up to three lines (round 6); what came before squeezes to the left, the planned events to the right. The chip&#8217;s cross brings back the whole phase.</p></div>',
 """# MilestoneMap

The BranchMap fitted to one milestone. Chosen by the owner on 16 November 2026 (decisions/questions/P-005-design-round-5.md: answer 1, "can we make it so whenever a milestone is selected, the branch map fits to the events in that milestone and expands the dots to our icons with descriptions if we can fit them?"; answer 4, "C: fit, spread what's in view").

- **Selecting**: tapping a milestone's row selects it (and opens it). The page opens with the milestone in progress selected. Folding the selected milestone, or the chip's cross, brings back the whole phase (BranchMap).
- **Fitted**: only the selected milestone's sprints, across the full width with nothing to pan; lanes 50 apart, so words fit under the icons. Every event wears its icon on a disc; planned events sit at the right as open rings (`text-3` ring on `ground`).
- **Spread what is in view**: the events shown in the list below spread 68 apart under the soft window, each with its short title in 9.5 medium `text-1`, wrapped by whole words onto up to three lines 10.5 apart, under the icon; no kind word, since the icon says it (17 November 2026, decisions/questions/P-005-design-round-6.md: answer 2, a comment on v21, "Can we wrap text within the blue box?"; answer 5, "B: only the title, wrapped (Recommended)"). The map keeps its height. As the list scrolls, the spread follows.
- **The window in the centre**: it sits in the middle of the map; what came before is spread evenly over the left side and what comes after over the right, so you always see both. At either end of the milestone it slides to that edge, so no half sits empty (round 5, answer 6: "What are your thoughts on always pulling the highlighted section to the center of the slider so you can see the before and after?"; answer 7, "2: centred, except at ends"). Where it sits no longer says how far along the milestone you are; an icon closer than 20 to its neighbour shrinks to 72%.
- **Words on main** (17 November 2026, decisions/questions/P-005-design-round-6.md: answer 6, "Any situation where something touches main branch should get a label. Anything not on main should only get labels if it is inside the blue box."; answer 7, "option 2 please"): every event on main carries its short title wherever it sits, in one row in a 14-high strip under main, in 9.5 medium `text-1`; each label sits as near its icon as it can without touching the one before (from x 40, clear of the word "main"), joined to it by a thin 1.2 `text-3` line. A sprint's events carry words only inside the window.
- **The chip**: the milestone's number and id in 11.5 semibold on `fill`, bottom right of the map, with a cross.
- Colour as in BranchMap and StatusMark: red failed, yellow waiting on you, Now blue, main dark.
- {SRC}
""".replace("{SRC}", SRC))

# why each event happened (round 5, answer 5): the story between events
def why(t): return f'<div class="dk-why"><span class="ar">{ic("arrow-elbow-down-right", "bold")}</span><p><b>Why:</b> {t}</p></div>'
WHYC = ('<div class="dk-stage col" style="max-width:393px"><div>'
  + mark_ev("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator") + why("Three failed reviews trip the stop rule, so the orchestrator stopped and asked you what next.")
  + mark_ev("review", "bad", "Failed", "15:36", "Plan review failed, round 3", "reviewer (plan)") + why("Review again. The experiments still hadn&#8217;t moved, because the spec writer was never given them.")
  + mark_ev("commit", "ok", "Done", "15:23", "Spec revised again", "spec writer") + why("The spec writer worked through six actions to answer round 2; one stayed blocked.")
  + mark_ev("step", "bad", "1 blocked", "", "The spec writer&#8217;s plan · 5 of 6 done", "spec writer", label="2.7.2.5")
  + '</div><p class="dk-note">Read down, it is the story of the spec: each sentence says how the event below led to the one above. The agent&#8217;s plan stays as the detail of how. Reasons are examples until the records carry them.</p></div>')
comp("WhyLine", "Desk", 560, WHYC,
 """# WhyLine

Replaced by EventBubble on 17 November 2026 (round 5, answers 10 and 11); kept for the record.

Why an event happened, in one plain sentence under it, so the plan reads as a story while you scroll. Chosen by the owner on 16 November 2026 (decisions/questions/P-005-design-round-4.md, answer 17: "the one thing I always struggle understanding is how actions task events feed into one another. So when I’m perusing the plan I will want to see the context behind how or why things are happening the way they are?"; decisions/questions/P-005-design-round-5.md, answer 5, "C: the story between events").

- **Under each event that happened**, after its "by" line: an elbow arrow turned upward in `text-2`, then the sentence on a 1.5 dotted `text-3` line that runs down toward the event before it.
- **The sentence**: "Why:" in 13 semibold `text-1`, then one plain sentence in 13 `text-2`, naming what led to this event and, where it matters, why it went the way it did. No ids unless the owner knows them by name.
- **With the plan**: the ActionPlan stays where it is, between the two events, as the detail of how; the WhyLine above it says why in one line.
- **Planned events** carry a NeedsList instead: what must happen first. Together the two say what led here and what comes next.
- Reasons are not yet on record; until an agent writes its own "why" with each event, a mockup's sentences are examples, marked so.
- {SRC}
""".replace("{SRC}", SRC))

# the event's tags and bubble (round 5, answers 10 to 14): Needs and Why on the event, a checklist bubble, the tree, the chain
def ev_tags(kind, st, tag, t, title, who, tags, ring=False, chain=False):
    cls = " ring" if ring else ""; cls += " chain" if chain else ""
    return (f'<div class="dk-ev"><span class="dk-ev-ico{cls}">{ic(EVI[kind])}' + (f'<span class="dk-mark {st}">{MK[st]}</span>' if st in MK else '') + '</span>'
            f'<div class="tx"><div class="l1"><b>{kind.title()}</b><span class="dk-tag {st if st in ("wait", "bad") else ""}">{tag}</span>{tags}<span class="tm">{t}</span></div>'
            f'<div class="l2">{title}</div><div class="l3">by {who}</div>')
def bub_item(st, words, state, deep=False):
    mk = {"ok": ic("check", "bold"), "wait": ic("hourglass-medium", "fill"), "bad": ic("warning", "fill")}.get(st, '<span style="width:10px;height:10px;border-radius:5px;box-shadow:inset 0 0 0 1.5px var(--text-3)"></span>')
    return f'<div class="it {st}"><span class="mk">{mk}</span><span class="w">{words}</span><span class="s">{state}</span>' + (ic("caret-right", "bold", "i chev") if deep else '') + '</div>'
LINK = ic("link", "bold")
EVB = ('<div class="dk-stage col" style="max-width:393px"><div>'
  + ev_tags("commit", "", "Planned", "", "Spec revised, round 4", "spec writer · planned · an example", f'<span class="dk-tg bad on">{LINK}Needs 3</span>', ring=True, chain=True)
  + '<div class="dk-bub"><div class="hd">Before this can happen <span>0 of 3 done</span></div>'
  + bub_item("wait", "Your answer to stop card 5", "on you", True) + bub_item("wait", "Your answers to PR #446&#8217;s three questions", "on you", True)
  + bub_item("bad", "The experiments moved to S-011", "blocked") + '<div class="then">Then: <b>Plan review, round 4</b></div></div></div></div>'
  + ev_tags("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator", '<span class="dk-tg">Why</span>', chain=True) + '</div></div>'
  + ev_tags("review", "bad", "Failed", "15:36", "Plan review failed, round 3", "reviewer (plan)", '<span class="dk-tg on">Why</span>')
  + '<div class="dk-bub"><b>Why:</b> Review again. The experiments still hadn&#8217;t moved, because the spec writer was never given them.</div></div></div>'
  + '<p class="dk-note">The Needs bubble open on a planned event: a checklist, the chevrons open the next layer in the bubble. Its chain (here Stop card 5) is ringed in blue in the list, and on the map. Below, a Why bubble open. Requirements and reasons are examples.</p></div>')
comp("EventBubble", "Desk", 620, EVB,
 """# EventBubble

What an event needs and why it happened, carried on the event itself as two small tags that open a bubble, inside a list drawn as a tree. Chosen by the owner on 16 and 17 November 2026 (decisions/questions/P-005-design-round-5.md: answer 10, "I like the tree, but I don’t like the format of the whys being embedded into everything like a step"; answer 11, "I like what you did with the whhy but originally i was asking about the needs first and such. I dont want clicking on this type of card to move the flow back"; answer 12, "I love the bubble as a way to link to the next layer - but i dont like the current format that is showing once you click it"; answer 13, "I love 1 - the only thing im wanting is to show the visual connection as the chain is selected on the branch list"; answer 14, "C: both"). It replaces NeedsList and WhyLine.

- **The tree**: one 1.5 `text-3` line runs down from an event's icon with a short elbow into each row under it; rows a level down are a size smaller and the event's title semibold. An icon with a ring (`text-3`, 1.5) has something under it: tapping it folds or opens that; folded, one quiet line says what is there.
- **Needs tag**: on the event's first line after its state, "Needs" and how many are still to happen, with a link icon. Tinted by the worst of them: `status-bad-tag` on `status-bad-tag-bg` if one is blocked, `status-wait-tag` if one waits on you, otherwise an outlined grey tag. Only on events with something unmet.
- **Why tag**: an outlined grey "Why" in 12 on events with a reason. Tapping it opens the sentence in the bubble, "Why:" in semibold.
- **The bubble**: `surface`, radius 12, a hairline and a soft shadow, a small pointer toward its tag; it opens under the event's title, one at a time; tapping elsewhere closes it. Nothing in it moves the page.
- **The checklist inside**: "Before this can happen" in 14 semibold with "0 of 3 done" at the right (for an event whose needs are all done, "What came first"), then a line each: the ActionPlan's mark (check done, yellow hourglass on you, red warning blocked, open ring not started), the need in plain words, and who or what it waits on in 12 at the right ("on you", "blocked", "done"), tinted to match. "Then:" and what it lets happen close it.
- **The next layer**: a need with needs of its own has a chevron; tapping it opens that layer inside the same bubble, with a trail at the top (the earlier layers in `accent-text`, tappable) to step back.
- **The chain**: while the bubble is open, the event, the layers opened and what the current layer needs are ringed in `accent-select` on the MilestoneMap, joined by dotted arcs over the lanes, and in the list, joined by a dotted line in the left margin; everything else fades. Closing the bubble clears it.
- Requirements and reasons are not yet on record; until agents write them, a mockup's are examples, marked so.
- {SRC}
""".replace("{SRC}", SRC))

# a project's floating header (round 4, answers 13 to 16): one slim bar, the slim pills, the branch map and the phase row, floating together
PH_PILLS = [("The timeline", 4, True), ("Home-screen widget", 1, False), ("operating model", 0, False), ("Model-Lab", 0, False), ("portfolio", 0, False)]
PHEAD = ('<div class="dk-stage col" style="width:393px;max-width:100%;box-sizing:border-box;padding:0;flex-wrap:nowrap"><div class="dk-phead">'
  f'<div class="bar"><button class="dk-circ glass sm" aria-label="All projects">{ic("caret-left", "bold")}</button>'
  '<div class="tx"><h1>The timeline</h1><div class="asof"><i></i>Live · as of <b>17:25 UTC</b></div></div>' + capsule(5) + '</div>'
  '<div class="dk-chips named slim" role="group" aria-label="Projects">' + "".join(
    f'<button class="dk-chip" aria-pressed="{str(on).lower()}"><span class="label">{l}</span>' + (f'<span class="dk-count">{c}</span>' if c else '') + '</button>' for l, c, on in PH_PILLS) + '</div>'
  + branch_map() + '<div class="dk-phases" role="group" aria-label="Phases" style="padding:8px 16px 4px;width:auto">' +
  "".join(f'<button class="dk-phase"{" aria-current=&quot;true&quot;" if cur else ""}>{gauge(p_, st, f"<span class=pn>{n}</span>")}<span>{nm}</span></button>' for n, nm, p_, st, cur in PH_ROW).replace("&quot;", '"') +
  '</div></div><p class="dk-note" style="padding:12px 16px">All of this floats at the top of a project&#8217;s page as you scroll: about 275 points on a 393 by 852 phone.</p>'
  '<div class="dk-phead"><div class="bar" style="padding-left:20px">'
  '<div class="tx"><h1>Timeline</h1><div class="asof"><i></i>Live · as of <b>17:25 UTC</b></div></div>' + capsule(5) + '</div></div>'
  '<p class="dk-note" style="padding:12px 16px">Home (round 6): the same bar without Back, floating alone at about 57 points; the search and the rest of home scroll under it.</p></div>')
comp("ProjectHeader", "Desk", 520, PHEAD,
 """# ProjectHeader

A project's page has one floating header: a slim bar with the title and status, the project pills right under it, then the BranchMap and the PhaseRow, all in one glass band that stays at the top as the page scrolls. Chosen by the owner on 16 November 2026 (decisions/questions/P-005-design-round-4.md: answer 13, "The project pills need to be part of the floating header as well."; answer 14, "Option B but you need to get rid of that gap of space between the title and pills. Honestly we can maybe shrink the title and update status and just convert it into a sleek header that stays with the pills and branch chart"; answer 16, option 1, "I like this option.").

- **The bar**, about 50 high: a 38 round Back on the left (glass); the project's name in 17 bold `text-1` with the status under it in 12 `text-2` ("Live · as of 17:25 UTC", the live dot in its colour; "read 1 min ago" drops here); the bell and More capsule at the right, a little smaller than on home (86%).
- **The pills**, right under the bar with no gap: the named FilterChips, slimmer (32 high, 14 type), in one row that scrolls sideways; the project you are in is picked out, with its waiting count.
- **Then the BranchMap and the PhaseRow**, as before.
- The whole band is `surface-floating`, blurred, with a `separator` hairline below; it is sticky at the top of the page from the first scroll. The large title no longer appears on a project's page.
- **Home takes the bar too** (17 November 2026, decisions/questions/P-005-design-round-6.md: answer 1, a comment on v21's home, "Floating Header here too"; answer 4, "A: the slim bar only (Recommended)"): the same slim bar without Back, "Timeline" in 17 with the status under it in 12, the bell and More; it floats alone in the glass band, about 57 high. The search, the summary sentence and the groups scroll under it. LargeTitle no longer appears on the desk.
- {SRC}
""".replace("{SRC}", SRC))

# what an event still needs (round 5, answers 1 to 3): C1's rows with C2's checklist, and the crossover with the plan
NMK = {"ok": ("ok", ic("check", "bold")), "wait": ("wait", ic("hourglass-medium", "fill")), "bad": ("blocked", ic("warning", "fill")), "pend": ("next", "")}
def need_row(st, kind, word, tag_st, tag, title, unlock=False):
    mk = f'<span class="mk un">{ic("arrow-elbow-down-right", "bold")}</span>' if unlock else f'<span class="mk {NMK[st][0]}">{NMK[st][1]}</span>'
    return (f'<li>{mk}<span class="dk-ev-ico">{ic(EVI[kind])}</span><span class="tx"><span class="l1"><b>{word}</b>'
            f'<span class="dk-tag {tag_st}">{tag}</span></span><span class="l2">{title}</span></span></li>')
def needs_list(rows, unl, done):
    return ('<div class="dk-needs"><div class="nh">Needs first<span>' + f'{done} of {len(rows)} done</span></div><ol>' + "".join(need_row(*r) for r in rows) + '</ol>'
            + ('<div class="nh">Then unlocks</div><ol>' + "".join(need_row("", *r, unlock=True) for r in unl) + '</ol>' if unl else '') + '</div>')
def plan_ev(kind, title, who):
    return (f'<div class="dk-ev"><span class="dk-ev-ico" style="background:var(--ground);box-shadow:inset 0 0 0 1.5px var(--text-3)">{ic(EVI[kind])}</span>'
            f'<div class="tx"><div class="l1"><b>{kind.title()}</b><span class="dk-tag">Planned</span></div><div class="l2">{title}</div><div class="l3">by {who} · planned · an example</div></div></div>')
NEEDS = ('<div class="dk-stage col" style="max-width:393px"><div>'
  + plan_ev("commit", "Spec revised, round 4", "spec writer")
  + needs_list([("wait", "stop", "Stop", "wait", "Waiting on you", "Stop card 5"),
                ("wait", "merge", "Merge", "wait", "Awaiting your answers", "Merged PR #446: three questions for you"),
                ("bad", "step", "Action 2.7.2.5.5", "bad", "Blocked", "Move the experiments to the new spec")],
               [("review", "Review", "", "Planned", "Plan review, round 4")], 0)
  + mark_ev("stop", "wait", "Waiting on you", "15:42", "Stop card 5", "orchestrator")
  + '</div><div class="dk-step"><div class="hd">2.7.2.5 · The spec writer · the plan, crossing over</div><ol class="dk-plan"><li class="blocked"><span class="mk blocked">' + ic("warning", "fill") + '</span>'
  '<div class="ti"><span class="num">5.5</span>Move the experiments to the new spec</div><div class="why">They prove the milestone, but still point at the old spec.</div>'
  '<span class="by">' + ic("arrow-elbow-down-right", "bold") + '<span>Needed by <b>Spec revised, round 4</b></span></span></li></ol></div>'
  '<p class="dk-note">A planned event with three things still to happen first: two wait on you, one is an action of the plan that is blocked. Done events show nothing extra. Requirements are examples until the records carry them.</p></div>')
comp("NeedsList", "Desk", 690, NEEDS,
 """# NeedsList

Replaced by EventBubble on 17 November 2026 (round 5, answers 10 to 14); kept for the record.

What an event still needs before it can happen, and what it then unlocks, hung from the event as a short checklist. Chosen by the owner on 16 November 2026 (decisions/questions/P-005-design-round-5.md: answer 1, "option C is close, we just need to show it in a slightly different more consistent and easily graspable manner"; answer 2, "I think we mix c1 and c2. I like the look of c1, I like the checklist feel of c2"; answer 3, "Yes, take the mix").

- **Only where something is unmet.** An event whose requirements are all done shows nothing extra; why done things happened is a separate question.
- **Hung from the event**: indented to the event's icon, a 1.5 `text-3` line down the left.
- **"Needs first"** in 12 semibold caps `text-2`, with "0 of 3 done" at the right in plain 12.
- **Each requirement is a row**, as the event it points to looks, smaller: the ActionPlan's check column on the left (a check done, a yellow hourglass waiting on you, a red warning blocked, an open ring planned), the kind's icon on a 22 `fill` disc with no corner mark (the check column carries the state), the kind in 14 semibold with the same StatusMark tag that event wears, then its title in 14 `text-2`. Rows are split by the `separator-surface` hairline. Tapping one goes to that event, opening what holds it, and lights it for a moment.
- **"Then unlocks"**: the events that need this one, the same rows with an elbow arrow in place of the check.
- **The crossover with the plan**: a requirement that is an action of an agent's plan reads as that action ("Action 2.7.2.5.5", the list-checks icon), and that action in the ActionPlan carries "Needed by" and the event, in a small `fill` chip that goes to it.
- The records do not yet say which event needs which; until they do, a mockup's requirements are examples, marked so.
- {SRC}
""".replace("{SRC}", SRC))

HOME = f'''<div class="dk-stage phone">
  <div class="dk-status">9:41</div>
  <div class="dk-topbar"><span></span>{capsule(2)}</div>
  <div style="padding:32px 16px 0"><h1 class="dk-title">Timeline</h1></div>
  <div style="display:flex;gap:8px;padding:16px 0 0 16px;overflow:hidden">''' + "".join(f'<div class="dk-doc"><div class="t">{t}</div><div class="pg">' + '<span></span>' * 9 + '</div></div>' for t in ("Handoff 11", "S-011 spec", "Craft audit")) + f'''</div>
  <div style="padding:12px 16px 0"><div class="dk-list">{row("tray", "Stop card 5 for S-011")}{row("flag", "Answer the colour question")}</div></div>
  <div style="padding:12px 16px 0"><h2 class="dk-head"><span>Projects</span>{ic("caret-right", "bold", "chev")}<span class="grow"></span>{ic("dots-three", "bold", "more")}</h2></div>
  <div style="padding:0 16px"><div class="dk-list">{row("squares-four", "Service-Desk", 2)}{row("squares-four", "Model-Lab")}</div></div>
  <div class="dk-dock">{tabbar()}<button class="dk-round glass" aria-label="Go to now">{ic("record", "bold")}</button></div>
</div>'''
comp("DeskHome", "Compositions", 852, HOME,
 """# DeskHome

The Desk's home screen assembled from the elements on a 393 by 852 phone, laid out like Craft's Home (ref 11), to judge positions. A composition, not a new element.

- Status bar 54; the capsule 6 below it; the large title at y 136; search at y 188; recent documents as a carousel; Needs you rows; Projects as a section with rows; the tab bar and the round Now button floating at the foot.
- To move something, comment on this card with what should go where.
""", width=393)

# round 7 (decisions/questions/P-005-design-round-7.md)
comp("SessionLink", "Desk", 390, '<div class="dk-stage col" style="max-width:393px">\n  <div style="display:flex;gap:8px;align-items:center"><span class="dk-sl claude"><i class="d"></i>Claude</span><span class="dk-sl">Run</span><span class="dk-sl">PR</span></div>\n  <p class="dk-note">Claude when a conversation stands behind the event; otherwise the run, then the pull request.</p>\n  <div><div style="display:flex;align-items:baseline;gap:6px;font:600 15px/19px var(--font-sans);color:var(--text-1)">Review <span class="dk-tag bad">Failed</span><span class="dk-sl claude on"><i class="d"></i>Claude</span><span style="margin-left:auto;font:400 13px var(--font-sans);color:var(--text-2)">15:14</span></div>\n  <div style="font:400 15px/19px var(--font-sans);color:var(--text-1)">Plan review failed, round 2</div>\n  <div class="dk-slbub"><button class="dk-x" aria-label="Close"><svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/></svg></button><div class="acts first"><a class="open" href="#">Open in Claude<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a class="alt" href="#">The run on GitHub<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div><div class="k"><span class="dk-sl claude" style="box-shadow:none;padding:0"><i class="d"></i></span>A Claude session · Chief of Staff</div><div class="w">This step ran on its own on GitHub. The Claude session at work on this project then:</div><div>P-005: check #444 and the loop on stop card 4; follow S-011 through its plan reviews; file the rulings its round-2 review raises</div><div class="w">Started 14 Nov 13:52 · 15 Nov 19:55 · matched by time</div></div></div>\n</div>', '# SessionLink\n\nWhere an event happened, one tap away. Chosen by the owner on 24 November 2026 (decisions/questions/P-005-design-round-7.md: answer 2, "structure the desk with links back to the Claude sessions where the things happened"; answer 4, "provide links back to the Claude conversation when available, then when not to the GitHub agent run result or whatever is available there"; answer 5).\n\n- **One tag per event**, on its first line beside Why: **Claude** (with a blue dot) whenever a conversation stands behind the event, otherwise **Run**, otherwise **PR**.\n- **Claude first.** The session that did it; for a pipeline step, which runs on its own on GitHub, the Chief of Staff session at work on the project when it ran (matched by time from the session lines); for the owner\'s merge, the session that prepared it.\n- **The bubble** says what that session set out to do, when it started and ended, and what else on the page it touched; its button opens the conversation, and the run or pull request is a quieter link beside it.\n- The links are real: sessions from the commits\' `Agent-Session:` trailers and `sessions/chief-of-staff/`; runs and pull requests from GitHub. A pipeline run is a log, not a conversation.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')

# round 7 (decisions/questions/P-005-design-round-7.md)
comp('ContextView', "Desk", 560, '<div class="dk-stage col" style="max-width:393px">\n<ol class="dk-cx">\n<li class="l1"><span class="no">1</span><span class="t"><b>Discovery</b></span></li>\n<li class="l1 gate"><span class="pip"></span><span class="t">Design gate · you said proceed</span><span class="dk-sl">PR</span></li>\n<li class="l1 cur"><span class="no">2</span><span class="t"><b>Design</b> <span style="color:var(--accent-text);font-size:13px;font-weight:600">now</span></span></li>\n<li class="l2"><span class="no">2.1</span><span class="t">Done defined in real scenarios</span></li>\n<li class="l2"><span class="no">2.2</span><span class="t">M6 The records can carry the timeline</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l3"><span class="no">2.2.2</span><span class="t">Spec S-011</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l4"><span class="pip ok"></span><span class="t">Spec revised again</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l4"><span class="pip bad"></span><span class="t">Plan review failed, round 3</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l4"><span class="pip now"></span><span class="t">Stop card 5</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l2 nowrow"><span class="pip now"></span><span class="t">Now · Stop card 5: what happens next?</span><span class="dk-sl claude"><i class="d"></i>Claude</span></li>\n<li class="l2"><span class="no">2.4</span><span class="t">A plan that passed review</span></li>\n<li class="l1 gate"><span class="pip"></span><span class="t">Build gate · yours</span></li>\n<li class="l1"><span class="no">3</span><span class="t"><b>Build</b></span></li>\n</ol>\n<div style="display:flex;align-items:center;gap:10px"><span class="dk-round cx" aria-label="Now, Context view on"><svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 256 256" fill="currentColor"><path d="M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm0-148a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64Zm0,104a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/></svg></span><p class="dk-note" style="width:auto">Hold the round button to turn it on or off. A tap still jumps to Now.</p></div>\n</div>', '# ContextView\n\nThe project at a glance, held from the round button. Chosen by the owner on 24 November 2026 (decisions/questions/P-005-design-round-7.md: answer 4, "a page toggle ... that filters the view to a scaled down timeline with simple motion that shows our same current phase/milestone/ task etc but simple the number and title plus the link ... Call this context view"; answer 5, "A: current phase open (Recommended)").\n\n- **Turned on and off by holding the RoundButton** (about half a second); a tap still jumps to Now. The button turns blue while it is on, and a small label says which view you are in. On a keyboard, Shift with Enter or Space.\n- **What it shows:** the same order and numbers as the full list (ReadingOrder). Every phase and gate is one line; the current phase opens to its milestones, sprints and events. Each row is a number (events have none, a status dot instead), a title, and its SessionLink. A milestone or sprint links to the Claude session most of its events link to; a gate links to the owner\'s ruling.\n- **What steps aside:** the branch map and the phase row; the slim bar, the project pills and the tab bar stay.\n- **Motion:** the list settles in from slightly larger, each row a beat after the one above, then lands on Now. The reduced-motion setting turns it off.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')

# round 7, answers 8 to 15 (decisions/questions/P-005-design-round-7.md)
comp("LevelRails", "Desk", 600, '<div class="dk-stage col" style="max-width:393px"><div class="dk-rl"><div class="ph"><div class="t"><span class="w">Phase</span><b>Design</b><span class="now">now</span><span class="pc">14%</span></div><div class="s">1 of 7 milestones reached · 4 things wait on you</div><div class="strip"><i class="ok" data-no="2.1"></i><i class="bad cur" data-no="2.2"></i><i class="ok" data-no="2.3"></i><span class="nw"></span><i data-no="2.4"></i><i data-no="2.5"></i></div></div><div class="row ms"><span class="ring ok"><svg viewBox="0 0 34 34" aria-hidden="true"><circle class="trk" cx="17" cy="17" r="14"/><circle class="arc" cx="17" cy="17" r="14" stroke-dasharray="88.0 88.0" transform="rotate(-90 17 17)"/></svg><b>100</b></span><div class="tx"><div class="l1"><span class="w">Milestone</span><span class="no">2.1</span>Done defined in real scenarios</div><div class="s">Reached · 100%</div></div></div><div class="row ms"><span class="ring bad"><svg viewBox="0 0 34 34" aria-hidden="true"><circle class="trk" cx="17" cy="17" r="14"/><circle class="arc" cx="17" cy="17" r="14" stroke-dasharray="26.4 88.0" transform="rotate(-90 17 17)"/></svg><b>30</b></span><div class="tx"><div class="l1"><span class="w">Milestone</span><span class="no">2.2</span><b>M6</b> The records can carry…</div><div class="s">Stopped: three plan reviews failed · 30%</div></div></div><div class="msb"><div class="row sp"><span class="acc ok"></span><div class="tx"><div class="l1"><span class="w">Sprint</span><span class="no">2.2.1</span><b>Spec S-010</b><span class="seg ok" role="img" aria-label="100 percent complete"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i></span></div><div class="s">8 events · Merged · superseded by S-011</div></div></div><div class="row sp"><span class="acc bad"></span><div class="tx"><div class="l1"><span class="w">Sprint</span><span class="no">2.2.2</span><b>Spec S-011</b><span class="seg bad" role="img" aria-label="60 percent complete"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i><i></i><i></i><i></i></span></div><div class="s">12 events · Stopped · your call</div></div></div><div class="spb"><div class="ev"><span class="ic"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.2 8S3.8 3.5 8 3.5 14.8 8 14.8 8 12.2 12.5 8 12.5 1.2 8 1.2 8z"/><circle cx="8" cy="8" r="2"/></svg></span><div class="tx"><div class="n4">2.2.2.3</div><div class="k">Review<span class="dk-tag bad">Failed</span><span class="tm">12:29</span></div><div class="t">Plan review failed, round 1</div><div class="s">by reviewer (plan)</div></div></div><div class="ev tp"><span class="ic"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.2 8S3.8 3.5 8 3.5 14.8 8 14.8 8 12.2 12.5 8 12.5 1.2 8 1.2 8z"/><circle cx="8" cy="8" r="2"/></svg></span><div class="tx"><div class="n4">2.2.2.13</div><div class="k">Stop<span class="dk-tag wait">Waiting on you</span><span class="tm">15:42</span></div><div class="t">Stop card 5</div><div class="s">by orchestrator · waits on you</div></div></div></div></div></div><p class="dk-note">Each level steps in on its own rail, says what it is, and has its own size. Numbers run from phase to action.</p></div>', '# LevelRails\n\nHow a project\'s list tells its levels apart: rails, a label for each level, one size per level, and quiet marks. Chosen by the owner on 24 November 2026 (decisions/questions/P-005-design-round-7.md: answer 8, "a better visual delineation on the different hierarchy elements"; answer 9, "the rails, with a label of some sort and a more subtle & modern icon set with proper indentation and text sizing"; answers 10 to 15, the revisions).\n\n- **Top down** (ReadingOrder), every level numbered from phase to action: 2, 2.2, 2.2.2, 2.2.2.3, 2.2.2.7.1.\n- **The phase heading** starts at the left with no ring: PHASE, its name in 22 bold, Now and its percent; a soft grey rule under it. Under the heading, one box per milestone in the list\'s order, in its status colour (outlined if planned), a blue tick where Now sits, and the current milestone (the one the map is fitted to) raised and ringed with its number. Tapping a box goes to its milestone.\n- **A milestone**: MILESTONE, its number and name in 17 semibold; a thin 30 ring with its percent inside, no % sign. Its sprints hang from a 2-point rail through the ring.\n- **A sprint**: a thin accent bar in its status colour, SPRINT, its number and name in 15 semibold, and ten small squares to the right of the title, as many filled as tenths done, in the same colour (the owner\'s picture, docs/design/references/2026-11-24-segmented-progress.jpg, its lower style); the event count moves to the line under. Its rows hang from a neutral 1-point rail.\n- **A row under a sprint** (an event, or an agent\'s plan): its fourth number on a line of its own at the top, then the kind and tags, the title in 15 (turning points semibold), the details in 12. Icons are thin line icons with no disc, in the quieter ink; main\'s in full ink.\n- **Nothing moves**: folding or opening a row keeps the tapped row where it was on the screen.\n- Colour: only the soft status colours and the one blue.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')

# round 7, answers 8, 16 and 17 (decisions/questions/P-005-design-round-7.md)
comp("FixedCentre", "Desk", 360, '<div class="dk-stage col" style="max-width:393px"><div class="dk-fc"><div class="map"><div class="main"></div><span class="d" style="left:20%"></span><span class="d" style="left:38%"></span><span class="d on" style="left:56%"></span><span class="arw" style="left:56%"></span><span class="d" style="left:74%"></span></div><div style="position:relative;padding-left:16px"><div class="row"><div class="n4">2.2.2.2</div><div class="k">Commit</div><div class="t">First draft</div></div><span class="ptr" style="left:0;top:66px"></span><div class="row on"><div class="n4">2.2.2.3</div><div class="k">Review · Failed</div><div class="t">Plan review failed, round 1</div></div><div class="row"><div class="n4">2.2.2.4</div><div class="k">Commit</div><div class="t">Spec revised</div></div></div></div><p class="dk-note">The pointer stays put; the list moves under it. The row it meets is washed, and the map points at the same event.</p></div>', '# FixedCentre\n\nA fixed point the list scrolls past, and its match on the branch map. Chosen by the owner on 24 and 25 November 2026 (decisions/questions/P-005-design-round-7.md: answer 8, "an arrow fixed in the middle of the screen that is always identifying the phase or milestone or task or action that is in line with it. And along with it an arrow pops up on the horizontal scrolling branch timeline to match"; answer 17, "Option A for sure").\n\n- **The centre** is the middle of the list\'s window, between the floating band and the tab bar. A small pointer in the one blue sits fixed in the left margin there.\n- **The marked row** is the smallest row the centre line crosses: a phase heading, a milestone, a sprint, an event, a plan or one of its actions. It takes a light blue wash; nothing else changes.\n- **On the map**, a small blue arrow points down at the matching event: the event itself, a sprint\'s or milestone\'s first event, or the event a plan follows. It moves with the scroll and hides when the event is off the map\'s edge.\n- Hidden while the ContextView is on, and on home.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')

# round 7, answers 18 and 19 (decisions/questions/P-005-design-round-7.md)
comp("MilestoneSelect", "Desk", 200, '<div class="dk-stage col" style="max-width:393px"><div class="dk-msel"><span class="sel" style="left:44%;right:6%"></span><span class="lb" style="left:12px;top:16px">2.2.2 S-011</span><span class="ln" style="left:12px;right:30%;top:32px"></span><span class="d" style="left:8%;top:33px"></span><span class="d" style="left:18%;top:33px"></span><span class="d" style="left:28%;top:33px"></span><span class="d" style="left:38%;top:33px"></span><span class="d" style="left:48%;top:33px"></span><span class="d" style="left:58%;top:33px"></span><span class="lb" style="left:12px;top:50px">2.2.1 S-010</span><span class="ln" style="left:12px;right:70%;top:66px"></span><span class="d" style="left:6%;top:67px"></span><span class="d" style="left:14%;top:67px"></span><span class="d" style="left:22%;top:67px"></span><span class="lb" style="left:50%;top:50px">2.3.1 PR #445 · 2.3.2 Mockups</span><span class="ln" style="left:50%;right:10%;top:66px"></span><span class="d" style="left:54%;top:67px"></span><span class="d" style="left:64%;top:67px"></span><span class="d" style="left:74%;top:67px"></span><span class="d" style="left:84%;top:67px"></span><span class="ln main"></span><span class="chip">2.3 The design fits together ×</span></div><p class="dk-note">The whole phase stays on the map; the selected milestone is outlined, and its chip clears it.</p></div>', '# MilestoneSelect\n\nSelecting a milestone without losing the phase. Chosen by the owner on 25 November 2026 (decisions/questions/P-005-design-round-7.md: answer 18, "I don\'t like how the timeline perspective gets thrown off when you select a milestone"; answer 19, "A is good, but yeah we need the whole phase map").\n\n- **The map never zooms.** It always shows the whole current phase, drawn as MilestoneMap draws a milestone: each sprint on its own lane (a little closer, 40 apart), every event as its icon, the words in the window and on main, the window in the centre.\n- **The selected milestone** (tapped in the list; the one in progress when the page opens) has its stretch of the map outlined with a dashed blue line over a faint tint, and a chip names it; the chip\'s cross clears it.\n- The FixedCentre arrow and the window follow the scroll as before.\n- Replaces MilestoneMap\'s zoom; MilestoneMap\'s drawing stays.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')

# round 7, answers 20 to 23 (decisions/questions/P-005-design-round-7.md)
comp("TopPills", "Desk", 400, '<div class="dk-stage col" style="max-width:393px"><div class="dk-tp"><span class="bk" aria-label="All projects">‹</span><span class="pill">The timeline<span class="n">4</span><span class="cv">▾</span></span><span class="pill"><span class="rg">2</span>Design<span class="cv">▾</span></span><span class="sp"></span><span class="ic" aria-label="New since you last looked: 8">•</span><span class="ic" aria-label="More">⋯</span></div><div class="dk-tpm" style="margin-left:150px"><div class="cap">Phases</div><div class="mi">Discovery<span class="s">38%</span></div><div class="mi gt">◆ Design gate · you said proceed</div><div class="mi on">Design<span class="s">now · 14%</span><span class="ck">✓</span></div><div class="mi gt">◇ Build gate · yours</div><div class="mi">Build<span class="s">0%</span></div><div class="mi">Launch<span class="s">0%</span></div></div><p class="dk-note">Back, the project, the phase in view, the bell and More, in one row. Each pill opens its list.</p></div>', '# TopPills\n\nA project page\'s top: one row, and every phase kept in the list below it. Chosen by the owner on 25 November 2026 (decisions/questions/P-005-design-round-7.md: answer 20, "I want every phase, milestone combination shown on the table, I just want the ones we aren\'t looking at collapsed"; answer 21, "redesign the phase tiles to add more space for the text timeline ... get rid of the header on this page"; answer 22, "Convert the project Pills and the phase pills into two separate pills, that act as dropdown filters. And place both of them in the top. Then do a final pass on space optimization and readability."; answer 23, "Yes, build it into v31").\n\n- **One row at the top**, floating with the map: Back, the **project pill** (the project\'s name and how many things wait on you), the **phase pill** (the phase in view, its small progress ring and name), then the bell (Needs you) and More. The slim title bar (ProjectHeader on a project\'s page), the row of project pills and the four phase tiles (PhaseRow) are gone; the live line is no longer shown.\n- **The project pill** opens the list of projects with what waits in each; choosing one switches to it.\n- **The phase pill** opens the phases, top down, with the gates between them and each phase\'s percent; choosing one goes to it in the list. As the list scrolls, the pill follows the phase at the FixedCentre, and so does the map (MilestoneSelect).\n- **Every phase stays in the list**, top down, with the gates between them: each phase with all its milestones as rows, folded unless opened. Nothing is swapped out.\n- **The map** gives each sprint a lane of its own, 40 apart; a sprint\'s name steps aside where it would sit on an event\'s words.\n- **Legibility**: the list\'s titles 15.5 and detail lines 12.5, the map\'s words 10.5; an event\'s first line wraps rather than cut its status. The floating top is about 339 high on a 393 by 852 screen.\n- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft\'s own are Apple\'s SF Symbols, which a web page cannot use.\n')


# round 8 (decisions/questions/P-005-design-round-8.md; docs/design/audit-2026-11-25-v32-polish.md, section 3)
MOTION_JS = """
var R = matchMedia('(prefers-reduced-motion: reduce)').matches, S = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'cubic-bezier(.2,.8,.2,1)';
document.getElementById('mo-slide').onclick = function () { document.querySelectorAll('.dk-mo .lane i').forEach(function (d, i) { var from = d.offsetLeft, to = from > 150 ? 12 + i * 22 : 220 + i * 22; d.style.left = to + 'px'; if (!R) d.animate([{ transform: 'translateX(' + (from - to) + 'px)' }, { transform: 'none' }], { duration: 320, easing: S }); }); };
document.querySelector('.dk-mo .fold button').onclick = function () { var b = this.nextElementSibling, open = b.hidden; if (open) { b.hidden = false; var h = b.scrollHeight; if (!R) b.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: S }); } else { var h2 = b.offsetHeight; if (R) { b.hidden = true; return; } var a = b.animate([{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)' }); a.onfinish = function () { b.hidden = true; }; } };
"""
comp("Motion", "Foundations", 420, '<div class="dk-stage col"><div class="dk-mo">'
  '<div class="lane"><i style="left:12px"></i><i style="left:34px"></i><i style="left:56px"></i><span>the map\'s events slide, 320 spring</span></div>'
  '<div class="acts"><button class="dk-circ glass dk-press" id="mo-slide" aria-label="Slide the events">' + ic("arrows-left-right", "bold") + '</button><span class="dk-sl claude dk-tagbtn"><i class="d"></i>Claude</span><span class="dk-sl">Why</span></div>'
  '<div class="fold"><button type="button">Sprint 2.2.2 · tap to fold</button><div class="b"><p>Opens on the spring in 320 ms, its words fading in over the first 150; closes in 240 on the exit curve. The row you tapped stays put.</p></div></div>'
  '<p class="dk-note">Press anything: controls dip to .96 and spring back; rows take a grey fill; tags dim.</p></div></div>',
 """# Motion

One set of timings for the whole desk (v33; decisions/questions/P-005-design-round-8.md, answers 2 and 3; docs/design/audit-2026-11-25-v32-polish.md, section 3).

- **Curves:** `ease` cubic-bezier(.2,.8,.2,1) for anything that enters or moves; `ease-exit` cubic-bezier(.4,0,1,1) for anything that leaves; `spring` (stiffness 300, damping 30, mass 1: about 0.35 s, no visible overshoot) for folds, menus, sheets, the page push and the map; `spring-bouncy` (380, 24) only for a press releasing and a gauge landing.
- **Durations:** 100 press, 200 small (bubbles, the pointer's wash with the map's arrow), 320 standard (folds open, the map's events slide; folds close in 240), 450 page (sheets; the push 420; the Now jump 450 to 600 whatever the distance, a very long one fades, lands and settles).
- **Press (M1):** every control dips to scale .96 and brightness .96 in 80 ms and springs back; a row takes `press-fill` at radius 12; a tag dims to 60%. No grey tap flash.
- **The map (M2):** never rebuilt in sight: each event slides from where it was, the window from its old place, lanes and words cross-fade in 150; nothing dips.
- **Folds (M3):** the body grows or shrinks; the tapped row stays where it was (R7 answer 12). The gauge no longer pulses.
- **The push (M4):** opening a project is one movement from the left (v11's direction), both layers together on the spring; Back or a second tap reverses at once.
- **Overlays (M5):** bubbles open from their tag and close as the reverse; both menus open from the control that opened them and close back into it; a sheet closes in 280.
- **The fixed centre (M6):** the row's wash fades in 120 and out 200, with the map's arrow. After the Now jump, one 400 ms pulse on the Now card.
- **The sheet (M7):** follows the finger; a flick or a third of its height puts it away; dragging up gives a little; the scrim fades with the drag.
- **The Context view (M8):** holding the round button fills a ring around it in 450 ms; the view lands first, then the first eight rows settle, 14 ms apart.
- **Reduced motion:** no transforms or scroll animation; a 120 ms fade instead; a press stays as colour.
""", script=MOTION_JS)

V33 = {
 "Gauge": "- **v33 (round 8):** every ring is drawn the same: round caps on track and arc, the stroke at about 9% of the diameter; a value that changes lands on the bouncy spring (C3). The 7.5 number inside stays (R7 answer 11).",
 "TopPills": "- **v33 (round 8):** Back, both pills and the bell capsule share one material (the floating glass and its shadow) and one height, 34 (L4; the height is the owner's, R7 answers 21 and 22). The project's name takes the spare width and the phase pill keeps its own, so a long name loses fewer letters (U8). The chevron and More are Phosphor (C2). Both menus are one component: radius 28, opening from the pill's corner on the spring and closing back into it (C1, M5); a gate line wraps rather than being cut (U7). The list's titles are 15 and detail lines 13, the map's words 11 (L3).",
 "EventBubble": "- **v33 (round 8):** every bubble has a close mark, and a tap outside or Escape closes it (U1); it opens from its tag and closes as the reverse (M5). Tapping a tag never moves the page: the tag stays where it was (F1). A bubble with too little room below opens above its row, or keeps to the room there is and scrolls inside (U2). The Needs tag stays on its row's line while its bubble is open.",
 "SessionLink": "- **v33 (round 8):** the bubble leads with **Open in Claude** and the run or pull request beside it, then what the session did (F3). Every tag is 20 high, radius 6, 12 text, on one baseline; Claude is a quiet grey fill, Why keeps its outline (L6; R5 answer 10).",
 "BranchMap": "- **v33 (round 8):** as the events in view change, the map moves instead of being rebuilt: each event slides from where it was on the spring, the window from its old place, the lanes and words cross-fade; nothing dips (M2). Words on main keep a clear gap; a lane's name stays inside the frame (R4). The band behind the map is solid, with a soft fade where rows slide under it (L1); in dark it is a step lighter than the ground, done merges recede and Now stays the brightest mark (D1, D3).",
 "MilestoneMap": "- **v33 (round 8):** see BranchMap: the map moves instead of being rebuilt (M2); the dashed outline of a selected milestone is 1 point, 3 on 3 off, at 60% (L10).",
 "FixedCentre": "- **v33 (round 8):** the pointer stands 4 in from the edge with a rounded tip (L9); the row's wash fades in 120 and out 200, with the map's arrow (M6). \"Needed by\" and the other jumps land the row they name at the centre, its arrow on the map (F1).",
 "LevelRails": "- **v33 (round 8):** the phase strip's current segment is raised by a soft shadow, not a black ring, and a washed heading hides its rule (L7); routine rows' words sit on the same column as every other event's (L8); one separator colour, a hairline on retina (L9); 700 only for the phase's name (L3).",
 "RoundButton": "- **v33 (round 8):** holding it fills a ring around it in 450 ms, so the press visibly charges before the Context view turns on (M8). It dips and springs back like every control (M1).",
 "ContextView": "- **v33 (round 8):** the view lands first, then only the first eight rows settle, 14 ms apart (M8).",
 "BottomSheet": "- **v33 (round 8):** opens on the spring in 450, closes in 280; the drag follows the finger with its speed, a flick or a third of the height puts it away, dragging up gives a little, the scrim fades with the drag (M5, M7).",
 "PopoverMenu": "- **v33 (round 8):** one menu component with the project and phase menus: radius 28, opening from the control that opened it on the spring, closing back into it (C1, M5).",
 "WaitGroup": "- **v33 (round 8):** the strip fits its card at 360; the wait time sits under the question, so the question keeps up to three lines (R5).",
}

for _k, _v in V33.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')


# round 8, answer 6 (decisions/questions/P-005-design-round-8.md): the 12 held changes, each as recommended (v34)
comp("MapFold", "Desk", 300, '<div class="dk-stage col" style="max-width:393px">'
  '<div class="dk-mf"><div class="map"><span>the branch map</span></div><button type="button" class="hd" aria-label="Show or hide the map"></button></div>'
  '<div class="dk-mf slim"><div class="strip"><b>2.2.2.10</b> · Design<span class="dots"><i class="ok"></i><i class="bad"></i><i class="on"></i><i></i><i></i><i></i><i></i></span></div><button type="button" class="hd" aria-label="Show or hide the map"></button></div>'
  '<p class="dk-note">A handle at the band\'s foot folds the map to one line, the row at the pointer and the phase\'s milestones, and back.</p></div>',
 """# MapFold

Room for the list when you want it. Chosen by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answer 6: "I approve all as recommended", item 8, the first review's U3).

- **A handle** at the foot of the floating band, 36 by 5, grey at 45%, with a 44-point target.
- **Tapped**, the map folds to one line: the number of the row at the pointer, the phase's name, and a small square per milestone in its status colour, Now in blue. Tapped again, the map comes back. The row at the pointer stays where it was.
- **Still floating**, with the top row; nothing folds on its own as you scroll (the other option, folding on scroll, was not chosen).
- The band is 334 open and 76 folded on a 393 by 852 phone.
""")

V34 = {
 "TopPills": "- **v34 (round 8, answer 6):** Back, both pills and the bell capsule are 38 high, the same as home's capsule (item 1; it sets aside R7 answers 21 and 22's 34). A long project name such as Home-screen widget is still cut at 393: the phase pill would have to give up its name for it.",
 "EventBubble": "- **v34 (round 8, answer 6):** Why is a quiet grey fill like the link tag, with no outline, and wears a thin blue edge while its bubble is open (item 2; it sets aside R5 answer 10's outline).",
 "SessionLink": "- **v34 (round 8, answer 6):** each tag names its session, such as \"CoS 14 Nov\" for a Chief of Staff session started that day; Run and PR stay as they are (item 9).",
 "ContextView": "- **v34 (round 8, answer 6):** event rows carry their fourth number (2.2.1.1) in place of the dot, and each link names its session (item 9).",
 "FixedCentre": "- **v34 (round 8, answer 6):** the project opens, and a tap on the round button lands, with what waits on you (Stop card 5) at the pointer and its arrow on the map (item 4; it sets aside round 3 answer 4's \"Now just under the floating band\").",
 "BranchMap": "- **v34 (round 8, answer 6):** one scale for the whole phase: the map no longer re-fits to the events in view, so as you read down the arrow only moves right (item 5; it sets aside R5 answers 4 and 7's fit to what is in view). A phase with no events yet draws its planned milestones as dashed rings on a dotted line, numbered, names cut to about nine letters (item 6).",
 "MilestoneMap": "- **v34 (round 8, answer 6):** see BranchMap: one scale per phase, and planned milestones as dashed rings where a phase has no events.",
 "MilestoneSelect": "- **v34 (round 8, answer 6):** a second tap on the selected milestone folds it and clears the selection; a third opens and selects it again (item 7).",
 "LevelRails": "- **v34 (round 8, answer 6):** a milestone's label and number (MILESTONE 3.6) sit on a small line above, as fourth numbers do, and its name takes the full width on up to two lines (item 10). Times are in Chicago time, with a date on anything older than today, such as \"13 Nov, 3:32 pm\" (item 12).",
 "Gauge": "- **v34 (round 8, answer 6):** where a milestone's criteria are not on record, the ring is dashed and empty, with no number (item 11). The 7.5 number stays everywhere else.",
 "Motion": "- **v34 (round 8, answer 6):** the push now comes in from the right and goes back to the left, as other iPhone apps do, so Back's arrow points the way you came (item 3; it sets aside v11's push from the left).",
 "WaitGroup": "- **v34 (round 8, answer 6):** times read in Chicago time; a clock time from before today carries its date (item 12).",
}
for _k, _v in V34.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 8 and 9 (decisions/questions/P-005-design-round-8.md): gates, decisions, research and stops, option A of each (v35)
def you(t="Yours"): return f'<span class="dk-you">{ic("user", "bold")}{t}</span>'
def kst(c, t): return f'<span class="dk-kst {c}">{t}</span>'
def gate_row(st, name, l3, ico, mark=True):
    return (f'<div class="dk-gate" role="button" tabindex="0"><span class="dk-gico {ico}">{ic("flag")}</span><span class="dk-gtx"><span class="lv">Gate</span>'
            f'<span class="l1"><b>{name}</b>{kst(st[0], st[1])}{you() if mark else ""}</span><span class="l3">{l3}</span></span>{ic("caret-right", "bold", "i chev")}</div>')
comp("YoursMark", "Desk", 120, '<div class="dk-stage col" style="max-width:393px;gap:10px"><div style="display:flex;gap:8px;flex-wrap:wrap">'
  + you() + you("By proxy") + you("Yours to rule") + '<span class="dk-kst wait">Yours · waiting</span></div>'
  + '<p class="dk-note">One mark on what is the owner\'s: a gate, a decision of yours, a stop waiting on you.</p></div>',
 """# YoursMark

One mark on what is the owner's own. Chosen by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answers 8 and 9: "Honestly love every option. Especially the research functionality"; "I want you to go with ever option you recommended so if those are all A then do that").

- **Yours**: a quiet grey fill (the press fill), 12 semibold, a small Phosphor `user` (bold), radius 6, the same height as every tag.
- **By proxy**: a decision made for the owner under a standing proxy (the Chief of Staff, L-0049).
- **Yours to rule**: on a gate's sheet before it opens.
- **Yours · waiting**: a stop waiting on the owner takes the waiting tag's colour with these words.
- No new colour: the mark is neutral, the state keeps the soft status colours.
""")
comp("GateRow", "Desk", 440, '<div class="dk-stage col" style="max-width:393px">'
  + gate_row(("ok", "Passed"), "Design gate", "You said proceed · 13 Nov, 10:10 am · after one hold", "ok", False)
  + gate_row(("idle", "Not reached"), "Build gate", "You approve Design’s criteria, then they freeze · 1 of 7 milestones reached", "next")
  + gate_row(("idle", "Not reached"), "Launch gate", "The go-live and the graduation · the last ruling on the desk", "")
  + f'<div style="display:flex;justify-content:space-between;margin-top:14px"><span class="dk-mgate ok">{ic("flag")}Design gate · passed</span><span class="dk-mgate">Build gate · yours{ic("flag")}</span></div>'
  + '<p class="dk-note">On the map, the gate in and the gate out mark the band\'s edges; in the phase menu each gate row says passed, yours, or yours, next.</p></div>',
 """# GateRow

A gate is the owner's ruling on a whole phase, so it is a row of its own, closing the phase it ends. Chosen on 26 November 2026 (round 8, answers 8 and 9; option A on docs/design/mockups/options-r8-kinds/).

- **The row**: a 30 ring with Phosphor `flag`; GATE in the level label; the gate's name, its state (Passed, Not reached, Waiting on you) and Yours while it is still the owner's to rule; one line under it (your ruling and when, or what it decides); a chevron. Hairlines above and below.
- **The ring**: a passed gate washed green; the next gate dashed; a later one plain.
- **On the map**: the gate into the phase marks the band's left edge, the gate out its right edge, each with its name and passed or yours.
- **In the phase menu**: each gate row carries its flag and passed (with the date), yours, or yours, next.
- **Tapped**, it opens its sheet (KindSheet): what it decides, what it waits for (each milestone and its state), what the owner will get, and the four choices: proceed, hold, recycle, kill.
- Times in Chicago time, as everywhere (round 8, answer 6, item 12).
- Records: OPERATING_MODEL.md §3 and §4 (phase gates, S-024); docs/gates/P-005/; decisions/P-005/dor-2.md, dor-3.md.
""")
def kev(kind_ico, kind, tags, title, l3, extra="", tm=""):
    return (f'<div class="dk-ev"><span class="dk-ev-ico">{ic(kind_ico)}</span><span class="tx"><span class="l1"><b>{kind}</b>{tags}<span class="tm">{tm}</span></span>'
            f'<span class="l2" style="display:block">{title}</span>{extra}<span class="l3" style="display:block">{l3}</span></span></div>')
comp("KindRows", "Desk", 420, '<div class="dk-stage col" style="max-width:393px">'
  + kev("chat-circle-text", "Decision", kst("ok", "Done") + you(), "New spec S-011, rounds reset", "by orchestrator", '<span class="dk-say">Applies your words: <q>criteria-wrong (Recommended)</q></span>', "6:07 am")
  + kev("chat-circle-text", "Decision", kst("ok", "Done") + you("By proxy"), "You said resubmit", "by the Chief of Staff", '<span class="dk-say">Under your proxy: <q>resubmit</q></span>', "12 Nov, 10:48 pm")
  + '<div class="dk-ev"><span class="dk-ev-ico">' + ic("magnifying-glass") + '</span><span class="tx"><span class="l1"><b style="font:600 11px/14px var(--font-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--text-2)">Research</b><b>Q-028</b><span class="dk-memo">Memo</span></span><span class="l3">Passed its source check on the 3rd try · 13 Nov</span></span></div>'
  + kev("hand-palm", "Stop", '<span class="dk-kst wait">Yours · waiting</span>', "Stop card 5", "Three plan reviews failed · holds up M6, M7, M8", '', "9:42 am").replace('</span></span></div>', '</span><button type="button" class="dk-kopen big">Answer stop card 5</button></span></div>', 1)
  + '</div>',
 """# KindRows

How a decision, research and a stop read in the list. Chosen on 26 November 2026 (round 8, answers 8 and 9; option A of each on docs/design/mockups/options-r8-kinds/).

- **Decision**: Done and Yours (or By proxy) on its first line; under the title, the owner's own words it applies, quoted: "Applies your words: “criteria-wrong (Recommended)”", "Your words:" where the owner said it, "Under your proxy:" for a proxy ruling. Tapped, its sheet shows the ruling, what it changed, the choices it had and its record.
- **Research**: RESEARCH in place of SPRINT, its id and a Memo tag; the line under it says how its source check went. On the map its lane reads "Research Q-028". Tapped (or its Memo), its sheet shows the question, the decision it serves, what happened step by step, how sure it is, and its records.
- **Stop**: Yours · waiting in the waiting tag's colour; the line under it says the rule that fired and what it holds up; an Answer button opens the card's choices with the recommended one edged in blue. The button is an example: no record says the desk's answer link can record a stop card's answer, so the mockup sends nothing.
- Each kind keeps its own Phosphor icon (chat-circle-text, magnifying-glass, hand-palm); the milestone and sprint shapes stay on hold.
- Records: decisions/P-005/ (stop-4, dor-fail-1, stop-5-notes); docs/LEDGER.md L-0049; research/Q-028*.md, intake/requests/Q-028.toml; status/P-005.toml; OPERATING_MODEL.md §4, the stop rule (D-044).
""")
comp("KindSheet", "Desk", 560, '<div class="dk-stage col" style="max-width:393px"><div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("hand-palm") + 'Stop</div><h2>S-011 failed three plan reviews: what happens next?</h2><div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<h3>Why it stopped</h3><p>Three plan reviews of S-011 failed · holds up M6, M7, M8</p>'
  + '<h3>Your answer</h3><div class="opts"><span class="opt rec"><b>criteria-wrong</b>A new spec replaces S-011; the plan rounds reset; not a strike.</span><span class="opt"><b>re-specify</b>The same new spec, counted as a strike.</span><span class="opt"><b>confirm</b>One focused check, offered once.</span></div>'
  + '<p class="ex">An example: the mockup records nothing.</p></div></div>',
 """# KindSheet

The sheet a gate, a decision, research or a stop opens when tapped: one shape for all four. Chosen on 26 November 2026 (round 8, answers 8 and 9).

- A bottom sheet (BottomSheet's motion: opens on the spring in 450, closes in 280; a close mark, a tap on the scrim and Escape each close it).
- **Top**: the kind's icon and word, the title, its state and Yours.
- **Then, by kind**: a gate, what it decides, what it waits for, what you will get and the four choices; a decision, your words, who applied it and when, what it changed, the choices it had; research, the question, the decision it serves, what happened (each step with its state), how sure it is; a stop, why it stopped, what it holds up, and your answer (the recommended choice edged in blue).
- **Last**: Records, the files behind every fact on the sheet. Anything the records do not hold is marked as an example.
""")
V35 = {
 "EventWeight": "- **v35 (round 8, answers 8 and 9):** a decision of the owner's says so (Yours, By proxy) and quotes the words it applies; a stop waiting on the owner reads Yours · waiting, the rule that fired and what it holds up, with Answer. See KindRows and YoursMark.",
 "BranchMap": "- **v35 (round 8, answers 8 and 9):** the gate into the phase and the gate out mark the band's edges (GateRow); a research lane reads \"Research Q-028\".",
 "PopoverMenu": "- **v35 (round 8, answers 8 and 9):** in the phase menu each gate row carries its flag and passed (with its date), yours, or yours, next (GateRow).",
 "LevelRails": "- **v35 (round 8, answers 8 and 9):** a gate is a row of its own closing its phase (GateRow); research takes RESEARCH in place of SPRINT, with a Memo tag (KindRows).",
 "BottomSheet": "- **v35 (round 8, answers 8 and 9):** gates, decisions, research and stops open as sheets of one shape (KindSheet).",
}
for _k, _v in V35.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 10 and 12 (decisions/questions/P-005-design-round-8.md): what serves no purpose cut, what was missing added, option A of each (v36)
def wl_item(ico, t, holds, w, since, ans=True):
    return (f'<li><span class="ic">{ic(ico)}</span><span class="bd"><span class="t">{t}</span><span class="s">Holds up {holds} · <span class="w">{w}</span> · since {since}</span>'
            f'<span class="acts"><span class="dk-wbtn main">Answer</span><span class="dk-wbtn">Go to it</span></span></span></li>')
comp("WaitSheet", "Desk", 640, '<div class="dk-stage col" style="max-width:393px"><div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">Waiting on you</div><h2>1 thing waits on you in The timeline</h2><p class="ex">The longest first among the same kind; each says what it holds up and how long it has waited.</p><ul class="dk-wl">'
  + wl_item("hand-palm", "Stop card 5: S-011 failed three plan reviews. What happens next?", "M6, M7, M8", "1 h 43 min", "9:42 am")
  + '</ul><p class="ex">A question’s Answer is an example: no record says the desk can record it.</p></div></div>',
 """# WaitSheet

Everything that waits on the owner in a project, one tap away. Chosen by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answers 10 and 12, "I want all 8 as recommended"; item 4, option A on docs/design/mockups/options-r8-purpose/).

- **Opened by the count on the project pill** (TopPills): the count already says how many wait; tapping it shows them. The list itself stays as it is.
- **Each row**: the kind's icon (a stop's hand, a question's mark), what is asked in plain words, what it holds up, how long it has waited (in the waiting tag's colour) and since when; **Answer** opens the stop card's choices (KindSheet) or the question; **Go to it** closes the sheet and puts the row at the pointer (FixedCentre).
- **Order**: the longest wait first among the same kind; the stop first.
- A sheet of BottomSheet's shape and motion; the close mark, a tap on the scrim and Escape close it.
- Records: status/P-005.toml (what waits); decisions/P-005/stop-5-notes.md; PR #446 (the three questions). A question's Answer is an example until the desk can record it (docs/design/requests/2026-11-26-timeline-records.md).
""")
comp("AtWork", "Desk", 200, '<div class="dk-stage col" style="max-width:393px"><div class="dk-work"><span class="d" aria-hidden="true"></span><span class="t"><b>At work now · Chief of Staff</b> (CoS 14 Nov)<small>Following S-011 through its plan reviews · since 7:52 am · the pipeline waits on your answer</small></span></div>'
  + '<p class="dk-note">Under the row the page opens on; tapped, a sheet says who is at work, on what, since when, their helpers, and what the pipeline is doing.</p></div>',
 """# AtWork

Who is at work now, and on what. Chosen on 26 November 2026 (round 8, answers 10 and 12; item 5, option A).

- **Where**: one row right under what waits on the owner (the row the page opens on), so it costs the band no room (round 7 answers 21 and 22; MapFold).
- **The row**: a small blue dot that pulses (still with reduced motion), "At work now", who (a Chief of Staff session and its tag, such as CoS 14 Nov), what it set out to do, since when, and what the pipeline is doing.
- **Tapped**, a sheet (BottomSheet) lists the session, its helpers (running or finished) and the pipeline's last step.
- The one blue: the dot and the row's wash; no new colour.
- Records: the Chief of Staff's session lines (sessions/chief-of-staff/, start and what it set out to do, helpers); dispatch-log/ (the pipeline's last dispatch). Whether a pipeline run is under way right now is not on record: the desk would read GitHub's run status (docs/design/requests/2026-11-26-timeline-records.md).
""")
comp("NewMark", "Desk", 150, '<div class="dk-stage col" style="max-width:393px"><div style="font:600 12px/16px var(--font-sans);color:var(--text-2)"><span class="dk-dot"></span>2.2.2.9</div>'
  + '<div style="font:400 13px/17px var(--font-sans);color:var(--text-2)">1 of 7 milestones reached · 1 thing waits on you<br><span style="color:var(--accent-text);font-weight:600">7 new since you looked</span></div>'
  + '<p class="dk-note">A blue dot before the number of each row new since you last looked, and the count on the phase heading.</p></div>',
 """# NewMark

What is new since the owner last looked. Chosen on 26 November 2026 (round 8, answers 10 and 12; item 6, option A; the owner's ask in decisions/questions/P-001-design-discovery.md, answer 8).

- **A blue dot**, 7 across, before the fourth number of each row that happened since the owner last looked; **"· 9 new"** in blue on the phase heading's line. Nothing moves.
- The dots clear once seen.
- When the owner last looked is not on record; the desk would keep it on the phone. The time in the mockup (13 Nov, 11:00 pm) is an example (docs/design/requests/2026-11-26-timeline-records.md).
""")
comp("WaitTime", "Desk", 150, '<div class="dk-stage col" style="max-width:393px"><div class="dk-l3"><span class="dk-wait">' + ic("clock") + 'waited 3 h 53 min</span></div><div class="dk-l3"><span class="dk-wait live">' + ic("clock") + 'waiting 1 h 43 min</span></div>'
  + '<p class="dk-note">On the row that waited: a finished wait in grey, a running one in the waiting tag\'s colour.</p></div>',
 """# WaitTime

How long each wait on the owner lasted, or is lasting. Chosen on 26 November 2026 (round 8, answers 10 and 12; item 7, option A).

- **On the row that waited** (a stop, a merge with questions), on the line under its title, with a small Phosphor `clock`: "waited 3 h 53 min" in grey once answered; "waiting 1 h 43 min" in the waiting tag's colour while it runs. A slow answer shows where it happened.
- Records: the card times in dispatch-log/2026-11.jsonl and the answers in decisions/P-005/.
""")
V36 = {
 "Gauge": "- **v36 (round 8, answer 12):** the drawing gives the share, so the words never repeat it: a sprint reads \"stopped · your call · 9 of 12 done\", no percent beside a ring, squares or strip, and a phase heading drops its percent (item 1).",
 "LevelRails": "- **v36 (round 8, answer 12):** each count is said once (item 1, see Gauge); a row that happened since the owner last looked wears NewMark's dot (item 6).",
 "EventWeight": "- **v36 (round 8, answer 12):** the line under an event drops the usual actor for its kind (a commit's spec writer, a review's plan reviewer, a decision's orchestrator, a check's Actions); \"by you\", an unusual actor and any line that adds something stay (item 2). A wait shows on its row (WaitTime, item 7).",
 "NowBlock": "- **v36 (round 8, answer 12): retired from a project's page.** The page already lands on what waits (FixedCentre), so the stop it repeated wears a blue NOW tag instead (item 3; it sets aside round 3 answer 4's Now card).",
 "FixedCentre": "- **v36 (round 8, answer 12):** with no Now card, the landing and the round button's tap find the waiting stop by its own mark; it wears a blue NOW tag (item 3). WaitSheet's Go to it lands a row at the pointer.",
 "SessionLink": "- **v36 (round 8, answer 12):** the bubble also says what the session used: its helpers and their tokens, and a context meter (item 8). Only helpers' tokens are on record; a session's own tokens and context peak are blank in every end line, so the meter is an example (docs/design/requests/2026-11-26-timeline-records.md).",
 "TopPills": "- **v36 (round 8, answer 12):** the count on the project pill opens WaitSheet; the rest of the pill still opens the projects (item 4).",
}
for _k, _v in V36.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 14 and 15 (decisions/questions/P-005-design-round-8.md): the look and feel, option A of each (v37)
V37 = {
 "BranchMap": "- **v37 (round 8, answers 14 and 15; look item 1A, a calmer map):** lanes 3 wide in map-lane, main 4 wide in map-main; rings 1.5 thick; a routine commit outside the window is a small dot (map-dot); the window a faint tint with a hairline edge; the dashed outline lighter; gate captions in small capitals with no slab. Every ruling on the map stays.",
 "MilestoneMap": "- **v37 (look item 1A):** drawn on the calmer map (BranchMap): thinner, lighter lanes, routine commits outside the window as dots, a quieter window.",
 "EventWeight": "- **v37 (round 8, answers 14 and 15; look item 3A, fewer tags):** the kind, a grey state (Done, Planned) and the time join the small number line (\"2.2.2.10 · Stop · 9:42 am\"); only the tinted states (NOW, Yours · waiting, Failed) stay before the title; Why and the session tag move to the row's foot, and a stop's Answer takes a line of its own under them.",
 "KindRows": "- **v37 (look items 2A and 3A):** a stop's Answer is an ink button (ink-button) on a line of its own at the row's foot; the kind joins the number line.",
 "YoursMark": "- **v37 (look item 3A):** Yours · waiting stays a tinted tag before the title; Yours on a done decision joins the row as before.",
 "WaitSheet": "- **v37 (look item 2A):** Answer is an ink button (ink-button); blue is left to now and the selection.",
 "AtWork": "- **v37 (look item 2A):** the dot is the soft green of moving (status-moving-dot), on a grey wash, not blue.",
 "NewMark": "- **v37 (look item 2A):** the dots and the \"9 new\" count are ink (ink-dot), not blue.",
 "TopPills": "- **v37 (look items 2A and 4A):** the count on the project pill is ink (ink-button); the pills, Back, the bell and More are glass (surface-floating, glass-edge); the bell's dot is ink.",
 "TabBar": "- **v37 (look item 4A):** glass (surface-floating, a 24-point blur, glass-edge along the top and a faint shine); the selected tab keeps the blue.",
 "RoundButton": "- **v37 (look item 4A):** glass, as the tab bar.",
 "PopoverMenu": "- **v37 (look item 4A):** both menus are glass (surface-floating).",
 "BottomSheet": "- **v37 (look item 4A):** sheets are glass (surface-sheet, 80%, a 30-point blur); solid with reduced transparency.",
}
for _k, _v in V37.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answer 16 (decisions/questions/P-005-design-round-8.md): the ground, option A, and the map as a raised card (v38)
comp("Ground", "Foundations", 360, '<div class="dk-stage col"><div class="dk-ground"><div class="card"><b>A card on the ground</b><span>Words in text-2-on-field, 4.5:1 or better</span></div>'
  '<div class="glass dk-circ" aria-hidden="true">' + ic("bell", "bold") + '</div></div>'
  '<p class="dk-note">Three pale fields, blue, lavender and a touch of mint, fixed behind everything; faint deep glows in dark. Flat with reduced transparency or more contrast.</p></div>',
 """# Ground

The page's background: slight colour, not flat grey. Chosen by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answers 15 and 16: "I'm really trying to introduce some slight color variation into the background I think"; "I like option a"), from docs/design/mockups/options-r8-ground/.

- **Three fields** over the plain `ground`: `ground-field-a` (blue, from the top left), `ground-field-b` (lavender, from the right a third of the way down), `ground-field-c` (mint, from the bottom), each fading out by 60%. In dark they are faint deep glows on near-black.
- **Fixed** to the screen, the same on every page, so it is never mistaken for a status. The glass controls catch it.
- **Words**: on the field, secondary words use `text-2-on-field`, one shade darker in light, so they keep 4.5:1 at the most tinted point (4.93:1 measured). Cards, rows and status colours are unchanged.
- **The floating band** paints the same field, lined up with the screen, so the colour runs on behind it. iPhone Safari does not keep a fixed background on an element, so the field is a fixed layer behind the page and the band is told its own place on the screen as it moves.
- **A tad lighter** (v47): in light, the plain ground half a step lighter (`#f6f7fa`, was `#f2f3f7`) and the fields a little softer (blue 18%, lavender 17%, mint 12%, were 22, 21 and 15). The owner, 27 November 2026 (decisions/questions/P-005-design-round-9.md, answers 1 and 2): "It looks great so far, maybe just lighten the background up a tad?"; "C", from docs/design/mockups/options-r9-lighter/. Dark is unchanged.
- **Reduced transparency or more contrast**: the plain ground alone.
- It loosens the neutral grey ground of decisions/questions/P-005-rebrand-style.md and the one-blue rule, for the background only.
""")
comp("MapCard", "Desk", 360, '<div class="dk-stage col" style="max-width:393px"><div class="dk-mapcard"><div class="mc"><div class="in"><span>the branch map, inside the card</span></div><i class="hd"></i></div><div class="below">the list, under the card\'s shadow</div></div>'
  '<p class="dk-note">Glass over the ground: 16 from the screen, 14 under the top row, 20 above the list, radius 20, 12 of padding with the whole map inside it.</p></div>',
 """# MapCard

The branch map as a raised glass card, with room around it and the whole map inside its outline. Asked for by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answer 16: "For the branch chart can you put an outline around it and step it out a bit that way it has some depth and doesn't inherently blend in with the timeline below"; answer 17, a comment on v38: "The branch map needs more space to breath away from the other elements. And I want the map to entirely fit within its own space within the outline here if that makes sense? And I want it to have the glass look as well not just flat white").

- **Glass** (v39): `map-card` (46% white, 58% grey in dark) with a blur of 28 and saturation 2.2 over the ground's field, so its colours come through; a soft sheen from the top, a hairline `map-card-edge`, `glass-edge` along the top, and `shadow-map-card`, which falls onto the list.
- **Room** (v39): 16 from the screen's sides, 14 under the top row, 20 above the list.
- **Everything inside** (v39): `map-card-pad` (12) all round. The map is drawn to the inner box (its width is the card's width less the padding); main's lane starts and ends inside it, and main's label, the gate lines and their captions and flags, the selected milestone's dashed edge, the chip and the fold handle all sit inside. The inner box clips as a backstop.
- **Words** on the glass use `map-card-word` (5.3:1 or better at the most tinted point, light and dark); lane names keep clear of the right gate's line.
- **Folded** (MapFold), the card becomes a slim glass card with the same edge and shadow, the handle inside its foot.
- **Reduced transparency or more contrast**: a solid card with no blur. **More contrast**: a darker edge.
""")
V38 = {
 "BranchMap": "- **v38 (round 8, answer 16):** drawn inside MapCard: the map's width is the card's, its halos take the card's colour, and the selected milestone's dashed edge is rounded and kept clear of the card's edge.",
 "MapFold": "- **v38 (round 8, answer 16):** it folds the card (MapCard) to a slim card with the same edge and shadow; the handle sits inside the card's foot.",
}
V38["BranchMap"] += "\n- **v39 (round 8, answer 17):** drawn to the card's inner box: main's lane starts and ends inside the card, and nothing on the map crosses its padding; lane names keep clear of the right gate; secondary words use `map-card-word`."
V38["MapFold"] += "\n- **v39 (round 8, answer 17):** the slim card is glass too, 16 from the screen's sides."
for _k, _v in V38.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# ---------------- v40, round 8 answers 16, 18 and 19 ----------------
comp("MapFilter", "Desk", 520, '<div class="dk-stage col" style="max-width:393px"><div class="dk-mapcard"><div class="mc"><div class="in"><span>the branch map</span></div>'
  '<button class="dk-fbtn on" aria-label="Showing Yours; tap the cross to show everything">' + ic("funnel-simple", "bold") + '<span>Yours</span>' + ic("x", "bold") + '</button><i class="hd"></i></div></div>'
  '<div class="dk-fpanel"><h4>Show on the map and in the list</h4><div class="chips">'
  '<button aria-pressed="false">Everything</button><button aria-pressed="true">Yours <span>4</span></button><button aria-pressed="false">Turning points <span>9</span></button>'
  '<button aria-pressed="false">Reviews and checks <span>7</span></button><button aria-pressed="false">Research <span>2</span></button><button aria-pressed="false">Main only <span>4</span></button></div>'
  '<p>What is left out goes faint on the map and quiet in the list; the pointer and the arrow carry on.</p></div></div>',
 """# MapFilter

A quick filter for the branch map, a small glass button in the map card's top corner. Asked for by the owner on 26 November 2026 (decisions/questions/P-005-design-round-8.md, answer 16: "Can you add a quick filtering option for the branch?"); option A of docs/design/mockups/options-r8-filter-home/, taken in answer 19 ("Go with the recommendations on the others").

- **The button** sits inside the card's inner box (`map-card-pad` from the corner, MapCard's rule), glass with the card's hairline edge, 30 high with a 44 hit area. With nothing picked it is the funnel alone; with a cut picked it names it in the selected blue with a cross that clears it.
- **The panel** opens under the button: six cuts with their counts, Everything, Yours, Turning points (stops, decisions, merges, gates and what waits on you), Reviews and checks, Research, Main only. Picking one closes it.
- **What is left out** goes faint on the map (14%) and quiet in the list (32%); the pointer, the arrow and the landing carry on.
- Lane names beside the button step left to keep clear of it; the right gate's caption steps down.
""", PRESS)
comp("HomeHeader", "Headings", 300, '<div class="dk-stage col phone" style="height:300px"><div class="dk-hh"><div class="bar"><div class="dk-capsule glass"><button aria-label="New since you last looked: 8">' + ic("bell", "fill") + '</button><button aria-label="More">' + MORE + '</button></div></div>'
  '<div class="lab"><i></i>Live · as of 11:25 am CT</div><h1>Timeline</h1><i class="mk"></i></div>'
  '<div class="dk-hh-below"><p><b>2 things need you</b>, in 2 projects.</p><div class="card"><span class="dk-ev41"><b>Stop 2.2.2.10</b> · Stop card 5 · S-011</span>a project card: glass, rounded, lifted</div></div></div>',
 """# HomeHeader

Home's title on a glass band of its own, so it no longer looks like the cards below it. The owner's words (decisions/questions/P-005-design-round-8.md): answer 18, "I like option a here, but I want a better visual segregation of the title. Effectively some accenting or something that is reserved for the title and just condenses when scrolled as shown"; answer 19, "On the titles could we combine A, b and c somehow, my current concern is how the title looks identical to the cards". It combines the accents A, B and C of docs/design/mockups/options-r8-title/.

- **Not a card** (A's glass): a band the full width of the screen, from the top of the screen to a hairline under the title, with no rounded sides and no shadow; the capsule (the bell and More) sits in it.
- **The glow** (B): the ground's blue and lavender gathered behind the band, under the glass.
- **The label and the mark** (C): the live line as a small-caps label above a heavier title (34, weight 800), and a short blue-to-lavender mark under it.
- **Condensing**: over the first 64 points of scroll the title lifts and fades, the band and glow fade, and the slim bar takes over with a faint blue-to-lavender tint and the mark beside its small title. Reduced motion: it snaps. Reduced transparency or more contrast: a solid band with its hairline, no glow, no tint.
- **The cards below** keep their own shape: white, rounded, with a soft lift the band does not have.
- Words: the label 5.8:1 or better, the title 13:1 or better, at their most tinted points (build-v40/README.md).
""")
comp("ProjectLine", "Desk", 170, '<div class="dk-stage col" style="max-width:393px"><div class="dk-pline"><span class="d"></span><span><b>Chief of Staff</b> · since 7:52 am</span><span class="new"><i></i>7 new</span></div>'
  '<div class="dk-pline"><span class="d idle"></span><span>Nothing at work</span><span class="new">nothing new</span></div>'
  '<p class="dk-note">Examples until the desk records who is at work and when you last looked.</p></div>',
 """# ProjectLine

One line in each project's group on home: who is at work and how much is new since you last looked. Option B of "more on home" in docs/design/mockups/options-r8-filter-home/ (decisions/questions/P-005-design-round-8.md, answer 16: "I'm also wondering if more can be done with the home page?"; taken in answer 19).

- A green dot and the name of who is at work, with since when; a grey dot and "Nothing at work · it waits on you" when nothing is.
- On the right, an ink dot and how many things are new, or "nothing new".
- **Examples** until the records request is met (docs/design/requests/2026-11-26-timeline-records.md: the pipeline at work now; when the owner last looked); home says so under its groups.
""")
V40 = {
 "LargeTitle": "- **v40 (round 8, answers 18 and 19):** back on home as HomeHeader's title: 34, weight 800, under a small-caps live label, with a short accent mark, on a full-width glass band that condenses into the slim bar.",
 "SearchField": "- **v40 (round 8, answers 16 and 19):** home's full-width search row is gone; a magnifier in the capsule opens the field over the bar, with Cancel (option A of options-r8-filter-home).",
 "DeskHome": "- **v40 (round 8, answers 16, 18 and 19):** the title is HomeHeader; search is the capsule's magnifier; each project's group carries a ProjectLine.",
 "BranchMap": "- **v40 (round 8, answers 16 and 19):** MapFilter's button sits in the card's top corner, inside the inner box; what a cut leaves out goes faint.",
}
for _k, _v in V40.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

V41 = {
 "HomeHeader": "- **v41 (round 8, answer 20: \"Why so much empty space here?\"):** the title block rises into the slim bar's slot: the live label rides on the capsule's row, centred on it, the title directly under it, the mark under the title, the band 14 below the mark; the header ends at 129 instead of 177 at 393. The slot catches no taps but the capsule's until the bar takes over, at 52 of the 64 points (32 with reduced motion, where it snaps), so the large and the small title never both vanish.",
 "ProjectLine": "- **v41 (round 8, answer 20):** worded to read on one line at 393 (\"Chief of Staff · since 7:52 am\", \"Nothing at work\"), starting under the strip; at 360 the at-work line wraps cleanly, its count kept whole. On the glass cards (answer 21) it sits on a light chip with a hairline.",
 "WaitGroup": "- **v41 (round 8, answers 21 and 22):** each project's group is a glass card like MapCard (translucent over the ground, blur 28 and saturate 2.2, hairline edge, light top edge and sheen, soft shadow), rounded and inset, apart from HomeHeader's square full-width band; solid under reduced transparency or more contrast; its secondary words one step lighter in dark (#a7a7ad), every word 4.5:1 or better at its most tinted point. Each waiting row names the event it hangs from on a small line above the question: its kind and number in ink, its title, and its sprint (\"Stop 2.2.2.10 · Stop card 5 · S-011\"; \"Merge 2.2.2.5 · PR #446\u2019s questions · S-011\"; \"Review 1.8.1.2 · Readiness check failed · The brief\"), one line where it fits, wrapping with the place whole, never cut. Tapping the row does what it did.",
 "MapFilter": "- **v41 (round 8, answer 23: \"When things are filtered I would like the table to adjust and show me only that filtered view.\"):** the list shows only what a cut matches. Rows left out are hidden, not dimmed; the phase, milestone and sprint headings that hold matches stay as context, each with a small count of what is hidden under it (\"9 hidden\"); headings with no match fold away, and a plan's actions hide with their plan. When nothing open matches, one line says so and how to see everything. The map still fades what is left out. The row at the pointer keeps its place as rows go and come back (from the landing, \"Yours\" keeps Stop card 5 at the pointer); clearing with the cross brings the whole list back the same way. Hiding takes the fold's close (240) and showing its open (320), on the standard curve; reduced motion snaps. What each station is stays known across the map's redraws, so the map keeps to the phase in view. Rows shown per cut on S-011's landing: Everything 12 events, Yours 4, Turning points 4, Reviews and checks 4, Main only 1, Research none open.",
 "DeskHome": "- **v41 (round 8, answers 20 to 22):** no empty slot above the title (HomeHeader); the project groups are glass (WaitGroup); each waiting row names its event.",
}
for _k, _v in V41.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

V42 = {
 "HomeHeader": "- **v42 (round 8, answer 25: \"empty space is definitely not gone\", with a screenshot from the Claude app):** the top inset is counted once and capped at 100 (safe-top); the page had an 18-point margin from a class clash and 4 more above the band. The band is thinner glass (14% to 30% white), the glow behind it as before.",
 "MapCard": "- **v42 (round 8, answer 25: \"can we please increase the glass look as well?\"):** 34% white (42% grey in dark), blur 34 and saturate 2.6, a brighter sheen and the glass rim (a bright top edge, a fainter left edge, a soft glow inside the top, the hairline); its words one shade further from the glass (map-card-word).",
 "TopPills": "- **v42 (round 8, answer 25):** the top row's controls are clearer glass: 38% white (44% grey in dark), blur 30 and saturate 2.4, the sheen and the glass rim; the row starts at safe-top, counted once.",
 "TabBar": "- **v42 (round 8, answer 25):** clearer glass, as TopPills: 38% (44%), blur 30, saturate 2.4, the glass rim.",
 "BottomSheet": "- **v42 (round 8, answer 25):** sheets and menus at 66% (70% in dark), blur 40 and saturate 2.2, the glass rim along the top.",
 "DeskHome": "- **v42 (round 8, answer 25):** no empty strip at the top on a phone or in the Claude app (safe-top); the ground's fields a little stronger; the project cards clearer glass (40% white, 44% grey in dark, blur 34, saturate 2.6, the glass rim).",
}
for _k, _v in V42.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 24 and 26 (decisions/questions/P-005-design-round-8.md): home as one priority list of the owner's actions (v43)
def prl_row(n, proj, ev, q, why, wait):
    return (f'<div class="dk-prl-row"><span class="n">{n}</span><div class="b"><span class="chip">{proj}</span><span class="ev">{ev}</span>'
            f'<span class="q">{q}</span><span class="why"><b>{why}</b> · waiting {wait}</span>'
            '<span class="acts"><span class="dk-wbtn main">Answer</span><span class="dk-wbtn">Go to it</span></span></div></div>')
comp("PriorityList", "Desk", 640, '<div class="dk-stage col" style="max-width:393px"><p class="dk-prl-sum"><b>2 things need you</b>, in 2 projects. Start at the top.</p>'
  + '<div class="dk-prl-h">Your actions, most important first<small>2</small></div><div class="dk-prl">'
  + prl_row(1, "Home-screen widget", "<b>Review 1.8.1.2</b> · Readiness check failed · The brief", "The widget failed its readiness check: resubmit or stop?", "Holds up the Discovery phase", "9 days")
  + prl_row(2, "The timeline", "<b>Stop 2.2.2.10</b> · Stop card 5 · S-011", "The spec for the records work failed its third spec review: what next?", "Holds up 3 milestones (M6, M7, M8)", "1 h 43 min")
  + '</div><div class="dk-prl-h">Projects</div><p class="dk-note">The projects follow, each with its strip and ProjectLine, without their waiting rows.</p></div>',
 """# PriorityList

Home as one list of what the owner is needed on, most important first, across every project. Chosen by the owner on 27 November 2026 (decisions/questions/P-005-design-round-8.md, answer 24: "I need the structure to be aimed at events that I'm needed on. Like a priority list for my actions"; answer 26: "This option A is the one"; option A on docs/design/mockups/options-r8-priority/).

- **One numbered list** under the sentence ("2 things need you, in 2 projects. Start at the top."), headed "Your actions, most important first" with the count.
- **Each row**: its number; the project as a small chip; the event it is (kind, number, title, where it sits); what is asked; why it ranks there in a few words ("Holds up the Discovery phase", "Holds up 3 milestones (M6, M7, M8)") and how long it has waited; **Answer** (the card's choices, as a home tap) and **Go to it** (opens the project with that event at the pointer).
- **The order**, from what the records carry: what it holds up (a whole phase, then the most milestones); then a gate or stop before a question (a stop halts the work); then the longest wait. No record ranks the owner's actions or gives due dates.
- **Each question its own row**, named by its own subject, never grouped under the pull request that filed it (answer 26).
- **The projects follow** under "Projects", each with its strip and ProjectLine, without their waiting rows. This sets aside R4 answer 11's grouping by project for what waits; R4 answer 12's longest wait first is the third key.
- On the same glass as WaitGroup. Answer stays an example until the desk can record it (docs/design/requests/2026-11-26-timeline-records.md).
""")
V43 = {
 "DeskHome": "- **v43 (round 8, answers 24 and 26):** what waits on the owner is one PriorityList across projects, above the projects; the project groups keep their strip and ProjectLine but no waiting rows. The three questions of PR #446, answered at 8:47 am on 14 November, wait nowhere.",
 "WaitGroup": "- **v43 (round 8, answer 24):** the group no longer lists its waiting rows on home; they are PriorityList's rows. The group keeps its head, strip and ProjectLine.",
 "WaitSheet": "- **v43 (round 8, answer 26):** counts from what really waits: in The timeline, 1 thing (Stop card 5). The three questions of PR #446 were three independent questions, each with its own ruling (decisions/questions/P-005-s011-widths.md, P-005-s011-m8-reading.md, P-005-definer-pack.md), answered at 8:47 am; a question that waits is its own row, named by its subject.",
}
for _k, _v in V43.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 27 and 28 (decisions/questions/P-005-design-round-8.md): plain words, the branch toggle, session names, the handover flag (v44)
comp("PlainTitle", "Desk", 300, '<div class="dk-stage col" style="max-width:393px"><div class="dk-pt">'
  + '<div class="no">Stop · 9:42 am · <span class="cd">2.2.2.10</span></div><div class="t">Work stopped: the spec failed its third spec review. Your call. <span class="cd">Stop card 5</span></div>'
  + '<div class="s">Three spec reviews failed · holds up the records, one timeline, what needs you first</div></div>'
  + '<div class="dk-pt"><div class="no">Sprint · <span class="cd">2.2.2 · S-011</span></div><div class="t">Second spec for the records work</div><div class="w">The written spec for changing the records so the timeline can be drawn from them. <i class="ex">example</i></div></div></div>',
 """# PlainTitle

The rule every title on the desk follows (v44; the owner's round 8, answers 27 and 28, the plain-words test at docs/design/audit-2026-11-27-v43-plain-words.md, approaches A, B and E):

- **Plain name first, code after it in grey.** A title says who did what to what, in a sentence ("Check 2 of the plan failed: two wordings still clashed"); its number, the spec's or pull request's code and the card's name follow in grey (`2.2.2.6`, `S-011`, `PR #446`, `Stop card 5`). A milestone's own id (M6) follows its name in grey; a standard milestone's id stays hidden (R6 answers 13 and 14).
- **A line on what each thing is**, under each project, phase and sprint: the phase's in the operating model's words, the project's and the sprint's marked as an example until a record carries one.
- **Answers in plain words, the option beneath.** A stop card's or a gate's choices read as actions ("Start a fresh plan"), the system's key small beneath ("criteria-wrong"); a decision reads "You chose: start a fresh plan" with "The option you tapped: criteria-wrong (Recommended)" beneath.
- **Plain role names**: the scheduler (the Orchestrator), the plan reviewer, the readiness reviewer; a stop or decision that is done reads "Answered"; "Yours" reads "Your decision".
- **One clock**: Chicago, am or pm, with a date when it is not today.
- Why stays a tag that opens its bubble (R5 answer 10, R8 answer 6).
- The rewritten titles are made from words already on the page; for the real desk, each record needs to carry its plain text (docs/design/requests/2026-11-26-timeline-records.md).
""")
comp("Glossary", "Desk", 920, '<div class="dk-stage col" style="max-width:393px"><div class="dk-gl"><div class="kd">Words and who does the work</div><h4>What the words mean</h4>'
  + '<dl><div><dt>The workers are AI</dt><dd>Everyone named below is an AI assistant (a Claude session), not a person. You make the calls; they do the rest.</dd></div>'
  + '<div><dt>Chief of Staff</dt><dd>Your lead AI assistant. It talks with you and runs the projects.</dd></div><div><dt>The reviewer</dt><dd>Checks the spec, in a spec review. Three failed spec reviews stop the work.</dd></div><div><dt>Spec</dt><dd>The checkable statement of what done means for part of the plan.</dd></div><div><dt>New since you looked</dt><dd>The dot on the bell: something happened since you last tapped Mark as seen.</dd></div>'
  + '<div><dt>Strike</dt><dd>A mark in the team’s track record that the spec writer’s work was at fault. Re-specify gives one; criteria-wrong and checks-wrong don’t. These records show no other consequence.</dd></div>'
  + '<div><dt>Tests</dt><dd>Written before the work by the test writer: visible locked tests, and hidden ones the builder never sees.</dd></div>'
  + '<div><dt>Automatic checks</dt><dd>What runs on the builder’s work and on a pull request: the form, the rules, the build and the tests. Not the tests themselves.</dd></div></dl>'
  + '<p class="dk-note">Opened from the <b>?</b> in home’s capsule, or from any word with a dotted underline (that entry is lit).</p></div></div>',
 """# Glossary

One sheet of what the desk's words mean and who does the work (v44; plain-words approach D and question 5, the owner's round 8, answer 28).

- **Opens** from a **?** in home's capsule (the project's top row has no room), and from any word drawn with a dotted underline the first time it appears (spec, check, stop card, readiness card, spec writer); that entry is lit and scrolled to.
- **Who does the work** first, and it says plainly that **the workers are AI** sessions, not people: the Chief of Staff (your lead AI assistant), the scheduler (the Orchestrator), the spec writer, the plan reviewer, Triage, the Critic, helpers; what a session's name is, and what "Handover needed" means.
- **Words**: spec, plan review and round, stop card, readiness card, strike, freeze, gate, milestone, sprint, checks, branch, pull request, main.
- **Codes**: M6, S-011, and how a position number reads (2.2.2.10: phase, milestone, sprint, event).
- A bottom sheet like BottomSheet; closes on its cross, Escape or a tap outside.
""")
comp("BranchToggle", "Desk", 360, '<div class="dk-stage col" style="max-width:300px"><div class="dk-br"><div class="h">Branches <span>Show all</span></div>'
  + ''.join(f'<div class="r"><span><b>{n}</b><small>{c}</small></span><i class="sw{" off" if o else ""}"></i></div>' for n, c, o in [("Main", "where merged work lands", 0), ("First spec", "2.2.1 · S-010", 0), ("Second spec", "2.2.2 · S-011", 1), ("First mockup", "2.3.1 · PR #445", 0)])
  + '<p>A branch is a separate line of work; once merged, it joins main. <i class="ex">names are examples</i></p></div></div>',
 """# BranchToggle

Switches for the map's branches, in MapFilter's panel below its six cuts (v44; the owner's round 8, answer 28: "a branch toggle in the filters").

- **Main and each lane** the map draws in the phase in view (each sprint's or pull request's line), named plainly with its number and code after it in grey, each with a switch (on: green).
- **Switching one off** hides that branch: its stations go nearly blank and its name is struck through on the map; its rows leave the list, the headings above keeping a count of what is hidden (as MapFilter's cuts do, v41). Combines with a cut.
- **"Show all"** brings every branch back; the filter button's cross and "Everything" do too.
- The filter button says what is hidden: "1 branch hidden", or "Your decisions · 2 branches hidden".
- The pointer, the arrow and the landing carry on. The branch names are examples: no record yet lists each sprint's or pull request's branch (docs/design/requests/2026-11-26-timeline-records.md).
""")
comp("SessionName", "Desk", 260, '<div class="dk-stage col" style="max-width:393px"><div class="dk-sn"><span class="tag"><i></i>Plan checks <small>14 Nov</small></span>'
  + '<div class="k">Chief of Staff · Following the second plan through its checks <small>14 Nov</small></div><div class="w">An AI session (a Claude conversation); its name is made from what it set out to do.</div></div></div>',
 """# SessionName

Every AI session is named after what it set out to do (v44; the owner's round 8, answer 28: "an automated session naming").

- **The name** is made from the session's first "doing" line: "Following the second plan through its checks". **A short form** goes on the link tag on each row ("Plan checks"), with the day it began small after it ("14 Nov"); the full name in the link bubble, the at-work row and its sheet, home's project line and the Context view.
- It replaces "CoS 14 Nov": the tag now says what the conversation was about, and the Glossary says what a session is.
- A pipeline run keeps its "Run" tag; the session at work on the project when it ran is named in its bubble.
- An example in the mockup: no record carries a plain name yet. The proposal: each session writes its plain name at start and sets its session title to it (docs/design/requests/2026-11-27-session-names-and-handover.md).
""")
comp("HandoverFlag", "Desk", 220, '<div class="dk-stage col" style="max-width:393px"><div class="dk-sn"><div class="k">At work now · Following the second plan through its checks <span class="ho">Handover needed</span></div>'
  + '<div class="w">The Chief of Staff, your lead AI assistant · since 7:52 am · ending with work open: the second plan waits on your stop-card answer</div></div></div>',
 """# HandoverFlag

A yellow **"Handover needed"** tag on a session that must pass its work to a new one, with why (v44; the owner's round 8, answer 28: "handover required flags").

- **Why** is said beside it: its context (memory) nearly full ("context 91% used"), or ending with work open ("ending with work open: the second plan waits on your stop-card answer").
- **Where**: the session's at-work row and its sheet, its link bubble, and home's project line.
- **Home's priority list** takes a handover only when it needs you: once the session has ended and written its handover, starting the next session is yours ("Start the next session"). A session still at work is flagged but not listed.
- The waiting colours (StatusMark); a 20-point tag like the others.
- An example in the mockup: one session is flagged; no record carries the flag yet. The proposal: each session writes its context use and a `handover_required` flag with its reason in its session lines (docs/design/requests/2026-11-27-session-names-and-handover.md).
""")
V44 = {
 "MapFilter": "- **v44 (round 8, answers 27 and 28):** the cuts read plainly (Your decisions, Big moments, Only what was merged); BranchToggle sits below them; the note says what is left out is hidden from the list and faint on the map.",
 "PriorityList": "- **v44 (round 8, answers 27 and 28):** PlainTitle's rule: the event line plain first (\"Work stopped\"), its codes after in grey (\"Stop card 5 · 2.2.2.10 · S-011\"); the question plain; a line on what the project is (an example); **Decide what’s next** opens the same choices sheet as the project page; **Show on the timeline** opens the project at that event. The widget's item is its Readiness card (1.8.1.3) everywhere.",
 "WaitSheet": "- **v44:** the count on each project's pill opens that project's own wait sheet (the widget's count opened the timeline's).",
 "SessionLink": "- **v44 (round 8, answer 28):** the tag reads the session's short name and the day it began (SessionName); the bubble names the session in full and shows HandoverFlag when it is set.",
 "AtWork": "- **v44 (round 8, answer 28):** the row names the session (SessionName) and carries HandoverFlag with why; the Chief of Staff is called your lead AI assistant.",
 "ProjectLine": "- **v44 (round 8, answer 28):** the line names the session at work by its short name (SessionName), with HandoverFlag when set.",
 "KindSheet": "- **v44 (round 8, answers 27 and 28):** a line on what each kind is at the top (a gate, a stop, a readiness card); choices in plain words with the key beneath; \"You chose\" in place of \"Your words\"; the widget's Readiness card has its own sheet (resubmit or stop); each project's gates are its own (the widget's page showed the timeline's Design gate).",
 "GateRow": "- **v44:** each project's gates are its own: the widget's Design gate is not reached, its decision yours, after its brief is ready.",
 "EventWeight": "- **v44 (round 8, answers 27 and 28):** PlainTitle's rule on every row; the usual actor named plainly when shown (the scheduler, the plan reviewer); a stop or decision that is done reads \"Answered\".",
 "LevelRails": "- **v44:** a line on what each phase (operating-model words) and sprint (an example) is under its heading; a sprint's name plain, its code after it in grey; a milestone's own id after its name in grey, a standard milestone's hidden.",
}
for _k, _v in V44.items():
    if _k in C:
        _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answer 30 (decisions/questions/P-005-design-round-8.md): a small series of the phases in place of the ring; the wait on the line (v45)
comp("PhaseSeries", "Desk", 330, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-ps" role="img" aria-label="Phase 1 of 4, Discovery, waiting on you"><span class="bar"><i class="s wait cur"></i><b class="g"></b><i class="s "></i><b class="g"></b><i class="s "></i><b class="g"></b><i class="s "></i></span><span class="l"><b>Discovery</b> · waiting on you</span></div>'
  + '<div class="dk-ps" role="img" aria-label="Phase 2 of 4, Design, stopped, your call"><span class="bar"><i class="s ok"></i><b class="g ok"></b><i class="s bad cur"></i><b class="g"></b><i class="s "></i><b class="g"></b><i class="s "></i></span><span class="l"><b>Design</b> · stopped, your call</span></div>'
  + '<div class="dk-ps none" role="img" aria-label="No phases on record for this project"><span class="bar"><i class="s "></i><b class="g"></b><i class="s "></i><b class="g"></b><i class="s "></i><b class="g"></b><i class="s "></i></span><span class="l">No phases on record</span></div>'
  + '<div class="dk-psw"><svg viewBox="0 0 300 20" width="300" height="20"><line class="ln" x1="4" x2="292" y1="14" y2="14"/><line class="w" x1="50" x2="292" y1="14" y2="14"/><circle class="bad" cx="50" cy="14" r="4.5"/><circle class="now" cx="292" cy="14" r="3"/><text class="ax" x="4" y="4">31 Oct</text><text class="wt" x="171" y="4" text-anchor="middle">waiting 9 days</text><text class="ax" x="292" y="4" text-anchor="end">now</text></svg></div>'
  + '<p class="dk-note">The series sits under the project’s name on home; the stretch sits on the project’s strip.</p></div>',
 """# PhaseSeries

A small series of a project's four phases, in place of the single ring that held the current phase's number (v45; the owner's round 8, answer 30: "Could we maybe concert this single phase indicator to a smaller series of the phases? Or something of the sort. And then put the waiting time on the line").

- **Four segments**, Discovery, Design, Build and Launch, with a small tick for each gate between them. Done: green (its gate tick green once passed). The current phase: wider, in its state's colour (yellow waiting on you, red stopped, green moving), and named beside the series with its state ("Design · stopped, your call"). Not started: grey.
- **Where**: under each project's name on home, in the Projects section and in the quiet projects' list. A project with no plan on record shows four dashed outlines and "No phases on record".
- **Accessible**: the series is one image with a label ("Phase 2 of 4, Design, stopped, your call").
- **The wait on the line**: the project's strip (31 October to now) carries a stretch in the waiting colour from when the waiting thing began to wait to now, labelled above the line with how long ("waiting 9 days", "waiting 1 h 43 min"); a project with nothing waiting has no stretch. The times are the records' (stop card 5 at 9:42 am on 14 November; the widget's readiness card at 2:53 pm on 4 November).
- Words 5.7:1 or better, the wait's label 4.8:1 or better, in light and dark at their most tinted points (build-v45/README.md).
""")
V45 = {
 "WaitGroup": "- **v45 (round 8, answer 30):** the project's ring gives way to PhaseSeries under its name; its strip carries the wait as a stretch on the line, labelled (\"waiting 9 days\"); the strip starts at the card's left with room above it; the project line keeps the session's name on one line and wraps the count of what is new below it when a HandoverFlag is shown.",
 "DeskHome": "- **v45 (round 8, answer 30):** each project in the Projects section and the quiet list carries PhaseSeries in place of its ring, and the wait on its strip; the slim bar's title sits at the left once condensed, clear of the four buttons.",
 "ProjectCard": "- **v45:** where a project's phase is shown on home it is now PhaseSeries, not a ring.",
 "BranchMap": "- **v45:** main's words plain first, the pull request's number under them in grey (Notes #443, Answer #444, Mockup #445, Questions #446), at least 9 points apart and kept left of the right-hand gate's line; the gate captions are kept 8 points clear of every station and word, moved along their line or shortened to the gate's name (the full caption in their title).",
 "MapFilter": "- **v45:** the count of hidden rows is said once, on the nearest heading that holds them (a heading folded away passes its count up).",
 "TopPills": "- **v45:** below 370 points wide the phase pill shows its ring and number alone, so the project pill keeps its name.",
 "HandoverFlag": "- **v45:** its words take the waiting tag's colour in dark (they were the light colour in both, too dark on dark); 7.0:1 in light, 7.4:1 in dark.",
 "PriorityList": "- **v45:** the two buttons fit one line at 393 (\"Decide what’s next\", \"Show on timeline\"; 14 points, 10 of padding).",
}
for _k, _v in V45.items():
    if _k in C:
        _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 8, answers 31 and 32 (decisions/questions/P-005-design-round-8.md): one line at the head of the map card, opening "About this project" (v46)
comp("ProjectSummary", "Desk", 840, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-mapcard"><div class="mc"><button type="button" class="dk-psl"><i class="d bad"></i><span class="t">Design · the records plan stopped · your call</span><span class="c" aria-hidden="true">›</span></button><div class="in in2"><span>the branch map</span></div><i class="hd"></i></div></div>'
  + '<div class="dk-pss"><div class="k">About this project</div><h4>The timeline</h4><p class="pu">One timeline of everything the AI team does, on your phone. <span class="ex">Example</span></p>'
  + '<h5>Where it stands</h5><p>It is in Design, the second of four phases: 1 of its 7 milestones is reached. That plan failed its third check, so the work has stopped and waits on your decision.</p>'
  + '<h5>Its phases</h5><ul><li><i class="m ok"></i>Discovery<small>Done 13 Nov · 3 of 8 milestones reached</small></li><li><i class="m bad"></i>Design<small>Now · 1 of 7 reached · stopped, your decision</small></li><li><i class="m"></i>Build<small>Planned · 9 milestones</small></li><li><i class="m"></i>Launch<small>Planned · it goes live</small></li></ul>'
  + '<h5>What waits on you</h5><button type="button" class="go">Choose what happens next</button></div>'
  + '<p class="dk-note">The line sits at the head of MapCard; a tap opens the sheet.</p></div>',
 """# ProjectSummary

One line at the head of the map card saying where the project stands, opening "About this project": what the project is for and a snapshot of the bigger picture (v46; the owner's round 8, answer 31: "Is there any room to put a quick summary of what the project is about, and a kind of snapshot text summary of the bigger picture we are working on"; answer 32: "Option C please").

- **The line**: the first row inside MapCard's inner box, 36 high with a hairline under it: a dot in the project's state colour (stopped red, waiting yellow, moving green), the line in ink ("Design · the records plan stopped · your call"; "Discovery · the brief failed · your call"), a chevron. Below 380 points wide it takes its short form ("Design · plan stopped · your call"), never cut. The gate lines, their captions and MapFilter's button start below it. It folds away with the map (MapFold).
- **The sheet** ("About this project"): the project's name; its purpose in one sentence; "Where it stands", two to four sentences (the phase, what is being worked on and toward what, what waits on you, what comes next); "Its phases", the four at a glance; "What waits on you" with "Choose what happens next", which opens the same choices sheet as the stop or card itself (KindSheet).
- **The words are examples.** No record holds a project's purpose or a snapshot yet (docs/design/requests/2026-11-26-timeline-records.md, item 17): the purpose written once when the project starts; the line by the pipeline at each change of state; the snapshot by the Chief of Staff at each session's end and by the pipeline at each gate or stop.
- Contrast: the line 14.9:1 in light and 13.5:1 in dark at its most tinted point; the sheet's smallest words 4.8:1 or better.
""")
V46 = {
 "MapCard": "- **v46 (round 8, answers 31 and 32):** its first row is ProjectSummary's line (where the project stands, opening \"About this project\"); the gate lines, their captions and MapFilter's button start below it; the card is 40 points taller while open, and folds as before.",
}
for _k, _v in V46.items():
    if _k in C:
        _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answers 3 and 4 (decisions/questions/P-005-design-round-9.md): the Needs-you tab, the sheets for each kind of ask, the pull request's checks named (v48)
R9A3 = "“I like the earlier option you recommended. For this one, can you find a way to incorporate the actual checks instead of just “checks passed””"
R9A4 = "“A and no”"
def ny_mark(st, icon):
    return f'<span class="dk-nym {st}">{ic(icon, "bold")}</span>'
def ny_row(st, icon, top, t, meta="", tm="", extra=""):
    return (f'<div class="dk-nyrow">{ny_mark(st, icon)}<span class="bd"><span class="top">{top}' + (f'<span class="tm">{tm}</span>' if tm else '') + '</span>'
            f'<span class="t">{t}</span>' + (f'<span class="meta">{meta}</span>' if meta else '') + extra + '</span></div>')
def chip(p): return f'<span class="dk-nychip">{p}</span>'
EXM = '<i class="dk-nyex">example</i>'
def ny_wait(n, proj, ev, q, why, wait, a="Decide what’s next", b="Show on timeline"):
    return (f'<div class="dk-prl-row"><span class="n">{n}</span><div class="b"><span class="chip">{proj}</span><span class="ev">{ev}</span>'
            f'<span class="q">{q}</span><span class="why"><b>{why}</b> · waiting {wait}</span>'
            f'<span class="acts"><span class="dk-wbtn main">{a}</span>' + (f'<span class="dk-wbtn">{b}</span>' if b else '') + '</span></div></div>')
NYTAB = tabbar("needs").replace('aria-label="Needs you">', 'aria-label="Needs you, 2 waiting">', 1).replace('</button></nav>', '<span class="dk-nybadge" aria-hidden="true">2</span></button></nav>')
comp("NeedsTab", "Desk", 2120, '<div class="dk-stage col" style="max-width:393px"><div class="dk-ny">'
  + '<div class="lt"><span class="asof"><i></i>Live · as of 11:25 am CT</span><h1>Needs you</h1></div>'
  + '<p class="dk-prl-sum"><b>2 things wait on you.</b> You answered 6 in the last 24 hours.</p>'
  + '<div class="dk-prl-h">Waiting on you<small>2</small></div><div class="dk-prl">'
  + ny_wait(1, "Home-screen widget", "<b>The widget’s brief failed its readiness check</b> <span class=\"code\">Readiness card · 1.8.1.3</span>", "Your call: resubmit the widget’s brief, or stop?", "Holds up the Discovery phase", "9 days")
  + ny_wait(2, "The timeline", "<b>Work stopped</b> <span class=\"code\">Stop card 5 · 2.2.2.10 · S-011</span>", "The spec for the records work failed its third spec review: what next?", "Holds up 3 milestones (M6, M7, M8)", "1 h 43 min")
  + '</div><div class="dk-prl-h">Other kinds of ask \u00b7 examples</div><p class="dk-nynote">One example of each other kind, so its sheet can be seen. None waits on you; they count nowhere.</p><div class="dk-prl dk-nykinds">'
  + '<div class="dk-prl-row"><span class="n"></span><div class="b"><span class="chip">The timeline</span><span class="ev"><b>A gate open for your ruling</b> <span class="code">Design gate · case 2</span> ' + EXM + '</span><span class="q">May the timeline work go into Design?</span><span class="why"><b>Holds up the Design phase</b> · drawn as it stood on 13 Nov, before you said proceed</span><span class="acts"><span class="dk-wbtn main">Read the case and rule</span></span></div></div>'
  + ny_wait("", "operating model", "<b>A pull request to merge</b> <span class=\"code\">Pull request</span> " + EXM, "Merge the session names and the handover flag into the operating model?", "Holds up the desk’s session names", "1 h 5 min", "Merge or not", "")
  + '<p class="dk-note" style="padding:8px 0">The open gate first (its sheet is GateOpen), then a pull request, a question, a deploy and a handed-over session, one row each, each opening its sheet (AskSheets).</p></div>'
  + '<div class="dk-prl-h">Sent, being recorded<small>1</small></div><div class="dk-nycard">'
  + ny_row("wait", "clock", chip("operating model") + EXM, "<b>You chose “Merge”:</b> two new lessons go into the operating model <span class=\"code\">Pull request</span>", "Sent 11:24 am · finished on GitHub; shown as answered once the desk reads the record")
  + '</div><div class="dk-prl-h">Kicked back<small>1</small></div><p class="dk-nynote">Not recorded after about 5 minutes. Nothing changed; it stays here until you try again.</p><div class="dk-nycard">'
  + ny_row("bad", "arrow-counter-clockwise", chip("portfolio") + EXM, "<b>You chose “Merge”:</b> the portfolio’s yearly summary page <span class=\"code\">Pull request</span>", "Sent 11:12 am · not recorded after 5 minutes, so nothing changed", extra='<span class="acts"><span class="dk-wbtn main">Try again</span></span>')
  + '</div><div class="dk-nyquiet"><i></i><span>With the AI team: <b>1</b></span>' + ic("caret-right", "bold", "rc") + '</div>'
  + '<div class="dk-prl-h">Answered<small>last 24 hours · 6</small></div><div class="dk-nycard">'
  + ny_row("ok", "check", chip("The timeline"), "<b>You chose phones 360 and 414 points wide:</b> the timeline fits them, with no sideways scroll <span class=\"code\">“360 and 414” · S-011 widths · A</span>", tm="8:47 am")
  + ny_row("ok", "check", chip("The timeline"), "<b>You chose to start a fresh spec:</b> a new spec replaces the first one, its spec reviews start again from zero, and it is not a strike <span class=\"code\">criteria-wrong · Stop card 4 · S-010</span>", tm="13 Nov, 10:58 pm")
  + '<div class="dk-nyfold"><span>Earlier</span><small>3</small>' + ic("caret-right", "bold", "rc") + '</div></div>'
  + '<div class="dk-nytabs">' + NYTAB + '</div></div>'
  + '<p class="dk-note">The tab is a view of its own: its icon lit, its badge the waiting count. Desk returns home where it was.</p></div>',
 f"""# NeedsTab

The Needs-you tab: one list of everything that is the owner's, waiting or done. Chosen by the owner on 27 November 2026 (decisions/questions/P-005-design-round-9.md, answer 3, a comment on the Needs-you options page: {R9A3}; option A of docs/design/mockups/options-r9-needs/, as recommended). Mockup v48.

- **A view of its own**, opened by the third tab (TabBar): its icon lit, the Plan tab off while it shows, its badge the waiting count.
- **The counts agree with home**: the badge, the "Waiting on you" heading and the sentence count only what really waits, the same as home's PriorityList (2 in the mockup: "2 things wait on you. You answered 6 in the last 24 hours."). The example kinds add nothing to any count. **Desk** returns home where it was, with home's PriorityList. From a project's page the tab first closes the project.
- **The large title** as home's: the live label, "Needs you", the short mark; a slim bar takes the title once it scrolls away. Under it one sentence: how many things wait, and how many were answered in the last 24 hours.
- **Its sections, top down:** **Waiting on you** (home's PriorityList rows themselves, in home's order, and only those); **Other kinds of ask · examples**, just below it (one row each for a question, a pull request, a deploy and a session to start, each marked example and opening its sheet, AskSheets; not ranked, a plain grey disc in place of a number, and counted nowhere); **Sent, being recorded** (an answer finished on GitHub that the desk has not yet read); **Kicked back** (not recorded after about 5 minutes: nothing changed, with Try again; it never moves back to Waiting); **With the AI team** (one quiet line with the count, opening the session at work); **Answered** (the last 24 hours open, each saying what was chosen and what it did, its code after in grey; older ones folded under **Earlier**). Tapping an answered row reads it (the question, the owner's words, the choices it had, what it changed) or opens its card.
- **Marks**: a small disc in the soft status colours: green check for answered, yellow clock for being recorded, red turn-back for kicked back, a grey pair for the AI team. Colour: the soft status colours, the one blue for the selected tab, the ground.
- **Examples, marked so**: the Sent and Kicked-back rows, the other kinds of ask and the session's name; no record carries them yet. The answered rows are the owner's real rulings of 12 to 14 November (the mockup's own days).
- Plain words first, codes after in grey (PlainTitle); text 4.5:1 or better. {SRC}
""")

comp("AskSheets", "Desk", 2400, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("question") + 'Question</div><p class="dk-nyw">A question: the AI team needs your call before it goes on. Each question has its own answer.</p>'
  + '<h2>Should every merge send a phone alert, or only what needs you?</h2><p class="dk-nysub">Question · The timeline ' + EXM + '</p><div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<h3>Your answer</h3><div class="opts"><span class="opt rec"><b>Only what needs you</b>Merges show here and on the bell; your phone stays quiet for them.<span class="key">only-needs</span></span><span class="opt"><b>Every merge too</b>Each merge also sends an alert to your phone.<span class="key">every-merge</span></span></div>'
  + '<h3>Or in your own words</h3><div class="dk-nyown">Say it your way; it is recorded as you write it</div><div class="dk-nyacts"><span class="dk-wbtn main big">Send your words</span></div></div>'
  + '<div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("git-pull-request") + 'Pull request</div><p class="dk-nyw">A pull request is a set of changes waiting to be merged into a project.</p>'
  + '<h2>Merge the session names and the handover flag into the operating model?</h2><p class="dk-nysub">Pull request #212 · operating model ' + EXM + '</p><div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<h3>Automatic checks <span class="c">3 of 4 passed, 1 running</span></h3><p class="dk-note">Every check named, then the AI reviews (CheckList).</p>'
  + '<h3>Your answer</h3><div class="opts"><span class="opt"><b>Merge</b>Opens the pull request on GitHub at its merge button; one tap there merges it, and the session names reach the desk. It changes the rules, so merging also gives your own say that the rules ask for.<span class="key">merge</span></span><span class="opt"><b>Not yet</b>It stays open and stays here. The AI team is told you held it; nothing changes.<span class="key">hold</span></span></div></div>'
  + '<div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("rocket-launch") + 'Deploy</div><p class="dk-nyw">A deploy puts a new version live. The desk’s deploys wait for your approval.</p>'
  + '<h2>The desk’s new version is ready to go live</h2><p class="dk-nysub">Deploy · The timeline ' + EXM + '</p><div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<h3>What goes live</h3><ul class="dk-nyck"><li>' + ny_mark("ok", "check") + '<span>Built and checked<small>its run passed</small></span></li><li><i class="m"></i><span>The timeline page on the desk<small>what you see changes; nothing is lost</small></span></li></ul>'
  + '<h3>Your answer</h3><div class="opts"><span class="opt"><b>Approve</b>Opens the run’s approval page on GitHub; one tap there sends it live.<span class="key">approve</span></span><span class="opt"><b>Hold</b>Nothing goes live. It waits here until you approve, and the AI team is told.<span class="key">hold</span></span></div></div>'
  + '<div class="dk-ksheet"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("play-circle") + 'Start the next session</div><p class="dk-nyw">An AI session works until its conversation is full or its work is handed on. Starting the next one is yours.</p>'
  + '<h2>Start the next session for Model-Lab’s Chief of Staff?</h2><p class="dk-nysub">Handover · Model-Lab ' + EXM + '</p><div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<h3>The session</h3><ul class="dk-nyck"><li><i class="m"></i><span>Writing up the lab’s overnight merges<small>Chief of Staff · began 13 Nov, 6:40 pm · ended 14 Nov, 10:50 am</small></span></li></ul>'
  + '<h3>Why a handover is needed</h3><p><span class="dk-kst wait">Handover needed</span> its conversation was nearly full, so it ended with work open and wrote a handover</p>'
  + '<h3>The handover opens</h3><div class="q dk-nyho">Where things stand: four pull requests merged overnight. Next: check the lab’s results page against the new runs, then put the summary to you.</div>'
  + '<div class="dk-nyacts"><span class="dk-wbtn main big">Start the next session</span></div></div>'
  + '<p class="dk-note">Each opens from its row in NeedsTab. A tap on a choice says what follows; the mockup sends nothing.</p></div>',
 f"""# AskSheets

The sheets for the other kinds of ask in the Needs-you tab: a question, a pull request to merge, a deploy to approve, and starting the next session. Chosen by the owner on 27 November 2026 (decisions/questions/P-005-design-round-9.md, answer 3: {R9A3}; answer 4: {R9A4}; the sheets as drawn in option A of docs/design/mockups/options-r9-needs/, the pull request's checks as option A of docs/design/mockups/options-r9-pr-checks/). Mockup v48.

- **One shape for all four**, KindSheet's: the kind's icon and word, one line on what this kind of thing is, the title, the project and code in grey (an example mark while no record carries it), its state and Yours; then what the kind needs; then **Your answer**, each choice saying what follows, its key beneath in grey. The recommended choice is edged in the one blue, never picked for you.
- **A question**: its choices, then **Or in your own words** (a box, recorded as written) and **Send your words**. Each question has its own answer (P-001 trial-view notes 1, note 15).
- **A pull request to merge**: its checks, every one named (CheckList); then **Merge** or **Not yet**. Merging opens the pull request at its merge button on GitHub. When the change touches the rules, the Merge choice says so: merging also gives the owner's own say that the rules ask for. That say is never shown as a check waiting on the owner (answer 4, "no").
- **A deploy to approve**: what goes live and that it was built and checked; **Approve** (the run's approval page on GitHub) or **Hold**.
- **Start the next session**: the session (its name, who, when it began and ended), why a handover is needed (HandoverFlag), the handover's opening lines fading out, and **Start the next session**, which opens a new Claude session with the handover as its first message.
- **Every answer finishes with one tap on GitHub's page** (decisions/questions/P-005-acting.md); the desk holds no key that writes. Until the record lands the row shows under Sent, being recorded (NeedsTab).
- A sheet of BottomSheet's shape and motion; the close mark, a tap on the scrim and Escape close it. Records last, as KindSheet. {SRC}
""")

def ck_row(st, icon, name, word, line, meta, wst=None):
    return (f'<div class="dk-ckr">{ny_mark(st, icon)}<span class="bd"><span class="top"><span class="n">{name}</span><span class="dk-ckst {wst or st}">{word}</span></span>'
            f'<span class="l">{line}</span><span class="meta">{meta}</span></span>{ic("caret-right", "bold", "rc")}</div>')
comp("CheckList", "Desk", 1380, '<div class="dk-stage col" style="max-width:393px"><div class="dk-ksheet">'
  + '<h3>Automatic checks <span class="c">3 of 4 passed, 1 running</span></h3><div class="dk-ck">'
  + ck_row("wait", "clock", "The pull request’s form", "Running", "Checking again: its description was edited at 11:24 am.", '12 s so far · <span class="code">pr-body / pr-body</span>')
  + ck_row("ok", "check", "The rules", "Passed", "All 47 rules passed.", '4 min 31 s · <span class="code">governance / governance</span>')
  + ck_row("ok", "check", "The build and tests", "Passed", "The desk builds, and every test passes.", '3 min 48 s · <span class="code">desk-build / build</span>')
  + ck_row("ok", "check", "The signal to the desk", "Passed", "It told the desk this needs you, and that no question is open.", '14 s · <span class="code">governance / owner-signal</span>')
  + '</div><h3>AI reviews <span class="c">2 of 2 passed</span></h3><div class="dk-ck">'
  + ck_row("ok", "check", "The reviewer", "PASS", "Ran the tests and the rules; each change was made by the agent that owns that part.", '9:48 am · <span class="code">reviews/212/reviewer.md</span>')
  + ck_row("ok", "check", "The design reviewer", "PASS", "Read the session names as the desk shows them, at 360 and 414 wide: plain and readable.", '10:14 am · <span class="code">reviews/212/design-reviewer.md</span>')
  + '</div><h3>Your answer</h3><div class="opts"><span class="opt"><b>Merge</b>Opens the pull request on GitHub at its merge button; one tap there merges it. It changes the rules, so merging also gives your own say that the rules ask for.<span class="key">merge</span></span></div></div>'
  + '<div class="dk-ksheet"><span class="dk-ckback">' + ic("caret-left", "bold") + 'The pull request</span><div class="kd">' + ic("git-pull-request") + 'The run on GitHub</div><h2>The rules</h2><p class="dk-nysub">governance / governance · run 4182 · 9:07 am ' + EXM + '</p>'
  + '<div class="row"><span class="dk-ckst ok">Passed</span><span class="dk-nysub" style="margin:0">4 min 31 s</span></div><h3>Its steps</h3><ul class="dk-nyck">'
  + '<li>' + ny_mark("ok", "check") + '<span>Check out<small>3 s</small></span></li><li>' + ny_mark("ok", "check") + '<span>Tests<small>npm ci, build, test · 3 min 52 s</small></span></li><li>' + ny_mark("ok", "check") + '<span>Governance checks<small>47 rules · 36 s</small></span></li></ul>'
  + '<div class="dk-nyacts"><span class="dk-wbtn main big">Open on GitHub</span></div></div>'
  + '<p class="dk-note">Each row opens its run, or its review’s record; Back returns to the pull request.</p></div>',
 f"""# CheckList

A pull request's checks, each one named, in place of "Its checks passed". Chosen by the owner on 27 November 2026 (decisions/questions/P-005-design-round-9.md, answer 3: {R9A3}; then, asked "A, B or C?" and whether "the last is yours" should show or fold into the Merge answer, answer 4: {R9A4}; option A of docs/design/mockups/options-r9-pr-checks/). Mockup v48.

- **Two groups** on the pull-request sheet (AskSheets): **Automatic checks**, GitHub's runs on the pull request's last change (the pull request's form, the rules, the build and tests, the signal to the desk), and **AI reviews** (the reviewer, the design reviewer: each verdict with one line from its record). Each heading counts in plain words ("3 of 4 passed, 1 running", "2 of 2 passed").
- **Each row**: a small disc in the soft status colours, the check's plain name, its state word (Passed, Running, Failed; PASS or FAIL for a review), one line on what it found, then its time and its code in grey (`governance / governance`, `reviews/212/reviewer.md`). Failed, then running, sort to the top; the rest keep their order.
- **Tap through**: a run opens the run on GitHub (what it does, its steps with their times, Open on GitHub); a review opens its record (who and against what, what it ran, its notes). Each reader has **‹ The pull request** to come back.
- **The owner's own say is not a check.** A change to the rules needs the owner's own verdict (governance/risk-paths.toml, R3). It is not drawn as a check waiting on the owner and carries no Yours mark: the rules row reads Passed ("All 47 rules passed"), the heading counts without it, and the **Merge** choice says that merging also gives the owner's own say that the rules ask for (answer 4, "no").
- The names are the real ones: .github/workflows/governance.yml (jobs governance and owner-signal), desk-build.yml, pr-body.yml; the 47 rules of `governance/checks/govlib.py list-checks`; the reviews of governance/risk-paths.toml, recorded in reviews/<PR>/<reviewer>.md. The pull request, its number, times and review words are examples. scrub-proof.yml never runs on a pull request, so it is not drawn.
- Colour: the soft status colours only (green passed, yellow running, red failed); the Passed word darkened a fifth in light so it reads at 4.5:1 on its wash. {SRC}
""")
V48 = {
 "TabBar": "- **v48 (round 9, answer 3):** the Needs-you tab opens the NeedsTab view (one list of what is the owner's), its icon lit and its badge the waiting count, the same number as home's PriorityList (only what really waits; examples never count) (a small ink disc, 18 high, ringed in the bar's colour); Desk returns home with its PriorityList. Plan is off while the view shows.",
 "PriorityList": "- **v48 (round 9, the fault found with answer 3):** the list is kept on coming back: after Back from a project's page, or Desk, home shows the PriorityList again (since v45 it fell back to the older grouped cards, because the widget's row, renamed by v44, lost its event line and the list waited for it). Its rows are also NeedsTab's Waiting on you.",
 "KindSheet": "- **v48 (round 9, answers 3 and 4):** four more kinds use its shape in the Needs-you tab: a question, a pull request, a deploy and starting the next session (AskSheets); the pull request's checks are each named (CheckList).",
}
for _k, _v in V48.items():
    if _k in C:
        _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answer 5 (decisions/questions/P-005-design-round-9.md): a gate open for the owner's ruling, and a reader for any record (v49)
R9A5 = "“I approve all of your recommendations”"
R9A5W = ("Chosen by the owner on 28 November 2026 (decisions/questions/P-005-design-round-9.md, answer 5: " + R9A5
         + "; option A of each on docs/design/mockups/options-r9-gate/, as recommended). Mockup v49.")
LINKED = ("Records are read inside the desk, with GitHub one tap away: for the timeline design this sets aside P-001-design-lab-open answer 9 "
          "(asked \"The gate document: shown inside the desk too, or only linked on GitHub?\", the owner answered \"Linked\"; decisions/questions/P-001-design-lab-open.md).")
def irr(): return '<span class="dk-irr">Can’t be undone</span>'
def grec(title, path):
    return (f'<div class="dk-grec"><span class="ri">{ic("file-text")}</span><span class="rt"><b>{title}</b><small class="code">{path}</small></span>{ic("caret-right", "bold", "rc")}</div>')
GRECS = ('<div class="dk-grecs">' + grec("The case for the Design gate, written a second time", "docs/gates/P-005/design-gate-2-case.md · the case")
  + grec("Notes on case 2: proceed, and the Critic’s points left", "decisions/P-005/dor-3-notes.md")
  + grec("Who the timeline is for", "docs/projects/P-005.md · section 9: the owner is the user")
  + grec("Phase gates", "OPERATING_MODEL.md §4 · S-024") + '</div>')
def gopt(b, f, key, rec=False, kill=False):
    return (f'<span class="opt{" rec" if rec else ""}{" kill" if kill else ""}"><b>{b}</b>' + (irr() if kill else '') + f'<span class="f">{f}</span><span class="key">{key}</span></span>')
comp("GateOpen", "Desk", 2200, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-ksheet dk-gopen"><div class="grab"></div><span class="x" aria-label="Close">' + ic("x", "bold") + '</span>'
  + '<div class="kd">' + ic("flag") + 'Gate · open for your ruling</div><h2>May the timeline work go into Design?</h2>'
  + '<p class="dk-nysub">Design gate · case 2 · The timeline · drawn open as it stood 13 Nov, before you said proceed ' + EXM + '</p>'
  + '<div class="row"><span class="dk-kst wait">Waiting on you</span>' + you() + '</div>'
  + '<p class="dk-gask">Should the timeline work go on from Discovery into Design? Proceeding starts Design: scenarios written, joins mapped, today’s waits measured and the records tested, ending with a reviewed plan, at no new cost. The case and the Critic both recommend proceed.</p>'
  + '<h3>The case opens</h3><div class="dk-gcase"><p class="fade">The timeline shows the agents’ work, and your needs, in one view. Its brief passed its readiness check after one fail, resubmitted under your standing proxy. Proceeding starts Design. Two Discovery steps still read not reached, though their records exist…</p>'
  + '<span class="dk-glink">Read the whole case' + ic("caret-right", "bold", "rc") + '</span></div>'
  + '<h3>What the Critic says</h3><div class="dk-gev"><div class="top">' + ic("magnifying-glass") + '<b>The Critic</b><span class="dk-kst ok">Recommends proceed</span></div>'
  + '<p>You have the ask, the plan, the risks including the copying job, the costs and the stop rule; none of the faults left is a reason to hold again.</p><span class="dk-glink">Its six points left' + ic("caret-right", "bold", "rc") + '</span></div>'
  + '<h3>What the user stand-in says</h3><div class="dk-gev"><div class="top">' + ic("user") + '<b>The user stand-in</b><span class="dk-kst idle">Not needed</span></div>'
  + '<p>You are the timeline’s own user, so no simulated user is asked. Where one runs, its verdict shows here: approve or reject, with a line why.</p></div>'
  + '<h3>Your ruling</h3><div class="opts">'
  + gopt("Proceed", "Design starts on the plan above. No new spend; each unknown has a test or comes back to you.", "proceed", rec=True)
  + gopt("Hold", "Nothing moves. The case is written again, the Critic reads it again, and it comes back to you.", "hold")
  + gopt("Recycle", "The work goes back into Discovery as its next round, with your reason; its steps run again.", "recycle")
  + gopt("Kill", "The timeline work closes and leaves the desk.", "kill", kill=True) + '</div>'
  + '<p class="ex">A gate is never answered for you by proxy. A tap only fills in your answer; you save it on GitHub.</p>'
  + '<h3>Records</h3>' + GRECS + '</div>'
  + '<div class="dk-prl-h">On the list</div>'
  + gate_row(("wait", "Yours · open"), "Design gate", "The case and the Critic say proceed · waiting since 13 Nov", "wait", False).replace('class="dk-gate"', 'class="dk-gate open"', 1)
  + '<div class="dk-ny" style="padding-bottom:0"><div class="dk-prl-h">On home, row 1</div><div class="dk-prl">'
  + '<div class="dk-prl-row dk-gprow"><span class="n">1</span><div class="b"><span class="chip">The timeline</span><span class="ev"><b>A gate is open for your ruling</b> <span class="code">Design gate · case 2</span></span>'
  + '<span class="q">May the timeline work go into Design?</span><span class="why"><b>Holds up the Design phase</b> · the case and the Critic say proceed · waiting 1 h 12 min ' + EXM + '</span>'
  + '<span class="dk-ghch"><span class="hb rec">Proceed</span><span class="hb">Hold</span><span class="hb">Recycle</span><span class="hb">Kill</span></span>'
  + '<span class="acts"><span class="dk-wbtn main">Read the case and rule</span><span class="dk-wbtn">Show on timeline</span></span></div></div></div></div>'
  + '<p class="dk-note">The open state is an example: today no gate is open. Each choice says what follows; a tap says the mockup sends nothing.</p></div>',
 f"""# GateOpen

A gate open for the owner's ruling: its sheet, and its row on the timeline's list and on home. {R9A5W}

- **The sheet** (KindSheet's shape): the kind, "Gate · open for your ruling"; the question as its title ("May the timeline work go into Design?"); the gate, its case and project in grey, and when it is drawn from (an example mark while no gate is open); Waiting on you and Yours.
- **The ask** first, in the sheet's larger words: the question, what proceeding starts, and what the case and the Critic recommend.
- **The case opens**: its opening paragraph, three lines fading out, then **Read the whole case**, which opens RecordReader on the case.
- **What the Critic says**: the gate Critic's verdict as a tag (Recommends proceed, in the passed colour) and one line, with **Its six points left** opening the Chief of Staff's notes in RecordReader.
- **What the user representative says**: its verdict where one runs (approve or reject, with a line why); here **Not needed**, since the owner is the timeline's own user (docs/projects/P-005.md, section 9; L-0008).
- **Your ruling**: the four choices of OPERATING_MODEL §4, each saying what follows, its key beneath in grey: **Proceed** (edged in the one blue, recommended, never picked for you), **Hold**, **Recycle**, **Kill**, marked **Can’t be undone** in the bad tag's colour ("the project closes"). A gate is never answered by proxy (L-0049); a tap only fills in the answer, saved on GitHub (P-001-gate-buttons, A).
- **Records last**, one row per record (RecordReader): its plain title, its file in grey, a chevron; each opens the reader.
- **On the list** (GateRow): the gate row reads **Yours · open**, its ring and row in the wait colour, one line: what the case and the Critic say and how long it has waited.
- **On home** (PriorityList): the open gate is row 1 (it holds up a whole phase), its number in the wait colour; its four choices as buttons under the question (Proceed edged in blue), then **Read the case and rule** (the sheet) and **Show on timeline**. Each button's tap says what follows; Kill's says it can't be undone. The count everywhere includes it: home's sentence, NeedsTab's badge and Waiting on you, the project's own count.
- The gate drawn is the timeline's real Design gate as it stood on 13 November, after case 2 and before the owner said proceed: its words are from docs/gates/P-005/design-gate-2-case.md and decisions/P-005/dor-3-notes.md. Its open state, its place on home and its wait are examples and say so.
- Colour: the soft status colours (wait for open, the passed colour for the Critic's verdict, bad for Can’t be undone, lifted in dark to read at 4.5:1 or better), the one blue for the recommended choice, the ground. Milestone and sprint shapes untouched. {LINKED} {SRC}
""")

comp("RecordReader", "Desk", 1250, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-reader"><div class="bar"><span class="dk-ckback">' + ic("caret-left", "bold") + 'Design gate</span></div>'
  + '<div class="kd">' + ic("file-text") + 'Gate case</div><h1>The case for the Design gate, written a second time</h1>'
  + '<p class="code">docs/gates/P-005/design-gate-2-case.md · the Chief of Staff · 13 Nov</p>'
  + '<p class="open">The timeline shows the agents’ work, and your needs, in one view. Its brief passed its readiness check after one fail, resubmitted under your standing proxy. Proceeding starts Design.</p>'
  + '<p class="code">docs/projects/P-005.md:73, :74, :95 · reviews/P-005/_critic-dor.md</p>'
  + '<h2>The recommendation</h2><p>Proceed: Design needs no new spend, and each unknown has a test or comes back to you.</p><p class="code">docs/projects/P-005.md:119, :158</p>'
  + '<h2>The risks</h2><ul><li>Halving waits may be out of reach.</li><li>A stopped view may look quiet; Design adds its check.</li></ul>'
  + '<div class="foot"><span class="dk-wbtn main big">Open on GitHub</span></div></div>'
  + '<div class="dk-prl-h">Records on any sheet</div>' + GRECS
  + '<p class="dk-note">Every sheet\'s Records line is one row per record; each opens the reader, and back returns to the sheet.</p></div>',
 f"""# RecordReader

One plain page for any record the desk holds: a gate case, a stop card's notes, a research memo, a ruling, a handover, a review. {R9A5W}

- **A page pushed from the right** over whatever opened it (a sheet, or another reader), on the ground; **‹ back** at the top names where it came from ("‹ Design gate", "‹ At work now") and returns there; Escape does the same. Reduced motion: no slide.
- **Top**: the kind in small caps with a document mark ("Gate case", "Research memo · revision 3", "Your ruling", "Handover · part 11"); the record's **plain title**, 24 bold; the file, who wrote it and when, in grey.
- **The opening paragraph first, in larger text** (19 on 28): every record written for the owner opens with one plain paragraph (AGENTS.md §4, Plain English first; in a gate case, the ask). Where a record has none, its summary goes first and a grey line says so. Its citations follow in grey.
- **The rest in sections**: a heading (17 semibold over a hairline), paragraphs and lists at 16 on 24, each section's citations in grey after it.
- **Open on GitHub** at the foot (the ink button): the file on GitHub at the version read. The mockup sends nothing.
- **Records rows**: on every sheet (KindSheet, GateOpen, AskSheets, AtWork, the checks' review records) the Records line becomes one row per record: its plain title (or its kind, where the mockup holds only the name), its file in grey with a short note, a chevron; each row opens the reader. A record the mockup does not hold opens a short reader with its kind, name and file, saying so.
- {LINKED}
- Plain words first, codes after in grey (PlainTitle); text 4.5:1 or better; colour only the ground and the soft status colours. {SRC}
""")
V49 = {
 "GateRow": "- **v49 (round 9, answer 5, " + R9A5 + "; options-r9-gate/, A):** an open gate's row reads **Yours · open**, its ring and row in the wait colour, with what the case and the Critic say and how long it has waited; tapped, it opens its open sheet (GateOpen). " + LINKED,
 "KindSheet": "- **v49 (round 9, answer 5, " + R9A5 + "; options-r9-gate/, A):** a gate open for the owner's ruling has its own sheet (GateOpen); every sheet's Records line becomes one row per record, plain title first and file in grey, each opening RecordReader. " + LINKED,
 "PriorityList": "- **v49 (round 9, answer 5, " + R9A5 + "; options-r9-gate/, A):** an open gate is row 1, its number in the wait colour, its four choices as buttons and **Read the case and rule** (GateOpen); with it home says 3 things need you. " + LINKED,
 "NeedsTab": "- **v49 (round 9, answer 5, " + R9A5 + "; options-r9-gate/, A):** Waiting on you lists the open gate too, first, as home does; the badge, the heading and the sentence say 3, the same as home. Its rows' Records open RecordReader. " + LINKED,
}
for _k, _v in V49.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answer 6 (decisions/questions/P-005-design-round-9.md): every project on the same page, its map drawn like the others; the empty and can't-read states (v50)
R9A6 = "“I agree, only caveat is the branch map you drew up looks very different than the others”"
R9A6W = ("Chosen by the owner on 28 November 2026 (decisions/questions/P-005-design-round-9.md, answer 6: " + R9A6
         + "; option A of docs/design/mockups/options-r9-states/, and the four states as drawn there; the caveat read as: the map of a project with no plan is BranchMap's own drawing, not one of its own). Mockup v50.")
OM_SP = [("Four lessons", [(13, "10:00", "commit", ""), (13, "11:04", "commit", ""), (13, "11:22", "merge", "")]),
         ("The spec-number fix", [(13, "17:36", "commit", ""), (13, "18:05", "review", "bad"), (13, "18:26", "review", ""), (13, "18:53", "decision", ""), (13, "19:19", "review", ""),
                                  (13, "19:57", "review", "bad"), (13, "20:08", "review", ""), (13, "20:24", "check", ""), (13, "20:55", "merge", "")]),
         ("Its build", [(13, "18:56", "commit", ""), (13, "19:07", "commit", ""), (13, "19:16", "merge", "into")]),
         ("Two lessons", [(13, "21:40", "commit", ""), (13, "22:56", "merge", "")])]
def np_row(k, st, meta, title, code, word, who, main=False):
    return (f'<div class="dk-npr{" main" if main else ""}"><span class="dk-ev-ico{" main" if main else ""}">{ic(EVI[k])}<span class="dk-mark {st}">{MK[st]}</span></span>'
            f'<div class="tx"><div class="m">{meta}</div><div class="t"><b>{title}</b> <span class="code">{code}</span></div><div class="by"><span class="dk-kst {st}">{word}</span> by {who}</div></div></div>')
def np_line(dot, words):
    return f'<button type="button" class="dk-psl"><i class="d {dot}"></i><span class="t">{words}</span><span class="c" aria-hidden="true">›</span></button>'
NP_TOP = ('<div class="dk-tp"><span class="bk" aria-label="All projects">‹</span><span class="pill">operating model<span class="cv">▾</span></span>'
          '<span class="pill dk-npph"><span class="rg0" aria-hidden="true"></span>No phases yet<span class="cv">▾</span></span><span class="sp"></span><span class="ic" aria-label="New since you last looked: 8">•</span><span class="ic" aria-label="More">⋯</span></div>')
NP_BTNS = ('<div class="dk-npacts"><span class="dk-npbtn main">' + ic("arrow-clockwise", "bold") + 'Try again</span><span class="dk-npbtn">' + ic("arrow-square-out", "bold") + 'Open on GitHub</span></div>')
BLBELLF = f'<span class="dk-capsule glass" style="display:inline-flex"><button aria-label="Since you last looked: nothing to compare yet, this is your first look">{ic("bell", "bold")}</button><button aria-label="More">{MORE}</button></span>'
comp("ProjectStates", "Desk", 2460, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-prl-h">A project with no plan</div>' + NP_TOP
  + '<div class="dk-mapcard dk-npcard"><div class="mc">' + np_line("np", "No plan yet · 20 merged · nothing for you")
  + branch_map(view=("10:00", "11:04", "11:22"), vw=341, data=OM_SP, vis_sp=0, aria="Branch map of operating model: main and its four recent branches") + '<i class="hd"></i></div></div>'
  + '<div class="dk-npl"><div class="lh"><b>What happened lately</b><span>top down, oldest first</span></div><p class="er">Earlier this month: 17 more pull requests merged, 4 to 11 Nov</p><div class="dy">13 Nov</div>'
  + np_row("commit", "ok", "Commit · 10:00 am · Four lessons", "Three lessons from the timeline work written", "LL-050 to LL-052", "Done", "the Chief of Staff")
  + np_row("commit", "ok", "Commit · 11:04 am · Four lessons", "A lesson: a new spec was given a number another spec held", "LL-053", "Done", "the Chief of Staff")
  + np_row("merge", "ok", "Merge · 11:22 am · main", "Four lessons from the timeline work merged", "PR #57", "Merged", "you", True)
  + np_row("review", "bad", "Review · 6:05 pm · The spec-number fix", "Its plan check failed, round 1", "S-038 · B1", "Failed", "the plan reviewer")
  + '<div class="end"><i class="nw"></i><b>Now · 11:25 am</b> Nothing newer. Read 1 min ago.</div></div>'
  + '<div class="dk-prl-h">Home, nothing waiting</div>'
  + '<div class="dk-npcalm" role="status"><i class="d"></i><div><p class="a">Nothing needs you.</p><p class="b">The AI team is at work on 1 project; the other 4 are quiet. Read 1 min ago. ' + EXM + '</p></div></div>'
  + '<div class="dk-prl-h">Being read</div>'
  + '<div class="dk-mapcard dk-npcard"><div class="mc short">' + np_line("run", "Checking portfolio…") + '<div class="dk-npshim">the map and the list as last read, greyed, a slow sheen across them</div></div></div>'
  + '<div class="dk-npl"><div class="end"><i class="spin"></i>Checking for anything newer…</div></div>'
  + '<div class="dk-npquiet"><b>Nothing waits on you in operating model, Model-Lab</b><span><i class="d"></i>Checking portfolio…</span></div>'
  + '<p class="dk-note">On home, the project being read leaves the quiet line, which says it is being checked (v56).</p>'
  + '<div class="dk-prl-h">The desk can’t read it</div>'
  + '<div class="dk-mapcard dk-npcard"><div class="mc short">' + np_line("bad", "Can’t read since 9:14 am · tap for what to do") + '</div></div>'
  + '<div class="dk-npcant"><p><b>The desk can’t read Model-Lab since 9:14 am.</b> What shows here is from then; anything newer, even something waiting on you, would not show. ' + EXM + '</p>' + NP_BTNS + '</div>'
  + '<div class="dk-npl"><div class="end bad"><span class="dk-kst bad">Can’t read</span> Nothing newer can be shown: the desk last read Model-Lab at 9:14 am.</div></div>'
  + '<div class="dk-npcant home"><div class="hr"><b>Model-Lab</b><span class="l"><i class="d"></i>Can’t read since 9:14 am</span> ' + EXM + '</div><p class="s">So nothing from Model-Lab after 9:14 am shows, even something that waits on you.</p>' + NP_BTNS + '</div>'
  + '<div class="dk-prl-h">The first open</div>'
  + '<p class="dk-npwel"><b>Welcome.</b> This is all your projects at once. From your next visit, anything new since this one is marked. ' + EXM + '</p>'
  + f'<div class="dk-blcaps">{BLBELLF}<span>the bell on the first open: no dot</span></div>'
  + '<p class="dk-note">No “new since you last looked” marks or counts on the first open, the phase heading’s included: there is no last look to count from. The bell’s sheet says “Nothing to compare yet: this is your first look” (BellSheet).</p></div>',
 f"""# ProjectStates

A project with no plan on the same page as every planned project, and the four states the desk was missing: nothing waiting, being read, can't read, the first open. {R9A6W}

- **A project with no plan** (operating model, Model-Lab, portfolio: none has a status file with a phase) opens on the planned project's page, not a page of its own (option A). **The top row** (TopPills): back, the project's pill, and the phase pill saying **No phases yet** with a hollow ring (below 400 points wide, no ring; where the project's name leaves too little room, as operating model's at 393 and every quiet project's below 370, it says "No phases", never cut); its menu says none is on record yet and that a plan's phases and gates will show there.
- **The map card** (MapCard): its first row is ProjectSummary's line, a grey dot and **No plan yet · 20 merged · nothing for you** (below 380: "No plan yet · nothing waits on you"; never cut, so the month's count is said briefly and in full in the sheet), opening About this project (its purpose, where it stands, Its phases: none on record, this month's count, what waits on you: nothing). Inside it, **BranchMap's own drawing** (the owner's caveat): main along the bottom and the project's recent branches as lanes above it, named by the branch alone (a planned project's lanes carry a sprint number; a branch has none), the same grooves, stations and icons, label style, window over the rows in view, card padding, filter button and fold handle. No phase row, no milestone selection, no gate lines. Main's words under each merge as on the timeline (plain word first, the pull request's number under it in grey); where main is crowded (six or seven merges) the rest carry the number alone. A merge into a branch (operating model's build joining the fix's branch) stays on its branch. With nothing waiting on the owner there is no now station on the map; the list ends with Now.
- **The list**: "What happened lately", top down, oldest first; one line for the month's earlier work; a day heading; each row its kind's icon and mark, kind · time · lane in grey, the plain title in ink and its code in grey, a **real state word** (Done, Merged, Passed, Answered, Failed) and who; it ends with **Now · 11:25 am**, Nothing newer, Read 1 min ago. Each row carries its station, so the window on the map follows the scroll.
- **Home, nothing waiting**: one calm line in place of the priority list ("Nothing needs you.", what the AI team is at work on and how many are quiet, when the desk last read); the Needs-you badge goes, and the tab's sentence ("Nothing waits on you."), its Waiting count (0), the project's pill (no count) and the tab's label for screen readers ("Needs you, nothing waiting") say the same; the projects stay below. The bell keeps its own rule (BellSheet): its dot means new since you looked, so it stays while something is new (v56; v50 took it away, when the dot meant waiting).
- **Being read**: the summary line reads **Checking portfolio…** with a pulsing grey dot; the map and the list show what was last read, greyed, with a slow sheen (none with reduced motion); the list ends "Checking for anything newer…". Never "Quiet" while unread (design pack, checklist 4): on home the quiet line leaves the project out ("Nothing waits on you in operating model, Model-Lab") and says **Checking portfolio…** under it (v56).
- **Can't read**: the line reads **Can't read since 9:14 am · tap for what to do** with the bad dot; a block above the list says what that means (anything newer, even something waiting on you, would not show) with **Try again** (it shows Checking…, then what happened; the mockup sends nothing) and **Open on GitHub**; the list ends "Can't read". On home the project leaves the quiet group for a line of its own with the same words and the same two buttons. What waits on you reads "Unknown while the desk can't read it", never Nothing: in About this project's Next too (v56), and the project's own map line reads "Can't read since 9:14 am · tap for what to do", never its quiet line.
- **The first open**: no "new since you last looked" marks or counts anywhere, the phase heading's included (there is no last look), and one line of welcome above the projects. The bell has no dot, its label says "Since you last looked: nothing to compare yet, this is your first look", and its sheet reads **Nothing to compare yet: this is your first look** (BellSheet, v56).
- The events, counts and branches are real (each repository's history as of the mockup's 14 Nov, 11:25 am); the purposes, the 9:14 am time, the calm, checking, can't-read and first-open words are examples and say so: no record carries a read failure, a last-looked time or a welcome yet. In the mockup the four states are previews behind More's "Mockup only" menu, each on and off again.
- Colour: the ground, the soft status colours only (bad for can't read and failed; ok's grey tag for done), the one blue for Now. Text 4.5:1 or better. Milestone and sprint shapes untouched. {SRC}
""")
V50 = {
 "BranchMap": "- **v50 (round 9, answer 6, " + R9A6 + "; options-r9-states/, A):** a project with no plan: main and its recent branches, no phase or milestone lanes, same drawing. Its lanes are named by the branch alone, a merge into a branch stays on its branch, and with nothing waiting there is no now station (ProjectStates).",
 "MapCard": "- **v50 (round 9, answer 6, " + R9A6 + "; options-r9-states/, A):** a project with no plan has the same card: the summary line first, BranchMap's own drawing of main and its recent branches, the filter button and the fold handle; no phase row under it, no gate lines (ProjectStates). While the desk reads it, the map is greyed with a slow sheen.",
 "ProjectSummary": "- **v50 (round 9, answer 6, " + R9A6 + "; options-r9-states/, A):** for a project with no plan the line reads \"No plan yet · 20 merged · nothing for you\" with a grey dot (below 380, \"No plan yet · nothing waits on you\"; never cut); being read, \"Checking portfolio…\" with a pulsing grey dot; unreadable, \"Can't read since 9:14 am · tap for what to do\" with the bad dot. The sheet says no phases are on record, this month's count, and what waits on you (Nothing, or Unknown while the desk can't read it), with Try again and Open on GitHub when it can't (ProjectStates).",
 "PriorityList": "- **v50 (round 9, answer 6, " + R9A6 + "; options-r9-states/):** with nothing waiting, home shows one calm line in place of the list (\"Nothing needs you.\", what the AI team is at work on, when the desk last read), and the badge and the bell's dot go; an example (ProjectStates).",
 "DeskHome": "- **v50 (round 9, answer 6, " + R9A6 + "; options-r9-states/):** a project the desk can't read leaves the quiet group for a line of its own (\"Can't read since 9:14 am\", what that means, Try again, Open on GitHub); on the first open there are no \"new since you last looked\" marks and one line of welcome; the quiet projects' line reads \"No phases yet\" (ProjectStates).",
}
for _k, _v in V50.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answers 7 to 12 (decisions/questions/P-005-design-round-9.md): every card decoded in plain words, from the approved card map (v51)
import json as _json
R9A12 = "“Yes perfect, please record it for the building session and additionally begin building the full mockup”"
R9A12W = ("Approved by the owner on 28 November 2026 (decisions/questions/P-005-design-round-9.md, answer 12: " + R9A12
          + "; the card map docs/design/cards/, version 2, after answers 8 to 11; the owner's aim, answer 8: “open the black box that is all of my AI subagents”). Mockup v51.")
_CJ = _json.load(open(os.path.join(OUT, "..", "cards", "source", "cards.json"), encoding="utf-8"))
_OL = {o["id"]: o for o in _CJ["outlooks"]}; _MK = {m["id"]: m for m in _CJ["marks"]}
def _ex(kind_id, i=0):
    for f in _CJ["families"]:
        for k in f["kinds"]:
            if k["id"] == kind_id: return k, k["examples"][i]
def _e(t): return (t or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def dcpill(o, red=False):
    if not o: return ""
    return f'<span class="dk-dcol {o}{" red" if red else ""}">' + ('<i aria-hidden="true">↻</i>' if o == "re" else "") + _e(_OL[o]["word"]) + "</span>"
def dcmarks(ms): return "".join(f'<span class="dk-dcmk {m}">{_e(_MK[m]["word"])}</span>' for m in (ms or []))
def dcul(items, cls): return f'<ul class="dk-dcul {cls}">' + "".join(f"<li>{_e(x)}</li>" for x in items) + "</ul>"
def dcpart(name, body): return f'<section class="dk-dcpart"><h3>{_e(name)}</h3>{body}</section>'
IRRK = ("re-scope", "drop", "kill", "stop", "close")   # v56 (major 3): choices that can't be undone say so on the card
def dcfull(ex, form="full"):
    o = [f'<p class="dk-dcwhen">{_e(ex.get("when", ""))}</p>']
    if ex.get("note"): o.append(f'<p class="dk-dcnote">{_e(ex["note"])}</p>')
    if ex.get("idea"): o.append(dcpart("The idea", f"<p>{_e(ex['idea'])}</p>"))
    if ex.get("established") or ex.get("open"):
        o.append(dcpart("Established / not yet", ('<p class="sub">Established</p>' + dcul(ex["established"], "yes") if ex.get("established") else "")
                        + ('<p class="sub">Not yet</p>' + dcul(ex["open"], "no") if ex.get("open") else "")))
    w = ex.get("wording")
    if w: o.append(dcpart("Where the wording failed", f'<p class="sub">Failed</p><blockquote class="failed">{_e(w["failed"])}</blockquote><p class="sub">Why</p><p>{_e(w["why"])}</p>'
                          f'<p class="sub">Proposed</p><blockquote class="proposed">{_e(w["proposed"])}</blockquote><p class="sub">In plain words</p><p>{_e(w["plain"])}</p>'
                          f'<p class="sub">What it costs you</p><p>{_e(w["cost"])}</p>'))
    if ex.get("challenged"): o.append(dcpart("What was challenged or tried", dcul(ex["challenged"], "dot")))
    if ex.get("loose"): o.append(dcpart("Loose ends", dcul(ex["loose"], "dot")))
    if ex.get("choices"):
        o.append(dcpart("Your choices, and what each brings", '<div class="dk-dcchs">' + "".join(
            f'<div class="ch{" rec" if r else ""}"><b>{_e(wd)}' + ('<span class="rc">Recommended</span>' if r else "") + '</b>' + (irr() if wd.split()[0].lower() in IRRK else "") + f'<p>{_e(y)}</p></div>' for wd, y, r in ex["choices"]) + "</div>"
            + (f'<p class="dk-dccnote">{_e(ex["choices_note"])}</p>' if ex.get("choices_note") else "")))
    if ex.get("sure"): o.append(dcpart("How sure, and what would change it", f"<p>{_e(ex['sure'])}</p>"))
    if ex.get("next"): o.append(dcpart("Next", f"<p>{_e(ex['next'])}</p>"))
    if ex.get("heading"): o.append(dcpart("Heading", f"<p>{_e(ex['heading'])}</p>"))
    if form == "full" and (ex.get("outlook") or ex.get("marks")):
        o.append(dcpart("Outlook", f'<div class="dk-dcoutl"><span class="pl">{dcpill(ex.get("outlook"))}{dcmarks(ex.get("marks"))}</span><p>{_e(ex.get("outlook_line", ""))}</p></div>'))
    if ex.get("took"): o.append(dcpart("What it took", dcul(ex["took"], "roll")))
    if ex.get("rollup"): o.append(dcpart("Rolled up", dcul(ex["rollup"], "roll")))
    if ex.get("codes"): o.append(f'<p class="dk-dccodes">{_e(ex["codes"])}</p>')
    return "".join(o)
def dcsheet(kind, ex, label):
    return (f'<div class="dk-ksheet dk-dcsheet"><div class="grab"></div><span class="x" aria-label="Close">{ic("x", "bold")}</span>'
            f'<div class="kd">{ic("hand-palm" if kind["id"] == "stop-card" else "archive")}{_e(label)}</div><h2>{_e(ex["title"])}</h2>' + dcfull(ex, kind["form"]) + '</div>')
_sk, _sx = _ex("stop-card", 0); _ck, _cx = _ex("project-closed", 0)
comp("DecodedCard", "Desk", 4050, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-prl-h">A stop card, one tap in (every part)</div>' + dcsheet(_sk, _sx, "Stop card")
  + '<div class="dk-prl-h">A project closed in the pipeline, one tap in</div>' + dcsheet(_ck, _cx, "Project closed")
  + '<p class="dk-note">Each sheet shows only the parts that apply, in this order; codes after the words, in grey. Both examples are real records (decisions/P-005/stop-5-notes.md; decisions/P-003/stop-16.md and its notes), as the card map gives them.</p></div>',
 f"""# DecodedCard

The full, one-tap form of any card: what an AI step means, in plain words, so the owner judges the idea, the strategy and what is delivered, not the code. {R9A12W}

- **Where**: every sheet that opens from a row or an event (KindSheet, GateOpen, AskSheets, the readiness card, the research sheet, a decision, About this project). The sheet's own header stays: the kind in small caps, the plain title, the code in grey, the state tags. Then the card.
- **The parts, in the card map's order, each only where it applies** (a part with nothing true to say is left out, never filled for the sake of it): **The idea** (what the project delivers and why, as far as this step serves it); **Established / not yet** (a tick list, then a ring list); **Where the wording failed** (the wording that failed, quoted on the soft bad wash with a bad edge; why, in plain words; the wording proposed, on the soft passed wash; what it means; what it costs you); **What was challenged or tried**; **Loose ends** (each with who settles it); **Your choices, and what each brings** (each choice with what it brings about and what it asks of or risks for the owner; the recommended one edged in the one blue and marked, never picked; a note on choices not offered); **How sure, and what would change it** ("not recorded" where no record says); **Next**; **Heading** (the big picture); **Outlook** (OutlookMark and one line that repeats only what is under Established); **What it took** (sessions, rounds, time, how long it waited on the owner; cost reads "not recorded"); **Rolled up** (RolledUp's lines); the codes last, small and grey.
- **Part names** in small caps, 11 semibold, with a hairline above; body 15 on 21; sub-labels 13 semibold.
- **Working controls stay**: the answer buttons, your own words, Read the whole case, the Critic's points, Open on GitHub, the record reader and the named checks sit inside the part they belong to (the choices in Your choices, the checks and the Critic in Rolled up, your quoted words in Established).
- **Examples**: where the map has no example for an event, the card is written from the event's own data in the same shape and marked EXAMPLE ("wording example" where the points are real and only the wording is new). Cards keep to the clock of what they show: nothing later is brought in.
- Words from the card map's glossary (spec review, not plan review; the Critic; the user stand-in; strike, re-scope and drop as the glossary says). Colour: the soft status colours, the one blue for the recommended choice, the ground. Text 4.5:1 or better. {SRC}
""")

_OLB = '<div class="dk-dcleg">' + "".join(f'<div class="r">{dcpill(o["id"])}<span>{_e(o["says"])}</span></div>' for o in _CJ["outlooks"]) + "</div>"
_MKB = '<div class="dk-dcleg">' + "".join(f'<div class="r">{dcmarks([m["id"]])}<span>{_e(m["says"])}</span></div>' for m in _CJ["marks"]) + "</div>"
comp("OutlookMark", "Desk", 760, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-prl-h">The outlook, about the idea and what is delivered only</div>' + _OLB
  + '<div class="dk-prl-h">Rethinking: your choice of colour</div><div class="dk-dcleg"><div class="r">' + dcpill("re") + '<span>Neutral, as drawn on every card</span></div><div class="r">' + dcpill("re", True) + '<span>Soft red, the other choice</span></div></div>'
  + '<div class="dk-prl-h">Marks, separate from the outlook</div>' + _MKB
  + '<p class="dk-note">Short and rolled-up cards carry no outlook. A mark sits after the outlook, never in its place.</p></div>',
 f"""# OutlookMark

One small mark that says where the work stands against the idea, and up to three marks beside it. {R9A12W}

- **Five outlooks**, about the idea and the deliverable only: **On plan** (the passed tag's soft green), **Plan adjusted** (the waiting tag's soft yellow: same idea, a different way), **Rethinking** (neutral grey fill with ↻: the evidence can't support what was set out to show), **Ended** (a solid outline, the corners squarer), **Can't say yet** (a dashed outline: nothing tested, or the record that would tell is missing). A capsule 20 high, 12 semibold.
- **Rethinking's colour is the owner's open choice**: drawn neutral everywhere; soft red shown beside it here. Until the owner says otherwise it stays neutral (round 9, answer 12).
- **Three marks**, separate, about time and process, never the idea: **Late** (waiting tag), **Process fault** (bad tag: a tool, a file or a step of the team's own process went wrong), **Steps waived** (grey). 18 high, 11 semibold.
- Where: on a full card's Outlook part (with its one line), on home's priority list and the Needs-you tab (ShortCard), on each row of the timeline's list whose kind has a full card, on the open gate's row. Never on a short or rolled-up card. Each carries its meaning as a title for touch and hover.
- Colour: soft status colours and the ink greys only (new tokens status-ok-tag and status-ok-tag-bg); words 4.5:1 or better in light and dark. {SRC}
""")

_gk, _gx = _ex("design-gate", 0); _rk, _rx = _ex("dor-fail", 1); _pk, _px = _ex("stop-card", 0)
_SCN = [0]
def scard(chip, ev, q, ex, yld, hold):
    _SCN[0] += 1
    return (f'<div class="dk-prl-row"><span class="n">{_SCN[0]}</span><div class="b"><span class="chip">{chip}</span><span class="ev"><b>{_e(ev)}</b></span><span class="q">{_e(q)}</span>'
            f'<span class="dk-dcsl">{dcpill(ex.get("outlook"))}{dcmarks(ex.get("marks"))}<span>{_e(ex["short"][1])}</span></span>'
            + (f'<span class="dk-dcy"><b>Your answer brings:</b> {_e(yld)}</span>' if yld else "") + f'<span class="dk-dchold">{_e(hold)}</span></div></div>')
comp("ShortCard", "Desk", 1000, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">On home: what it is, the outlook, what your answer brings</div><div class="dk-prl">'
  + scard("The timeline", "A gate is open for your ruling", "May the timeline work go into Design?", _gx, "Proceed starts Design: scenarios written, E1 and E2 run, a reviewed plan back to you at the Build gate. No new spend.", "Holds up the Design phase · waiting 1 h 12 min")
  + scard("Home-screen widget", "The widget’s brief failed its readiness check", "Your call: resubmit the widget’s brief, or stop?", _rx, "Resubmit sends the brief back to its readiness check; stop closes the widget. Neither is recommended: why it failed isn’t on main.", "Holds up the Discovery phase · waiting 9 days")
  + scard("The timeline", "Work stopped", _px["short"][0], _px, "Recommended, criteria wrong: a new spec, rounds reset, no strike.", "Holds up 3 milestones · waiting 1 h 43 min") + '</div>'
  + '<div class="dk-prl-h">On the list: a short card, its two lines</div><div class="dk-dcrow"><b>The timeline’s spec failed its second review</b> <span class="code">S-011 · round 2</span><span class="dk-dcsl"><span>Its findings became three questions for you</span></span></div>'
  + '<p class="dk-note">The two-line home form of the card map: what it is, then the outlook mark and its line. A short card has no outlook.</p></div>',
 f"""# ShortCard

The two-line form of a card, where there is no room for the whole: what it is, then the outlook and one line. {R9A12W}

- **On home's priority list and the Needs-you tab** (PriorityList, NeedsTab), the row's why line becomes: the **outlook mark** (OutlookMark) and any marks, then the card's second line in plain words ("Failed on one rule's wording, not the idea"); then **Your answer brings:** what the recommended choice brings about, or what each does where none is recommended; then, in small grey, what it holds up and how long it has waited. The row's chip, event, question and buttons stay as they are.
- **On the timeline's list**, each row's title becomes the card's first line in plain words, the code after it in grey; under it the outlook mark (full kinds only) and the second line; a tap on a full kind opens DecodedCard. A short kind (a spec review passed or failed, a gate held, a ruling recorded, a merge) shows its two lines and no outlook. Rolled-up steps are a line under it (RolledUp).
- Lines written fresh for an event the card map has no example for carry the example mark. The words are from the card map (docs/design/cards/source/cards.json), on the clock of the screen shown. {SRC}
""")

comp("RolledUp", "Desk", 560, '<div class="dk-stage col" style="max-width:393px">'
  + '<div class="dk-dcrow"><b>The timeline’s spec failed its third review</b> <span class="code">S-011 · round 3</span><span class="dk-dcsl">' + dcpill("on") + dcmarks(["fault"]) + '<span>Files and one rule’s wording; Triage next</span></span>'
  + '<span class="dk-dcroll"><span>1 change: six fixes, one still blocked</span><b>Show</b></span></div>'
  + '<div class="dk-dcrow"><b>The spec-number fix is merged</b> <span class="code">PR #58</span><span class="dk-dcsl"><span>Released as 3.7.3</span></span>'
  + '<span class="dk-dcroll"><span>1 change: two lessons · the form, the rules, the signal to the desk: passed</span><b>Show</b></span></div>'
  + '<div class="dk-dcrow"><b>The handoff and the first mockup, merged</b> <span class="code">PR #445</span><span class="dk-dcsl"><span>They feed the check that the design fits together</span></span>'
  + '<span class="dk-dcroll"><span>1 change: the first timeline mockup · checks passed</span><b>Show</b></span></div>'
  + '<p class="dk-note">Commits, check runs and helpers have no card of their own: one line on the step they serve. Show brings their rows back; Hide folds them.</p></div>',
 f"""# RolledUp

Routine steps as one line on the step they serve, never a card of their own. {R9A12W}

- **Commits** roll into the step that checks or carries them (a spec's revision into the review that reads it; a builder's commits into the hand-back; a pull request's commits into its merge); **check runs** into the pull request or merge they ran on; planned **experiment runs** into the experiment's card; the Critic's read of a gate case into the ruling it served.
- **The line**: a quiet grey capsule under the row's short form: "1 change: six fixes, one still blocked", "2 changes", "checks passed", "the form, the rules, the signal to the desk: passed", the card map's "12 changes · tests passing"; where one change, its plain words. **Show** at its end brings the rolled rows back in place, **Hide** folds them; the choice is kept as the list redraws.
- The rolled rows leave the list (their stations stay on the branch map as the routine dots they are). On a sheet, the same lines sit in DecodedCard's Rolled up part, with the pull request's named checks (CheckList) and the Critic's view (GateOpen) there too. {SRC}
""")

V51 = {
 "PriorityList": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** each row's why line is the short form (ShortCard): the outlook mark (On plan for the gate and the stop card, Can't say yet for the widget's readiness card, with Process fault beside the stop card), the card's second line, **Your answer brings:** and then what it holds up and how long it waited in small grey. The stop card's question reads in the glossary's words: \"The timeline's spec failed three reviews: what next?\". Counts and buttons unchanged.",
 "KindSheet": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** every sheet shows the full decoded card for its kind (DecodedCard): the stop card, the readiness card, the research memo, a ruling recorded (a short card: established, next), and cards of their own for events that had none (the brief's readiness fail, a spec's third failed review, the experiments registered). The answer buttons stay, each now saying what it brings in the card map's words; an answered card marks the choice made.",
 "GateOpen": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** the sheet is the Design gate's decoded card (DecodedCard): its title \"Is the timeline worth designing?\", the ask, the idea, established and not yet, what was challenged, the four choices with what each brings, how sure, next, heading, the outlook (On plan), what it took; the Critic's view, the user stand-in and the case's opening with Read the whole case sit in Rolled up. On the list the gate's row carries its outlook mark before its line.",
 "WaitSheet": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** each waiting row adds its short form (ShortCard) and what your answer brings, under its title.",
 "NeedsTab": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** Waiting on you's rows carry home's short form; the other kinds' rows too, from their own examples (a question, a pull request, a deploy: On plan; starting a session: a short card, no outlook). Counts unchanged.",
 "AskSheets": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** each sheet is the decoded card for its kind (DecodedCard), its working controls inside Your choices: the question (idea, established, not yet, choices with your own words, how sure, next, heading, outlook, no default or deadline), the pull request (choices; its named checks in Rolled up), the deploy, and starting the next session (a short card: established, the handover, next). All examples, as before.",
 "CheckList": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** the two named groups sit in the pull request card's Rolled up part (RolledUp); each still opens its run or review record and Back returns to the card. On the list, a merge's checks are one line on it (\"checks passed\").",
 "ProjectSummary": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** About this project shows the project's own decoded card in place of the snapshot: the idea, what is established and not yet, next, heading and the outlook (The timeline: On plan with Process fault; the widget: Can't say yet; the quiet projects: an example each); its phases, what waits on you and the buttons stay.",
 "KindRows": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** each row's title is the card's first line in plain words, codes after in grey; under it the outlook mark where its kind has a full card, and the second line (ShortCard); commits and check runs leave the list for one line on the step they serve (RolledUp); a full kind opens its DecodedCard on a tap.",
 "EventWeight": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** routine commits and check runs no longer take a row: they roll up into the step they serve (RolledUp), with Show to bring them back. The event sheet is KindSheet; EventBubble (Why) is unchanged.",
 "ProjectStates": "- **v51 (round 9, answers 7 to 12, " + R9A12 + "):** a quiet project's rows show their short form (ShortCard; examples where the map has none), commits and checks rolled into the merge or hand-back they serve (RolledUp), and About this project its decoded card.",
}
for _k, _v in V51.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

_N52 = "- **v52 (round 9, answer 13: \u201cGo with your reccomendation on those\u201d):** one name per thing, the card map's glossary (docs/design/cards/README.md): what the records call a plan review, or a check of the plan, reads **spec review** wherever the owner reads it, and its role **the reviewer**; a spec that stopped reads \"spec stopped\", never \"plan stopped\" (the plan is the project's own document). The records' keys keep their own words. A card's parts keep the order drawn (understand, then choose), and home's first row stays taller for its yield line."
for _k in ["PlainTitle", "Glossary", "KindRows", "ProjectSummary"]:
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _N52 + '\n')

# round 9, answers 14 to 17 (decisions/questions/P-005-design-round-9.md): the plan is the project page's Ahead, and the Plan tab goes (v53)
R9A14 = "“Project specific plans”"
R9A15 = "“I’m torn on this slightly, generally speaking I feel like the plan shouldn’t be a completely separate tab. I feel like it should be the intersection of completed, in progress and future work.”"
R9A16 = "“Yeah that’s exactly what I mean”"
R9A17 = "“I agree with your recommendations”"
R9A17W = ("Chosen by the owner on 29 November 2026 (decisions/questions/P-005-design-round-9.md): answer 14, " + R9A14 + "; answer 15, " + R9A15
          + "; answer 16, " + R9A16 + "; answer 17, to option A of docs/design/mockups/options-r9-ahead/ with the Plan tab removed, " + R9A17 + ". Mockup v53.")
CHEV = '<svg class="cv" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>'
GATEI = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 2.5v11M12 2.5v11M4 6h8"/></svg>'
NOEST = '<span class="dk-ahest">No estimate yet</span>'
def ahring(st): return f'<span class="dk-ahring {st}" aria-hidden="true"></span>'
def ahms(code, name, what, done, stw, st="planned", ol=None, marks=None, rest=False):
    meta = kst("wait" if st == "now" else "idle", stw) + NOEST + (f'<span class="pl">{dcpill(ol)}{dcmarks(marks)}</span>' if ol else "")
    return (f'<div class="dk-ahms">{ahring(st)}<span class="bd"><span class="t"><b>{_e(name)}</b> <span class="code">{code}</span></span>'
            f'<span class="w">{_e(what)}</span>' + (f'<span class="dw"><b>Done when</b> {_e(done)}</span>' if done else "") + f'<span class="mt">{meta}</span></span>{CHEV}</div>')
def ahgate(name, note, mine=False):
    return (f'<div class="dk-ahgate{" mine" if mine else ""}"><span class="gi">{GATEI}</span><span class="bd"><span class="t"><b>{name}</b>'
            + ('<span class="nx">Your next gate</span>' if mine else "") + f'</span><span class="w">{_e(note)}</span></span>' + (CHEV if mine else "") + '</div>')
def ahph(name, when, what, body): return f'<section class="dk-ahph"><div class="h"><h3>{name}</h3><span class="wh">{when}</span><p>{_e(what)}</p></div><div class="dk-ahlist">{body}</div></section>'
def ahstd(line): return f'<div class="dk-ahstd"><span>{_e(line)}</span>{CHEV}</div>'
AH_TL = ('<div class="dk-ah"><div class="dk-ahdiv"><span>Ahead</span><i aria-hidden="true"></i></div>'
  + '<p class="dk-ahintro">What’s planned from here, in your order.</p>'
  + ahph("Design, the rest", "Before the Build gate", "What M6 still needs after your call, then Design’s standard steps not yet started.",
         ahms("M6 · the rest", "The records can carry the timeline", "After your call on stop card 5. Its next steps below are examples.", None, "In progress · waits on you", "now", "on", ["fault"])
         + '<ul class="dk-ahsteps">' + "".join(f'<li>{ahring("planned")}<span><b>{a}</b> <span class="code">{c}</span><span class="w">{w} · an example</span></span></li>' for a, w, c in [
             ("The spec writer revises the spec again", "Planned", "2.2.2.11"), ("Its fourth spec review", "Planned", "2.2.2.12"), ("The spec is frozen, once a review passes", "Your decision · planned", "2.2.2.13")]) + '</ul>'
         + ahstd("3 of Design’s standard steps not started"))
  + ahgate("Build gate", "Yours: you approve the plan, and Build’s and Launch’s standard steps with it", True)
  + ahph("Build", "After the Build gate", "Building the one timeline, then making it the desk.",
         ahms("M7", "Everything the AI team does, on one timeline", "One timeline across all your projects: every recorded step by kind, state and who, folding by project, reaching back through all the work, each step opening its record.",
              "On the desk’s preview: every recorded step on one timeline across all your projects, folding by project, reaching back through all the work, each step opening its record.", "Planned")
         + ahms("M8", "What needs you comes first, one tap from done", "What waits on you leads the timeline beside the work around it; each answer, approval and merge finishes with one tap on GitHub’s own page.",
              "On the desk’s preview: what waits on you leads, each action finishes with one tap on GitHub’s own page, and each thing that needs you reaches your phone.", "Planned")
         + ahms("M9", "The related desk work brought in", "The check-status mark, the pull-request briefing page, the desk follow-ups and three later items, each built in or shown covered.",
              "On the desk’s preview: each of those built in or shown covered, and the deploy-approval question ruled by you.", "Planned · second spec", "planned", "adj")
         + ahms("M10", "The timeline is the desk", "The timeline serves every one of the desk’s core screens, with nothing you relied on lost.",
              "On the desk’s preview: every core screen served by the timeline, nothing you relied on lost.", "Planned · second spec", "planned", "adj")
         + ahstd("5 standard steps, written into the plan before the Build gate"))
  + ahgate("Launch gate", "Yours: going live")
  + ahph("Launch", "After the Launch gate", "Going live on the desk.", ahstd("It’s live (Launch-1); Launch’s other steps are written before the Build gate"))
  + '<section class="dk-ahcard"><h4>Not milestones yet</h4><div class="ny"><b>The desk’s later work, W1 to W3</b><span class="w">an ask-or-jot box, upkeep fixes, the portfolio’s pull requests: taken in by M9</span><span class="code">intake/later-work.md</span></div></section>'
  + '<div class="dk-ahacts"><span class="dk-ahbtn">Change the order</span><span class="dk-ahbtn ghost">Ask for something to become a milestone</span></div>'
  + '<p class="dk-ahfoot">In the plan’s own order (docs/projects/P-005.md, section 3). You have not changed it from the desk. No rough finish yet: your Chief of Staff has made no estimate for the timeline’s milestones. Your Chief of Staff makes one rough estimate per milestone, when it is planned and again as work moves (your ruling, 18 Oct).</p><p class="dk-ahfoot">No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline.</p></div>')
AH_ML = ('<div class="dk-ah"><div class="dk-ahdiv"><span>Ahead</span><i aria-hidden="true"></i></div><p class="dk-ahintro">What comes next for Model-Lab.</p>'
  + '<section class="dk-ahcard"><h4>No plan on record yet</h4><p>Model-Lab keeps its plans in its own records, among them the screening’s (P-002). The desk doesn’t read them: it reads a project’s plan only from the desk’s own status files, so it shows none here rather than guess one.</p>'
  + '<p class="dim">Once its plan is on record, Ahead shows the rest of what is in progress, your next gate, each milestone to come in your order with what it delivers and when it is done, and a rough finish.</p><span class="dk-ahbtn">Ask for its plan to be shown here</span></section></div>')
comp("AheadSection", "Desk", 3120, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">The timeline: the list carries on past Now</div>'
  + '<div class="dk-ahabove"><span class="dk-ahring now" aria-hidden="true"></span><span><b>Every unknown has a test</b> <span class="code">2.5</span><span class="w">Under way · 0 of 2 experiments answered</span></span></div>' + AH_TL
  + '<div class="dk-prl-h" style="margin-top:28px">Model-Lab: no plan on record</div>' + AH_ML
  + '<p class="dk-note">Above the divider, oldest first to Now, nothing changes. What is in progress stays beside Now; what has not started moves below the divider. Every row taps open its card or sheet.</p></div>',
 f"""# AheadSection

The rest of a project's page, past Now: the plan as what comes next, not a tab of its own. {R9A17W}

- **The divider**: a plain small-caps "Ahead" across the list, with a dotted rule, where the past and the present end; under it one line: "What's planned from here, in your order." Above it the list reads top down, oldest first, ending at Now (ReadingOrder); what is in progress stays beside Now.
- **The rest of the current phase** ("Design, the rest", "Before the Build gate"): the current milestone's own row (the waiting colour's solid ring, "In progress · waits on you", its outlook and marks), the steps planned after Now in its sprint (examples until a record says what the pipeline means to do next), then the phase's standard steps not yet started, **folded** to one line that opens them.
- **Your next gate** in the one blue (`accent`'s ring and wash, "Your next gate" in `accent-text`), with what you approve there; it opens the gate's own sheet (GateRow, GateOpen). Later gates are a quiet outline, no blue.
- **Each milestone to come**, in your order: a dashed ring (dotted when proposed), its plain name with the code after it in grey, **what it delivers**, **Done when** in plain words, its state ("Planned", "Planned · second spec"), **"No estimate yet"** (no estimate is on record; a range appears only when the Chief of Staff records one, an expectation, never a deadline), and an **outlook** only where something has happened (Plan adjusted for M9 and M10; On plan and Process fault on the current one). A tap opens its decoded card (AheadSheets). Each phase's standard steps are one folded line.
- **The later gates and phases**, each heading with when ("After the Build gate") and a line on what it is.
- **Not milestones yet**: what the records hold that is not yet a milestone, each with its record. Then **Change the order** (an ink button) and **Ask for something to become a milestone** (grey), and a small foot naming the order's source and the estimator (your rulings P-001-m3a-order, -picks, -done-when and -estimator). Last, where there is a plan: "No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline." (S-041).
- **A project with no plan on record** (Model-Lab): the divider, one line, and a card "No plan on record yet" saying why, what Ahead will show once there is one, and **Ask for its plan to be shown here** (records request item 18).
- Quieter than the list above Now: no glass fill on its rows, hairline outlines, `text-2` for what is planned, every word 4.5:1 or better on the ground. The fixed centre's pointer and wash reach its rows, and the map turns to PlanAheadMap as the divider passes the centre. {SRC}
""")

def ahmap(W=337, H=250, ym=200, none=False):
    st = [("now", "now", "", "", False)]
    if not none:
        st += [("M6", "ms", "now", "The rest", False), ("Build gate", "gate", "", "", True), ("M7", "ms", "planned", "Timeline", False), ("M8", "ms", "planned", "You first", False),
               ("M9", "ms", "planned", "Desk work", False), ("M10", "ms", "planned", "The desk", False), ("Launch gate", "gate", "", "", False), ("", "ms", "planned", "It’s live", False)]
    y = round(ym - min(78, max(40, ym * 0.36))); xNow = 34; pad = 22
    units = sum(0.7 if s[1] == "gate" else 1 for s in st[1:])
    step = (W - pad - xNow - 10) / max(units, 1) if len(st) > 1 else 0
    X = []; x = xNow
    for i, s in enumerate(st):
        if i: x += step * 0.7 if s[1] == "gate" else step
        X.append(round(x if i else xNow))
    last = X[-1] if len(st) > 1 else xNow + 60
    o = [f'<svg class="dk-ahmap" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="What is ahead of Now">']
    if not none: o.append(f'<rect class="win" x="{X[2]-16 if False else X[0]-16}" y="{y-40}" width="{X[1]+16-(X[0]-16)}" height="{ym+14-(y-40)}" rx="10"/>')
    else: o.append(f'<rect class="win" x="{X[0]-16}" y="{y-40}" width="32" height="{ym+14-(y-40)}" rx="10"/>')
    o.append(f'<line class="past" x1="0" y1="{ym}" x2="{xNow}" y2="{ym}"/><line class="fut" x1="{xNow}" y1="{ym}" x2="{W}" y2="{ym}"/><text class="cap" x="6" y="{ym+18}">done so far</text>')
    if none:
        o.append(f'<text class="capb" x="{xNow+26}" y="{ym-30}">No plan on record yet</text><text class="cap" x="{xNow+26}" y="{ym-14}">its plans are in its own records</text>')
    else:
        o.append(f'<path class="ln" d="M{xNow} {ym} C{xNow+14} {ym} {xNow+4} {y} {xNow+26} {y} H{last-14}"/><path class="ln" d="M{last-14} {y} C{last} {y} {last+10} {ym-6} {min(W-4, last+12)} {ym}"/>')
    up = True
    for (k, t, s, lab, mine), cx in zip(st, X):
        if t == "now":
            o.append(f'<circle class="nowdot" cx="{cx}" cy="{ym}" r="6"/><text class="now" x="{cx}" y="{ym-12}" text-anchor="middle">Now</text>'); continue
        if t == "gate":
            cap = k + (" · yours" if mine else ""); cw = len(cap) * 5.6; cxx = max(cw / 2 + 4, min(W - 44 - cw / 2, cx))
            o.append(f'<line class="gl{" mine" if mine else ""}" x1="{cx}" y1="20" x2="{cx}" y2="{ym+8}"/><circle class="gd{" mine" if mine else ""}" cx="{cx}" cy="{y}" r="3"/>'
                     f'<text class="gt{" mine" if mine else ""}" x="{round(cxx)}" y="13" text-anchor="middle">{cap}</text>'); continue
        up = not up
        o.append(f'<circle class="ms {s}" cx="{cx}" cy="{y}" r="12"/>' + (f'<text class="n" x="{cx}" y="{y+3.5}" text-anchor="middle">{k}</text>' if k else "")
                 + f'<text class="lb" x="{cx}" y="{y-18 if up else y+26}" text-anchor="middle">{lab}</text>')
    o.append(f'<text class="cap" x="6" y="{H-6}">main</text></svg>')
    return "".join(o)
def ahcard(line, svg, dot="bad"):
    return (f'<div class="dk-mapcard"><div class="mc dk-ahmc"><button type="button" class="dk-psl"><i class="d {dot}"></i><span class="t">{line}</span><span class="c" aria-hidden="true">›</span></button>'
            f'<div class="dk-ahmapin">{svg}</div><i class="hd"></i></div></div>')
comp("PlanAheadMap", "Desk", 1050, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">The timeline, past the divider</div>'
  + ahcard("Design · spec stopped · next: the Build gate", ahmap())
  + '<div class="dk-prl-h" style="margin-top:22px">Model-Lab, past the divider</div>' + ahcard("77 merged · nothing for you · no plan yet", ahmap(H=150, ym=118, none=True), "np")
  + '<p class="dk-note">Below 380 points the line’s short form: “Design · stopped · next: Build gate”; the widget’s “Discovery · brief failed · next: Design gate” (“Discovery · failed · next: Design gate”); Model-Lab’s “77 merged · no plan yet”. Never cut.</p></div>',
 f"""# PlanAheadMap

The map card's view of what is ahead, shown while Ahead (AheadSection) is at the fixed centre; above the divider the branch map comes back. {R9A17W}

- **One line from the past into the future**: done so far as a solid line in `map-main`'s grey, ending at **Now**, the one blue disc with its word; from Now on, v34's planned drawing (MilestoneMap, BranchMap): a dotted line, each milestone a **dashed ring** with its code inside and a short name (one word or two, above and below in turn), the current one in the waiting colour's solid ring, a proposed one dotted.
- **Gates** as thin dashed lines across the map with the name level at the top; **your next gate** in the one blue ("Build gate · yours"), the later ones grey. The phase that has no milestones yet is one ring with the phase's end ("It's live").
- **The window** (`map-window`, as on the branch map) covers the stations whose rows are in the list's window and moves with the scroll; the fixed centre's arrow points at the row's station. Change the order (AheadSheets) reorders the rings.
- **Words** keep their white edge under the letters (paint order stroke first), so names on the dashed rings read at full strength; the same fix applies to v52's planned map of an empty phase, whose names were faint because the edge was drawn over them.
- **The line at the head of the card** (ProjectSummary) says done, now and next: "Design · spec stopped · next: the Build gate", short form "Design · stopped · next: Build gate" below 380 points, never cut.
- **A project with no plan on record**: done so far to Now, then a dotted line and "No plan on record yet · its plans are in its own records". {SRC}
""")

def ahsheet(kd, title, body):
    return (f'<div class="dk-ksheet dk-dcsheet dk-ahsheet"><div class="grab"></div><span class="x" aria-label="Close">{ic("x", "bold")}</span>'
            f'<div class="kd">{ic("flag-pennant")}{_e(kd)}</div><h2>{_e(title)}</h2>' + body + '</div>')
_M7 = dict(when="", idea="You want the coding work, pull requests, research, sources, approvals and mockups all captured in one timeline, seen with the branches, pull requests and commits around them.",
           established=["Nothing is built. Its look is being settled with you in these mockups."], open=["Reaching back through all the work: GitHub deletes run and check results after 90 days, and the job that keeps copies waits on your approval."],
           next="Built after your Build gate, only from a spec you approve there.", heading="Then what needs you comes first (M8), the related desk work comes in (M9), and the timeline becomes the desk (M10).",
           outlook="cantsay", outlook_line="Can’t say yet: nothing is built or tested.")
_MS = ('<div class="dk-ahrow">' + kst("idle", "Planned") + '<span class="code">P-005 · M7</span></div>'
  + dcpart("What it delivers", "<p>One timeline across all your projects: every recorded step by kind, state and who, folding by project, reaching back through all the work, each step opening its code, pull request, research, sources, approval or mockup.</p>")
  + dcpart("Done when", "<p>On the desk’s preview: every recorded step on one timeline across all your projects, folding by project, reaching back through all the work, each step opening its record.</p>"
           "<p class=\"sub\">The plan’s own words</p><blockquote>one timeline across all of the owner’s projects shows every recorded event by kind, state and who, … on the desk’s preview</blockquote>")
  + dcpart("Roughly when", "<p>No estimate yet. Your Chief of Staff makes one when a milestone is planned and again as work moves, each with its date (your ruling, 18 Oct).</p><p class=\"dim\">Needs M6. M8, M9 and M10 need it.</p>")
  + dcfull(_M7) + '<p class="dk-dccodes">Records: docs/projects/P-005.md §3 (M7’s line), §7 (copies of results)</p>')
_ORD = ('<p class="dk-ahp">You put the milestones in order; your Chief of Staff orders the work inside each one (your ruling, 18 Oct). A milestone can’t move ahead of one it needs, and M6, in progress, stays first.</p><ol class="dk-ahord">'
  + "".join(f'<li><span class="n">{i}</span><span class="t"><b>{nm}</b> <span class="code">{c}</span><span class="w">{nd}</span></span><span class="mv"><span class="{"off" if u else ""}">↑</span><span class="{"off" if d else ""}">↓</span></span></li>'
            for i, nm, c, nd, u, d in [(2, "Everything the AI team does, on one timeline", "M7", "Needs M6. M8, M9 and M10 need it.", 1, 1), (3, "What needs you comes first, one tap from done", "M8", "Needs M7.", 1, 0),
                                       (4, "The related desk work brought in", "M9", "Needs M7.", 0, 0), (5, "The timeline is the desk", "M10", "Needs M7, M8 and M9.", 1, 1)])
  + '</ol><span class="dk-ahbtn">Record the order</span><p class="dk-ahp dim">In the desk, Record the order opens GitHub with your order filled in, and your Chief of Staff carries it out. The mockup sends nothing.</p>')
_ASK = ('<p class="dk-ahp">Say what you want in a line. Your Chief of Staff files it as a question at its next session; once you approve it, it is added to the plan and can be put in order here.</p>'
  + '<div class="dk-ahin"><span>What should it achieve?</span><div class="ta">In your words</div></div><span class="dk-ahbtn">File the question</span>'
  + '<p class="dk-ahp dim">A milestone is added only with your approval (the operating model, section 3). The mockup sends nothing.</p>')
comp("AheadSheets", "Desk", 2800, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">A milestone ahead, one tap in</div>'
  + ahsheet("Milestone · Build", "Everything the AI team does, on one timeline", _MS)
  + '<div class="dk-prl-h" style="margin-top:22px">Change the order</div>' + ahsheet("Ahead · The timeline", "Change the order", _ORD)
  + '<div class="dk-prl-h" style="margin-top:22px">Ask for something to become a milestone</div>' + ahsheet("Ahead · The timeline", "Ask for something to become a milestone", _ASK)
  + '<p class="dk-note">The gate’s sheet is its own (GateRow, GateOpen). Order and ask send nothing in the mockup.</p></div>',
 f"""# AheadSheets

The sheets Ahead's rows open (AheadSection). {R9A17W}

- **A milestone's decoded card** (DecodedCard's sheet): its kind and phase, the plain name, its state and code; **What it delivers**; **Done when** in plain words, then the plan's own words quoted; **Roughly when** ("No estimate yet", with the estimator's rule, and what it needs and what needs it); then the card's own parts: the idea, established and not yet, next, heading and the outlook (Can't say yet where nothing is built); Records.
- **The gate's sheet** is the gate's own (GateRow; GateOpen when it is open for your ruling).
- **Change the order**: the milestones to come, numbered after the one in progress (which stays first), each with what it needs; up and down buttons, 44 round, off where a milestone would pass one it needs; **Record the order** (in the desk it opens GitHub with your order filled in). Reordering redraws Ahead and the map on the phone only, "Changed · not recorded" (P-001-m3a-order).
- **Ask for something to become a milestone**: a line in your words, then **File the question**; added only with your approval (P-001-m3a-picks). For a project with no plan: **Ask for its plan to be shown here** (records request item 18).
- Examples where no record exists: the mockup sends nothing. {SRC}
""")

_N53TAB = ("- **v53 (round 9, answers 14 to 17):** **the Plan tab is removed.** The owner: answer 15, " + R9A15 + "; answer 16, " + R9A16
           + "; answer 17, to option A with the tab removed, " + R9A17 + " (decisions/questions/P-005-design-round-9.md). The plan is now each project page's Ahead (AheadSection), below Now, and the map card's right-hand side (PlanAheadMap), "
           "so a tab of its own would be a second door to the same place. The bar holds **Desk** and **Needs you**, with the round **Now** button beside it; **Desk** is lit on home and on a project's page "
           "(Needs you lit while its view shows). Nothing is left that pointed at Plan: its tab, its handlers, the Needs-you view's \"Plan off\" rule.")
V53 = {
 "TabBar": _N53TAB,
 "RoundButton": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** with the Plan tab gone, the bar is Desk and Needs you; the round button still jumps to Now, and Ahead is a short scroll below it (AheadSection).",
 "NeedsTab": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** the Plan tab is removed (TabBar), so nothing is turned off while the view shows: Needs you lit, Desk not.",
 "DeskHome": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** the tab bar is Desk and Needs you with the round Now button (TabBar); home's priority list is kept on coming back from any project (PriorityList).",
 "MapCard": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "; options-r9-ahead/, A):** past the Ahead divider the card shows the plan ahead (PlanAheadMap): done so far to a blue Now, then v34's dotted line and dashed rings, your next gate in blue, following the list; back above the divider, the branch map returns. The filter button, chip and gate marks step aside while it shows.",
 "ProjectSummary": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** the line says done, now and next: \"Design · spec stopped · next: the Build gate\" (short form below 380, \"Design · stopped · next: Build gate\"); the widget \"Discovery · brief failed · next: Design gate\" (\"Discovery · failed · next: Design gate\"); Model-Lab \"77 merged · nothing for you · no plan yet\" (\"77 merged · no plan yet\"). Never cut.",
 "BranchMap": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** above the Ahead divider the branch map is unchanged; past it the card turns to PlanAheadMap. The planned map of an empty phase (v34's dashed rings) draws each name's white edge under its letters, not over them, so the names read at full strength.",
 "MilestoneMap": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** the planned milestones' dashed rings carry on past Now in PlanAheadMap, in your order; their names drawn with the edge under the letters (they were faint).",
 "PriorityList": "- **v53 (round 9, answers 14 to 17):** **kept on coming back from a project**, by the Desk tab or by Back, from every project: v41 named each waiting row's event from its title, and v52's renamed stop title (\"… spec reviews …\") no longer matched, so the list waited for a line that never came and home fell back to \"2 things wait on you\". The renamed titles are now named too; home shows its 3 rows each time (as v48 had fixed it for the widget's row).",
 "ReadingOrder": "- **v53 (round 9, answers 14 to 17):** **oldest first again** inside every phase, milestone and sprint, as drawn in v26 for round 6, answer 8: since v44 the sort ran twice (its done mark sat on the list's first child, and v44 put a new first child above it), turning the order newest first. Each level is now marked sorted on itself. The list ends at Now; what follows is Ahead (AheadSection).",
 "FixedCentre": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** the pointer and its wash reach Ahead's rows (AheadSection), and the map's arrow their stations on PlanAheadMap.",
 "TopPills": "- **v53 (round 9, answers 14 to 17, " + R9A17 + "):** in the phase pill's menu, a phase after the current one goes to its heading in Ahead (AheadSection), and the map turns with it.",
}
for _k, _v in V53.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answers 18 and 19 (decisions/questions/P-005-design-round-9.md): AI sessions and handovers inside each project (v54)
R9A18 = "“I agree with your recommendations”"
R9A19 = "“A”"
R9A19W = ("Chosen by the owner on 29 November 2026 (decisions/questions/P-005-design-round-9.md): answer 18, to the Chief of Staff's recommendation that sessions and handovers "
          "live inside each project, not a tab and not a Team screen (each session an item on the project's timeline, its start saying what it set out to do and its end a handover card; "
          "the At-work-now row opening the project's sessions, newest first; Start the next session in Needs you), " + R9A18 + "; answer 19, to option A of "
          "docs/design/mockups/options-r9-sessions/, " + R9A19 + ". For the timeline design this sets aside P-001-cos-sessions-on-desk (“A. Team screen only (Recommended)”, 17 October): "
          "the timeline has no Team screen. Mockup v54.")
SEST = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.6v8.8L12.4 8z" fill="currentColor"/></svg>'
SEHO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10"/></svg>'
SEEXT = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def sebtn(t): return f'<span class="dk-sebtn">{_e(t)}{CHEV}</span>'
def seclaude(t="Open in Claude"): return f'<span class="dk-sebtn">{_e(t)}{SEEXT}</span>'
def sestart(time, name, out, frm, sid, here=None):
    return (f'<div class="dk-serow"><span class="dk-seic">{SEST}</span><div class="tx"><div class="m">Session starts · {time} · Chief of Staff</div>'
            f'<div class="t">{_e(name)} {EXM}</div><p class="l"><b>Set out to:</b> {_e(out)}</p>' + (f'<p class="l">{_e(here)}</p>' if here else "")
            + f'<p class="sm">{_e(frm)} · helpers as needed, a handover when it ends</p><p class="sm code">{sid}</p></div></div>')
def sehocard(o, marks, title, part, lines, extra=""):
    return (f'<div class="dk-sehocard"><span class="pl">{dcpill(o)}{dcmarks(marks)}</span><div class="t">{_e(title)} <span class="code">part {part}</span></div>'
            '<div class="dl">' + "".join(f'<p><b>{k}</b> {_e(v)}</p>' for k, v in lines) + '</div>'
            f'<div class="acts">{sebtn("Read the handover")}{seclaude()}</div></div>{extra}')
def seho(time, sname, card):
    return f'<div class="dk-serow"><span class="dk-seic ho">{SEHO}</span><div class="tx"><div class="m">Handover · {time} · {_e(sname)}</div>{card}</div></div>'
_P11 = [("Got done", "The spec-number fix merged as 3.7.3; stop card 4 answered and filed; the first mockup"), ("You ruled", "9 answers, each as recommended"),
        ("Still open", "E1 and E2 not run; the template’s reviewer pack; the copying job"), ("Next starts with", "Check #444 took; follow S-011 through its spec reviews"),
        ("It took", "12 h 45 min · 7 helpers, about 450k tokens · context not recorded")]
_C1N = "The spec-number fix and stop card 4"
comp("SessionItem", "Desk", 1300, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">The timeline: a session starts, on the list at its time</div>'
  + '<div class="dk-selist">' + sestart("5:20 pm", _C1N, "Step 2 of your ruling on the doubled spec number: fix the operating model’s rule so a new spec’s number counts every spec (S-038, released as 3.7.3); then stop card 4: bring the desk up to 3.7.3, fix what the spec reviewer is given, and write the card’s notes.",
                                     "Started 7 min after handover part 10", "session_01QBwHGKbJwQiq23S3G2JJet") + '</div>'
  + '<div class="dk-prl-h" style="margin-top:18px">…and its handover at its end</div>'
  + '<div class="dk-selist">' + seho("6:05 am", _C1N, sehocard("on", ["fault"], "The spec-number fix built and taken, the stop card answered, the first mockup", 11, _P11)) + '</div>'
  + '<div class="dk-prl-h" style="margin-top:18px">The operating model: the same session’s part there, and Now</div>'
  + '<div class="dk-selist">' + sestart("5:20 pm", _C1N, "Step 2 of your ruling on the doubled spec number, then stop card 4 (on the timeline).", "Started 7 min after handover part 10", "session_01QBwHGKbJwQiq23S3G2JJet",
                                     "Here: the spec-number fix drafted, reviewed twice, built tests first and merged as 3.7.3 (PR #58); then two lessons (PR #59), 5:36 to 10:56 pm.")
  + '<div class="dk-work dk-seidle"><span class="d" aria-hidden="true"></span><span class="t"><b>No AI session at work</b><small>Last one: the Chief of Staff, ended 6:05 am</small></span></div></div>'
  + '<p class="dk-note">A tap on a start opens the project’s sessions on that session (SessionList); a tap on a handover card, or Read the handover, opens it whole in the record reader.</p></div>',
 f"""# SessionItem

An AI session as part of its project's story: its start and its handover, each an item on the project's list at its time. {R9A19W}

- **Where**: in the list's own order, oldest first (ReadingOrder), each at its time among the events of the sprint it worked in; on a quiet project (ProjectStates), among its events by day. A session that worked in two projects has its items in each (its part there said on its start item); the tags on events (SessionLink) stay.
- **The start** (a light card, no fill): a small play mark in a ring; "Session starts · 5:20 pm · Chief of Staff"; its **plain name** (SessionName, an example until the records carry one); **Set out to:** its doing line in plain words, the glossary's (spec, spec review); where it started from ("Started 7 min after handover part 10"); its session id small in grey. A tap (or Enter) opens the project's sessions on that session (SessionList).
- **The handover** (the card map's full card, so it carries an outlook): an arrow-to-a-bar mark; "Handover · 6:05 am · the session's name"; on a grey fill, its **outlook and marks** (OutlookMark: On plan, Process fault), the handover's **title** with its part in grey, then five lines: **Got done**, **You ruled**, **Still open**, **Next starts with**, **It took** (time, helpers and tokens, context "not recorded" until sessions record it: records request item 9); **Read the handover** opens it whole in the record reader (RecordReader), decoded in the card map's parts; **Open in Claude** opens the session.
- **The quiet project's Now**: "At work now · no AI session here", its dot an empty ring, and which session was last here; it opens that project's sessions (SessionList).
- The words in dark on the handover's grey: the Process fault mark's red lightened to keep 4.5:1. Plain names and the handover flag are examples; times, helpers, tokens and handovers are real (sessions/chief-of-staff/*.jsonl, docs/handoff/). {SRC}
""")

def sesrow(state, dot, name, out, took, acts, code, flag=None, note=None, here=None, hi=False):
    return (f'<li class="{"hi" if hi else ""}"><div class="st"><span class="dk-sedot {dot}" aria-hidden="true"></span>{_e(state)}</div><div class="n">{_e(name)} {EXM}</div>'
            '<div class="r">Chief of Staff, your lead AI assistant</div>' + (f'<div class="fl"><span class="ho">Handover needed</span><span>{_e(flag)} {EXM}</span></div>' if flag else "")
            + (f'<p class="nt">{_e(note)}</p>' if note else "") + f'<p><b>Set out to:</b> {_e(out)}</p>' + (f'<p>{_e(here)}</p>' if here else "")
            + f'<p><b>What it took:</b> {_e(took)}</p><div class="acts">' + "".join(acts) + f'</div><p class="code">{code}</p></li>')
_SL = (f'<div class="dk-ksheet dk-sesheet"><div class="grab"></div><span class="x" aria-label="Close">{ic("x", "bold")}</span><div class="kd">At work now · all sessions</div>'
  '<h2>The timeline’s AI sessions</h2><p class="by">2 at work now · newest first · as of 11:25 am. Each is a Claude conversation; its name is made from what it set out to do.</p><ol>'
  + sesrow("At work · since 7:52 am", "work", "Following the second spec through its reviews",
           "Check that your answers to stop card 4 were merged and the pipeline took them up; follow the new spec (S-011) through its spec reviews; file the rulings its second review raises.",
           "3 h 33 min so far · 4 helpers, all reviewers, 8:59 to 9:31 am: 139,766 tokens · Its own tokens and how much of its context it has used: not recorded",
           [sebtn("On this page"), seclaude()], "session_01QBwHGL7cLBqyQ4o1BxNuyh", flag="ending with work open: the second spec waits on your stop-card answer")
  + sesrow("At work · since 13 Nov, 5:20 pm", "work", _C1N, "Step 2 of your ruling on the doubled spec number; then stop card 4.",
           "12 h 45 min · 7 helpers, about 450k tokens · context not recorded", [sebtn("Read handover part 11"), sebtn("On this page"), seclaude()], "session_01QBwHGKbJwQiq23S3G2JJet",
           note="Handed the pipeline on at 6:05 am (handover part 11); goes on with the timeline’s design mockups only.", hi=True)
  + sesrow("Ended 13 Nov, 5:13 pm · began 13 Nov, 11:40 am", "", "Fixing the spec number, part 1",
           "Step 1 of your ruling on the doubled spec number: the one-line correction to the timeline’s spec (S-010), and the end line the session before it owed.",
           "5 h 33 min · no helpers · context not recorded", [sebtn("Read handover part 10"), sebtn("On this page"), seclaude()], "session_01QBwHGNJuJKMoanUDTkkWdq")
  + '</ol><p class="more">Two more below it (Putting the Design gate to you; The brief resubmitted, the gate case written), then 4 earlier sessions on the timeline, 10 to 12 Nov, each with its handover (parts 1 to 6).</p>'
  '<h3>The pipeline</h3><p><b>Stopped</b> · its last step: Triage traced the third spec-review failure, 9:36 to 9:42 am; then stop card 5. It runs on GitHub on its own: a log, not a conversation.</p>'
  '<h3>Handover needed</h3><p>No session here has ended with work open: nothing waits on you to start the next one. The tag on the session at work is an example: no record carries the flag yet.</p>'
  '<h3>Records</h3><p class="code">sessions/chief-of-staff/session_01QBwHGL7cLBqyQ4o1BxNuyh.jsonl · … · docs/handoff/2026-11-14-chief-of-staff-p005-11.md · dispatch-log/2026-11.jsonl</p></div>')
comp("SessionList", "Desk", 1790, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">At work now, tapped: the project’s sessions</div>' + _SL
  + '<p class="dk-note">Opened from a start item, the list is on that session (its row on a grey fill, here the second). On a quiet project the same sheet: “None at work here now”, its sessions’ part there under each.</p></div>',
 f"""# SessionList

The project's AI sessions, newest first: what the At-work-now row (AtWork) opens, and a start item (SessionItem) opens on its session. {R9A19W}

- **Its head**: "At work now · all sessions", "The timeline's AI sessions", how many are at work, newest first, as of when, and a line on what a session is (Glossary).
- **Each session**: at work (the moving dot, soft green) or ended (an empty ring) and since when; its **plain name** (SessionName, an example) and **role**; **Handover needed** with why on the one flagged (HandoverFlag, an example); a note where a session handed on part of its work and goes on (part 11); **Set out to:**; on a quiet project, its part there; **What it took** (time, helpers and tokens; its own tokens and context "not recorded", never invented); **Read its handover** (RecordReader), **On this page** (closes the sheet and centres its start item), **Open in Claude**; the session id in grey.
- **Then** the earlier sessions as one line, **The pipeline** (its state and last step: a log on GitHub, not a conversation), **Handover needed** (whether one waits on you: only once a session has ended with work open, then counted in Needs you as Start the next session), and **Records**.
- Both at-work sessions are listed (the records show two on The timeline since 7:52 am); the Chief of Staff's sessions are not listed among the pipeline's agents (kept from P-001-cos-sessions-on-desk).
- A sheet of BottomSheet's shape; close mark, scrim and Escape close it. {SRC}
""")

_SEX = " For the timeline design this sets aside P-001-cos-sessions-on-desk (“A. Team screen only (Recommended)”, 17 October): the timeline has no Team screen."
_V54H = "- **v54 (round 9, answer 18, " + R9A18 + "; answer 19, " + R9A19 + "):** "
V54 = {
 "AtWork": _V54H + "the row opens the project's sessions, newest first (SessionList), not one session: on The timeline \"The Chief of Staff · since 7:52 am · 2 sessions at work here · all sessions on this project\" (the records show two at work). A quiet project gets its own row at Now, \"At work now · no AI session here\", its dot an empty ring, saying which session was last here. The row is drawn by v44's `snWork` over the first `.pp-work` it finds, so a second row (the quiet project's) carries `data-sn`, or its words are overwritten." + _SEX,
 "SessionLink": _V54H + "the tags on events and their bubble stay; each session's start and handover are now items on the list at their times (SessionItem), and its bubble's session is the same as the list's (SessionList).",
 "SessionName": _V54H + "the example names in the glossary's words (spec, spec review; never \"plan\" for the spec): \"Following the second spec through its reviews\" (short \"Spec reviews\"), \"The spec-number fix and stop card 4\", \"Fixing the spec number, part 1\", and the names of the earlier sessions (\"Putting the Design gate to you\", \"The brief resubmitted, the gate case written\"). Shown on each start item (SessionItem), each handover's line and each row of SessionList; still examples (records request item 15).",
 "HandoverFlag": _V54H + "the flag sits on the session at work in SessionList, with why (\"ending with work open: the second spec waits on your stop-card answer\"), still an example; the sheet's **Handover needed** says whether one waits on you. No session on record has ended with work open and no one after it, so none is counted (home 3, the badge 3, Needs you 3).",
 "AskSheets": _V54H + "**Start the next session** stays v48's example (Model-Lab), counted nowhere; its decoded card carries the handover's parts: what got done, what you ruled (\"Nothing this session\"), still open, what the next session starts with, what it took (its context nearly full, the figure not recorded), all EXAMPLE.",
 "MapFilter": _V54H + "**the filter button is hidden while the map card shows the plan ahead** (PlanAheadMap, `html.ah-mapon`): it keeps its place (nothing moves), is taken out of the tab order and hidden from assistive tech, and an open filter panel closes as the map turns; back above the Ahead divider it returns. (Answer 18's ruling, drawn on options-r9-sessions.)",
 "KindRows": _V54H + "two more items sit among the rows, each at its time: a session's start and its handover (SessionItem). They are the AI team's own account on the list: what each session set out to do, what it did, what you ruled, what it left, and who picked it up how soon.",
 "RecordReader": _V54H + "a handover opens in the reader decoded in the card map's parts: \"Handover · part 11\", its title, its file, who wrote it (the session's plain name), what it means in larger text, then the idea, what got done, what you ruled, still open, what the next session starts with (and who started it, how soon), heading, outlook, what it took, codes; Open the session in Claude.",
 "TopPills": _V54H + "**the phase pill keeps the current phase** (Design) while Ahead's later phases are in view: unchanged, as ruled in answer 18.",
 "MapCard": _V54H + "while the card shows the plan ahead, its filter button is hidden (MapFilter); back above the divider it returns.",
 "ProjectStates": _V54H + "a quiet project's list holds the session items of the sessions that worked there (SessionItem: the operating model has two sessions, four items), and its Now an \"At work now · no AI session here\" row (AtWork) opening its sessions (SessionList).",
}
for _k, _v in V54.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# round 9, answer 20 (decisions/questions/P-005-design-round-9.md): the bell and More (v55)
R9A20 = "“Go with all of your recommendations”"
R9A20W = ("Chosen by the owner on 29 November 2026 (decisions/questions/P-005-design-round-9.md, answer 20), to the options page docs/design/mockups/options-r9-bell/ "
          "(recommended there: A for the bell, A for More): " + R9A20 + ". The last two dead controls of the v46 screens review (docs/design/audit-2026-11-27-v46-screens.md, "
          "items 6 and 7). Option B of each (a band at the top of home; a page with Back) is not built. Mockup v55.")
BLIC = {
 "ho": SEHO, "start": SEST,
 "dec": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.2 8.4l3 3 6.6-6.8"/></svg>',
 "rev": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5.6"/><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4"/></svg>',
 "merge": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="4.5" cy="3.8" r="1.6"/><circle cx="4.5" cy="12.2" r="1.6"/><circle cx="11.5" cy="8" r="1.6"/><path d="M4.5 5.4v5.2M4.5 5.6c0 2.2 2.4 2.4 5.4 2.4"/></svg>',
}
_BLE = [  # the mockup's own events after the last look (13 Nov, 11:00 pm, an example) and before its clock (14 Nov, 11:25 am), oldest first
 ("tl", "ho", "A session handed over: the spec-number fix built and taken, stop card 4 answered, the first mockup made", "6:05 am · Handover · part 11 · Chief of Staff"),
 ("tl", "dec", "Your answer to stop card 4 was applied: a new spec, its reviews counted from zero again, not a strike", "6:07 am · Decision · 2.2.2.1 · S-011"),
 ("tl", "rev", "The new spec failed its first review, on its first draft with your six answers", "6:29 am · Spec review 1 · 2.2.2.3 · 1 commit rolled up"),
 ("tl", "start", "A new AI session started, to follow the new spec through its reviews and file the rulings they raise", "7:52 am · Session starts · Chief of Staff · 1 h 47 min after part 11"),
 ("tl", "merge", "Your answers to three questions were merged: the phone widths, M8’s reading, the spec writer’s files", "8:46 am · Merge · 2.2.2.5 · PR #446"),
 ("tl", "rev", "The spec failed its second review, after the fixes from its first", "9:14 am · Spec review 2 · 2.2.2.6 · 1 commit rolled up"),
 ("tl", "rev", "The spec failed its third review, on files and one rule’s wording; Triage then looked for why", "9:36 am · Spec review 3 · 2.2.2.9 · Process fault · 1 commit rolled up"),
 ("om", "ho", "The session that made the spec-number fix here (released as 3.7.3) and wrote two lessons handed over", "6:05 am · Handover · part 11 · its work here: PRs #58 and #59, before you looked"),
]
_BLCUT = ' class="cut"'
def blrows(p, cut=()):
    return '<ul class="dk-blrows">' + "".join(
        f'<li><span class="ic">{BLIC[k]}</span><span class="t"><b{_BLCUT if i in cut else ""}>{_e(t)}</b><small>{_e(c)}</small></span>{CHEV}</li>'
        for i, (q, k, t, c) in enumerate(_BLE) if q == p) + '</ul>'
BLBELL = f'<span class="dk-capsule glass" style="display:inline-flex"><button class="bell-on" aria-label="New since you last looked: 8">{ic("bell", "fill")}<span class="dk-dot"></span></button><button aria-label="More">{MORE}</button></span>'
BLBELL0 = f'<span class="dk-capsule glass" style="display:inline-flex"><button aria-label="Nothing new since you last looked">{ic("bell", "bold")}</button><button aria-label="More">{MORE}</button></span>'
_BLX = f'<div class="grab"></div><span class="x" aria-label="Close">{ic("x", "bold")}</span>'
comp("BellSheet", "Sheets", 2120, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">The bell: its dot means new since you looked</div>'
  + f'<div class="dk-blcaps">{BLBELL}<span>8 new since you looked</span></div><div class="dk-blcaps">{BLBELL0}<span>after Mark as seen: no dot</span></div>'
  + '<div class="dk-prl-h" style="margin-top:14px">The bell tapped: since you last looked</div>'
  + f'<div class="dk-ksheet dk-blsheet">{_BLX}<div class="kd">{ic("bell", "bold")}Since you last looked</div><h2>8 things happened while you were away</h2>'
  + f'<p class="dk-blsince">Since 13 Nov, 11:00 pm {EXM}, when you last looked, to now, 11:25 am. Oldest first, as the timeline reads.</p>'
  + '<div class="dk-blgh"><b>The timeline</b><span>7 new</span></div>' + blrows("tl")
  + '<div class="dk-blgh"><b>operating model</b><span>1 new</span></div>' + blrows("om")
  + '<p class="dk-blquiet">Nothing new in the Home-screen widget (last 4 Nov), Model-Lab (last 13 Nov, 7:06 pm) or portfolio (last 12 Nov).</p>'
  + f'<p class="dk-blnot">What waits on you is in Needs you, not here. <span class="dk-bllink">Needs you{CHEV}</span></p>'
  + '<p class="dk-blquiet">Alerts sent to your phone in that time: not recorded yet.</p>'
  + '<div class="dk-blacts"><span class="dk-blmain">Mark as seen</span></div></div>'
  + '<div class="dk-prl-h" style="margin-top:14px">After Mark as seen</div>'
  + f'<div class="dk-ksheet dk-blsheet">{_BLX}<div class="kd">{ic("bell", "bold")}Since you last looked</div><h2>Nothing new</h2>'
  + '<p class="dk-blsince">You looked at 11:25 am. Anything that happens from now shows here, with a dot on the bell.</p>'
  + f'<p class="dk-blnot">What waits on you is in Needs you, not here. <span class="dk-bllink">Needs you{CHEV}</span></p></div>'
  + '<div class="dk-prl-h" style="margin-top:14px">The first open (v56)</div>'
  + f'<div class="dk-ksheet dk-blsheet">{_BLX}<div class="kd">{ic("bell", "bold")}Since you last looked</div><h2>Nothing to compare yet: this is your first look</h2>'
  + f'<p class="dk-blsince">From your next visit, this shows what happened since this one, and the bell gets its dot when something is new. Nothing is marked new until then. {EXM}</p>'
  + f'<p class="dk-blnot">What waits on you is in Needs you, not here. <span class="dk-bllink">Needs you{CHEV}</span></p></div>'
  + '<p class="dk-note">A tap on an entry closes the sheet, opens its project and lands on the event, outlined in blue for a moment. Home’s line for The timeline and the phase heading read the same count, “7 new since you looked”, and clear with Mark as seen.</p></div>',
 f"""# BellSheet

What happened while you were away, across projects: what a tap on the bell opens, from home or from any project's page. {R9A20W}

- **The bell** (TopCapsule): its dot means **new since you looked**, nothing else; its label says so with the count ("New since you last looked: 8"; "Nothing new since you last looked" once seen). What waits on you is the Needs-you tab's badge (NeedsTab), never the bell's.
- **The head**: "Since you last looked" with the bell; how many things happened; **since when**, the last look's time marked EXAMPLE (13 Nov, 11:00 pm: no record keeps when you last looked, records request item 8; Mark as seen is what would write it), to the mockup's clock (11:25 am). Oldest first, as the timeline reads (ReadingOrder).
- **Groups per project**, each with its count ("The timeline · 7 new"); each entry **two lines**: what happened in plain words (PlainTitle, the glossary's words), cut at two lines with a fade (P-001-glance-since), then its time and codes small in grey (`text-2-on-field` on the fill). A mark for its kind (handover, session start, decision, spec review, merge), never a colour of its own. A tap lands on the event in its project (FixedCentre), outlined in the one blue for a moment.
- **Commits roll up** into the step they served (RolledUp: "1 commit rolled up"); session starts and handovers are entries (SessionItem).
- **Not here**: what waits on you (the 9:42 am stop card is in Needs you); **one line points to Needs you** instead, so nothing shows twice. **Projects with nothing new share one line**, with each one's last event.
- **Alerts** sent to your phone in that time: "not recorded yet" (no record of alerts sent: records request item 33).
- **Mark as seen** (the sheet's one filled button) clears the dot, the list and home's line (ProjectLine); the sheet then says "Nothing new" and when you looked. It stays cleared on moving between projects.
- A sheet of BottomSheet's shape; close mark, scrim and Escape close it. Every entry is a real event of the mockup's data (options-r9-bell/README.md, "Where each fact comes from"). {SRC}
""", script="document.querySelectorAll('.dk-blrows .t b').forEach(function (b) { b.classList.toggle('cut', b.scrollHeight > b.clientHeight + 1); });")

_BLTICK = '<span class="ck">' + ic("check", "bold") + '</span>'
def blsw(on=False): return f'<i class="sw{"" if on else " off"}" aria-hidden="true"></i>'
_BLUSE = [("The timeline", "4.1 million tokens", "60 helpers, in 6 of its 9 AI sessions since 10 Nov (4,139,805). The other 3 sessions record no helpers.", False),
          ("Model-Lab", "29.0 million tokens", "339 helpers, in its 18 AI sessions since 1 Nov (29,048,413); 67 of them report no tokens.", False),
          ("Home-screen widget", "Not recorded", "No session line names it.", True),
          ("operating model", "Not recorded", "It keeps no session lines.", True), ("portfolio", "Not recorded", "It keeps no session lines.", True)]
def blli(n, v, sm, nr): return f'<li><span>{_e(n)}<small>{_e(sm)}</small></span><span class="v{" nr" if nr else ""}">{_e(v)}</span></li>'
comp("MoreSheet", "Sheets", 2440, '<div class="dk-stage col" style="max-width:393px"><div class="dk-prl-h">More tapped: settings and usage</div>'
  + f'<div class="dk-ksheet dk-blm">{_BLX}<div class="kd">More</div><h2>Settings and usage</h2>'
  + '<h3>Notifications</h3><div class="dk-blsw"><span class="t"><b>Phone notifications</b><small>Off. Your phone asks first, after you tap.</small></span>' + blsw() + '</div>'
  + '<p class="dk-blcap">What sends one</p><ul class="dk-blck">'
  + '<li><span class="m yes" aria-hidden="true"></span><span>Something starts waiting on you<small>The scheduler’s run on GitHub sends it as it raises the card.</small></span></li>'
  + '<li><span class="m yes" aria-hidden="true"></span><span>A deploy waits for your approval<small>It counts as waiting on you until you approve it.</small></span></li>'
  + '<li><span class="m no" aria-hidden="true"></span><span>Not: a pull request the automatic job merges by itself<small>Only one it leaves for you.</small></span></li></ul>'
  + '<p class="dk-blsm">Only to the desk added to your iPhone’s Home Screen. Alerts sent so far: not recorded yet.</p>'
  + '<h3>Usage</h3><p class="dk-blcap">Helpers’ tokens, as each helper’s own line reports them, to now (14 Nov, 11:25 am)</p><ul class="dk-blck">'
  + "".join(blli(*u) for u in _BLUSE) + '</ul><ul class="dk-blck" style="margin-top:10px">'
  + blli("Each session’s own tokens, and how much of its context it used", "Not recorded yet", "Its end line has the fields; all are blank.", True)
  + blli("GitHub Actions minutes this month", "Not recorded yet", "The desk you use today reads them from GitHub; the mockup holds no reading.", True)
  + blli("Spend", "Not recorded yet", "No project records what it spends yet.", True) + '</ul>'
  + '<p class="dk-blsm">Your spend ceiling, and its alert at 80%, show here once a spend record exists.</p>'
  + f'<h3>Words</h3><ul class="dk-blmlist"><li><span class="dk-blmrow">{ic("book-open", "bold")}<span>What the words mean</span>{CHEV}</span></li></ul>'
  + '<h3>Mockup only</h3><p class="dk-blcap">Preview the feed</p><ul class="dk-blmlist">'
  + "".join(f'<li><span class="dk-blmrow">{ic("eye", "bold")}<span>{w}</span>{_BLTICK if w == "Live feed" else ""}</span></li>' for w in ["Live feed", "Late feed", "Stopped feed"]) + '</ul>'
  + '<p class="dk-blcap">Preview a state</p><ul class="dk-blmlist">' + "".join(f'<li><span class="dk-blmrow">{ic("eye", "bold")}<span>{w}</span></span></li>' for w in ["Nothing waiting", "Checking", "Can’t read", "First open"]) + '</ul></div>'
  + '<div class="dk-prl-h" style="margin-top:14px">The switch tapped: your phone asks (a step)</div>'
  + '<div class="dk-ksheet dk-blm"><div class="dk-blsw"><span class="t"><b>Phone notifications</b><small>Waiting for your phone’s answer.</small></span>' + blsw() + '</div>'
  + f'<div class="dk-blask"><div class="cap">Your phone asks {EXM}</div><b>“Desk” Would Like to Send You Notifications</b><p>Notifications may include alerts, sounds and icon badges. These can be configured in Settings.</p><div class="btns"><span>Don’t Allow</span><span>Allow</span></div></div>'
  + '<div class="dk-blsw" style="margin-top:10px"><span class="t"><b>Phone notifications</b><small>On for this iPhone.</small></span>' + blsw(True) + '</div></div>'
  + '<p class="dk-note">Allow turns it on; Don’t Allow leaves it off: “Not allowed. You can allow it later in your iPhone’s Settings, under Desk.”</p></div>',
 f"""# MoreSheet

Settings and usage: what a tap on More opens, from home or from any project's page. Four parts, short enough for one sheet. {R9A20W}

- **Notifications**: one switch, **off**. A tap draws your iPhone's own permission ask as a step, marked EXAMPLE (Apple's usual wording with the installed name, "Desk": the mockup cannot ask). **Allow** turns it on; **Don't Allow** leaves it off and says where to change it. Asked only after the tap, never on load (P-001-notifications). Under it, **what sends an alert**, from your rulings: something starts waiting on you (P-001-notifications); a deploy waits for your approval (P-001-notify-deploys); and not a pull request the automatic job merges by itself, only one it leaves for you (P-001-notify-job-merges). Only to the desk on your iPhone's Home Screen. Alerts sent: "not recorded yet" (records request item 33).
- **Usage**: only numbers the records hold. Helpers' tokens per project where their lines record them (The timeline 4.1 million, Model-Lab 29.0 million, to the mockup's clock), the others "Not recorded" with why; then each session's own tokens and context, GitHub Actions minutes and **spend**, each "Not recorded yet" (P-001-design-lab-1: "Absolutely no fake numbers"). The spend ceiling and its 80% alert are described as coming once a spend record exists (records request item 34); the ceiling's figure is the owner's to rule.
- **Words**: opens the Glossary sheet, on top.
- **Mockup only**: the feed preview (Live, Late, Stopped) and the four states (Nothing waiting, Checking, Can't read, First open), moved here unchanged from the old menu (PopoverMenu); the one in use is ticked in the one blue.
- Section heads in small capitals (CapsLabel's look); rows on the fill, values right; "Not recorded" in `text-2`. A sheet of BottomSheet's shape; close mark, scrim and Escape close it. {SRC}
""")

_V55H = "- **v55 (round 9, answer 20, " + R9A20 + "):** "
V55 = {
 "TopCapsule": _V55H + "the bell's dot means **new since you looked**, not \"something waits\": the Needs-you badge (NeedsTab) says what waits. Its label says the same with the count (\"New since you last looked: 8\"; \"Nothing new since you last looked\"); v54's said \"Needs you: 2\" while home said 3. A tap opens BellSheet; More opens MoreSheet.",
 "TopButton": _V55H + "the bell and More each open a sheet (BellSheet, MoreSheet), from home and from a project's page alike; the bell on a project's page no longer goes home.",
 "RoundButton": _V55H + "unchanged; the bell beside the title no longer leads to what waits on you (the Needs-you tab and this button's Now do).",
 "PopoverMenu": _V55H + "More no longer opens a menu: its rows (Mockup only: the feed preview and the four states, and Close) moved unchanged into MoreSheet's Mockup only part. The project and phase menus keep this card's shape.",
 "NeedsTab": _V55H + "its badge keeps meaning **waiting on you** (3), and is the only mark that does: the bell's dot now means new since you looked (BellSheet), whose sheet points here with one line and never repeats what waits.",
 "HomeHeader": _V55H + "the capsule's bell is labelled for what it now means, \"New since you last looked: 8\" (TopCapsule), and opens BellSheet; More opens MoreSheet.",
 "DeskHome": _V55H + "home's line for The timeline says the bell's own count for that project, \"7 new since you looked\" (v40's fixed \"9\" counted the stop card, which waits on you, and three commits, which roll up), and clears with Mark as seen; the operating model's row in the quiet list names its latest event, handover part 11 at 6:05 am (\"A session handed over (part 11): …\"), with its dot on the strip, not 13 Nov, 10:56 pm. Counts unchanged: home 3, the badge 3, Needs you 3, the timeline's pill 2.",
 "ProjectLine": _V55H + "**\"7 new since you looked\"** reads BellSheet's count for this project (it was v40's fixed example, 9), and turns to \"nothing new\" after Mark as seen, staying so after visiting a project. Its small words in `text-2-on-field` on the fill (4.5:1 or better).",
 "Glossary": _V55H + "the sheet speaks the card map's words, as answer 13 ruled (docs/design/cards/README.md, Glossary): **the reviewer** (\"Checks the spec, in a spec review. Three failed spec reviews stop the work.\"), **Spec writer** (writes the spec), **Spec** (the checkable statement of what done means for part of the plan), **Spec review, round**, the stop card after three failed spec reviews, **Freeze** (the spec locked), S-011 a spec's id; and a new word, **New since you looked** (the bell's dot). The dotted words that opened \"Plan review, round\" open \"Spec review, round\". MoreSheet's Words opens it too. Its words in dark now read the library's text tokens.",
 "SessionName": "- **v55:** in dark the card's words read the library's text tokens (it named the mockup's ink variables, which fell back to their light values, and its dark rule followed prefers-color-scheme while the previews set `data-theme`): 4.5:1 or better.",
 "HandoverFlag": "- **v55:** in dark the card's words read the library's text tokens and its dark fill follows `data-theme` as well as prefers-color-scheme, as HomeHeader's does: 4.5:1 or better.",
 "AtWork": "- **v55:** the row's small line reads `text-2-on-field` (it was `text-3`, 2.2:1 on the blue wash in light): 4.5:1 or better.",
}
for _k, _v in V55.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# the outside review before the freeze (decisions/questions/P-005-freeze.md: "All as reccomended"): its blockers and two card items (v56)
RFZ = "“All as reccomended”"
_V56H = "- **v56 (round: the outside review before the freeze, decisions/questions/P-005-freeze.md, " + RFZ + "; docs/design/audit-2026-11-29-v55-outside.md):** "
V56 = {
 "HomeHeader": _V56H + "**no search**: the magnifier leaves the capsule (B7: it opened a field that found nothing). The capsule holds the bell and More only.",
 "TopCapsule": _V56H + "home's capsule holds the bell and More; the magnifier is gone (B7). On the first open the bell has no dot and its label says \"Since you last looked: nothing to compare yet, this is your first look\" (BellSheet).",
 "TopButton": _V56H + "no magnifier among home's top buttons (B7): nothing on the desk offers search.",
 "SearchField": _V56H + "not used on the desk: v40's magnifier in home's capsule is taken out (B7, ruled with the freeze); the base renderer's hidden field is gone too. Kept here as Craft's element only.",
 "DeskHome": _V56H + "no search field or magnifier (B7). Counts: home 2, the Needs-you badge 2, Needs you's Waiting 2, the timeline's pill 1: the open Design gate is an example in Needs you's other kinds of ask, counted nowhere (B1).",
 "PriorityList": _V56H + "the open Design gate is no longer row 1: it is an example, the first of Needs you's \"Other kinds of ask · examples\", counted nowhere (B1). Home's list is the two things that wait (the widget's readiness card, then stop card 5): \"2 things need you\". Row 2 reads \"The spec for the records work failed its third spec review: what next?\" (B4). Any choice on a row that closes or ends work says **Can't be undone** before any tap (major 3).",
 "NeedsTab": _V56H + "**Waiting on you 2**, the badge 2, \"2 things wait on you\"; the open gate is the first of the **Other kinds of ask · examples** (\"A gate open for your ruling\", drawn as it stood on 13 Nov, before you said proceed; Read the case and rule opens GateOpen), counted nowhere (B1). **Answered rows lead with the plain answer** (\"You chose to start a fresh spec: a new spec replaces the first one …\"), the option's own key after it in grey (\"criteria-wrong · Stop card 4 · S-010\"), as PlainTitle rules (major 9). **Nothing waiting**: the sentence says \"Nothing waits on you.\", Waiting reads 0 over one line saying so, the badge goes and the tab's label reads \"Needs you, nothing waiting\" (B6).",
 "AskSheets": _V56H + "the open gate joins the other kinds of ask as an example (its sheet is GateOpen), counted nowhere (B1). A choice that closes or ends work says **Can't be undone** on the sheet before any tap (major 3).",
 "GateOpen": _V56H + "**an example, counted nowhere** (B1, as ruled): no gate is open on the timeline (you said proceed on 13 Nov, 10:10 am), so home, the list, the map's line, the phase menu, About, the Context view and Answered all read it passed, and this sheet opens only from Needs you's \"Other kinds of ask · examples\" row (\"Read the case and rule\"). Its words keep the card map's roles: **the Critic** (not \"the gate Critic\") and **the user stand-in** (not \"the user representative\"). Home's gate buttons are gone with its row.",
 "GateRow": _V56H + "the timeline's Design gate row reads passed (you chose Proceed, 13 Nov, 10:10 am), and only the Build gate is \"next\" in the phase menu (B1).",
 "ProjectStates": _V56H + "Checking: home's quiet line leaves the project being read out and says **Checking portfolio…** (B5). Can't read: Model-Lab's map line reads \"Can't read since 9:14 am · tap for what to do\" and About's Next \"Unknown while the desk can't read it\" (B5). Nothing waiting: the Needs-you tab's sentence, its Waiting count, the badge, the pill and the tab's label all say nothing waits; **the bell keeps its dot**, which means new since you looked (BellSheet), amending v50's note that it went (B6). First open: the bell's sheet reads \"Nothing to compare yet: this is your first look\", and no \"new\" count shows anywhere, the phase heading's included (B6).",
 "BellSheet": _V56H + "**the first open**: nothing to compare with, so no dot, the label \"Since you last looked: nothing to compare yet, this is your first look\", and the sheet says **Nothing to compare yet: this is your first look** with what happens from the next visit and the line to Needs you (B6). The phase heading's count reads this sheet's count for its project (7) and clears with Mark as seen (B2). In the Nothing-waiting state the dot stays: it means new, not waiting (B6).",
 "NewMark": _V56H + "the phase heading's count reads **the bell's count for the project** (\"7 new since you looked\"; v34's example counted 9, the stop card and commits among them), clears with Mark as seen, and shows nowhere on the first open (B2, B6). It sits on a line of its own under the heading's line, so the part after \" · \" is never cut mid-word at 360 to 414 points.",
 "Glossary": _V56H + "copied from the card map's glossary (docs/design/cards/README.md, B3): **Strike** (a mark in the team's track record that the spec writer's work was at fault; re-specify gives one, criteria-wrong and checks-wrong don't), **Tests** (written before the work by the test writer: visible locked tests and hidden ones the builder never sees) and **Automatic checks** (what runs on the builder's work and on a pull request; not the tests themselves) in place of \"Criteria, checks\"; **Stop card** after three failed rounds of a check, or when a stage uses up its session budget; **Who does the work** in the card map's order with the test writer, the builder, the Researcher, the Source checker and the user stand-in added. A milestone's checks are said under Milestone.",
 "PlainTitle": _V56H + "a spec is a spec everywhere (B4): \"Start a fresh spec · Recommended\" and \"Start a fresh spec, as a strike\"; \"The spec for the records work failed its third spec review\"; \"First spec / Second spec for the records work\"; one session name, \"Following the second spec through its reviews\" (short form \"Spec reviews\"); the card map's role names, **the Critic** (not the readiness reviewer, not the gate Critic or gate reviewer), **the spec writer's pack** (not Definer pack), **the scheduler** (not the orchestrator), **the user stand-in**. Answered rows follow this rule too: the plain answer first, the key after in grey (major 9).",
 "BranchToggle": _V56H + "the lanes are \"First spec\" and \"Second spec\" (B4).",
 "DecodedCard": _V56H + "**Can't be undone on the card itself**, before any tap (major 3): every choice that closes or ends work (re-scope, drop, a readiness card's stop, a gate's kill) carries the tag beside its name, in the bad tag's colour. The stop card's second choice reads \"Start a fresh spec, as a strike\" (B3, B4). The card map's own example (docs/design/cards/) does not draw the tag yet.",
 "MapCard": _V56H + "nothing sits on anything (B8): the filter button's corner is kept clear of the stations (where one would reach into it, the map moves down by the overlap, as The timeline's map already stands clear); a map with one lane keeps main far enough below it (64) that the window's words never sit on main's line, and gives the milestone chip a row of its own, above the fold handle and left of the gate line, whose caption then has room. Checked light and dark.",
 "MapFilter": _V56H + "**the button's corner is the button's own**: no station reaches into it (B8); the map moves down instead.",
 "BranchMap": _V56H + "with one lane, main sits 64 below it, so the window's wrapped words (up to three lines) never cross main's line (B8). Lanes, stations and labels otherwise unchanged.",
 "MilestoneSelect": _V56H + "the chip names the milestone on a row of its own where the map has one lane, clear of the fold handle and the gate flag (B8).",
}
for _k, _v in V56.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# S-027 (specs/S-027.md, AC10 and AC11): where the page lands
S27 = {
 "RoundButton": '- **S-027 AC11:** its tap goes to the list\'s Now line, whether or not anything waits on you, from any place and any number of taps. To a screen reader it is "Go to now". This sets aside v55\'s "what waits on you" for this button; the Needs-you tab alone leads there.',
 "FixedCentre": "- **S-027 AC10, AC11:** a project opened with no step named, and a tap on the round button, land on **Now**, whatever waits. This sets aside v34's and v36's landing on the waiting stop. Show on timeline, and WaitSheet's Go to it, land the step's own row at the pointer; a step with no row opens the page at Now, with one line above it that says so.",
}
for _k, _v in S27.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

# S-028 (specs/S-028.md): the one glass, coloured rows, and what floats what needs the owner
G8 = '<style>.g8{position:absolute;box-sizing:border-box;border-radius:14px;background:var(--glass-sheen),var(--glass-tint);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur);box-shadow:var(--glass-inner),var(--glass-outer)}.g8 .n{position:absolute;left:3px;bottom:14px;width:22px;height:22px;border-radius:11px;display:grid;place-items:center;font:700 12px/1 var(--font-body,system-ui);background:var(--text-1);color:var(--surface)}.g8 > .i{position:absolute;left:5px;top:22px;width:18px;height:18px}.g8 .dk-list{background:var(--surface);border-radius:16px;width:100%;min-width:0;max-width:100%;box-sizing:border-box}</style>'
BAR8 = '<div class="g8" style="right:4px;top:%dpx;width:28px;height:104px">' + ic("tray", "bold") + '<span class="n">6</span></div>'
ROWS8 = '<div class="dk-list">' + row("git-merge", "The job that makes the ready-made list") + row("flag", "Answer the colour question") + row("file-text", "Spec S-028 is frozen") + row("tray", "Stop card 5 for S-011") + '</div>'
comp("NeedsBar", "Desk", 260, G8 + '<div class="dk-stage" style="display:block;position:relative;max-width:393px;height:220px;overflow:hidden">' + ROWS8 + BAR8 % 40 + '</div>',
 """# NeedsBar

The bar that floats what needs the owner, on every page of the timeline but home and Needs you (S-028, S-040; the mockup is docs/design/mockups/needs-you-floating.html).

- **Drawn:** 28 by 104, 4 from the right edge, 44 by 120 to touch; a tray icon over the count on a solid disc; the one glass (the glass tokens). The count and name are the tab badge's.
- **While scrolling:** down 14 px draws it back to a solid line of 5 by 64 (`glass-line`); up 6 px, or 0.6 s of rest, brings it back.
- **Something new:** "1 new" stands beside it for 3 seconds when something newly waits.
- **Gone** when nothing waits and every project is read, under the sheet of Decide what's next or Answer, and while the phone's keyboard is up.
- Tapped, it opens SidePanel.
""")
comp("SidePanel", "Desk", 460, G8 + '<div class="dk-stage" style="display:block;position:relative;max-width:393px;height:420px;overflow:hidden">' + ROWS8 + ROWS8 + '<div style="position:absolute;inset:0;background:var(--glass-scrim)"></div><div class="g8" style="right:38px;top:10px;width:300px;height:390px;border-radius:28px;padding:18px 10px"><h2 class="dk-head" style="margin:0 8px 12px"><span>6 things need you</span></h2>' + ROWS8 + '</div>' + BAR8 % 150 + '</div>',
 """# SidePanel

What needs the owner, opened by NeedsBar or by home's line (S-028; the mockup is docs/design/mockups/needs-you-floating.html). The preview shows its place and glass; its rows are stand-ins for PriorityList's cards.

- **Slides in from the right,** beside the bar: up to 360 wide, radius 28, the one glass on its frame, heading and gaps, over `glass-scrim`. With reduced motion there is no slide.
- **Holds** the banners, the count, "Your actions, most important first", PriorityList's cards on solid ground, any project being checked or that can't be read, and "Open the Needs you page".
- **Closes** by the bar, its close button, a tap outside, a swipe right, Escape or Back, which closes nothing else. The page behind stays where it was.
- A step's sheet opens over it and returns to the same card.
""")
S28 = {
 "TabBar": "- **S-028 AC8:** the one glass (the glass tokens) in place of v37's and v42's. Size, place, icons and the selected tab's solid pill are unchanged. A 1 px soft edge (`glass-halo`) round each icon keeps 3:1 over whatever passes behind. The badge reads 99+ from 100 on.",
 "RoundButton": "- **S-028 AC8:** the one glass, as TabBar; size and place unchanged.",
 "EventWeight": "- **S-028 AC7:** a kind alone still has no colour. A row that waits on the owner is amber (`status-wait-tag-bg`, a 1 px `status-wait-arc` line at top and bottom), and a check or deploy that failed is red (`status-bad-wash`), from edge to edge behind the level lines. The words don't move. The `owner-verdict` status is never red. Any other failed kind keeps only its tag and mark.",
 "StatusMark": "- **S-028 AC7:** on a coloured row the state's tag stands on `surface`.",
 "FixedCentre": "- **S-028 AC7:** a coloured row at the pointer keeps its colour and takes a 2 px `accent` ring in place of the wash.",
 "RolledUp": "- **S-028 AC7:** the line says \"1 failed\" or \"1 waiting on you\" before the rest, after the checks where it gives them. The row keeps its own colour, never a step's inside it.",
 "PriorityList": "- **S-028 (AC1, AC6):** the numbered cards stand in the side panel (SidePanel) and on Needs you, no longer on home or a project's page. \"Start at the top.\" is gone. The code comes last. The top line (number, project, kind) takes a second line only where a long project name does not fit; nothing is cut (L-0164). A part that would only say \"not recorded\" is left off. The card above is drawn as it was before S-028.",
 "ShortCard": "- **S-028 AC1:** on the waiting cards, a line with nothing recorded is left off.",
 "NeedsTab": "- **S-028:** its rows are the panel's cards. The floating bar isn't drawn here: the page is that list.",
 "AtWork": "- **L-0163 (S-028):** with no session at work, the row says \"No AI session at work\", and under it \"Last one: the Chief of Staff, ended 10 Nov, 8:26 pm\", in place of \"At work now · no AI session here\".",
 "SessionItem": "- **L-0163 (S-028):** with no session at work, the row says \"No AI session at work\", and under it \"Last one: the Chief of Staff, ended 10 Nov, 8:26 pm\", in place of \"At work now · no AI session here\".",
 "ProjectStates": "- **L-0163 (S-028):** with no session at work, the row says \"No AI session at work\", and under it \"Last one: the Chief of Staff, ended 10 Nov, 8:26 pm\", in place of \"At work now · no AI session here\".",
 "DeskHome": "- **S-028 AC6:** one line (\"6 things need you, in 2 projects.\") opens the side panel, then Projects follows. The preview above is drawn as it was before S-028.",
 "TopButton": "- **S-028 AC8:** the one glass without the blur, since nothing passes behind the top row. It covers Back, the bell, More, the pills and home's ? button. The menus are unchanged.",
 "TopCapsule": "- **S-028 AC8:** the one glass without the blur, since nothing passes behind the top row. It covers Back, the bell, More, the pills and home's ? button. The menus are unchanged.",
 "TopPills": "- **S-028 AC8:** the one glass without the blur, since nothing passes behind the top row. It covers Back, the bell, More, the pills and home's ? button. The menus are unchanged."
}
for _k, _v in S28.items():
    _h, _r = C[_k]; C[_k] = (_h, _r.rstrip() + '\n' + _v + '\n')

for name, (html, md) in C.items():
    d = os.path.join(OUT, "components", name); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "preview.html"), "w").write(html)
    open(os.path.join(d, "README.md"), "w").write(md)
print(len(C), "components")
