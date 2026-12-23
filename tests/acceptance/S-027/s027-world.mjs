// S-027's checks' one way in: sample projects, GitHub's stand-in, the real desk and a phone, put together for one test.
// Check author, written from specs/S-027.md (frozen 2026-12-22) before any work exists. Not a test file.
import { after } from 'node:test';
import { startDesk } from './s027-desk.mjs';
import { makeGitHub, fillServiceDesk, SD, ML, PO, PF, OWNER } from './s027-github.mjs';
import { append, serviceDesk, smallProject, portfolio, head, push, commitTo, stopRecord, STOP_FILE, NOW, HOUR, git } from './s027-projects.mjs';
import { phone, closeBrowser } from './s027-phone.mjs';
import { makeSet } from './s027-set.mjs';

export { SD, ML, PO, PF, OWNER, NOW, HOUR, head, push, commitTo, stopRecord, STOP_FILE, makeSet, git };
after(closeBrowser);
export const P = (repo) => `#/t/p/${repo}`;
export const E = (repo, id) => `#/t/p/${encodeURIComponent(`${OWNER}/${repo}`)}/e/${encodeURIComponent(id)}`;
export const sleep = (ms) => new Promise((k) => setTimeout(k, ms));

// world(t, { sd, ml, quiet, speed, rate, onCall, onFile, storage }): the samples, their GitHub, a desk and a phone. All
// of it goes when the test ends. `quiet`: nothing waits anywhere. A new phone is `await w.phone()`.
export async function world(t, o = {}) {
  const sd = serviceDesk({ waits: !o.quiet, ...(o.sd || {}) });
  const samples = { [SD]: sd, [ML]: smallProject(ML, { ask: o.quiet ? null : 'P-001-ml-question', ...(o.ml || {}) }), [PO]: smallProject(PO, o.po || {}), [PF]: portfolio(o.pf) };
  const speed = o.speed || 10; const start = o.start || NOW; const real0 = Date.now();
  const now = () => start + (Date.now() - real0) * speed;
  const gh = makeGitHub(samples, { now, rate: o.rate });
  if (!o.quiet) fillServiceDesk(gh, sd);
  if (o.before) await o.before({ sd, samples, gh });
  const standin = process.env.S027_DESK ? (await import('./s027-standin.mjs')).standin(process.env.S027_DESK) : null;
  const desk = await startDesk({ fetch: gh.fetch, now, onCall: o.onCall, onFile: o.onFile, pace: o.pace, standin });
  const phones = [];
  t.after(async () => { for (const p of phones) await p.close().catch(() => {}); await desk.close(); });
  const w = {
    sd, samples, gh, desk, now, speed, t0: start, api: (p) => desk.calls.filter((c) => c.path === `/api/${p}`),
    async phone(x = {}) { const p = await phone({ url: desk.url, start: now(), speed, storage: o.storage, init: process.env.S027_PATCH ? (await import('./s027-patch.mjs')).patch(process.env.S027_PATCH) : null, ...x }); phones.push(p); return p; },
    // Waits until GitHub has been asked for nothing new for `ms` of wall time: what is not held has answered.
    async quietly(ms = 500, most = 15000) { const end = Date.now() + most; let k = gh.log.length; let at = Date.now(); while (Date.now() < end) { await sleep(40); if (gh.log.length !== k) { k = gh.log.length; at = Date.now(); } else if (Date.now() - at > ms) return; } },
    makeSet: (repo, x = {}) => makeSet(samples[repo], { pulls: gh.p[repo].pulls, ...x }),
    // Makes a project's set at a commit and puts it on its release, as its job does.
    async putSet(repo, x = {}) { const s = await makeSet(samples[repo], { pulls: gh.p[repo].pulls, ...x }); gh.putSet(repo, s, { at: Date.parse(s.at), ...(x.put || {}) }); return s; },
    // main moves: `n` record files added by one push, the runs GitHub shows for the old head moved with it.
    push(repo, k = 1, tag = 'newer') { const s = push(samples[repo], k, now() - 60000 * (k + 1), tag); w.moved(repo); return s; },
    commit(repo, files, msg) { const s = commitTo(samples[repo], files, now() - 60000, msg); w.moved(repo); return s; },
    moved(repo) { const old = gh.p[repo].at; const to = gh.move(repo); for (const r of [...gh.p[repo].runs, ...gh.p[repo].deployments]) for (const f of ['head_sha', 'sha']) if (r[f] === old) r[f] = to; return to; },
    addBranch(repo, branch) { const [sha] = append(samples[repo].dir, [{ branch, from: head(samples[repo]), at: now() - 90000, message: 'Work on a later branch', files: { 'src/later.txt': 'later\n' } }]); gh.move(repo); return sha; },
    blobOf: (repo, file) => git(samples[repo].dir, ['rev-parse', `main:${file}`]).trim(),
    asset: (repo, commit, part) => gh.p[repo].releases.flatMap((r) => r.assets).find((a) => a.name.includes(commit) && a.name.includes(part)),
    ready: () => desk.calls.filter((c) => c.path === '/api/ready'),
  };
  return w;
}
// Holds back one part of a set: its record may still be read, its bytes do not come.
export const part = (w, repo, commit, p) => { const a = w.asset(repo, commit, p); return (e) => e.asset === String(a.id) || new RegExp(`/releases/assets/${a.id}\\b`).test(e.url); };

// What a request to GitHub reads, for holding one source back: a file's text by its fingerprint, however it is asked
// for, or its history by its path.
export const text = (w, repo, file) => { const sha = w.blobOf(repo, file); return (e) => e.repo === repo && (`${e.url} ${e.body || ''}`.includes(sha) || (e.url.includes('/contents/') && decodeURIComponent(e.url).includes(file))); };
export const history = (repo, file) => (e) => e.repo === repo && /\/commits\?/.test(e.url) && decodeURIComponent(e.url).includes(`path=${file}&`) || (e.repo === repo && !!e.body && e.body.includes(file) && /history/.test(e.body));
// The stop record, read any way the desk may read it: by path, or by the fingerprint main's tree gives it.
export const stopRead = (w) => { let sha = null; try { sha = w.blobOf(SD, STOP_FILE); } catch { /* none */ } return (e) => e.repo === SD && (`${e.url} ${e.body || ''}`.includes('desk-ready-list.json') || (sha && `${e.url} ${e.body || ''}`.includes(sha))); };
export const release = (e) => /\/releases/.test(e.url) || e.asset !== undefined; // the set's record and its files
export const not = (f) => (e) => !f(e);
export const any = (...f) => (e) => f.some((x) => x(e));
export const ofRepo = (repo, re) => (e) => e.repo === repo && re.test(e.url);
// Times as the desk writes them, on its clock (Chicago): "11:42 am".
export const clock = (t) => new Date(t).toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).toLowerCase();
// The device log's "list" lines, wherever the device keeps its log (README.md, "The log's line").
export async function listLines(s) {
  const out = []; const walk = (x) => { if (typeof x === 'string') { if (/"event"/.test(x)) for (const l of [x, ...x.split('\n')]) { try { walk(JSON.parse(l)); } catch { /* not one */ } } return; } if (x && typeof x === 'object') { if (x.event === 'list' && x.at) out.push(x); else for (const y of Object.values(x)) walk(y); } };
  walk(JSON.parse(await s.kept())); return [...new Map(out.map((l) => [JSON.stringify(l), l])).values()];
}
