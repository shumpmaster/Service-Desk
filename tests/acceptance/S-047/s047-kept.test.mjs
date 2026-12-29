// join-test: S-047/J1
// S-047 AC2 and J1: the file list the phone keeps. Used once this opening's board check confirms its commit, and not before;
// asked for again when main has moved; kept for every project; and never seen on the page: each opening says word for word
// what it says on the same phone with no list kept. No browser. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, twin, strip, opening, trees, lists, allLists, entries, holds, only, said, differ, wrongEntry, refused, noMore, gate, close, size, CARD, HOME, NAMES, PROJECT, SD, ML, PO, NOW, HOUR, MIN } from './s047-phone.mjs';

after(close);
const T = { timeout: 300000 }; const AT = NOW - 2 * HOUR; // when each project's last commit was made
const VIEWS = ['#/', '#/waiting', '#/t/needs', '#/t/bell', '#/work', '#/p/Service-Desk', '#/p/Service-Desk/timeline', '#/p/Service-Desk/asked', '#/p/Service-Desk/notes', '#/p/Service-Desk/info'];
const asked = (d) => NAMES.map((r) => [r, trees(d, r).length]).filter(([, n]) => n).map(([r, n]) => `${r}'s file list was asked for ${n} times`);
// A phone that has had one opening, and the same phone without its lists.
const used = async (w, hash = HOME, ms = 60000) => { const p = phone(); await opening(w, p, { hash, ms }); return p; };

test('the setting: the names the checks look for stand in GitHub\'s file lists alone, and a new phone asks for each list once', T, async () => {
  const w = world(); const p = phone(); const d = await opening(w, p, { ms: 60000 }); for (const r of NAMES) assert.equal(trees(d, r).length, 1, r);
  for (const e of entries(p)) if (e.value && typeof e.value === 'object' && 'files' in e.value) for (const r of NAMES) assert.ok(!holds(e.value, only(r)), `the page's records name ${only(r)}`);
  assert.ok(entries(p).some((e) => e.value && e.value.files), 'the page keeps no records'); assert.match((await opening(w, phone(), { hash: HOME })).text(), /8 things need you/);
});

for (const [what, hash] of [['home', HOME], ['Service-Desk\'s page', PROJECT(SD)]])
  test(`AC2: ${what} opened four times while main stands still: the file lists are asked for at the first opening alone, and every opening says what it says with no list kept`, T, async () => {
    const w = world(); const p = phone(); const errs = [];
    for (const n of [1, 2, 3, 4]) {
      const bare = strip(p); const o = { hash, at: NOW + n * 10 * MIN, ms: 60000 }; if (n === 2) errs.push(...(await noMore(w, p, bare, o)).map((x) => `opening 2: ${x}`)); const d = await opening(w, p, o); if (n > 1) errs.push(...asked(d).map((x) => `opening ${n}: ${x}`)); errs.push(...refused(d)); const now = await said(d, n === 2 ? VIEWS : []);
      const b = await opening(w, bare, o); const x = differ(now, await said(b, n === 2 ? VIEWS : [])); if (x) errs.push(`opening ${n} says ${x}`);
    }
    assert.deepEqual(errs, []);
  });

test('AC2: one entry for each project, the private ones too, though no project\'s page was ever opened: its list, its commit and the commit\'s time together; the first opening of a project\'s page then asks for no list', T, async () => {
  const w = world(); const p = await used(w); const errs = NAMES.flatMap((r) => wrongEntry(p, r, { commit: w.head(r), at: AT })); assert.deepEqual(errs, []);
  for (const r of [ML, PO]) assert.deepEqual(asked(await opening(w, twin(p), { hash: PROJECT(r), at: NOW + 10 * MIN, ms: 60000 })), [], r);
});

test('AC2: it keeps what the page uses, not GitHub\'s whole answer: of a list of 3,000 files at most half its size (the plan: about 640 KB of 1.9 MB, a third)', T, async () => {
  const w = world(); w.push(SD, Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`reviews/S-${String(i % 90).padStart(3, '0')}/the-critic-s-view-${i}.md`, `${i}\n`])), AT, 'Many files');
  const p = phone(); const d = await opening(w, p, { hash: HOME, ms: 20000 }); assert.equal(trees(d, SD).length, 1); const [e] = lists(p, SD); assert.ok(e, 'the phone keeps no list'); const all = await (await d.gh.fetch(`https://api.github.com${trees(d, SD)[0].url}`)).text(); assert.ok(size(e.value) <= 0.5 * all.length, `${size(e.value)} bytes kept of ${all.length}`);
});

test('AC2, not before the check answers: with a list kept and the board checks still out, late or never, the page says only what it says with none kept; confirmed then, it asks for no list', T, async () => {
  const w = world(); const errs = []; for (const hash of [HOME, PROJECT(SD)]) {
    const p = await used(w, hash); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const got = []; const bare = strip(p); let end;
    for (const q of [p, bare]) { const g = gate(); const d = await opening(w, q, { hash, at: NOW + 10 * MIN, ms: 0, onCall: async (c, x) => { if (c.path === '/api/poll') await x.hold(g.p); return null; } }); const t = [d.text()]; await d.pass(3000); t.push(d.text()); await d.pass(15000); t.push(d.text()); g.open(); await d.pass(60000); got.push(t); if (q === p) { errs.push(...asked(d)); end = d.text(); } else { const x = differ(end, d.text()); if (x) errs.push(`once they answer: ${x}`); } }
    ['at once', 'after 3 s', 'after 18 s'].forEach((when, i) => { const x = differ(got[0][i], got[1][i]); if (x) errs.push(`${when}, the checks still out: ${x}`); });
  } assert.deepEqual(errs, []);
});

