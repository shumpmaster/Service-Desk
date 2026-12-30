// join-test: S-038/J2
// S-037 AC4 ("If the full reading finds a confirmed step wrong"): one step is confirmed wrongly from a list. Then that list falls
// away: its old records are gone and a newer list takes over, or they fail their check and today's reading does. The step was
// shown wrong all the same: the line, the log and the count, or the note that it is still to be told apart. Never silence.
// Faults are planted in a copy of what was read. Check author, from specs/S-038.md (frozen 2026-12-27), blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, SD, iso } from './s038-story.mjs';
import { open, setOf, isCut, truth, newest, rowsOf, close, grey } from './s038-desk.mjs';
import { putCut } from './s038-set.mjs';
import { look } from './s038-early-cases.mjs';
import { SECOND_READING, WATCHED, glance, otherwise, settled, unsettled } from './s038-apart.mjs';
import { AT, NOW_END, given, before, spoil, quiet } from './s038-between.mjs';

after(close);
const WITHIN = SECOND_READING ?? WATCHED;
// `t`: seconds from the last grey on, below 0 before it.
function silence(looks, bad) {
  const e = []; const last = looks.at(-1); const line = looks.find((x) => x.line); const put = settled(last.log).filter((id) => id === bad); const open_ = unsettled(last.log).includes(bad); const more = [...settled(last.log), ...unsettled(last.log)].filter((id) => id !== bad); if (more.length) e.push(`the log names ${more.length} more`); if (looks.some((x) => x.line > 1)) e.push('the page counts more than one');
  if (open_) { if (line || put.length) e.push('put right and still open'); return e; } if (!line) e.push('no line says that a step was put right'); else if (line.t > WITHIN) e.push(`the line came ${line.t} s after the last grey`); if (put.length !== 1) e.push(put.length ? `the log counts it ${put.length} times` : 'the log names no step as put right or still open'); return e;
}
const WAYS = {
  'its old records are gone and a newer list takes over': { async go(d, s, set, next) { quiet(s); d.hub.move(SD); d.hub.dropSet(SD, set.commit, 'reads'); putCut(d.hub, SD, next); d.go(); }, took: (d, next) => d.asked('list').some((c) => c.status === 200 && Object.values(c.headers || {}).includes(next.commit)) },
  'its old records fail their check and today\'s reading takes over': { damaged: true, async go(d) { d.go(); }, took: (d) => d.asked('reads').some((c) => c.status === 200) },
};
describe('S-038, a step confirmed wrongly from a list that falls away', { concurrency: 1 }, () => {
  for (const [name, c] of Object.entries(WAYS)) test(`S-037 AC4, S-027 AC5: a step confirmed wrongly from a list, then ${name}: the line, the log and the count, or the note that it is still to be told apart`, { timeout: 1200000 }, async (t) => {
    const { s: first, set } = await given(); const still = await before(); const then = copy(first); quiet(then); const next = c.damaged ? null : isCut(await setOf(then, { at: iso(NOW + 90000), run: '78' })); const end = c.damaged ? still : await truth(then, set, { at: NOW_END }); const { put, bad } = spoil(set); if (c.damaged) { put.change = { ...put.change }; for (const k of ['reads.br', 'reads.gz']) put.change[k] = Buffer.from('not the old records'); }
    const s = copy(first); const d = await open(s, set, { hold: ['reads'], put }); await newest(d); const was = await look(d, 'the newest steps checked'); assert.deepEqual(otherwise(was.sure, still).map((r) => r.id), [bad], 'the setting: the steps confirmed wrongly'); while (Date.now() < AT + 40000) await d.pass(5000); await c.go(d, s, set, next);
    const looks = []; for (let i = 0; i < 360 && (grey(d) || !c.took(d, next)); i += 1) { await d.pass(5000); looks.push({ ...glance(d, -1), ms: 0 }); } assert.ok(c.took(d, next), 'the setting: what should take over never did'); assert.ok(!grey(d), 'half an hour on the grey isn\'t gone'); for (let i = 0; i <= WATCHED; i += 1) { looks.push({ ...glance(d, i), ms: 0 }); await d.pass(1000); }
    await d.unfold(); const row = rowsOf(d).get(bad); close(); assert.ok(row, 'the step is gone from the list'); t.diagnostic(`the log: ${JSON.stringify(looks.at(-1).log).slice(0, 700)}`);
    const plain = looks.map((x) => ({ ...x, line: 0, log: x.log.map((l) => ({ ...l, put_right: undefined, put_right_open: undefined })) })); const good = structuredClone(plain); good.find((x) => x.t === 1).line = 1; good.at(-1).log.at(-1).put_right = [bad]; const noted = structuredClone(plain); noted.at(-1).log.at(-1).put_right_open = [bad]; assert.deepEqual([...silence(good, bad), ...silence(noted, bad)], [], 'the check itself');
    const plant = { silence: plain, 'the line alone': good.map((x) => ({ ...x, log: plain[0].log })), 'the log alone': good.map((x) => ({ ...x, line: 0 })), 'the line too late': good.map((x) => ({ ...x, line: x.t > WITHIN ? 1 : 0 })), 'another step counted too': good.map((x) => ({ ...x, log: [{ ...x.log[0], put_right: [bad, `${bad}-another`] }] })) }; for (const [what, x] of Object.entries(plant)) assert.ok(silence(x, bad).length, `the check itself: the planted fault "${what}" isn't found`);
    assert.deepEqual(silence(looks, bad), []); assert.deepEqual(otherwise([row], end), [], 'the step isn\'t right in the end');
  });
});
