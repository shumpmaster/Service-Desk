// join-test: S-036/J4
// S-036 AC5 and J4: the small file on its way: what the server passes on, when the phone asks, what it keeps, refuses and
// drops. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { world, fresh, shut, open, again, failing, asked, keyLine } from './s036-world.mjs';
import { openDesk, close, clockOf, storage, database, PROJECT, SD, ML, NOW, HOUR, MIN, DAY, OWNER } from './s036-desk.mjs';
import { putSmall, dropSmall, altered } from './s036-small.mjs';
import { smallProject, commitTo } from './s036-repo.mjs';
import { callFunction, jwt, ENV, READ_TOKEN } from '../S-027/s027-desk.mjs';
import { makeGitHub, FILES_HOST } from '../S-027/s027-github.mjs';
import { stopRecord, STOP_FILE } from '../S-027/s027-projects.mjs';

after(() => { close(); shut(); });
const NONE = "Checks and deploys couldn't be read."; const readAt = (ms) => `Checks and deploys as read at ${clockOf(ms)}.`; const FAILED = (w) => `merge/${w.r.of.m72}`;
const shows = async (d, w) => /1 deploy failed/.test(((await d.see(SD, FAILED(w))) || { closed: '' }).closed);
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ---------- the server ----------
const VERSION = 2; const file = (run, at = NOW) => ({ name: `${VERSION}-checks-${run}.json.gz`, run: String(run), bytes: crypto.randomBytes(700), label: `${run} ${new Date(at).toISOString().replace(/\.\d+Z/, 'Z')}` });
async function served() { const gh = makeGitHub({ [SD]: smallProject(SD), [ML]: smallProject(ML) }, { now: () => NOW }); return { gh, async ask(o = {}, { token = jwt() } = {}) { const u = new URL('https://desk.example.invalid/api/ready'); for (const [k, v] of Object.entries({ project: `${OWNER}/${SD}`, version: VERSION, part: 'checks', ...o })) u.searchParams.set(k, v); const a = await callFunction(new Request(u, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} }), { fetch: gh.fetch, env: ENV }); return a ? { status: a.status, h: a.headers, b: Buffer.from(await a.arrayBuffer()) } : { status: 404, h: new Headers(), b: Buffer.alloc(0) }; } }; }
test('J4, the server: the newest small file, its bytes unread, with its run, time, size, fingerprint and uploader; the same run: "same", and nothing sent', async () => {
  const w = await served(); const a = file(91001, NOW - 2 * HOUR); const b = file(91002, NOW - HOUR); putSmall(w.gh, SD, a, { at: NOW - 2 * HOUR }); putSmall(w.gh, SD, b, { at: NOW - HOUR }); const r = await w.ask(); assert.equal(r.status, 200, r.b.toString().slice(0, 90)); assert.ok(r.b.equals(b.bytes), 'other bytes than the newest file\'s');
  assert.deepEqual(['run', 'size', 'sha256', 'uploader'].map((k) => r.h.get(`x-ready-${k}`)), ['91002', String(b.bytes.length), sha(b.bytes), 'github-actions[bot]']); assert.equal(Date.parse(r.h.get('x-ready-made')), NOW - HOUR); assert.match(r.h.get('cache-control') || '', /no-store/);
  const n = w.gh.log.length; const old = await w.ask({ run: '91001' }); assert.ok(old.b.equals(b.bytes), 'an older run is held: the newer file'); const three = w.gh.log.length - n; assert.ok(three <= 3, `${three} requests for a new one`); const m = w.gh.log.length; const same = await w.ask({ run: '91002' }); assert.ok(same.status >= 200 && same.status < 400, String(same.status)); assert.equal(same.b.length, 0, 'the file was sent again'); assert.ok(w.gh.log.length - m <= 1, `${w.gh.log.length - m} requests for the same one`);
});
test('J4, the server: only what GitHub records as put up by the job\'s account; only the owner; a run in its form; the key never leaves for the redirect\'s host', async () => {
  const w = await served(); const good = file(91001); const bad = file(91002); putSmall(w.gh, SD, good, { at: NOW - HOUR }); putSmall(w.gh, SD, bad, { at: NOW, uploader: { login: OWNER, id: 5, type: 'User' } }); const r = await w.ask(); assert.ok(r.b.equals(good.bytes), 'the good one below it is given'); for (const e of w.gh.log.filter((x) => x.host === FILES_HOST)) assert.equal(e.auth, null); assert.ok(!JSON.stringify([...r.h]).includes(READ_TOKEN));
  const n = w.gh.log.length; for (const run of ['x', '-1', '../9', '9'.repeat(40)]) assert.ok([400, 404].includes((await w.ask({ run })).status), run); const no = await w.ask({}, { token: null }); assert.ok(no.status === 401 || no.status === 403); assert.equal(w.gh.log.length, n, 'GitHub was asked'); assert.equal((await w.ask({ project: `${OWNER}/${ML}` })).status, 404, 'a project with none');
});

