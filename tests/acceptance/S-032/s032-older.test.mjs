// S-032 J1, the older desk: a page that knows nothing of heads reads a file with one, and shows the whole list as it
// always did. Its files are those of 85c101a4, before any of S-032's work; the server is the desk's own. Check author,
// from specs/S-032.md (frozen 2026-12-24). A guard: it passes today, with the Check author's own head in the file, and
// must go on passing with the Builder's. Since S-036 the desk's lists are of version 2: this page asks for version 1, whose
// newest sets stay on the release beside them (s032-world.mjs), and gets that one.
// join-test: S-032/J1
import { ROOT } from './s032-env.mjs';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { desk, P, E, SD, LONE_STEP, part, everything } from './s032-world.mjs';

const none = process.env.S032_DESK ? 'the proof\'s stand-in server isn\'t this older page\'s' : false;
describe('S-032, an older desk', { skip: none }, () => {
  if (!none) execFileSync('git', ['-C', ROOT, 'cat-file', '-e', '85c101a4:src/public/index.html']); // the repository must hold that commit
  test('J1: it draws nothing while the file is still coming, then the whole list, greyed; the grey goes; nothing of the head shows (a guard)', async (t) => {
    const w = await desk(t, { old: true }); const free = w.gh.hold(part(w, SD, w.set.commit, 'reads')); const s = await w.device.open(P(SD)); await s.until('the project being checked', (o) => o.project && /Checking/.test(o.text)); const e = Date.now() + 8000; while (!(w.line.lists()[0] || {}).first && Date.now() < e) await s.page.waitForTimeout(30); await s.wait(2500); assert.equal((await s.look()).ids.length, 0, 'the setting: this page draws a head, so it is no older desk'); w.line.go(); await s.greyed(12000); const y = await everything(s); const got = new Set(y.map((x) => x.id)); const rows = w.set.o.events.filter((x) => !got.has(x.id) && !x.rolls_into && String(x.number).split('.').length < 4); assert.deepEqual(rows.map((x) => x.number), [], 'steps that are not there'); assert.equal(new Set(y.filter((x) => x.is === 'row').map((x) => x.id)).size, y.filter((x) => x.is === 'row').length, 'a step is there twice'); assert.equal(y.filter((x) => x.is === 'loading').length, 0); free(); await s.listed(30000); const v = w.line.asks.filter((a) => a.project.endsWith(SD)); assert.deepEqual([...new Set(v.map((a) => `${a.part} ${a.query.version} ${a.status}`))], ['list 1 200', 'reads 1 200'], 'version 1\'s own set, beside version 2\'s'); assert.deepEqual(w.device.errors, []);
  });
  test('J1: a jump to a step that waits lands on it (a guard)', async (t) => {
    const w = await desk(t, { old: true, how: () => null, speed: 5 }); const s = await w.device.open(E(SD, LONE_STEP)); await s.listed(30000); const o = await s.settled(); assert.ok(o.at.some((a) => a.id === LONE_STEP), `at the pointer: ${o.at.map((a) => a.id)}`);
  });
});
