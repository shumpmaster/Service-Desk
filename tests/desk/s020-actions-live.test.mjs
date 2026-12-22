// J6, AC21, AC13 (S-020) on the real desk: createDesk reads the records, deskWorld makes the page's world, and the sheet is
// drawn from it (live-desk.mjs), so each button here is one the live desk offers. The records are the locked J4 cases' own,
// read only, but where a test says MADE UP. This is what the least records in tests/desk/S-018/action.mjs lean on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { textOf } from '../../src/lib/tl-shell.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { NR, SHEET_WORDS, decodedCard, gateCaseOf, readerAddress } from '../../src/lib/tl-sheets.js';
import { answerButtons } from '../../src/lib/board.js';
import { V25_RULING_NOTE } from '../../src/lib/links.js';
import { place } from '../../src/lib/tl-address.js';
import { pageOf, deskWorld } from '../../src/public/timeline.js';
import { actionOf, nodesOf } from './S-018/action.mjs';
import { createStore } from '../../src/lib/store.js';
import { BLOB_CACHE_KEY } from '../../src/lib/scheduler.js';
import { liveDesk } from './live-desk.mjs';
import { PORTFOLIO } from './helpers.mjs';

const REPO = 'shumpmaster/Service-Desk';
const caseOf = (name) => { const c = JSON.parse(readFileSync(new URL(`../acceptance/S-018/cases/d3-j4/${name}.json`, import.meta.url), 'utf8')); return { now: c.now, files: c.projects[0].files }; };
const at = (tree, k) => nodesOf(tree, (x) => x.attrs['data-k'] === k);
const answers = (tree) => at(tree, 'tl-answer').map((x) => ({ label: textOf(x), href: x.attrs.href }));
const file = (href) => new URL(href).searchParams.get('filename');
const value = (href) => new URL(href).searchParams.get('value');

const REAL = [
  ['S018-D3-J4-sd-2026-11-17', 'question', 'question:P-005-s012-pr-return', { question: 'P-005-s012-pr-return' }, ['A', 'B']],
  ['S018-D3-J4-sd-2026-11-17', 'card', 'P-005-stop-6', { card: 'P-005-stop-6' }, ['re-specify', 'criteria-wrong', 'confirm', 're-scope', 'drop']],
  ['S018-D3-J4-sd-2026-11-17', 'card', 'P-004-dor-fail-1', { card: 'P-004-dor-fail-1' }, ['resubmit', 'stop']],
  ['S018-D3-J4-sd-2026-11-12-failure', 'card', 'P-003-failure-15', { card: 'P-003-failure-15' }, ['retry', 're-specify', 'rebuild', 'drop']],
  ['S018-D3-J4-sd-2026-11-13', 'gate', 'P-005-dor-3', { card: 'P-005-dor-3' }, ['proceed', 'hold', 'recycle', 'kill']],
];
for (const [name, kind, id, target, choices] of REAL) {
  test(`AC21: on the real desk ${id}'s sheet offers each of its choices with the answer filled in, before its project's page is read and after; the adapter names the same page`, async () => {
    const { now, files } = caseOf(name);
    const L = liveDesk({ now, files });
    await L.begin();
    try {
      for (const when of ['before the page is read', 'the page read whole']) {
        if (when !== 'before the page is read') await L.open();
        assert.equal(L.world().pages[REPO].events === null, when === 'before the page is read', when);
        const tree = L.sheet(kind, id);
        assert.deepEqual(nodesOf(tree, (x) => x.attrs['data-choice']).map((x) => x.attrs['data-choice']), choices, when);
        assert.equal(at(tree, 'tl-step-unread').length, 0);
        const got = answers(tree);
        assert.equal(got.length, choices.length, when);
        choices.forEach((c, i) => {
          assert.equal(value(got[i].href).split('\n')[0], `${kind === 'question' ? 'Ruling' : 'Decision'}: ${c}`);
          const button = kind === 'gate' ? c[0].toUpperCase() + c.slice(1) : 'Answer';
          const said = actionOf({ button, project: REPO, now, target: { ...target, choice: c }, files: {} }).opens;
          assert.deepEqual([file(said), value(said).split('\n')[0]], [file(got[i].href), value(got[i].href).split('\n')[0]], 'the adapter, from its least record');
        });
      }
      if (kind === 'question') {
        // the same links Needs you's own buttons carry (board.js answerButtons), and the record opens in the desk's reader
        const rec = L.desk.snapshot('Service-Desk').records.get(`questions/${target.question}.md`);
        assert.deepEqual(answers(L.sheet(kind, id)), answerButtons(L.project, { kind: 'question', question: { name: target.question, title: rec.title, parsed: rec } }, 6000).map((b) => ({ label: b.label, href: b.href })));
        assert.ok(!textOf(L.reader(`questions/${target.question}.md`)).includes(SHEET_WORDS.notRead), 'the reader shows the question');
      }
    } finally { L.desk.stop(); }
  });
}

