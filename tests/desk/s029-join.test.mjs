// S-029 AC2, AC3, AC5 and J1, and S-051 AC2 and J1: the join (src/tools/join.mjs) on a small page of its own. The build holds the desk's own
// joined files to src/joined.json (tools/build.mjs), and the locked tests run both on the whole desk.
// join-test: S-029/J1
// join-test: S-051/J1
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SRC } from './helpers.mjs';

const TOOL = join(SRC, 'node_modules/esbuild');
const STYLES = ['sandbox.css', 'style.css', 'timeline.css'];
const SEVEN = ['app.js', 'early.js', 'index.html', ...STYLES, 'tl-build.js'];
const dir = mkdtempSync(join(tmpdir(), 's029-join-'));
after(() => rmSync(dir, { recursive: true, force: true }));

const early = (f) => `<link rel="modulepreload" fetchpriority="low" href="${f}">\n`;
const PAGE = `<head>\n<script src="early.js"></script>\n<link rel="preload" as="style" href="a.css">\n${['app.js', 'lib/a.js', 'late.js', 'tl-build.js'].map(early).join('')}</head>\n<script type="module" src="app.js"></script>\n`;
const FILES = {
  'app.js': '// a comment\nimport { a } from \'./lib/a.js\';\nexport function start(  first  ) {\n  return a(first);\n}\nimport(\'./late.js\').then((m) => m.late(start));\n',
  'lib/a.js': 'export const a = (x) => x;\n',
  'late.js': 'export const late = () => new Worker(new URL(\'./tl-build.js\', import.meta.url), { type: \'module\' });\n',
  'early.js': '(function () {\n  \'use strict\';\n  window.first = 1;\n}());\n',
  'tl-build.js': 'import { a } from \'./lib/a.js\';\nself.onmessage = (e) => a(e.data);\n',
  'index.html': PAGE,
  ...Object.fromEntries(STYLES.map((f) => [f, `/* ${f} */\n.a { top: 0; /* why */ }\n`])),
  'sw.js': 'self.x = 1;\n',
};
let n = 0;
/** The small page with `more` laid over it: { src, join(), record(), sync(), run(...args), read(f) }. */
async function desk(more = {}) {
  const src = join(dir, `${'d'.repeat(n += 1)}`, 'src');
  const put = (f, text) => { mkdirSync(dirname(join(src, f)), { recursive: true }); writeFileSync(join(src, f), text); };
  for (const [f, text] of Object.entries({ ...FILES, ...more })) put(`public/${f}`, text);
  put('package.json', '{ "type": "module" }\n');
  mkdirSync(join(src, 'tools'));
  cpSync(join(SRC, 'tools/join.mjs'), join(src, 'tools/join.mjs'));
  const m = await import(pathToFileURL(join(src, 'tools/join.mjs')).href);
  const d = { src, put, read: (f) => readFileSync(join(src, f), 'utf8'), join: () => m.joinPage(TOOL),
    sync: async () => { const r = await d.join(); put('joined.json', m.recordText(r.record)); return r; },
    run: (...args) => { const r = spawnSync(process.execPath, ['tools/join.mjs', ...args], { cwd: src, encoding: 'utf8' }); return { code: r.status, out: `${r.stdout}${r.stderr}` }; } };
  return d;
}

test('J1: the record names the tool, the seven files, what went into each and its fingerprint, sorted; a script loaded on demand is inside', async () => {
  const { record, bytes, errors } = await (await desk()).join();
  assert.deepEqual(errors, []);
  assert.equal(record.tool, `esbuild ${JSON.parse(readFileSync(join(TOOL, 'package.json'), 'utf8')).version}`);
  assert.deepEqual(Object.entries(record.files).map(([f, r]) => [f, r.from]), [['app.js', ['app.js', 'late.js', 'lib/a.js']], ['early.js', ['early.js']], ['index.html', undefined], ...STYLES.map((f) => [f, undefined]), ['tl-build.js', ['lib/a.js', 'tl-build.js']]]);
  const app = String(bytes['app.js']);
  assert.match(app, /function start\(first\)\{return a\(first\)\}/, 'names kept, spaces out');
  assert.doesNotMatch(app, /a comment/);
  assert.match(app, /new URL\("\.\/tl-build\.js",import\.meta\.url\)/, 'the worker\'s address is still worked out from the file\'s own');
});

test('AC2: the same files in another folder give the same bytes', async () => {
  const [one, two] = [await (await desk()).join(), await (await desk()).join()];
  assert.deepEqual(one.record, two.record);
});

