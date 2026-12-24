// S-020 locked check. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft
// 4) before any work exists. Stdlib only. It supersedes, for S-020, the tests of
// tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-020.md:774, :783): AC12, AC13, AC53 and AC56, the address only (:774; :116-127 reads :114's `places`); and in AC53's test (:155-195)
// the lines :783 changes: :190, the Words sheet checked for the six kinds S-018 named only, and :193, the sample of each
// waiting kind adding the three S-019 adds; :153-154, the cases it reads, add S-019's J4 cases that hold them (README,
// open point S19-4). Below the copy, S-019's own AC53 check of the three names on J4, the core Waiting screen and the
// timeline's screens (:783; AC53, specs/S-020.md:450).
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s020-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-020's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs ----
// AC12 (milestones a piece of work feeds, line 155), AC13 (an event's sheet, line 156), AC53 (the
// card map's words, one name per waiting thing, line 167) and AC56 (no example shipped, no search,
// line 178), through the adapter's "read" and "view" kinds and part 3's "waiting-list" kind (J4's own
// entries), on real records: cases/d2, cases/d2/from-d3 (part 3's J4 cases, byte for byte as at 918fa757) and part
// 1's cases/j1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, j4Of, waitingWorld, has, flat, plainWords, deskWords, projectAddress, sheetAddress, NR, enc } from './d2-lib.mjs';

const j1 = (id) => part1Cases('j1').find((x) => x.data.case === id).data;

// ---------- AC12 ----------
// Its two places: the milestone's row (LevelRails: the milestone's own id after its name, in grey; the
// row's `code`) above the piece's events, and the "Holds up …" line of a waiting row on home and in
// Needs you (the `holds_up` words of each `waiting` entry).

