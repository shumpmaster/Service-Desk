#!/usr/bin/env python3
"""Writes docs/design/cards/index.html and README.md from source/cards.json.

Run from anywhere: python3 docs/design/cards/source/page.py
Colours are the Desk Element Library's tokens (docs/design/library/tokens.json), copied by name.
"""
import html
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
DATA = json.loads((HERE / "cards.json").read_text(encoding="utf-8"))


def esc(s):
    s = html.escape(s or "", quote=True)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", s)


STATUS = {s["id"]: s for s in DATA["statuses"]}
FORMS = {f["id"]: f for f in DATA["forms"]}
OUTLOOK = {o["id"]: o for o in DATA["outlooks"]}
PARTS = {p["id"]: p for p in DATA["parts"]}

# ---------------------------------------------------------------- styles
CSS = r"""
:root {
  color-scheme: light;
  --ground: #f6f7fa; --surface: #ffffff; --fill: #eae9ee; --edge: #e6e6e6;
  --separator: #3c3c432e; --separator-surface: #efefef;
  --text-1: #1c1d21; --text-1-soft: #36383c; --text-2: #6b6d71; --text-2-on-field: #5a5c60; --icon: #7e8084;
  --accent: #0a6cff; --accent-text: #0759bd; --accent-tint: #eaf2fe; --accent-on-tint: #0759bd;
  --glass: #ffffffb8; --glass-edge: #fffffff2;
  --field-a: #0a6cff2e; --field-b: #8c6eff2b; --field-c: #1eb4961f;
  --ok-tag: #1a6e3e; --ok-tag-bg: #e3f1e8; --ok-wash: #edf6f1; --ok: #1e8a4c;
  --wait-tag: #90600a; --wait-tag-bg: #f6eddb; --wait-wash: #faf5eb;
  --bad-tag: #b02c1b; --bad-tag-bg: #f9eae9; --bad-wash: #faefed;
  --shadow-card: 0 1px 3px #1c1d2112, 0 8px 24px -12px #1c1d211f;
  --shadow-float: 0 6px 20px #1c1d2112, 0 1px 3px #1c1d210d, inset 0 0 0 1px #ffffffb3;
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
    --ground: #000000; --surface: #1c1c1e; --fill: #2c2c2e; --edge: #3a3a3c;
    --separator: #5454589a; --separator-surface: #2c2c2e;
    --text-1: #f2f2f7; --text-1-soft: #d1d1d6; --text-2: #a1a1a8; --text-2-on-field: #a1a1a8; --icon: #8e8e93;
    --accent: #0a6cff; --accent-text: #6cb4ff; --accent-tint: #0a84ff24; --accent-on-tint: #6cb4ff;
    --glass: #2c2c32b8; --glass-edge: #ffffff47;
    --field-a: #0a84ff3d; --field-b: #8c6eff36; --field-c: #1eb49624;
    --ok-tag: #5cd68e; --ok-tag-bg: #4cd18224; --ok-wash: #202a26; --ok: #4cd182;
    --wait-tag: #fcca6f; --wait-tag-bg: #ffc04d24; --wait-wash: #2e2922;
    --bad-tag: #ff8a7d; --bad-tag-bg: #ff6b5a24; --bad-wash: #2e2223;
    --shadow-card: 0 1px 3px #00000059, 0 8px 24px -12px #000000a0;
    --shadow-float: 0 6px 20px #00000066, inset 0 0 0 1px #ffffff1a;
  }
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --ground: #000000; --surface: #1c1c1e; --fill: #2c2c2e; --edge: #3a3a3c;
  --separator: #5454589a; --separator-surface: #2c2c2e;
  --text-1: #f2f2f7; --text-1-soft: #d1d1d6; --text-2: #a1a1a8; --text-2-on-field: #a1a1a8; --icon: #8e8e93;
  --accent: #0a6cff; --accent-text: #6cb4ff; --accent-tint: #0a84ff24; --accent-on-tint: #6cb4ff;
  --glass: #2c2c32b8; --glass-edge: #ffffff47;
  --field-a: #0a84ff3d; --field-b: #8c6eff36; --field-c: #1eb49624;
  --ok-tag: #5cd68e; --ok-tag-bg: #4cd18224; --ok-wash: #202a26; --ok: #4cd182;
  --wait-tag: #fcca6f; --wait-tag-bg: #ffc04d24; --wait-wash: #2e2922;
  --bad-tag: #ff8a7d; --bad-tag-bg: #ff6b5a24; --bad-wash: #2e2223;
  --shadow-card: 0 1px 3px #00000059, 0 8px 24px -12px #000000a0;
  --shadow-float: 0 6px 20px #00000066, inset 0 0 0 1px #ffffff1a;
}
* { box-sizing: border-box; }
html, body { margin: 0; }
body {
  background-color: var(--ground);
  background-image: radial-gradient(120% 50% at 0% 0%, var(--field-a), transparent 60%),
    radial-gradient(90% 40% at 100% 30%, var(--field-b), transparent 60%),
    radial-gradient(110% 40% at 30% 100%, var(--field-c), transparent 60%);
  background-attachment: fixed;
  color: var(--text-1); font: 400 17px/22px var(--font-sans); -webkit-font-smoothing: antialiased;
}
a { color: var(--accent-text); }
code { font: 13px/18px ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--fill); border-radius: 4px; padding: 0 3px; overflow-wrap: anywhere; }
.wrap { max-width: 1320px; margin: 0 auto; padding: 24px 16px 48px; }
.top { max-width: 760px; }
h1 { font: 700 28px/34px var(--font-sans); letter-spacing: -0.01em; margin: 8px 0 8px; }
.lede { color: var(--text-1-soft); margin: 0 0 12px; }
.small { font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); }
.theme { float: right; height: 36px; padding: 0 14px; border-radius: 9999px; border: 0; background: var(--glass); box-shadow: var(--shadow-float); color: var(--text-1); font: 400 15px/20px var(--font-sans); cursor: pointer; -webkit-backdrop-filter: blur(20px) saturate(1.8); backdrop-filter: blur(20px) saturate(1.8); }
.theme:focus-visible, .chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.legend { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 12px; margin: 16px 0; }
.box { background: var(--surface); border-radius: 20px; box-shadow: var(--shadow-card); padding: 14px 16px; }
.box h2 { font: 600 13px/16px var(--font-sans); letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); margin: 0 0 8px; }
.box dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 6px 10px; font: 400 15px/20px var(--font-sans); }
.box dt { font-weight: 600; }
.box dd { margin: 0; color: var(--text-1-soft); }
nav.index { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 24px; }
.chip { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 9999px; background: var(--glass); box-shadow: var(--shadow-float); color: var(--text-1); text-decoration: none; font: 400 15px/20px var(--font-sans); -webkit-backdrop-filter: blur(20px) saturate(1.8); backdrop-filter: blur(20px) saturate(1.8); }
.chip b { font-weight: 600; color: var(--text-2); font-size: 13px; }
section.family { margin: 32px 0 0; scroll-margin-top: 16px; }
section.family > h2 { font: 700 22px/28px var(--font-sans); margin: 0 0 4px; }
section.family > p { margin: 0 0 16px; color: var(--text-1-soft); max-width: 760px; font: 400 15px/20px var(--font-sans); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 24px 16px; align-items: start; }
@media (min-width: 760px) { .grid { grid-template-columns: repeat(auto-fill, minmax(340px, 393px)); } }
article.kind { min-width: 0; max-width: 393px; width: 100%; scroll-margin-top: 16px; }
.khead { padding: 0 4px 8px; }
.khead h3 { font: 600 17px/22px var(--font-sans); margin: 0 0 2px; }
.khead .what { font: 400 15px/20px var(--font-sans); color: var(--text-1-soft); margin: 0 0 8px; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 6px; }
.pill { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 6px; font: 600 12px/16px var(--font-sans); background: var(--fill); color: var(--text-1-soft); }
.pill.notyet { background: var(--wait-tag-bg); color: var(--wait-tag); }
.pill.records, .pill.product { background: var(--accent-tint); color: var(--accent-on-tint); }
.pill.home { background: var(--text-1); color: var(--surface); }
details.from { font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); }
details.from summary { cursor: pointer; }
details.from ul { margin: 4px 0 0; padding-left: 18px; overflow-wrap: anywhere; }
.partsline { font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); margin: 6px 0 0; }
.partsline b { color: var(--text-1-soft); font-weight: 600; }
.skips { margin: 4px 0 0; padding: 0; list-style: none; font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); }
.skips li { margin: 2px 0; }
.ex { margin: 12px 0 0; }
.exlabel { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); margin: 0 4px 6px; }
.tag { display: inline-flex; height: 20px; align-items: center; padding: 0 7px; border-radius: 6px; font: 600 11px/13px var(--font-sans); letter-spacing: .06em; text-transform: uppercase; }
.tag.real { background: var(--ok-tag-bg); color: var(--ok-tag); }
.tag.example { background: var(--wait-tag-bg); color: var(--wait-tag); }
.caps { font: 600 11px/13px var(--font-sans); letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); margin: 0 0 4px; }
.home { border-radius: 20px; padding: 12px 14px; background: var(--glass); box-shadow: var(--shadow-float); -webkit-backdrop-filter: blur(24px) saturate(2); backdrop-filter: blur(24px) saturate(2); margin-bottom: 8px; }
.home .caps { color: var(--text-2-on-field); }
.home .l1 { font: 600 15px/20px var(--font-sans); margin: 0; }
.home .l2 { display: flex; align-items: flex-start; gap: 8px; font: 400 15px/20px var(--font-sans); color: var(--text-1-soft); margin: 4px 0 0; }
.ol { display: inline-flex; flex: none; align-items: center; height: 22px; padding: 0 8px; border-radius: 9999px; font: 600 12px/16px var(--font-sans); white-space: nowrap; }
.ol.on { background: var(--ok-tag-bg); color: var(--ok-tag); }
.ol.adj { background: var(--wait-tag-bg); color: var(--wait-tag); }
.ol.re { background: var(--fill); color: var(--text-1); }
.ol.re::before { content: "\21BB"; margin-right: 4px; font-weight: 600; }
.ol.re.red { background: var(--bad-tag-bg); color: var(--bad-tag); }
.ol.ended { background: transparent; color: var(--text-1-soft); box-shadow: inset 0 0 0 1.5px var(--text-2); border-radius: 6px; }
.ol.cantsay { background: transparent; color: var(--text-1-soft); border: 1.5px dashed var(--text-2); }
.mk { display: inline-flex; flex: none; align-items: center; height: 20px; padding: 0 6px; border-radius: 4px; font: 600 11px/13px var(--font-sans); letter-spacing: .04em; white-space: nowrap; }
.mk.late { background: var(--wait-tag-bg); color: var(--wait-tag); }
.mk.fault { background: var(--bad-tag-bg); color: var(--bad-tag); }
.mk.waived { background: var(--fill); color: var(--text-1-soft); }
.home .ref, h4 .ref { font: 400 12px/16px var(--font-sans); color: var(--text-2); margin-left: 6px; white-space: nowrap; }
.home .l2 { flex-wrap: wrap; }
.tag.mixed { background: var(--fill); color: var(--text-1-soft); }
.gloss { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 4px 24px; margin: 0; font: 400 15px/20px var(--font-sans); }
.gloss div { padding: 6px 0; border-top: 1px solid var(--separator-surface); }
.gloss b { display: block; }
.gloss span { color: var(--text-1-soft); }
.gloss i { display: block; color: var(--text-2); font-size: 13px; line-height: 18px; }
.colours { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0 0; font: 400 13px/18px var(--font-sans); color: var(--text-1-soft); }
.deadline { font: 400 13px/18px var(--font-sans); color: var(--text-1-soft); margin: 8px 0 0; padding: 6px 10px; border-radius: 10px; background: var(--fill); }
.full { background: var(--surface); border-radius: 20px; box-shadow: var(--shadow-card); padding: 16px; }
.full h4 { font: 600 17px/22px var(--font-sans); margin: 0; }
.full .when { font: 400 13px/18px var(--font-sans); color: var(--text-2); margin: 2px 0 0; }
.full .note { font: 400 13px/18px var(--font-sans); color: var(--text-2); margin: 6px 0 0; font-style: italic; }
.part { border-top: 1px solid var(--separator-surface); margin-top: 12px; padding-top: 12px; }
.part p { margin: 0; font: 400 15px/20px var(--font-sans); color: var(--text-1-soft); }
.part ul { margin: 0; padding: 0; list-style: none; }
.part li { position: relative; padding-left: 20px; margin: 4px 0; font: 400 15px/20px var(--font-sans); color: var(--text-1-soft); }
.part li::before { position: absolute; left: 0; top: 0; width: 14px; text-align: center; font-weight: 600; }
ul.yes li::before { content: "\2713"; color: var(--ok); }
ul.no li::before { content: "\25CB"; color: var(--text-2); }
ul.loose li::before { content: "\2022"; color: var(--text-2); }
ul.roll li::before { content: "\2013"; color: var(--text-2); }
.sub { font: 600 13px/18px var(--font-sans); color: var(--text-1); margin: 10px 0 2px; }
.sub:first-of-type { margin-top: 0; }
blockquote { margin: 2px 0 0; padding: 8px 10px; border-radius: 12px; font: 400 15px/20px var(--font-sans); color: var(--text-1); overflow-wrap: anywhere; }
blockquote.failed { background: var(--bad-wash); box-shadow: inset 3px 0 0 var(--bad-tag); }
blockquote.proposed { background: var(--ok-wash); box-shadow: inset 3px 0 0 var(--ok); }
.choices { display: grid; gap: 6px; }
.choice { border-radius: 12px; background: var(--fill); padding: 8px 10px; }
.choice.rec { background: var(--accent-tint); }
.choice .w { font: 600 15px/20px var(--font-sans); display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.choice .w span { font: 600 11px/13px var(--font-sans); letter-spacing: .06em; text-transform: uppercase; color: var(--accent-on-tint); }
.choice .y { font: 400 15px/20px var(--font-sans); color: var(--text-1-soft); margin: 2px 0 0; }
.cnote { font: 400 13px/18px var(--font-sans); color: var(--text-2); margin: 6px 0 0; }
.outl { display: flex; align-items: flex-start; gap: 8px; }
.codes { font: 400 12px/16px var(--font-sans); color: var(--text-2); margin: 12px 0 0; overflow-wrap: anywhere; }
.rec-box { margin: 8px 0 0; border-radius: 16px; border: 1px dashed var(--separator); padding: 10px 12px; font: 400 13px/18px var(--font-sans); color: var(--text-1-soft); }
.rec-box b { color: var(--text-1); }
.rec-box p { margin: 2px 0; }
footer { margin-top: 40px; font: 400 13px/18px var(--font-sans); color: var(--text-2-on-field); max-width: 760px; }
"""