// ---------- when the phone asks ----------
test('AC5: it is asked for when a project\'s page opens, after what waits on the owner, once; home asks for none', async () => {
  const w = await world(); const d = await open(w); const l = asked(d); assert.equal(l.length, 1, `${l.length} requests on opening`); const poll = d.calls.find((c) => c.path === '/api/poll'); assert.ok(d.calls.indexOf(poll) < d.calls.indexOf(l[0]), 'asked before what waits on the owner'); assert.equal(l[0].query.project, `${OWNER}/${SD}`); assert.ok(await shows(d, w));
  const h = await openDesk({ samples: { [SD]: w.r }, hash: '#/t/', at: NOW, before: (gh) => { w.put(gh); putSmall(gh, SD, w.small); } }); await h.pass(60000); assert.equal(asked(h).length, 0, 'asked for on home');
});
test('AC5: never more than once in 10 minutes, on coming back or opening again; after that, on coming back; with the run it holds, and the same one changes nothing', async () => {
  const w = await world(); const phone = { store: storage(), base: database() }; let d = await open(w, phone); assert.equal(asked(d).length, 1); await d.away(3 * MIN); await d.away(3 * MIN); assert.equal(asked(d).length, 1, 'asked again within 10 minutes'); d = await open(w, { ...phone, at: NOW + 9 * MIN, wait: 30000 }); assert.equal(asked(d).length, 0, 'asked again on the next opening, within 10 minutes');
  await d.away(11 * MIN); const l = asked(d); assert.equal(l.length, 1, 'not asked on coming back after 11 minutes'); assert.equal(l[0].query.run, w.small.run, 'without the run it holds'); assert.ok(await shows(d, w), 'the ones held were dropped'); assert.ok(keyLine(d).includes(readAt(NOW - 4 * MIN)), keyLine(d));
});
test('AC5: once an hour while the page is shown, and not while it is hidden', { timeout: 300000 }, async () => {
  const w = await world(); const d = await open(w); await d.leap(3 * HOUR + 10 * MIN, 2.5 * MIN); const l = asked(d).map((c) => c.at); const gaps = l.slice(1).map((t, i) => (t - l[i]) / MIN); assert.equal(l.length, 4, `asked at ${gaps.map((g) => `+${g.toFixed(0)}`)} minutes`); assert.ok(gaps.every((g) => g >= 55 && g <= 70), `gaps of ${gaps.map((g) => g.toFixed(0))} minutes`);
  await d.app.visibility('hidden'); await d.leap(2 * HOUR, 5 * MIN); assert.equal(asked(d).length, 4, 'asked while the page is hidden');
});
test('AC5: about 10 minutes after main has moved, when its checks have ended', { timeout: 300000 }, async () => {
  const w = await fresh(); const d = await open(w); await d.leap(15 * MIN); const n = asked(d).length; assert.equal(n, 1); commitTo(w.r, { 'docs/moved.md': 'moved\n' }, NOW + 17 * MIN, 'A push while the page is open\n\nMilestone: M1'); d.gh.move(SD); const from = d.app.now ? d.app.now() : Date.now(); await d.leap(20 * MIN); const l = asked(d).slice(n).map((c) => (c.at - from) / MIN); assert.equal(l.length, 1, `asked ${l.length} times in the 20 minutes after`); assert.ok(l[0] >= 8 && l[0] <= 14, `asked ${l[0].toFixed(1)} minutes after`);
});
test('AC5: never more than 150 times a day on a device, over all its projects; past that it keeps what it holds, and the next day asks again', { timeout: 600000 }, async () => {
  const w = await world(); const others = { [ML]: smallProject(ML, {}) }; const d = await open(w, { others, before: (gh) => putSmall(gh, ML, { ...w.small, bytes: altered(w.small, (o) => { o.project = `${OWNER}/${ML}`; }).bytes }) }); const day = asked(d)[0]?.at ?? NOW;
  const turn = async () => { await d.go(PROJECT(ML)); await d.away(5.1 * MIN); await d.go(PROJECT(SD)); await d.away(5.1 * MIN); }; for (let i = 0; i < 118; i += 1) await turn(); // 20 hours of coming and going
  const l = asked(d); const most = Math.max(0, ...l.map((c) => l.filter((x) => x.at >= c.at && x.at < c.at + DAY).length)); assert.ok(l.length >= 140, `the setting: only ${l.length} requests`); assert.ok(most <= 150, `${most} in a day`); assert.ok(await shows(d, w)); for (let i = 0; i < 45; i += 1) await turn(); assert.ok(asked(d).filter((c) => c.at > day + DAY).length > 0, 'never again the next day');
});

