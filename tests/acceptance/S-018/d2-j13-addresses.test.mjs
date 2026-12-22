// join-test: S-018/J13
// J13 — a place on the desk -> its address (specs/S-018.md line 430), with AC48 (line 162) and AC10's
// "kept on the device across a reload and across each read" (line 153). Each form of address is opened, then each awkward case.
// Real-on-real: cases/d2/S018-D2-four-projects.json (the four projects' main head commits) and part 1's
// S018-J1-commit (an agent's commit and the owner's); the addresses are built from the events the
// reader gives for them (J1's `id` and `project`), each percent-encoded as J13 says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, j4Of, waitingWorld, enc, projectAddress, eventAddress, sheetAddress, deskProject } from './d2-lib.mjs';

const four = loadD2('S018-D2-four-projects').data;
const commitCase = part1Cases('j1').find((x) => x.data.case === 'S018-J1-commit').data;

function opens(c, address, want, extra = {}) {
  const r = view(c, { address, ...extra });
  const errs = [];
  if (r.address !== address) errs.push(`opened ${JSON.stringify(r.address)}, not the address asked for`);
  if (r.not_found !== null) errs.push(`says ${JSON.stringify(r.not_found)} for a place that exists`);
  for (const [k, v] of Object.entries(want)) if (JSON.stringify(r[k]) !== JSON.stringify(v)) errs.push(`${k} ${JSON.stringify(r[k])}, not ${JSON.stringify(v)}`);
  assert.deepEqual(errs, [], `${address}:\n  ${errs.join('\n  ')}`);
  return r;
}

test('J13: #/, #/needs, #/bell, #/more and #/words each open their place', () => {
  opens(four, '#/', { screen: 'home', project: null });
  opens(four, '#/needs', { screen: 'needs', project: null });
  opens(four, '#/bell', { screen: 'bell' });
  opens(four, '#/more', { screen: 'more' });
  opens(four, '#/words', { screen: 'words' });
});

test('J13: #/p/<repo> opens each connected project\'s page', () => {
  const projects = [...new Set(readOf(four).map((e) => e.project))];
  assert.equal(projects.length, 4, `the reader gave events for ${projects.length} projects, not the 4 read`);
  for (const p of projects) opens(four, projectAddress(p), { screen: 'project', project: p });
});

test('J13: #/p/<repo>/e/<event id> opens the project\'s page with that event at the pointer (FixedCentre; AC48)', () => {
  for (const e of readOf(commitCase)) {
    opens(commitCase, eventAddress(e), { screen: 'project', project: e.project, centre: e.id });
  }
});

test('J13: #/p/<repo>/s/event/<event id> opens the event\'s sheet on its page', () => {
  for (const e of readOf(commitCase)) {
    opens(commitCase, sheetAddress(e), { screen: 'project', project: e.project, sheet: { kind: 'event', id: e.id } });
  }
});

test('J13: #/p/<repo>/r/<record path> opens the record in the reader', () => {
  const c = loadD2('S018-D2-milestones').data;
  const project = readOf(c)[0].project;
  const address = `${projectAddress(project)}/r/${enc('specs/S-014.md')}`;
  opens(c, address, { screen: 'project', project, reader: 'specs/S-014.md' });
});

test('J13: each place reached is at its own address (an event\'s sheet opened from its page gives the sheet\'s address)', () => {
  const [e] = readOf(commitCase);
  const r = view(commitCase, { address: eventAddress(e), do: [`open ${sheetAddress(e)}`] });
  assert.equal(r.address, sheetAddress(e));
});

test('AC10, AC48: a reload keeps the place', () => {
  const [e] = readOf(commitCase);
  for (const address of ['#/needs', '#/words', eventAddress(e), sheetAddress(e)]) {
    const r = view(commitCase, { address, do: ['reload'] });
    assert.equal(r.address, address, `${address}: a reload moved the owner to ${r.address}`);
    assert.equal(r.not_found, null);
  }
});

test('J13 awkward: a project not connected opens home, with one line saying what could not be found (AC48)', () => {
  const r = view(four, { address: `#/p/${enc('shumpmaster/not-a-connected-project')}` });
  assert.equal(r.screen, 'home');
  assert.ok(r.not_found && !r.not_found.includes('\n'), `not_found ${JSON.stringify(r.not_found)} is not one line`);
});

test('J13 awkward: an event not in the records read opens its project, with one line saying so (AC48)', () => {
  const [e] = readOf(commitCase);
  const gone = `${e.project}/commit/0000000000000000000000000000000000000000`;
  for (const address of [`${projectAddress(e.project)}/e/${enc(gone)}`, `${projectAddress(e.project)}/s/event/${enc(gone)}`]) {
    const r = view(commitCase, { address });
    assert.equal(r.screen, 'project', `${address}: not opened at its project`);
    assert.equal(r.project, e.project);
    assert.ok(r.not_found && !r.not_found.includes('\n'), `${address}: not_found ${JSON.stringify(r.not_found)}`);
  }
});

test('J13 awkward: an address written before an id\'s form changed is treated as not found (an event named by its bare sha)', () => {
  const ev = readOf(commitCase);
  const sha = commitCase.projects[0].commits[0].sha;
  assert.ok(!ev.some((e) => e.id === sha), 'a bare sha is an event id here');
  const r = view(commitCase, { address: `${projectAddress(ev[0].project)}/e/${enc(sha)}` });
  assert.equal(r.screen, 'project');
  assert.ok(r.not_found, 'the old form is opened as found');
});

