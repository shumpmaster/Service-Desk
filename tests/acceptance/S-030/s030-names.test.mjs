// S-030 AC3: the lanes' names, greys and widths, and the read step's blue ring, which never covers a name (S-049 AC1; an arrow before it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, label, mainOf, rowsOf, flatRun, lanesOf, png, rgb, far, contrast, token, hues, SEL, SD, ML, P, BUILD, REPO, OWNER, noPlan, shorts } from './s030-lib.mjs';

const TITLE = { 710: 'The first sample branch, with a title longer than its place', 711: 'Beta sample branch', 712: 'Gamma sample branch', 701: 'Sample pull request: change the sample', 717: 'Theta sample branch', 718: 'Iota sample branch', 722: 'A longer sample title than twenty-two letters' };
const long = ({ m, x }) => { const c = m.work('work/nu', 54.2, 9, { say: 'Nu' }); x.pulls[722] = m.pull({ number: 722, title: TITLE[722], branch: 'work/nu', tip: c[8], from: 63.5, to: 64, how: 'merged' }); x.commits[722] = c; m.done(); };

// Why a shortened name of the upper two rows of lanes has no right to be so, or null (S-031 AC4, L-0197). `names` are those
// two rows' names in sight, { q, top }. A gap is kept between two names, and a letter is up to 10 px wide, so up to 24 px is
// no room. A lower title may give way to its own row and to the view's edge; to the top lane only for that lane's number,
// so the top name must then have no letter of its title. Each may give way to its own lane's end too, as drawn (just before
// its merge), or, where the lane is shorter than its whole name, to that name's width from the lane's start: the page has
// kept a name to its own lane's room since before S-035, whose taller list only brings such a lane into view.
const NEAR = 24;
const wrongCut = (m, names, { q, top, lane }, need) => {
  const enough = Math.min(need + 12, NEAR); const beside = (b) => b.x > q.box.r - 1 && b.y < q.box.b && b.b > q.box.y; const free = (l) => Math.min(...l) - q.box.r; const room = Math.max(lane.b, lane.a + q.box.w + need); const ring = m.ring.filter(beside).map((a) => a.x);
  const ends = m.lines.map(flatRun).filter((f) => f && f.b - f.a > 20 && q.box.b - f.y > 16 && q.box.b - f.y <= 22.2 && f.a <= q.box.x + 4 && f.b >= q.box.r - 4).map((f) => f.b);
  if (top) { const f = free([m.view.b, room, ...ends, ...ring, ...names.filter((n) => beside(n.q.box)).map((n) => n.q.box.x)]); return f > enough ? `with ${f.toFixed(0)} px free beside it` : null; }
  const own = free([m.view.b, room, ...ring, ...names.filter((n) => !n.top && beside(n.q.box)).map((n) => n.q.box.x)]); if (own <= enough) return null;
  const over = names.filter((n) => n.top && beside(n.q.box)).sort((a, b) => a.q.box.x - b.q.box.x)[0]; const f = Math.min(own, over ? over.q.box.x - q.box.r : Infinity); if (f > enough) return `with ${f.toFixed(0)} px free beside it`;
  return /^\s*(PR )?#\d/.test(over.q.t) ? null : `for the top lane's title, not only its number: "${over.q.t}"`;
};

// Pictures of a page standing still (L-0272). The page may move itself while a picture is taken, when the rest of a read comes
// in and a heading above grows a line: that picture then shows the map elsewhere than the other one, or than the places
// read. So where the page stands is noted before `take` and after it, and if anything there changed, all of it is thrown
// away, and taken again once the page has come to rest; five tries at most. `take(m)` reads its places from `m`, the map as
// it is then. It decides by places alone, never by what a picture shows: a pale word earns no second look.
const place = (s) => s.x((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return JSON.stringify([window.scrollX, window.scrollY, document.documentElement.scrollHeight, r.x, r.y, r.width, r.height]); }, SEL.map);
async function still(s, take) {
  for (let k = 1; k <= 5; k += 1) {
    if (k > 1) { let was = ''; let same = 0; for (const end = Date.now() + 15000; same < 5 && Date.now() < end;) { const is = await place(s); same = is === was ? same + 1 : 0; was = is; await s.page.waitForTimeout(100); } await s.stillMap(); }
    const from = await place(s); const got = await take(await s.map()); if (await place(s) === from) return got;
  }
  return assert.fail('the page never stood still');
}