for (const [how, o] of [['GitHub answers 502', { before: (gh) => gh.fail(/\/branches\/main/, { left: 1e9, status: 502 }) }], ['the phone has no signal', { onCall: async () => { throw new TypeError('Failed to fetch'); } }], ['the sign-in has run out', { onCall: async (c) => (c.path.startsWith('/api/') ? new Response('sign in', { status: 401 }) : null) }]])
  test(`AC2: the board check fails (${how}): nothing is drawn from the kept list; the next opening, checked, uses it`, T, async () => {
    const w = world(); const errs = []; for (const hash of [HOME, PROJECT(SD)]) {
      const p = await used(w, hash); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const bare = strip(p); const at = NOW + 10 * MIN; const x = differ(await said(await opening(w, p, { hash, at, ms: 40000, ...o }), VIEWS.slice(0, 3)), await said(await opening(w, bare, { hash, at, ms: 40000, ...o }), VIEWS.slice(0, 3))); if (x) errs.push(`${hash}: ${x}`);
      errs.push(...asked(await opening(w, p, { hash, at: NOW + 20 * MIN })).map((y) => `the next opening: ${y}`));
    } assert.deepEqual(errs, []);
  });

test('AC2, J1: main moves between the save and the opening: that project\'s list alone is asked for, once; a card gone since isn\'t shown as withdrawn just now, here or on the other pages; the new list takes the old one\'s place', T, async () => {
  const w = world(); const errs = []; for (const hash of [HOME, PROJECT(SD)]) {
    const p = await used(w, hash); const was = w.head(SD); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const gone = { [CARD]: null, 'questions/P-001-first-question.md': null }; if (hash !== HOME) for (const k of Object.keys(gone)) { delete gone[k]; } const at = NOW + 5 * MIN; const now = w.push(SD, { ...gone, 'questions/P-001-third-question.md': '# Sample question four: is it new?\n\nMilestone: M1\n', [only(SD, hash === HOME ? 2 : 3)]: 'a sample\n' }, at);
    const bare = strip(p); const o = { hash, at: NOW + 10 * MIN, ms: 60000 }; errs.push(...await noMore(w, p, bare, o)); const d = await opening(w, p, o); const n = NAMES.map((r) => trees(d, r).length).join(); if (n !== '1,0,0') errs.push(`the three lists were asked for ${n} times, not 1,0,0`); errs.push(...refused(d)); const mine = await said(d, VIEWS);
    const b = await opening(w, bare, o); const theirs = await said(b, VIEWS); const x = differ(mine, theirs); if (x) errs.push(`${hash}: ${x}`); if (hash === HOME) { assert.doesNotMatch(theirs[2], /Question P-001-first-question/, 'the setting: the question still waits'); assert.match(theirs[2], /Question P-001-third-question/, 'the setting: the new one doesn\'t wait'); }
    errs.push(...wrongEntry(p, SD, { commit: now, at, n: hash === HOME ? 2 : 3, others: [was] })); errs.push(...asked(await opening(w, p, { hash, at: NOW + 20 * MIN })).map((y) => `the opening after: ${y}`));
  } assert.deepEqual(errs, []);
});

test('J1: the pull requests aren\'t kept, so they are read in full: the open one still stands at a later opening, and one opened since is there', T, async () => {
  const w = world(); const p = await used(w, PROJECT(SD)); const d = await opening(w, p, { at: NOW + 10 * MIN, ms: 60000 }); assert.deepEqual(asked(d), []); assert.match(d.text(), /Sample pull request: change the sample/);
  const e = await opening(w, p, { at: NOW + 20 * MIN, ms: 60000, before: (gh) => { const l = gh.p[SD].pulls; l.push({ ...structuredClone(l[0]), id: 7020, number: 702, title: 'Opened since the last look', html_url: l[0].html_url.replace('701', '702'), url: l[0].url.replace('701', '702'), head: { ...l[0].head, ref: 'build/builder/other', label: 'shumpmaster:build/builder/other' } }); } }); assert.deepEqual(asked(e), []); assert.match((await said(e, ['#/t/needs']))[1], /Opened since the last look|#702\b/);
});

test('J1: GitHub\'s "truncated" mark is kept with the list: a later opening says what it says when the list is asked for again', T, async () => {
  const w = world(); const cut = (gh) => { const f = gh.fetch; gh.fetch = async (u, i, c) => { const r = await f(u, i, c); if (!/Service-Desk\/git\/trees\//.test(String(u.url || u)) || r.status !== 200) return r; return new Response(JSON.stringify({ ...await r.json(), truncated: true }), { status: 200, headers: r.headers }); }; };
  const p = phone(); await opening(w, p, { hash: HOME, before: cut }); const o = { hash: HOME, at: NOW + 10 * MIN, before: cut }; const bare = strip(p); const d = await opening(w, p, o); assert.deepEqual(asked(d), []); const mine = await said(d, VIEWS); const theirs = await said(await opening(w, bare, o), VIEWS); assert.notEqual(differ(theirs, await said(await opening(w, phone(), { hash: HOME, at: NOW + 10 * MIN }), VIEWS)), '', 'the setting: the desk says nothing of a list cut short'); assert.equal(differ(mine, theirs), '');
});