JS = r"""
(function () {
  var b = document.getElementById('theme');
  if (!b) return;
  function cur() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function label() { b.textContent = cur() === 'dark' ? 'Light' : 'Dark'; }
  b.addEventListener('click', function () {
    document.documentElement.setAttribute('data-theme', cur() === 'dark' ? 'light' : 'dark');
    label();
  });
  label();
})();
"""


# ---------------------------------------------------------------- pieces
MARKS = {m["id"]: m for m in DATA.get("marks", [])}
BANNED = ["plan review", "Plan review", "plan writer", "item's branch", "item branch", "Routine", "On track", "depth 3"]


def outlook_pill(k, red=False):
    if not k:
        return ""
    o = OUTLOOK[k]
    return f'<span class="ol {k}{" red" if red else ""}">{esc(o["word"])}</span>'


def marks(ex):
    return "".join(f'<span class="mk {m}">{esc(MARKS[m]["word"])}</span>' for m in ex.get("marks", []))


def ref(ex):
    return f'<span class="ref">{esc(ex["ref"])}</span>' if ex.get("ref") else ""


def home_form(kind, ex):
    where = "On home" if kind["home"] else "In the timeline"
    l1, l2 = ex["short"]
    return (f'<div class="home"><p class="caps">{where}</p>'
            f'<p class="l1">{esc(l1)}{ref(ex)}</p>'
            f'<p class="l2">{outlook_pill(ex.get("outlook"))}{marks(ex)}<span>{esc(l2)}</span></p></div>')


