// S-029 J1, AC1, AC2, AC3 and AC5 without a browser: the join, its record, the build that holds the record to the
// reviewed files, and the deploy's own command. Each check runs the plan's commands on a copy of the repository. Check
// author, from specs/S-029.md (frozen 2026-12-23), before any work exists. Red before the build: there is no join.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { FOUR, CODE, EARLY, JOIN, TOOL_ARG, HERE, copy, joinedCopy, sync, build, join, must, has, read, write, record, sha, shaOf, snapshot, changed, closure, plant, toolVersion, packages, scratch, run } from './s029-copy.mjs';
import { WORKER, wrong } from '../S-027/s027-early.mjs';

const OURS = FOUR.map((f) => `src/public/${f}`).sort();
const tail = (r) => r.out.trim().split('\n').slice(-12).join('\n');
const passes = (r, what) => assert.equal(r.code, 0, `${what} should pass, and ended with ${r.code}:\n${tail(r)}`);
const stops = (r, what) => assert.ok(r.code !== 0 && r.code !== -1, `${what}: it should stop, and ended with ${r.code}:\n${tail(r)}`);

describe('S-029 the join', { concurrency: 1 }, () => {
  // join-test: S-029/J1
  test('J1: src/joined.json holds the tool\'s version, the four files, what went into each and its SHA-256, in the plan\'s form and order', async () => {
    const dir = await copy(); const r = record(dir);
    assert.deepEqual(Object.keys(r).sort(), ['files', 'tool']);
    assert.equal(r.tool, `esbuild ${toolVersion()}`);
    assert.deepEqual(Object.keys(r.files), FOUR, 'the four files the join writes, sorted');
    for (const f of FOUR) assert.match(r.files[f].sha256, /^[0-9a-f]{64}$/);
    assert.deepEqual(Object.keys(r.files['index.html']), ['sha256'], '"from" is left out for index.html');
    for (const f of CODE) { assert.deepEqual(Object.keys(r.files[f]).sort(), ['from', 'sha256']); assert.deepEqual(r.files[f].from, closure(dir, f), `the files that went into ${f}, sorted, as the browser would take them`); }
    for (const f of ['sandbox.js', 'timeline.js']) assert.ok(r.files['app.js'].from.includes(f), `${f} is inside app.js`);
  });
  // join-test: S-029/J2
  test('J2: the early request\'s file and app.js share no module, and neither takes in the other', async () => {
    const { files } = record(await copy()); const app = new Set(files['app.js'].from);
    assert.deepEqual(files[EARLY].from.filter((f) => app.has(f)), []);
  });

  test('AC3, J1: the deploy\'s own command, with nothing installed under src/, writes exactly the joined files the record names, and changes no other file', async () => {
    const dir = await copy({ src: false }); const was = snapshot(dir); passes(await join(dir), 'the join'); const is = snapshot(dir);
    assert.deepEqual(changed(was, is), OURS); const r = record(dir); for (const f of FOUR) assert.equal(shaOf(dir, f), r.files[f].sha256, f);
  });
  test('AC2: the joined files are never committed: no file under src/ is one of them', async () => {
    const dir = await copy(); const r = record(dir); const names = new Set(FOUR.map((f) => r.files[f].sha256));
    assert.deepEqual(Object.entries(snapshot(dir)).filter(([f, s]) => f.startsWith('src/') && names.has(s)).map(([f]) => f), []);
  });
  test('AC2: two joins of the same files, in different folders, give the same bytes', async () => {
    const got = []; for (const name of ['a', 'another folder/with-a-much-longer-name/desk']) { const dir = await joinedCopy({ name }); got.push(FOUR.map((f) => shaOf(dir, f))); }
    assert.deepEqual(got[0], got[1]);
    // the record itself, made again elsewhere, is the same too
    const dir = await copy({ name: 'elsewhere' }); const kept = read(dir, 'src/joined.json'); passes(await sync(dir), 'sync'); assert.equal(read(dir, 'src/joined.json'), kept, 'sync, with no file changed, changes src/joined.json');
  });
  test('AC1: spaces and comments are taken out and every name is kept, a function\'s and its parameter\'s', async () => {
    const dir = await joinedCopy({ plant: (d) => plant(d, '// S029 A COMMENT\nexport function s029KeptByName(  s029Parameter  ) {\n    /* S029 A COMMENT */\n    if (!s029Parameter) throw new Error(\'S029 none\');\n\n    return [ s029Parameter ,   joined ];\n}\nglobalThis.s029 = s029KeptByName;') });
    const t = read(dir, 'src/public/app.js'); const i = t.indexOf('function s029KeptByName'); assert.ok(i >= 0, 'the function\'s name is gone');
    const part = t.slice(i, t.indexOf('joined', i)); assert.match(part, /^function s029KeptByName\(s029Parameter\)/); assert.ok(!/\s{2}|\n|, | ,|\{ /.test(part), `spaces are left: ${JSON.stringify(part)}`); assert.ok(!t.includes('S029 A COMMENT'), 'a comment is left');
  });
  test('AC1, AC5: no joined file takes in another, and in index.html the join only takes out the early lines of files now inside app.js', async () => {
    const dir = await copy({ src: false }); const was = read(dir, 'src/public/index.html').split('\n'); passes(await join(dir), 'the join'); const is = read(dir, 'src/public/index.html').split('\n');
    const inside = new Set(record(dir).files['app.js'].from.filter((f) => !CODE.includes(f))); const gone = []; let k = 0;
    for (const l of was) if (is[k] === l) k += 1; else gone.push(l);
    assert.equal(k, is.length, `the join wrote a line of its own into index.html: ${is[k]}`);
    const file = (l) => (l.match(/^\s*<link rel="modulepreload"[^>]*href="\/?([^"]+)">$/) || [])[1];
    assert.deepEqual(gone.filter((l) => l.trim() && !inside.has(file(l))), [], 'lines taken out that ask for no file now inside app.js');
    assert.deepEqual(is.map(file).filter((f) => f && inside.has(f)), [], 'early lines left for files now inside app.js');
    // As the owner changed it under S-038: early.js asks for the worker's file, by whether a ready-made list is on its way; no line does.
    assert.deepEqual(is.filter((l) => l.includes(WORKER)), [], `index.html still asks for ${WORKER}`); assert.ok(read(dir, 'src/public/app.js').includes(WORKER), `app.js never asks for ${WORKER}`); assert.deepEqual(await wrong(read(dir, `src/public/${EARLY}`)), []);
    for (const f of CODE.filter((x) => x !== WORKER)) assert.ok(is.some((l) => (l.includes(`href="${f}"`) || l.includes(`href="/${f}"`) || l.includes(`src="${f}"`) || l.includes(`src="/${f}"`))), `no line asks for ${f}`);
    assert.ok(is.some((l) => /http-equiv="Content-Security-Policy"/.test(l) && /script-src 'self';/.test(l)));
    for (const f of CODE) assert.deepEqual(read(dir, `src/public/${f}`).match(/(?:^|[;}\n])\s*(?:import|export)\s*(?:["'{*]|[\w$]+\s+from)[^;]{0,60}|\bimport\s*\(/g), null, `${f}, joined, takes in another file`);
  });

  test('J1: where the joining tool\'s version is not the record\'s, the deploy\'s command stops', async () => {
    const dir = await copy({ src: false }); passes(await join(dir), 'the join as it is'); const d2 = await copy({ src: false }); const r = record(d2); r.tool = 'esbuild 0.0.1'; assert.notEqual(r.tool, record(dir).tool); write(d2, 'src/joined.json', `${JSON.stringify(r, null, 2)}\n`);
    stops(await join(d2), 'the record names another version');
  });
  test('AC3, J1: where a fingerprint differs, the deploy\'s command stops: for each of the four files, changed or misnamed, and with no record', async () => {
    const errs = []; const stop = async (what, dir) => { const r = await join(dir); if (r.code === 0 || r.code === -1) errs.push(`${what}: ended with ${r.code}`); };
    for (const f of FOUR) {
      const dir = await copy({ src: false }); const p = `src/public/${f}`; write(dir, p, f === 'index.html' ? read(dir, p).replace('<title>', '<title>x') : `${read(dir, p)}\nglobalThis.s029Changed = 1;\n`); await stop(`${f} changed`, dir);
      const d2 = await copy({ src: false }); const r = record(d2); r.files[f].sha256 = sha(f); write(d2, 'src/joined.json', `${JSON.stringify(r, null, 2)}\n`); await stop(`${f} named by another fingerprint`, d2);
    }
    const none = await copy({ src: false }); record(none); fs.rmSync(path.join(none, 'src/joined.json')); await stop('no src/joined.json', none);
    assert.deepEqual(errs, []);
  });
  test('AC3: the join writes its own four files and no other, whatever the record names', async () => {
    const more = ['sandbox.js', 'sw.js', '../functions/_middleware.js', '../../.github/workflows/desk-deploy.yml'];
    const dir = await copy({ src: false }); const r = record(dir); for (const f of more) r.files[f] = { from: [f], sha256: shaOf(dir, 'app.js') }; write(dir, 'src/joined.json', `${JSON.stringify(r, null, 2)}\n`);
    const was = snapshot(dir); const got = await join(dir); assert.notEqual(got.code, -1, got.out); assert.deepEqual(changed(was, snapshot(dir)).filter((f) => !OURS.includes(f)), []);
    const text = read(dir, JOIN); for (const f of FOUR) assert.ok(text.includes(f), `${JOIN} does not name ${f} itself`);
  });
  test('AC3: join.mjs loads only Node\'s own parts and the joining tool', async () => {
    const dir = await copy({ src: false }); const log = path.join(scratch(), 'seen'); fs.rmSync(log, { force: true });
    passes(await join(dir, { env: { NODE_OPTIONS: `--import=${path.join(HERE, 's029-seen.mjs')}`, S029_SEEN: log } }), 'the join');
    const tool = `file://${packages()}/`; const own = [`file://${fs.realpathSync(dir)}/${JOIN}`, `file://${HERE}/s029-seen.mjs`]; const seen = [...new Set(fs.readFileSync(log, 'utf8').trim().split('\n'))];
    assert.ok(seen.some((u) => u.startsWith(`${tool}esbuild/`)), 'the joining tool was not seen: the check itself is at fault');
    assert.deepEqual(seen.filter((u) => !u.startsWith('node:') && !own.includes(u) && !u.startsWith(`${tool}esbuild/`) && !u.startsWith(`${tool}@esbuild/`)), []);
    // and what its text names, run or not
    assert.deepEqual([...read(dir, JOIN).matchAll(/(?:\bfrom|\bimport|\brequire)\s*\(?\s*(['"`])([^'"`]+)\1/g)].map((m) => m[2]).filter((s) => !s.startsWith('node:') && s !== 'esbuild'), []);
  });
});

describe('S-029 the build', { concurrency: 1 }, () => {
  test('J1: a page file changed without sync fails the build, for each of the four and for a file inside app.js; sync settles it', async () => {
    const dir = await copy(); record(dir); passes(await build(dir), 'the build of the repository as it is'); const errs = [];
    for (const f of [...CODE, 'index.html', 'sandbox.js']) {
      const p = `src/public/${f}`; const was = read(dir, p); write(dir, p, f === 'index.html' ? was.replace('<title>', '<title>x') : `${was}\nglobalThis.s029Changed = 1;\n`);
      const r = await build(dir); if (r.code === 0) errs.push(`${f} changed: the build passes`); write(dir, p, was);
    }
    assert.deepEqual(errs, []);
    fs.appendFileSync(path.join(dir, 'src/public/sandbox.js'), '\nglobalThis.s029Changed = 1;\n'); const old = record(dir); passes(await sync(dir), 'sync'); passes(await build(dir), 'the build after sync');
    const now = record(dir); assert.deepEqual(FOUR.filter((f) => old.files[f].sha256 !== now.files[f].sha256), ['app.js']);
  });
  test('J1: a record that differs from the join in any way fails the build: its tool, a fingerprint, a list of files, a file more or fewer, no record', async () => {
    const dir = await copy(); record(dir); passes(await build(dir), 'the build as it is'); const kept = read(dir, 'src/joined.json'); const errs = [];
    const ways = { 'another version of the tool': (r) => { r.tool = 'esbuild 0.0.1'; }, 'another fingerprint': (r) => { r.files['tl-build.js'].sha256 = sha('x'); }, 'a file left out of a list': (r) => { r.files['app.js'].from.pop(); }, 'a file more': (r) => { r.files['sw.js'] = { from: ['sw.js'], sha256: shaOf(dir, 'sw.js') }; }, 'a file fewer': (r) => { delete r.files[EARLY]; } };
    for (const [what, f] of Object.entries(ways)) { const r = JSON.parse(kept); f(r); write(dir, 'src/joined.json', `${JSON.stringify(r, null, 2)}\n`); if ((await build(dir)).code === 0) errs.push(`${what}: the build passes`); }
    fs.rmSync(path.join(dir, 'src/joined.json')); if ((await build(dir)).code === 0) errs.push('no record: the build passes');
    assert.deepEqual(errs, []);
  });
  test('J1: a new page file fails the build until sync, which puts it inside app.js', async () => {
    const dir = await copy(); record(dir); plant(dir, 'globalThis.s029Order = joined;'); stops(await build(dir), 'a new page file, not synced');
    passes(await sync(dir), 'sync'); passes(await build(dir), 'the build after sync'); assert.ok(record(dir).files['app.js'].from.includes('s029-plant.js'));
    const old = await copy(); const r = record(dir); assert.notEqual(r.files['app.js'].sha256, record(old).files['app.js'].sha256);
  });
  test('J1: an index.html with no early lines: the build fails and the deploy\'s command stops; one sync puts the lines and the record right', async () => {
    const dir = await copy(); const [html, kept] = [read(dir, 'src/public/index.html'), read(dir, 'src/joined.json')]; const none = html.replace(/^.*rel="modulepreload".*\n/gm, ''); assert.notEqual(none, html);
    write(dir, 'src/public/index.html', none); stops(await build(dir), 'the build'); stops(await join(dir), 'the join'); write(dir, 'src/public/index.html', none);
    passes(await sync(dir), 'sync'); passes(await build(dir), 'the build after one sync'); assert.equal(read(dir, 'src/public/index.html'), html); assert.equal(read(dir, 'src/joined.json'), kept);
  });
  // Each of these is planted beside a fair twin, which the same build passes: so the build stops at the fault itself.
  const FAULTS = {
    'the tool gives a warning': ['export const twice = { a: 1, a: 2 };\nglobalThis.s029 = twice;', 'export const twice = { a: 1, b: 2 };\nglobalThis.s029 = twice;'],
    'a file is taken from outside src/public/': ['globalThis.s029 = () => import(`../lib/timefmt.js`);', 'globalThis.s029 = () => import(`./lib/timefmt.js`);'],
    'a joined file still asks for a code file, by a name worked out as it runs': ['globalThis.s029 = (f) => import(f);', 'globalThis.s029 = (f) => fetch(f);'],
    'a joined file starts a worker other than tl-build.js': ['globalThis.s029 = () => new Worker(new URL(\'./s029-other.js\', import.meta.url), { type: \'module\' });', 'globalThis.s029 = () => new Worker(new URL(\'./tl-build.js\', import.meta.url), { type: \'module\' });'],
  };
  for (const [what, [bad, fair]] of Object.entries(FAULTS)) {
    test(`AC2: the build fails where ${what}`, async () => {
      const more = { 's029-other.js': 'postMessage(1);\n' };
      const good = await copy(); record(good); plant(good, fair, more); passes(await sync(good), 'sync of the fair twin'); passes(await build(good), 'the build of the fair twin');
      const dir = await copy(); plant(dir, bad, more); await sync(dir); stops(await build(dir), what);
    });
  }
  test('AC2: npm test does not run the browser check, and the desk gains no package', async () => {
    const dir = await copy(); assert.ok(has(dir, 'tests/desk/browser/s029-joined.mjs'), 'tests/desk/browser/s029-joined.mjs does not exist');
    const pkg = JSON.parse(read(dir, 'src/package.json')); assert.equal(pkg.scripts.test, 'node --test ../tests/desk/*.test.mjs'); assert.deepEqual(pkg.devDependencies, { wrangler: '4.148.0' }); assert.equal(pkg.dependencies, undefined);
  });
});
