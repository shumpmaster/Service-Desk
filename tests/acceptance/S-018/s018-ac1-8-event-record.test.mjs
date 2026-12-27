// AC1 to AC8 — the event record (specs/S-018.md lines 141-149; D1; M6, M7), on the code.
// Run on every "read" case of part 1 (cases/j1, cases/j2, cases/j16, cases/ac8: real records, each
// naming its source). What a screen draws (icons, StatusMark's tags, PlainTitle's clock, RolledUp,
// the key, RecordReader) is judged by the Design reviewer and the Reviewer from
// checks/S-018/review-rubric.md (R1 to R8), not here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, readEvents, expectErrors, sourceOk, sourcePath, commitIn, NR, ELEVEN, KINDS, STATES, KEPT, isOwner } from './s018-lib.mjs';

const all = ['j1', 'j2', 'j16', 'ac8'].flatMap((s) => loadCases(s));
const byId = new Map(all.map((c) => [c.data.case, c.data]));
const eventsOf = (c) => readEvents(c);
function each(fn) {
  const errs = [];
  for (const { file, data } of all) {
    const ev = eventsOf(data);
    for (const e of ev) { const m = fn(e, data, ev); if (m) errs.push(`${file} ${e.id}: ${m}`); }
  }
  return errs;
}

// AC1 (line 142): every field comes from a record, the event names that record, and a field no record
// holds reads "not recorded", never a guess.
test('AC1: each event names a record of its read (a GitHub URL of its project, or a path@sha of a file it was handed)', () => {
  const errs = each((e, c) => {
    if (!sourceOk(e.source)) return `source ${JSON.stringify(e.source)} is neither a GitHub URL nor path@sha`;
    const proj = c.projects.find((p) => p.project === e.project || p.project.endsWith('/' + e.project) || e.project.endsWith('/' + p.project.split('/').pop()));
    if (!proj) return `project ${JSON.stringify(e.project)} is none of the case's (${c.projects.map((p) => p.project)})`;
    const sp = sourcePath(e.source);
    if (sp !== null && !(sp in proj.files)) return `source ${e.source} names a path the read did not get`;
    if (sp === null && !e.source.toLowerCase().includes(proj.project.split('/').pop().toLowerCase())) return `source ${e.source} is not a URL in ${proj.project}`;
    return null;
  });
  assert.deepEqual(errs, []);
});

