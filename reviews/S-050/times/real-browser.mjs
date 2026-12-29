import { test } from 'node:test';
import { world, SD, P, NOW, HOUR, sleep } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-027/s027-world.mjs';
import { takeStore } from '/tmp/claude-0/s/833008158648/scratchpad/bu47/tests/acceptance/S-027/s027-unfinished.mjs';
const trees = (w, from) => w.gh.log.slice(from).filter((e) => /git\/trees\//.test(e.url)).map((e) => e.repo).join(',') || 'none';
const keys = async (s) => { const d = (await takeStore(s.page)).db['desk-page-reads']; return 'v' + d.version + ' ' + d.stores.reads.map(([k, v]) => k + (v.list ? '(' + v.n + ' files, ' + v.list.length + ')' : '')).join(' | '); };
test('real', async (t) => {
  const w = await world(t, { start: NOW + 14 * HOUR, speed: 10 }); await w.putSet(SD); const p = await w.phone();
  for (const n of [1, 2, 3, 4]) {
    if (n === 3) w.push(SD, 1);
    if (n === 4) await p.context.addInitScript(() => { window.__aborted = 0; const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { const r = put.call(this, v, k); if (/#page-v4/.test(k) && !window.__gone) { window.__aborted += 1; r.onsuccess = () => { try { r.transaction.abort(); } catch { /* ended */ } }; } return r; }; const del = IDBObjectStore.prototype.delete; IDBObjectStore.prototype.delete = function (k) { if (/#tree-v/.test(k)) window.__gone = true; return del.call(this, k); }; });
    const from = w.gh.log.length; const c = w.desk.calls.length; if (n === 4) w.push(SD, 1); const s = await p.open(n === 2 ? '#/t/' : P(SD)); await s.wait(60000); await s.hide(true); await sleep(800);
    console.log('# opening', n, 'trees asked:', trees(w, from), '; first checks sent:', w.desk.calls.slice(c).filter((x) => x.path === '/api/poll' && x.body.project).slice(0, 3).map((x) => x.body.project + ':' + String(x.body.head).slice(0, 8)).join(' '));
    console.log('#   kept:', await keys(s)); if (n === 4) console.log('#   aborted, gone:', JSON.stringify(await s.page.evaluate(() => [window.__aborted, window.__gone])));
    await s.page.close();
  }
  console.log('# errors', JSON.stringify(p.errors));
});
