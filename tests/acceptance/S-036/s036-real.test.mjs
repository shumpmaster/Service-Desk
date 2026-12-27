// S-036 AC8, "every mend is checked on the real records": the plan's named faults, counted again in the real histories of
// Service-Desk and Model-Lab: 0 left. What each step must say is worked out here from Git alone. Set S018_CLONES to a
// folder that holds the two clones (README.md); unset, it fails and says so. The private project is never read.
// Check author, from the frozen spec, before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { frozen } from '../S-027/s027-pulls.mjs';
import { readEvents } from '../S-018/s018-lib.mjs';
import { commits } from './s036-read.mjs';

const CLONES = process.env.S018_CLONES; const OWNER = 'shumpmaster'; const DAY = 864e5; const SINCE = Date.parse('2026-12-06T00:00:00-06:00');
const RECORDS = /^(specs|reviews|sessions|docs\/(LEDGER|handoff|projects)|experiments|research|library|decisions|questions|queue|status|dispatch-log|releases|governance\/(ROUTING|OPERATING)|intake|AGENTS\.md)/;
const made = new Map();
function real(name) {
  if (made.has(name)) return made.get(name); assert.ok(CLONES, 'S018_CLONES is not set: the folder that holds the clones Service-Desk and Model-Lab'); const r = frozen(CLONES, name); const g = (...a) => execFileSync('git', ['-C', r.dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 30 });
  const files = {}; for (const f of g('ls-tree', '-r', '--name-only', 'main').trim().split('\n').filter((x) => RECORDS.test(x))) files[f] = null; const list = Object.keys(files); const out = execFileSync('git', ['-C', r.dir, 'cat-file', '--batch'], { input: list.map((f) => `main:${f}\n`).join(''), maxBuffer: 1 << 30 }); let at = 0; for (const f of list) { const nl = out.indexOf(10, at); const n = Number(out.slice(at, nl).toString().split(' ')[2]); files[f] = out.slice(nl + 1, nl + 1 + n).toString('utf8'); at = nl + n + 2; }
  const l = commits(r.dir, 'main'); const now = Date.parse(l[0].commit.committer.date) + 8 * DAY; // eight days after its newest commit, so no session is at work
  const events = readEvents({ case: `S036-real-${name}-${l[0].sha.slice(0, 12)}`, kind: 'read', now: new Date(now).toISOString().replace(/\.\d+Z/, 'Z'), projects: [{ project: `${OWNER}/${name}`, main: l[0].sha, files, commits: commits(r.dir, 'main', true), branches: [], branch_commits: {}, pulls: [], pull_commits: {} }] });
  const x = { r, g, files, l, events, now, of: (id) => events.find((e) => e.id === `${OWNER}/${name}/${id}`) }; made.set(name, x); return x;
}
// The file a step was read from: "path@commit", "path:line@commit" for one of several rounds in a file, or "path#part".
const fileOf = (e) => e.source.replace(/(:\d+)?[@#].*$/, '');
const added = (x, f) => { const c = x.l.filter((k) => k.files.some((y) => y.filename === f && y.status === 'added')); return c[c.length - 1]; };
for (const name of ['Service-Desk', 'Model-Lab']) {
  test(`AC1 on ${name}'s records: with nothing recorded for eight days no session is "Running", and one opened again after its end isn't told as ended`, () => {
    const x = real(name); const starts = x.events.filter((e) => e.kind === 'session start'); assert.ok(starts.length > 10, `the setting: ${starts.length} sessions`); const errs = []; let open = 0;
    for (const e of starts) { const id = e.id.match(/session_\w+/)[0]; const t = x.files[`sessions/chief-of-staff/${id}.jsonl`]; if (!t) continue; const last = t.trim().split('\n').map((s) => { try { return JSON.parse(s); } catch { return {}; } }).filter((s) => /^(start|end)$/.test(s.event)).at(-1); if (!last) continue; const ended = last.event === 'end'; if (!ended) open += 1; if (e.state === 'running') errs.push(`${id}: Running`); if (!ended && !/no end recorded/i.test(e.state_word)) errs.push(`${id}, not ended: "${e.state_word}"`); }
    assert.ok(open > 3, `the setting: ${open} open`); assert.deepEqual(errs, []);
  });
  test(`AC2 on ${name}'s records: no "Unknown" over a word: drafted specs, and source checks whose first line is a plain verdict`, () => {
    const x = real(name); const errs = []; let n = 0; for (const e of x.events.filter((y) => y.state === 'unknown')) { const m = e.id.match(/\/other\/(specs\/S-\d+\.md)@([0-9a-f]{40})/); if (m) { let t = ''; try { t = x.g('show', `${m[2]}:${m[1]}`); } catch { /* the commit took it away */ } const st = (t.match(/^status: *([a-z-]+)/m) || [])[1]; if (st) errs.push(`${m[1]}: Unknown over "${st}"`); } const s = fileOf(e); const v = x.files[s]; if (v && /^Verdict: (PASS|FAIL)\n/.test(v)) errs.push(`${s}: Unknown over ${v.split('\n')[0]}`); }
    for (const e of x.events) if (/^(reviews|library)\//.test(e.source) && /^Verdict: (PASS|FAIL)\n/.test(x.files[fileOf(e)] || '')) n += 1; assert.ok(n > 3, `the setting: ${n} plain verdicts`); assert.deepEqual(errs, []);
  });
  test(`AC2 on ${name}'s records: every spec main holds as frozen has its step, dated by the first commit on main's own line whose text says so`, () => {
    const x = real(name); const errs = []; const FROZEN = /^status: *frozen\b/m; const specs = Object.keys(x.files).filter((f) => /^specs\/S-\d+[^/]*\.md$/.test(f) && FROZEN.test(x.files[f])); if (name === 'Service-Desk') assert.ok(specs.length > 5, 'the setting');
    for (const f of specs) { const line = x.g('log', '--first-parent', '-m', '--reverse', '--format=%H %cI', 'main', '--', f).trim().split('\n').map((s) => s.split(' ')); let first = null; for (const [sha, at] of line) { let t = ''; try { t = x.g('show', `${sha}:${f}`); } catch { /* not there */ } if (FROZEN.test(t)) { first = [sha, at]; break; } }
      const id = f.match(/S-\d+/)[0]; const e = x.events.filter((y) => y.kind_name === 'A spec is frozen' && fileOf(y) === f); if (e.length !== 1) errs.push(`${id}: ${e.length} such steps`); else if (Date.parse(e[0].occurred_at || e[0].recorded_at) !== Date.parse(first[1])) errs.push(`${id}: ${e[0].occurred_at || e[0].recorded_at}, not ${first[1]}`); } assert.deepEqual(errs, []);
  });
  test(`AC3 on ${name}'s records: no review with an \`Outcome:\` line after blank ones, and no merge with one of its own, reads "not recorded"; no step names a session called "sessions"`, () => {
    const x = real(name); const errs = []; const after = Date.parse('2026-12-01T02:20:43Z'); if (name === 'Service-Desk') for (const e of x.events) { if (e.kind === 'review' && e.outcome === 'not recorded') { const f = fileOf(e); const m = /^Verdict: .*\n\s*\nOutcome: *(\S.*)/.exec(x.files[f] || ''); const c = m && added(x, f); if (c && Date.parse(c.commit.committer.date) >= after) errs.push(`${f}: "${m[1].slice(0, 60)}"`); }
      if (e.kind === 'merge' && e.outcome === 'not recorded') { const c = x.l.find((k) => e.id.endsWith(k.sha)); const m = c && Date.parse(c.commit.committer.date) >= after && /^Outcome: *(\S.*)/m.exec(c.commit.message); if (m) errs.push(`merge ${c.sha.slice(0, 8)}: "${m[1].slice(0, 60)}"`); } }
    for (const e of x.events) if (e.session === 'sessions' || (e.who && e.who.session === 'sessions')) errs.push(`${e.id}: session "sessions"`); assert.deepEqual(errs, []);
  });
  test(`AC4 on ${name}'s records: every file under reviews/ since 6 December with a line that is exactly a verdict is a step; a word-for-word copy makes none`, () => {
    const x = real(name); const errs = []; let n = 0; const has = new Set(x.events.map(fileOf)); const body = (t) => t.slice(t.search(/^Verdict: /m)).replace(/\s+/g, ' ').trim(); const told = new Set([...has].filter((f) => /^reviews\//.test(f) && x.files[f]).map((f) => body(x.files[f])));
    for (const f of new Set(x.l.filter((c) => Date.parse(c.commit.committer.date) >= SINCE).flatMap((c) => c.files.filter((y) => y.status === 'added').map((y) => y.filename)))) { if (!/^reviews\//.test(f) || !x.files[f] || !/^Verdict: (PASS|FAIL)$/m.test(x.files[f])) continue; n += 1; if (!has.has(f) && !told.has(body(x.files[f]))) errs.push(f); }
    if (name === 'Service-Desk') assert.ok(n > 100, `the setting: ${n} rounds`); assert.deepEqual([errs.length, errs.slice(0, 5)], [0, []]);
  });
}