// The batch 1 record for T11 (spec line 170; J1 line 266), as Service-Desk's AGENTS.md §4 defines it
// ("Titles, outcomes and purposes", model 3.8 batch 1, ledger L-0164), read as the owner ruled for both
// parts (decisions/questions/P-005-s018-checks-stop.md; brief 1h; README open point 17):
// - a commit whose last paragraph carries both `Agent-Session:` and `Outcome:`: its subject as
//   `plain_title`, its `Outcome:` sentence as `outcome`;
// - a pull request whose body carries its own `## Purpose` section: its title as `plain_title`, and as
//   `outcome` the first sentence after anything that failed or was skipped in its "What this means for
//   you" paragraph (here: one of that paragraph's sentences; each case names the sentence);
// - a verdict file whose line after its `Verdict:` line is `Outcome: …`: that sentence as its review
//   event's `outcome`, `plain_title` "not recorded";
// - anything else: both "not recorded". Required, not only allowed.
// The form counts only on a record made after the desk took it: in Service-Desk, ledger entry L-0062,
// written at 6fa6c955 (2026-12-01T02:20:43Z) in pull request #490 and brought to main by d4b8f1bd. No other
// project has taken it, so its records hold none. A commit is matched by a sha of 7 characters or more.
const TOOK = { 'Service-Desk': Date.parse('2026-12-01T02:20:43Z') };
const repoOf = (project) => String(project).split('/').pop();
const sameProject = (p, e) => repoOf(p.project) === repoOf(e.project);
const madeAfter = (c, project, when) => TOOK[repoOf(project)] !== undefined && Number.isFinite(Date.parse(when)) && Date.parse(when) >= TOOK[repoOf(project)];
function lastParagraph(msg) {
  const parts = String(msg).replace(/\s+$/, '').split(/\n[ \t]*\n/);
  return parts[parts.length - 1];
}
function t11OfCommit(c) {
  const msg = c && c.commit && c.commit.message;
  if (typeof msg !== 'string') return null;
  const last = lastParagraph(msg);
  if (!/^Agent-Session:/m.test(last)) return null;
  const o = /^Outcome:[ \t]*(.+?)\s*$/m.exec(last);
  if (!o) return null;
  return { plain_title: msg.split('\n')[0].trim(), outcome: o[1] };
}
function commitOfEvent(e, c) {
  for (const h of `${e.source} ${e.id}`.match(/\b[0-9a-f]{7,40}\b/g) || []) {
    const k = commitIn(c, h);
    if (k) return k;
  }
  return null;
}
const sentences = (t) => String(t).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z"“(])/).map((x) => x.trim()).filter(Boolean);
// What T11's record gives this event: { plain_title, outcome } with `outcome` either a value or
// { oneOf: [sentences] } (a pull request's), or null where the event's record holds none.
function t11Of(e, c) {
  if (e.kind === 'commit') {
    const k = commitOfEvent(e, c);
    const t = t11OfCommit(k);
    return t && madeAfter(c, e.project, k.commit.committer && k.commit.committer.date) ? t : null;
  }
  if (e.kind === 'pull request') {
    const n = (/\/pull\/(\d+)/.exec(`${e.source} ${e.id}`) || [])[1];
    const pr = n && c.projects.filter((p) => sameProject(p, e)).flatMap((p) => p.pulls || []).find((x) => String(x.number) === n);
    const body = pr ? String(pr.body || '').replace(/\r\n?/g, '\n') : '';
    if (!pr || !/^## Purpose[ \t]*$/m.test(body) || !madeAfter(c, e.project, pr.created_at)) return null;
    const m = /^## What this means for you[ \t]*\n+([\s\S]*?)(?:\n[ \t]*\n|$)/m.exec(body);
    return { plain_title: pr.title, outcome: { oneOf: m ? sentences(m[1]) : [] } };
  }
  const sp = sourcePath(e.source); if (e.kind === 'merge') return t11OfMerge(e, c); // S-036 AC3: at the end of this file
  if (e.kind === 'review' && sp) {
    const proj = c.projects.find((p) => sameProject(p, e) && typeof p.files[sp] === 'string');
    if (!proj) return null;
    const L = proj.files[sp].replace(/^\uFEFF/, '').split('\n');
    const i = L.findIndex((l) => /^[\s\u200B-\u200F\uFEFF]*Verdict:/.test(l));
    const o = i >= 0 && /^Outcome:[ \t]*(.+?)\s*$/.exec(L.slice(i + 1).find((l) => l.trim()) || ''); // S-036 AC3: after blank lines too
    if (!o) return null;
    // Made when its adding commit was made (the earliest commit of the case that adds the file).
    const adds = (proj.commits || []).filter((k) => (k.files || []).some((f) => f.filename === sp && f.status === 'added'))
      .map((k) => k.commit.committer.date).sort((a, b) => Date.parse(a) - Date.parse(b));
    return adds.length && madeAfter(c, e.project, adds[0]) ? { plain_title: NR, outcome: o[1] } : null;
  }
  return null;
}

test('AC1: no field is filled with a guess: plain_title and outcome are the batch 1 record for T11 where the event\'s record holds it (an agent commit\'s subject and `Outcome:` trailer, a pull request\'s title and outcome sentence under its `## Purpose`, a verdict file\'s `Outcome:` line), and "not recorded" where it holds none', () => {
  const show = (e) => `plain_title ${JSON.stringify(e.plain_title)}, outcome ${JSON.stringify(e.outcome)}`;
  const errs = each((e, c) => {
    const t = t11Of(e, c);
    if (!t) return (e.plain_title === NR && e.outcome === NR) ? null : `${show(e)}, though its record holds no batch 1 record for T11 (a guess: AC1)`;
    const outOk = t.outcome && typeof t.outcome === 'object' ? t.outcome.oneOf.includes(String(e.outcome).replace(/\s+/g, ' ').trim()) : e.outcome === t.outcome;
    if (e.plain_title === t.plain_title && outOk) return null;
    return `${show(e)}; its record holds T11's: plain_title ${JSON.stringify(t.plain_title)}, outcome ${JSON.stringify(t.outcome.oneOf ? 'one sentence of its "What this means for you" paragraph' : t.outcome)} (AGENTS.md §4)`;
  });
  assert.deepEqual(errs, []);
  // Not vacuous: each of the three forms is held by some case (790ebc0e, 5b65a23c; #497; reviews/490/reviewer.md).
  for (const k of ['commit', 'pull request', 'review']) {
    assert.ok(all.some(({ data }) => readEvents(data).some((e) => e.kind === k && t11Of(e, data))), `no case yields a ${k} event whose record holds T11's`);
  }
});

test('AC1: kind, state, who, time, project and piece of work are each a value or the words "not recorded", never empty', () => {
  const errs = each((e) => {
    for (const f of ['kind', 'state', 'who', 'project', 'piece', 'occurred_at', 'recorded_at']) {
      if (typeof e[f] !== 'string' || e[f].trim() === '' || /^(unknown|none|n\/a|null|undefined|-)$/i.test(e[f]) && !(f === 'state' && e[f] === 'unknown')) return `${f} is ${JSON.stringify(e[f])}`;
    }
    return null;
  });
  assert.deepEqual(errs, []);
});

// AC2 (line 143): reconstructed only with the records that support it.
test('AC2: an event marked reconstructed lists the records that support it; each is a record\'s address', () => {
  const errs = each((e) => {
    if (e.reconstructed && e.supported_by.length === 0) return 'reconstructed with no supporting record';
    const bad = e.supported_by.filter((s) => !sourceOk(s));
    return bad.length ? `supported_by holds ${JSON.stringify(bad)}, not GitHub URLs or path@sha` : null;
  });
  assert.deepEqual(errs, []);
});

test('AC2: a step no record states but others support is shown only as reconstructed (a branch seen through its commits; a pull request\'s, check\'s or merge\'s agent named only by a commit)', () => {
  const pick = (id, match) => {
    const c = byId.get(id);
    assert.ok(c, `case ${id} missing`);
    return expectErrors({ ...c, expect: c.expect.filter((x) => x.fields && x.fields.reconstructed === true && (!match || JSON.stringify(x.match).includes(match))) }, eventsOf(c));
  };
  const errs = ['S018-J1-branch', 'S018-J1-pull-agent', 'S018-J1-check', 'S018-J1-merge-agent-commit'].flatMap((id) => pick(id));
  assert.deepEqual(errs, []);
});

// AC3 (line 144): who wrote the record, beside who acted.
test('AC3: who wrote each record is one of the three writers or "not recorded", and an owner\'s commit shows the owner as who acted and "not recorded" as its writer', () => {
  const c = byId.get('S018-J1-commit');
  const owner = eventsOf(c).filter((e) => e.kind === 'commit' && e.source.includes('1e177576'));
  assert.equal(owner.length, 1, 'the owner\'s commit 1e177576 is not one commit event');
  assert.ok(isOwner(owner[0].who), `who ${owner[0].who}`);
  assert.equal(owner[0].writer, NR);
  const agent = eventsOf(c).filter((e) => e.kind === 'commit' && e.source.includes('f63fee20'));
  assert.equal(agent.length, 1);
  assert.equal(agent[0].writer, 'agent chief-of-staff', 'an agent\'s own record is shown as the agent\'s, never in GitHub\'s or the scheduler\'s style');
});

test('AC3: on a decision record, who acted is who decided (today the owner, Yours), its writer the Chief of Staff where it committed it; a gate is never By proxy', () => {
  for (const id of ['S018-J1-decision-dor-fail', 'S018-J1-gate-view', 'S018-J1-ml-gate-question']) {
    const c = byId.get(id);
    const ev = eventsOf(c).filter((e) => e.kind === 'gate' || e.kind === 'decision');
    assert.ok(ev.length >= 1, `${id}: no gate or decision event`);
    for (const e of ev) {
      assert.ok(isOwner(e.who), `${id} ${e.id}: who ${e.who}`);
      assert.equal(e.on_behalf_of, null, `${id} ${e.id}: on_behalf_of ${e.on_behalf_of}`);
    }
  }
  const d = eventsOf(byId.get('S018-J1-decision-dor-fail')).find((e) => e.kind === 'decision');
  assert.equal(d.writer, 'agent chief-of-staff');
});

// AC4 (line 145): the key's eleven kinds, the two session items, and `other` with its own name.
test('AC4: every kind is one of the eleven, the two session items or `other` (with the record\'s own name); the cases draw each of the eleven and both session items', () => {
  const seen = new Set();
  const errs = each((e) => { seen.add(e.kind); return KINDS.includes(e.kind) ? null : `kind ${e.kind}`; });
  assert.deepEqual(errs, []);
  const missing = [...ELEVEN, 'session start', 'handover'].filter((k) => !seen.has(k));
  assert.deepEqual(missing, [], `kinds no case drew: ${missing.join(', ')}`);
});

// AC5 (line 146): state from J2's closed set; `other` with the record's word; `unknown` for none.
test('AC5: each state is in J2\'s closed set and carries its word; `other` keeps the record\'s own word', () => {
  const errs = each((e) => {
    if (!STATES.includes(e.state)) return `state ${e.state}`;
    if (!e.state_word) return 'no state_word';
    return null;
  });
  assert.deepEqual(errs, []);
  const c = byId.get('S018-J2-run-skipped');
  const ev = eventsOf(c).filter((e) => e.kind === 'check');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].state, 'other');
  assert.match(ev[0].state_word, /skipped/i, 'other shows the record\'s own word');
});

