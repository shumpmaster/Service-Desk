// The adapter's `reads` kind (specs/S-025.md J2; tests/acceptance/S-025/README.md, "J2"): the desk's real scheduler
// (src/lib/scheduler.js) calls the desk function's real code (src/lib/api.js `handle`, src/lib/github.js), whose GitHub is
// the fake the case names (`fetch.module`), on the case's clock, minute by minute; the project's page is drawn each
// minute as the timeline draws it (src/public/timeline.js deskWorld and pageOf, src/lib/tl-page.js).
//
// Each call of the desk's function is marked on the fake (`gh.beginCall({ cycle, kind })`, a cycle counted by the poll
// calls, a blob call belonging to the cycle of the poll before it); each request says whose it is (github.js sends
// `init.s025For`). The result is J2's: { log, waits, builds, views, store }. The store is what the device keeps between
// opens: the desk's own local storage (`local`) and the page's kept reads (`page`); "refuse" is a store whose every
// write fails.

import { pathToFileURL } from 'node:url';
import { handle } from '../../../src/lib/api.js';
import { _resetKeyCache } from '../../../src/lib/access.js';
import { createDesk } from '../../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../../src/lib/store.js';
import { deskWorld, pageOf, pageBuilds } from '../../../src/public/timeline.js';
import { homeModel, homeNode, needsNode, bannerNodes, badgeOf } from '../../../src/public/lib/tl-home.js';
import { pageNode, drawnRows } from '../../../src/public/lib/tl-page.js';
import { shellTree, textOf, toHtml } from '../../../src/public/lib/tl-shell.js';
import { resolvePlace } from '../../../src/public/lib/tl-address.js';
import { makeKey, signJwt, goodClaims, certsRoute, request, ENV, CONFIG, fakeClock, response } from '../helpers.mjs';

const KINDS = ['head', 'tree', 'blob', 'history', 'commits', 'compare', 'branches', 'runs', 'ledger', 'other'];

/** localStorage's form over a plain object (`refuse`: every write fails, as a full quota does). */
function backing(initial, refuse) {
  const m = new Map(Object.entries(initial && typeof initial === 'object' ? initial : {}));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (refuse) throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
}

function findClass(node, cls) {
  if (!node || typeof node === 'string') return null;
  const c = node.attrs && node.attrs.class ? String(node.attrs.class).split(/\s+/) : [];
  if (cls.every((x) => c.includes(x))) return node;
  for (const ch of node.children || []) { const f = findClass(ch, cls); if (f) return f; }
  return null;
}

