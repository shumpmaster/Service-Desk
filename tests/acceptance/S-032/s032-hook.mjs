// Loaded into the maker's process before it (NODE_OPTIONS --import): puts a fault in what the one function that makes
// the head gives back, so that the job's own proof has something to find (S-032 AC3). S032_FAULT names it. Check author.
// Not a test file.
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { HEAD } from './s032-env.mjs';

const U = pathToFileURL(HEAD).href; const F = process.env.S032_FAULT; const REAL = '?s032-real';
const step = (x) => x && typeof x === 'object' && typeof x.id === 'string' && 'number' in x && 'title' in x;
// Every number under a name, wherever in the head it stands (README.md, "What the Builder provides", 2).
const raise = (head, name) => { const up = (x, k) => { if (typeof x[k] === 'number') x[k] += 1; else if (x[k] && typeof x[k] === 'object') for (const j of Object.keys(x[k])) up(x[k], j); }; const walk = (x) => { for (const k of Object.keys(x)) { if (k === name) up(x, k); else if (x[k] && typeof x[k] === 'object' && !step(x[k])) walk(x[k]); } }; walk(head); };
export const FAULTS = {
  title: (s) => { s.at(5)[0].title += ' x'; }, number: (s) => { s.at(5)[0].number = '99'; }, 'last-title': (s) => { s.at(-3)[0].title += ' x'; },
  gone: (s) => { const [, up, k] = s.at(5); up.splice(k, 1); },
  folded: (s) => { const [, up, k] = s.find(([x]) => x.rolls_into); up.splice(k, 1); },
  lanes: (s, head) => raise(head, 'lanes'), height: (s, head) => raise(head, 'height'),
  counts: (s, head) => { const walk = (x) => { for (const k of Object.keys(x)) { if (typeof x[k] === 'number') x[k] += 1; else if (x[k] && typeof x[k] === 'object' && !step(x[k])) walk(x[k]); } }; walk(head); },
};
globalThis.__s032 = (make) => (...a) => { const h = structuredClone(make(...a)); if (!h || !F) return h; const s = []; const walk = (x) => { for (const k of Object.keys(x)) { if (step(x[k])) s.push([x[k], x, Number(k)]); else if (x[k] && typeof x[k] === 'object') walk(x[k]); } }; walk(h); FAULTS[F](s, h); return h; };
registerHooks({
  resolve: (x, c, next) => (c.parentURL === U && x === `${U}${REAL}` ? { url: x, shortCircuit: true } : next(x, c)),
  load: (u, c, next) => (u === U ? { format: 'module', shortCircuit: true, source: `export * from ${JSON.stringify(U + REAL)}; import { headOf as h } from ${JSON.stringify(U + REAL)}; export const headOf = globalThis.__s032(h);` } : next(u, c)),
});
