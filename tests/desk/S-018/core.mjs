// The adapter's `views.core` for a `waiting-list` case (tests/acceptance/S-020/README.md, "waiting-list"; specs/S-020.md
// AC20, AC53): what the core Waiting screen really draws of the case's records. It opens the desk's own page
// (src/public/sandbox.js, its scheduler and all) at `#/waiting` under the desk tests' fake DOM, its reads answered from the
// case's files, pull requests, runs and commits by the tests' fake desk function (no network), and reads the cards off the
// screen: each row's `name` is the kind line's words as drawn, never J4's; its `id` and `kind` J4's forms of the card's own
// key (AC73: `<project>|<kind>|<record>`); its `state` J2's value for the lane or section it stands in. A step the screen
// does not draw is not in the rows, and one it draws by another name shows that name, so the checks see both.
//
// A record the case does not hold is not made up: the fake desk function answers it as unread or empty.

import { CONFIG } from '../helpers.mjs';
import { repo, PORTFOLIO_REPO } from '../fake-desk.mjs';
import { loadSandbox, byClass, findAll } from '../sandbox-helpers.mjs';
import { modelInputOf, projectConfigOf, GATE_KINDS } from '../../../src/lib/tl-waiting.js';
import { parseCardPath } from '../../../src/lib/records.js';
import { POLL_MS } from '../../../src/lib/scheduler.js';
import { PF_BOARD } from '../../../src/lib/portfolio.js';
import DESK_CONFIG from '../../../src/lib/config.js';

const fileId = (path) => path.replace(/^queue\//, '').replace(/\.md$/, '');
const list = (v) => (Array.isArray(v) ? v : []);

/** J4's `kind` and `id` of a core card, from its key's own kind and record. `runs`: the case's, for a deploy's attempt. */
function j4Of(kind, rec, runs) {
  switch (kind) {
    case 'card': case 'gate': case 'hold': case 'merge': return { kind, id: fileId(rec) };
    case 'portfolio': { const c = parseCardPath(rec); return { kind: c && GATE_KINDS.includes(c.gate) ? 'gate' : 'card', id: fileId(rec) }; }
    case 'question': return { kind, id: `question:${rec.replace(/^questions\//, '').replace(/\.md$/, '')}` };
    case 'missing-card': return { kind: 'missing card', id: `status:${rec.replace(/^status\//, '').replace(/\.toml$/, '')}` };
    case 'pr': return { kind: 'pull request', id: `pr:${rec}` };
    case 'deploy': { const r = runs.find((x) => x && String(x.id) === rec); return { kind, id: `deploy:${rec}/${r ? r.run_attempt : 'not recorded'}` }; }
    default: throw new Error(`the core Waiting screen drew a card of no known kind: ${kind}`);
  }
}

/** A project of the case as the fake desk function's repository: main's files at its head, each file's history, its runs there. */
function repoOf(p, now) {
  const input = modelInputOf(p, now);
  const r = repo(p.files || {}, input.pullPages.flatMap((x) => JSON.parse(x)));
  if (p.main) r.head = () => p.main;
  const runs = input.checkPages ? JSON.parse(input.checkPages[0]).workflow_runs : [];
  r.runs = runs.map((x) => ({ ...x, headSha: x.head_sha, title: x.display_title }));
  for (const path of Object.keys(r.files)) {
    const h = input.history.get(path);
    // with no commit in the case adding the file, its history is empty: its raised time is not known, never another commit's
    r.history[path] = h && h.oldest ? [h.newest, h.oldest].map((date) => ({ commit: { committer: { date } } })) : [];
  }
  return r;
}

/** The rows of the core Waiting screen, project by project in the case's order, each project's by the place its cards say. */
export async function coreWaiting(caseData) {
  const projects = list(caseData.projects).filter((p) => p && typeof p.project === 'string');
  const repos = {};
  const byName = new Map();
  const shown = [];
  let portfolio = null;
  for (const p of projects) {
    const cfg = projectConfigOf(p.project);
    if (cfg.portfolio) {
      portfolio = DESK_CONFIG.portfolio;
      repos[PORTFOLIO_REPO] = repoOf(p, caseData.now);
      byName.set(PF_BOARD, p);
      continue;
    }
    shown.push(cfg);
    repos[cfg.name] = repoOf(p, caseData.now);
    byName.set(cfg.name, p);
  }
  const app = await loadSandbox({ config: { ...CONFIG, projects: shown, ...(portfolio ? { portfolio } : {}) }, repos, hash: '#/waiting', now: Date.parse(caseData.now) });
  try {
    // the first read, its parts, and one more, as the page makes them
    await app.advance(1000);
    await app.advance(POLL_MS);
    const cant = byClass(app.view, 'v2-quiet').map((q) => q.textContent).filter((t) => /Can't (read|show)|Still reading/.test(t));
    if (cant.length) throw new Error(`the core Waiting screen could not draw every project: ${cant.join('; ')}`);
    const rows = [];
    for (const card of findAll(app.view, (e) => e.attrs && 'data-card' in e.attrs)) {
      const [project, kind, ...rest] = card.attrs['data-card'].split('|');
      const p = byName.get(project);
      const kd = byClass(card, 'v2-kd')[0];
      const place = byClass(card, 'v2-place')[0];
      const k = place && /(\d+) of \d+ waiting/.exec(place.textContent);
      if (!k) continue; // a Done row, or a question held in a session: neither waits here
      if (!p || !kd) throw new Error(`the core Waiting screen drew ${card.attrs['data-card']}, whose project or kind line the adapter cannot tell`);
      // the kind line: its icon, then its words, then "new" where the card is new
      const name = findAll(kd, (e) => e.tag === 'span')[0].textContent;
      rows.push({ project: p.project, ...j4Of(kind, rest.join('|'), list(p.runs)), name, state: 'waiting on you', at: projects.indexOf(p), k: Number(k[1]) });
    }
    return rows.sort((a, b) => a.at - b.at || a.k - b.k).map(({ at, k, ...row }) => row);
  } finally {
    app.restore();
  }
}
