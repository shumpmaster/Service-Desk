import { test } from 'node:test';
const A=(process.env.TREE||'/tmp/claude-0/s/833008158648/scratchpad/ca35')+'/tests/acceptance/';
const { world, phone, SD, P, EV } = await import(A+'S-031/s031-lib.mjs');
test('x', { timeout: 260000 }, async (t) => { const w = await world(t, {}); if (process.env.READY) w.ready(); const p = await phone(w); const s = await p.at(P(SD)); await s.go(EV('/pull request/720')); await s.rest(); await s.page.waitForTimeout(3000); let T = Date.now(); const say = (...a) => console.log(((Date.now() - T) / 1000).toFixed(1), ...a); let last = '';
  const look = async () => { const l = await s.look(); const x = `${l.grey ? 'GREY' : 'not grey'} | ${(await s.line() || {}).t}`; if (x !== last) { last = x; say(x); } };
  await look(); const seen = new Set(); let first = 0; const free = w.gh.hold((e) => { const h = e.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(e.url); if (h) { first ||= Date.now(); const u = e.url.replace(/^.*Service-Desk/, '').slice(0, 60); if (!seen.has(u)) { seen.add(u); say('held:', u); } } return h; });
  w.commit(SD, { 'research/s031-1-memo.md': '# A later memo\n\nMilestone: M2\n\nLater.\n' }, 'Add later memo'); say('main moved');
  for (const end = Date.now() + 120000; Date.now() < end && !(first && Date.now() - first > 45000);) { await look(); await s.page.waitForTimeout(80); } free(); say('let go'); for (const end = Date.now() + 20000; Date.now() < end;) { await look(); await s.page.waitForTimeout(100); } await s.page.close(); });
