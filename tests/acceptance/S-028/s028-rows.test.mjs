// S-028 AC7 and J2: which rows are coloured, and how, read off the picture. Two ways in. Records of every kind and state
// are handed to the desk's own screens (the `view` case S-018 fixed: tests/acceptance/S-018/d2-README.md) and what they
// draw is put in the real page, under the desk's own styles; and the real page reads real records of its own. A colour is
// what the picture shows, never a class. Check author, from the frozen spec, before any work exists. Red today: no row
// has any colour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { world, phone, SD, ML, P, OWNER, ROOT, NOW, token, over, far, contrast, rgb, commitTo, answered, askedByMerge, git } from './s028-lib.mjs';
import { KINDS, STATES } from './s028-values.mjs';

const REPO = `${OWNER}/${SD}`; const FILL = { amber: 'status-wait-tag-bg', red: 'status-bad-wash' }; const TAG = { amber: 'status-wait-tag', red: 'status-bad-tag' };
const paper = (dark) => token('ground', dark); const want = (c, dark) => over(c ? token(FILL[c], dark) : paper(dark), paper(dark));
const WORD = { failed: 'Failed', 'waiting on you': 'Waiting for your decision' };

// ---------- records handed to the desk's screens ----------
let at = 0;
// A session's start and its handover are listed only where the record places them: `reconstructed` does.
function rec(kind, state, x = {}) { at += 1; const id = `${REPO}/${kind}/${x.source || `s${at}`}`; return { id, project: REPO, kind, kind_name: kind === 'other' ? 'note' : null, title: x.title || `Sample ${kind}, ${state}`, plain_title: 'not recorded', outcome: 'not recorded', state, state_word: state[0].toUpperCase() + state.slice(1), who: 'not recorded', on_behalf_of: null, writer: 'GitHub', occurred_at: new Date(Date.parse('2026-12-01T10:00:00Z') + at * 6e5).toISOString().replace('.000', ''), recorded_at: 'not recorded', offset_known: true, piece: 'not recorded', milestones: 'not recorded', session: 'not recorded', number: null, source: 'https://github.com/x/y', links: [], reconstructed: /^(session start|handover)$/.test(kind), supported_by: [], kept: 'kept', waits_on_owner: state === 'waiting on you', follows: [], rolls_into: x.into || null, expect: x.expect }; }
// J2, as the frozen spec words it, for a record on no waiting list.
const colour = (e) => (e.state === 'waiting on you' ? 'amber' : (e.kind === 'check' || e.kind === 'deploy') && e.state === 'failed' ? 'red' : null);
function drawn(events) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's028-')); const f = path.join(dir, 'case.json'); const out = path.join(dir, 'out.json');
  try {
    fs.writeFileSync(f, JSON.stringify({ case: 'S028-rows', kind: 'view', now: '2026-12-10T10:00:00Z', projects: [], events: events.map(({ expect, ...e }, i) => ({ ...e, occurred_at: new Date(Date.parse('2026-12-01T10:00:00Z') + i * 6e5).toISOString().replace('.000', '') })), address: `#/t/p/${encodeURIComponent(REPO)}`, do: ['open folds', ...Array(8).fill('load earlier')], device: { last_look: null } }));
    const p = spawnSync(process.execPath, [path.join(ROOT, 'tests/desk/S-018/adapter.mjs'), f, out], { encoding: 'utf8', cwd: ROOT }); if (!fs.existsSync(out)) throw new Error(`the adapter wrote nothing: ${p.stderr.slice(-400)}`);
    const o = JSON.parse(fs.readFileSync(out, 'utf8')); if (!(o.result && o.result.html)) throw new Error(`the adapter drew nothing: ${o.error}`); return o.result.html;
  } finally { fs.rmSync(dir, { recursive: true }); }
}
// The desk's page as it stands, its styles kept and its scripts taken out, so nothing draws over what is handed.
async function handed(ph, events, o = {}) {
  ph.ready ||= (async () => { const d = await ph.open(P(ML)); ph.shell = await d.x(() => { const at = (e) => [...e.attributes].map((a) => `${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join(' '); const m = document.querySelector('main'); return { html: at(document.documentElement), body: at(document.body), main: at(m), links: [...document.querySelectorAll('link[rel="stylesheet"],meta[name]')].map((l) => l.outerHTML).join(''), more: [...document.querySelectorAll('style')].map((e) => e.textContent).join('\n') }; }); await d.page.close(); ph.bodies = new Map(); await ph.context.route('**/handed-*', (r) => r.fulfill({ contentType: 'text/html', body: ph.bodies.get(new URL(r.request().url()).pathname.slice(1)) })); })(); await ph.ready; // once: two tests share this browser, and a page closing under a new route breaks both
  const k = ph.shell; const body = `<!doctype html><html ${k.html}><head><meta charset="utf-8">${k.links}<style>${k.more}</style></head><body ${k.body}><main ${k.main}>${drawn(events)}</main></body></html>`;
  at += 1; const name = `handed-${at}`; ph.bodies.set(name, body); const s = await ph.open(name, { ...o, wait: false, speed: 1, events }); if (o.size) await s.page.setViewportSize(o.size); await s.page.waitForLoadState('load'); await s.page.waitForTimeout(400); return s;
}

// ---------- a row, off the picture ----------

const rects = (s, ids) => s.x((l) => { const X = window.__x; const c = document.querySelector('main').getBoundingClientRect(); const top = Math.max(0, ...[...document.querySelectorAll('main *')].filter((e) => /fixed|sticky/.test(getComputedStyle(e).position) && X.shown(e)).map((e) => e.getBoundingClientRect()).filter((r) => r.y < innerHeight * 0.2 && r.width > innerWidth / 5).map((r) => r.bottom)); const m = [...document.querySelectorAll('.tl-centre')].find(X.shown); const mr = m && m.getBoundingClientRect(); return { at: mr ? mr.y + mr.height / 2 : -1e4, left: c.left, right: c.right, top, y: scrollY, rows: [...document.querySelectorAll('main [data-event]')].filter((e) => l.includes(e.dataset.event) && X.shown(e)).map((e) => {
  const r = X.box(e.getBoundingClientRect()); const runs = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentElement; if (!n.textContent.trim() || !X.shown(p) || p.closest('svg')) continue; const q = document.createRange(); q.selectNodeContents(n); const b = X.box(q.getBoundingClientRect()); let bg = null; for (let x = p; x && x !== e; x = x.parentElement) { const k = getComputedStyle(x).backgroundColor; if (!X.clear(k)) { bg = k; break; } } if (b.w > 0.5) runs.push({ t: n.textContent.replace(/\s+/g, ' ').trim(), box: b, color: getComputedStyle(p).color, bg, op: (() => { let o = 1; for (let x = p; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; })() }); }
  return { id: e.dataset.event, centre: e.classList.contains('is-centre'), r, runs, words: X.words(e) }; }) }; }, ids);
const pick = (img, x, y) => img.at(x, y).slice(0, 3); const near = (a, b, d = 7) => far(a, b) <= d;
function mode(img, x0, x1, y0, y1) { const m = new Map(); const dx = x1 - x0 > 40 ? 5 : 1; const dy = y1 - y0 > 40 ? 3 : 1; for (let y = y0; y < y1; y += dy) for (let x = x0; x < x1; x += dx) { const k = pick(img, x, y).join(); m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); }
// What the picture shows of a row: the colour behind it at the screen's left and right edges and most of the way
// between; the band at its left edge, from top to bottom, in runs; where it was tagged.
function seen(img, box, L, R) {
  const [a, b] = [Math.round((box.y + 4) * 2), Math.round((box.b - 4) * 2)]; const l = Math.round(L * 2); const r = Math.round(R * 2); const run = []; for (let y = Math.max(0, Math.round((box.y - 16) * 2)); y < Math.min(img.h, Math.round((box.b + 16) * 2)); y += 1) { const c = pick(img, l + 2, y); const q = run[run.length - 1]; if (q && near(q.c, c, 5)) q.n += 1; else run.push({ c, y: y / 2, n: 1 }); }
  return { left: mode(img, l, l + 5, a, b), right: mode(img, r - 5, r, a, b), mid: mode(img, l, r, a, b), run };
}
const px = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
// A row with no colour stands on the ground, or, since S-035, on a card's white: in its middle alone, never at its edges.
function judgeRow(v, c, dark, name) { const w = want(c, dark); const e = []; for (const k of ['left', 'mid', 'right']) if (!near(v[k], w) && !(k === 'mid' && !c && near(v[k], token('surface', dark)))) e.push(`${name}: ${c || 'no'} colour wanted, ${px(w)}; at its ${k === 'mid' ? 'middle' : `${k} edge`} it is ${px(v[k])}`); return e; }
// Each row looked at away from the pointer, the bar and the bands at the page's top and foot, many to a picture.
async function look(s, ids, each) {
  const todo = new Set(ids); const errs = []; const H = await s.x(() => innerHeight); const free = await s.x(() => { const c = [...document.querySelectorAll('.tl-centre')].find(window.__x.shown); const p = c ? c.getBoundingClientRect() : null; const tops = [...document.querySelectorAll('main *')].filter((e) => /fixed|sticky/.test(getComputedStyle(e).position) && window.__x.shown(e) && !e.closest('.tl-centre')).map((e) => e.getBoundingClientRect()); return { at: p ? p.y + p.height / 2 : -1e4, foot: Math.min(innerHeight, ...tops.filter((r) => r.y > innerHeight * 0.6).map((r) => r.y)) }; }); const b = await s.bar(); const bar = (b.there && b.touch && b.touch.x < (await s.x(() => document.querySelector('main').getBoundingClientRect().right)) && b.touch) || { y: -1e4, b: -1e4 };
  const looks = async (y) => { // every row still to do that is clear of all of it, with the page at y
    await s.to(y); await s.page.waitForTimeout(80); const o = await rects(s, [...todo]); const ok = o.rows.filter((r) => r.r.y > o.top + 44 && r.r.b < free.foot - 44 && !(r.r.y - 24 < o.at && r.r.b + 24 > o.at) && !r.centre && !(r.r.b > bar.y - 2 && r.r.y < bar.b + 2)); if (!ok.length) return; let bad = []; for (let i = 0; i < 3; i += 1) { const img = await s.pixels(); bad = ok.flatMap((r) => each(img, r, o)); if (!bad.length) break; await s.page.waitForTimeout(500); } ok.forEach((r) => todo.delete(r.id)); errs.push(...bad); // looked at again before it counts: a busy machine draws late
  };
  for (let k = 0; k < 4 && todo.size; k += 1) for (const id of ids) { if (!todo.has(id)) continue; let o = await rects(s, [id]); if (!o.rows.length) { await s.unfold(); o = await rects(s, [id]); } if (!o.rows.length) continue; const { r, id: me } = o.rows[0]; const top = r.y + o.y; for (const y of [o.y, top - 300, top - o.top - 48, top - Math.max(o.at, bar.b) - 28, top - free.foot + r.h + 50, top - o.at + r.h + 28, top - bar.y + r.h + 6, H > 1500 ? top - 420 : 0].map((v) => v + k * 9)) { if (!todo.has(me)) break; await looks(Math.max(0, y)); } }
  for (const id of todo) errs.push(`${id}: no row to look at`); return errs;
}
const MATRIX = () => KINDS.flatMap((k) => STATES.map((st) => rec(k, st)));
const SPECIAL = () => [
  rec('check', 'failed', { source: 'status-11', title: 'owner-verdict', expect: null }), rec('check', 'failed', { source: 'status-12', title: 'owner-verdict: Owner requested changes', expect: null }), rec('check', 'failed', { source: 'status-13', title: 'owner-verdict: error working out the owner\'s state', expect: null }), rec('check', 'failed', { source: 'status-14', title: 'owner-questions: error reading the questions', expect: 'red' }), rec('check', 'done', { source: 'status-15', title: 'owner-questions' }), rec('check', 'failed', { source: 'status-16', title: 'ci: owner-verdict could not be read', expect: 'red' }), rec('check', 'failed', { source: 'run-17', title: 'owner-verdict', expect: 'red' }), rec('check', 'failed', { source: 'status-18', title: 'owner-verdicts', expect: 'red' }),
  rec('new kind', 'failed', { expect: null }), rec('deploy', 'waiting on you', { expect: 'amber' }), rec('check', 'passed', { source: 'run-19', expect: null }), rec('check', 'waiting on you', { source: 'status-20', title: 'owner-verdict', expect: 'amber' }),
].flatMap((e) => [e, rec('commit', 'done')]);

test('S-028 AC7, J2: the coloured rows', { concurrency: 2 }, async (t) => {
  const line = (item, session, time, verdict) => JSON.stringify({ item, prev: '0'.repeat(64), record: 'reviews/S-001/checks.txt', result: 'ok', role: 'checks', session, time, trigger: 'outcome', verdict });
  const w = await world(t, { before: ({ samples, gh }) => {
    const r = samples[SD]; const log = 'dispatch-log/2026-12.jsonl'; const old = execFileSync('git', ['-C', r.dir, 'show', `main:${log}`], { encoding: 'utf8' });
    commitTo(r, { [log]: `${old}${line('P-001', 'P-001:build-to-checks:2026-12-15T07:14:54Z', '2026-12-15T07:20:21Z', 'FAIL')}\n${line('P-001', 'P-001:build-to-checks:2026-12-16T07:14:54Z', '2026-12-16T07:20:21Z', 'PASS')}\n`, 'reviews/S-001/checks.txt': 'Verdict: PASS\n', 'reviews/S-002/plan.md': 'Verdict: FAIL\n\nReviewer: critic\nSpec: S-002\n\nOne finding.\n' }, NOW - 5 * 36e5, 'Orchestrator run: record the checks and a review'); gh.move(SD);
  } }); w.all = 9; const ph = await phone(w); await (await ph.open('#/t/')).page.close(); const all = []; const sub = (...a) => all.push(t.test(...a));
  const REAL = (o) => ({ [o.ids.find((i) => /\/check\/.*jsonl:4$/.test(i))]: 'red', [o.ids.find((i) => /\/check\/.*jsonl:5$/.test(i))]: null, [`${REPO}/review/reviews/S-002/plan.md`]: null, [`${REPO}/gate/queue/P-002-criteria-2.md`]: 'amber', [`${REPO}/stop/queue/P-001-stop-1.md`]: 'amber', [`${REPO}/pull request/701`]: 'amber' });

  // join-test: S-028/J2
  for (const dark of [false, true]) {
    sub(`J2: every kind in every state, and each awkward record, ${dark ? 'dark' : 'light'}: amber, red or none, from one edge of the screen to the other`, async () => {
      const events = [...MATRIX(), ...SPECIAL()]; const by = new Map(events.map((e) => [e.id, e])); const s = await handed(ph, events, { dark, size: { width: 390, height: 2600 } }); const amberLine = over(token('status-wait-arc', dark), want('amber', dark));
      const errs = await look(s, events.map((e) => e.id), (img, r, o) => {
        const e = by.get(r.id); const c = e.expect === undefined ? colour(e) : e.expect; const n = `${e.kind}, ${e.state}${e.expect === undefined ? '' : ` ("${e.title}")`}`; const v = seen(img, r.r, o.left, o.right); if (e.kind === 'handover') v.mid = v.left; /* its own card stands in the middle of its row */ const out = judgeRow(v, c, dark, n); if (out.length || !c) return out;
        const band = v.run.filter((x) => !near(x.c, paper(dark), 3)); if (band[0].y > r.runs[0].box.y - 1 || band[band.length - 1].y + band[band.length - 1].n / 2 < r.runs[r.runs.length - 1].box.b) out.push(`${n}: its colour stands from ${band[0].y} for words from ${r.runs[0].box.y} to ${r.runs[r.runs.length - 1].box.b}`);
        if (c === 'amber') { const [a, z] = [band[0], band[band.length - 1]]; if (!near(a.c, amberLine, 10) || !near(z.c, amberLine, 10) || a.n > 3 || z.n > 3) out.push(`${n}: no 1 px line at its top and bottom: ${px(a.c)} for ${a.n / 2} px, ${px(z.c)} for ${z.n / 2} px`); } else if (band.length !== 1) out.push(`${n}: more than its one colour: ${band.map((x) => px(x.c)).join(', ')}`);
        return out;
      });
      await s.page.close(); assert.deepEqual([...new Set(errs)].slice(0, 20), []);
    });
  }

  sub('AC7: colour is never the only sign: the tag\'s words on a ground of their own, the mark on the icon, and a commit\'s tag; every word 4.5:1 and every mark 3:1, light and dark', async () => {
    const errs = []; for (const dark of [false, true]) {
      const events = KINDS.slice(0, 11).flatMap((k) => [rec(k, 'waiting on you'), rec(k, 'done'), rec(k, 'failed'), rec(k, 'done')]); const by = new Map(events.map((e) => [e.id, e])); const s = await handed(ph, events, { dark, size: { width: 390, height: 2600 } }); const surface = over(token('surface', dark), paper(dark));
      errs.push(...await look(s, events.filter((e) => WORD[e.state]).map((e) => e.id), (img, r) => {
        const e = by.get(r.id); const c = colour(e); const n = `${dark ? 'dark' : 'light'}, ${e.kind}, ${e.state}`; const out = []; const tag = r.runs.find((x) => x.t === WORD[e.state] || (e.state !== 'failed' && x.t === 'Waiting on you')); if (!tag) return [`${n}: no tag says so: ${r.words}`]; const under = want(c, dark);
        if (c) { const g = mode(img, Math.round(tag.box.x * 2), Math.round(tag.box.r * 2), Math.round((tag.box.y + 1) * 2), Math.round((tag.box.b - 1) * 2)); if (!near(g, surface)) out.push(`${n}: its tag stands on ${px(g)}, not on surface ${px(surface)}`); }
        for (const x of r.runs) { const g = x.bg ? over(rgb(x.bg), under) : under; const k = contrast(over(rgb(x.color), g), g); if (c && k < 4.5) out.push(`${n}: "${x.t}" is ${k.toFixed(2)}:1`); }
        if (e.kind !== 'commit') { const x1 = Math.round((tag.box.x - 6) * 2); const mark = token(e.state === 'failed' ? 'status-bad' : 'status-wait', dark); let hits = 0; let best = 0; for (let y = Math.round(r.r.y * 2); y < Math.round(r.r.b * 2); y += 1) for (let x = 60; x < x1; x += 1) { const p = pick(img, x, y); if (near(p, mark, 40)) hits += 1; if (near(p, mark, 90)) best = Math.max(best, contrast(p, under)); } if (hits < 5) out.push(`${n}: no mark in the state's colour on its icon`); else if (best < 3) out.push(`${n}: its mark is ${best.toFixed(2)}:1`); }
        return out;
      })); await s.page.close();
    }
    assert.deepEqual([...new Set(errs)].slice(0, 20), []);
  });

  sub('AC7: a coloured row\'s words do not move: the same places and the same height as a row of the same words with no colour', async () => {
    const pair = [[rec('check', 'failed', { title: 'One sample thing' }), rec('review', 'failed', { title: 'One sample thing' })], [rec('deploy', 'failed', { title: 'One sample thing' }), rec('research', 'failed', { title: 'One sample thing' })], [rec('check', 'failed', { source: 'status-31', title: 'ci: one sample status that says rather a lot, on two lines of the row' }), rec('check', 'failed', { source: 'status-32', title: 'owner-verdict: one sample status that says rather a lot, on two lines' })]]; const s = await handed(ph, pair.flat()); const o = await rects(s, pair.flat().map((e) => e.id)); const errs = [];
    // On the first line only the heights: since S-035 the state follows the kind's word, and "Check" is narrower than
    // "Review". That a colour moves no word there is held on one and the same row by S-035's s035-band.
    for (const [a, b] of pair) { const [p, q] = [a, b].map((e) => o.rows.find((r) => r.id === e.id)); const f = (r) => r.runs.slice(1).map((x) => [Math.abs(x.box.y - r.runs[0].box.y) < 8 ? 'the first line' : Math.round(x.box.x - r.r.x), Math.round(x.box.y - r.runs[0].box.y)].join()).concat(`${Math.round(r.runs[0].box.x)} high ${Math.round(r.r.h)}`); if (f(p).join(' ') !== f(q).join(' ')) errs.push(`${a.kind} against ${b.kind}: ${f(p).join(' ')}; ${f(q).join(' ')}`); }
    const first = o.rows.find((r) => r.id === pair[0][0].id).r; await s.to(Math.max(0, first.y + o.y - 300)); const now = (await rects(s, [pair[0][0].id])).rows[0]; const v = seen(await s.pixels(), now.r, 0, 390); errs.push(...judgeRow(v, 'red', false, 'the failed check')); await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC7: a rolled-up row takes its own colour, never a step\'s inside it, and its line says "1 failed" or "2 failed" first, unless it gives the checks that passed; a failed step among its others still shows', async () => {
    const m = (k, st = 'done') => rec(k, st); const A = m('merge'); const B = m('commit'); const C = m('merge'); const D = m('pull request'); const E0 = m('merge'); const F0 = m('deploy', 'failed');
    const into = (e, k, st, x = {}) => rec(k, st, { into: e.id, ...x }); const events = [A, into(A, 'review', 'failed'), into(A, 'review', 'passed'), into(A, 'commit', 'done'), B, into(B, 'check', 'failed'), into(B, 'check', 'passed'), C, into(C, 'research', 'failed'), into(C, 'research', 'failed'), into(C, 'commit', 'done'), D, into(D, 'commit', 'done'), E0, into(E0, 'deploy', 'failed'), into(E0, 'commit', 'done'), F0, into(F0, 'commit', 'done')]; const G = m('merge'); events.push(G, into(G, 'check', 'passed'), into(G, 'check', 'passed'), into(G, 'review', 'failed', { title: 'Sample review' }), into(G, 'research', 'done', { title: 'Sample research' }));
    const wait = into(A, 'gate', 'waiting on you'); events.push(wait); const s = await handed(ph, events, { size: { width: 390, height: 1800 } }); const errs = await look(s, [A, B, C, D, E0, F0, G].map((e) => e.id), (img, r, o) => judgeRow(seen(img, r.r, o.left, o.right), r.id === F0.id ? 'red' : null, false, `the ${r.id.split('/').slice(2).join('/')} row with steps inside`));
    const l = await s.x((ids) => ids.map((id) => { const e = [...document.querySelectorAll('main [data-event]')].find((x) => x.dataset.event === id); const b = [...e.querySelectorAll('button,summary')].find((x) => /Show|Hide/.test(x.textContent)); return b ? window.__x.words(b) : ''; }), [A, B, C, D, E0, F0, G].map((e) => e.id));
    const say = (i, re) => { if (!re.test(l[i])) errs.push(`its line reads "${l[i]}", not ${re}`); }; say(1, /^\d of \d checks passed/); say(2, /^2 failed\b/); say(4, /^1 failed\b/); say(6, /checks passed\b.*\bfailed\b/); if (/failed|waiting/.test(l[3])) errs.push(`a line with nothing failed or waiting inside reads "${l[3]}"`); if (/failed|waiting/.test(l[5])) errs.push(`a failed deploy's own state is told as a step inside it: "${l[5]}"`);
    const own = (await rects(s, [wait.id])).rows.length; if (own ? !/^1 failed\b/.test(l[0]) : !/1 waiting on you/.test(l[0])) errs.push(`its line reads "${l[0]}", with a failed step inside it${own ? '' : ' and one that waits'}`); await s.page.close(); assert.deepEqual(errs, []);
  });

  sub('AC7: more contrast adds a 1 px line at top and bottom in the tag\'s colour, both kinds; in forced colours the lines stay and the fill goes', async () => {
    const errs = []; const events = [rec('commit', 'done'), rec('check', 'failed'), rec('commit', 'done'), rec('gate', 'waiting on you'), rec('commit', 'done')]; const two = [events[1], events[3]];
    for (const dark of [false, true]) { const s = await handed(ph, events, { dark, media: { contrast: 'more' } }); errs.push(...await look(s, two.map((e) => e.id), (img, r, o) => { const c = r.id === two[0].id ? 'red' : 'amber'; const v = seen(img, r.r, o.left, o.right); const l = over(token(TAG[c], dark), want(c, dark)); const band = v.run.filter((x) => !near(x.c, paper(dark), 3)); const [a, z] = [band[0], band[band.length - 1]]; const out = judgeRow(v, c, dark, c); if (!a || !near(a.c, l, 12) || !near(z.c, l, 12) || a.n > 3 || z.n > 3) out.push(`more contrast, ${dark ? 'dark' : 'light'}, ${c}: its lines are ${a && px(a.c)} and ${z && px(z.c)}, not ${px(l)}`); return out; })); await s.page.close(); }
    const s = await handed(ph, events, { media: { forcedColors: 'active' } }); errs.push(...await look(s, two.map((e) => e.id), (img, r, o) => { const v = seen(img, r.r, o.left, o.right); const page = v.run[0].c; const out = []; if (!near(v.left, page) || !near(v.mid, page)) out.push('forced colours: the fill is still there'); const lines = v.run.filter((x) => !near(x.c, page, 20)); if (lines.length !== 2 || lines.some((x) => x.n > 4)) out.push(`forced colours: ${lines.length} lines at its edges, not 2`); return out; })); await s.page.close(); assert.deepEqual(errs, []);
  });

  // join-test: S-028/J2
  sub('J2, from real records: amber for the gate, the stop and an open pull request on the waiting list; red for a failed check that a later one passes; none for a failed review whose card waits, the later pass, headings, Now, At work or what is ahead; on a phone and on a computer', async () => {
    const errs = []; for (const size of [null, { width: 1280, height: 900 }]) {
      const s = await ph.open(P(SD)); if (size) { await s.page.setViewportSize(size); await s.page.waitForTimeout(300); } await s.unfold(); const o = await s.look(); const REALS = REAL(o); if ('undefined' in REALS) errs.push('the sample\'s own checks have no rows, so this shows nothing');
      errs.push(...await look(s, Object.keys(REALS), (img, r, q) => judgeRow(seen(img, r.r, q.left, q.right), REALS[r.id], false, `${size ? 'computer' : 'phone'}, ${r.id.slice(REPO.length + 1)}`)));
      if (!size) { // everything that is no event's row
        const other = await s.x(() => window.__x.all('main [data-row]').filter((e) => !e.dataset.event && !e.querySelector('[data-event]') && window.__x.shown(e)).map((e) => { const r = e.getBoundingClientRect(); return { n: `${e.dataset.row} "${window.__x.words(e).slice(0, 30)}"`, y: r.y + scrollY, h: r.height }; })); let last = -1e9; const pages = []; for (const e of other.sort((a, b) => a.y - b.y)) { if (e.y - last > 200) { last = e.y; pages.push([e]); } else pages[pages.length - 1].push(e); }
        for (const p of pages) { await s.to(Math.max(0, p[0].y - 260)); const y = await s.x(() => scrollY); const img = await s.pixels(); for (const e of p) { const [a, b] = [(e.y - y + 2) * 2, (Math.min(e.y + e.h, e.y + 60) - y - 2) * 2].map(Math.round); if (a < 500 || b > 1400 || b <= a) continue; for (const x of [0, 385]) { const g = mode(img, x * 2, x * 2 + 5, a, b); for (const c of ['amber', 'red']) if (near(g, want(c, false), 3)) errs.push(`${e.n} is ${c}`); } } }
      }
      await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  // A question's step on the timeline is the commit that asked it, the row S-027's Show on timeline opens. Its own state is
  // "done", so the waiting list alone says that it waits.
  sub('AC7: a waiting question\'s row, the commit that asked it, is amber and says so in words; rolled into a merge it counts as "1 waiting on you" there; answered, it loses all three', async (u) => {
    const v = await world(u); const { tip, merge } = askedByMerge(v, SD, 'P-001-merged-question', 733); v.all = 11; const by = (name) => git(v.sd.dir, ['log', '--diff-filter=A', '--format=%H', 'main', '--', `questions/${name}.md`]).trim().split('\n').pop(); const row = (sha) => `${REPO}/commit/${sha}`;
    const first = row(by('P-001-first-question')); const second = row(by('P-001-second-question')); const old = row(by('P-001-answered-question')); const inside = row(tip); const holds = `${REPO}/merge/${merge}`; const p = await phone(v); const s = await p.open(P(SD));
    await s.x((f) => { window.__s028filed = f; }, { 'P-001-first-question': { sha: first }, 'P-001-second-question': { sha: second }, 'P-001-merged-question': { sha: inside, into: holds } }); // for the stand-in alone
    const errs = []; const says = /Waiting (on you|for your decision)/; const show = () => s.x((id) => { const b = [...document.querySelectorAll('main [data-event]')].find((e) => e.dataset.event === id).querySelector('button[aria-expanded]'); if (b.getAttribute('aria-expanded') === 'false') b.click(); }, holds);
    const line = () => s.x((id) => { const b = [...document.querySelectorAll('main [data-event]')].find((e) => e.dataset.event === id).querySelector('button[aria-expanded]'); return window.__x.words(b); }, holds);
    const judge = async (when, want) => {
      await s.unfold(); await show(); await s.page.waitForTimeout(300); errs.push(...await look(s, Object.keys(want), (img, r, o) => { const n = `${when}, ${r.id === holds ? 'the merge that brought a question' : r.id === inside ? 'the question inside it' : r.id === first ? 'the first question' : r.id === second ? 'the second question' : 'a question answered long ago'}`; const e = judgeRow(seen(img, r.r, o.left, o.right), want[r.id], false, n); const own = r.id === holds ? r.runs.slice(0, 3).map((x) => x.t).join(' ') : r.words; if (says.test(own) !== (want[r.id] === 'amber')) e.push(`${n} ${want[r.id] ? 'does not say that it waits' : 'says that it waits'}: "${own.slice(0, 120)}"`); return e; }));
    };
    await judge('waiting', { [first]: 'amber', [second]: 'amber', [inside]: 'amber', [holds]: null, [old]: null }); const l1 = await line(); if (!/^1 waiting on you\b/.test(l1)) errs.push(`the merge's line reads "${l1}", with a question inside that waits`);
    answered(v, SD, 'P-001-first-question'); answered(v, SD, 'P-001-merged-question'); await s.pace(8); const end = Date.now() + 60000; while ((await s.look()).badge !== '9' && Date.now() < end) await s.page.waitForTimeout(200); assert.equal((await s.look()).badge, '9', 'the setting: the two answers were never read'); await s.pace(1); await s.settled(8000);
    await judge('answered', { [first]: null, [second]: 'amber', [inside]: null, [holds]: null, [old]: null }); const l2 = await line(); if (/waiting/i.test(l2)) errs.push(`answered, the merge's line still reads "${l2}"`); await s.page.close(); assert.deepEqual(errs, []); assert.deepEqual(p.errors, []);
  });

  sub('AC7: the row at the pointer keeps its colour and takes a 2 px accent ring, 3:1, in place of the blue wash; a row with no colour keeps the wash', async () => {
    const errs = []; for (const dark of [false, true]) {
      const s = await ph.open(P(SD), { dark }); await s.unfold(); const REALS = REAL(await s.look()); const accent = token('accent', dark);
      for (const [id, c] of Object.entries(REALS).filter(([i]) => /701|jsonl:4|S-002\/plan/.test(i))) {
        for (let i = 0; i < 3; i += 1) { const d = await s.x((q) => { const e = [...document.querySelectorAll('main [data-event]')].find((x) => x.dataset.event === q); const p = document.querySelector('.tl-centre').getBoundingClientRect(); const r = e.getBoundingClientRect(); return scrollY + r.y + r.height / 2 - (p.y + p.height / 2); }, id); await s.to(d); }
        await s.page.waitForTimeout(1100); let r; let img; let still = false; for (let i = 0; i < 20 && !still; i += 1) { r = (await rects(s, [id])).rows[0].r; img = await s.pixels(); await s.page.waitForTimeout(120); const again = await s.pixels(); const q = (await rects(s, [id])).rows[0].r; still = Math.abs(q.y - r.y) < 0.3 && Math.abs(q.b - r.b) < 0.3 && Math.abs(r.y + (r.b - r.y) / 2 - (await rects(s, [id])).at) < (r.b - r.y) / 2; for (let y = Math.round((r.y - 6) * 2); y < Math.round((r.b + 6) * 2) && still; y += 1) still = far(img.at(Math.round((r.x + r.w * 0.55) * 2), y).slice(0, 3), again.at(Math.round((r.x + r.w * 0.55) * 2), y).slice(0, 3)) <= 6; if (!still) await s.page.waitForTimeout(300); } assert.ok(still, `the setting: ${id} never stood still at the pointer`); /* a picture of the row where it was measured, and the same twice: a read's redraw can move the page for one frame */ const n = `${dark ? 'dark' : 'light'}, ${id.slice(REPO.length + 1)}`; const x = Math.round((r.x + r.w * 0.55) * 2); const runs = []; for (let y = Math.round((r.y - 6) * 2); y < Math.round((r.b + 6) * 2); y += 1) { const hit = near(pick(img, x, y), accent, 24); const q = runs[runs.length - 1]; if (hit) { if (q && q.end === y - 1) { q.end = y; q.n += 1; } else runs.push({ y, end: y, n: 1 }); } } const ring = runs.filter((q) => q.n >= 3 && q.n <= 5);
        const g = mode(img, 80, 700, Math.round((r.y + 8) * 2), Math.round((r.b - 8) * 2)); if (c) { if (!near(g, want(c, dark))) errs.push(`${n}: at the pointer it is ${px(g)}, not its ${c} ${px(want(c, dark))}`); if (ring.length < 2) errs.push(`${n}: no 2 px accent ring round it (${runs.map((q) => q.n / 2).join(', ') || 'no accent'})`); if (contrast(accent, want(c, dark)) < 3) errs.push(`${n}: the ring is under 3:1`); } else { if (near(g, paper(dark), 3)) errs.push(`${n}: no wash at the pointer`); if (ring.length >= 2) errs.push(`${n}: a ring round a row with no colour`); }
      }
      await s.page.close();
    }
    assert.deepEqual(errs, []);
  });

  sub('AC7: a filter\'s hidden row stays hidden, and the colour changes no order', async () => {
    const s = await ph.open(P(SD)); await s.unfold(); const before = (await s.look()).ids; const REALS = REAL({ ids: before }); const errs = []; const order = before.filter((i) => i in REALS); const times = [`${REPO}/stop/queue/P-001-stop-1.md`, `${REPO}/gate/queue/P-002-criteria-2.md`].map((i) => order.indexOf(i)); if (times[0] < 0 || times[0] > times[1]) errs.push('the rows are out of order');
    await s.page.getByLabel('Filter the map and the list').first().tap(); await s.page.getByRole('button', { name: /^Research/ }).first().tap(); await s.page.waitForTimeout(500); const shown = await s.x(() => [...document.querySelectorAll('main [data-event]')].filter(window.__x.shown).map((e) => e.dataset.event)); for (const i of Object.keys(REALS)) if (shown.includes(i)) errs.push(`${i} is back under a filter that hides it`); if (!shown.length || !shown.every((i) => /\/research\//.test(i))) errs.push(`the filter shows ${shown.length} rows, not research alone`);
    await s.x(() => { for (const d of document.querySelectorAll('main details[open]')) if (d.querySelector('[aria-label="Filter the map and the list"]')) d.open = false; }); const total = await s.x(() => document.documentElement.scrollHeight); for (let y = 0; y < total; y += 420) { await s.to(y); const img = await s.pixels({ x: 0, y: 250, width: 3, height: 230 }); for (const c of ['amber', 'red']) for (let j = 0; j < img.h; j += 2) if (near(pick(img, 2, j), want(c, false), 2)) { errs.push(`something ${c} shows with those rows hidden`); break; } } await s.page.close(); assert.deepEqual([...new Set(errs)], []);
  });

  sub('AC7: a greyed list keeps the colours at full strength; only its words and icons fade', async () => { // greyed as S-027's own checks know it: the page's "reading"
    const events = [rec('commit', 'done'), rec('check', 'failed'), rec('commit', 'done'), rec('gate', 'waiting on you'), rec('commit', 'done')]; const errs = [];
    const s = await handed(ph, events); await s.x(() => document.querySelector('main [data-project]').classList.add('reading')); await s.page.waitForTimeout(700); let faded = 0;
    errs.push(...await look(s, [events[1].id, events[3].id], (img, r, o) => { const c = r.id === events[1].id ? 'red' : 'amber'; const e = judgeRow(seen(img, r.r, o.left, o.right), c, false, `greyed, ${c}`); const ink = r.runs.find((x) => x.t.startsWith('Sample')); let dark = 255; for (let y = Math.round(ink.box.y * 2); y < Math.round(ink.box.b * 2); y += 1) for (let x = Math.round(ink.box.x * 2); x < Math.round(ink.box.r * 2); x += 1) dark = Math.min(dark, pick(img, x, y)[0]); if (dark > 60) faded += 1; else e.push(`greyed, ${c}: its words have not faded`); return e; })); await s.page.close(); assert.deepEqual(errs, []); assert.equal(faded, 2);
  });

  await Promise.all(all); assert.deepEqual(ph.errors, []);
});