test('AC5, J1: index.html loses only the early lines of files inside app.js, and one with none is left as it is', async () => {
  const lines = String((await (await desk()).join()).bytes['index.html']);
  assert.equal(lines, PAGE.replace(early('lib/a.js'), '').replace(early('late.js'), ''));
  const bare = '<script src="early.js"></script>\n<script type="module" src="app.js"></script>\n';
  const r = await (await desk({ 'index.html': bare })).join();
  assert.deepEqual([r.errors, String(r.bytes['index.html'])], [[], bare]);
});

test('AC3: the deploy\'s command writes the seven files and no other, and only where all of them are the record\'s', async () => {
  const d = await desk();
  const { bytes } = await d.sync();
  assert.equal(d.run('--tool', TOOL).code, 0);
  assert.equal(d.read('public/app.js'), FILES['app.js'], 'without --write nothing is written');
  const r = d.run('--write', '--tool', TOOL);
  assert.equal(r.code, 0, r.out);
  for (const f of SEVEN) assert.equal(d.read(`public/${f}`), String(bytes[f]), f);
  for (const f of ['lib/a.js', 'late.js', 'sw.js']) assert.equal(d.read(`public/${f}`), FILES[f], f);
  assert.deepEqual(readdirSync(join(d.src, 'public')).sort(), ['app.js', 'early.js', 'index.html', 'late.js', 'lib', 'sandbox.css', 'style.css', 'sw.js', 'timeline.css', 'tl-build.js']);
  for (const f of STYLES) assert.equal(d.read(`public/${f}`), '\n.a { top: 0;  }\n', `${f}: its notes gone and nothing else`);
  assert.notEqual(d.run('--write', '--tool', TOOL).code, 0, 'a page already joined is not joined again');
});

test('AC3, J1: a file changed or added without sync, another version of the tool, a wrong record or none: it stops and writes nothing', async () => {
  const ways = {
    'a file inside app.js changed': (d) => d.put('public/late.js', `${FILES['late.js']}globalThis.y = 2;\n`),
    'a new page file': (d) => { d.put('public/new.js', 'globalThis.z = 3;\n'); d.put('public/app.js', `${FILES['app.js']}import './new.js';\n`); },
    'a rule of a style file changed': (d) => d.put('public/style.css', `${FILES['style.css']}.b { top: 0; }\n`),
    'index.html changed': (d) => d.put('public/index.html', `${PAGE}<p>\n`),
    'another version of the tool': (d) => d.put('joined.json', d.read('joined.json').replace(/esbuild [\d.]+/, 'esbuild 0.0.1')),
    'a file more in the record': (d) => { const r = JSON.parse(d.read('joined.json')); r.files['sw.js'] = r.files['app.js']; d.put('joined.json', JSON.stringify(r)); },
    'a record that is not JSON': (d) => d.put('joined.json', '<<<<<<< ours\n'),
    'no record': (d) => rmSync(join(d.src, 'joined.json')),
  };
  for (const [what, change] of Object.entries(ways)) {
    const d = await desk();
    await d.sync();
    change(d);
    const was = SEVEN.map((f) => d.read(`public/${f}`));
    const r = d.run('--write', '--tool', TOOL);
    assert.equal(r.code, 1, `${what}: ${r.out}`);
    assert.match(r.out, /^join: .*joined\.json/m, what);
    assert.deepEqual(SEVEN.map((f) => d.read(`public/${f}`)), was, what);
  }
  const d = await desk();
  await d.sync();
  for (const args of [[], ['--write'], ['--tool'], ['--write', '--tool', TOOL, '--force']]) assert.match(d.run(...args).out, /usage/, args.join(' '));
});