// ---------- what it does with it ----------
test('J4: a phone that has held its list for a month gets them as a new phone does', async () => {
  const w = await world(); const phone = { store: storage(), base: database() }; await open(w, { ...phone, small: [] }); const late = NOW + 30 * DAY; const f = await again(w, late - 5 * MIN); const d = await open(w, { ...phone, at: late, small: [f] }); assert.equal(d.ready('list').length, 0, 'the setting: it asks for no list'); assert.ok(await shows(d, w)); assert.ok(keyLine(d).includes(clockOf(late - 5 * MIN)), keyLine(d));
});
test('J4: a file made again with main unmoved brings the new failure to an open page; an older one landing after it changes nothing', async () => {
  const w = await world(); const next = await again(w, NOW + 50 * MIN, failing(w.r.of.plain, NOW + 45 * MIN)); const d = await open(w); assert.ok(await shows(d, w)); dropSmall(d.gh, SD); putSmall(d.gh, SD, next, { at: NOW + 51 * MIN }); await d.leap(65 * MIN); const has = async () => /1 check of main failed/.test((await d.see(SD, `commit/${w.r.of.plain}`)).closed); assert.ok(await has(), 'the new failure is not there');
  dropSmall(d.gh, SD); putSmall(d.gh, SD, w.small, { at: NOW + 70 * MIN }); await d.leap(65 * MIN); assert.ok(asked(d).length >= 3, 'the setting: asked again'); assert.ok(await has(), 'an older file took the newer one\'s place'); assert.ok(keyLine(d).includes(readAt(NOW + 50 * MIN)), keyLine(d));
});
const BAD = { 'cut short': (f) => ({ ...f, bytes: f.bytes.subarray(0, f.bytes.length >> 1) }), 'of another project': (f) => altered(f, (o) => { o.project = `${OWNER}/${ML}`; }), 'of another version': (f) => altered(f, (o) => { o.version += 1; }), 'of another run': (f) => altered(f, (o) => { o.run = '1'; }), 'not JSON': (f) => ({ ...f, bytes: Buffer.from('not a file') }) };
test('J4: a file cut short, of another project, version or run, not JSON, or whose bytes aren\'t the ones GitHub records is refused: with none held the key\'s line says so, and nothing is drawn; the page works on', async () => {
  const w = await world(); const errs = []; assert.ok(await shows(await open(w), w), 'the setting: the good one is taken');
  for (const [name, spoil] of [...Object.entries(BAD), ['with another fingerprint', (f) => f], ['missing', null]]) { const d = await open(w, { small: [], before: (gh) => { if (spoil) putSmall(gh, SD, spoil(w.small), name === 'with another fingerprint' ? { digest: `sha256:${'0'.repeat(64)}` } : {}); } }); const k = keyLine(d); if (!k.includes(NONE)) errs.push(`${name}: the key's line reads "${k.slice(0, 160)}"`); if (await shows(d, w)) errs.push(`${name}: it was drawn`); if (!d.rows().length) errs.push(`${name}: no list`); }
  assert.deepEqual(errs, []);
});
test('J4: with one held, a bad or missing file leaves the last ones, with the time they were read', async () => {
  const w = await world(); const next = await again(w, NOW + 30 * MIN); const errs = [];
  for (const [name, spoil] of [['cut short', BAD['cut short']], ['of another project', BAD['of another project']], ['missing', null]]) { const phone = { store: storage(), base: database() }; await open(w, phone); const d = await open(w, { ...phone, at: NOW + 40 * MIN, small: spoil ? [spoil(next)] : [] }); if (!asked(d).length) errs.push(`${name}: the setting: not asked`); if (!await shows(d, w)) errs.push(`${name}: the ones held are gone`); if (!keyLine(d).includes(readAt(NOW - 4 * MIN))) errs.push(`${name}: ${keyLine(d).slice(0, 260)}`); }
  assert.deepEqual(errs, []);
});
test('AC5, J4: a project the stop record names as stopped: the phone drops its small file and asks for none until it is taken off', { timeout: 300000 }, async () => {
  const w = await fresh(); const phone = { store: storage(), base: database() }; let d = await open(w, phone); assert.ok(await shows(d, w), 'the setting: held'); const stop = (o, at) => { commitTo(w.r, { [STOP_FILE]: stopRecord(o) }, at, 'Change the stop record\n\nMilestone: M1'); };
  stop({ stopped: [`${OWNER}/${SD}`] }, NOW + 20 * MIN); await open(w, { ...phone, at: NOW + 30 * MIN }); d = await open(w, { ...phone, at: NOW + 60 * MIN }); assert.equal(asked(d).length, 0, 'asked for while stopped'); assert.ok(!await shows(d, w), 'still shown while stopped'); await d.leap(70 * MIN, 5 * MIN); assert.equal(asked(d).length, 0, 'asked for while stopped, by the hour');
  stop({}, NOW + 150 * MIN); await open(w, { ...phone, at: NOW + 160 * MIN }); d = await open(w, { ...phone, at: NOW + 190 * MIN }); assert.ok(await shows(d, w), 'not back after it was taken off');
});

