// Ahead while a later commit is read (spec S-027 AC2, S-020 AC10; the Design reviewer's F1, F2 and F4 on #617): the plan
// stays under Now, greyed, as the list does, so the owner reading it, or typing in its sheets, is left where they are.
// The live path: the real desk over a made-up GitHub, drawn through sandbox.js's own redraw. Every record is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { centreY } from '../../src/lib/tl-map.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { FakeElement, installDom } from './fake-dom.mjs';
import { commit, liveDesk, projectOf } from './live-desk-fixture.mjs';
import { NEW, OLD, STOP_BLOB, at, before, github, merged, opening, phoneOf } from './s027-opening.mjs';
import { READY_VERSION } from '../../src/lib/ready.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';

const NAME = 'Service-Desk';
const PAGE = addressOf(place('project', { project: projectOf(NAME).repo }));
const PLAN = 'docs/projects/P-001.md';
const plan = (more = '') => `# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is too · phase: Launch\n${more}\n## 4. Next\n`;
const LATER = '# Later work\n\n## Not milestones yet\n- A quieter bell (B1) · said at night\n';
const when = (k) => new Date(Date.parse('2026-12-08T00:00:00Z') + k * 3_600_000).toISOString();
const names = Array.from({ length: 60 }, (_, k) => `c${k}`);
const work = (x, k, parent) => commit(x, parent ? [parent] : [], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) });

/** sandbox.js's own redraw, taken from its source. */
function realMorph() {
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const onAt = src.indexOf('function on(el, type, fn) {');
  const [from, to] = [src.indexOf('const tagOf = (n) =>'), src.indexOf('/** Every element under `root`')];
  assert.ok(onAt > 0 && from > 0 && to > from, 'the morph is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${src.slice(onAt, src.indexOf('\n}\n', onAt) + 3)}\n${src.slice(from, to)}\nreturn morphChildren;`)();
}