test('AC21: on the real desk a question with numbered questions, one the desk can\'t split, and one with no OPTIONS each give today\'s one Answer, its text as today\'s (MADE UP questions)', async () => {
  const head = '# Ruling needed: a pick\n\nWHY: made up.\n';
  const files = { 'docs/projects/P-009.md': '# P-009\n', 'questions/P-009-numbered.md': `${head}OPTIONS:\n  1. The first thing?\n  2. The second thing?\nRECOMMENDATION: 1 yes; 2 no\n`,
    'questions/P-009-mixed.md': `${head}OPTIONS:\n  Some words\n  more words\nRECOMMENDATION: none\n`, 'questions/P-009-none.md': `${head}Say what you want.\n` };
  const L = liveDesk({ now: '2026-12-21T15:00:00Z', files });
  await L.begin();
  try {
    for (const name of ['P-009-numbered', 'P-009-mixed', 'P-009-none']) {
      const rec = L.desk.snapshot('Service-Desk').records.get(`questions/${name}.md`);
      const today = answerButtons(L.project, { kind: 'question', question: { name, title: rec.title, parsed: rec } }, 6000);
      assert.equal(today.length, 1);
      const tree = L.sheet('question', `question:${name}`);
      assert.deepEqual(answers(tree), [{ label: today[0].label, href: today[0].href }], name);
      // what it asks is said to be in its record, one tap away
      assert.ok(textOf(tree).includes(SHEET_WORDS.askInRecord[0].trim()), textOf(tree));
      assert.deepEqual(nodesOf(at(tree, 'tl-ask-in-record')[0], (x) => x.tag === 'a').map((x) => x.attrs.href), [readerAddress(REPO, `questions/${name}.md`)]);
    }
  } finally { L.desk.stop(); }
});

test('AC21, AC19: on the real desk a v2.5 project\'s question gives its rulings to copy, one a choice; with no lettered choice, the one ruling to copy today\'s desk gives (MADE UP questions)', async () => {
  const files = { 'questions/Q-101-pick.md': '# Ruling needed: a pick\n\nOPTIONS:\n  A. One\n  B. Two\nRECOMMENDATION: A.\n', 'questions/Q-102-words.md': '# Ruling needed: some words\n\nSay what you want.\n' };
  const L = liveDesk({ now: '2026-12-21T15:00:00Z', files, name: 'Personal-Org-Operating-Model' });
  await L.begin();
  try {
    const copies = (id) => at(L.sheet('question', id), 'tl-copy').map((x) => x.attrs['data-copy']);
    assert.deepEqual(copies('question:Q-101-pick'), ['Ruling: A\n', 'Ruling: B\n']);
    assert.deepEqual(copies('question:Q-102-words'), ['Ruling: \n']);
    assert.ok(textOf(L.sheet('question', 'question:Q-102-words')).includes(V25_RULING_NOTE));
    assert.equal(answers(L.sheet('question', 'question:Q-102-words')).length, 0);
  } finally { L.desk.stop(); }
});

