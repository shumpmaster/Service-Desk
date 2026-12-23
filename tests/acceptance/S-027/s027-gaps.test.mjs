// S-027 AC2 and AC6, three things the first checks let through: a pull request merged since the set was made, on a first
// opening and a later one; the row at the pointer, with the browser's own scroll anchoring off, as on an iPhone, and on;
// and the pill's plus sign on a narrow phone. Check author, from the frozen spec, after the build's reviews; not from the
// fixes. README.md, "Added after the build".
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { world, SD, PO, P, not, release, git, head, sleep } from './s027-world.mjs';
import { append } from './s027-projects.mjs';
import { pull } from './s027-github.mjs';
import { steps } from './s027-steps.mjs';

// ---------- AC2, "never sooner": the project's pull requests ----------
const N = 712; const TITLE = 'Sample change merged since the list was made'; const MSG = `Merge pull request #${N} from shumpmaster/build/builder/merged`;
// Merged on GitHub: its branch's commit, then a merge of two parents on main.
function merged(w) {
  const r = w.samples[SD]; const main = head(r); const at = w.now() - 240000; const file = 'src/merged.txt';
  const [tip] = append(r.dir, [{ branch: 'build/builder/merged', from: main, at, message: 'Make the change that is merged later', files: { [file]: 'merged\n' } }]);
  const when = `${Math.floor((at + 60000) / 1000)} +0000`; const as = (k) => ({ [`GIT_${k}_NAME`]: 'shumpmaster', [`GIT_${k}_EMAIL`]: 'shumpmaster@agents.invalid', [`GIT_${k}_DATE`]: when }); const merge = execFileSync('git', ['-C', r.dir, 'commit-tree', `${tip}^{tree}`, '-p', main, '-p', tip, '-m', `${MSG}\n\n${TITLE}`], { encoding: 'utf8', env: { ...process.env, ...as('AUTHOR'), ...as('COMMITTER') } }).trim();
  for (const ref of ['refs/heads/main', 'refs/remotes/origin/main']) git(r.dir, ['update-ref', ref, merge]);
  w.gh.mergePull(SD, { number: N, title: TITLE, branch: 'build/builder/merged', sha: tip, merge, message: `${MSG}\n\n${TITLE}`, at, file }); w.moved(SD); return { tip, merge };
}
const asksPulls = (e) => e.repo === SD && (/pullRequests/.test(e.body || '') || /\/pulls(\?|$)/.test(e.url));
const asksMerged = (e) => asksPulls(e) && !/state=open/.test(e.url); // the read that tells of merged ones; the open ones have a check of their own
const pr = (ids) => ids.some((i) => new RegExp(`/pull request/${N}$`).test(i));

