// S-027 AC10 and J1: each jump lands on its own step, by a real tap in a browser. Check author, from the frozen spec,
// before any work exists. Red today because every "Show on timeline" goes to the project's page and names no step, so
// all nine of the sample's steps open one place (the fault found on the owner's phone on 22 December 2026).
//
// The judge itself is shown to pass a right landing and fail a wrong one on today's desk, in the first test: an event's
// own address already lands on it (S-020 J13), a card's tap does not.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { history } from './s027-world.mjs';
import { wrongText, wrongExports } from './s027-steps.mjs';
import { world, SD, ML, OWNER, P, E, answers, STEPS, own, land, judge, tapShow } from './s027-jumps-lib.mjs';

const NOT_FOUND = /could not be found|can't find that event/i; // the desk's own words for S-020 AC48's line

describe('S-027 AC10', { concurrency: 4 }, () => {
  test('the judge: today\'s own address of an event lands on it and on no other, and a wrong place is refused', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(P(SD)); await s.listed();
    await s.go(E(SD, `${OWNER}/${SD}/stop/queue/P-001-stop-1.md`)); const stop = await land(s);
    assert.equal(judge(w, 'P-001-stop-1', stop), null);
    assert.match(judge(w, 'P-002-criteria-2', stop), /another step/);
    await s.go(P(ML)); // another project's page is never the step's place
    assert.notEqual(judge(w, 'P-001-stop-1', await land(s)), null);
  });

  test('the named steps: a file that gives them passes, and one that reaches the settings or gives anything else is refused', () => {
    const good = "export async function openWhatWaits(page, place) { await page.locator('.bar').tap(); }\nexport const counts = { heading: '.bar small' };\n"; assert.deepEqual(wrongText(good), []); assert.deepEqual(wrongExports({ openWhatWaits() {}, openNeedsYou() {}, counts: { heading: '.bar small' } }), []); assert.deepEqual(wrongExports({}), []);
    for (const x of ["process.env.S027_DESK = 'right';", "globalThis['pro' + 'cess'];", "import fs from 'node:fs';", "await import('node:fs');", "eval('1');"]) assert.notEqual(wrongText(good + x).length, 0, x);
    for (const x of [{ judge() {} }, { default: {} }, { openWhatWaits: 'x' }, { counts: { total: '.x' } }, { counts: { badge() {} } }, { counts: null }]) assert.notEqual(wrongExports(x).length, 0, JSON.stringify(x));
  });

  // join-test: S-027/J1
  test('J1: Show on timeline on every kind of waiting step, tapped on home, opens that step\'s own place, and no two open the same', async (t) => {
    const w = await world(t, { speed: 20 }); const ph = await w.phone();
    const warm = await ph.open(P(SD)); await warm.listed(); const every = await answers(warm); await warm.go(P(ML)); await warm.listed(); await warm.page.close();
    const errs = []; const places = new Map();
    await Promise.all([0, 1, 2].map(async (lane) => {
      for (const [i, id] of STEPS(w).entries()) {
        if (i % 3 !== lane) continue;
        const s = await ph.open('#/t/'); await tapShow(s, id); const o = await land(s, { gone: '#/t/' }); await s.page.close();
        const bad = judge(w, id, o, every); if (bad) errs.push(`${id}: ${bad}`);
        const place = o.noRow ? null : (o.at[0] || {}).id || (o.waitsAt[0] ? `waiting card ${o.waitsAt[0]}` : 'nowhere');
        if (place) places.set(place, [...(places.get(place) || []), id]);
      }
    }));
    for (const [place, ids] of places) if (ids.length > 1) errs.push(`${ids.join(', ')} all open the same place: ${place}`);
    assert.deepEqual(errs, []);
  });

  // join-test: S-027/J1
  test('J1: the link names the step\'s own event, percent-encoded (`#/t/p/<repo>/e/<event id>`), wherever the step is listed', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open('#/t/'); const errs = [];
    await s.until('all ten steps', (o) => o.badge === '10');
    for (const place of ['home', 'Needs you', SD]) {
      if (place === SD) { await s.go(P(SD)); await s.listed(); } if (place === 'Needs you') await s.openNeedsYou(); else await s.openWhatWaits(place); await s.until('the steps', (o) => o.waits.length > 0); await s.settled();
      const links = await s.page.evaluate(() => [...document.querySelectorAll('[data-wait]')].filter((e) => e.getClientRects().length).map((e) => [e.dataset.wait, ([...e.querySelectorAll('a')].find((a) => /Show on timeline/.test(a.textContent)) || { getAttribute() { return null; } }).getAttribute('href')]));
      for (const [id, href] of links) {
        const m = String(href).match(/^#\/t\/p\/([^/]+)\/e\/([^/]+)$/); const ev = own(w, id);
        if (ev.known && !m) errs.push(`${place}: ${id} links to ${href}`);
        else if (ev.known && decodeURIComponent(m[2]) !== ev.known) errs.push(`${place}: ${id} names ${decodeURIComponent(m[2])}, not ${ev.known}`);
      }
    }
    assert.deepEqual(errs, []);
  });

  // join-test: S-027/J1
  test('J1: a step in the portfolio, whose page keeps no list: Show on timeline opens its page at Now, with the line that names the step and says it has no row', async (t) => {
    const w = await world(t, { speed: 20, pf: { waits: true } }); const ph = await w.phone(); const errs = []; const line = /(has|have) no row|no row (on|of)|isn't on the timeline|not on the timeline/i;
    for (const id of ['Q-026-stop-1', 'question:P-001-pf-question']) {
      const s = await ph.open('#/t/'); await tapShow(s, id); await s.until(`the portfolio's page, for ${id}`, (o) => o.hash !== '#/t/' && o.project, 6000);
      await s.until('its line', (o) => line.test(o.text), 3000).catch(() => {}); if ((await s.look()).dialog) await s.page.locator('[role="dialog"] [aria-label="Close"]').filter({ visible: true }).first().tap(); // its own card may open over the page
      const o = await s.settled(); o.noRow = o.text.split('\n').find((l) => line.test(l)) || null; o.atNow ||= o.scroll === 0 && o.nowY > 0 && o.nowY < o.pointerY; // a page too short to bring Now down to the pointer shows it from its top
      const bad = o.noRow ? judge(w, id, o) : 'the page says nothing about it'; if (bad) errs.push(`${id}: ${bad}`); await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  test('Go to it, on a wait sheet, closes the sheet and puts that step at the pointer', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(P(SD)); await s.listed(); const errs = [];
    for (const id of ['P-002-criteria-2', 'P-001-stop-1', 'pr:701']) {
      await s.go(`${P(SD)}/s/wait/${encodeURIComponent(id)}`); await s.until(`the sheet of ${id}`, (o) => o.dialog);
      const b = s.page.locator('[role="dialog"]').getByText('Go to it', { exact: true }).filter({ visible: true });
      if (!await b.count()) { errs.push(`${id}: its wait sheet offers no "Go to it"`); continue; }
      await b.first().tap(); const o = await land(s); const bad = o.dialog ? 'the sheet is still open' : judge(w, id, o); if (bad) errs.push(`${id}: ${bad}`);
    }
    assert.deepEqual(errs, []);
  });

  test('its folds open and its station is marked on the map: a step inside a folded milestone is seen, not only scrolled near', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(P(SD)); await s.listed(); await tapShow(s, 'pr:701'); const o = await land(s, { gone: '#/t/' });
    assert.equal(judge(w, 'pr:701', o), null);
    const r = await s.page.evaluate(() => { const c = document.querySelector('.is-centre'); const n = c && c.dataset.row; const st = [...document.querySelectorAll('[data-k="tl-branch-map"] [data-n]')].find((e) => e.dataset.n === n); const b = st && st.getBoundingClientRect(); return { n, seen: !!b && b.right > 8 && b.left < 382 }; });
    assert.ok(r.seen, `the step's station (${r.n}) is not in the map's window`);
  });

  test('no list yet: the step\'s own card opens at once over the page; its row takes the pointer when the list has it', async (t) => {
    const w = await world(t, { speed: 10 }); const s = await (await w.phone()).open('#/t/'); await s.until('all ten steps', (o) => o.badge === '10', 20000);
    const free = w.gh.hold((e) => e.repo === SD && /\/(commits|compare|git\/blobs)|graphql/.test(e.url)); await tapShow(s, 'P-001-stop-1');
    const o = await s.until('the stop card\'s own sheet, with no list yet', (x) => x.dialog, 2500); assert.match(o.dialog, /Sample stop/); assert.equal(o.ids.length, 0);
    await s.page.locator('[role="dialog"] [aria-label="Close"]').first().tap(); free(); await s.listed(30000);
    assert.equal(judge(w, 'P-001-stop-1', await land(s)), null);
  });
  test('no list yet, and the owner has scrolled since: the row does not take the pointer from them', async (t) => {
    const w = await world(t, { speed: 10 }); const s = await (await w.phone()).open('#/t/'); await s.until('all ten steps', (o) => o.badge === '10', 20000);
    const free = w.gh.hold((e) => e.repo === SD && /\/(commits|compare|git\/blobs)|graphql/.test(e.url)); await tapShow(s, 'P-001-stop-1');
    await s.until('the stop card\'s own sheet', (x) => x.dialog, 2500); await s.page.locator('[role="dialog"] [aria-label="Close"]').first().tap();
    await s.settled(1500); await s.scrollBy(180); free(); await s.listed(30000);
    assert.notEqual(judge(w, 'P-001-stop-1', await land(s)), null, 'the step took the pointer though the owner had scrolled');
  });

  test('its row is rolled into another: the row that holds it is at the pointer, opened to show it', async (t) => {
    const w = await world(t, { speed: 20 }); const s = await (await w.phone()).open(E(SD, `${OWNER}/${SD}/commit/${w.sd.prTip}`)); await s.listed(); const o = await land(s);
    const holder = o.at.find((a) => a.id === `${OWNER}/${SD}/branch/build/builder/sample` || a.id === `${OWNER}/${SD}/commit/${w.sd.prTip}`);
    assert.ok(holder, `at the pointer: ${JSON.stringify(o.at.map((a) => a.id))}`);
    const open = await s.page.locator('[data-roll$="branch/build/builder/sample"]').getAttribute('aria-expanded'); assert.equal(open, 'true', 'the branch\'s row is opened to show its commit');
  });

  test('it no longer waits: its row is still shown, in its present state, and nothing says it could not be found', async (t) => {
    const w = await world(t, { speed: 20 }); const ph = await w.phone(); const s = await ph.open('#/t/'); await s.until('all ten steps', (o) => o.badge === '10'); await s.openWhatWaits('home');
    const href = await s.page.locator('[data-wait="P-001-stop-1"] a', { hasText: 'Show on timeline' }).getAttribute('href');
    w.commit(SD, { 'decisions/P-001/stop-1.md': 'Decision: retry\n\nReason: a sample\n', 'status/P-001.toml': '# Written only by the Orchestrator (model S-012 AC1).\nkind = "project"\nstage = 4\nstate = "dispatched"\nrole = "builder"\nlast_verdict = "none"\nplan_round = 1\nbuild_round = 1\nconfirm_used = false\nattempts = 0\nsessions = 1\nspec = "S-001"\n' }, 'Record the answer to the stop card');
    await s.until('the answered step gone from what waits', (o) => !o.waits.some((x) => x.id === 'P-001-stop-1'), 15000);
    const u = await ph.open(href); await u.listed(); const o = await land(u);
    assert.equal(judge(w, 'P-001-stop-1', o), null); assert.doesNotMatch(o.at[0].text, /Waiting for your decision/); assert.doesNotMatch(o.text, NOT_FOUND);
  });

  test('"Could not be found" is said only once the list is whole and no longer greyed', async (t) => {
    const w = await world(t, { speed: 10 }); const free = w.gh.hold((e) => e.repo === SD && /\/compare\/|graphql|path=research/.test(e.url));
    const s = await (await w.phone()).open(E(SD, `${OWNER}/${SD}/stop/queue/P-404-stop-1.md`)); await s.until('the project being read', (o) => o.grey);
    await s.wait(20000); assert.doesNotMatch((await s.look()).text, NOT_FOUND);
    free(); await s.listed(20000); await s.until('"could not be found", now the list is whole', (o) => NOT_FOUND.test(o.text));
  });

  // The cases that need a ready-made list.
  test('the list is greyed: the row is at the pointer as soon as rows show, and stays there when newer events join', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(SD); w.push(SD, 3); const s = await (await w.phone()).open('#/t/'); await s.until('all ten steps', (o) => o.badge === '10', 20000);
    const free = w.gh.hold((e) => e.repo === SD && /\/compare\//.test(e.url)); await tapShow(s, 'P-002-criteria-2');
    await s.greyed(); let o = await land(s, { held: true }); assert.equal(o.grey, true); assert.equal(judge(w, 'P-002-criteria-2', o), null);
    free(); await s.until('the three newer memos', (x) => /newer sample memo 3|Add newer memo 3/.test(x.text), 20000); o = await land(s); assert.equal(judge(w, 'P-002-criteria-2', o), null, 'the row left the pointer when newer events joined');
  });
  // join-test: S-027/J1
  test('J1: the commit that added the step\'s file is not read yet: nothing says it could not be found, and its row takes the pointer once it is', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(SD, { commit: w.sd.shas[w.sd.shas.length - 9] }); const free = w.gh.hold(history(SD, 'queue/P-002-criteria-2.md')); const more = w.gh.hold((e) => e.repo === SD && /\/compare\//.test(e.url));
    const s = await (await w.phone()).open(E(SD, `${OWNER}/${SD}/gate/queue/P-002-criteria-2.md`)); await s.greyed(); more(); await s.wait(20000); assert.ok(!(await s.frames()).some((f) => f.lost), '"could not be found" was said before the list was whole');
    free(); await s.listed(20000); assert.equal(judge(w, 'P-002-criteria-2', await land(s)), null);
  });
  test('the step is newer than the greyed list: its own card opens at once, and its row takes the pointer when the list has it', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(SD, { commit: w.sd.shas[w.sd.shas.length - 9] });
    // the set stands before the Build gate was raised; the gate is on main
    const s = await (await w.phone()).open('#/t/'); await s.until('all ten steps', (o) => o.badge === '10', 20000);
    const free = w.gh.hold((e) => e.repo === SD && /\/compare\//.test(e.url)); await tapShow(s, 'P-002-criteria-2'); await s.greyed();
    const o = await s.until('the gate\'s own card over the greyed list', (x) => x.dialog, 4000); assert.match(o.dialog, /Sample Build gate/);
    await s.page.locator('[role="dialog"] [aria-label="Close"]').filter({ visible: true }).first().tap(); free(); await s.listed(20000); assert.equal(judge(w, 'P-002-criteria-2', await land(s)), null);
  });
});
