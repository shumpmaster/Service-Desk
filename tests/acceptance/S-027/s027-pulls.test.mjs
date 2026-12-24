// S-027 AC1 and AC2: a project with as many pull requests as Service-Desk has, and more, on a new phone with a ready-made
// list. The grey goes within AC1's 20 seconds of the tap, and never without what GitHub's later pages tell. Everything
// here is no harder than AC1's normal signal: GitHub's delays are AC1's, the second part lands no later than its 5.2 MB would
// (specs/S-027.md, Facts, "The grey"), and the phone isn't slowed. So a time past 20 seconds is past AC1's too. Check author, 24
// December 2026, from the frozen words alone. README.md, "As many pull requests as a real project has".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, P, E, SD, ML, PO, PF, HOUR, sleep, makeSet, head, push, part, OWNER } from './s027-world.mjs';
import { startDesk } from './s027-desk.mjs';
import { makeGitHub } from './s027-github.mjs';
import { append, smallProject, serviceDesk, portfolio, question, T0 } from './s027-projects.mjs';
import { phone } from './s027-phone.mjs';
import { ofMain, madeUp, put, every, paged, laterPage, forMaker, frozen } from './s027-pulls.mjs';

const GREY = 20000; // AC1: normal signal, the grey goes, every project
const PART = 8000; // the second part of Service-Desk's set: asked for once the rows are in (3 s), about 5 s to fetch
const MANY = [566, 850]; const clones = process.env.S018_CLONES;
const delay = (u) => (/\/graphql$/.test(u) ? 600 : /\/git\/trees\//.test(u) ? 400 : 200); // AC1's
// Opened and closed since the list was made: only GitHub's list of closed pull requests tells of it. The newest by every
// order, so on the first page or the last.
const since = (number, tip, now, ms) => ({ number, title: 'Sample change opened and closed since the list was made', body: `## What this means for you\nA sample.\n\nMilestone: ${ms}\n`, branch: 'work/since', tip, opened: now - 6e5, updated: now - 3e5, closed: now - 3e5, files: ['src/sample.txt'] });

async function opened(t, samples, commit, list, ms) {
  const gh = paged(makeGitHub(samples, { now: Date.now })); put(gh, SD, list); const set = await makeSet(samples[SD], { commit, pulls: forMaker(gh, SD, samples[SD].dir, commit), at: '2026-12-22T15:30:00Z' }); gh.putSet(SD, set, { at: Date.now() - 6e5 });
  const n = Math.max(...every(gh, SD).map((r) => r.number)) + 1; put(gh, SD, [since(n, head(samples[SD]), Date.now(), ms)]);
  const fetch = async (input, init, call) => { await sleep(delay(String(input.url || input))); return gh.fetch(input, init, call); };
  const standin = process.env.S027_DESK ? (await import('./s027-standin.mjs')).standin(process.env.S027_DESK) : null; const desk = await startDesk({ fetch, standin }); const p = await phone({ url: desk.url, start: Date.now(), speed: 1 }); t.after(async () => { await p.close().catch(() => {}); await desk.close(); });
  const free = gh.hold(part({ asset: (r, c, k) => gh.p[r].releases.flatMap((x) => x.assets).find((a) => a.name.includes(c) && a.name.includes(k)) }, SD, commit, 'reads'));
  const t0 = Date.now(); const s = await p.open(P(SD)); const late = sleep(Math.max(0, t0 + PART - Date.now())).then(free); let gone = null; let rows = null;
  for (const end = t0 + 200000; Date.now() < end && !gone; await sleep(100)) { const f = await s.frames().catch(() => []); rows ||= f.find((x) => x.project && x.ids.length && x.now) || null; gone = f.find((x) => x.project && x.ids.length && x.grey === false) || null; } await late;
  assert.ok(rows, 'no row was drawn'); assert.notEqual(rows.grey, false, 'the setting: the first rows weren\'t the ready-made list\'s'); const calls = desk.calls.filter((c) => c.path === '/api/blobs' && c.body && String(c.body.project).endsWith(SD) && (!gone || c.at < gone.t)).length; const pages = gh.log.filter((e) => e.repo === SD && /\bpullRequests\b/.test(e.body || '') && (!gone || e.at < gone.t)).length;
  const said = `${every(gh, SD).length} pull requests: rows ${((rows.t - t0) / 1000).toFixed(1)} s after the tap, grey ${gone ? `gone at ${((gone.t - t0) / 1000).toFixed(1)}` : 'never gone in 200'} s, with ${calls} calls and ${pages} pages of pull requests`; t.diagnostic(said);
  assert.ok(gone && gone.ids.some((i) => i.endsWith(`/pull request/${n}`)), gone ? `the grey went without pull request ${n}, opened and closed since the list was made (${said})` : said); assert.ok(gone.t - t0 <= GREY, `past AC1's 20 s: ${said}`); assert.deepEqual(p.errors, []);
}

for (const many of MANY) {
  test(`AC1, AC2: Service-Desk as it was at the freeze, with ${many} pull requests: a new phone's grey goes within 20 seconds, and with what they tell`, async (t) => {
    assert.ok(clones, 'set S018_CLONES to the folder that holds the clones of the three projects and the portfolio: without them this fault may go unseen (README.md)');
    const samples = Object.fromEntries([SD, ML, PO, PF].map((n) => [n, frozen(clones, n)])); const real = ofMain(samples[SD].dir); assert.ok(real.length > 500 && real.length < many, `the setting: main tells of ${real.length} pull requests`); const at = real.map((p) => p.opened); const top = Math.max(...real.map((p) => p.number));
    await opened(t, samples, samples[SD].behind, [...real, ...madeUp(many - real.length, { from: Math.min(...at), to: Math.max(...at), first: top + 1, tip: head(samples[SD]) })], 'M7');
  });
  // Made up, so it needs no clones: 45 questions wait, so that what comes first (AC4) takes its share of the minute's calls.
  test(`AC1, AC2: a made-up project with ${many} pull requests and 45 questions waiting: the same`, async (t) => {
    const sd = serviceDesk({ waits: false }); sd.shas.push(...append(sd.dir, Array.from({ length: 45 }, (_, i) => ({ at: T0 + (300 + i) * HOUR, who: 'chief-of-staff', message: `Ask sample question ${i + 1}`, files: { [`questions/P-001-many-${i + 1}.md`]: question(`Sample question ${i + 1} of many: may the sample go on?`) } }))));
    const samples = { [SD]: sd, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }; const commit = head(sd); push(sd, 1, T0 + 440 * HOUR); await opened(t, samples, commit, madeUp(many, { from: T0, to: T0 + 400 * HOUR, first: 1, tip: commit }), 'M1');
  });
}

// "Never sooner", whatever order the pages come in and however many of them the desk needs. Two changes since the list was
// made: the newest pull request of all, and the oldest, open then and closed since. By any order but the last changed
// first, one of the two is on a later page. The later pages are held, or refused: the grey may go only if the page knows both.
for (const how of ['still out', 'refused']) {
  test(`AC2, "never sooner": with 566 pull requests and every page of them after the first ${how}, the grey doesn't go without what those pages tell; let come, it goes with it`, async (t) => {
    const w = await world(t, { speed: 10, before: ({ gh }) => { paged(gh); } }); const r = w.samples[SD]; const commit = head(r); const first = w.t0 - 400 * HOUR; const old = { number: 3, title: 'The oldest sample pull request', body: '## What this means for you\nA sample.\n\nMilestone: M1\n', branch: 'work/oldest', tip: commit, opened: first, files: ['src/sample.txt'] };
    put(w.gh, SD, [old, ...madeUp(565, { from: first + HOUR, to: w.t0 - 30 * HOUR, first: 100, tip: commit })]); await w.putSet(SD, { pulls: forMaker(w.gh, SD, r.dir, commit) });
    const x = w.gh.p[SD]; const was = x.pulls.find((y) => y.number === 3); x.pulls.splice(x.pulls.indexOf(was), 1); put(w.gh, SD, [{ ...old, updated: w.now() - 24e4, closed: w.now() - 24e4 }, since(900, commit, w.now(), 'M1')]); const later = laterPage(SD);
    const free = how === 'refused' ? w.gh.fail(later, { left: 1e9, status: 502 }) : w.gh.hold(later); const s = await (await w.phone()).open(P(SD)); await s.greyed(30000); await s.wait(how === 'refused' ? 60000 : 45000);
    const newest = `${OWNER}/${SD}/pull request/900`; const both = async () => { const f = (await s.frames()).find((y) => y.project && y.ids.length && y.grey === false); if (!f) return null; const errs = []; if (!f.ids.includes(newest)) errs.push('without pull request 900, opened and closed since'); await s.go(E(SD, `${OWNER}/${SD}/pull request/3`)); const o = await s.until('the oldest pull request\'s row', (y) => y.rows.some((q) => /\/pull request\/3$/.test(q.id)), 20000); const row = o.rows.find((q) => /\/pull request\/3$/.test(q.id)).text; if (!/closed/i.test(row)) errs.push(`with pull request 3, closed since, still told as it was: "${row.slice(0, 160)}"`); return errs; };
    const early = await both(); assert.deepEqual(early || [], [], `the grey went while the later pages were ${how}`); if (early) { free(); return; } // it knew both without them
    assert.ok(w.gh.log.some(later), 'the setting: the later pages were never asked for, and the grey stays'); free(); await s.until('the grey gone', (o) => o.ids.length > 0 && o.grey === false, 45000); assert.deepEqual(await both(), []);
  });
}