test('AC21, AC55: a step whose record the desk does not hold says so and calls nothing "not recorded"; a question or a card offers no Answer, a gate keeps its four rulings', async () => {
  const drawn = async (name, steps) => {
    const { now, files } = caseOf(name);
    const L = liveDesk({ now, files });
    await L.begin();
    const w = L.world();
    Object.assign(w.pages[REPO], { files: {}, held: {} });
    const out = steps.map(([kind, id]) => L.sheet(kind, id, REPO, w));
    L.desk.stop();
    return out;
  };
  for (const tree of await drawn('S018-D3-J4-sd-2026-11-17', [['question', 'question:P-005-s012-pr-return'], ['card', 'P-005-stop-6']])) {
    assert.ok(textOf(tree).includes(SHEET_WORDS.stepNotRead));
    assert.ok(!textOf(tree).includes(NR), textOf(tree));
    assert.equal(answers(tree).length, 0);
  }
  const [gate] = await drawn('S018-D3-J4-sd-2026-11-13', [['gate', 'P-005-dor-3']]);
  assert.ok(textOf(gate).includes(SHEET_WORDS.gateNotRead));
  assert.ok(!textOf(gate).includes(NR), textOf(gate));
  assert.equal(answers(gate).length, 4);
});

test('AC55, AC57: a waiting gate\'s sheet draws the plain words of the case its card names, before its project\'s page is read and after; the case is one read, once, and opens in the reader; one not read is said to be so (the locked AC57B gate case)', async () => {
  const k = JSON.parse(readFileSync(new URL('../acceptance/S-018/cases/d3-ac57b/S018-D3-AC57B-gate.json', import.meta.url), 'utf8'));
  const base = caseOf(k.records_from);
  const files = Object.fromEntries(Object.entries({ ...base.files, ...(k.overlay.files || k.overlay) }).filter(([, t]) => typeof t === 'string'));
  const casePath = gateCaseOf(files['queue/P-005-dor-3.md']);
  const parts = decodedCard({ id: 'P-005-dor-3', project: REPO, kind: 'gate', name: 'Design gate' }, null, files).parts;
  assert.notEqual(parts.idea, NR);
  const L = liveDesk({ now: base.now, files });
  await L.begin();
  try {
    for (const open of [false, true]) {
      if (open) await L.open();
      const t = textOf(L.sheet('gate', 'P-005-dor-3'));
      for (const x of [parts.idea, parts.established, parts.next, parts.heading]) assert.ok(t.includes(x), `${open}: ${x}`);
      assert.ok(!t.includes('The idea: not recorded') && !t.includes(SHEET_WORDS.gateNotRead));
    }
    assert.ok(!textOf(L.reader(casePath)).includes(SHEET_WORDS.notRead), 'the reader shows the case');
    const sha = L.desk.snapshot('Service-Desk').tree.get(casePath).sha;
    const reads = () => L.calls.filter((c) => (c.body.blobs || []).includes(sha)).length;
    assert.equal(reads(), 1);
    await L.clock.runUntil(L.clock.now() + 11 * 60_000);
    assert.equal(reads(), 1);
    // on main and not read: no "not recorded" of it
    const w = L.world();
    w.pages[REPO].files = {};
    w.pages[REPO].held[casePath] = null;
    const t = textOf(L.sheet('gate', 'P-005-dor-3', REPO, w));
    assert.ok(t.includes(SHEET_WORDS.gateNotRead) && !t.includes(NR), t);
  } finally { L.desk.stop(); }
  // the gate answered: its case is read no more
  const done = liveDesk({ now: base.now, files: Object.fromEntries(Object.entries(files).filter(([p]) => p !== 'queue/P-005-dor-3.md')) });
  await done.begin();
  try {
    const sha = done.desk.snapshot('Service-Desk').tree.get(casePath).sha;
    assert.equal(done.calls.filter((c) => (c.body.blobs || []).includes(sha)).length, 0);
  } finally { done.desk.stop(); }
});