test('AC2: it refuses what the tool warns of, a file from outside src/public/, and a joined file that still asks for code', async () => {
  const add = (code) => ({ 'app.js': `${FILES['app.js']}${code}\n` });
  const ways = [
    [add('globalThis.o = { a: 1, a: 2 };'), /the joining tool warns: Duplicate key "a"/],
    [{ ...add('import \'../outside.js\';'), '../outside.js': 'globalThis.o = 1;\n' }, /takes in \.\.\/outside\.js, from outside src\/public\//],
    [add('globalThis.o = (f) => import(f);'), /app\.js, joined, still asks for a file by import\(\)/],
    [add('import \'https://example.com/x.js\';'), /still asks for https:\/\/example\.com\/x\.js/],
    [add('globalThis.o = () => new Worker(new URL(\'./sw.js\', import.meta.url));'), /still asks for a worker other than tl-build\.js/],
    [add('globalThis.o = (f) => new SharedWorker(f);'), /still asks for a worker other than tl-build\.js/],
    [{ 'tl-build.js': 'importScripts(\'sw.js\');\n' }, /tl-build\.js, joined, still asks for a file by importScripts\(\)/],
    // a file only the worker takes in is not inside app.js, so its early line stays and the page would ask for it
    [{ 'index.html': PAGE.replace('</head>', `${early('sw.js')}</head>`) }, /index\.html, joined, still asks for "sw\.js"/],
  ];
  for (const [more, said] of ways) {
    const d = await desk(more);
    const { errors } = await d.sync();
    assert.ok(errors.some((e) => said.test(e)), `${said}: ${errors.join('; ')}`);
    assert.equal(d.run('--write', '--tool', TOOL).code, 1, 'and so does the deploy\'s command');
  }
});

test('AC3: a link, or a file that is not its own, where the page\'s files or folders should be: it stops before it joins, and writes nothing there or beyond', async () => {
  const away = (d, f) => { const to = join(d.src, '..', `away-${f.replace(/\W/g, '-')}`); renameSync(join(d.src, f), to); return to; };
  const linked = (f) => (d) => { const to = away(d, f); symlinkSync(to, join(d.src, f)); return to; };
  const ways = {
    ...Object.fromEntries(SEVEN.map((f) => [`public/${f}`, linked(`public/${f}`)])),
    'public': linked('public'), 'public/lib': linked('public/lib'), 'public/late.js': linked('public/late.js'), 'joined.json': linked('joined.json'),
    // a link to another file of the page's own folder, and one to nothing
    'public/index.html (to sw.js)': (d) => { rmSync(join(d.src, 'public/index.html')); symlinkSync('sw.js', join(d.src, 'public/index.html')); },
    'public/early.js (to nothing)': (d) => { rmSync(join(d.src, 'public/early.js')); symlinkSync('../../none', join(d.src, 'public/early.js')); },
    'public/index.html (the same file under two names)': (d) => linkSync(join(d.src, 'public/index.html'), join(d.src, '..', 'second')),
    'public/tl-build.js (a folder)': (d) => { rmSync(join(d.src, 'public/tl-build.js')); mkdirSync(join(d.src, 'public/tl-build.js')); },
  };
  const all = (at) => readdirSync(at, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => [join(e.parentPath, e.name), readFileSync(join(e.parentPath, e.name), 'utf8')]);
  for (const [what, change] of Object.entries(ways)) {
    const d = await desk();
    await d.sync();
    change(d);
    const was = all(join(d.src, '..'));
    const r = d.run('--write', '--tool', TOOL);
    assert.equal(r.code, 1, `${what}: ${r.out}`);
    assert.match(r.out, new RegExp(`^join: src/${what.split(' ')[0].replace(/\./g, '\\.')} is not a plain (file|folder) of its own`, 'm'), what);
    assert.deepEqual(all(join(d.src, '..')), was, what);
    await assert.rejects(d.join(), /is not a plain (file|folder) of its own/, `${what}: nor does sync join it`);
  }
});

test('AC3: a link put in the place of one of the seven after the check is not written through, and none of the seven is written', async () => {
  const swaps = {
    'the file': (d) => { const to = join(d.src, '..', 'beyond'); renameSync(join(d.src, 'public/index.html'), to); symlinkSync(to, join(d.src, 'public/index.html')); },
    'the folder': (d) => { const to = join(d.src, '..', 'beyond'); renameSync(join(d.src, 'public'), to); cpSync(to, join(d.src, '..', 'copy'), { recursive: true }); symlinkSync('../copy', join(d.src, 'public')); },
  };
  for (const [what, swap] of Object.entries(swaps)) {
    const d = await desk();
    const { bytes } = await d.sync();
    const m = await import(pathToFileURL(join(d.src, 'tools/join.mjs')).href);
    const own = m.ownFiles();
    swap(d);
    assert.throws(() => m.writeJoined(bytes, own), what);
    for (const f of SEVEN) assert.equal(d.read(`public/${f}`), FILES[f], `${what}: ${f}`);
  }
});

test('S-051 AC2: a note is taken out of a style file only where the styles say the same without it; else the join stops and says why', async () => {
  const { onlyNotesGone } = await import(pathToFileURL(join((await desk()).src, 'tools/join.mjs')).href);
  const ways = [
    // beside a mark that stands by itself, a note keeps nothing apart
    ['.a:/* n */hover { top: 0; }', null], ['.a/* n */, .b { color:/* n */red; }', null], ['.a { width: calc(/* n */1px); }', null], ['.a { content: "\\/* no note */"; }', null],
    ['.a { margin: 0/* n */1px; }', /put a space beside it/], ['.a { color: rgb/* n */(1, 2, 3); }', /put a space beside it/], ['.a/* n */.b { top: 0; }', /put a space beside it/],
    ['.a\\/* n */ { top: 0; }', /after a backslash/], ['.a\\\\/* n */ { top: 0; }', /after a backslash/], ['.a { top: 0; } /* n', /no end/],
    // the space beside the note would go with the letter written before it: only the joining tool's reading tells
    ['.\\41/* n */ .b { top: 0; }', /reads it otherwise/], ['.a\\:/* n */b { top: 0; }', /the joining tool warns/],
    // what belongs to an escape keeps nothing apart, nor does a space CSS doesn't know; the tool reads most of these alike, so the letters must tell
    ...['\\41 /* n */b', '\\41\r\n/* n */b', '\\000041\t/* n */b', 'a\\ /* n */b', 'x\\:/* n */b', 'x\\,/* n */b', 'x\\(/* n */b', 'x\\;/* n */b', 'a\u00a0/* n */b', 'a/* n */\u00a0b'].map((v) => [`.a { font-family: ${v}; }`, /put a space beside it/]),
    ['.a { animation: 1s x\\:/* n */infinite; }', /put a space beside it/], ['.a { animation-name: x\\,/* n */b; }', /put a space beside it/],
    ['.a { font-family: \\41/* n */ b; }', /reads it otherwise/],
    ['.a { font-family: \\41  /* n */b; }', null], ['.a { font-family: \\41;/* n */top: 0; }', null], ['.a { top: 0;\t/* n */left: 0; }', null], ['.a { content: "\\2026";/* n */top: 0; }', null],
    // a name that only ends in url( holds no address, so its note goes; an address with a note in it is kept, and one with no end stops the join
    ...['\u00e9url(/* n */)', '#url(/* n */)', '@url(/* n */)', 'x\\:url(/* n */)', '\\41 url(/* n */)', 'my-url(/* n */)'].map((v) => [`.a { width: ${v}; }`, null]),
    ['.a { background: url(a/*b*/c),url(/*d*/e); }', null], ['.a { background: url(a /* n */', /the joining tool warns/],
    ['\\\n.a { top: 0; }', /the joining tool can't read it/],
  ];
  for (const [css, said] of ways) {
    const d = await desk({ 'style.css': css });
    const { bytes, errors } = await d.join();
    if (said) { assert.ok(errors.some((e) => e.startsWith('style.css: ') && said.test(e)), `${css}: ${errors.join('; ')}`); continue; }
    assert.deepEqual(errors, [], css);
    assert.equal(String(bytes['style.css']), css.replace(/\/\* n \*\//g, ''));
  }
  assert.match((await onlyNotesGone('.a { top: 0; }/* n */', '.a { top: 1; }', TOOL)).join(), /more than the notes/);
  const d = await desk();
  writeFileSync(join(d.src, 'public/style.css'), Buffer.from([0x2f, 0x2a, 0xff, 0x2a, 0x2f, 0x0a]));
  assert.match((await d.join()).errors.join(), /style\.css is not all UTF-8/);
});

test('S-051: what a file holds is printed on one line, in quotes, so none of it can begin a line the workflow would take as an order', async () => {
  const { onlyNotesGone } = await import(pathToFileURL(join((await desk()).src, 'tools/join.mjs')).href);
  const left = '/*\n::warning::x */.a { top: 0; }';
  const page = await (await desk({ 'index.html': PAGE.replace('</head>', '<script src="\n::warning::x"></script></head>') })).join();
  for (const errors of [await onlyNotesGone(left, left, TOOL), page.errors]) {
    assert.ok(errors.some((e) => e.includes('\\n::warning::x')), errors.join('; '));
    for (const e of errors) assert.doesNotMatch(e, /\n/);
  }
});

test('S-051: a style file with an open quote and many addresses without an end is refused at once', async () => {
  const d = await desk({ 'style.css': `"${' url('.repeat(40000)}` });
  const from = Date.now();
  assert.match((await d.join()).errors.join(), /style\.css: the joining tool warns/);
  assert.ok(Date.now() - from < 2000, `${Date.now() - from} ms`);
});
