// join-test: S-018/J13
// J13 — a place on the desk -> its address (specs/S-018.md line 430), with AC48 (line 162) and AC10's
// "kept across a reload" (line 144). Each form of address is opened, then each awkward case.
// Real-on-real: cases/d2/S018-D2-four-projects.json (the four projects' main head commits) and part 1's
// S018-J1-commit (an agent's commit and the owner's); the addresses are built from the events the
// reader gives for them (J1's `id` and `project`), each percent-encoded as J13 says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, enc, projectAddress, eventAddress, sheetAddress } from './d2-lib.mjs';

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

test('J13 awkward: an address opened on another device opens the place, without the first device\'s last look', () => {
  const [e] = readOf(commitCase);
  const first = view(commitCase, { address: eventAddress(e), device: { last_look: '2026-01-01T00:00:00Z' } });
  const other = view(commitCase, { address: eventAddress(e), device: { last_look: null } });
  assert.equal(first.address, other.address);
  assert.equal(other.last_look, null, 'the other device holds no last look');
  assert.equal(other.bell.dot, false, 'the other device shows the first-open state');
});