test('S-001 J6, AC55: a device whose kept records hold the gate case as the desk before S-020 parsed it, without its text, drops them and reads the case again: its sheet draws the plain words (the locked AC57B gate case)', async () => {
  const k = JSON.parse(readFileSync(new URL('../acceptance/S-018/cases/d3-ac57b/S018-D3-AC57B-gate.json', import.meta.url), 'utf8'));
  const base = caseOf(k.records_from);
  const files = Object.fromEntries(Object.entries({ ...base.files, ...(k.overlay.files || k.overlay) }).filter(([, t]) => typeof t === 'string'));
  const casePath = gateCaseOf(files['queue/P-005-dor-3.md']);
  const idea = decodedCard({ id: 'P-005-dor-3', project: REPO, kind: 'gate' }, null, files).parts.idea;
  const kept = new Map();
  const storage = { getItem: (q) => (kept.has(q) ? kept.get(q) : null), setItem: (q, v) => kept.set(q, String(v)), removeItem: (q) => kept.delete(q) };
  const visit = async () => {
    const L = liveDesk({ now: base.now, files, store: createStore(storage) });
    await L.begin();
    await L.clock.runUntil(L.clock.now() + 11 * 60_000);
    const sha = L.desk.snapshot('Service-Desk').tree.get(casePath).sha;
    const out = { sha, text: textOf(L.sheet('gate', 'P-005-dor-3')), reads: L.calls.filter((c) => (c.body.blobs || []).includes(sha)).length };
    L.desk.stop();
    return out;
  };
  const { sha } = await visit();
  // the same kept records under the older desk's key, the case as it parsed one
  const was = JSON.parse(kept.get(BLOB_CACHE_KEY));
  delete was[`gate-case:${sha}`].text;
  kept.delete(BLOB_CACHE_KEY);
  kept.set('desk-blobs-v8', JSON.stringify(was));
  const again = await visit();
  assert.ok(again.text.includes(idea) && !again.text.includes(SHEET_WORDS.gateNotRead), again.text.slice(0, 400));
  assert.equal(again.reads, 1);
  assert.ok(!kept.has('desk-blobs-v8'), 'the old records are dropped, not left to fill storage');
  // and kept from then on
  const third = await visit();
  assert.ok(third.text.includes(idea));
  assert.equal(third.reads, 0);
});

test('AC57, PlainTitle: a question that opens with a plain heading is titled by it; its choice is a short heading, then each part once, "(Recommended)" said by the tag alone (MADE UP question in the form filed today)', async () => {
  const files = { 'docs/projects/P-009.md': '# P-009\n', 'questions/P-009-form.md': `# A tab opens nothing: build it now, or hide it?

## In plain words
- The idea: every tab works.
- Outlook: Plan adjusted, Late.

OPTIONS:
  A. Build it now (Recommended) — from home's list — Brings: the tab works. Asks of you: nothing. Costs: one round.
  B. Hide it (hide). Brings: sooner. Costs: a small change. Can't be undone once the work is cut.
RECOMMENDATION: A. It is mostly layout. Sure: medium. Would change it: a missing list.
` };
  const L = liveDesk({ now: '2026-12-21T15:00:00Z', files });
  await L.begin();
  try {
    assert.equal(L.world().home.waiting.find((e) => e.id === 'question:P-009-form').title, 'A tab opens nothing: build it now, or hide it?');
    const tree = L.sheet('question', 'question:P-009-form');
    const li = nodesOf(tree, (x) => x.attrs['data-choice']);
    assert.deepEqual(li.map((x) => textOf(nodesOf(x, (y) => y.tag === 'b')[0])), ['Build it now', 'Hide it (hide).']);
    const lines = (x) => nodesOf(x, (y) => ['cw', 'ln'].includes(y.attrs.class)).map(textOf);
    assert.deepEqual(lines(li[0]), ['from home\'s list', 'Brings: the tab works.', 'Asks of you: nothing.', 'Costs: one round.']);
    assert.deepEqual(lines(li[1]), ['Brings: sooner.', `Asks of you: ${NR}`, 'Costs: a small change.', 'Can\'t be undone once the work is cut.']);
    assert.ok(!textOf(tree).includes('(Recommended)'));
  } finally { L.desk.stop(); }
});