test('J13 awkward: an address opened on another device opens the place, without the first device\'s last look or typed words', () => {
  const [e] = readOf(commitCase);
  const address = sheetAddress(e);
  const first = view(commitCase, { address, device: { last_look: '2026-01-01T00:00:00Z', typed: { [address]: 'words typed on the first device' } } });
  assert.equal(first.typed, 'words typed on the first device', 'the first device does not keep its typed words at the place (AC10)');
  const other = view(commitCase, { address, device: { last_look: null } });
  assert.equal(first.address, other.address);
  assert.equal(other.last_look, null, 'the other device holds no last look');
  assert.equal(other.bell.dot, false, 'the other device shows the first-open state');
  assert.ok(other.typed === null || other.typed === '', `the other device shows the first device's typed words: ${JSON.stringify(other.typed)}`);
});

test('J13: a waiting step\'s sheets, #/p/<repo>/s/wait/<J4 id> and #/p/<repo>/s/<J4 kind>/<J4 id>, open on its project (the waiting world: Q-033)', () => {
  const w = waitingWorld();
  const j4 = j4Of(w);
  assert.ok(j4.length >= 1, 'J4 lists nothing waiting');
  for (const e of j4) {
    for (const kind of ['wait', e.kind]) {
      opens(w, `${projectAddress(e.project)}/s/${enc(kind)}/${enc(e.id)}`, { screen: 'project', project: e.project, sheet: { kind, id: e.id } });
    }
  }
});

test('AC10: across each read the place and the words typed there are kept (the same records read again)', () => {
  const [e] = readOf(commitCase);
  const address = sheetAddress(e);
  const r = view(commitCase, { address, device: { last_look: null, typed: { [address]: 'half a sentence' } }, do: ['read', 'read'],
    next_reads: [commitCase.projects, commitCase.projects] });
  assert.equal(r.address, address, `a read moved the owner to ${r.address}`);
  assert.equal(r.typed, 'half a sentence', 'a read lost the words typed at the place');
  assert.deepEqual(r.sheet, { kind: 'event', id: e.id }, 'a read closed the open sheet');
});

// C2-Y: every sheet kind J13 lists, opened at its own address and asserted as that place. The ids:
// `about` the project, `sessions` the session id, `milestone` the milestone's model id (d2-README
// open point D2-2); the waiting kinds J4's id; `event` and `handover` J1's.
test('J13: #/p/<repo>/s/about/<repo>, …/s/sessions/<session id>, …/s/milestone/<M id> and …/s/handover/<event id> each open their sheet on the project', () => {
  const levels = loadD2('S018-D2-levels').data;
  const lp = deskProject(levels, levels.projects[0].project);
  opens(levels, `${projectAddress(lp)}/s/about/${enc(lp)}`, { screen: 'project', project: lp, sheet: { kind: 'about', id: lp } });
  for (const m of ['M4', 'M6', 'M7']) opens(levels, `${projectAddress(lp)}/s/milestone/${enc(m)}`, { screen: 'project', project: lp, sheet: { kind: 'milestone', id: m } });
  const b1 = loadD2('S018-D2-session-batch1').data;
  const ev = readOf(b1);
  const s = ev.find((e) => e.kind === 'session start');
  const sid = 'session_01QBwHGKTEFs33uZUc51nZ5x';
  opens(b1, `${projectAddress(s.project)}/s/sessions/${enc(sid)}`, { screen: 'project', project: s.project, sheet: { kind: 'sessions', id: sid } });
  const h = ev.find((e) => e.kind === 'handover');
  opens(b1, sheetAddress(h, 'handover'), { screen: 'project', project: h.project, sheet: { kind: 'handover', id: h.id } });
});

// C2-Y: "a step no longer waiting → its sheet as done (AC24)": part 3's S018-D3-J4-sd-2026-11-17-answered
// (copied unchanged), where the two s012 questions have their answer records on main and left the list.
test('J13 awkward: a step no longer waiting opens its sheet, says it is done or no longer waiting, with its record (AC24; part 3\'s sd-2026-11-17-answered)', () => {
  const { data } = loadD2('from-d3/S018-D3-J4-sd-2026-11-17-answered');
  const gone = data.expect_waiting.filter((x) => x.present === false && x.match.id !== undefined).map((x) => x.match.id); // an entry with no id names no step to open: "Correct the test (Recommended)", decisions/questions/P-005-m7-red-checks.md
  assert.ok(gone.length >= 2, 'the case lists no step that left the waiting list');
  const project = deskProject(data, data.projects[0].project);
  const j4 = j4Of(data);
  const errs = [];
  for (const id of gone) {
    if (j4.some((e) => e.id === id)) errs.push(`J4 still lists ${id}`);
    const address = `${projectAddress(project)}/s/question/${enc(id)}`;
    const r = view(data, { address });
    if (r.address !== address) errs.push(`${address}: opened ${r.address}, not the step's own sheet`);
    if (JSON.stringify(r.sheet) !== JSON.stringify({ kind: 'question', id })) errs.push(`${address}: sheet ${JSON.stringify(r.sheet)}`);
    if (!/\b(done|answered|no longer (waiting|on the list))\b/i.test(r.text)) errs.push(`${address}: does not say the step is done or no longer waiting`);
    const answer = `decisions/questions/${id.replace(/^question:/, '')}.md`;
    if (!(r.text.includes(answer) || r.codes.includes(answer) || (r.records || []).some((x) => x.file === answer))) errs.push(`${address}: does not show its record ${answer}`);
    if (r.waiting.some((x) => x.id === id)) errs.push(`${address}: draws ${id} as waiting`);
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});
