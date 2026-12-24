// join-test: S-030/J2
// S-030 AC2: a merge that went into another branch stands on the lane of the pull request that carried it to main, by
// main's own commits; before the phone holds them, on main's line; and it moves in the one draw that ends the grey.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, wrongs, mainOf, part, not, release, sleep, SD, REPO, BUILD } from './s030-lib.mjs';

const innerOf = (w) => w.truth.filter((e) => e.inner && e.phase === BUILD);
const heights = (w, m) => Object.fromEntries(innerOf(w).map((e) => { const k = m.marks.find((x) => x.n === e.n); return [e.title, k ? Math.round(mainOf(m).y - k.y) : null]; }));
// Every frame painted: whether the page is greyed, where the inner merges stand, how tall the map is, where the row is.
const record = (s, ns, row) => s.x(([l, r]) => {
  window.__seen = []; const note = () => { const page = document.querySelector('[data-k="tl-page"]'); const svg = document.querySelector('[data-k="tl-branch-map"]'); const c = document.querySelector('[data-k="tl-map"]'); const at = [...document.querySelectorAll('[data-event]')].find((e) => e.dataset.event === r); const y = (n) => { const g = svg && [...svg.querySelectorAll('[data-n]')].find((e) => e.dataset.n === n); const k = g && g.querySelector('circle'); const b = k && k.getBoundingClientRect(); return b && b.width ? Math.round((b.y + b.height / 2 - svg.getBoundingClientRect().y) * 2) / 2 : null; };
    const o = { grey: page ? page.classList.contains('reading') : null, ys: l.map(y), h: svg ? Math.round(svg.getBoundingClientRect().height) : null, card: c ? Math.round(c.getBoundingClientRect().height) : null, row: at ? Math.round(at.getBoundingClientRect().y * 2) / 2 : null }; const k = JSON.stringify(o); if (!window.__seen.length || JSON.stringify(window.__seen[window.__seen.length - 1]) !== k) window.__seen.push(o); requestAnimationFrame(note); }; requestAnimationFrame(note);
}, [ns, row]);
const counts = (s) => s.x(() => Object.fromEntries([...document.querySelectorAll('[data-map-cut]')].map((b) => [b.dataset.mapCut, (b.textContent.match(/(\d+)\s*$/) || [])[1] || null])));
// What each cut counts on this sample on the desk before S-030 (3caa09a6), read there on 23 December 2026.
const TODAY = { all: null, you: '2', turn: '36', review: '3', research: '24', main: '30' };
const openPanel = (s) => s.x(() => { const d = document.querySelector('[data-map-panel]'); if (!d.open) d.querySelector('summary').click(); });
const cut = async (s, name) => { await openPanel(s); await s.x((n) => [...document.querySelectorAll('[data-map-cut]')].find((b) => b.textContent.trim().startsWith(n)).click(), name); let was = null; let since = 0; for (const end = Date.now() + 5000; Date.now() < end && !(was && Date.now() - since >= 500);) { const k = JSON.stringify([(await s.look()).ids, await counts(s)]); if (k !== was) { was = k; since = Date.now(); } await s.page.waitForTimeout(50); } }; // till the rows and the counts have stood still for half a second
// A new phone, greyed: the ready-made list's first part is here, its second and every live read are held back.
async function greyed(t) {
  const w = await world(t); w.ready(); const live = w.gh.hold(not(release)); const second = w.gh.hold(part(w, SD, w.set.commit, 'reads')); const p = await phone(w); const s = await p.open(); await s.greyed(30000); return { w, p, s, live, second };
}

