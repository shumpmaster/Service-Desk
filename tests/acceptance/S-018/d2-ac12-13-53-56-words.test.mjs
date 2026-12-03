// AC12 (milestones a piece of work feeds, line 146), AC13 (an event's sheet, line 147), AC53 (the
// card map's words, one name per waiting thing, line 167) and AC56 (no example shipped, no search,
// line 178), through the adapter's "read" and "view" kinds, on real records: cases/d2 and part 1's
// cases/j1. AC53's comparison with J4's own `kind` and `name` needs part 3's J4 output (d2-README open
// point D2-7); here the names each place draws are compared with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, has, flat, plainWords, deskWords, projectAddress, sheetAddress, NR, enc } from './d2-lib.mjs';

const j1 = (id) => part1Cases('j1').find((x) => x.data.case === id).data;

// ---------- AC12 ----------
test('AC12: a piece of work shows the milestones its spec header names (`Spec: S-014` -> specs/S-014.md `milestones: M4`), and "not recorded" where nothing names one', () => {
  const { file, data } = loadD2('S018-D2-milestones');
  const ev = readOf(data);
  const spec = ev.filter((e) => e.kind === 'commit' && String(e.source).includes('c67094e4'));
  const owner = ev.filter((e) => e.kind === 'commit' && String(e.source).includes('1e17757634'));
  assert.equal(spec.length, 1, `${file}: no commit event for c67094e4`);
  assert.deepEqual(spec[0].milestones, ['M4'], `c67094e4 (Spec: S-014): milestones ${JSON.stringify(spec[0].milestones)}`);
  assert.equal(owner.length, 1, `${file}: no commit event for 1e177576`);
  assert.equal(owner[0].milestones, NR, `1e177576 names no spec or plan line: milestones ${JSON.stringify(owner[0].milestones)}`);
  const r = view(data, { address: sheetAddress(spec[0]) });
  assert.ok(/M4/.test(r.text), 'the event\'s sheet does not show M4');
});

// ---------- AC13 ----------
test('AC13: an agent\'s commit\'s sheet lists its records, each opening inside the desk, and its session tag reads Claude with the trailer\'s session', () => {
  const data = j1('S018-J1-commit');
  const ev = readOf(data).filter((e) => e.kind === 'commit');
  const agent = ev.find((e) => String(e.source).includes('f63fee20'));
  assert.ok(agent, 'no event for the agent\'s commit f63fee20');
  const r = view(data, { address: sheetAddress(agent) });
  assert.deepEqual(r.sheet, { kind: 'event', id: agent.id });
  assert.ok(r.records && r.records.length >= 1, 'the sheet lists no records');
  for (const x of r.records) assert.ok(x.opens.startsWith('#/p/') || x.opens.startsWith('https://github.com/'), `record row ${JSON.stringify(x)} opens neither the desk's reader nor GitHub`);
  assert.equal(r.session_tag, 'Claude', 'a commit with an Agent-Session trailer: the tag reads Claude');
  assert.equal(r.session, 'session_012RJPVKAoLga2RkqLYRDcBY', 'the bubble opens the trailer\'s session');
  const own = ev.find((e) => String(e.source).includes('1e177576'));
  const o = view(data, { address: sheetAddress(own) });
  assert.notEqual(o.session_tag, 'Claude', 'the owner\'s commit names no session, so its tag is not Claude');
});

test('AC13: a file record\'s row on its event\'s sheet opens the file in the desk\'s reader (#/p/<repo>/r/<path>), plain title first and the file in grey', () => {
  const data = j1('S018-J1-review-pr');
  const ev = readOf(data).filter((e) => e.kind === 'review' && !String(e.source).startsWith('https://'));
  assert.ok(ev.length >= 1, 'part 1\'s S018-J1-review-pr gave no review event from a file');
  for (const e of ev) {
    const path = String(e.source).slice(0, String(e.source).lastIndexOf('@')).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '');
    const r = view(data, { address: sheetAddress(e) });
    const row = (r.records || []).find((x) => x.file === path);
    assert.ok(row, `${e.id}: no record row whose file is ${path}`);
    assert.equal(row.opens, `${projectAddress(e.project)}/r/${enc(path)}`, `${e.id}: the row opens ${row.opens}`);
    assert.ok(r.codes.includes(path), `${e.id}: the file ${path} is not drawn in grey (a code)`);
  }
});