// ---------- addresses ----------
test('AC5: with no file held, a pull request\'s sheet says its checks are not read yet, and the address of a check or deploy, taken from a page that had it, says the desk hasn\'t read it and links to GitHub', async () => {
  const w = await world(); let d = await open(w); await d.see(SD, FAILED(w)); const row = d.row(FAILED(w)); const l = []; const walk = (n) => { if (n.tag === 'a' && /\/s\//.test(n.attrs?.href || '')) l.push(n.attrs.href); for (const c of n.children || []) walk(c); }; walk(row); const run = w.hub.of[SD].runs.find((r) => r.name === 'desk-deploy' && r.sha === w.r.of.m72).id; const h = l.find((x) => x.includes(String(run)));
  d = await open(w, { small: [] }); const p = await d.card(SD, 'pull request/52'); assert.match(p, /Its checks are not read yet\./); assert.ok(h, `no link in the fold holds the run's own number ${run}: ${l}`); await d.go(h); assert.match(d.sheet() || d.text().slice(0, 300), /The desk hasn't read this check or deploy/); assert.ok(d.all((e) => e.tag === 'a' && (e.attrs.href || '').includes(`github.com/${OWNER}/${SD}/actions/runs/${run}`)).length, 'no link to it on GitHub');
});
test('J4: one landing while a sheet and a fold are open leaves both as they are', async () => {
  const w = await world(); const next = await again(w, NOW + 50 * MIN, failing(w.r.of.plain, NOW + 45 * MIN)); const d = await open(w); const id = FAILED(w); const x = await d.see(SD, id); assert.match(x.closed, /1 deploy failed/, 'the setting'); putSmall(d.gh, SD, next, { at: NOW + 51 * MIN }); await d.leap(65 * MIN); assert.equal(d.say(id), x.open, 'the open fold changed'); assert.ok(keyLine(d).includes(readAt(NOW + 50 * MIN)), 'the setting: the new one is in');
  const e = await open(w); const c = await e.card(SD, id); putSmall(e.gh, SD, next, { at: NOW + 51 * MIN }); await e.leap(65 * MIN); assert.ok(e.sheet(), 'the sheet was closed'); assert.equal(e.sheet().replace(/\d+ (minutes?|hours?) ago/g, ''), c.replace(/\d+ (minutes?|hours?) ago/g, ''));
});