def ul(items, cls):
    return f'<ul class="{cls}">' + "".join(f"<li>{esc(i)}</li>" for i in items) + "</ul>"


def part(name, body):
    return f'<div class="part"><p class="caps">{esc(name)}</p>{body}</div>'


def full_form(kind, ex):
    o = [f'<div class="full"><p class="caps">One tap in</p><h4>{esc(ex.get("title"))}</h4>']
    if ex.get("when"):
        o.append(f'<p class="when">{esc(ex["when"])}</p>')
    if ex.get("note"):
        o.append(f'<p class="note">{esc(ex["note"])}</p>')
    if ex.get("idea"):
        o.append(part("The idea", f"<p>{esc(ex['idea'])}</p>"))
    if ex.get("established") or ex.get("open"):
        body = ""
        if ex.get("established"):
            body += '<p class="sub">Established</p>' + ul(ex["established"], "yes")
        if ex.get("open"):
            body += '<p class="sub">Not yet</p>' + ul(ex["open"], "no")
        o.append(part("Established / not yet", body))
    w = ex.get("wording")
    if w:
        o.append(part("Where the wording failed",
                      f'<p class="sub">Failed</p><blockquote class="failed">{esc(w["failed"])}</blockquote>'
                      f'<p class="sub">Why</p><p>{esc(w["why"])}</p>'
                      f'<p class="sub">Proposed</p><blockquote class="proposed">{esc(w["proposed"])}</blockquote>'
                      f'<p class="sub">In plain words</p><p>{esc(w["plain"])}</p>'
                      f'<p class="sub">What it costs you</p><p>{esc(w["cost"])}</p>'))
    if ex.get("challenged"):
        o.append(part("What was challenged or tried", ul(ex["challenged"], "loose")))
    if ex.get("loose"):
        o.append(part("Loose ends", ul(ex["loose"], "loose")))
    if ex.get("choices"):
        rows = []
        for word, yields, rec in ex["choices"]:
            r = '<span>Recommended</span>' if rec else ""
            rows.append(f'<div class="choice{" rec" if rec else ""}"><div class="w">{esc(word)}{r}</div>'
                        f'<p class="y">{esc(yields)}</p></div>')
        body = '<div class="choices">' + "".join(rows) + "</div>"
        if ex.get("choices_note"):
            body += f'<p class="cnote">{esc(ex["choices_note"])}</p>'
        if ex.get("deadline"):
            body += f'<p class="deadline"><b>Deadline and default:</b> {esc(ex["deadline"])}</p>'
        o.append(part("Your choices, and what each brings", body))
    if ex.get("sure"):
        o.append(part("How sure, and what would change it", f"<p>{esc(ex['sure'])}</p>"))
    if ex.get("next"):
        o.append(part("Next", f"<p>{esc(ex['next'])}</p>"))
    if ex.get("heading"):
        o.append(part("Heading", f"<p>{esc(ex['heading'])}</p>"))
    if ex.get("outlook") or ex.get("marks"):
        o.append(part("Outlook", f'<div class="outl">{outlook_pill(ex.get("outlook"))}{marks(ex)}'
                                 f'<p>{esc(ex.get("outlook_line", ""))}</p></div>'))
    if ex.get("took"):
        o.append(part("What it took", ul(ex["took"], "roll")))
    if ex.get("rollup"):
        o.append(part("Rolled up", ul(ex["rollup"], "roll")))
    if ex.get("codes"):
        o.append(f'<p class="codes">{esc(ex["codes"])}</p>')
    o.append("</div>")
    return "".join(o)


