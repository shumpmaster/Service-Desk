// join-test: S-036/J3
// S-036 AC7 and J3: home for a device that has opened no project: each project's strip from the ready-made list, the calm
// line, and the portfolio's own page. Check author, from the frozen spec, before any work exists. The desk is the real one,
// on a page without a browser and a clock the check moves (s036-desk.mjs); only GitHub is replaced.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDesk, close, listOf, words, findAll, storage, database, run, pull, iso, MIN, HOUR, DAY, NOW, SD, ML, PO, PF, OWNER, PROJECT, head } from './s036-desk.mjs';
import { checked } from './s036-checked.mjs';
import { people, S } from './s036-people.mjs';
import { smallProject, portfolio, serviceDesk, repo, start, lines, sessionFile, commitTo, write } from './s036-repo.mjs';
import { STOP_FILE, stopRecord } from '../S-027/s027-projects.mjs';

after(close);
const LISTS = [SD, ML, PO]; const nameOf = (r) => `${OWNER}/${r}`;
// Service-Desk's sample waits on nothing and has a merge every so often in the last two weeks; the two small ones have
// commits up to two days ago; the portfolio's last is of 1 December and it has no list.
let made = null;
const projects = async () => { if (!made) { const r = checked(); const s = { [SD]: r, [ML]: smallProject(ML, { rows: 36 }), [PO]: smallProject(PO, { rows: 36 }), [PF]: portfolio() }; made = { s, puts: await Promise.all(LISTS.map((n) => listOf(n, s[n], n === SD ? r.plain : []))) }; } return made; };
// Its ten open pull requests are drafts here, which wait on nobody.
const drafts = (gh) => { for (const x of gh.p[SD].pulls) if (x.state === 'open') x.draft = true; };
const home = async (o = {}) => { const { s, puts } = await projects(); return openDesk({ samples: s, ...o, before: async (gh) => { puts.forEach((p) => p(gh)); drafts(gh); if (o.before) await o.before(gh); } }); };
const phone = () => ({ store: storage(), base: database() });
// A project's own block of home, and its strip: the drawing from two weeks ago to now, its marks but the one for now.
const block = (d, r) => d.by('data-k', `tl-project-${nameOf(r)}`)[0] || null;
const strip = (d, r) => { const b = block(d, r); const svg = b && findAll(b, (e) => e.tag === 'svg' && /\bnow$/.test(words(e)))[0]; return svg ? { marks: findAll(svg, (e) => e.tag === 'circle').length - 1, from: words(svg).split(' now')[0], svg } : null; };
// How a strip is drawn, whatever stands on it: each element from the project's block down to its drawing, then the kinds of
// thing in the drawing, by their attributes without a place or a name for a screen reader.
const looks = (e) => `${e.tag} ${Object.entries(e.attrs || {}).filter(([k]) => !/^(data-k|aria-label|href|cx|cy|x|y|x1|x2|y1|y2|d)$/.test(k)).map(([k, v]) => `${k}=${v}`).sort().join(' ')}`;
const skin = (d, r) => { const b = block(d, r); const { svg } = strip(d, r); const way = (e) => (e === svg ? [e] : (e.children || []).map(way).filter(Boolean).map((l) => [e, ...l])[0] || null); return [...way(b).map(looks), ...new Set(findAll(svg, () => true).map(looks))].join('\n'); };
const lists = (d, r = null) => d.ready().filter((c) => !r || c.query.project === nameOf(r)).map((c) => `${c.query.project.split('/')[1]} ${c.query.part}`).sort();
const calm = (d) => { const l = d.by('data-k', 'tl-calm'); return l.length ? l.map(words).join(' ') : `(no calm line) ${d.text()}`; };
const EACH = LISTS.map((r) => `${r} list`).sort();

