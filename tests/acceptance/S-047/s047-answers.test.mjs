// S-047 AC1 and AC5, the server: it writes each board check's and records call's answer out once, and sends the very bytes
// it sends today, the count of bytes in them too; what it asks of GitHub, whom it lets in and what a call may ask for stay
// as they are. "Today" is the server at the commit the plan was frozen on, taken from Git and asked the same things at the
// same moment. No browser. Check author, from the frozen spec, before any work exists.
//
// A later plan that means to change an answer or a request changes this file's last word with it (README.md).
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { makeGitHub, SD, ML, PF } from '../S-027/s027-github.mjs';
import { paged, put, madeUp } from '../S-027/s027-pulls.mjs';
import { world, NOW, HOUR, HOME, PROJECT, phone, opening, close, tally, more } from './s047-phone.mjs';
import { deskOf, before, ROOT } from './s047-then.mjs';

const T = { timeout: 300000 }; const now = await deskOf(ROOT); const was = await deskOf(before()); const FAULT = process.env.S047_SERVER || null; // the proof's own faults (README.md)
const W = world(); // letters of one, two, three and four bytes, a line separator and half a pair: where letters and bytes part
const TEXT = `Größe, naïve, 東京, 🚀, \u2028 and "quotes" \\ and a tab\t.\n`.repeat(40);
W.push(SD, { 'research/Q-901-größe-東京-memo.md': `# Größe\n\n${TEXT}`, 'docs/big.md': 'A long plan, línea por línea.\n'.repeat(9000) }, NOW - HOUR, `Add 東京 🚀 — ${TEXT.slice(0, 80)}`);
const TIP = W.head(SD); const BACK = '0'.repeat(40);
// GitHub as both servers find it: the same records, a clock that stands still, and a pull request with those letters.
const hub = (o = {}) => { const gh = paged(makeGitHub(W.samples, { now: () => NOW })); W.before(gh); put(gh, SD, madeUp(24, { from: NOW - 300 * HOUR, to: NOW - 30 * HOUR, first: 1, tip: TIP, ms: 'M1' })); gh.p[SD].pulls[0].title = `Größe 🚀 \u2028 \ud83d ${TEXT.slice(0, 60)}`; if (o.gh) o.gh(gh); return gh; };
const oid = (dir, f) => W.git(dir, ['rev-parse', `main:${f}`]).trim(); const big = oid(SD, 'docs/big.md'); const memo = oid(SD, 'research/Q-901-größe-東京-memo.md'); const older = W.git(SD, ['rev-parse', 'main~3']).trim();
const cutTree = (gh) => { const f = gh.fetch; gh.fetch = async (u, i, c) => { const r = await f(u, i, c); if (!/git\/trees\//.test(String(u.url || u)) || r.status !== 200) return r; return new Response(JSON.stringify({ ...await r.json(), truncated: true }), { status: 200, headers: r.headers }); }; };
const poll = (body, o) => ['/api/poll', { head: null, etags: {}, ...body }, o]; const blobs = (body, o) => ['/api/blobs', { project: SD, blobs: [], history: [], ...body }, o];
const CALLS = {
  'a board check of a phone that holds nothing': poll({ project: SD }), 'a small project\'s': poll({ project: ML }), 'the portfolio\'s': poll({ target: PF }), 'one that holds this very commit': poll({ project: SD, head: TIP }), 'one that holds an older commit': poll({ project: SD, head: older }), 'one that holds a commit nobody knows': poll({ project: SD, head: BACK }),
  'GitHub\'s list cut short': poll({ project: SD }, { gh: cutTree }), 'main can\'t be read': poll({ project: SD }, { gh: (g) => g.fail(/branches\/main/, { left: 9, status: 502 }) }), 'the list can\'t be read': poll({ project: SD }, { gh: (g) => g.fail(/git\/trees/, { left: 9, status: 502 }) }), 'the read key is spent': poll({ project: SD }, { gh: (g) => { g.key.remaining = 0; g.key.resetAt = NOW + HOUR; } }), 'GitHub doesn\'t answer': poll({ project: SD }, { gh: (g) => g.fail(/./, { left: 99, drop: true }) }), 'the pull requests can\'t be read': poll({ project: SD }, { gh: (g) => g.fail(/pulls\?/, { left: 9, status: 502 }) }),
  'records: big and small files, in every kind of letter': blobs({ blobs: [big, memo, oid(SD, 'docs/LEDGER.md')] }), 'files\' histories': blobs({ history: ['queue/P-001-stop-1.md', 'questions/P-001-first-question.md', 'questions/P-001-no-such-question.md'] }), 'pages: the commits, the file list, the branches': blobs({ page: [{ k: 'list', sha: TIP, page: 1 }, { k: 'tree', sha: TIP }, { k: 'branches', after: null }] }), 'a comparison and the pull requests': blobs({ compare: [{ base: older, head: TIP }], pulls: { after: null } }), 'a file that isn\'t there': blobs({ blobs: [BACK, memo] }), 'files that can\'t be read': blobs({ blobs: [memo, big] }, { gh: (g) => g.fail(/git\/blobs/, { left: 9, status: 502 }) }), 'what is left of the hour': blobs({ usage: true }), 'nothing at all': blobs({}),
};
const REFUSED = { // what a call may ask for: each is refused as today, and GitHub hears nothing of it
  'a project that isn\'t the desk\'s': poll({ project: 'someone-else' }), 'no project': poll({}), 'a commit that is no commit': poll({ project: SD, head: 'main; rm' }), 'a list in the commit\'s place': poll({ project: SD, head: [TIP] }), 'fields it doesn\'t know': poll({ project: SD, write: true, method: 'PUT' }), 'an address in the marks': poll({ project: SD, etags: { 'https://example.invalid/': '"x"' } }), 'too many files': blobs({ blobs: Array.from({ length: 400 }, (_, i) => String(i).padStart(40, 'a')) }), 'a file by its address': blobs({ blobs: ['../../user/keys'] }), 'the history of a path in other letters': blobs({ history: ['research/Q-901-größe-東京-memo.md'] }), 'a page of another kind': blobs({ page: [{ k: 'keys', sha: TIP }] }), 'no project of the desk\'s, for records': ['/api/blobs', { project: 'x', blobs: [memo], history: [] }],
};
// One call on one of the two desks: { status, headers, bytes, asked (of GitHub), wrote (what it wrote out as JSON) }.
async function call(desk, [path, body, o = {}], { sign = (d) => d.jwt(), method = 'POST', raw = null, headers = {} } = {}) {
  const gh = hub(o); const wrote = []; const write = JSON.stringify; mock.timers.enable({ apis: ['Date'], now: NOW }); const token = sign(desk); // signed at the moment the call is made
  try {
    const req = new Request(`https://desk.example.invalid${path}`, { method, headers: { origin: 'https://desk.example.invalid', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', ...(token ? { 'Cf-Access-Jwt-Assertion': token } : {}), ...headers }, ...(method === 'POST' ? { body: raw ?? write(body) } : {}) });
    const asked = []; const fetch = async (u, i, c) => { const h = new Headers((i && i.headers) || (u && u.headers) || {}); asked.push(`${(i && i.method) || 'GET'} ${String((u && u.url) || u)} ${h.get('authorization')} ${h.get('if-none-match')} ${(i && i.body) || ''}`); return gh.fetch(u, i, c); };
    let fake = null; JSON.stringify = (...a) => { const s = write(...a); if (typeof s === 'string' && s.length >= 100) wrote.push(s); return s; }; let r; let bytes; try { r = await desk.callFunction(req, { fetch, env: desk.ENV, call: 1 }); bytes = Buffer.from(await r.arrayBuffer()); } finally { JSON.stringify = write; }
    if (desk === now && FAULT) fake = bytes.toString(); if (fake && FAULT === 'once') wrote.length = 0; if (fake && FAULT === 'letters') bytes = Buffer.from(fake.replace(/"bytes":\d+\}\}$/, `"bytes":${fake.length}}}`)); if (fake && FAULT === 'order') { const j = JSON.parse(fake); bytes = Buffer.from(write(Object.fromEntries(Object.entries(j).reverse()))); } if (fake && FAULT === 'asks') asked.push('GET https://api.github.com/rate_limit');
    return { status: r.status, headers: [...r.headers].sort().join('; '), bytes, asked: asked.sort(), wrote };
  } finally { mock.timers.reset(); JSON.stringify = write; }
}
const cut = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return `at byte ${i}: "${a.subarray(Math.max(0, i - 60), i + 60)}", today "${b.subarray(Math.max(0, i - 60), i + 60)}"`; };
const unlike = (a, b) => [...(a.status !== b.status ? [`answered ${a.status}, today ${b.status}`] : []), ...(a.headers !== b.headers ? [`headers ${a.headers}, today ${b.headers}`] : []), ...(a.bytes.equals(b.bytes) ? [] : [`${a.bytes.length} bytes, today ${b.bytes.length}; ${cut(a.bytes, b.bytes)}`]), ...(a.asked.join('\n') !== b.asked.join('\n') ? [`GitHub was asked ${a.asked.length} times, today ${b.asked.length}: ${a.asked.filter((x) => !b.asked.includes(x)).slice(0, 2).join('; ')}`] : [])];
// How much of an answer was written out, in answers: every text the call wrote that stands in the answer as it was written.
// A part written first and then put in the answer as a text (GitHub's list, cut down) stands there with its quotes marked,
// so it doesn't count twice.
export function written(wrote, answer) {
  let n = 0; for (const s of wrote) { let found = 0; let tried = 0; for (const at of [0.2, 0.5, 0.8]) { const q = s.indexOf('"', Math.floor(s.length * at)); if (q < 0) continue; tried += 1; if (answer.includes(s.slice(Math.max(0, q - 40), q + 40))) found += 1; } if (tried && found >= Math.ceil(tried / 2)) n += s.length; }
  return n / answer.length;
}

test('AC1: the server sends today\'s very bytes for every kind of board check and records call, and asks GitHub for the same things', T, async () => {
  const errs = []; for (const [what, c] of Object.entries(CALLS)) { const b = await call(was, c); if (process.env.S047_SHOW) console.log(`# ${what}: ${b.status}, ${b.bytes.length} bytes, ${b.asked.length} asked: ${b.bytes.toString().slice(0, 260)}`); assert.equal(b.status, 200, `the setting: ${what}`); errs.push(...unlike(await call(now, c), b).map((x) => `${what}: ${x}`)); } assert.deepEqual(errs, []);
});
test('AC1: the marks of a phone that has asked before: the same bytes for "nothing has changed", and for a pull request changed since', T, async () => {
  const errs = []; for (const change of [null, (g) => { g.p[SD].pulls[0].title = 'Another title'; }]) { const [first] = [JSON.parse((await call(was, poll({ project: SD }))).bytes)]; const c = poll({ project: SD, head: TIP, etags: first.etags }, change ? { gh: change } : {}); const b = await call(was, c); assert.match(b.bytes.toString(), change ? /"state":"ok"/ : /"state":"unchanged"/, 'the setting'); errs.push(...unlike(await call(now, c), b)); } assert.deepEqual(errs, []);
});
test('AC1: the count of bytes an answer carries is the answer\'s own length without that count, in bytes and not in letters', T, async () => {
  let n = 0; const errs = []; for (const [what, c] of Object.entries(CALLS)) { const { bytes } = await call(now, c); const t = bytes.toString(); const j = JSON.parse(t); if (!j.cost) continue; const tail = `,"cost":${JSON.stringify(j.cost)}}`; assert.ok(t.endsWith(tail), `${what}: the count doesn't stand last`); const own = bytes.length - Buffer.byteLength(tail) + 1; n += own !== t.length - tail.length + 1; if (j.cost.bytes !== own) errs.push(`${what}: it says ${j.cost.bytes} bytes and has ${own}`); }
  assert.ok(n >= 3, `the setting: only ${n} answers whose letters and bytes part`); assert.deepEqual(errs, []);
});
for (const [what, only] of [['a board check\'s', '/api/poll'], ['a records call\'s', '/api/blobs']])
  test(`AC1: ${what} answer is written out once`, T, async () => {
    const errs = []; let n = 0; for (const [name, c] of Object.entries(CALLS)) { if (c[0] !== only) continue; const { wrote, bytes } = await call(now, c); if (bytes.length < 1500) continue; n += 1; const x = written(wrote, bytes.toString()); if (x > 1.1) errs.push(`${name} (${bytes.length} bytes): written out ${x.toFixed(1)} times`); } assert.ok(n >= 4, `the setting: ${n} answers`); assert.deepEqual(errs, []);
  });
test('the setting: today\'s server is seen to write its answers twice', T, async () => { const { wrote, bytes } = await call(was, CALLS['a board check of a phone that holds nothing']); const x = written(wrote, bytes.toString()); assert.ok(x > 1.9 && x < 2.1, `${x}`); });

test('AC5: the sign-in comes before anything else: with none, a stranger\'s, one for another desk, one out of date or one no one signed, today\'s answer stands and GitHub hears nothing, whatever was asked', T, async () => {
  const errs = []; const bad = { none: () => null, 'a stranger\'s': (d) => d.jwt({ email: 'stranger@example.invalid' }), 'for another desk': (d) => d.jwt({ aud: ['another'] }), 'out of date': (d) => d.jwt({ exp: Math.floor(NOW / 1000) - 60, iat: 1, nbf: 1 }), 'not signed': (d) => `${d.jwt().split('.').slice(0, 2).join('.')}.AAAA` };
  for (const [who, f] of Object.entries(bad)) for (const [what, c] of [['a board check', CALLS['one that holds this very commit']], ['records', CALLS['files\' histories']], ['a call that makes no sense', REFUSED['a file by its address']]]) { const o = { raw: what.includes('sense') ? '{"project":' : null }; const a = await call(now, c, { ...o, sign: f }); const b = await call(was, c, { ...o, sign: f }); assert.ok(b.status >= 400, `the setting: ${who} ${b.status}`); errs.push(...unlike(a, b).map((x) => `${who}, ${what}: ${x}`)); if (a.asked.length) errs.push(`${who}, ${what}: GitHub was asked`); }
  assert.deepEqual(errs, []);
});
test('AC5: what a call may ask for doesn\'t change: what is refused today is refused in the same words, and GitHub hears nothing of it; another site\'s page and a call that isn\'t a POST likewise', T, async () => {
  const errs = []; for (const [what, c] of Object.entries(REFUSED)) { const a = await call(now, c); const b = await call(was, c); if (process.env.S047_SHOW) console.log(`# ${what}: ${b.status} ${b.bytes.toString().slice(0, 160)}`); errs.push(...unlike(a, b).map((x) => `${what}: ${x}`)); }
  const c = CALLS['a board check of a phone that holds nothing']; for (const [what, o] of [['another site', { headers: { origin: 'https://example.invalid', 'sec-fetch-site': 'cross-site' } }], ['a GET', { method: 'GET' }], ['a DELETE', { method: 'DELETE' }], ['not JSON', { raw: 'x' }], ['plain text', { headers: { 'content-type': 'text/plain' } }]]) errs.push(...unlike(await call(now, c, o), await call(was, c, o)).map((x) => `${what}: ${x}`));
  assert.deepEqual(errs, []);
});
test('AC5: nothing the server asks of GitHub writes: every request is a GET, or a GraphQL question', T, async () => {
  const errs = []; for (const [what, c] of Object.entries({ ...CALLS, ...REFUSED })) for (const x of (await call(now, c)).asked) if (!(x.startsWith('GET https://api.github.com/') || (x.startsWith('POST https://api.github.com/graphql') && !/\bmutation\b/.test(x)))) errs.push(`${what}: ${x.slice(0, 160)}`); assert.deepEqual(errs, []);
});

test('AC5: over the first four openings of home and of a project\'s page the new desk asks its server, and GitHub, no more often than today\'s', T, async () => {
  const errs = []; for (const hash of [HOME, PROJECT(SD)]) { const all = { now: [], was: [] };
    for (let i = 0; i < 3; i += 1) for (const who of ['now', 'was']) { const p = phone(); const m = new Map(); for (const n of [0, 1, 2, 3]) { close(); let d; if (who === 'now') d = await opening(W, p, { hash, at: NOW + n * HOUR / 6, ms: 90000 }); else { d = await was.openDesk({ samples: W.samples, before: W.before, store: p.store, base: p.base, hash, at: NOW + n * HOUR / 6 }); await d.pass(90000); } for (const [k, v] of tally(d)) m.set(k, (m.get(k) || 0) + v); was.close(); close(); } all[who].push(m); }
    errs.push(...more(all.now, all.was, 'today').map((x) => `${hash}: ${x}`)); }
  assert.deepEqual(errs, []);
});