test('AC5: a record that holds no state shows `unknown` (a gate view, which holds no Verdict line)', () => {
  const ev = eventsOf(byId.get('S018-J1-gate-view')).filter((e) => e.source.startsWith('reviews/P-003/_launch-gate-1-critic.md'));
  assert.equal(ev.length, 1);
  assert.equal(ev[0].state, 'unknown');
});

// AC6 (line 147): when it happened, else when recorded; a time's offset never assumed.
test('AC6: offset_known is false exactly for a time written -00:00; a time ending Z (as GitHub gives every commit time) has a known offset', () => {
  const errs = each((e) => {
    const ts = [e.occurred_at, e.recorded_at].filter((t) => t !== NR);
    if (!ts.length) return null;
    const unknown = ts.some((t) => t.endsWith('-00:00'));
    return e.offset_known === !unknown ? null : `offset_known ${e.offset_known} for ${ts.join(', ')}`;
  });
  assert.deepEqual(errs, []);
});

test('AC6: a commit shows when it happened (its author time), not when it was recorded', () => {
  const c = byId.get('S018-J1-commit');
  const errs = expectErrors({ ...c, expect: c.expect.filter((x) => x.fields && x.fields.occurred_at) }, eventsOf(c));
  assert.deepEqual(errs, []);
});

