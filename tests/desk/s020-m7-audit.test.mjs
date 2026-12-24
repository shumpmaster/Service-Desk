// The M7 desk audit's two faults (S-020; docs/briefs/P-005-m7-audit-fixes-builder.md). The Builder's own tests.
// Every record here is MADE UP.
//  - B2: the portfolio's page (its page keeps no list of events, `lists: false`) never says "Checking", draws no
//    skeleton map and no false phase pill state, and says in the bell's own words (L-0094) that the desk keeps no list
//    of its events; what home's read holds of it (its last move) stays;
//  - B3: a long project name is cut inside its own pill with an ellipsis (TopPills), its accessible name kept whole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, pagePlaces, overlayOf } from '../../src/lib/tl-page.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const PF = 'acme/portfolio';
const A = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const MOVED = '2026-12-10T15:00:00Z';
const NOLIST = 'The desk keeps no list of the portfolio’s events.';

const pfInput = (extra = {}) => ({ now: NOW, project: PF, events: null, levels: [], files: {}, sessions: [], runsActive: null, lists: false,
  lastMoved: Date.parse(MOVED), read: { ok: NOW, failed: null, failing: false }, waiting: [], projects: [], ...extra });

test('B2: the portfolio\'s page says plainly that the desk keeps no list of its events, with no checking state', () => {
  const m = pageModel(pfInput());
  assert.equal(m.state, 'ok');
  assert.equal(m.line, false);
  assert.equal(m.mm, null, 'no map: nothing is listed to draw on it');
  const node = pageNode(m);
  const text = textOf(node);
  const html = toHtml(node);
  assert.ok(!/Checking/.test(text), text);
  assert.ok(!/tl-list-checking|tl-page-checking|data-k="tl-map"|shim/.test(html), 'no being-read line, no skeleton map');
  assert.ok(html.includes('data-k="tl-page-nolist"') && text.includes(NOLIST), text);
  assert.equal(text.split('keeps no list of').length - 1, 1, 'said on the page once');
  // the phase pill: no "Checking", no being-read class, AC52's "No phases yet", as every project with no plan
  assert.equal(pagePlaces(m)['phase pill'], 'No phases yet');
  assert.ok(html.includes('<span class="nm">No phases<span class="yet"> yet</span></span>'), 'shortened to "No phases" only where there is too little room');
  assert.ok(!/tl-pill phase[^"]*reading/.test(html), html);
  assert.ok(html.includes('aria-label="No phases yet: the phases"'), 'the pill\'s name');
  assert.ok(text.includes('None on record yet. When the AI team files a plan for this project, its phases and gates show here.'), 'and its menu, in v56\'s words');
  // Now: home's read of the portfolio, its last move; At work: what the desk does not read, never "no AI session here"
  assert.ok(text.includes('Last moved 3 h ago. Read just now.'), text);
  assert.ok(!/Nothing newer/.test(text));
  assert.ok(text.includes('The desk reads no runs or session lines for the portfolio') && !/no AI session (here|at work)/i.test(text), text);
  // with home still reading the portfolio, home's own read is said as being read, and only that
  const reading = pageNode(pageModel(pfInput({ unfinished: true })));
  assert.ok(textOf(reading).includes('Checking portfolio…'));
  assert.ok(!toHtml(reading).includes('data-k="tl-map"'), 'still no map');
});

test('B2, the sheets: the portfolio\'s sessions sheet, About and Ahead claim nothing of what the desk does not read for it', () => {
  const sheet = (kind, id) => textOf(overlayOf(pageModel(pfInput({ sheet: { kind, id } }))).node);
  assert.equal(sheet('sessions', 'session_X').trim().replace(/\s+/g, ' '),
    'At work now · all sessions portfolio’s AI sessions The desk reads no runs or session lines for the portfolio.');
  const about = sheet('about', PF);
  assert.ok(about.includes('No phases yet. The desk reads no plan for the portfolio.') && !/When a plan is on record/.test(about), about);
  const page = textOf(pageNode(pageModel(pfInput())));
  assert.ok(page.includes('The desk reads no plan for the portfolio, so it shows none here rather than guess one.'), page);
  assert.ok(!/hold none it can read|Once its plan is on record/.test(page), page);
  // a project whose page is read says these as before
  const read = pageModel({ ...pfInput({ sheet: { kind: 'sessions', id: 'x' } }), project: A, events: [], runsActive: [], lists: true });
  assert.ok(textOf(overlayOf(read).node).includes('None at work here now') && /hold none it can read.*Once its plan is on record/.test(textOf(pageNode(read))));
});

test('B2, DOM: the portfolio\'s page as the desk builds it (lists: false) never stays on "Checking portfolio…"', async () => {
  const dom = installDom(`#/t/p/${encodeURIComponent(PF)}`);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?m7audit=${Date.now()}`);
    const world = () => ({ projects: [A, PF], hasSheet: () => true, hasEvent: () => true,
      pages: { [A]: { events: [], levels: [], files: {}, sessions: [], runsActive: [], listAt: NOW },
        [PF]: { events: null, levels: [], files: {}, sessions: [], runsActive: null, lists: false } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: A, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null },
        { project: PF, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: Date.parse(MOVED), phase: null }], waiting: [], feed: null } });
    const tl = createTimeline(memoryStore({}), { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    const page = dom.document.querySelector('[data-k="tl-page"]');
    assert.ok(page, 'the page is drawn');
    const text = page.textContent;
    assert.ok(!/Checking/.test(text), text);
    assert.ok(!dom.document.querySelector('[data-k="tl-map"]'), 'no skeleton map');
    assert.ok(!dom.document.querySelector('.tl-round'), 'no round Now where there is no list to move');
    assert.ok(dom.document.querySelector('[data-k="tl-page-nolist"]').textContent.includes(NOLIST));
    assert.ok(text.includes('Last moved 3 h ago.'), text);
  } finally {
    dom.restore();
  }
});

test('B3: a long project name is cut inside its own pill, with an ellipsis, its accessible name whole', () => {
  const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const rule = CSS.match(/\.tl-pill\.proj > summary \.nm \{([^}]*)\}/);
  assert.ok(rule, 'the project pill\'s name has its rule');
  for (const decl of ['min-width: 0', 'overflow: hidden', 'text-overflow: ellipsis']) assert.ok(rule[1].includes(decl), `${decl} in ${rule[1]}`);
  assert.ok(/\.tl-pill \.nm \{[^}]*white-space: nowrap/.test(CSS), 'on one line');
  // the pill's row: the project's pill can shrink (min-width 0) and the phase pill keeps its own width
  assert.ok(/\.tl-pill \{[^}]*min-width: 0/.test(CSS) && /\.tl-pill\.proj \{[^}]*flex: 1/.test(CSS) && /\.tl-pill\.phase \{[^}]*flex: none/.test(CSS));
  const LONG = 'acme/Personal-Org-Operating-Model';
  const html = toHtml(pageNode(pageModel({ now: NOW, project: LONG, events: [], levels: [], files: {}, sessions: [], runsActive: [],
    read: { ok: NOW, failed: null, failing: false }, waiting: [], projects: [] })));
  assert.ok(html.includes('aria-label="Personal-Org-Operating-Model: switch project"'), 'the accessible name keeps the whole name');
  assert.ok(html.includes('<span class="nm">Personal-Org-Operating-Model</span>'), 'the whole name is in the pill; only the drawing cuts it');
});