describe('S-027, after the build\'s reviews', { concurrency: 4 }, () => {
  for (const opening of ['first', 'second']) for (const how of ['answering', 'still out', 'refused']) {
    test(`AC2, a pull request merged since the set was made, on a ${opening} opening, its read ${how}: ${how === 'answering' ? 'the grey goes only with the merge and its pull request on the list' : 'the list stays grey and says why, then shows both'}`, async (t) => {
      const w = await world(t, { speed: 10 }); await w.putSet(SD); const p = await w.phone(); let m;
      if (opening === 'second') { const a = await p.open(P(SD)); await a.listed(20000); await a.wait(30000); await a.page.close(); }
      m = merged(w); let end; const free = how === 'still out' ? w.gh.hold(asksMerged) : how === 'refused' ? w.gh.fail(asksMerged, { left: 1e9, status: 403, message: 'Resource not accessible by personal access token' }) : () => {};
      const n = w.gh.log.length; const s = await p.open(P(SD)); const greyRows = (f) => f.project && f.ids.length > 0; const whole = (ids) => pr(ids) && ids.some((i) => i.includes(m.merge));
      if (how !== 'answering') {
        end = Date.now() + 13000; while (!w.gh.log.slice(n).some(asksMerged) && Date.now() < end) await sleep(40);
        const asked = w.gh.log.slice(n).some(asksMerged); await s.wait(how === 'refused' ? 20000 : 45000); const f = (await s.frames()).filter(greyRows); assert.ok(f.length, 'no row was drawn'); const early = f.find((x) => !x.grey);
        assert.ok(!early, `the grey left while the read of merged pull requests was ${how}${asked ? '' : ' (and before it was even asked for)'}; pull request ${N} ${pr(early ? early.ids : []) ? 'was' : 'was not'} on the list`); assert.ok(asked, 'the page never asked for them: it cannot know the list is true');
        assert.ok((await s.look()).asOf, 'it does not say why it is grey: no "As of" and its time, the plan\'s words for a greyed list'); free();
      }
      const o = await s.until(`the merge and pull request ${N}, the grey gone`, (x) => x.grey === false && x.now && whole(x.ids), 30000); assert.ok(o);
      const bad = (await s.frames()).filter(greyRows).find((x) => !x.grey && !whole(x.ids)); assert.ok(!bad, `the grey was gone with ${bad && [pr(bad.ids) ? null : `no pull request ${N}`, bad.ids.some((i) => i.includes(m.merge)) ? null : 'no merge'].filter(Boolean).join(' and ')} on the list`);
    });
  }

  // ---------- AC2, "The row at the pointer stays there, its folds open" ----------
  // Allowed: 1 px, measured from the pointer's mark. "There" is the pointer, the one place the sentence names. "Stays"
  // allows no movement a person could see, and 1 px is only the rounding of a scroll, which lands on whole pixels,
  // against rows whose heights need not be whole. That the mark, or the map card above it, holds still on the screen is
  // more than AC2 says, so it is not asked here (README.md).
  const noAnchor = () => { const no = CSS.supports.bind(CSS); CSS.supports = (...a) => (/overflow-anchor/i.test(a.join(':')) ? false : no(...a)); const c = new CSSStyleSheet(); c.replaceSync('*{overflow-anchor:none!important}'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, c]; }; // a sheet the page's own rules on styles let in
  const find = { 'a row': (o) => o.rows.find((r) => /\/Q-900$/.test(r.id))?.id, 'an opened fold': () => 'fold' };
  // Where it is on every painted frame, by the row's own id, or the fold's name.
  const watch = (s, id) => s.page.evaluate((k) => {
    const name = (e) => (e.querySelector('summary') || e).textContent.replace(/\s+/g, ' ').slice(0, 24); const folds = () => [...document.querySelectorAll('[data-k="tl-list"] details.tl-lv')];
    if (k === 'fold') window.__fold = name(folds().at(-1));
    const mark = () => { const c = document.querySelector('.tl-centre').getBoundingClientRect(); return c.top + c.height / 2; }; // `y`: from the mark; `top`: on the screen, told but not judged
    window.__it = () => { const e = k === 'fold' ? folds().find((x) => name(x) === window.__fold) : [...document.querySelectorAll('[data-event]')].find((x) => x.dataset.event === k); return e && e.getClientRects().length ? { y: e.getBoundingClientRect().top - mark(), top: e.getBoundingClientRect().top, open: folds().filter((x) => x.open).map(name) } : null; };
    window.__ys = []; const tick = () => { window.__ys.push(window.__it()); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }, id);
  const it = (s) => s.page.evaluate(() => window.__it());
  const reads = (n, what, anchoring, cards) => test(`AC2, a reader who has scrolled to ${what} while the list is grey, ${n} newer event${n === 1 ? '' : 's'} joining${cards ? ' and the waiting cards arriving above' : ', most of the waiting cards there already'}, scroll anchoring ${anchoring}: it stays at the pointer, its folds open`, async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(SD); if (n) w.push(SD, n); const all = (e) => e.repo === SD && not(release)(e); const free = w.gh.hold(cards ? all : (e) => e.repo === SD && /\/compare\//.test(e.url));
    const p = await w.phone(anchoring === 'off, as on an iPhone' ? { init: noAnchor } : {}); const s = await p.open(P(SD)); await s.greyed(20000); if (!cards) await s.until('the waiting cards, the list still grey', (o) => o.grey && parseInt(o.pill, 10) >= 5, 15000); await s.wait(20000); let o = await s.settled(); assert.equal(!!o.pill, !cards);
    const fold = s.page.locator('[data-k="tl-list"] details.tl-lv > summary').last(); await fold.evaluate((e) => e.scrollIntoView({ block: 'center' })); await s.scrollBy(1); await s.settled(); await fold.tap(); o = await s.settled();
    assert.equal(await s.page.evaluate(() => getComputedStyle(document.body).overflowAnchor), anchoring === 'on' ? 'auto' : 'none'); await watch(s, find[what](o)); const a0 = await it(s); assert.ok(a0, `${what} is not on the list`); let a = a0; for (let i = 0; i < 4 && Math.abs(a.y + 30) > 2; i++) { await s.scrollBy(a.y + 30); o = await s.settled(); a = await it(s); } assert.equal(o.grey, true); assert.ok(a.y > -40 && a.y < -20, `the check could not bring it to the pointer: its top is ${Math.round(a.y)} px from the mark`); assert.ok(a.open.length > 0, 'the fold did not open');
    const from = await s.page.evaluate(() => window.__ys.length); free(); await s.until('the grey gone', (x) => x.grey === false && x.pill === '9', 30000); await s.settled(); await s.wait(5000);
    const b = await it(s); assert.ok(b, `${what} is no longer on the list`); assert.ok(a.open.every((x) => b.open.includes(x)), `a fold the reader had open is shut: ${a.open.filter((x) => !b.open.includes(x))}`); assert.ok(Math.abs(b.y - a.y) <= 1, `it moved ${Math.round(b.y - a.y)} px from the pointer's mark (${Math.round(b.top - a.top)} px on the screen)`);
    const off = (await s.page.evaluate((k) => window.__ys.slice(k), from)).map((x) => !x || Math.abs(x.y - a.y) > 1); assert.ok(!off.some((x, i) => x && off[i + 1]), 'it was away from the pointer for two painted frames or more, then came back');
  });
  for (const anchoring of ['off, as on an iPhone', 'on']) for (const what of ['a row', 'an opened fold']) for (const [n, cards] of [[0, true], [3, true], [17, true], [3, false]]) reads(n, what, anchoring, cards);

  // ---------- AC6: the plus sign, on the project's pill, on a narrow phone ----------
  // Each character of the count: is it whole inside every box that clips it, on the number's own line, and next to it?
  const drawn = (sel) => {
    const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (!e) return null; const out = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) for (let i = 0; i < n.data.length; i++) { if (!n.data[i].trim()) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); let L = 0; let R = innerWidth; let T = 0; let B = innerHeight; let shown = b.width > 2 && b.height > 5;
      for (let p = n.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.visibility === 'hidden' || Number(c.opacity) < 0.5) shown = false; if (p !== document.body && p !== document.documentElement && (/hidden|clip|auto|scroll/.test(c.overflowX + c.overflowY) || p.tagName === 'SUMMARY')) { const q = p.getBoundingClientRect(); L = Math.max(L, q.left); R = Math.min(R, q.right); T = Math.max(T, q.top); B = Math.min(B, q.bottom); } }
      out.push({ ch: n.data[i], l: b.left, r: b.right, mid: (b.top + b.bottom) / 2, h: b.height, whole: shown && b.left >= L - 1 && b.right <= R + 1 && b.top + b.height * 0.2 >= T && b.bottom - b.height * 0.2 <= B }); }
    return out;
  };
  for (const [name, many] of [[SD, 8], [PO, 2], [PO, 13]]) for (const width of [360, 390]) {
    test(`AC6, the pill of ${name}${name === PO ? ', the longest project name,' : ''} at ${width} px reads "${many}+": the plus sign is on the screen, beside the number`, async (t) => {
      const w = await world(t, { speed: 10 }); // one source of that project's is still out, so its count is not yet whole
      if (name === PO) {
        const q = git(w.samples[SD].dir, ['show', `${head(w.samples[SD])}:questions/P-001-first-question.md`]); w.commit(PO, Object.fromEntries(Array.from({ length: many - 1 }, (_, i) => [`questions/P-001-narrow-question-${i + 1}.md`, q])), 'Ask sample questions');
w.gh.p[PO].pulls.push({ ...pull(PO, { number: 702, title: 'Sample pull request in another project', branch: 'build/builder/other', sha: head(w.samples[PO]), at: '2026-12-11T00:00:00Z' }), files: w.gh.p[SD].pulls[0].files });
      }
      const free = w.gh.hold((e) => e.repo === name && /\/deployments\/\d+\/statuses|\/pulls\/702\/files/.test(e.url)); const s = await (await w.phone()).open(P(name)); await s.page.setViewportSize({ width, height: 780 });
      await s.until(`"${many}+" on the pill`, (o) => o.pill === `${many}+`, 15000); const c = await s.page.evaluate(drawn, steps.counts.pill); await s.shot(`${process.env.S027_SHOTS || ''}/pill-${name}-${many}-${width}.png`).catch(() => {}); free(); const plus = c.find((x) => x.ch === '+'); const last = c.filter((x) => /\d/.test(x.ch)).at(-1);
      assert.ok(plus && last && Math.abs(plus.mid - last.mid) <= last.h / 2, `the plus sign is on another line than the number, ${plus && Math.round(plus.mid - last.mid)} px away${plus && plus.whole ? '' : ', and out of sight'}`);
      assert.ok(c.every((x) => x.whole), `cut off, or off the screen: ${c.filter((x) => !x.whole).map((x) => x.ch).join('')} of "${many}+"`); assert.ok(plus.l >= last.r - 2 && plus.l - last.r <= last.h, `the plus sign is ${Math.round(plus.l - last.r)} px from the number`);
    });
  }
});
