// join-test: S-036/J4
// S-036 AC5 and J4: GitHub's record of checks and deploys -> the job's small file -> the server -> the words on the page,
// in the row they belong to. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { world, shut, open, keyLine } from './s036-world.mjs';
import { close, words, clockOf, SD, NOW } from './s036-desk.mjs';
import { makeSmall, altered, makerThere } from './s036-small.mjs';
import { hubOf, T } from './s036-checked.mjs';
import { add, git, HOUR } from './s036-repo.mjs';

after(() => { close(); shut(); });
const WORDS = [['Checks failed', 'red'], ['Checks passed'], ['Checks: waiting for a verdict'], ['Checks: you asked for changes'], ['Checks not passed, reason not recorded'], ['Cancelled']].map(([w]) => w);
let desk; const page = async () => { if (!desk) { const w = await world(); desk = await open(w); desk.w = w; } return desk; };
const mergeOf = (n) => `merge/${desk.w.r.of[`m${n}`]}`;

test('AC5: each pull request\'s checks are one line in its own row, in the words of the plan\'s table, from GitHub\'s own workflows\' newest runs on its last commit', async () => {
  const d = await page(); const errs = []; const WANT = { 51: 'Checks passed', 52: 'Checks failed', 53: 'Checks failed', 54: 'Checks: waiting for a verdict', 55: 'Checks: you asked for changes', 56: 'Checks not passed, reason not recorded', 57: 'Cancelled', 58: 'Checks failed', 60: 'Checks passed', 61: 'Checks passed' };
  for (const [n, want] of Object.entries(WANT)) { const x = await d.see(SD, `pull request/${n}`); if (!x) { errs.push(`#${n}: no row`); continue; } const said = WORDS.filter((w) => x.open.includes(w)); if (said.join() !== want) errs.push(`#${n}: ${said.join() || 'no line'}, not "${want}"`); if (!x.closed.includes(want)) errs.push(`#${n}: its closed fold reads "${x.closed}"`); }
  const x = await d.see(SD, 'pull request/59'); if (WORDS.some((w) => x.open.includes(w)) || /running/i.test(x.open)) errs.push(`#59, one check still running: ${x.open}`); assert.deepEqual(errs, []);
});
test('AC5: a failed check of main and a deploy stand in the row of the merge they ran on; the closed fold says what failed first, then the rest', async () => {
  const d = await page(); const errs = []; const say = async (id, name, closed, open) => { const x = await d.see(SD, id); if (!x) return errs.push(`${name}: no row`); if (!closed.test(x.closed)) errs.push(`${name}: its closed fold reads "${x.closed}", not ${closed}`); for (const re of [].concat(open)) if (!re.test(x.open)) errs.push(`${name}: opened, no ${re}: ${x.open}`); return x; };
  await say(mergeOf(71), 'three failures and a deploy', /^3 checks of main failed\b.*\b1 deploy\b/, [/governance/, /desk-build/, /scrub-proof/, /preview/i, /Checks failed/]); await say(mergeOf(72), 'a deploy that broke', /^1 deploy failed\b/, [/\bFailed\b/, /preview/i]);
  await say(mergeOf(78), 'only the governance step', /^1 check of main not passed\b/, [/Checks not passed, reason not recorded/, /governance/]); await say(mergeOf(77), 'a deploy that went well', /\b1 deploy\b/, [/production/i]);
  const no = await say(mergeOf(73), 'refused', /\b1 deploy\b/, [/\bRefused\b/]); if (no && /failed/i.test(`${no.closed} ${no.open}`)) errs.push(`refused, told as failed: ${no.open}`);
  const re = await say(mergeOf(74), 'replaced before it began', /\b1 deploy\b/, [/\bCancelled\b/]); if (re && /failed|\berror\b/i.test(`${re.closed} ${re.open}`)) errs.push(`replaced, told as failed: ${re.open}`);
  const soon = await say(mergeOf(76), 'approved a minute ago', /\b1 deploy\b/, [/preview/i]); if (soon && /waiting|failed|Unknown/i.test(soon.closed)) errs.push(`approved: ${soon.closed}`);
  assert.deepEqual(errs, []);
});
test('AC5: one on a commit that is itself folded into another row stands in that row', async () => { const d = await page(); const x = await d.see(SD, 'specs/S-021.md'); assert.ok(x, 'the setting: the drafted spec has a row'); assert.match(`${x.closed}`, /1 check of main failed/); assert.match(x.open, /File spec S-021/, 'the setting: the commit is in its fold'); });
test('AC5: never here: a deploy still waiting, a check of main that passed when run again, a workflow that checks nothing, a fork\'s run or one still running; the plain commit gains nothing', async () => {
  const d = await page(); assert.match((await d.see(SD, mergeOf(72))).closed, /1 deploy failed/, 'the setting: the small file is in'); const errs = [];
  for (const [id, name] of [[mergeOf(75), 'a deploy still waiting'], [mergeOf(79), 'run again and passed'], [`commit/${d.w.r.of.plain}`, 'the plain commit']]) { const x = await d.see(SD, id); if (/check of main|deploy\b(?! that| ap)|Checks |Waiting/.test(`${x.closed} ${x.open.replace(/A deploy that waits/g, '')}`.replace(/A check of main that passed when run again/g, ''))) errs.push(`${name}: ${x.closed} / ${x.open}`); } assert.deepEqual(errs, []);
});
test('AC5: a deploy says who approved it and when; each deploy and failed check of main gives the time it was read', async () => {
  const d = await page(); const x = await d.see(SD, mergeOf(72)); const w = d.w.r.plain.find((p) => p.number === 72).merged; const row = d.row(mergeOf(72)); const links = d.all((e) => e.tag === 'a' && /\/s\/(event|check|deploy)|\/s\//.test(e.attrs.href || '')).filter((e) => inside(row, e)).map((e) => e.attrs.href); assert.match(x.open, /1 deploy failed|\bFailed\b/); assert.ok(links.length, `nothing in the fold opens a sheet: ${x.open}`);
  const sheets = []; for (const h of new Set(links)) { await d.go(h); sheets.push(d.sheet() || ''); } const s = sheets.find((y) => /preview/i.test(y) && /shumpmaster|\byou\b|the owner/i.test(y)) || sheets.join(' // '); assert.match(s, /preview/i); assert.match(s, /approved/i); assert.ok(s.includes(clockOf(w + 72e4)) || s.includes(clockOf(w + 72e4 - 6e4)) || s.includes(clockOf(w + 3e4)), `none of its own times: ${s}`); assert.ok(s.includes(clockOf(NOW - 4 * 60000)), `not the time it was read, ${clockOf(NOW - 4 * 60000)}: ${s}`);
});
const inside = (root, e) => { let hit = false; const walk = (n) => { if (n === e) hit = true; for (const c of n.children || []) walk(c); }; walk(root); return hit; };
test('AC5: the key\'s line says what is shown, what isn\'t and when it was read, and how many can\'t be placed on this list', async () => {
  const d = await page(); const k = keyLine(d); assert.ok(k.includes('Shown: the last checks of each pull request, failed checks of main, and deploys. Not shown: earlier runs, and checks of main that passed.'), k || 'no such line'); assert.ok(k.includes(`Checks and deploys as read at ${clockOf(NOW - 4 * 60000)}.`), k); assert.ok(k.includes("They have no number and aren't counted as events."), k); assert.ok(k.includes("2 more can't be placed on this list."), k); assert.ok(!d.text().includes('Checks and deploys are not shown yet.'));
});
test('AC5: they carry no number, no count holds them and no row is added: the list\'s rows, numbers and "n events" are as without the small file', async () => {
  const w = await world(); const look = async (d) => { await d.go('#/t/p/shumpmaster%2FService-Desk'); await d.unfold(); return { rows: d.rows().map((e) => e.attrs['data-row'] || e.attrs['data-event']), numbers: d.rows().map((e) => (words(e).match(/· (\d+(?:\.\d+)*) /) || [])[1]), counts: d.text().match(/\b\d+ (?:more )?events?\b/g) }; };
  const d = await page(); assert.match((await d.see(SD, mergeOf(72))).closed, /1 deploy failed/, 'the setting: the small file is in'); const a = await look(d); desk = null; const b = await look(await open(w, { small: [] })); assert.ok(b.rows.length > 20, 'the setting: a list'); assert.deepEqual(a, b);
});
test('J4: a commit pushed to the pull request since the file was made: its line goes; the others stay', async () => {
  const w = await world(); const plain = w.r.plain; const newer = plain.map((p) => (p.number === 61 ? { ...p, tip: w.r.of.tip60, updated: NOW - 6e4 } : p)); desk = null;
  const d = await open(w, { before: (gh) => { const p = gh.p[SD].pulls.find((x) => x.number === 61); p.head.sha = newer.find((x) => x.number === 61).tip; p.updated_at = new Date(NOW - 6e4).toISOString().replace(/\.\d+Z/, 'Z'); } }); d.w = w;
  const a = await d.see(SD, 'pull request/52'); assert.match(a.closed, /Checks failed/, 'the setting: another one\'s line stands'); const x = await d.see(SD, 'pull request/61'); assert.ok(x && !/Checks passed/.test(x.open), x && x.open);
});

// The maker by itself: what it reads, how much, and what it leaves out.
test('J4: the job\'s reading: at most 40 requests, only reads, with its own token', async () => {
  const w = await world(); assert.ok(makerThere(), 'src/tools/ready-checks.mjs does not exist yet'); assert.ok(w.small.asked >= 1 && w.small.asked <= 40, `${w.small.asked} requests`); assert.deepEqual(w.hub.log.filter((e) => e.method !== 'GET' && !/graphql/.test(e.url)).map((e) => e.url), []);
});
test('J4: the file is made again with main unmoved, from the one before: a pull request closed long ago keeps its line though its checks aren\'t read again, and a new failure is in it', async () => {
  const w = await world(); assert.ok(makerThere(), 'src/tools/ready-checks.mjs does not exist yet'); const hub = await hubOf(w.r, (h) => { h.run(SD, { sha: w.r.of.plain, at: NOW - 6e5, ended: NOW - 3e5, jobs: [{ name: 'governance', conclusion: 'failure', steps: [['Tests', 'failure'], ['Governance checks', 'skipped']] }] }); });
  try { const next = await makeSmall(hub, w.r, { before: w.small, now: NOW - 6e4 }); assert.ok(next.asked <= 40, `${next.asked} requests`); assert.notEqual(next.run, w.small.run); desk = null; const d = await open(w, { small: [w.small, next] }); d.w = w; assert.match((await d.see(SD, `commit/${w.r.of.plain}`)).closed, /1 check of main failed/); assert.match((await d.see(SD, 'pull request/51')).closed, /Checks passed/); assert.ok(keyLine(d).includes(`as read at ${clockOf(NOW - 6e4)}.`), keyLine(d)); } finally { hub.close(); }
});
test('J4: checks GitHub refuses to give: no line is made up, and what can\'t be read is said, by the job or on the page', async () => {
  const w = await world(); assert.ok(makerThere(), 'src/tools/ready-checks.mjs does not exist yet'); const hub = await hubOf(w.r); hub.fail(/check-runs|check-suites|checkSuites|statusCheckRollup|checkRuns|\/jobs/);
  try { let f = null; let why = ''; try { f = await makeSmall(hub, w.r); } catch (e) { why = e.message; assert.doesNotMatch(why, /the setting/); } if (!f) return; desk = null; const d = await open(w, { small: [f] }); d.w = w; const x = await d.see(SD, 'pull request/51'); assert.ok(!/Checks passed|Checks failed/.test(x.open), x.open); assert.match(keyLine(d), /couldn't be read|can't be read|not read/); } finally { hub.close(); }
});
test('J2: the maker makes nothing where the stop record stops the project', async () => {
  const w = await world(); assert.ok(makerThere(), 'src/tools/ready-checks.mjs does not exist yet'); assert.equal(await makeSmall(w.hub, w.r, { stop: JSON.stringify({ stopped: [`shumpmaster/${SD}`], withdrawn: [] }) }), null);
});