test('J3, AC7: with no project ever opened here, each project\'s strip comes from the list: the first file only, once each, after what waits is in; nothing else of the set and no small file is asked for', async () => {
  const early = []; const d = await home({ onCall: (c, p) => { if (c.path === '/api/ready' && /Checking (Service-Desk|Model-Lab|Personal-Org|portfolio)|so far|Still checking/.test(p.text())) early.push(c.query.project); return null; } }); await d.pass(90000);
  assert.deepEqual(lists(d), EACH); assert.deepEqual(early, [], 'a list was asked for before what waits was in'); const errs = [];
  for (const r of LISTS) { const x = strip(d, r); if (!x) errs.push(`${r} has no strip: "${words(block(d, r))}"`); else if (x.from !== '6 Dec') errs.push(`${r}'s begins at "${x.from}"`); } if (!errs.length && strip(d, SD).marks < 5) errs.push(`Service-Desk's has ${strip(d, SD).marks} marks`); assert.deepEqual(errs, []);
  assert.ok(!/Checking…/.test(d.text()), 'a strip still says "Checking…"');
});
test('AC7: until its list lands a strip says "Checking…", while home already says all it says of what waits', async () => {
  let open; const held = new Promise((k) => { open = k; }); const d = await home({ onCall: async (c, p) => { if (c.path === '/api/ready') await p.hold(held); return null; } }); await d.pass(20000);
  const t = d.text(); const errs = LISTS.filter((r) => !/Checking…/.test(words(block(d, r)))); const out = lists(d); const said = /things? needs? you|Nothing needs you/.test(t) && !/so far/.test(t); open(); await d.pass(30000);
  assert.deepEqual(out, EACH, 'the setting: the lists were out'); assert.deepEqual(errs, [], 'whose strip doesn\'t say so'); assert.ok(said, t); assert.ok(LISTS.every((r) => strip(d, r) && !/Checking…/.test(words(block(d, r)))), 'the strips didn\'t come once the lists were in');
});
test('AC7: a strip from the list is greyed until that project\'s page has checked it; another project\'s stays grey', async () => {
  const d = await home(); await d.pass(60000); assert.ok(strip(d, SD) && strip(d, ML), 'no strip once the lists are in'); const was = [skin(d, SD), skin(d, ML)]; const marks = strip(d, SD).marks;
  await d.go(PROJECT(SD)); await d.pass(150000); assert.match(d.text(), /\bNow · .{0,60}\bRead (just now|\d+ min ago)/, 'the setting: its page has read it'); assert.ok(!/As of [^.]*, checking/i.test(d.text()), 'the setting: its page is no longer greyed'); await d.go('#/t/'); await d.pass(3000); assert.ok(strip(d, SD).marks >= marks);
  assert.notEqual(skin(d, SD), was[0], 'Service-Desk\'s is drawn the same before and after its page checked the list, so it was never greyed'); assert.equal(skin(d, ML), was[1], 'Model-Lab\'s, whose page nobody opened, changed');
});
test('AC7: a strip stays greyed while that project\'s page, opened, has not yet checked its list', async () => {
  let open; const held = new Promise((k) => { open = k; }); let late = false; const d = await home({ onCall: async (c, p) => { if (late && c.path !== '/api/ready') await p.hold(held); return null; } }); await d.pass(60000); assert.ok(strip(d, SD), 'no strip once the list is in'); const was = skin(d, SD);
  late = true; await d.go(PROJECT(SD)); await d.pass(5000); assert.match(d.text(), /As of [^.]*, checking/i, 'the setting: its page is greyed'); await d.go('#/t/'); await d.pass(1000); const now = strip(d, SD) && skin(d, SD); late = false; open(); assert.equal(now, was, 'it is no longer greyed, and nothing has checked it');
});
test('AC7: a device that holds a list asks for none; one over a day old is asked for once more, and never more than once a day for a project, however often home is opened', async () => {
  const own = phone(); const counts = []; for (const h of [0, 1, 23, 24.5, 26, 47]) { const d = await home({ ...own, at: NOW + h * HOUR }); await d.pass(40000); counts.push([h, lists(d).length]); assert.ok(LISTS.every((r) => strip(d, r)), `no strip after ${h} hours`); }
  assert.deepEqual(counts, [[0, 3], [1, 0], [23, 0], [24.5, 3], [26, 0], [47, 0]]);
});
test('AC7: a project whose page was opened here holds its list, so home asks only for the others', async () => {
  const own = phone(); let d = await openDesk({ samples: (await projects()).s, hash: PROJECT(SD), ...own, before: (gh) => { made.puts.forEach((p) => p(gh)); drafts(gh); } }); await d.pass(60000); assert.ok(lists(d).includes(`${SD} list`), 'the setting');
  d = await home({ ...own, at: NOW + HOUR }); await d.pass(40000); assert.deepEqual(lists(d), EACH.filter((x) => !x.startsWith(SD))); assert.ok(strip(d, SD).marks >= 5);
});
test('J3: opening a project while its list is on the way for home makes one request, not two, and its page shows the list', async () => {
  let open; const held = new Promise((k) => { open = k; }); const d = await home({ onCall: async (c, p) => { if (c.path === '/api/ready' && c.query.part === 'list') await p.hold(held); return null; } }); await d.pass(15000); assert.deepEqual(lists(d), EACH, 'the setting: home asked');
  await d.go(PROJECT(SD)); await d.pass(5000); open(); await d.pass(90000); assert.deepEqual(lists(d, SD).filter((x) => / list$/.test(x)), [`${SD} list`]); await d.unfold(); assert.ok(d.rows().length > 20, `${d.rows().length} rows`);
});
for (const [what, answer] of [['refused by the server', () => new Response('{"error":"refused"}', { status: 502, headers: { 'content-type': 'application/json' } })], ['not there', () => new Response('{"error":"none"}', { status: 404, headers: { 'content-type': 'application/json' } })], ['cut short', () => new Response(new Uint8Array([31, 139, 8, 0, 1, 2, 3]), { status: 200, headers: { 'content-type': 'application/gzip' } })]])
  test(`J3, AC7: a list ${what}: home says all it says of what waits, as with it; no strip waits for ever or shows what wasn't had; it isn't asked for again that day`, async () => {
    const good = await home(); await good.pass(60000); const needs = (d) => (d.text().match(/(\d+ things? needs? you|Nothing needs you)[^.]*/) || [''])[0]; const want = needs(good); const asked = lists(good); assert.ok(want, 'the setting');
    const own = phone(); const onCall = (c) => (c.path === '/api/ready' ? answer() : null); let d = await home({ ...own, onCall }); await d.pass(60000); assert.deepEqual([needs(d), asked.length, lists(d).length], [want, 3, 3]);
    for (const r of LISTS) { assert.ok(!/Checking…/.test(words(block(d, r))), `${r} says "Checking…" for ever`); const x = strip(d, r); assert.ok(!x || !x.marks, `${r}'s strip has marks`); }
    d = await home({ ...own, onCall, at: NOW + 2 * HOUR }); await d.pass(30000); assert.equal(lists(d).length, 0, 'asked for again within the day');
  });
