// S-031 AC4's table, the row at the map's foot: each sentence it can hold, and its dot, on the bare glass with ink, amber
// and red behind it: words 4.5:1 in text-1, the dot 3:1. "Can't show the map…" is measured in s031-broken.test.mjs. Check author, from specs/S-031.md (frozen 2026-12-24), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, sleep, not, release, stopRead } from './s031-lib.mjs';
import { looks, verdict } from './s031-ink.mjs';

const FOOT = { foot: { need: 4.5, color: ['text-1'] }, footdot: { need: 3 } };
const down = async (s, dark, worst, where, kinds = FOOT) => { await s.pace(0.1); /* a held read ends after 30 s of the page's clock */ await s.stripe(dark); const y0 = Math.max(300, await s.x(() => scrollY)); for (let k = 0; k < 11; k += 1) { await s.to(y0 - 20 * k); await s.shown(); await looks(s, kinds, worst, { dark, where }); } await s.pace(1); };

test('S-031 AC4, s031-glass-foot', { concurrency: 1 /* making a case's desk stops this process, which answers the other's reads */ }, async (t) => {
  for (const dark of [false, true]) {
    await t.test(`${dark ? 'dark' : 'light'}: the line at rest, "Checking…", and the same with no connection`, async (u) => {
      const w = await world(u); const p = await phone(w); const s = await p.at(P(SD), { dark }); const worst = {}; const said = []; const read = async () => { const l = await s.line(); said.push(l ? l.t : ''); }; await read(); await down(s, dark, worst, 'at rest');
      const free = await s.check(); await read(); await down(s, dark, worst, 'checking'); await p.context.setOffline(true); for (const end = Date.now() + 8000; Date.now() < end && !/no connection/.test((await s.line() || {}).t || '');) await sleep(100); await read(); await down(s, dark, worst, 'no connection'); await p.context.setOffline(false); await free();
      assert.match(said[0], /thing|wait|Build|Launch/); assert.match(said[1], /Checking Service-Desk…|checking for anything newer|connection is slow/); assert.match(said[2], /There is no connection\. The desk goes on once there is one\./); verdict(u, worst, ['foot', 'footdot'], 20); assert.deepEqual(p.errors, []);
    });
    await t.test(`${dark ? 'dark' : 'light'}: a ready-made list's "As of…", and one that can't be checked for withdrawal`, async (u) => {
      const w = await world(u); w.ready(); const live = w.gh.hold(not(release)); const p = await phone(w); const s = await p.at(P(SD), { dark, wait: false }); await s.greyed(30000); await s.pace(1); await s.rest(); const worst = {}; assert.match((await s.line() || {}).t || '', /As of 11:42 am, checking for anything newer/); await down(s, dark, worst, 'a ready-made list');
      w.gh.fail(stopRead(w), { left: 1e9, status: 502 }); live(); await s.pace(20); await s.until('the line that says it cannot check', (o) => /Can't check whether this list was withdrawn/.test(o.text), 60000); await s.pace(1); await s.rest(); assert.match((await s.line() || {}).t || '', /As of 11:42 am\. Can't check whether this list was withdrawn, so it stays grey\./); await down(s, dark, worst, 'withdrawn or not'); verdict(u, worst, ['foot', 'footdot'], 10); assert.deepEqual(p.errors, []);
    });
    await t.test(`${dark ? 'dark' : 'light'}: "Can't read since…", its words in ink and its red dot with a ring`, async (u) => {
      const w = await world(u); const p = await phone(w); const s = await p.at(P(SD), { dark }); const worst = {}; w.commit(SD, { 'research/s031-unread-memo.md': '# A later memo\n\nMilestone: M2\n\nLater.\n' }, 'Add a later memo'); w.gh.fail((e) => e.repo === SD, { left: 1e9, status: 502 }); await s.pace(20); await s.until('that the project can\'t be read', (o) => /Can't read since/.test(o.text), 90000); await s.pace(1); await s.rest(); assert.match((await s.line() || {}).t || '', /^Can't read since /); await down(s, dark, worst, 'not read', { ...FOOT, footdot: { need: 3, color: ['status-bad'] } }); verdict(u, worst, ['foot', 'footdot'], 10); assert.deepEqual(p.errors, []);
    });
  }
});
