// S-028 AC4's two limits: the panel starts to move within 100 ms of the tap and stands open within 600, on the phone
// S-027 AC1 measures by. A part of its own, which run.cjs runs with nothing beside it. Check author, from the frozen spec,
// before any work exists. Red today: there is no bar to tap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P } from './s028-lib.mjs';

test('S-028 AC4: on the phone S-027 measures by, it starts to move within 100 ms of the tap and stands open within 600, with no read of its own', async (t) => {
  const w = await world(t); const ph = await phone(w); const s = await ph.open(P(SD)); await s.full(); await w.quietly(1500); const c = await ph.context.newCDPSession(s.page); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await s.page.waitForTimeout(600); const got = []; const tell = () => `${got.map((g) => g.join(' and ')).join('; ')}: medians ${mid(0)} and ${mid(1)}`;
  const mid = (k) => got.map((g) => g[k]).sort((a, b) => a - b)[2]; const good = () => mid(0) <= 100 && mid(1) <= 600; const said = [];
  for (let i = 0; i < 10; i += 1) { if (i === 5) { said.push(tell()); if (good()) break; got.length = 0; }
    const own = () => w.desk.calls.filter((x) => !/^\/api\/poll/.test(x.path)); /* the desk's timed poll goes on */ const calls = own().length; await s.x(() => { window.__tap = null; document.addEventListener('pointerup', () => { window.__tap = window.__s027.real(); }, { capture: true, once: true }); }); await s.x(() => { window.__run = []; const step = () => { if (!window.__run) return; const d = [...document.querySelectorAll('[role="dialog"]')].pop(); window.__run.push({ real: window.__s027.real(), panel: d ? d.getBoundingClientRect().x : null }); requestAnimationFrame(step); }; requestAnimationFrame(step); }); /* only the panel's place, so the looking costs nothing */ await s.tapBar(); await s.see('the panel open', (o) => o.panel.open, 6000); await s.page.waitForTimeout(500); const f = await s.x(() => { const l = window.__run; window.__run = null; return l; }); const tap = await s.x(() => window.__tap);
    const on = f.filter((x) => x.panel !== null && x.real >= tap); const rest = on[on.length - 1].panel; const begun = on.find((x) => x.panel !== on[0].panel) || on[0]; const stood = on.find((x) => Math.abs(x.panel - rest) < 1); got.push([Math.round(begun.real - tap), Math.round(stood.real - tap)]);
    assert.equal(own().length, calls, `opening it asked the desk for ${own().slice(calls).map((x) => x.path).join(', ')}`); await s.page.keyboard.press('Escape'); await s.shut(); await s.page.waitForTimeout(300);
  }
  // Each limit is held by the median of five openings. Missed, the five are done once more: other work on the machine only slows them.
  assert.ok(good(), `it began and stood open, in ms, after ${[...said, tell()].join(' and, again, ')}. On a busy machine, run this part again by itself on a quiet one`);
});