test('J3: a list the stop record withdrew is not drawn on home; the others are', async () => {
  // Service-Desk's own record names them; it is one more push, which its own list holds.
  const s = { [SD]: serviceDesk({ waits: false, rows: 48, stop: stopRecord({ withdrawn: [1, 2, 3].map((version) => ({ project: nameOf(PO), version, commit: 'all' })) }) }), [ML]: smallProject(ML, { rows: 36 }), [PO]: smallProject(PO, { rows: 36 }) };
  const puts = await Promise.all(LISTS.map((n) => listOf(n, s[n]))); const d = await openDesk({ samples: s, before: (gh) => puts.forEach((p) => p(gh)) }); await d.pass(90000);
  assert.ok(strip(d, SD), 'Service-Desk\'s, which is not named, has no strip'); assert.equal(strip(d, PO), null, 'a withdrawn list is drawn'); assert.ok(!/Checking…/.test(words(block(d, PO))), 'it says "Checking…" for ever'); assert.ok(strip(d, ML), 'Model-Lab\'s, which is not named, has no strip');
});
test('J3: with the phone\'s storage refused, home still draws each strip from the one request', async () => {
  const base = { open() { const r = { result: null, error: new Error('refused') }; setImmediate(() => r.onerror && r.onerror({ target: r })); return r; }, deleteDatabase() { return {}; } }; const store = { getItem() { throw new Error('refused'); }, setItem() { throw new Error('refused'); }, removeItem() { throw new Error('refused'); }, key: () => null, length: 0 };
  const d = await home({ base, store }); await d.pass(90000); assert.deepEqual(lists(d), EACH); assert.ok(LISTS.every((r) => strip(d, r)));
});