test('AC57: a failure card\'s retry and rebuild read as actions, the key beneath, the record\'s own words after', async () => {
  const { now, files } = caseOf('S018-D3-J4-sd-2026-11-12-failure');
  const L = liveDesk({ now, files });
  await L.begin();
  try {
    const li = nodesOf(L.sheet('card', 'P-003-failure-15'), (x) => x.attrs['data-choice']);
    const by = (k) => li.find((x) => x.attrs['data-choice'] === k);
    for (const [k, w, own] of [['retry', 'Try again from where the work stopped', 'back to'], ['rebuild', 'Send it back to be built again', 'back to the Builder']]) {
      assert.equal(textOf(nodesOf(by(k), (y) => y.tag === 'b')[0]), w);
      assert.ok(textOf(nodesOf(by(k), (y) => y.attrs.class === 'cw')[0]).startsWith(own));
    }
  } finally { L.desk.stop(); }
});

test('AC21, S-020:409: a card and a question waiting in the portfolio get their answer buttons from what the desk read of it (MADE UP portfolio, holding real records)', async () => {
  const { now, files } = caseOf('S018-D3-J4-sd-2026-11-17');
  const pf = { 'ideas/README.md': '# Ideas\n', 'queue/Q-026-stop-1.md': files['queue/P-005-stop-6.md'], 'questions/P-009-pick.md': files['questions/P-005-s012-pr-return.md'] };
  const L = liveDesk({ now, files, portfolio: pf });
  await L.begin();
  try {
    // the live desk reads no history of the portfolio's files, so no step there has a due time and none is listed yet
    // (S-023 AC1): the commit that added them is handed in here; the records are the desk's own read
    const h = { oldestSha: 'c'.repeat(40), oldest: '2026-11-16T12:00:00Z', newest: '2026-11-16T12:00:00Z' };
    const real = L.desk.portfolio;
    L.desk.portfolio = () => ({ ...real(), history: new Map(Object.keys(pf).map((p) => [p, h])) });
    const w = deskWorld([], L.desk, L.clock.now());
    const listed = w.home.waiting.filter((e) => e.project === PORTFOLIO.repo);
    assert.deepEqual(listed.map((e) => e.id).sort(), ['Q-026-stop-1', 'question:P-009-pick']);
    // each by its own record's title, never its file's code
    assert.deepEqual(Object.fromEntries(listed.map((e) => [e.id, e.title])), { 'Q-026-stop-1': 'The work reached the stop rule. What happens next?',
      'question:P-009-pick': 'whether a pull request that goes back to draft and returns is one wait or two' });
    const card = answers(L.sheet('card', 'Q-026-stop-1', PORTFOLIO.repo, w));
    assert.deepEqual(card.map((a) => value(a.href).split('\n')[0]), ['re-specify', 'criteria-wrong', 'confirm', 're-scope', 'drop'].map((x) => `Decision: ${x}`));
    assert.ok(card.every((a) => a.href.startsWith(`https://github.com/${PORTFOLIO.repo}/new/main?`) && file(a.href) === 'decisions/Q-026/stop-1.md'));
    const q = answers(L.sheet('question', 'question:P-009-pick', PORTFOLIO.repo, w));
    assert.deepEqual(q.map((a) => a.label), ['Answer A ↗', 'Answer B ↗']);
    // each file's text is read once: another read of the portfolio asks for none again
    const blobs = () => L.calls.filter((c) => c.path === '/api/blobs' && c.body.target === 'portfolio').length;
    const n = blobs();
    await L.clock.runUntil(L.clock.now() + 11 * 60_000);
    assert.equal(blobs(), n);
  } finally { L.desk.stop(); }
});

