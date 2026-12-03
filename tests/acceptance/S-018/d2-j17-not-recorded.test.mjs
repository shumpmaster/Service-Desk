// join-test: S-018/J17
// J17 — the operating model's new records -> the desk's places (specs/S-018.md line 434), with AC55
// (lines 169-177) and AC52's own words for a missing record (line 166). Real-on-real: the records are
// real (cases/d2 and part 1's cases), and none of them is a batch 1 or batch 2 record, since none exists
// yet; so every place AC55 names must show "not recorded" or the design's own words for it.
// "Present" and "present but unreadable" cannot be written yet: J17 forbids assuming a batch's field
// names before the batch is in force (d2-README open point D2-1); those tests are skipped until then.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, view, has, flat, plainWords, projectAddress, sheetAddress, NR } from './d2-lib.mjs';

const four = loadD2('S018-D2-four-projects').data;
const sessionCase = part1Cases('j16').find((x) => x.data.case === 'S018-J16-start-end').data;
const runCaseData = part1Cases('j1').find((x) => x.data.case === 'S018-J1-check').data;

test('J17, AC55 (plain titles and outcomes, T11): every event\'s plain title and outcome are "not recorded"; its title is the record\'s own subject', () => {
  const errs = [];
  for (const { data } of [...part1Cases('j1'), { data: four }]) {
    for (const e of readOf(data)) {
      if (e.plain_title !== NR) errs.push(`${data.case} ${e.id}: plain_title ${JSON.stringify(e.plain_title)} with no batch 1 record for T11`);
      if (e.outcome !== NR) errs.push(`${data.case} ${e.id}: outcome ${JSON.stringify(e.outcome)} with no batch 1 record for T11`);
    }
  }
  assert.deepEqual(errs, []);
  const [e] = readOf(four);
  const r = view(four, { address: sheetAddress(e) });
  assert.ok(has(r, e.title), `the event's sheet does not show the record's own title ${JSON.stringify(e.title)}`);
  assert.ok(has(r, NR), 'the event\'s sheet does not show its outcome as "not recorded"');
});

test('J17, AC55, AC52 (the plan ahead, T18 and T31; a project\'s line, T12 and T17): each project\'s page shows "No phases yet" and Ahead "No plan on record yet"', () => {
  for (const p of [...new Set(readOf(four).map((e) => e.project))]) {
    const r = view(four, { address: projectAddress(p) });
    assert.ok(has(r, 'No phases yet'), `${p}: the phase pill does not read "No phases yet" (AC55: until the batch 1 record for T18)`);
    assert.ok(has(r, 'No plan on record yet'), `${p}: Ahead does not read "No plan on record yet"`);
    const about = view(four, { address: `${projectAddress(p)}/s/about/${encodeURIComponent(p)}` });
    assert.ok(has(about, NR), `${p}: About this project shows no "not recorded" for its purpose (T12, T17)`);
  }
});

test('J17, AC55 (sessions, S1, T9, S2, S3, T32): a session\'s name, tokens and context read "not recorded"; no handover flag is drawn', () => {
  const project = readOf(sessionCase)[0].project;
  const file = Object.keys(sessionCase.projects[0].files).find((f) => f.startsWith('sessions/'));
  const sid = JSON.parse(sessionCase.projects[0].files[file].split('\n')[0]).session;
  const r = view(sessionCase, { address: `${projectAddress(project)}/s/sessions/${encodeURIComponent(sid)}` });
  assert.equal(r.screen, 'project');
  assert.ok(has(r, NR), 'SessionList shows no "not recorded" for the session\'s name, tokens and context');
  const words = flat(plainWords(r)).replace(/handover needed\s*:?\s*not recorded/ig, '');
  assert.ok(!/handover needed/i.test(words), 'a handover flag is drawn with no batch 1 record for S3 (SessionList\'s Handover needed reads "not recorded")');
});

test('J17, AC55 (a pipeline run\'s session, T3): a run\'s session tag reads Run and its session "not recorded", never a session matched by time', () => {
  const ev = readOf(runCaseData).filter((e) => e.kind === 'check');
  assert.ok(ev.length > 0, 'part 1\'s S018-J1-check gave no check event');
  for (const e of ev) {
    assert.equal(e.session, NR, `${e.id}: session ${JSON.stringify(e.session)} for a run, with no batch 1 record for T3`);
    const r = view(runCaseData, { address: sheetAddress(e) });
    assert.equal(r.session_tag, 'Run', `${e.id}: the tag reads ${r.session_tag}`);
    assert.equal(r.session, NR, `${e.id}: the bubble's session is ${JSON.stringify(r.session)}`);
  }
});

test('J17, AC55 (batch 2, T34): More\'s Usage says "Not recorded yet" for spend', () => {
  const r = view(four, { address: '#/more' });
  assert.ok(has(r, 'Not recorded yet'), 'More does not say "Not recorded yet" for spend and the ceiling');
});

test('J17: a batch record present -> its value; present but unreadable -> "not recorded"', { skip: 'no batch 1 or batch 2 record exists, and J17 forbids assuming its field names before the batch is in force (d2-README open point D2-1); to be written with the batch' }, () => {});