// ---------- the calm line ----------
const others = () => ({ [ML]: smallProject(ML, { rows: 36 }), [PO]: smallProject(PO, { rows: 36 }), [PF]: portfolio() }); // quiet for two days, two days and nineteen
const at = async (sd, o = {}) => { const s = { [SD]: sd, ...others(), ...o.samples }; const puts = await Promise.all(LISTS.filter((r) => !(o.none || []).includes(r)).map((n) => listOf(n, s[n], (o.plain || {})[n] || []))); const d = await openDesk({ samples: s, before: async (gh) => { puts.forEach((p) => p(gh)); if (o.before) await o.before(gh, s); } }); await d.pass(o.wait || 40000); return d; };
const QUIET = /\b(\d+) projects? (?:is|are) quiet\b/;
const silent = () => { const r = serviceDesk({ waits: false, rows: 30 }); commitTo(r, { 'docs/late.md': 'a\n' }, NOW - 40 * MIN - 20000, 'File a late record'); return r; };
test('AC7: with nothing waiting and no session at work: "Nothing needs you.", then "Last work recorded in Service-Desk, 40 minutes ago.", then "3 projects are quiet.", then when the desk last read', async () => {
  const c = calm(await at(silent())); assert.match(c, /^Nothing needs you\./); assert.match(c, /Last work recorded in Service-Desk, 4[01] minutes ago\./); assert.match(c, /\b3 projects are quiet\./); assert.match(c, /as of 12:0\d pm/i); assert.deepEqual([...c.matchAll(/needs you\.|Last work|quiet\.|as of/g)].map((m) => m[0]), ['needs you.', 'Last work', 'quiet.', 'as of']);
});
test('AC7: work in an open pull request counts, though main is still; a branch with none doesn\'t; "quiet" is 24 hours', async () => {
  const late = (branch, h) => { const r = smallProject(ML, { rows: 36 }); const sha = write(r.dir, [{ at: NOW - h * HOUR - 20000, who: 'builder', branch, from: head(r), message: 'Work on a branch\n\nMilestone: M1', files: { 'src/a.txt': 'a\n' } }])[0]; return { r, sha }; }; const still = () => serviceDesk({ waits: false, rows: 30 });
  const a = late('build/builder/a', 3); const withPull = { [ML]: [{ number: 5, title: 'Work on a branch', body: '## What this means for you\nA sample.\n', branch: 'build/builder/a', tip: a.sha, opened: NOW - 3 * HOUR, files: ['src/a.txt'] }] };
  let c = calm(await at(still(), { samples: { [ML]: a.r }, plain: withPull, before: (gh) => { for (const x of gh.p[ML].pulls) x.draft = true; } }) /* a draft waits on nobody */); assert.match(c, /Last work recorded in Model-Lab, 3 hours ago\./); assert.match(c, /\b3 projects are quiet\./);
  const b = late('build/builder/b', 3); c = calm(await at(still(), { samples: { [ML]: b.r } })); assert.ok(!/Model-Lab, 3 hours/.test(c), c); assert.match(c, /\b4 projects are quiet\./);
  const edge = (h) => { const r = still(); commitTo(r, { 'docs/late.md': 'a\n' }, NOW - h * HOUR, 'File a late record'); return r; };
  assert.equal((calm(await at(edge(23.8))).match(QUIET) || [])[1], '3'); assert.equal((calm(await at(edge(24.2))).match(QUIET) || [])[1], '4');
});
test('AC7: each session at work by its name, or by what it set out to do where it has none, and the automatic work running on GitHub; then no "Last work recorded"', async () => {
  const id = `session_01${'NONAME'.padEnd(22, 'x')}`; const r = people(); commitTo(r, { [sessionFile(id)]: lines(id, ['start', NOW - 2 * HOUR]) }, NOW - 1.9 * HOUR, 'P-001: its lines\n\nAgent-Session: session_00Filer');
  const c = calm(await at(r, { before: (gh) => { gh.p[SD].runs.push(run(SD, { id: 9001, at: iso(NOW - 3 * MIN), head_sha: head(r), status: 'in_progress', conclusion: null })); } })); const errs = [];
  for (const n of ['Almost a day', 'Works on', 'Named and open', 'Back at work', `Set out for ${id.slice(8, 14)}`, 'governance']) if (!c.includes(n)) errs.push(`"${n}" is not in it`); for (const n of ['Went silent', 'Handed over', 'Opened again', 'Over and done', 'Sat down again', 'Last work recorded']) if (c.includes(n)) errs.push(`"${n}" is in it`);
  if ((c.match(QUIET) || [])[1] !== '3') errs.push('it doesn\'t count 3 quiet projects'); assert.deepEqual(errs, [], c);
});
test('J1, AC7: a session with no file on main is not named, but its work counts', async () => {
  const id = `session_01${'NOFILE'.padEnd(22, 'x')}`; const r = serviceDesk({ waits: false, rows: 30 }); commitTo(r, { 'docs/late.md': 'a\n' }, NOW - 30 * MIN - 20000, `P-001: work on\n\nOutcome: more\nAgent-Session: ${id}`);
  const c = calm(await at(r)); assert.match(c, /Last work recorded in Service-Desk, 3[01] minutes ago\./); assert.ok(!c.includes('NOFILE'), c); assert.match(c, /\b3 projects are quiet\./);
});
test('AC7: a project that couldn\'t be read is counted as not known, never as quiet', async () => {
  const d = await at(silent(), { none: [PO], before: (gh) => { gh.fail((e) => e.repo === PO, { left: 1e6, status: 502 }); } }); const t = d.text(); assert.match(t, /(Checking|can't read|can't be read)[^.]*Personal-Org|Personal-Org\S* (can't|Checking)/i, 'the setting'); assert.ok(!/Nothing needs you\b/.test(t), 'S-020 AC54: never while one can\'t be read');
  const n = (t.match(QUIET) || [])[1]; assert.ok(n === undefined || n === '2', `Model-Lab and the portfolio are quiet, and it says ${n}`);
});

// ---------- the portfolio ----------
const folio = () => { const T = (h) => NOW - h * HOUR; const by = 'chief-of-staff';
  return repo(PF, [{ at: T(900), who: 'owner', message: 'Start the portfolio', files: { 'README.md': '# Portfolio\n', 'ideas/IDEAS.md': '# Ideas\n' } }, { at: T(800), who: by, message: 'File a memo\n\nAgent-Session: session_00Folio', files: { 'research/Q-101-memo.md': '# Portfolio memo 1\n\nA sample record.\n' } },
    { at: T(790), who: 'builder', branch: 'build/builder/f7', id: 'tip', message: 'Tidy the sample\n\nAgent-Session: session_00Folio', files: { 'docs/tidy.md': 'a\n' } }, { at: T(780), who: 'orchestrator', id: 'merge', from: null, merge: 'build/builder/f7', message: 'Merge pull request #7 from shumpmaster/build/builder/f7\n\nTidy the sample', files: {} },
    { at: T(760), who: by, message: 'File another memo\n\nAgent-Session: session_00Folio', files: { 'research/Q-102-memo.md': '# Portfolio memo 2\n\nA sample record.\n' } }].reduce((l, c, i, a) => { if (c.branch) c.from = a[i - 1].id ||= `c${i - 1}`; if (c.merge) c.merge = 'tip'; l.push(c); return l; }, [])); };
test('AC7: the portfolio\'s page has its steps, its branch and its map, read straight from GitHub; while it reads for the first time it says that may take 5 minutes, and it is there within them', async () => {
  const r = folio(); const pr = [{ number: 7, title: 'Tidy the sample', body: 'A sample.\n', branch: 'build/builder/f7', tip: r.of.tip, opened: NOW - 785 * HOUR, merged: NOW - 780 * HOUR, merge: r.of.merge, files: ['docs/tidy.md'] }]; const { put, paged } = await import('../S-027/s027-pulls.mjs');
  let open; const held = new Promise((k) => { open = k; }); const own = phone(); let d = await openDesk({ samples: { [PF]: r }, hash: PROJECT(PF), ...own, before: (gh) => { paged(gh); put(gh, PF, pr); }, onCall: async (c, p) => { if (d) await p.hold(held); return null; } }); const first = d.text(); open(); await d.pass(5 * MIN); await d.unfold();
  assert.match(first, /\b5 minutes\b/, `it doesn't say how long: ${first.slice(0, 400)}`); assert.ok(!/keeps no list of the portfolio's events/.test(d.text())); const ids = d.rows().map((e) => e.attrs['data-event']); for (const k of [`/merge/${r.of.merge}`, '/pull request/7']) assert.ok(ids.some((i) => i.endsWith(k)), `${k} is in no row: ${ids.join(' ')}`); assert.ok(ids.length >= 4, ids.join(' '));
  const map = d.by('data-k', 'tl-branch-map')[0]; assert.ok(map && findAll(map, (e) => e.attrs && 'data-n' in e.attrs).length >= 3, 'it has no map'); assert.match(words(map), /#7/); assert.equal(d.ready().length, 0, 'a ready-made list was asked for');
  d = await openDesk({ samples: { [PF]: r }, hash: PROJECT(PF), ...own, at: NOW + HOUR, before: (gh) => { paged(gh); put(gh, PF, pr); } }); await d.pass(20000); assert.ok(!/\b5 minutes\b/.test(d.text()), 'a later opening still says so');
});