test('AC6: an event that has only a recorded time leaves occurred_at "not recorded" rather than copying it (a pull request\'s verdict file: "recorded at")', () => {
  const ev = eventsOf(byId.get('S018-J1-review-pr')).filter((e) => e.kind === 'review');
  assert.ok(ev.length >= 2);
  for (const e of ev) {
    assert.notEqual(e.recorded_at, NR, `${e.id}: an agent's verdict's time is its adding commit's, recorded_at (J1 line 267)`);
    assert.equal(e.occurred_at, NR, `${e.id}: occurred_at ${e.occurred_at}: for an agent's verdict the commit time is when it was recorded, not when it was given`);
  }
});

// AC7 (line 148): kept, no longer kept, from a kept copy.
test('AC7: until the owner approves the records change that writes copies, no event is "from a kept copy"; objects the read got are "kept", and one it did not get is "no longer kept"', () => {
  // Which events are of an object the read did not get is told by the case's own expectations (a
  // `match` with `kept: "no longer kept"`), never by a substring of an event's source: another record
  // can name the gone object (a commit status's `target_url`) and is itself kept (round 2's C1-K).
  const goneWant = (c) => (c.expect || []).filter((x) => x.match && x.match.kept === 'no longer kept')
    .reduce((n, x) => n + (x.count === undefined ? 1 : x.count), 0);
  const errs = each((e) => {
    if (!KEPT.includes(e.kept)) return `kept ${e.kept}`;
    if (e.kept === 'from a kept copy') return 'from a kept copy, though no case holds a copy';
    if (e.kept === 'no longer kept') {
      // AC7: never shown "as missing work, a failure or 'not recorded'".
      if (['failed', 'stalled', 'waiting on you'].includes(e.state)) return `no longer kept, but its state is ${e.state} (AC7: never shown as a failure or missing work)`;
      if (/fail|not recorded|missing/i.test(String(e.state_word))) return `no longer kept, but its word is "${e.state_word}" (AC7)`;
    }
    return null;
  });
  for (const { file, data } of all) {
    const got = (data.projects || []).some((p) => (p.not_got || []).length);
    const n = readEvents(data).filter((e) => e.kept === 'no longer kept').length;
    const want = got ? goneWant(data) : 0;
    if (n !== want) errs.push(`${file}: ${n} event(s) "no longer kept", not ${want} (${got ? 'the case\'s expectations name the events of the objects it did not get' : 'the read got every object it asked for, so every event is "kept"'})`);
  }
  assert.deepEqual(errs, []);
  // Not vacuous: the cases hold an object GitHub no longer gives (cases/j1/S018-J1-not-kept, altered).
  assert.ok(all.some(({ data }) => readEvents(data).some((e) => e.kept === 'no longer kept')), 'no case yields a "no longer kept" event');
});