def rollup_form(kind, ex):
    l1, l2 = ex["short"]
    return (f'<div class="full"><p class="caps">{esc(ex.get("title", "On its step"))}</p>'
            f'<p class="when">Shown as one line, not a card: {esc(l1)} · {esc(l2)}</p>'
            + part("Rolled up", ul(ex.get("rollup", []), "roll"))
            + (f'<p class="codes">{esc(ex["codes"])}</p>' if ex.get("codes") else "") + "</div>")


TAGS = {"real": '<span class="tag real">Real record</span>',
        "EXAMPLE": '<span class="tag example">Example</span>',
        "mixed": '<span class="tag mixed">Real point, wording example</span>'}


def kind_block(fam, kind):
    st = STATUS[kind["status"]]
    fm = FORMS[kind["form"]]
    o = [f'<article class="kind" id="k-{kind["id"]}"><div class="khead">',
         f'<h3>{esc(kind["name"])}</h3><p class="what">{esc(kind["what"])}</p><div class="pills">']
    if kind["home"]:
        o.append('<span class="pill home">Waits on you · on home</span>')
    o.append(f'<span class="pill {kind["status"]}">{esc(st["word"])}</span><span class="pill">{esc(fm["word"])}</span></div>')
    o.append(f'<p class="partsline"><b>Carries:</b> {esc(" · ".join(PARTS[p]["name"] for p in kind["parts"]))}</p>')
    if kind.get("skip"):
        o.append('<ul class="skips">' + "".join(
            f'<li><b>Leaves out {esc(PARTS[p]["name"].lower())}:</b> {esc(why)}</li>' for p, why in kind["skip"].items()) + "</ul>")
    o.append('<details class="from"><summary>Where this kind comes from</summary><ul>'
             + "".join(f"<li>{esc(s)}</li>" for s in kind["from"]) + "</ul></details></div>")
    for ex in kind["examples"]:
        o.append(f'<div class="ex"><div class="exlabel">{TAGS[ex["tag"]]}<span>{esc(ex["project"])} · {esc(ex["ptype"])}</span></div>')
        o.append(home_form(kind, ex))
        o.append(rollup_form(kind, ex) if kind["form"] == "rollup" else full_form(kind, ex))
        o.append("</div>")
    r = kind["records"]
    o.append(f'<div class="rec-box"><p><b>Record it needs.</b> Exists: {esc(r["has"])}</p><p>Missing: {esc(r["missing"])}</p></div></article>')
    return "".join(o)