export async function readsOf(c) {
  const T0 = Date.parse(c.clock && c.clock.start);
  if (!Number.isFinite(T0)) throw new Error('reads: the case gives no clock start');
  const clock = fakeClock(T0);
  const { createFakeGitHub } = await import(pathToFileURL(c.fetch.module).href);
  const gh = createFakeGitHub({ ...c.fetch, clone: c.clone, ref: c.ref, head_moves: c.head_moves || [], clock });
  // the owner's Access session, signed for the case's clock
  const key = await makeKey('kid-1');
  _resetKeyCache();
  const sec = Math.floor(T0 / 1000);
  const jwt = await signJwt(key, goodClaims({ iat: sec - 60, exp: sec + 30 * 86400 }));
  const certs = certsRoute([key]);
  const ghFetch = async (url, init) => { const r = certs(String(url)); return r ? response(r) : gh.fetch(url, init); };
  const SD = CONFIG.projects.find((p) => p.name === c.fetch.repo) || CONFIG.projects.find((p) => p.name === 'Service-Desk');
  const config = { ...CONFIG, projects: [SD] };

  const refuse = c.store === 'refuse';
  const kept = c.store && typeof c.store === 'object' ? c.store : {};
  const local = backing(refuse ? {} : kept.local, refuse);
  const store = createStore(local);
  const pageStore = memoryPageStore(refuse ? {} : kept.page, { refuse });

  let cycle = -1;
  let inflight = 0;
  const calls = [];
  // Calls the desk makes side by side (S-027 AC6) are answered here one after another: the fake counts what is asked of it
  // to the call begun last, so two at once would be counted as one.
  let before = Promise.resolve();
  const call = (path, body) => {
    inflight += 1;
    const mine = before.then(() => answer(path, body)).finally(() => { inflight -= 1; });
    before = mine.catch(() => {});
    return mine;
  };
  const answer = async (path, body) => {
    const kind = path === '/api/poll' ? 'poll' : 'blob';
    if (kind === 'poll') cycle += 1;
    const id = gh.beginCall({ cycle, kind });
    calls.push({ id, minute: Math.floor((clock.now() - T0) / 60000), cycle, kind });
    const res = await handle({ request: request(path, { jwt, body }), env: ENV }, kind === 'poll' ? 'poll' : 'blobs', { fetch: ghFetch, now: () => clock.now(), config });
    const text = await res.text();
    if (res.status !== 200) return { ok: false, status: res.status, reason: 'cloudflare', words: text };
    return { ok: true, status: 200, json: JSON.parse(text) };
  };
  const desk = createDesk({ config, call, clock, store, pullsStore: store, waitsStore: store, pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  const busy = () => inflight > 0 || [...desk.states.values()].some((s) => s.pending);
  const settle = async () => {
    for (let quiet = 0; quiet < 3;) {
      await new Promise((r) => setImmediate(r));
      quiet = busy() ? 0 : quiet + 1;
    }
  };

  const address = `#/t/p/${encodeURIComponent(SD.repo)}`;
  const view = { open: new Set(), closed: new Set(), pages: 1, reach: null };
  const draw = (last) => {
    let built;
    try {
      built = { project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) };
    } catch (err) {
      built = { project: SD, error: err, snap: desk.snapshot(SD.name) };
    }
    const world = deskWorld([built], desk, clock.now());
    const home = homeModel(world.home);
    const r = resolvePlace(address, world);
    const page = r.place.screen === 'project' ? pageOf(r.place, world, home, view) : null;
    const tree = shellTree({ place: r.place, notFound: r.notFoundParts, desk: { banners: bannerNodes(home.status), badge: badgeOf(home) } },
      { home: (pl, banners) => homeNode(home, banners), needs: (pl, banners) => needsNode(home, banners), project: page ? (pl, banners) => pageNode(page, banners) : undefined });
    const pill = findClass(tree, ['tl-pill', 'phase']);
    const pillSummary = pill ? (pill.children || []).find((x) => x && x.tag === 'summary') : null;
    const out = { text: textOf(tree), rows: page ? drawnRows(page) : [], places: { 'phase pill': pillSummary ? textOf(pillSummary).trim() : null },
      at_work: page ? page.atWork : null };
    if (last) Object.assign(out, { events: (world.pages[SD.repo] && world.pages[SD.repo].events) || [], html: toHtml(tree) });
    return out;
  };

  const shownAt = Number.isFinite(c.page_shown_at) ? c.page_shown_at : 0;
  if (shownAt <= 0) desk.wantPage(SD.name);
  desk.start();
  const views = {};
  const builds = {};
  const minutes = Math.max(1, Number(c.minutes) || 1);
  for (let m = 0; m < minutes; m++) {
    await clock.runUntil(T0 + m * 60000);
    await settle();
    if (m === shownAt && shownAt > 0) { desk.wantPage(SD.name); await settle(); }
    const before = pageBuilds.n;
    views[m] = draw(m === minutes - 1);
    builds[m] = pageBuilds.n - before;
  }
  desk.keepPages();
  desk.stop();

  const log = calls.map((x) => {
    const xs = gh.log.filter((e) => e.call === x.id);
    const requests = {};
    const page = {};
    for (const k of KINDS) {
      const n = xs.filter((e) => e.kind === k).length;
      if (n) requests[k] = n;
      const p = xs.filter((e) => e.kind === k && e.for === 'page').length;
      if (p) page[k] = p;
    }
    return { minute: x.minute, cycle: x.cycle, kind: x.kind, issued: xs.length, counted: xs.filter((e) => e.counted).length, requests, page };
  });
  const waits = [...new Set(desk.waits.map((t) => Math.floor((t - T0) / 60000)))].sort((a, b) => a - b);
  return { log, waits, builds, views, store: refuse ? 'refuse' : { local: local.dump(), page: pageStore.dump() } };
}
