// join-test: S-051/J1
// S-051 AC1, AC2 and J1 without a browser: the style files lose their notes and nothing else, the record holds them to
// it, and the join stops where it can't be sure. Each check runs the plan's commands on a copy of the repository. Check
// author, from specs/S-051.md (frozen 2026-12-29), before any work exists. Red before the build.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { SEVEN, STYLES, TOOL_ARG, JOIN, at, add, asSent, build, changed, desk, fs, goes, join, lengths, notesOf, passes, path, read, record, refuseOne, scratch, sha, shaOf, snapshot, stops, stopsWhole, sync, without, write } from './s051-copy.mjs';

const same = (is, want, what) => { if (is === want) return; let i = 0; while (is[i] === want[i]) i += 1; assert.fail(`${what} is not the file with only its notes gone. At letter ${i} it holds ${JSON.stringify(is.slice(i, i + 60))}, and should hold ${JSON.stringify(want.slice(i, i + 60))}`); };
const sentRight = (dir, was, what = '') => { for (const f of STYLES) same(read(dir, at(f)), without(was[f]), `${what}${f}`); };
const texts = (dir) => Object.fromEntries(STYLES.map((f) => [f, read(dir, at(f))]));
const synced = async (dir, what) => { passes(await sync(dir), `${what}, sync`); await goes(dir, what); };