test('S-030 AC3: the lanes\' names and look', { concurrency: 2 }, async (t) => {
  const w = await world(t, { more: long }); const p = await phone(w); const all = []; const sub = (...a) => all.push(t.test(...a)); const idOf = (n) => `/pull request/${n}`;

  sub('a lane\'s name is the pull request\'s title cut to 22 letters, then its number in grey; the whole title for a screen reader; never the branch\'s name; "open", "draft" and "closed" after the number', async () => {
    const s = await p.open(P(SD), { size: { width: 900, height: 900 } }); const errs = []; let upper = 0; let given = 0;
    for (const [n, word] of [[711, ''], [712, ''], [722, ''], [701, 'open'], [717, 'draft'], [718, 'closed']]) {
      const m = await s.atEvent(idOf(n)); const l = label(m, n).filter((x) => x.seen); if (l.length !== 1) { errs.push(`#${n}: ${l.length} names in sight`); continue; } const { t, said, parts } = l[0]; const title = TITLE[n]; const k = t.match(/^(.*?)\s*#(\d+)\s*(.*)$/); if (!k) { errs.push(`#${n} reads "${t}"`); continue; }
      const cut = k[1].replace(/…$/, '').trimEnd(); const roomy = n === 712; /* #711's and #722's lanes are of the upper two rows, whose names share one strip since S-031: below; the others stand by the map's end, where a name may be shortened to its room */ if (!roomy && /…$/.test(k[1]) ? !title.startsWith(cut) || cut.length < 3 || k[1].length > 23 : title.length <= 22 ? k[1] !== title : !(/…$/.test(k[1]) && title.startsWith(cut) && k[1].length <= 23 && cut.length >= 18)) errs.push(`#${n} reads "${t}", not its title cut to 22 letters and its number`); if (k[3].trim() !== word) errs.push(`#${n} has "${k[3]}" after its number, not "${word}"`); if (!said.includes(title)) errs.push(`#${n}: a screen reader hears "${said}", not the whole title`); if (/work\//.test(`${t} ${said}`)) errs.push(`#${n}'s name shows its branch: "${t}" "${said}"`);
      const num = parts.find((x) => x.t.includes(`#${n}`)); const ink = parts.find((x) => x.t.includes(cut.slice(0, 4))); if (num && ink && (num === ink || far(rgb(num.fill), rgb(ink.fill)) < 20 || hues(rgb(num.fill)) > 24)) errs.push(`#${n}'s number is not in grey beside its title (${num.fill}, ${ink.fill})`);
      // The upper two rows of lanes, whose names share a strip under the buttons (S-031 AC4, L-0197): a lane that crosses
      // 60 px of the view has its number there, whatever its neighbour's title wants; and a title is whole, or cut to 22
      // letters, unless its name has no room for more.
      const two = rowsOf(m).slice(-2); const names = []; for (const [pr, es] of lanesOf(w.truth, BUILD)) { const ks = es.filter((e) => !e.merge).map((e) => m.marks.find((q) => q.n === e.n)).filter(Boolean); if (!ks.length || !two.some((y) => Math.abs(y - ks[0].y) < 2)) continue; const a = Math.max(Math.min(...ks.map((q) => q.x)), m.view.a); const b = Math.min(Math.max(...ks.map((q) => q.x)), m.view.b); const own = label(m, pr).filter((q) => q.seen && q.box.r > m.view.a && q.box.x < m.view.b); if (b - a >= 60) { upper += 1; if (!own.some((q) => q.t.includes(`#${pr}`))) errs.push(`at #${n}: #${pr}'s lane crosses ${(b - a).toFixed(0)} px of the view with no number`); } const [x0, x1] = [Math.min(...ks.map((q) => q.x)), Math.max(...ks.map((q) => q.x))]; const runs = m.lines.map(flatRun).filter((f) => f && Math.abs(f.y - ks[0].y) < 2 && f.b > x0 - 2 && f.a < x1 + 2); const lane = { a: Math.min(x0, ...runs.map((f) => f.a)), b: Math.max(x1, ...runs.map((f) => f.b)) }; names.push(...own.map((q) => ({ q, pr, top: Math.abs(ks[0].y - two[1]) < 2, lane }))); }
      for (const x of names) { const words = x.q.t.split(/\s*(?:PR )?#\d/)[0]; const whole = (w.x.pulls[x.pr] || { title: TITLE[x.pr] }).title; if (words && (!/…$/.test(words) || words.length >= Math.min(whole.length, 19))) continue; given += 1; const need = await s.x(([t2, a, b]) => window.__m.wide(t2, b) - window.__m.wide(t2, a), [x.q.t, words, whole.length <= 22 ? whole : `${whole.slice(0, 21).trimEnd()}…`]); const why = wrongCut(m, names, x, need); if (why) errs.push(`at #${n}: "${x.q.t}" is shortened ${why}`); }
    }
    assert.ok(upper >= 6 && given >= 1, `the setting: ${upper} upper lanes in view, ${given} titles that gave way`); assert.deepEqual(errs, []); await s.page.close();
  });

  for (const dark of [false, true]) {
    sub(`${dark ? 'dark' : 'light'}: lanes, curves and main in the library's text-2, 2 and 3 px, at least 3:1 on the card, the window, the milestone's tint and the two together; the dots never fainter; what waits keeps its colour`, async () => {
      const s = await p.open(P(SD), { dark }); const m = await s.atEvent('/gate/queue/P-002-criteria-2.md'); const errs = []; const grey = token('text-2', dark); const main = mainOf(m); const solid = m.lines.filter((l) => l.o > 0.05 && !(l.dash && l.dash !== 'none')); const lanes = solid.filter((l) => l !== main.l && Math.max(...l.pts.map((q) => q[0])) > m.view.a && Math.min(...l.pts.map((q) => q[0])) < m.view.b);
      const later = await s.atEvent(`/merge/${w.x.pulls[712].merge}`); const all2 = [main.l, ...lanes, ...later.lines.filter((l) => l.o > 0.05 && (!l.dash || l.dash === 'none'))]; const m2 = mainOf(later).l; assert.ok(all2.length > 6, `the setting: ${all2.length} lines`);
      for (const l of all2) { const isMain = l === main.l || l === m2; if (far(rgb(l.stroke), grey) > 1 || l.o < 0.99) errs.push(`a line is ${l.stroke} at ${l.o.toFixed(2)}, not ${grey}`); if (Math.abs(l.width - (isMain ? 3 : 2)) > 0.1) errs.push(`${isMain ? 'main' : 'a lane'} is ${l.width} px wide`); }
      // as painted: along each level line in sight, clear of marks and names, against what lies just over and under it
      const { back, img } = await still(s, async (m3) => ({ back: m3, img: png(await s.page.screenshot()) })); const clear = (x, y) => !back.marks.some((k) => Math.abs(k.x - x) < 14 && Math.abs(k.y - y) < 14) && !back.names.some((n) => n.seen && x > n.box.x - 3 && x < n.box.r + 3 && y > n.box.y - 3 && y < n.box.b + 6) && !back.ring.some((a) => x > a.x - 3 && x < a.r + 3 && y > a.y - 3 && y < a.b + 3); let looks = 0; const grounds = new Set(); let least = 99;
      /* what lies behind the top row's buttons while they show is a faint trace (S-031 AC4) */ const behind = (y) => !!back.row && back.row.on && y - 4 < back.row.b; let out = 0; let rest = 0;
      for (const l of back.lines) { const f = flatRun(l); if (!f || f.b - f.a < 20 || (l.dash && l.dash !== 'none')) continue; if (behind(f.y)) { // that stretch is left out, and the same lane is read where it comes out from under them, along its curves
        out += 1; for (let i = 3; i < l.pts.length - 3; i += 2) { const [x, y] = l.pts[i]; if (behind(y - 3) || x < back.view.a + 8 || x > back.view.b - 8 || !clear(x, y)) continue; const [dx, dy] = [l.pts[i + 3][0] - l.pts[i - 3][0], l.pts[i + 3][1] - l.pts[i - 3][1]]; const len = Math.hypot(dx, dy) || 1; if (back.lines.some((o) => o !== l && o.pts.some((q) => Math.hypot(q[0] - x, q[1] - y) < 9))) continue; const at = (k) => img.at((back.at.x + x - (dy / len) * k) * 2, (back.at.y + y + (dx / len) * k) * 2); const on = [-0.5, 0, 0.5].map(at).sort((a, b) => far(b, at(3)) - far(a, at(3)))[0]; for (const k of [-3, 3]) { const c = contrast(on, at(k)); rest += 1; if (c < least) least = c; if (c < 2.95) errs.push(`the lane behind the buttons, out from under them at ${x.toFixed(0)}, ${y.toFixed(0)}, is ${c.toFixed(2)}:1 against rgb(${at(k)})`); } } continue; }
        for (let x = Math.max(f.a + 4, back.view.a + 6); x < Math.min(f.b - 4, back.view.b - 6); x += 7) { if (!clear(x, f.y)) continue; const px = (dy) => img.at((back.at.x + x) * 2, (back.at.y + f.y + dy) * 2); const on = px(0); for (const dy of [-6, 6]) { if (back.lines.some((o) => o !== l && o.pts.some((q) => Math.abs(q[0] - x) < 6 && Math.abs(q[1] - f.y - dy) < 4))) continue; const g = px(dy / 2); const c = contrast(on, g); looks += 1; grounds.add(px(dy).map((v) => Math.round(v / 3)).join()); /* the line against its casing, 3 px away (S-031 AC4); the grounds, 6 px away */ if (c < least) least = c; if (c < 2.95) errs.push(`a line at ${x.toFixed(0)}, ${f.y.toFixed(0)} is ${c.toFixed(2)}:1 against rgb(${g})`); } } }
      assert.ok(!out || rest > 10, `the setting: ${rest} looks at the ${out} lanes behind the buttons, where they come out`); assert.ok(looks > 10 && grounds.size >= 2, `the setting: ${looks} looks on ${grounds.size} grounds`); // the tint and the window, and the card
      const field = token('text-2-on-field', dark); const ink = token('ink-dot', dark); const kind = new Map(w.truth.map((e) => [e.n, e])); for (const k of later.marks) { const e = kind.get(k.n); if (!e) continue; const f = rgb(k.fill); const waits = ['3.1.31'].includes(k.n) || /waiting/i.test(e.kind) || ['gate', 'stop'].includes(e.kind) || [716, 717, 701].includes(e.pr); if (waits || hues(f) > 40 || k.w > 14) continue; /* over 14 px it is a row in view, drawn as its icon */ const want = e.merge || (e.kind === 'merge' && e.main) ? ink : field; if (far(f, want) > 2 || k.o < 0.99) errs.push(`${e.kind} ${k.n}'s dot is ${k.fill} at ${k.o}, not rgb(${want})`); }
      const bad = later.marks.find((k) => /reviews\/710\/critic/.test((kind.get(k.n) || {}).id)); if (!bad) errs.push('the failed review has no mark'); else if (hues(rgb(bad.fill)) < 40) errs.push(`the failed review's dot is ${bad.fill}, no longer in a colour of its own`); assert.deepEqual([...new Set(errs)].slice(0, 12), [], `least ${least.toFixed(2)}`); await s.page.close();
    });
  }

  // Each word against what is really painted behind it, its casing: the same picture taken again with the letters alone
  // hidden. It is read where the letters are, and 2 px round them. "On a tint" is what lies just outside the casing, so the
  // words are looked at where a name without its casing would stand on the window's or the milestone's tint.
  for (const dark of [false, true]) {
    sub(`${dark ? 'dark' : 'light'}: every word of a lane's name, its number and "open", "draft" and "closed" with it, reads at 4.5:1 or more, on the card, the window, the milestone's tint and the two together`, async () => {
      const s = await p.open(P(SD), { dark }); await s.listed(60000); const errs = new Map(); const grounds = new Set(); const words = new Set(); let least = 99; let tinted = 0;
      for (const n of [null, 710, 711, 712, 713, 716, 722, 717, 718, 701]) {
        if (n === 717) await s.page.setViewportSize({ width: 900, height: 900 }); // room for the last lanes' whole names
        if (n === null) await s.stillMap(); else await s.atEvent(idOf(n));
        const { m, inks, inked, img } = await still(s, async (m3) => { const l = (await s.x(() => window.__m.inks())).filter((k) => k.box.r > m3.view.a && k.box.x < m3.view.b); const one = png(await s.page.screenshot()); await s.x(() => window.__m.hideNames(true)); const two = png(await s.page.screenshot()); await s.x(() => window.__m.hideNames(false)); return { m: m3, inks: l, inked: one, img: two }; });
        const clear = (x, y) => !m.marks.some((k) => Math.abs(k.x - x) < 14 && Math.abs(k.y - y) < 14) && !m.lines.some((l) => l.o > 0.05 && l.pts.some((q) => Math.abs(q[0] - x) < 4 && Math.abs(q[1] - y) < 4)) && !m.ring.some((a) => x > a.x - 2 && x < a.r + 2 && y > a.y - 2 && y < a.b + 2);
        for (const k of inks) { const seen = []; const px = (a, b, i = img) => i.at((m.at.x + a) * 2, (m.at.y + b) * 2); const from = Math.max(k.box.x, m.view.a + 2); const to = Math.min(k.box.r, m.view.b - 2); const letter = (x, y) => far(px(x, y, inked), px(x, y)) > 40;
          for (let y = k.box.y; y < k.box.b; y += 1) for (let x = from; x < to; x += 1.5) { if (!letter(x, y)) continue; for (const [a, c] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) { const g = px(x + a, y + c); const f = rgb(k.fill).slice(0, 3).map((v, i) => v * k.o + g[i] * (1 - k.o)); seen.push([contrast(f, g), g]); } }
          if (seen.length < 4) { if (k.box.x > m.view.a + 4 && k.box.r < m.view.b - 4 && !(m.row && m.row.on && k.box.y < m.row.b)) errs.set(`"${k.t.trim()}"`, [0, `"${k.t.trim()}", ${k.fill} at ${k.o.toFixed(2)}, is too faint to be made out`]); continue; } words.add(k.t.trim()); seen.sort((a, c) => a[0] - c[0]); const [c, g] = seen[Math.floor(seen.length * 0.1)];
          const round = []; for (let x = from; x < to; x += 3) for (const y of [k.box.y - 4, k.box.b + 4]) if (clear(x, y) && ![[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, e]) => far(px(x + a, y + e), px(x, y)) > 5) /* an edge or the milestone's dashed outline, not a ground */ && !(m.row && m.row.on && y < m.row.b)) round.push(px(x, y)); for (const h of round) grounds.add(h.map((v) => Math.round(v / 3)).join()); const blue = (h) => h[2] - h[0]; if (round.length && round.filter((h) => blue(h) >= 17).length * 2 > round.length) tinted += 1; /* the tints are blue; the glass alone is not, and the casing is 0 to 2 */
          if (c < least) least = c; const key = `"${k.t.trim()}"`; if (c < 4.5 && !(errs.has(key) && errs.get(key)[0] <= c)) errs.set(key, [c, `${key}, ${k.fill} at ${k.o.toFixed(2)}, reads at ${c.toFixed(2)}:1 against rgb(${g})`]); }
      }
      assert.deepEqual([...errs.values()].filter((e) => e[0] === 0).map((e) => e[1]), [], 'words that no picture shows'); const all = [...words].join(' '); for (const w2 of ['open', 'draft', 'closed', '#711']) assert.ok(all.includes(w2), `the setting: no name with "${w2}" was looked at`); assert.ok(grounds.size >= 3 && tinted >= 6, `the setting: ${grounds.size} grounds, ${tinted} words on a tint`); assert.deepEqual([...errs.values()].map((e) => e[1]).slice(0, 12), [], `least ${least.toFixed(2)}`); await s.page.close();
    });
  }

  sub('at 360 wide, on a project with no plan and short branches: no name is drawn for a lane whose line is out of the map\'s sight', async (u) => {
    let made; const v = await world(u, { before: ({ samples, gh }) => { made = shorts(samples[ML], gh); } }); v.plain = made.inner; const q = await phone(v); const s = await q.open(P(ML), { size: { width: 360, height: 740 } }); await s.listed(60000); await s.unfoldAll();
    const own = new Map((await s.look()).rows.filter((x) => x.id.startsWith(`${OWNER}/${ML}/pull request/`)).map((x) => [Number(x.id.split('/').pop()), x.row])); for (const n of made.numbers) assert.ok(own.get(n), `the setting: #${n} has no numbered row`); const errs = []; let away = 0; let near = 0; const tall = await s.x(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 0; i < 60; i += 1) { await s.x((y) => window.scrollTo({ top: y, behavior: 'instant' }), (tall * i) / 59); await s.page.waitForTimeout(120); const m = await s.stillMap({ orPlan: true }); if (!m) continue;
      for (const n of made.numbers) { const k = m.marks.find((y) => y.n === own.get(n)); if (!k) continue; const l = m.lines.filter((y) => y.o > 0.05 && y !== mainOf(m).l && y.pts.some((z) => Math.abs(z[0] - k.x) < 3 && Math.abs(z[1] - k.y) < 2)); if (!l.length) continue; const inSight = l.some((y) => y.pts.some((z) => z[0] > m.view.a && z[0] < m.view.b)); if (inSight) { near += 1; continue; } away += 1; for (const x of label(m, n)) if (x.seen && x.box.r > m.view.a && x.box.x < m.view.b) errs.push(`at ${Math.round((tall * i) / 59)} px down: "${x.t}" stands ${Math.round(x.box.x - m.view.a)} px in, and its line runs from ${Math.round(Math.min(...l[0].pts.map((z) => z[0])) - m.view.a)} to ${Math.round(Math.max(...l[0].pts.map((z) => z[0])) - m.view.a)} px of ${Math.round(m.view.b - m.view.a)}`); } }
    assert.ok(away >= 40 && near >= 10, `the setting: ${away} looks at a lane out of sight, ${near} at one in sight`); assert.deepEqual(errs.slice(0, 12), [], `${errs.length} names over empty space in ${away} looks`); await s.page.close();
  });

  sub('a project with no plan has the same greys and widths, and so has the past\'s line on the plan\'s map at Ahead', async (u) => {
    let made; const v = await world(u, { before: ({ samples, gh }) => { made = noPlan(samples[ML], gh); } }); v.plain = made.inner; const q = await phone(v); const s = await q.open(P(ML)); await s.listed(60000); const m = await s.stillMap(); const errs = []; const grey = token('text-2', false); const main = mainOf(m); for (const l of m.lines) { if (l.o <= 0.05 || (l.dash && l.dash !== 'none')) continue; if (far(rgb(l.stroke), grey) > 1 || l.o < 0.99) errs.push(`no plan: a line is ${l.stroke} at ${l.o}`); if (Math.abs(l.width - (l === main.l ? 3 : 2)) > 0.1) errs.push(`no plan: ${l === main.l ? 'main' : 'a lane'} is ${l.width} px wide`); }
    await s.go(P(SD)); await s.listed(60000); let plan = null; for (let i = 0; i < 40 && !(plan && plan.lines.length); i += 1) { await s.x(() => window.scrollTo(0, document.documentElement.scrollHeight)); await s.scrollBy(40); plan = await s.map('plan'); } assert.ok(plan, 'the plan\'s map never came at Ahead'); const past = plan.lines.filter((l) => l.o > 0.05 && (!l.dash || l.dash === 'none')).map((l) => ({ l, f: flatRun(l) })).filter((x) => x.f.b - x.f.a > 20).sort((a, b) => b.f.b - b.f.a - (a.f.b - a.f.a))[0]; if (!past) errs.push('Ahead: no line for the past'); else { if (far(rgb(past.l.stroke), grey) > 1 || past.l.o < 0.99) errs.push(`Ahead: the past's line is ${past.l.stroke}`); if (Math.abs(past.l.width - 3) > 0.1) errs.push(`Ahead: the past's line is ${past.l.width} px wide`); } assert.deepEqual([...new Set(errs)], []); await s.page.close();
  });

  sub('the blue ring stands round a lane\'s mark and round main\'s, and touches no name (S-049 AC1, in the arrow\'s place)', async () => {
    const s = await p.open(); const errs = []; let lane = 0; let main = 0; const at = [...lanesOf(w.truth, BUILD).values()].flatMap((l) => [l[0], l[l.length - 1]]).concat(w.truth.filter((e) => e.phase === BUILD && !e.pr).slice(-3)); const rows = new Set(w.events.map((e) => e.id.replace(REPO, '')));
    for (const e of at.filter((x) => rows.has(x.id)).slice(0, 18)) {
      const m = await s.atEvent(e.id); const c = await s.x(() => window.__m.centre()); const k = c && m.marks.find((y) => y.n === c.n); const a = m.ring.filter((y) => y.seen); if (!k || k.x < m.view.a + 14 || k.x > m.view.b - 14) continue; if (a.length !== 1) { errs.push(`at ${c.n}: ${a.length} rings`); continue; } if (Math.abs(k.y - mainOf(m).y) < 2) main += 1; else lane += 1;
      const [x, y, r] = [a[0].x + a[0].w / 2, a[0].y + a[0].h / 2, a[0].w / 2]; if (Math.hypot(x - k.x, y - k.y) > 1.5) errs.push(`at ${c.n}: the ring stands ${Math.hypot(x - k.x, y - k.y).toFixed(0)} px beside its mark`); if (r < k.w / 2 + 1) errs.push(`at ${c.n}: the ring is ${r.toFixed(1)} px round a mark of ${(k.w / 2).toFixed(1)}`);
      for (const n of m.names) if (n.seen) { const dx = Math.max(n.box.x - x, 0, x - n.box.r); const dy = Math.max(n.box.y + 2 - y, 0, y - n.box.b); /* a name's box begins 2 px above its letters */ if (Math.hypot(dx, dy) < r) errs.push(`at ${c.n}: the ring touches "${n.t}"`); }
    }
    assert.deepEqual(errs, []); assert.ok(lane >= 5 && main >= 3, `the setting: ${lane} looks on lanes, ${main} on main`); await s.page.close();
  });
  await Promise.all(all); assert.deepEqual(p.errors, []);
});
