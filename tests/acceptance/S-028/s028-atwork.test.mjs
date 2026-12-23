// The owner's words for a project where no AI session is at work (docs/LEDGER.md L-0163, in place of S-020 AC49's "At work
// now · no AI session here"): "No AI session at work", and under it the last one there and when it ended, as "Last one: the
// Chief of Staff, ended 10 Nov, 8:26 pm". From the locked J15 case, a real session with a start and no end. No browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, flat, projectAddress, instant, iso } from '../S-023/d2-lib.mjs';

const { data } = loadD2('S018-D2-at-work'); const at = projectAddress(readOf(data)[0].project); const path = Object.keys(data.projects[0].files).find((f) => f.startsWith('sessions/chief-of-staff/'));
const quiet = (hours) => { const d = JSON.parse(JSON.stringify(data)); d.projects[0].runs_active = []; const lines = d.projects[0].files[path].trim().split('\n'); const start = JSON.parse(lines[0]); const end = iso(instant(start.time) + hours * 3600000); lines.push(JSON.stringify({ event: 'end', session: start.session, time: end, usage: {} })); d.projects[0].files[path] = `${lines.join('\n')}\n`; return { d, end }; };
const said = (end) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).formatToParts(new Date(end)).map((x) => [x.type, x.value])); return `Last one: the Chief of Staff, ended ${p.day} ${p.month}, ${p.hour}:${p.minute} ${p.dayPeriod.toLowerCase()}`; };

test('L-0163: no session at work: "No AI session at work" once, and under it the last one with when it ended, not when it began', () => {
  for (const hours of [1, 26]) { const { d, end } = quiet(hours); const t = flat(view(d, { address: at }).text); assert.equal(t.split('No AI session at work').length, 2, 'the words stand there not once'); assert.ok(!/no AI session here/i.test(t), 'the words the owner replaced still stand there'); const i = t.indexOf('No AI session at work'); assert.ok(t.slice(i, i + 160).includes(said(end)), `not "${said(end)}" under it: "${t.slice(i, i + 160)}"`); }
});

test('L-0163: with a session or a run at work, or after a failed read, the page never says it', () => {
  const failed = JSON.parse(JSON.stringify(data)); failed.projects[0].read_at = { ok: iso(instant(data.now) - 600000), failed: iso(instant(data.now) - 60000) }; const errs = [];
  for (const [n, d] of [['a session and runs at work', data], ['a failed read', failed]]) { const r = view(d, { address: at }); assert.ok(r.at_work, `${n}: no At work now, so this shows nothing`); if (/no AI session/i.test(flat(r.text))) errs.push(n); } assert.deepEqual(errs, []);
});
