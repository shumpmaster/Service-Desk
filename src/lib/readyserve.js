// The ready-made list's address (spec S-027, J2): GET /api/ready, handled on the desk's server.
//   ?project=<owner/name>&version=<n>&part=list                      the newest set's first part
//   ?project=<owner/name>&version=<n>&part=list&refused=<sha>,<sha>  the newest set not among those
//   ?project=<owner/name>&version=<n>&part=<list|new|reads>&commit=<sha> that set's part (all but the first always so)
//   … &packed=1                                                      the same part from a phone that can open Brotli: the packed
//                                                                    file where the job put one up, else today's (S-033 J1, S-037 J1)
//   ?project=<owner/name>&version=<n>&part=checks[&run=<n>]          the newest small file of checks and deploys (S-036 J4); the
//                                                                    one of that run, which the phone holds: 204, "the same"
//
// The order: the Access check (403, before anything else and before any GitHub call), the method (405), the Origin (403),
// then what is asked (400). The project is one of the desk's own (J7), never an address from the page. Then two or three
// requests, none retried: the release's record, and the file, which GitHub answers itself or by a redirect to its file
// store. The store is asked without the desk's key. The bytes are handed on as they come, unread and marked never to be
// stored, so the work stays inside the server's 10 ms of processor time (AC8).

import { checkAccess } from './access.js';
import { API, SHA_RE, failureOf } from './github.js';
import { READY_HEADERS as H, READY_PARTS, READY_TAG, READY_UPLOADER, isVersion, packedFile, readyFileOf, readyLabelOf } from './ready.js';
import { SMALL_FILE_RE } from './smallfile.js';
import CONFIG from './config.js';

const ASKED = ['project', 'version', 'part', 'commit', 'refused', 'packed', 'run'];
export const MAX_REFUSED = 10;

// Each refusal's status and words. `none`, `gone` and `not-the-job` are J2's; the rest say why GitHub gave nothing.
const REFUSALS = {
  'no-checks': [404, 'there is no small file of checks and deploys of this version for this project'],
  none: [404, 'there is no ready-made list of this version for this project'],
  gone: [404, 'that ready-made list is no longer kept'],
  'not-the-job': [409, "GitHub does not record that file as put up by the project's job"],
  'no-fingerprint': [409, 'GitHub records no SHA-256 for that file'],
  'rate-limit': [429, "GitHub's limit is reached"],
  token: [502, "the desk's key was refused"],
  github: [502, 'GitHub did not answer as expected'],
  store: [502, "GitHub's file store did not answer as expected"],
};

const BASE = { 'Cache-Control': 'no-store, no-transform', 'X-Content-Type-Options': 'nosniff' };
const text = (status, words) => new Response(words, { status, headers: { ...BASE, 'Content-Type': 'text/plain; charset=utf-8' } });
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...BASE, 'Content-Type': 'application/json; charset=utf-8', ...headers } });
const refuse = (reason, retryAfter = null) => json(REFUSALS[reason][0], { reason, words: REFUSALS[reason][1], retryAfter },
  { [H.refused]: reason, ...(retryAfter != null ? { 'Retry-After': String(retryAfter) } : {}) });

/** What is asked: { project, version, part, commit, refused, packed }, { project, version, part: 'checks', run }, or { error }. */
export function readyAsked(url, config) {
  const q = new URL(url).searchParams;
  const keys = [...q.keys()];
  if (keys.some((k) => !ASKED.includes(k)) || new Set(keys).size !== keys.length) return { error: 'bad question' };
  const project = config.projects.find((p) => p.model !== 'none' && p.repo === q.get('project'));
  if (!project) return { error: 'unknown project' };
  const version = /^[1-9][0-9]{0,3}$/.test(q.get('version') || '') ? Number(q.get('version')) : null;
  if (!isVersion(version)) return { error: 'bad version' };
  const part = q.get('part');
  const run = q.get('run');
  if (part === 'checks') {
    if (keys.length > (run === null ? 3 : 4)) return { error: 'bad question' };
    if (run !== null && !/^[1-9][0-9]{0,19}$/.test(run)) return { error: 'bad run' };
    return { project, version, part, run };
  }
  if (!READY_PARTS.includes(part) || run !== null) return { error: 'bad part' };
  const commit = q.get('commit');
  if (commit !== null && !SHA_RE.test(commit)) return { error: 'bad commit' };
  const refused = q.get('refused') === null ? [] : q.get('refused').split(',');
  if (refused.length > MAX_REFUSED || refused.some((s) => !SHA_RE.test(s))) return { error: 'bad refused' };
  if (commit !== null && refused.length) return { error: 'a commit or those refused, not both' };
  if (commit === null && part !== 'list') return { error: 'this part is asked for by its commit' };
  const packed = q.get('packed') === '1';
  if (q.get('packed') !== null && !packed) return { error: 'bad packed' };
  return { project, version, part, commit, refused, packed };
}