def counts():
    fams = DATA["families"]
    kinds = [k for f in fams for k in f["kinds"]]
    exs = [e for k in kinds for e in k["examples"]]
    return fams, kinds, exs, sum(1 for e in exs if e["tag"] == "real"), sum(1 for e in exs if e["tag"] == "mixed")


def check():
    """The glossary check: no card uses a word the glossary retired; light cards carry no outlook."""
    errs = []
    for f in DATA["families"]:
        for k in f["kinds"]:
            text = json.dumps(k, ensure_ascii=False)
            for b in BANNED:
                if b in text:
                    errs.append(f"{k['id']}: uses “{b}”")
            for e in k["examples"]:
                if k["form"] != "full" and (e.get("outlook") or e.get("outlook_line")):
                    errs.append(f"{k['id']}: a short card with an outlook")
                if k["form"] == "full" and not e.get("outlook"):
                    errs.append(f"{k['id']}: a full card with no outlook")
    if errs:
        raise SystemExit("glossary check failed:\n" + "\n".join(errs))


def page():
    fams, kinds, exs, real, mixed = counts()
    o = ["<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">",
         "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">",
         "<title>Event cards</title>",
         "<meta name=\"description\" content=\"Every kind of event the desk shows, with what its card would read like: the idea, what is established, what is next, where it is heading and the outlook.\">",
         f"<style>{CSS}</style></head><body><div class=\"wrap\">",
         '<button class="theme" id="theme" type="button" aria-label="Switch light or dark">Dark</button>',
         '<div class="top"><p class="small">The desk · design map · as of ' + esc(DATA["as_of"]) + '</p>',
         f'<h1>{esc(DATA["title"])}</h1>',
         f'<p class="lede">Every kind of event the desk shows or would show, and what its card would read like: '
         f'{len(kinds)} kinds in {len(fams)} families, {len(exs)} worked examples ({real} from real records, {mixed} a real point with example wording, '
         f'{len(exs) - real - mixed} marked Example). Each card carries only the parts that apply; what it leaves out, and why, is said above it. '
         'The home form is two lines; one tap opens the full card. Revised after an independent gap review: see README.md.</p>',
         f'<p class="small">{esc(DATA["why"])}</p></div><div class="legend">']
    o.append('<div class="box" id="legend-parts"><h2>The parts of a card</h2><dl>' + "".join(
        f'<dt>{esc(p["name"])}</dt><dd>{esc(p["says"])}</dd>' for p in DATA["parts"]) + "</dl></div>")
    o.append('<div class="box" id="legend-outlook"><h2>The outlook, in five kinds</h2><dl>' + "".join(
        f'<dt>{outlook_pill(x["id"])}</dt><dd>{esc(x["says"])}</dd>' for x in DATA["outlooks"]) + "</dl>"
        '<div class="colours"><span>The colour for Rethinking is yours to choose.</span></div>'
        f'<div class="colours"><span>Neutral, used on the cards:</span>{outlook_pill("re")}<span>Soft red:</span>{outlook_pill("re", red=True)}</div>'
        '<h2 style="margin-top:14px">Marks, separate from the outlook</h2><dl>'
        + "".join(f'<dt><span class="mk {m["id"]}">{esc(m["word"])}</span></dt><dd>{esc(m["says"])}</dd>' for m in DATA["marks"])
        + "</dl><p class=\"cnote\">Short and rolled-up cards carry no outlook.</p></div>")
    o.append('<div class="box" id="legend-marks"><h2>Marks on each kind</h2><dl>'
             '<dt><span class="pill home">Waits on you</span></dt><dd>Shown on home, first, until you act.</dd>'
             + "".join(f'<dt><span class="pill {s["id"]}">{esc(s["word"])}</span></dt><dd>{esc(s["says"])}</dd>' for s in DATA["statuses"])
             + "".join(f'<dt><span class="pill">{esc(f["word"])}</span></dt><dd>{esc(f["says"])}</dd>' for f in DATA["forms"])
             + '<dt><span class="tag real">Real record</span></dt><dd>Written from these projects\' records.</dd>'
             '<dt><span class="tag mixed">Real point</span></dt><dd>A real record, with wording written as an example.</dd>'
             '<dt><span class="tag example">Example</span></dt><dd>Written without a record, to show the card.</dd></dl></div></div>')
    o.append('<div class="box" id="glossary"><h2>Glossary: one word per thing</h2><div class="gloss">' + "".join(
        f'<div><b>{esc(t)}</b><span>{esc(m)}</span>{f"<i>{esc(n)}</i>" if n else ""}</div>' for t, m, n in DATA["glossary"]) + "</div></div>")
    o.append('<nav class="index" aria-label="Families" style="margin-top:24px">' + "".join(
        f'<a class="chip" href="#f-{f["id"]}">{esc(f["name"])} <b>{len(f["kinds"])}</b></a>' for f in fams) + "</nav>")
    for f in fams:
        o.append(f'<section class="family" id="f-{f["id"]}"><h2>{esc(f["name"])}</h2><p>{esc(f["intro"])}</p><div class="grid">')
        o.extend(kind_block(f, k) for k in f["kinds"])
        o.append("</div></section>")
    o.append('<footer>Plain words first; codes after, small and grey. Records only: a field no record holds reads “not recorded”. '
             'Data: docs/design/cards/source/cards.json; this page and README.md are written by source/page.py. '
             'Nothing here is published or built into the desk.</footer>')
    o.append(f"</div><script>{JS}</script></body></html>")
    return "".join(o)