test('S-030/J2, AC2: main\'s commits say which pull request an inner merge belongs to', { concurrency: 2 }, async (t) => {
  const all = []; const sub = (...a) => all.push(t.test(...a));
  sub('an inner merge stands on the lane of the pull request that carried it to main; brought by two in turn, on the first to reach main; main merged into a branch, on that branch\'s; brought by none, on main\'s line', async (u) => {
    const w = await world(u); const p = await phone(w); const s = await p.open(); const m = await s.atEvent(`/merge/${w.x.pulls[713].merge}`); const inner = innerOf(w); assert.equal(inner.length, 5, `the setting: ${inner.length} inner merges in the phase, not 5`); const errs = [];
    for (const e of inner) { const k = m.marks.find((x) => x.n === e.n); if (!k) { errs.push(`${e.title}: no mark`); continue; } const up = mainOf(m).y - k.y; if (!e.pr) { if (Math.abs(up) > 2) errs.push(`"${e.title}", brought by no pull request known, stands ${up.toFixed(0)} px above main`); continue; } const home = w.truth.filter((x) => x.pr === e.pr && x.phase === BUILD && !x.merge && !x.inner).map((x) => m.marks.find((y) => y.n === x.n)).filter(Boolean); if (up < 20) errs.push(`"${e.title}" stands on main, not on #${e.pr}'s lane`); else if (home.length && Math.abs(home[0].y - k.y) > 1.5) errs.push(`"${e.title}" stands on another lane than #${e.pr}'s`); }
    assert.deepEqual(errs, []); assert.deepEqual(wrongs(m, w.truth, BUILD), []); await s.page.close();
  });

  sub('a new phone: greyed, no inner merge stands on a lane; then all move in the one draw that ends the grey, and the row at the pointer stays where it is', async (u) => {
    const { w, p, s, live, second } = await greyed(u); const row = `${REPO}/merge/${w.x.pulls[712].merge}`; await s.go(`#/t/p/${encodeURIComponent(REPO)}/e/${encodeURIComponent(row)}`); await s.until('the row at the pointer, greyed', (o) => o.at.some((a) => a.id === row) && o.grey, 20000); await s.settled(); const list = innerOf(w); const map0 = await s.map(); if (map0 && map0.marks.length) { const h = heights(w, map0); assert.deepEqual(Object.entries(h).filter(([, y]) => y !== null && Math.abs(y) > 2), [], 'greyed, an inner merge already stands on a lane: nothing held says whose it is'); }
    const g0 = await s.x(() => window.__m.pointer()); await record(s, list.map((e) => e.n), row); await s.page.waitForTimeout(300); second(); await sleep(1500); live(); await s.listed(60000); await s.stillMap(); const seen = await s.x(() => window.__seen); const end = seen[seen.length - 1]; assert.equal(end.grey, false); assert.deepEqual(wrongs(await s.map(), w.truth, BUILD), []);
    const lanes = list.map((e, i) => [e, i]).filter(([e]) => e.pr).map(([, i]) => i); const states = []; for (const f of seen) if (f.h && lanes.every((i) => f.ys[i] !== null)) { const k = `${f.grey ? 'greyed' : 'read'}: ${lanes.map((i) => f.ys[i]).join(', ')} of ${f.h}`; if (states[states.length - 1] !== k) states.push(k); } assert.ok(states.filter((x) => x.startsWith('read')).length === 1, `the inner merges moved after the grey had ended, or in more than one draw: ${states.join(' | ')}`); assert.ok(states.filter((x) => x.startsWith('greyed')).length <= 1, `they moved while the page was greyed: ${states.join(' | ')}`);
    const ys = seen.filter((f) => f.row !== null).map((f) => f.row); assert.ok(Math.max(...ys) - Math.min(...ys) <= 1, `the row at the pointer stood from ${Math.min(...ys)} to ${Math.max(...ys)} px as the grey ended (card ${seen[0].card} px, then ${end.card})`); await s.settled(); const g1 = await s.x(() => window.__m.pointer()); assert.ok(Math.abs(g1.y - g0.y) <= 1, `the pointer moved ${(g1.y - g0.y).toFixed(0)} px as the grey ended`); const at = (await s.look()).at.map((a) => a.id); assert.ok(at.includes(row), `as the grey ended the pointer went to another row: ${at.join(', ')}`); assert.ok(end.h >= Math.max(...seen.map((f) => f.h || 0)) , 'the map grew shorter as the grey ended'); assert.deepEqual(p.errors, []);
  });

  sub('"Only what was merged" keeps the same rows and every cut the same counts as before S-030, the inner merges on their lanes; switched on while greyed, where the page offers it then, the same once the grey ends', async (u) => {
    const { w, s, live, second } = await greyed(u); const offered = await s.x(() => !!document.querySelector('[data-map-panel]')); const errs = []; const want = w.truth.filter((e) => e.kind === 'merge').map((e) => REPO + e.id).sort(); assert.equal(want.length, 14, 'the setting: the merges in the phases are not the sample\'s fourteen'); const merged = async () => { await cut(s, 'Only what was merged'); await s.x(() => { const d = document.querySelector('[data-map-panel]'); if (d.open) d.querySelector('summary').click(); }); };
    const check = async (when) => { const c = await counts(s); if (JSON.stringify(c) !== JSON.stringify(TODAY)) errs.push(`${when}: the cuts count ${JSON.stringify(c)}, not ${JSON.stringify(TODAY)}`); await s.unfoldAll(); const rows = [...new Set((await s.look()).ids)].filter((x) => x.startsWith(REPO)).sort(); for (const x of want) if (!rows.includes(x)) errs.push(`${when}: ${x.replace(REPO, '')} left the cut`); for (const x of rows) if (!want.includes(x)) errs.push(`${when}: ${x.replace(REPO, '')} came into the cut`); };
    if (offered) { await merged(); await check('greyed'); } second(); live(); await s.listed(60000); await s.stillMap(); if (!offered) await merged(); await check('read'); assert.deepEqual(errs, []); await s.page.close();
  });
  await Promise.all(all);
});