const byTheJob = (a) => Boolean(a.uploader && a.uploader.login === READY_UPLOADER && a.uploader.type === 'Bot');
const digestOf = (a) => { const m = /^sha256:([0-9a-f]{64})$/.exec(String(a.digest || '')); return m ? m[1] : null; };

/** The packed file of the set `commit`, or null where today's is to be sent: none there, or not one GitHub records as put up by the job (S-033 AC4). It goes by its name alone; nothing here opens a file. */
function pickPacked(assets, asked, commit) {
  if (!asked.packed || commit === null || !Array.isArray(assets)) return null;
  const asset = assets.find((a) => a && a.name === packedFile(asked.version, commit, asked.part) && a.state === 'uploaded' && Number.isInteger(a.id) && byTheJob(a) && digestOf(a));
  return asset ? { asset, named: { version: asked.version, commit, part: asked.part }, packed: true } : null;
}

const newestFirst = (a, b) => (Date.parse(b.asset.created_at) || 0) - (Date.parse(a.asset.created_at) || 0) || b.asset.id - a.asset.id;
/** The newest small file GitHub records as put up by the job (S-036 J4): { asset, named: { run } }, or { refusal }. */
function pickSmall(assets, asked) {
  const files = (Array.isArray(assets) ? assets : []).map((asset) => ({ asset, m: SMALL_FILE_RE.exec((asset && asset.name) || '') }))
    .filter((x) => x.m && Number(x.m[1]) === asked.version && x.asset.state === 'uploaded' && Number.isInteger(x.asset.id) && byTheJob(x.asset) && digestOf(x.asset)).sort(newestFirst);
  return files.length ? { asset: files[0].asset, named: { run: files[0].m[2] } } : { refusal: 'no-checks' };
}

/** The file asked for among the release's: { asset, named, packed } or { refusal }. Newest first: by when it was put up, then its id. */
export function pickReady(assets, asked) {
  if (asked.part === 'checks') return pickSmall(assets, asked);
  // a list stands by its plain file (S-037 J1), so that is found first; the records go by their set's name
  if (asked.part === 'list' && asked.packed) {
    const plain = pickReady(assets, { ...asked, packed: false });
    return plain.refusal ? plain : pickPacked(assets, asked, plain.named.commit) || plain;
  }
  const packed = pickPacked(assets, asked, asked.commit);
  if (packed) return packed;
  const files = (Array.isArray(assets) ? assets : []).map((asset) => ({ asset, named: readyFileOf(asset && asset.name) }))
    .filter((x) => x.named && x.asset.state === 'uploaded' && Number.isInteger(x.asset.id) && x.named.version === asked.version && x.named.part === asked.part);
  if (asked.commit !== null) {
    const hit = files.find((x) => x.named.commit === asked.commit);
    if (!hit) return { refusal: 'gone' };
    if (!byTheJob(hit.asset)) return { refusal: 'not-the-job' };
    return digestOf(hit.asset) ? hit : { refusal: 'no-fingerprint' };
  }
  const left = files.filter((x) => !asked.refused.includes(x.named.commit))
    .sort(newestFirst);
  if (!left.length) return { refusal: 'none' };
  // a file the job did not put up is passed over: the next newest set stands (AC5)
  const good = left.find((x) => byTheJob(x.asset) && digestOf(x.asset));
  if (good) return good;
  return { refusal: byTheJob(left[0].asset) ? 'no-fingerprint' : 'not-the-job' };
}

/** Whether an address is GitHub's own file store: https on githubusercontent.com or a name under it, with no user name and no port. */
const isStore = (u) => u.protocol === 'https:' && /^(?:[a-z0-9-]+\.)*githubusercontent\.com$/.test(u.hostname) && !u.port && !u.username && !u.password;