describe('S-051 the join', { concurrency: 1 }, () => {
  test('AC1: the deploy\'s own command sends the three style files without their notes, and otherwise the same to the letter', async () => {
    const dir = await desk({ src: false }); const was = texts(dir); passes(await join(dir), 'the join'); sentRight(dir, was);
  });
  test('AC1: the three together are at least 24,000 bytes smaller as sent', async () => {
    const dir = await desk({ src: false }); const sum = () => STYLES.reduce((n, f) => n + asSent(read(dir, at(f))), 0); const was = sum(); passes(await join(dir), 'the join'); const is = sum();
    assert.ok(was - is >= 24000, `${was} bytes as sent with the notes, ${is} without: ${was - is} fewer, and 24,000 are wanted`);
  });
  test('AC1: the repository\'s style files keep their notes: sync and build change none of them', async () => {
    const dir = await desk(); assert.deepEqual(Object.keys(record(dir).files), SEVEN, 'the seven files the join writes'); const was = texts(dir); for (const f of STYLES) assert.ok(notesOf(was[f]).length > 0, `${f} holds no note`);
    add(dir, 'style.css', '.s051-new { top: 0; } /* a note of S-051 */\n'); was['style.css'] = read(dir, at('style.css')); passes(await sync(dir), 'sync'); passes(await build(dir), 'the build'); assert.deepEqual(texts(dir), was);
  });

  // join-test: S-051/J1
  test('AC2, J1: src/joined.json names the three with the fingerprint of what is sent, and nothing else about them', async () => {
    const dir = await desk({ src: false }); const { files } = record(dir); assert.deepEqual(Object.keys(files), SEVEN); for (const f of STYLES) assert.deepEqual(files[f], { sha256: sha(without(read(dir, at(f)))) }, f);
    passes(await join(dir), 'the join'); for (const f of STYLES) assert.equal(shaOf(dir, f), files[f].sha256, f);
  });
  test('AC2, J1: a rule changed without sync stops the build and the deploy, in each of the three; sync settles it', async () => {
    for (const f of STYLES) {
      const dir = await desk(); await goesNow(dir); add(dir, f, '.s051-new { top: 0; }\n'); stops(await build(dir), `${f}, a rule more, the build`); await stopsWhole(dir, `${f}, a rule more`);
      const was = texts(dir); await synced(dir, `${f}, a rule more`); sentRight(dir, was);
    }
  });
  test('AC2, J1: only the words of a note changed, in each of the three: no fingerprint changes, and the build and the deploy pass without sync', async () => {
    const dir = await desk(); const kept = read(dir, 'src/joined.json');
    for (const f of STYLES) { const css = read(dir, at(f)); const note = notesOf(css)[0]; write(dir, at(f), css.replace(note, () => '/* S-051: other words, and\n   "one quote, it\'s; } { url( \\ more */')); assert.notEqual(read(dir, at(f)), css); }
    const was = texts(dir); await goes(dir, 'other words in a note'); sentRight(dir, was); assert.equal(read(dir, 'src/joined.json'), kept);
  });
  test('AC2, J1: a note added on a line of its own without sync stops the build and the deploy; sync settles it', async () => {
    const dir = await desk(); await goesNow(dir); add(dir, 'timeline.css', '/* a note of S-051 */\n'); stops(await build(dir), 'the build'); await stopsWhole(dir, 'a note more'); const was = texts(dir); await synced(dir, 'a note more'); sentRight(dir, was);
  });
  test('AC2, J1: /* inside a quoted text or a url(…) is no note, and stays; notes in the middle of a rule go', async () => {
    const dir = await desk(); const css = ['.s051-a::before { content: "/* stays */"; }', '.s051-b::before { content: \'it\\\'s /* stays */\'; }', '.s051-c::before { content: "a \\" /* stays */"; }', '.s051-d { background: url(data:image/png,/*stays*/x); }', '.s051-e { background: url("data:image/png,/*stays*/y"); }',
      '.s051-f { color: /* goes: " */ red; /* it\'s going */ margin: 0 /* goes */1px; }', '.s051-g /* goes */ .s051-h { top: 0; }/* goes */.s051-i { top: 0/* goes */; }', '/**/ /***/ .s051-j { top: 0; } /* goes *//* goes */'].join('\n');
    for (const f of STYLES) add(dir, f, `${css}\n`); const was = texts(dir); await synced(dir, 'awkward places'); sentRight(dir, was);
    for (const f of STYLES) { const is = read(dir, at(f)); assert.equal(is.split('stays').length, 6, `${f}: the five that are no notes`); assert.ok(!/goes|going/.test(is.slice(is.indexOf('.s051-a'))), `${f}: a note is left`); }
  });
  // Each beside a fair twin, which passes: so the join stops at the fault itself. Sync goes first, so a stale record can't
  // be what stops it.
  const STOPS = { 'a note without an end': ['.s051 { top: 0; }\n/* it never ends\n', '.s051 { top: 0; }\n/* it ends */\n'], 'a /* after a backslash': ['.s051\\/* x */ { top: 0; }\n', '.s051 /* x */ { top: 0; }\n'], 'a note that alone keeps two parts apart': ['.s051 { margin: 0/**/1px; }\n', '.s051 { margin: 0 /**/1px; }\n'] };
  for (const [what, [bad, fair]] of Object.entries(STOPS)) test(`AC2, J1: the join stops at ${what}`, async () => {
    for (const f of STYLES) { const twin = await desk(); add(twin, f, fair); await synced(twin, `${f}, the fair twin`); const dir = await desk(); add(dir, f, bad); await sync(dir); stops(await build(dir), `${f}, ${what}, the build`); await stopsWhole(dir, `${f}, ${what}`); }
  });
  test('AC2: what the join sends has been through the proof: where the proof finds fault with one of the three, the build and the deploy stop', async () => {
    const dir = await desk(); assert.equal(lengths(dir), 3, 'the check tells the three by their lengths'); const its = read(dir, JOIN); refuseOne(dir, null); passes(await build(dir), 'the build, with the proof only wrapped');
    for (const f of STYLES) { write(dir, JOIN, its); refuseOne(dir, f); stops(await build(dir), `${f}, the build`); await stopsWhole(dir, f); }
  });
  test('J1: a link in a style file\'s place: the deploy\'s command stops, and writes nothing there or beyond', async () => {
    for (const f of STYLES) {
      const dir = await desk({ src: false }); await goesTwin(dir); const beyond = path.join(fs.mkdtempSync(path.join(scratch(), 'b-')), f); fs.renameSync(path.join(dir, at(f)), beyond); fs.symlinkSync(beyond, path.join(dir, at(f)));
      const was = sha(fs.readFileSync(beyond)); await stopsWhole(dir, `${f}, a link`); assert.equal(sha(fs.readFileSync(beyond)), was); assert.ok(fs.lstatSync(path.join(dir, at(f))).isSymbolicLink());
    }
  });
  test('AC2, J1: a style file whose fingerprint differs from the record: none of the seven is written', async () => {
    for (const f of STYLES) { const dir = await desk({ src: false }); const r = record(dir); assert.ok(r.files[f], `${f} is not in src/joined.json`); r.files[f].sha256 = sha(f); write(dir, 'src/joined.json', `${JSON.stringify(r, null, 2)}\n`); await stopsWhole(dir, `${f}, another fingerprint`); }
  });
});
// The desk is built here and passes as it stands: else a stop below would say nothing.
async function goesNow(dir) { assert.deepEqual(Object.keys(record(dir).files), SEVEN); passes(await build(dir), 'the build as it stands'); }
async function goesTwin(dir) { assert.deepEqual(Object.keys(record(dir).files), SEVEN); const { run } = await import('./s051-copy.mjs'); passes(await run(process.execPath, [JOIN, '--tool', TOOL_ARG], { cwd: dir }), 'the join as it stands, writing nothing'); }