def lc(s):
    return s[0].lower() + s[1:].rstrip(".")


def readme():
    fams, kinds, exs, real, mixed = counts()
    L = ["# Event cards: a map of every kind of event, and what its card reads like", "",
         "*Written by `source/page.py` from `source/cards.json`; do not edit by hand. "
         f"As of {DATA['as_of']}. A design map for the owner's round 9, answer 10 (decisions/questions/P-005-design-round-9.md), "
         "revised after the independent gap review (REVIEW-gaps.md, which this map does not edit). Nothing here is built into the desk, "
         "and no spec, status, governance or pipeline file is touched.*", "",
         f"{len(kinds)} kinds in {len(fams)} families; {len(exs)} worked examples: {real} from real records, {mixed} a real point with example wording, "
         f"{len(exs) - real - mixed} marked EXAMPLE. Open `index.html` to see each card as the desk would show it: the two-line home form above the full one-tap form.", "",
         "## What changed after the gap review", "",
         "| Finding | Status | What was done |", "|---|---|---|"]
    for n, st, what in DATA.get("review_changes", []):
        L.append(f"| {n} | {st} | {what} |")
    L += ["", "## The shape of a card", ""]
    L += [f"- **{p['name']}**: {p['says']}" for p in DATA["parts"]]
    L += ["", "Outlooks (about the idea and the deliverable only): " + "; ".join(f"**{o['word']}**, {lc(o['says'])}" for o in DATA["outlooks"]) + ". "
          "Rethinking is drawn neutral on the cards; the legend shows it neutral and soft red side by side for the owner to choose.", "",
          "Marks, separate from the outlook: " + "; ".join(f"**{m['word']}**, {lc(m['says'])}" for m in DATA["marks"]) + ".", "",
          "Kind marks: " + "; ".join(f"**{s['word']}**, {lc(s['says'])}" for s in DATA["statuses"]) + "; "
          + "; ".join(f"**{f['word']}**, {lc(f['says'])}" for f in DATA["forms"]) + ".", "",
          "## Glossary", ""]
    L += [f"- **{t}**: {m}" + (f" ({n})" if n else "") for t, m, n in DATA["glossary"]]
    L += ["", "## What the brief asked for, and where it is", ""]
    names = {k["id"]: k["name"] for k in kinds}
    L += [f"- {a}: " + "; ".join(names[i] for i in ids) for a, ids in DATA.get("asked", [])]
    L += ["", "## Coverage", "",
          "| Family | Kind | Mark | Form | On home | Carries | Examples | Record exists | Record missing |", "|---|---|---|---|---|---|---|---|---|"]
    for f in fams:
        for k in f["kinds"]:
            exl = ", ".join({"real": "real: ", "EXAMPLE": "EXAMPLE: ", "mixed": "real point, EXAMPLE wording: "}[e["tag"]] + e["project"] for e in k["examples"])
            cells = [f["name"], k["name"], STATUS[k["status"]]["word"], FORMS[k["form"]]["word"], "yes" if k["home"] else "no",
                     ", ".join(PARTS[p]["name"] for p in k["parts"]), exl, k["records"]["has"], k["records"]["missing"]]
            L.append("| " + " | ".join(c.replace("|", "\\|").replace("\n", " ") for c in cells) + " |")
    L += ["", "## Not in the model yet", ""]
    L += [f"- {k['name']} ({f['name']}): {k['records']['missing']}" for f in fams for k in f["kinds"] if k["status"] == "notyet"]
    L += ["", "## Kinds outside the model's own steps", ""]
    L += [f"- {k['name']}: {STATUS[k['status']]['word'].lower()} ({'; '.join(k['from'])})" for f in fams for k in f["kinds"] if k["status"] in ("records", "product")]
    L += ["", "## Across kinds of project", "", "Examples from projects other than software:", ""]
    L += [f"- {k['name']}: {e['project']} ({e['ptype']}; {'real' if e['tag'] == 'real' else 'EXAMPLE'})"
          for f in fams for k in f["kinds"] for e in k["examples"] if not e["ptype"].startswith("software") and e["ptype"] != "rules and tools"]
    L += ["", "## Where each kind comes from", ""]
    for f in fams:
        L += [f"### {f['name']}", ""] + [f"- **{k['name']}**: " + "; ".join(k["from"]) for k in f["kinds"]] + [""]
    L += ["## Rebuild", "", "`python3 docs/design/cards/source/page.py` checks the cards against the glossary, then writes `index.html` and this README.", ""]
    return "\n".join(L)


if __name__ == "__main__":
    check()
    (OUT / "index.html").write_text(page(), encoding="utf-8")
    (OUT / "README.md").write_text(readme(), encoding="utf-8")
    print("wrote", OUT / "index.html", "and", OUT / "README.md")