/** Handle one request. deps (tests): { fetch, now, config }. */
export async function handleReady(context, deps = {}) {
  const { request, env = {} } = context;
  const fetchImpl = deps.fetch || ((url, init) => fetch(url, init));
  const now = deps.now || Date.now;
  const config = deps.config || CONFIG;

  const access = await checkAccess(request, env, { fetch: fetchImpl, now });
  if (!access.ok) return text(403, 'Forbidden');
  if (request.method !== 'GET') return text(405, 'Method Not Allowed');
  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== new URL(request.url).origin) return text(403, 'Forbidden');
  const asked = readyAsked(request.url, config);
  if (asked.error) return json(400, { error: asked.error });
  const token = env.GITHUB_READ_TOKEN;
  if (typeof token !== 'string' || token === '') return refuse('token');

  // Every request is answered afresh, and no redirect is followed by the platform: the key must not travel with it.
  const get = async (url, headers) => {
    const from = now();
    let res = null;
    try {
      res = await fetchImpl(url, { method: 'GET', headers: { 'User-Agent': 'service-desk', ...headers }, redirect: 'manual', cache: 'no-store' });
    } catch {
      // GitHub, or its store, could not be reached
    }
    return { res, took: now() - from };
  };
  const drop = (res) => { try { if (res && res.body) res.body.cancel().catch(() => {}); } catch { /* already read */ } };
  const failed = (res) => {
    if (!res) return refuse('github');
    const f = failureOf(res, now());
    drop(res);
    return refuse(f.reason, f.retryAfter);
  };
  const withKey = { Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' };
  const repo = `${API}/repos/${asked.project.repo.split('/').map(encodeURIComponent).join('/')}`;

  const record = await get(`${repo}/releases/tags/${READY_TAG}`, { ...withKey, Accept: 'application/vnd.github+json' });
  if (record.res && record.res.status === 404) { drop(record.res); return refuse(asked.part === 'checks' ? 'no-checks' : 'none'); }
  if (!record.res || record.res.status !== 200) return failed(record.res);
  let assets;
  try { assets = (await record.res.json()).assets; } catch { return refuse('github'); }
  const pick = pickReady(assets, asked);
  if (pick.refusal) return refuse(pick.refusal);
  if (asked.part === 'checks' && pick.named.run === asked.run) return new Response(null, { status: 204, headers: { ...BASE, [H.run]: asked.run } });

  // the file by its number in the project's own release, never by an address the record gives
  const file = await get(`${repo}/releases/assets/${pick.asset.id}`, { ...withKey, Accept: 'application/octet-stream', 'Accept-Encoding': 'identity' });
  if (file.res && file.res.status === 404) { drop(file.res); return refuse('gone'); }
  let body = file.res;
  let via = 'GitHub itself';
  let store = null;
  if (body && body.status >= 300 && body.status < 400) {
    let to = null;
    try { to = new URL(body.headers.get('Location') || ''); } catch { /* no address given */ }
    drop(body);
    if (!to || !isStore(to)) return refuse('store');
    store = await get(to.href, { 'Accept-Encoding': 'identity' });
    body = store.res;
    via = to.hostname;
    if (!body || body.status !== 200) { drop(body); return refuse('store'); }
  }
  if (!body || body.status !== 200) return failed(body);
  const label = readyLabelOf(pick.asset.label);
  // S-038: whether this list's records are cut in two, so that a phone asks for the new ones as soon as it has the head
  const cut = asked.part === 'list' && !pickReady(assets, { ...asked, part: 'new', commit: pick.named.commit, packed: false }).refusal;
  return new Response(body.body, { status: 200, headers: { ...BASE, 'Content-Type': 'application/octet-stream',
    ...(pick.named.commit ? { [H.commit]: pick.named.commit } : {}), [H.run]: pick.named.run ?? (label ? label.run : ''), [H.at]: label ? label.at : '', [H.size]: String(pick.asset.size),
    [H.sha256]: digestOf(pick.asset), [H.uploader]: pick.asset.uploader.login, [H.via]: via, ...(pick.packed ? { [H.packed]: '1' } : {}), ...(cut ? { [H.cut]: '1' } : {}),
    // how long each request was waited for, in milliseconds: the record, the file, then the store
    [H.waits]: [record.took, file.took, ...(store ? [store.took] : [])].join(' ') } });
}
