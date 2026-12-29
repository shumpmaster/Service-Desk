// S-047 AC3's second limit, on every push: Service-Desk's board check with an unchanged list takes at most 5 ms of processor
// time warm, the middle of 15 runs, its answers from GitHub at their real size (7,558 files) and packed. The board check is
// the page's own, of its second opening. The other two limits need the real projects: s047-measure.mjs, run by hand at the
// Build gate. No browser. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { put, paged } from '../S-027/s027-pulls.mjs';
import { world, close, NOW, HOUR, HOME, SD } from './s047-phone.mjs';
import { deskOf, ROOT } from './s047-then.mjs';
import { record, time, kind, middle, FILES } from './s047-play.mjs';

after(close);
test('AC3: Service-Desk\'s board check at a later opening, main standing where it stood: at most 5 ms, the middle of 15 runs', { timeout: 300000 }, async (t) => {
  const w = world(); const lay = (gh) => { paged(gh); w.before(gh); put(gh, SD, [1, 2].map((n) => ({ number: 800 + n, title: `An open sample ${n}`, body: 'A sample. '.repeat(170), branch: `build/builder/open-${n}`, tip: w.head(SD), opened: NOW - n * HOUR, updated: NOW - n * HOUR, files: ['src/sample.txt'] }))); };
  const desk = await deskOf(ROOT); const l = await record(desk, { samples: w.samples, lay, hash: HOME, at: NOW, ms: 30000, count: 2 }); const checks = (o) => o.calls.filter((c) => /^board check, Service-Desk/.test(kind(c))); const first = checks(l[0])[0]; const tree = first.asks.find((a) => /git\/trees/.test(a.url)); assert.ok(tree && tree.bytes > 1.7e6, `the setting: a list of ${FILES} files, ${tree && tree.bytes} bytes`);
  const [c] = checks(l[1]); assert.ok(c, 'the setting: the second opening made no board check'); const ms = []; for (let i = -5; i < 15; i += 1) { const x = await time(desk, c); if (i >= 0) ms.push(x); } const mid = middle(ms);
  t.diagnostic(`${kind(c)}: ${mid.toFixed(1)} ms (${Math.min(...ms).toFixed(1)} to ${Math.max(...ms).toFixed(1)})`); assert.ok(mid <= 5, `${kind(c)}: ${mid.toFixed(1)} ms`);
});