// ---------- AC53 ----------
const NOT_THESE = [/\bplan review\b/i, /\bDefiner\b/, /\bcheck[- ]author\b/i, /\breadiness reviewer\b/i, /\bgate reviewer\b/i, /\bgate Critic\b/i, /\buser representative\b/i, /\bDefiner pack\b/i];
const places = (data) => {
  const ev = readOf(data);
  return ['#/', '#/needs', '#/bell', '#/more', ...new Set(ev.map((e) => projectAddress(e.project))), ...ev.slice(0, 6).map((e) => sheetAddress(e))];
};
test('AC53: no place calls a role or a spec by another name than the card map\'s (spec review, the spec writer, the test writer, the Critic, the user stand-in…), in its own words (a record\'s own title is shown as it holds it, AC55)', () => {
  const errs = [];
  for (const data of [j1('S018-J1-review-spec'), j1('S018-J1-gate-view'), loadD2('S018-D2-waiting').data, j1('S018-J1-pull-agent')]) {
    for (const address of places(data)) {
      const r = view(data, { address });
      const w = deskWords(r);
      for (const re of NOT_THESE) if (re.test(w)) errs.push(`${data.case} ${address}: ${re} in its plain words: …${w.slice(Math.max(0, w.search(re) - 40), w.search(re) + 60)}…`);
      if (/\bOrchestrator\b/i.test(w)) errs.push(`${data.case} ${address}: "Orchestrator" in its plain words; the card map's name is the scheduler`);
    }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('AC53: the Words sheet says the workers are AI sessions and carries strike, tests, automatic checks, the stop card and who does the work, in the card map\'s order', () => {
  const r = view(loadD2('S018-D2-four-projects').data, { address: '#/words' });
  assert.equal(r.screen, 'words');
  const t = flat(r.text);
  assert.ok(/AI sessions/.test(t), 'the Words sheet does not say the workers are AI sessions');
  let at = -1;
  for (const w of ['Strike', 'Tests', 'Automatic checks', 'Stop card', 'Who does the work']) {
    const i = t.indexOf(w, at + 1);
    assert.ok(i > at, `"${w}" is missing or out of the card map's order`);
    at = i;
  }
  for (const role of ['the Chief of Staff', 'the scheduler', 'the spec writer', 'the test writer', 'the builder', 'the reviewer', 'the Critic', 'Triage', 'the Researcher', 'the Source checker', 'the user stand-in']) {
    assert.ok(t.toLowerCase().includes(role.toLowerCase()), `Who does the work does not name ${role}`);
  }
});

test('AC53: each thing that waits has one kind and one name, the same on home, in Needs you, on its project\'s page and in its own sheet', () => {
  const data = loadD2('S018-D2-waiting').data;
  const ev = readOf(data).filter((e) => e.waits_on_owner);
  assert.ok(ev.length >= 1, 'the reader gives no waiting event for an owner question with no answer');
  const seen = new Map();
  const errs = [];
  for (const address of ['#/', '#/needs', projectAddress(ev[0].project)]) {
    const r = view(data, { address });
    if (!r.waiting.length) errs.push(`${address}: draws nothing waiting`);
    for (const w of r.waiting) {
      const s = JSON.stringify([w.kind, w.name]);
      if (seen.has(w.id) && seen.get(w.id)[1] !== s) errs.push(`${w.id}: ${s} at ${address}, ${seen.get(w.id)[1]} at ${seen.get(w.id)[0]}`);
      if (!seen.has(w.id)) seen.set(w.id, [address, s]);
      const sheet = view(data, { address: `${projectAddress(ev[0].project)}/s/wait/${enc(w.id)}` });
      if (!has(sheet, w.name)) errs.push(`${w.id}: its wait sheet does not carry the name ${JSON.stringify(w.name)}`);
    }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

// ---------- AC56 ----------
// Strings the mockup (docs/design/mockups/timeline-v56-craft.html on Service-Desk main ffbefc49) draws
// from no record, each with its line there.
const EXAMPLES = [
  ['Following the second spec through its reviews', 8971], ['Fixing the spec number, part 1', 11379],
  ['One timeline of everything the AI team does, on your phone.', 8642], ['A widget for your phone’s home screen.', 8642],
  ['The rules and tools every project’s AI team works by.', 9955], ['A lab where the AI team tries out how models are made to work.', 9981],
  ['Where the ideas for new projects, and the facts behind them, are kept.', 9996], ['Mockup only', 3584],
  ['Other kinds of ask', 9309], ['A gate open for your ruling', 11951], ['as of 11:25 am', 9318], ['PR #212', 10412],
  ['139,766', 7894], ['Requirements are an example', 5481], ['An example: no agent records its actions yet.', 4730],
  ['an example', 5387], ['EXAMPLE', 10412],
];
test('AC56: no place drawn from real records shows any of the mockup\'s example strings, and none has a search control', () => {
  const errs = [];
  for (const data of [loadD2('S018-D2-four-projects').data, loadD2('S018-D2-waiting').data, j1('S018-J1-session'), j1('S018-J1-gate-card')]) {
    for (const address of [...places(data), '#/words']) {
      const r = view(data, { address });
      const t = flat(deskWords(r));
      for (const [s, line] of EXAMPLES) if (t.includes(flat(s))) errs.push(`${data.case} ${address}: "${s}" (the mockup's example, line ${line})`);
      if (r.controls.some((c) => /search/i.test(c.label) || c.role === 'search' || c.role === 'searchbox')) errs.push(`${data.case} ${address}: a search control`);
      if (/type=["']?search|role=["']?search/i.test(r.html)) errs.push(`${data.case} ${address}: a search field in the markup`);
      if (/\bsearch\b/i.test(deskWords(r))) errs.push(`${data.case} ${address}: the word "search" on screen (v56 B7: nothing on screen says search)`);
    }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});