test('AC12: on home and in Needs you, a waiting row\'s line on what it holds up names its milestones ("Holds up 3 milestones (M6, M7, M8)"), a gate\'s its phase, and one that holds up nothing on record has no such line (part 3\'s S018-D3-J4-sd-2026-11-17 and -11-13)', () => {
  const errs = [];
  const { data: d17 } = loadD2('from-d3/S018-D3-J4-sd-2026-11-17');
  const THREE = d17.holds_up_three;
  let j4;
  for (const data of [d17, loadD2('from-d3/S018-D3-J4-sd-2026-11-13').data]) {
  j4 = j4Of(data);
  if (data === d17 && !j4.some((e) => e.id === 'P-005-stop-6')) errs.push('J4 does not list P-005-stop-6 at 17 November, 06:00 UTC');
  for (const address of ['#/t/', '#/t/needs']) {
    const r = view(data, { address });
    for (const e of j4) {
      const w = r.waiting.find((x) => x.id === e.id);
      if (!w) { errs.push(`${address}: ${e.id} is not drawn`); continue; }
      if (typeof w.holds_up !== 'string') { if (e.id === THREE.id || (e.holds_up !== NR && (e.holds_up.phase || (e.holds_up.milestones || []).length))) errs.push(`${address}: ${e.id} has no line on what it holds up`); continue; }
      const ms = e.holds_up !== NR && Array.isArray(e.holds_up.milestones) ? e.holds_up.milestones : null;
      const phase = e.holds_up !== NR && e.holds_up.phase ? e.holds_up.phase : null;
      if (e.id === THREE.id) {
        // the case's own record (its card's Milestone line and P-005's plan): M6, M7, M8, whatever J4 gives
        const want = `Holds up ${THREE.milestones.length} milestones (${THREE.milestones.join(', ')})`;
        if (!flat(w.holds_up).includes(want)) errs.push(`${address}: ${e.id}: ${JSON.stringify(w.holds_up)} does not read "${want}" (the card's own Milestone line)`);
        if (ms && JSON.stringify([...ms].sort()) !== JSON.stringify([...THREE.milestones].sort())) errs.push(`J4 gives ${e.id} the milestones ${JSON.stringify(ms)}, not ${JSON.stringify(THREE.milestones)}`);
        continue;
      }
      if (phase && !(ms && ms.length)) {
        // a gate holds up its phase (J4): its line names that phase, never "not recorded"
        if (!flat(w.holds_up).includes(phase) || flat(w.holds_up).includes(NR)) errs.push(`${address}: ${e.id} holds up the phase ${phase} in J4, yet its line reads ${JSON.stringify(w.holds_up)}`);
        continue;
      }
      if (ms && ms.length) {
        const want = `Holds up ${ms.length} milestone${ms.length === 1 ? '' : 's'} (${ms.join(', ')})`;
        if (!flat(w.holds_up).includes(want)) errs.push(`${address}: ${e.id}: ${JSON.stringify(w.holds_up)} does not read "${want}"`);
      } else errs.push(`${address}: ${e.id} names no milestone in J4 (${JSON.stringify(e.holds_up)}), yet it has a line on what it holds up: ${JSON.stringify(w.holds_up)}`);
    }
  }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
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
  for (const x of r.records) assert.ok(x.opens.startsWith('#/t/p/') || x.opens.startsWith('https://github.com/'), `record row ${JSON.stringify(x)} opens neither the desk's reader nor GitHub`);
  assert.equal(r.session_tag, 'Claude', 'a commit with an Agent-Session trailer: the tag reads Claude');
  assert.equal(r.session, 'session_012RJPVKAoLga2RkqLYRDcBY', 'the bubble opens the trailer\'s session');
  const own = ev.find((e) => String(e.source).includes('1e177576'));
  const o = view(data, { address: sheetAddress(own) });
  assert.notEqual(o.session_tag, 'Claude', 'the owner\'s commit names no session, so its tag is not Claude');
});

test('AC13: a file record\'s row on its event\'s sheet opens the file in the desk\'s reader (#/t/p/<repo>/r/<path>), plain title first and the file in grey', () => {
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
  return ['#/t/', '#/t/needs', '#/t/bell', '#/t/more', ...new Set(ev.map((e) => projectAddress(e.project))), ...ev.slice(0, 6).map((e) => sheetAddress(e))];
};
test('AC53: no place calls a role or a spec by another name than the card map\'s (spec review, the spec writer, the test writer, the Critic, the user stand-in…), in its own words (a record\'s own title is shown as it holds it, AC55)', () => {
  const errs = [];
  for (const data of [j1('S018-J1-review-spec'), j1('S018-J1-gate-view'), waitingWorld(), j1('S018-J1-pull-agent')]) {
    for (const address of places(data)) {
      const r = view(data, { address });
      const w = deskWords(r);
      for (const re of NOT_THESE) if (re.test(w)) errs.push(`${data.case} ${address}: ${re} in its plain words: …${w.slice(Math.max(0, w.search(re) - 40), w.search(re) + 60)}…`);
      if (/\bOrchestrator\b/i.test(/words$/.test(address) ? w.replace(/\bScheduler \(the Orchestrator\)/g, '') : w)) errs.push(`${data.case} ${address}: "Orchestrator" in its plain words; the card map's name is the scheduler`);
    }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

test('AC53: the Words sheet says the workers are AI sessions and carries strike, tests, automatic checks, the stop card and who does the work, in the card map\'s order', () => {
  const r = view(loadD2('S018-D2-four-projects').data, { address: '#/t/words' });
  assert.equal(r.screen, 'words');
  const t = flat(r.text);
  assert.ok(/The workers are AI/.test(t) && /an AI assistant \(a Claude session\)/.test(t), 'the Words sheet does not say the workers are AI, each a Claude session (v56: "The workers are AI", "an AI assistant (a Claude session)")'); // L-0100, "Design stands, fix test (Recommended)": AC53's card map's order and words are v56's (timeline-v56-craft.html:8664-8693, :12019-12048)
  let at = -1;
  for (const w of ['Who does the work', 'Stop card', 'Strike', 'Tests', 'Automatic checks']) {
    const i = t.indexOf(w, at + 1);
    assert.ok(i > at, `"${w}" is missing or out of v56's order (Who does the work, then Words: Stop card, Strike, Tests, Automatic checks)`);
    at = i;
  }
  for (const role of ['the Chief of Staff', 'the scheduler', 'the spec writer', 'the test writer', 'the builder', 'the reviewer', 'the Critic', 'Triage', 'the Researcher', 'the Source checker', 'the user stand-in']) {
    assert.ok(t.toLowerCase().includes(role.replace(/^the /i, '').toLowerCase()), `Who does the work does not name ${role} (as v56's entry writes it, with or without a leading "the")`); // L-0100: v56's names ("Chief of Staff", "Scheduler (the Orchestrator)", "Researcher", "Source checker", "User stand-in")
  }
});

// One sample of each waiting kind J4 lists (spec line 167; J4 line 421), from part 3's real cases:
// gate and readiness cards and questions (13 Nov), a stop card (17 Nov), a failure card (12 Nov), the
// pull requests open on 3 December, two deploys awaiting review (altered there, open point d3-6), and a
// question with no answer in Personal-Org-Operating-Model; and a handover (C2-R): S018-D2-session-batch1's
// session ended with work open (its end line's handover_required, with a reason, and its handover
// written: the batch 1 record for S3), and no later session names that handover as where it started
// (the batch 1 record for T32), so by AC59 (spec line 193) J4 lists it, kind `handover`, named "Start
// the next session". A pull request's sample waits on part 3's open point d3-7 (d2-README D2-7).
const J4_CASES = ['from-d3/S018-D3-J4-sd-2026-11-13', 'from-d3/S018-D3-J4-sd-2026-11-17', 'from-d3/S018-D3-J4-sd-2026-11-12-failure', 'from-d3/S018-D3-J4-sd-main-pulls',
  'from-d3/S018-D3-J4-deploy-waiting', 'from-d3/S018-D3-J4-po-q033-open', 'S018-D2-session-batch1',
  '../../../S-020/cases/j4/S020-J4-sd-hold-open', '../../../S-020/cases/j4/S020-J4-sd-merge-by-hand', '../../../S-020/cases/j4/S020-J4-sd-merge-conflict', '../../../S-020/cases/j4/S020-J4-sd-missing-card'];
test('AC53: each thing that waits has one kind and one name, J4\'s own, on home, in Needs you, on its project\'s page, in the bell\'s sheet, on its wait sheet and its own sheet, and in the Words sheet', () => {
  const errs = [];
  const kinds = new Set();
  for (const name of J4_CASES) {
    const { data } = loadD2(name);
    const j4 = j4Of(data);
    for (const e of j4) kinds.add(e.kind);
    if (name === 'S018-D2-session-batch1') {
      const h = j4.filter((e) => e.kind === 'handover');
      if (h.length !== 1) errs.push(`${name}: J4 lists ${h.length} handover entries, not the one AC59 (line 193) gives for docs/handoff/2026-12-03-chief-of-staff-p005-35.md`);
      else if (h[0].name !== 'Start the next session') errs.push(`${name}: J4 names the handover ${JSON.stringify(h[0].name)}, not "Start the next session" (AC59)`);
    }
    const words = flat(view(data, { address: '#/t/words' }).text);
    const drawn = {};
    for (const p of [...new Set(j4.map((e) => e.project))]) drawn[projectAddress(p)] = view(data, { address: projectAddress(p) });
    drawn['#/t/'] = view(data, { address: '#/t/' });
    drawn['#/t/needs'] = view(data, { address: '#/t/needs' });
    const bell = view(data, { address: '#/t/bell', device: { last_look: '2000-01-01T00:00:00Z' } });
    for (const e of j4) {
      const want = JSON.stringify([e.kind, e.name]);
      for (const [address, r] of Object.entries(drawn)) {
        if (address.startsWith('#/t/p/') && address !== projectAddress(e.project)) continue;
        const w = r.waiting.filter((x) => x.id === e.id);
        if (w.length !== 1) { errs.push(`${name} ${address}: ${e.id} drawn ${w.length} times, not once`); continue; }
        const got = JSON.stringify([w[0].kind, w[0].name]);
        if (got !== want) errs.push(`${name} ${address}: ${e.id} drawn as ${got}; J4 gives ${want}`);
      }
      for (const w of bell.waiting.filter((x) => x.id === e.id)) {
        if (JSON.stringify([w.kind, w.name]) !== want) errs.push(`${name} #/t/bell: ${e.id} drawn as ${JSON.stringify([w.kind, w.name])}; J4 gives ${want}`);
      }
      for (const kind of ['wait', e.kind]) {
        const sheet = view(data, { address: `${projectAddress(e.project)}/s/${enc(kind)}/${enc(e.id)}` });
        if (sheet.not_found) errs.push(`${name}: ${e.id}'s ${kind} sheet is not found`);
        else if (!has(sheet, e.name)) errs.push(`${name}: ${e.id}'s ${kind} sheet does not carry its name ${JSON.stringify(e.name)}`);
      }
      if (!['hold', 'merge', 'missing card'].includes(e.kind) && !['question/Question', 'gate/Design gate', 'card/Failure card', 'deploy/Deploy'].includes(`${e.kind}/${e.name}`) && !words.includes(flat(e.name))) errs.push(`${name}: the Words sheet has no entry for ${JSON.stringify(e.name)}`); // v56's frozen list has no entry for these four (Glossary/README.md; timeline-v56-craft.html:8664-8693, :12019-12048): "Design stands, fix test (Recommended)", decisions/questions/P-005-m7-red-checks.md
    }
  }
  for (const k of ['card', 'question', 'gate', 'deploy', 'handover', 'hold', 'merge', 'missing card']) if (!kinds.has(k)) errs.push(`no sample of the waiting kind ${k} was listed by J4 on these records`);
  assert.deepEqual(errs, [], errs.slice(0, 40).join('\n'));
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
  ['EXAMPLE', 10412], ['Fixing the plan numbering, part 1', 8969],
  ['Every merge as a phone alert, or only what needs you?', 10400], ['Merge the session names into the operating model?', 10406],
  ['Put the desk’s new version live?', 10413], ['Model-Lab’s Chief of Staff needs a fresh session', 10418],
  ['The timeline’s spec, frozen', 10436], ['What needs you comes first, one tap from done (M8).', 10405],
  ['Built, checked and reviewed; one check is still running.', 10412],
];
// The list is a sample of the strings the mockup marks or draws as examples (d2-README open point D2-13:
// the mockup carries no machine-readable mark on all of them); the lower-case "an example" is left out,
// since real records hold it (part 1's cases/j1/S018-J1-ledger-rulings.json).
test('AC56: no place drawn from real records shows any of the mockup\'s example strings, and none has a search control', () => {
  const errs = [];
  for (const data of [loadD2('S018-D2-four-projects').data, waitingWorld(), loadD2('from-d3/S018-D3-J4-sd-2026-11-17').data, j1('S018-J1-session'), j1('S018-J1-gate-card')]) {
    for (const address of [...places(data), '#/t/words']) {
      const r = view(data, { address });
      const t = flat(deskWords(r));
      for (const [s, line] of EXAMPLES) if (t.includes(flat(s))) errs.push(`${data.case} ${address}: "${s}" (the mockup's example, line ${line})`);
      if (r.controls.some((c) => /\bsearch\b/i.test(c.label) || c.role === 'search' || c.role === 'searchbox')) errs.push(`${data.case} ${address}: a search control`);
      if (/type=["']?search|role=["']?search/i.test(r.html)) errs.push(`${data.case} ${address}: a search field in the markup`);
      if (/\bsearch\b/i.test(deskWords(r))) errs.push(`${data.case} ${address}: the word "search" on screen (v56 B7: nothing on screen says search)`);
    }
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});
// ---- S-020's own checks (specs/S-020.md:783; AC53, :450) ----
// "the three new kinds' names stay outside the Words sheet until the M9 and M10 spec, so :190 checks the six kinds
// S-018 named, and :193's sample of each waiting kind adds the three, whose names are checked the same on J4, the
// core Waiting screen and the timeline's screens that draw them (AC53)". The timeline's screens are held by AC53's
// test above (the S-019 cases added to its list); this holds J4 against the core Waiting screen, on S-019's cases.
import { loadCases20 } from './s020-lib.mjs';
test('AC53: a hold card, a merge card and a card that went missing each have one kind and one name, J4\'s, on the core Waiting screen too', () => {
  const errs = [];
  const seen = new Set();
  for (const { file, data } of loadCases20('j4')) {
    const r = j4Run(data);
    const core = (r.views && r.views.core && r.views.core.Waiting) || null;
    if (!Array.isArray(core)) { errs.push(`${file}: result.views.core.Waiting is missing (README.md, S-020's additions)`); continue; }
    for (const e of r.waiting.filter((x) => ['hold', 'merge', 'missing card'].includes(x.kind))) {
      seen.add(e.kind);
      const rows = core.filter((x) => x.id === e.id);
      if (rows.length !== 1) errs.push(`${file}: the core Waiting screen draws ${e.id} ${rows.length} times, not once`);
      else if (JSON.stringify([rows[0].kind, rows[0].name]) !== JSON.stringify([e.kind, e.name])) errs.push(`${file}: the core Waiting screen draws ${e.id} as ${JSON.stringify([rows[0].kind, rows[0].name])}; J4 gives ${JSON.stringify([e.kind, e.name])}`);
    }
  }
  for (const k of ['hold', 'merge', 'missing card']) if (!seen.has(k)) errs.push(`no S-019 case's list holds a ${k}`);
  assert.deepEqual(errs, [], errs.join('\n'));
});
import { runD3 as j4Run } from './d3-lib.mjs';