// ---------- the other least records of action.mjs ----------
test('AC21 (AheadSheets): on the real desk, over a real plan, Ahead draws Record the order and the ask, and both say what the adapter says', async () => {
  const { now, files } = caseOf('S018-D3-J4-sd-main');
  const L = liveDesk({ now, files });
  await L.begin();
  await L.open();
  try {
    const w = L.world();
    const tree = pageNode(pageOf(place('project', { project: REPO }), w, homeModel(w.home), null));
    const said = (sheet) => { const x = nodesOf(nodesOf(tree, (y) => y.attrs['data-ahsheet'] === sheet), (y) => y.attrs['data-ahsaid'])[0]; return [x.attrs['data-ahcant'], x.attrs['data-ahkept']].filter(Boolean).join(' '); };
    assert.equal(actionOf({ button: 'Record the order', project: REPO, now, target: { order: ['M7', 'M8'] } }).says, said('order'));
    assert.equal(actionOf({ button: 'Ask for something to become a milestone', project: REPO, now, target: { words: 'x' } }).says, said('ask'));
  } finally { L.desk.stop(); }
});

test('AC13: on the real desk a session\'s commit offers Open in Claude; a headless run\'s commit has the tag Run, opening that run\'s page, its session still "not recorded" (MADE UP commits)', async () => {
  const files = { 'docs/projects/P-009.md': '# P-009\n' };
  const drawn = async (message) => {
    const L = liveDesk({ now: '2026-12-21T15:00:00Z', files, message });
    await L.begin();
    await L.open();
    const e = L.world().pages[REPO].events.find((x) => x.kind === 'commit' && x.title === 'A step');
    const tree = L.sheet('event', e.id);
    L.desk.stop();
    return { e, tree, link: at(tree, 'tl-session-link')[0] };
  };
  const s = await drawn('A step\n\nAgent-Session: session_X/builder-1');
  assert.equal(nodesOf(s.link, (x) => x.tag === 'a')[0].attrs.href, 'https://claude.ai/code/session_X');
  const r = await drawn('A step\n\nAgent-Session: gha-43445775558-1');
  const page = `https://github.com/${REPO}/actions/runs/43445775558`;
  assert.equal(r.e.session, NR);
  assert.deepEqual(r.e.links, [page]);
  assert.match(textOf(r.link), /^Run The session that started it: not recorded\./);
  assert.deepEqual(nodesOf(r.link, (x) => x.tag === 'a').map((x) => [textOf(x), x.attrs.href]), [['Open the run', page]]);
  assert.ok(!textOf(r.tree).includes(SHEET_WORDS.openClaude));
  // the owner's own commit names no session and no run
  const o = await drawn('A step');
  assert.deepEqual([o.link, o.e.links], [undefined, []]);
});

test('AC21, AC16: on the real desk a project whose reads fail draws Try again, for that project', async () => {
  let down = false;
  const { now, files } = caseOf('S018-D3-J4-sd-2026-11-17');
  const L = liveDesk({ now, files, fail: () => down });
  await L.begin();
  down = true;
  try {
    await L.clock.runUntil(L.clock.now() + 10 * 60_000);
    const w = L.world();
    const again = nodesOf(homeNode(homeModel(w.home)), (x) => x.attrs['data-again']);
    assert.deepEqual(again.map((x) => x.attrs['data-again']), [REPO]);
    assert.deepEqual(actionOf({ button: textOf(again[0]).trim(), project: REPO, now, target: { project: REPO } }).reads, [REPO]);
    // the waiting steps stay as last read, their choices with them
    assert.equal(answers(L.sheet('question', 'question:P-005-s012-pr-return', REPO, w)).length, 2);
  } finally { L.desk.stop(); }
});
