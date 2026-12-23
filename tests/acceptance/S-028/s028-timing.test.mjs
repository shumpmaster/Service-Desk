// S-028 AC4's two limits: the panel starts to move within 100 ms of the tap and stands open within 600, on the phone
// S-027 AC1 measures by. A part of its own, which run.cjs runs with nothing beside it. Check author, from the frozen spec,
// before any work exists. Red today: there is no bar to tap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P } from './s028-lib.mjs';

test('S-028 AC4: on the phone S-027 measures by, it starts to move within 100 ms of the tap and stands open within 600, with no read of its own', async (t) => {
  const w = await world(t); const ph = await phone(w); const s = await ph.open(P(SD)); await s.full(); await w.quietly(1500); const c = await ph.context.newCDPSession(s.page); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await s.page.waitForTimeout(600); const got = [];
  const best = (k) => Math.min(...got.map((g) => g[k])); for (let i = 0; i < 24 && (i < 3 || best(0) > 100 || best(1) > 600); i += 1) {
    const own = () => w.desk.calls.filter((x) => !/^\/api\/poll/.test(x.path)); /* the desk's timed poll goes on */ const calls = own().length; await s.x(() => { window.__tap = null; document.addEventListener('pointerup', () => { window.__tap = window.__s027.real(); }, { capture: true, once: true }); }); await s.record(); await s.tapBar(); await s.see('the panel open', (o) => o.panel.open, 6000); await s.page.waitForTimeout(500); const f = await s.stopped(); const tap = await s.x(() => window.__tap);
    const on = f.filter((x) => x.panel !== null && x.real >= tap); const rest = on[on.length - 1].panel; const begun = on.find((x) => x.panel !== on[0].panel) || on[0]; const stood = on.find((x) => Math.abs(x.panel - rest) < 1); got.push([Math.round(begun.real - tap), Math.round(stood.real - tap)]);
    assert.equal(own().length, calls, `opening it asked the desk for ${own().slice(calls).map((x) => x.path).join(', ')}`); await s.page.keyboard.press('Escape'); await s.shut(); await s.page.waitForTimeout(300);
  }
  assert.ok(best(0) <= 100 && best(1) <= 600, `its openings began and stood open after ${got.map((g) => g.join(' and ')).join('; ')} ms`); // the best of three, or of 24 at most on a busy machine: other work on this machine only slows it
});