/** The project's page read whole on a phone with no ready-made list, and what a later commit does to it: `push` lands one, whose records are asked for and not had until `land`. */
async function reading(run, files = {}, histories = {}) {
  const repo = { commits: names.map((x, k) => work(x, k, k ? names[k - 1] : null)).reverse(), files: { [PLAN]: plan(), 'intake/later-work.md': LATER, ...files }, histories, fails: null };
  const d = liveDesk({ [NAME]: repo });
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  const { insertBefore, getBoundingClientRect } = FakeElement.prototype;
  // as a browser has it: an element moved loses the keyboard's focus, and Ahead's box holds all that is in it
  FakeElement.prototype.insertBefore = function move(node, ref) {
    const on = dom.document.activeElement;
    if (node.parentNode && on && (on === node || [...node.descendants()].includes(on))) dom.document.activeElement = null;
    return insertBefore.call(this, node, ref);
  };
  FakeElement.prototype.getBoundingClientRect = function box() {
    const r = getBoundingClientRect.call(this);
    const n = this.classList.contains('tl-ahead') ? [...this.descendants()].length : 0;
    return n ? { ...r, bottom: r.bottom + n * 40, height: r.height + n * 40 } : r;
  };
  let pushed = 0;
  try {
    await d.open(NAME, 5);
    const { createTimeline } = await import(`../../src/public/timeline.js?ahead=${Date.now()}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const morph = realMorph();
    const q = (s) => dom.document.querySelector(s);
    const draw = () => {
      const next = dom.document.createElement('main');
      next.append(tl.view(PAGE, d.world()).node);
      const main = q('main');
      if (main) morph(main, next); else dom.document.body.append(next);
      tl.restorePlace(PAGE);
    };
    const y = () => centreY(dom.window, dom.document);
    const scroll = (by) => { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY += by; dom.window.dispatch('scroll'); };
    const to = (el) => { scroll(0); scroll(Math.round(el.getBoundingClientRect().top + 13 - y())); };
    const push = async (files = {}) => {
      const k = 66 + pushed++;
      repo.commits = [work(`newer${k}`, k, k > 66 ? `newer${k - 1}` : 'c59'), ...repo.commits];
      repo.files = { ...repo.files, ...files };
      repo.fails = (it) => it.k === 'compare';
      await d.minutes(1);
      assert.equal(d.desk.pageReads(NAME).done, false, 'the setting: the desk is checking');
      draw();
      assert.ok(q('.tl-pp.reading'), 'the setting: the page says so, its list greyed');
    };
    const land = async () => { repo.fails = null; await d.minutes(4); assert.equal(d.desk.pageReads(NAME).done, true); draw(); assert.ok(!q('.tl-pp.reading')); };
    draw();
    await run({ d, dom, q, draw, push, land, to, repo, from: (el) => Math.round(el.getBoundingClientRect().top - y()) });
  } finally {
    Object.assign(FakeElement.prototype, { insertBefore, getBoundingClientRect });
    dom.restore();
    d.stop();
  }
}

test('F1: the owner reading the Launch gate under Now stays at it while a later commit is read, and once it has joined', async () => {
  await reading(async ({ q, push, land, to, from }) => {
    const gate = () => q('[data-ahgate="Launch gate"]');
    assert.ok(gate(), 'the setting: the plan is drawn, with its gate');
    const [was, words] = [gate(), q('.tl-ahead').textContent];
    to(was);
    const at = from(was);
    await push();
    assert.ok(gate() === was, 'the gate stays while the desk checks');
    assert.equal(q('.tl-ahead').textContent, words, 'and so does every word of the plan');
    assert.equal(from(was), at, 'at its place');
    await land();
    assert.ok(gate() === was && from(was) === at, 'and once the commit has joined');
  });
});

test('F1: the plan kept is the one last read whole, "Not milestones yet" with it, until the new one is read; nothing else on the page tells its phase as current', async () => {
  await reading(async ({ q, push, land }) => {
    assert.match(q('.tl-ahead').textContent, /A quieter bell/);
    await push({ [PLAN]: plan('- A third thing (M3) · done later · phase: Launch\n'), 'intake/later-work.md': LATER.replace('quieter', 'louder') });
    const text = q('.tl-ahead').textContent;
    assert.ok(/A quieter bell/.test(text) && !/louder|third/.test(text), text);
    assert.match(q('details.tl-pill.phase').textContent, /Build/, 'the phase pill keeps the phase\'s name, greyed (S-031 AC6)');
    await land();
    assert.match(q('.tl-ahead').textContent, /third thing[\s\S]*A louder bell/);
  });
});

test('F2: "Ask for something to become a milestone" stays open while a later commit is read, the words typed and the keyboard in it', async () => {
  await reading(async ({ dom, q, push, land }) => {
    q('[data-ahopen="ask"]').click();
    const box = q('[data-ahtext="ask"]');
    box.focus();
    const type = (words) => { box.value = words; dom.document.dispatch('input', { target: box }); };
    const typing = (words) => {
      assert.ok(!q('[data-ahsheet="ask"]').hidden, 'the sheet is open');
      assert.ok(q('[data-ahtext="ask"]') === box && dom.document.activeElement === box, 'the keyboard is still in it');
      assert.equal(box.value, words);
    };
    type('A bell that');
    await push();
    typing('A bell that');
    type('A bell that rings');
    await land();
    typing('A bell that rings');
  });
});

test('F4: the keyboard on a row of the list stays there while a later commit is read, and as the new list takes the old one\'s place', async () => {
  await reading(async ({ dom, q, push, land, to }) => {
    const rows = [...dom.document.querySelectorAll('.tl-list .tl-ev')];
    const row = rows[rows.length - 2];
    to(row);
    const link = row.querySelector('a.t');
    link.focus();
    await push();
    assert.ok(dom.document.activeElement === link, 'while it is read');
    await land();
    assert.ok(q(`[data-event="${row.getAttribute('data-event')}"]`), 'the row is still drawn');
    assert.ok(dom.document.activeElement === link, 'and once it has joined');
  });
});

test('F1: reads that keep failing say "as last read" on the plan kept, and take it away no more than the list', async () => {
  await reading(async ({ d, q, draw, push }) => {
    await push();
    await d.minutes(4);
    draw();
    assert.match(q('.tl-pp').textContent, /Can’t read since/, 'the setting: the reads have failed three times');
    assert.match(q('[data-ahgate="Launch gate"]').textContent, /as last read/i);
  });
});

test('while the page is checking, no colour of Ahead tells the next gate, or a milestone, as current', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  for (const [what, rule] of [['tl-ah-gate', 'background: none'], ['tl-ah-ring', 'background: none'], ['tl-ah-next', 'color: var(--text-2)'], ['tl-ah-ms .tl-state', 'color: var(--text-2-on-field)']]) {
    assert.ok([...css.matchAll(/([^{}]*)\{([^}]*)\}/g)].some(([, sel, body]) => sel.split(/,\s*(?=html)/).some((s) => s.trim().endsWith(`.tl-pp:is(.reading, .asread) .${what}`)) && body.includes(rule)), what);
  }
});

test('F1: gates the owner has just ruled stay as last read, open and theirs, on the plan kept: never "Not reached", which no read said, and with two open the same one is named', async () => {
  // the second card reached main first, so it ranks before the first, which the desk lists before it
  const card = (n, asks) => `# Decision card — P-001 launch-${n}\n\nitem: P-001   kind: project   gate: launch   card: ${n}   route: gate\nMilestone: M2\n\n## 1. The decision\n${asks}\n`;
  const cards = { 'dispatch-log/2026-12.jsonl': [1, 2].map((n) => `{"action":"card","item":"P-001","gate":"launch","card":${n},"time":"2026-12-05T11:00:00Z"}\n`).join(''),
    'queue/P-001-launch-1.md': card(1, 'May it launch?'), 'queue/P-001-launch-2.md': card(2, 'May it launch to everyone?') };
  await reading(async ({ d, q, push, land }) => {
    const gate = () => { const g = q('[data-ahgate="Launch gate"]'); return [g.textContent, g.getAttribute('href')]; };
    const waits = () => d.world().home.waiting.filter((e) => e.kind === 'gate').map((e) => e.id);
    const said = gate();
    assert.match(said[0], /Yours · open: May it launch to everyone\?/, 'the setting: the gate waits on the owner');
    assert.deepEqual(waits(), ['P-001-launch-2', 'P-001-launch-1']);
    await push({ 'intake/other.md': '# Another thing\n' });
    assert.deepEqual(gate(), said, 'a commit that rules nothing');
    await land();
    assert.deepEqual(gate(), said);
    await push({ 'decisions/P-001/launch-1.md': 'Decision: proceed\n\nYes.\n', 'decisions/P-001/launch-2.md': 'Decision: proceed\n\nYes.\n' });
    assert.deepEqual(waits(), [], 'the setting: what waits on the owner has the rulings, the page\'s own read has not');
    assert.deepEqual(gate(), said);
    await land();
    assert.doesNotMatch(gate()[0], /open/, 'once the page is read whole, the gate waits no more');
  }, cards, { 'queue/P-001-launch-1.md': [work('c50', 50, 'c49')], 'queue/P-001-launch-2.md': [work('c40', 40, 'c39')] });
});

for (const [how, second] of [
  ['withdrawn', (gh) => async (u, i) => {
    // main's stop record, changed by the later commit, names the set
    const sha = 'f'.repeat(40);
    if (String(u).endsWith(`/git/blobs/${sha}`)) return new Response(JSON.stringify({ stopped: [], withdrawn: [{ project: projectOf(NAME).repo, version: READY_VERSION, commit: OLD }] }));
    const r = await gh.f(u, i);
    return /\/git\/trees\//.test(String(u)) ? new Response((await r.text()).replaceAll(STOP_BLOB, sha)) : r;
  }],
  ['refused, main no longer holding its commit', (gh) => (u, i) => (/\/compare\//.test(String(u))
    ? new Response(JSON.stringify({ status: 'diverged', ahead_by: 1, behind_by: 1, total_commits: 0, commits: [], files: [] })) : gh.f(u, i))],
]) {
  test(`F1: a list ${how}: the plan kept from it goes with it`, async () => {
    let n = 0;
    let f = github(OLD, before, { pulls: 'answers' }).f;
    const o = await opening(at, { f: (u, i) => f(u, i) }, phoneOf(), null, () => (n++ > 1 ? { none: true } : null));
    const repo = projectOf(NAME).repo;
    const ahead = () => {
      const w = o.world();
      const node = pageNode(o.model(w));
      const find = (x) => (x && x.attrs && x.attrs['data-k'] === 'tl-ahead' ? x : (x && x.children ? x.children : []).map(find).find(Boolean));
      return { last: w.pages[repo].lastWhole, words: textOf(find(node)) };
    };
    assert.equal((await o.look(30)).grey, false, 'the setting: the ready-made list is confirmed');
    // the page checking, whatever for, the plan of that list stays
    const reads = o.desk.pageReads;
    o.desk.pageReads = (name) => ({ ...reads(name), done: false, whole: false, sure: false });
    const kept = ahead();
    assert.ok(kept.last && /No plan on record yet/.test(kept.words), kept.words);
    const gen = () => reads(NAME).gen;
    const was = gen();
    f = second(github(NEW, merged, { pulls: 'answers', hold: 'path=' }));
    for (let k = 0; k < 30 && gen() === was; k++) {
      assert.ok(ahead().last, `${k * 5} s on, still on the screen`);
      await o.look(5);
    }
    assert.notEqual(gen(), was, 'the setting: the list was taken away');
    const gone = ahead();
    assert.equal(gone.last, null);
    assert.doesNotMatch(gone.words, /No plan on record yet|Not milestones yet/);
    await o.stop();
  });
}

test('F1: another list in the old one\'s place while the page is checking: the plan kept from the old one goes, though a list is still drawn', async () => {
  await reading(async ({ d, q, draw, push, land }) => {
    const rows = () => q('main').querySelectorAll('[data-event]').length;
    await push();
    assert.ok(q('[data-ahgate="Launch gate"]'), 'the setting: the plan is kept while the page is checking');
    // the desk counts each list it takes away: the one drawn now is not the one the plan was read with
    const reads = d.desk.pageReads;
    d.desk.pageReads = (name) => { const pr = reads(name); return { ...pr, gen: (pr.gen || 0) + 1 }; };
    draw();
    assert.ok(q('.tl-pp.reading') && rows() > 0, 'the setting: a list is on the page, and it is checking');
    assert.ok(!q('[data-ahgate]'), 'the plan of a list no longer drawn is gone');
    await land();
    assert.ok(q('[data-ahgate="Launch gate"]'), 'and the plan of the new list comes once it is read whole');
  });
});

test('F4: over many made-up lists the redraw ends as it did before it took out first what goes, on the same elements, and never moves more of them', () => {
  // the redraw's children as they were patched until then
  const old = (oldP, newP, patch) => {
    const olds = [...oldP.childNodes];
    const news = [...newP.childNodes];
    const key = (x) => x.getAttribute('data-k');
    const like = (a, b) => a.tagName === b.tagName && key(a) === key(b);
    const keyed = new Map();
    for (const o of olds) if (key(o) != null && !keyed.has(key(o))) keyed.set(key(o), o);
    const used = new Set();
    let cursor = 0;
    news.forEach((n, i) => {
      let match = null;
      if (key(n) != null) {
        const o = keyed.get(key(n));
        if (o && !used.has(o) && like(o, n)) match = o;
      } else {
        while (cursor < olds.length && (used.has(olds[cursor]) || key(olds[cursor]) != null)) cursor++;
        if (olds[cursor] && like(olds[cursor], n)) match = olds[cursor++];
      }
      if (match) { used.add(match); patch(match, n); }
      const at_ = oldP.childNodes[i];
      if (at_ !== (match || n)) oldP.insertBefore(match || n, at_ || null);
    });
    while (oldP.childNodes.length > news.length) oldP.removeChild(oldP.childNodes[oldP.childNodes.length - 1]);
  };
  const dom = installDom(PAGE);
  const { insertBefore } = FakeElement.prototype;
  let moved = 0;
  FakeElement.prototype.insertBefore = function move(node, ref) { if (node.parentNode === this) moved += 1; return insertBefore.call(this, node, ref); };
  try {
    const now = realMorph();
    let seed = 7;
    const rnd = (k) => { seed = (seed * 48271) % 2147483647; return seed % k; };
    const list = () => Array.from({ length: rnd(9) }, () => ({ tag: ['div', 'p'][rnd(2)], k: rnd(3) ? `k${rnd(10)}` : null, w: `w${rnd(50)}` }));
    // half the time the new list is the old one with rows taken out, put in and changed, as a page's are
    const next = (a) => (rnd(2) ? list() : [...a.filter(() => rnd(4)), ...list().slice(0, 2)].map((x) => (rnd(4) ? x : { ...x, w: 'new' })));
    const make = (rows) => { const p = dom.document.createElement('main'); for (const r of rows) { const e = dom.document.createElement(r.tag); if (r.k) e.setAttribute('data-k', r.k); e.append(r.w); p.append(e); } return p; };
    const run = (morph, a, b) => {
      const p = make(a);
      const had = [...p.childNodes];
      moved = 0;
      morph(p, make(b));
      return { end: p.childNodes.map((x) => [x.tagName, x.getAttribute('data-k'), x.textContent, had.indexOf(x)]), moved };
    };
    let fewer = 0;
    for (let k = 0; k < 20_000; k++) {
      const a = list();
      const b = next(a);
      const [was, is] = [run((o, n) => old(o, n, (x, y) => { x.childNodes[0].textContent = y.textContent; }), a, b), run(now, a, b)];
      const said = JSON.stringify([a, b]);
      assert.deepEqual(is.end, was.end, said);
      assert.ok(is.moved <= was.moved, `${is.moved} moves, ${was.moved} before: ${said}`);
      if (is.moved < was.moved) fewer += 1;
    }
    assert.ok(fewer > 1000, `${fewer} lists with fewer moves`);
  } finally {
    FakeElement.prototype.insertBefore = insertBefore;
    dom.restore();
  }
});
