// S-030 AC3: the lanes' names, greys and widths, and the blue arrow that never covers a name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, label, mainOf, flatRun, lanesOf, png, rgb, far, contrast, token, hues, SD, ML, P, BUILD, REPO, noPlan } from './s030-lib.mjs';

const TITLE = { 710: 'The first sample branch, with a title longer than its place', 711: 'Beta sample branch', 712: 'Gamma sample branch', 701: 'Sample pull request: change the sample', 717: 'Theta sample branch', 718: 'Iota sample branch', 722: 'A longer sample title than twenty-two letters' };
const long = ({ m, x }) => { const c = m.work('work/nu', 54.2, 3, { say: 'Nu' }); x.pulls[722] = m.pull({ number: 722, title: TITLE[722], branch: 'work/nu', tip: c[2], from: 57.5, to: 59.5, how: 'merged' }); x.commits[722] = c; m.done(); };

test('S-030 AC3: the lanes\' names and look', { concurrency: 2 }, async (t) => {
  const w = await world(t, { more: long }); const p = await phone(w); const all = []; const sub = (...a) => all.push(t.test(...a)); const idOf = (n) => `/pull request/${n}`;

  sub('a lane\'s name is the pull request\'s title cut to 22 letters, then its number in grey; the whole title for a screen reader; never the branch\'s name; "open", "draft" and "closed" after the number', async () => {
    const s = await p.open(P(SD), { size: { width: 900, height: 900 } }); const errs = [];
    for (const [n, word] of [[711, ''], [712, ''], [722, ''], [701, 'open'], [717, 'draft'], [718, 'closed']]) {
      const m = await s.atEvent(idOf(n)); const l = label(m, n).filter((x) => x.seen); if (l.length !== 1) { errs.push(`#${n}: ${l.length} names in sight`); continue; } const { t, said, parts } = l[0]; const title = TITLE[n]; const k = t.match(/^(.*?)\s*#(\d+)\s*(.*)$/); if (!k) { errs.push(`#${n} reads "${t}"`); continue; }
      const cut = k[1].replace(/…$/, '').trimEnd(); const roomy = [711, 712, 722].includes(n); /* the others stand by the map's end, where a name may be shortened to its room */ if (!roomy && /…$/.test(k[1]) ? !title.startsWith(cut) || cut.length < 3 : title.length <= 22 ? k[1] !== title : !(/…$/.test(k[1]) && title.startsWith(cut) && k[1].length <= 23 && cut.length >= 18)) errs.push(`#${n} reads "${t}", not its title cut to 22 letters and its number`); if (k[3].trim() !== word) errs.push(`#${n} has "${k[3]}" after its number, not "${word}"`); if (!said.includes(title)) errs.push(`#${n}: a screen reader hears "${said}", not the whole title`); if (/work\//.test(`${t} ${said}`)) errs.push(`#${n}'s name shows its branch: "${t}" "${said}"`);
      const num = parts.find((x) => x.t.includes(`#${n}`)); const ink = parts.find((x) => x.t.includes(cut.slice(0, 4))); if (num && ink && (num === ink || far(rgb(num.fill), rgb(ink.fill)) < 20 || hues(rgb(num.fill)) > 24)) errs.push(`#${n}'s number is not in grey beside its title (${num.fill}, ${ink.fill})`);
    }
    assert.deepEqual(errs, []); await s.page.close();
  });

  for (const dark of [false, true]) {
    sub(`${dark ? 'dark' : 'light'}: lanes, curves and main in the library's text-2, 2 and 3 px, at least 3:1 on the card, the window, the milestone's tint and the two together; the dots never fainter; what waits keeps its colour`, async () => {
      const s = await p.open(P(SD), { dark }); const m = await s.atEvent('/gate/queue/P-002-criteria-2.md'); const errs = []; const grey = token('text-2', dark); const main = mainOf(m); const solid = m.lines.filter((l) => l.o > 0.05 && !(l.dash && l.dash !== 'none')); const lanes = solid.filter((l) => l !== main.l && Math.max(...l.pts.map((q) => q[0])) > m.view.a && Math.min(...l.pts.map((q) => q[0])) < m.view.b);
      const later = await s.atEvent(`/merge/${w.x.pulls[712].merge}`); const all2 = [main.l, ...lanes, ...later.lines.filter((l) => l.o > 0.05 && (!l.dash || l.dash === 'none'))]; const m2 = mainOf(later).l; assert.ok(all2.length > 6, `the setting: ${all2.length} lines`);
      for (const l of all2) { const isMain = l === main.l || l === m2; if (far(rgb(l.stroke), grey) > 1 || l.o < 0.99) errs.push(`a line is ${l.stroke} at ${l.o.toFixed(2)}, not ${grey}`); if (Math.abs(l.width - (isMain ? 3 : 2)) > 0.1) errs.push(`${isMain ? 'main' : 'a lane'} is ${l.width} px wide`); }
      // as painted: along each level line in sight, clear of marks and names, against what lies just over and under it
      const back = await s.map(); const img = png(await s.page.screenshot()); const clear = (x, y) => !back.marks.some((k) => Math.abs(k.x - x) < 14 && Math.abs(k.y - y) < 14) && !back.names.some((n) => n.seen && x > n.box.x - 3 && x < n.box.r + 3 && y > n.box.y - 3 && y < n.box.b + 6) && !back.arrow.some((a) => x > a.x - 3 && x < a.r + 3 && Math.abs(a.y - y) < 20); let looks = 0; const grounds = new Set(); let least = 99;
      for (const l of back.lines) { const f = flatRun(l); if (!f || f.b - f.a < 20 || (l.dash && l.dash !== 'none')) continue; for (let x = Math.max(f.a + 4, back.view.a + 6); x < Math.min(f.b - 4, back.view.b - 6); x += 7) { if (!clear(x, f.y)) continue; const px = (dy) => img.at((back.at.x + x) * 2, (back.at.y + f.y + dy) * 2); const on = px(0); for (const dy of [-6, 6]) { if (back.lines.some((o) => o !== l && o.pts.some((q) => Math.abs(q[0] - x) < 6 && Math.abs(q[1] - f.y - dy) < 4))) continue; const g = px(dy); const c = contrast(on, g); looks += 1; grounds.add(g.map((v) => Math.round(v / 3)).join()); if (c < least) least = c; if (c < 2.95) errs.push(`a line at ${x.toFixed(0)}, ${f.y.toFixed(0)} is ${c.toFixed(2)}:1 against rgb(${g})`); } } }
      assert.ok(looks > 10 && grounds.size >= 2, `the setting: ${looks} looks on ${grounds.size} grounds`); // the tint and the window, and the card
      const field = token('text-2-on-field', dark); const ink = token('ink-dot', dark); const kind = new Map(w.truth.map((e) => [e.n, e])); for (const k of later.marks) { const e = kind.get(k.n); if (!e) continue; const f = rgb(k.fill); const waits = ['3.1.31'].includes(k.n) || /waiting/i.test(e.kind) || ['gate', 'stop'].includes(e.kind) || [716, 717, 701].includes(e.pr); if (waits || hues(f) > 40 || k.w > 14) continue; /* over 14 px it is a row in view, drawn as its icon */ const want = e.merge || (e.kind === 'merge' && e.main) ? ink : field; if (far(f, want) > 2 || k.o < 0.99) errs.push(`${e.kind} ${k.n}'s dot is ${k.fill} at ${k.o}, not rgb(${want})`); }
      const bad = later.marks.find((k) => /reviews\/710\/critic/.test((kind.get(k.n) || {}).id)); if (!bad) errs.push('the failed review has no mark'); else if (hues(rgb(bad.fill)) < 40) errs.push(`the failed review's dot is ${bad.fill}, no longer in a colour of its own`); assert.deepEqual([...new Set(errs)].slice(0, 12), [], `least ${least.toFixed(2)}`); await s.page.close();
    });
  }

  sub('a project with no plan has the same greys and widths, and so has the past\'s line on the plan\'s map at Ahead', async (u) => {
    let made; const v = await world(u, { before: ({ samples, gh }) => { made = noPlan(samples[ML], gh); } }); v.plain = made.inner; const q = await phone(v); const s = await q.open(P(ML)); await s.listed(60000); const m = await s.stillMap(); const errs = []; const grey = token('text-2', false); const main = mainOf(m); for (const l of m.lines) { if (l.o <= 0.05 || (l.dash && l.dash !== 'none')) continue; if (far(rgb(l.stroke), grey) > 1 || l.o < 0.99) errs.push(`no plan: a line is ${l.stroke} at ${l.o}`); if (Math.abs(l.width - (l === main.l ? 3 : 2)) > 0.1) errs.push(`no plan: ${l === main.l ? 'main' : 'a lane'} is ${l.width} px wide`); }
    await s.go(P(SD)); await s.listed(60000); let plan = null; for (let i = 0; i < 40 && !(plan && plan.lines.length); i += 1) { await s.x(() => window.scrollTo(0, document.documentElement.scrollHeight)); await s.scrollBy(40); plan = await s.map('plan'); } assert.ok(plan, 'the plan\'s map never came at Ahead'); const past = plan.lines.filter((l) => l.o > 0.05 && (!l.dash || l.dash === 'none')).map((l) => ({ l, f: flatRun(l) })).filter((x) => x.f.b - x.f.a > 20).sort((a, b) => b.f.b - b.f.a - (a.f.b - a.f.a))[0]; if (!past) errs.push('Ahead: no line for the past'); else { if (far(rgb(past.l.stroke), grey) > 1 || past.l.o < 0.99) errs.push(`Ahead: the past's line is ${past.l.stroke}`); if (Math.abs(past.l.width - 3) > 0.1) errs.push(`Ahead: the past's line is ${past.l.width} px wide`); } assert.deepEqual([...new Set(errs)], []); await s.page.close();
  });

  sub('the blue arrow stands under a lane\'s mark and points up, above main\'s and points down, and touches no name', async () => {
    const s = await p.open(); const errs = []; let up = 0; let down = 0; const at = [...lanesOf(w.truth, BUILD).values()].flatMap((l) => [l[0], l[l.length - 1]]).concat(w.truth.filter((e) => e.phase === BUILD && !e.pr).slice(-3)); const rows = new Set(w.events.map((e) => e.id.replace(REPO, '')));
    for (const e of at.filter((x) => rows.has(x.id)).slice(0, 18)) {
      const m = await s.atEvent(e.id); const c = await s.x(() => window.__m.centre()); const k = c && m.marks.find((y) => y.n === c.n); const a = m.arrow.filter((y) => y.seen); if (!k || k.x < m.view.a + 8 || k.x > m.view.b - 8) continue; if (a.length !== 1) { errs.push(`at ${c.n}: ${a.length} arrows`); continue; } const onMain = Math.abs(k.y - mainOf(m).y) < 2; const mid = a[0].x + a[0].w / 2; if (Math.abs(mid - k.x) > 1.5) errs.push(`at ${c.n}: the arrow stands ${(mid - k.x).toFixed(0)} px beside its mark`);
      if (onMain) { down += 1; if (a[0].up || a[0].b > k.y) errs.push(`at ${c.n}, on main: the arrow ${a[0].up ? 'points up' : 'stands under the mark'}`); } else { up += 1; if (!a[0].up || a[0].y < k.y) errs.push(`at ${c.n}, on a lane: the arrow ${a[0].up ? 'stands over the mark' : 'points down'}`); }
      for (const n of m.names) if (n.seen && n.box.x < a[0].r && n.box.r > a[0].x && n.box.y + 2 < a[0].b && n.box.b > a[0].y) /* a name's box begins 2 px above its letters */ errs.push(`at ${c.n}: the arrow touches "${n.t}"`);
    }
    assert.ok(up >= 5 && down >= 3, `the setting: ${up} looks on lanes, ${down} on main`); assert.deepEqual(errs, []); await s.page.close();
  });
  await Promise.all(all); assert.deepEqual(p.errors, []);
});