// AC8 (line 149): waiting on the owner never failed or stalled; stalled after more than 2 hours.
test('AC8: a step that waits on the owner is never failed, stalled or late', () => {
  const errs = each((e) => (e.waits_on_owner && (['failed', 'stalled'].includes(e.state) || /fail|stall|late/i.test(e.state_word)))
    ? `waits on the owner but shows ${e.state} / ${e.state_word}` : null);
  assert.deepEqual(errs, []);
  // Not vacuous: an open card waits on the owner (cases/j2/S018-J2-model-step, queue/P-004-dor-fail-1.md).
  const waiting = all.flatMap(({ data }) => readEvents(data).filter((e) => e.waits_on_owner));
  assert.ok(waiting.length > 0, 'no case yields an event that waits on the owner');
  assert.deepEqual(waiting.filter((e) => e.state !== 'waiting on you').map((e) => `${e.id}: ${e.state}`), [], 'J2: a step waiting on the owner is `waiting on you`');
});

for (const { file, data } of loadCases('ac8')) {
  test(`AC8 ${data.case}: ${data.about}`, () => {
    const errs = expectErrors(data, eventsOf(data));
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// S-036 AC3: a merge's outcome is its own `Outcome:` line, wherever it stands in its message; else what its pull request's
// own step takes; else none. `plain_title` stays as it was.
function t11OfMerge(e, c) {
  const k = commitOfEvent(e, c); const msg = k ? k.commit.message.replace(/\r\n?/g, '\n') : '';
  const own = /^Outcome:[ \t]*(.+?)\s*$/m.exec(msg); if (own && madeAfter(c, e.project, k.commit.committer && k.commit.committer.date)) return { plain_title: NR, outcome: own[1] };
  const n = (/^Merge pull request #(\d+)\b/.exec(msg) || / \(#(\d+)\)$/.exec(msg.split('\n')[0]) || [])[1]; if (!n) return null;
  const t = t11Of({ kind: 'pull request', project: e.project, source: `https://github.com/${e.project}/pull/${n}`, id: '' }, c);
  return t && { plain_title: NR, outcome: t.outcome };
}
