// S-034's desk under test: the desk's real page, opened by its own entry on a page without a browser, on a clock the
// check moves; the desk's real server functions behind it; and GitHub alone replaced (s034-github.mjs). So "what the
// owner sees after a quarter of an hour" takes seconds. Check author, written from specs/S-034.md (frozen 2026-12-25)
// before any work exists. Not a test file.
//
// What it takes from elsewhere: the page without a browser is tests/desk/sandbox-helpers.mjs `loadSandbox` (the same
// that S-018's adapter opens the core Waiting screen with); the functions are called as Cloudflare calls them, by
// S-027's s027-desk.mjs; the sample project is S-027's.
import { callFunction, jwt, ENV } from '../S-027/s027-desk.mjs';
import { serviceDesk, smallProject, head, NOW, HOUR, SD, ML, OWNER } from '../S-027/s027-projects.mjs';
import { createFakeGitHub } from './s034-github.mjs';
import { trial } from './s034-trial.mjs';
import { CONFIG } from '../../desk/helpers.mjs';
import { loadSandbox, findAll } from '../../desk/sandbox-helpers.mjs';

export { NOW, HOUR, SD, ML, OWNER };
export const MIN = 60000;
export const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
export const PROJECT = (repo) => `#/t/p/${encodeURIComponent(`${OWNER}/${repo}`)}`;
const wait = globalThis.setTimeout; // the machine's own: the page's clock takes the global's place
let sample = null; const small = new Map();
export const sampleDesk = () => (sample ||= serviceDesk({ waits: true }));
const sampleOf = (repo) => { if (repo === SD) return sampleDesk(); if (!small.has(repo)) small.set(repo, smallProject(repo, {})); return small.get(repo); };

// openDesk({ pulls: { [repo]: [ { number, shows } ] }, hash, at, projects }) -> the open desk
export async function openDesk({ pulls = {}, hash = '#/t/', at = NOW, projects = [SD], store = null, model = {}, samples = {}, blobs = {}, statuses = {} } = {}) {
  const clock = { now: () => Date.now() }; const hubs = {};
  const config = { ...CONFIG, projects: CONFIG.projects.filter((p) => projects.includes(p.name)).map((p) => ({ ...p, ...(model[p.name] ? { model: model[p.name] } : {}) })) };
  for (const repo of projects) {
    const s = samples[repo] || sampleOf(repo);
    hubs[repo] = createFakeGitHub({ clone: s.dir, ref: head(s), owner: OWNER, repo, start_ms: at, clock, rate: { remaining: 5000 }, pulls: pulls[repo] || [], blobs, statuses });
  }
  const refused = []; let n = 0; let busy = 0;
  const gitHub = async (url, init) => {
    const u = new URL(typeof url === 'string' ? url : url.url); const body = u.pathname === '/graphql' ? String(init.body || '') : '';
    const repo = projects.find((r) => (body ? body.includes(`"${r}"`) || body.includes(`\\"${r}\\"`) : u.pathname.split('/')[3] === r));
    if (!repo) return Response.json({ message: 'Not Found' }, { status: 404 });
    const res = await hubs[repo].fetch(url, init);
    if (!/pullRequests/.test(body)) return res;
    const j = await res.json(); if (j.data && j.data.repository) j.data.repository.pullRequests = { totalCount: 0, pageInfo: { hasNextPage: false, endCursor: null }, nodes: [] };
    return Response.json(j);
  };
  const app = await loadSandbox({ config, repos: Object.fromEntries(projects.map((p) => [p, null])), hash, now: at, store });
  const token = jwt(); const t = trial((u) => gitHub(u, { headers: { accept: 'application/json' } }), OWNER);
  const answer = async (path, sent) => {
    const poll = path === '/api/poll' && !sent.target; const body = t && poll ? t.before(sent) : sent;
    for (const h of Object.values(hubs)) h.beginCall({ kind: path === '/api/poll' ? 'poll' : 'blob' });
    const req = new Request(`https://desk.example.invalid${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://desk.example.invalid', 'sec-fetch-site': 'same-origin', 'Cf-Access-Jwt-Assertion': token }, body: JSON.stringify(body) });
    const r = await callFunction(req, { fetch: gitHub, env: ENV, call: n += 1 });
    if (!r) return { ok: false, status: 404, reason: 'cloudflare' };
    const text = await r.text(); if (r.status !== 200) { refused.push(`${path} ${r.status} ${text.slice(0, 200)}`); return { ok: false, status: r.status, reason: 'cloudflare', words: text }; }
    return { ok: true, status: 200, json: t && poll ? t.after(body.project, JSON.parse(text)) : JSON.parse(text) };
  };
  app.server.call = async (path, body) => { busy += 1; try { return await answer(path, body); } finally { busy -= 1; } };
  // Every answer in, and the page still.
  const settle = async () => { for (let quiet = 0; quiet < 3;) { await new Promise((k) => wait(k, 4)); await app.flush(); quiet = busy ? 0 : quiet + 1; } };
  // The page's clock moved on by `ms`, a minute at most at a time, each step's answers in before the next.
  // `held`: an answer is being kept back by the check, so it is not waited for.
  const still = async () => { for (let i = 0; i < 12; i += 1) { await new Promise((k) => wait(k, 5)); await app.flush(); } };
  const pass = async (ms, { held = false } = {}) => { for (let left = ms; left > 0; left -= 20000) { await app.advance(Math.min(left, 20000)); await (held ? still() : settle()); } };
  return { app, hubs, refused, findAll, settle, pass };
}
